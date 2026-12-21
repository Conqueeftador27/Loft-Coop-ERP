// Cross-application workflow checks: exercises the shared demo store reducer
// the way the Member Portal, Consumer Store and ERP do.
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const checks = []
const failures = []
const assert = (cond, msg) => {
  if (cond) checks.push(msg)
  else failures.push(msg)
}

try {
  const store = await server.ssrLoadModule('/src/store/demoStore.tsx')
  let s = store.seedState()

  const member = s.members.find((m) => m.id === 'M-2016-0001')
  assert(Boolean(member), 'demo member 10001 resolves to an existing member record')
  assert(member.memberNo === '10001', 'member 10001 keeps the shared member number')

  // --- Consumer Store sale -> shared inventory + sync + cash drawer ---
  const product = s.products[0]
  const stockBefore = product.stock
  const drawerBefore = s.cashDrawer.in
  const lines = [{ code: product.code, name: product.name, qty: 2, price: product.price, cost: product.cost }]
  const total = product.price * 2
  const sale = {
    id: 'PS-TEST', receiptNo: 'POS-TEST', datetime: store.DEMO_NOW,
    memberId: member.id, memberName: member.name,
    cashier: 'Test Cashier', lines, subtotal: total, discount: 0, tax: 0, total,
    payment: 'Cash', tendered: total, change: 0, status: 'Completed',
  }
  s = store.demoReducer(s, { type: 'POS_SALE', sale })
  assert(s.products.find((p) => p.code === product.code).stock === stockBefore - 2, 'POS sale decrements the shared product stock')
  assert(s.posSales[0].id === 'PS-TEST', 'POS sale is recorded in shared sales')
  assert(s.ledger[0].source === 'Consumer Store', 'member store purchase is tagged Consumer Store in the ledger')
  assert(s.movements[0].type === 'Sale' && s.movements[0].qty === -2, 'stock movement is logged for the sale')
  assert(s.syncLogs[0].source === 'Consumer Store', 'sale creates a Consumer Store synchronization event')
  assert(s.cashDrawer.in === drawerBefore + total, 'cash sale increases the shared cash drawer')

  // --- Void restores stock ---
  s = store.demoReducer(s, { type: 'VOID_SALE', saleId: 'PS-TEST', user: 'Store Manager' })
  assert(s.products.find((p) => p.code === product.code).stock === stockBefore, 'voiding a sale restores stock')
  assert(s.posSales.find((x) => x.id === 'PS-TEST').status === 'Voided', 'voided sale keeps its record with a Voided status')

  // --- Member Portal loan application -> ERP loan records ---
  const loanCount = s.loans.length
  const loan = {
    id: 'LN-TEST-001', member: member.name, memberId: member.id, product: 'Regular Loan',
    principal: 50000, balance: 0, rate: 12, term: 24, amortization: 2353.67,
    applied: '2025-12-19', released: null, status: 'Submitted', approval: 'Pending',
    disbursement: 'Not yet', branch: member.branch, purpose: 'Integration test', origin: 'Member Portal',
  }
  s = store.demoReducer(s, { type: 'SUBMIT_LOAN', loan, memberId: member.id })
  assert(s.loans.length === loanCount + 1 && s.loans[0].id === 'LN-TEST-001', 'portal loan application appears in the shared loan records')
  assert(s.loans[0].origin === 'Member Portal', 'portal application is tagged as originating from the Member Portal')
  assert(s.syncLogs[0].source === 'Member Portal', 'loan application logs a Member Portal sync event')
  assert(s.notifications.some((n) => n.memberId === member.id && n.type === 'Loan'), 'member receives a loan notification')

  // --- Member payment updates loan + savings + ledger ---
  const loanAccount = s.loans.find((l) => l.balance > 0 && l.memberId === member.id)
  const account = s.savings.find((a) => a.member === member.name)
  const balBefore = loanAccount.balance
  const savingsBefore = account.balance
  s = store.demoReducer(s, { type: 'PAY_LOAN', memberId: member.id, loanId: loanAccount.id, amount: 1000, orNo: 'OR-TEST', method: 'Savings account', sourceAccountId: account.id })
  assert(s.loans.find((l) => l.id === loanAccount.id).balance === balBefore - 1000, 'payment reduces the loan balance')
  assert(s.savings.find((a) => a.id === account.id).balance === savingsBefore - 1000, 'savings-funded payment debits the savings account')
  assert(s.ledger[0].ref === 'OR-TEST', 'payment is written to the member ledger with its OR reference')
  assert(s.ledger[0].source === 'Member Portal', 'portal payment is tagged Member Portal for the ERP')

  // --- Portal savings deposit ---
  const depBefore = s.savings.find((a) => a.id === account.id).balance
  s = store.demoReducer(s, { type: 'SAVINGS_DEPOSIT', memberId: member.id, accountId: account.id, amount: 2500, orNo: 'OR-DEP', method: 'Cash' })
  assert(s.savings.find((a) => a.id === account.id).balance === depBefore + 2500, 'savings deposit credits the account')
  assert(s.ledger[0].source === 'Member Portal', 'portal deposit is tagged Member Portal for the ERP')

  // --- Sessions are independent ---
  s = store.demoReducer(s, { type: 'MEMBER_LOGIN', memberId: member.id })
  s = store.demoReducer(s, { type: 'STORE_LOGIN', user: store.STORE_USERS[0] })
  s = store.demoReducer(s, { type: 'ERP_LOGIN', user: { roleId: 'gm', name: 'Test GM' } })
  assert(s.memberSessionId === member.id && s.storeSession.role === 'Cashier' && s.erpSession.roleId === 'gm', 'three application sessions coexist independently')
  s = store.demoReducer(s, { type: 'MEMBER_LOGOUT' })
  assert(s.memberSessionId === null && s.storeSession !== null, 'signing out of one app does not end the others')

  // --- Persistence round-trip ---
  const restored = JSON.parse(JSON.stringify(s))
  assert(restored.posSales.length === s.posSales.length && restored.storeSession.name === s.storeSession.name, 'state survives a JSON persistence round-trip')

  console.log(checks.map((c) => `PASS  ${c}`).join('\n'))
  if (failures.length) {
    console.log(`\n${failures.length} FAILED:`)
    failures.forEach((f) => console.log(`FAIL  ${f}`))
    process.exitCode = 1
  } else {
    console.log(`\nAll ${checks.length} cross-application checks passed`)
  }
} finally {
  await server.close()
}
