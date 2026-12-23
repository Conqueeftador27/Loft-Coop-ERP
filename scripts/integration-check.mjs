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
  const payAmount = 5000
  const expectedInterest = Math.min(payAmount, Math.round(((balBefore * loanAccount.rate) / 100 / 12) * 100) / 100)
  const expectedPrincipal = Math.min(balBefore, Math.round((payAmount - expectedInterest) * 100) / 100)
  s = store.demoReducer(s, { type: 'PAY_LOAN', memberId: member.id, loanId: loanAccount.id, amount: payAmount, orNo: 'OR-TEST', method: 'Savings account', sourceAccountId: account.id })
  assert(s.loans.find((l) => l.id === loanAccount.id).balance === balBefore - expectedPrincipal, 'payment reduces the loan balance by the principal allocation')
  assert(s.savings.find((a) => a.id === account.id).balance === savingsBefore - payAmount, 'savings-funded payment debits the savings account')
  assert(s.ledger[0].ref === 'OR-TEST', 'payment is written to the member ledger with its OR reference')
  assert(s.ledger[0].source === 'Member Portal', 'portal payment is tagged Member Portal for the ERP')
  assert(s.journal[0].lines.some((l) => l.account === '4000' && l.credit > 0), 'payment recognizes interest income in the journal')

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

  // ======================= Accounting engine =======================
  const balanced = (je) => {
    const debit = je.lines.reduce((t, l) => t + l.debit, 0)
    const credit = je.lines.reduce((t, l) => t + l.credit, 0)
    return Math.abs(debit - credit) < 0.01
  }

  let a = store.seedState()
  const product2 = a.products[1]
  const saleTotal = product2.price
  const saleTax = Math.round((saleTotal - saleTotal / 1.12) * 100) / 100
  const sale2 = {
    id: 'PS-ACCT', receiptNo: 'POS-ACCT', datetime: store.DEMO_NOW, cashier: 'Tester',
    lines: [{ code: product2.code, name: product2.name, qty: 1, price: product2.price, cost: product2.cost }],
    subtotal: saleTotal, discount: 0, tax: saleTax, total: saleTotal,
    payment: 'Cash', tendered: saleTotal, change: 0, status: 'Completed',
  }
  const journalBefore = a.journal.length
  a = store.demoReducer(a, { type: 'POS_SALE', sale: sale2 })
  const posJe = a.journal.find((j) => j.sourceRef === 'POS-ACCT')
  assert(Boolean(posJe), 'POS sale creates a source-linked journal entry')
  assert(posJe && balanced(posJe), 'POS journal entry is balanced (debit = credit)')
  assert(a.journal.length === journalBefore + 1, 'one journal entry per POS sale')
  a = store.demoReducer(a, { type: 'POS_SALE', sale: sale2 })
  assert(a.journal.length === journalBefore + 1 && a.posSales.filter((x) => x.receiptNo === 'POS-ACCT').length === 1, 'replaying the same POS sale is ignored (no duplicate sale or journal)')

  let b = store.demoReducer(store.seedState(), { type: 'SHARE_CONTRIBUTION', memberId: 'M-2016-0001', amount: 5000, method: 'Cash', ref: 'SC-TEST-1' })
  const shareBefore = store.seedState().shares.find((x) => x.member === 'Maria Elena B. Dela Cruz').paidUp
  assert(b.shares.find((x) => x.member === 'Maria Elena B. Dela Cruz').paidUp === shareBefore + 5000, 'share contribution increases paid-up capital')
  assert(b.journal[0].sourceRef === 'SC-TEST-1', 'share contribution posts to the general journal')
  b = store.demoReducer(b, { type: 'SHARE_CONTRIBUTION', memberId: 'M-2016-0001', amount: 5000, method: 'Cash', ref: 'SC-TEST-1' })
  assert(b.shares.find((x) => x.member === 'Maria Elena B. Dela Cruz').paidUp === shareBefore + 5000, 'duplicate share contribution is ignored')

  const savingsAccount = b.savings.find((x) => x.member === 'Maria Elena B. Dela Cruz')
  const savingsBal = savingsAccount.balance
  let c = store.demoReducer(b, { type: 'SAVINGS_WITHDRAWAL', memberId: 'M-2016-0001', accountId: savingsAccount.id, amount: 1000, approvedBy: 'Teller', ref: 'WD-TEST-1' })
  assert(c.savings.find((x) => x.id === savingsAccount.id).balance === savingsBal - 1000, 'approved withdrawal deducts from savings')
  assert(c.journal[0].sourceRef === 'WD-TEST-1', 'withdrawal posts to the journal')
  c = store.demoReducer(c, { type: 'SAVINGS_WITHDRAWAL', memberId: 'M-2016-0001', accountId: savingsAccount.id, amount: 99999999, approvedBy: 'Teller', ref: 'WD-TEST-2' })
  assert(c.savings.find((x) => x.id === savingsAccount.id).balance === savingsBal - 1000, 'over-limit withdrawal is rejected')
  assert(c.syncLogs[0].status === 'Failed', 'rejected withdrawal logs a failed integration event')

  const pendingLoan = c.loans.find((l) => l.approval === 'Pending' && !l.released)
  let d = store.demoReducer(c, { type: 'APPROVE_LOAN', loanId: pendingLoan.id, decision: 'Approved', approver: 'GM' })
  assert(d.loans.find((l) => l.id === pendingLoan.id).status === 'For Release', 'approval moves the loan to For Release (not yet an active loan)')
  const jeBeforeDisb = d.journal.length
  d = store.demoReducer(d, { type: 'DISBURSE_LOAN', loanId: pendingLoan.id })
  const booked = d.loans.find((l) => l.id === pendingLoan.id)
  assert(booked.status === 'Released' && booked.balance === booked.principal, 'disbursement books the loan and sets the outstanding balance')
  assert(d.journal.length === jeBeforeDisb + 1 && balanced(d.journal[0]), 'disbursement creates one balanced journal entry')
  d = store.demoReducer(d, { type: 'DISBURSE_LOAN', loanId: pendingLoan.id })
  assert(d.journal.length === jeBeforeDisb + 1, 'disbursement cannot be posted twice')

  const stockBeforePo = d.products[0].stock
  let e = store.demoReducer(d, { type: 'RECEIVE_PO', poNo: 'PO-TEST-1', supplier: 'Test Supplier', amount: 10000, items: [{ code: d.products[0].code, qty: 5 }] })
  assert(e.products[0].stock === stockBeforePo + 5, 'receiving a PO increases warehouse stock')
  const jeAfterPo = e.journal.length
  e = store.demoReducer(e, { type: 'RECEIVE_PO', poNo: 'PO-TEST-1', supplier: 'Test Supplier', amount: 10000, items: [{ code: d.products[0].code, qty: 5 }] })
  assert(e.products[0].stock === stockBeforePo + 5 && e.journal.length === jeAfterPo, 'processing the same receiving document twice does not duplicate stock or accounting')

  let f = store.demoReducer(e, { type: 'POST_PAYROLL', period: 'TEST', gross: 120000, net: 92000, deductions: 28000 })
  assert(f.journal[0].sourceRef === 'PAY-TEST' && balanced(f.journal[0]), 'payroll posts a balanced journal entry')

  // --- Member registration → application approval ---
  let g = store.demoReducer(f, { type: 'ADD_MEMBER', member: { name: 'Test Applicant', phone: '0917-000-0001', email: 'test@loftcoop.demo', branch: 'Main Office', category: 'Regular', initialShare: 10000, initialSavings: 2500 } })
  const newMember = g.members[0]
  assert(!f.members.some((m) => m.memberNo === newMember.memberNo), 'registration assigns a unique member number')
  assert(g.shares.some((sh) => sh.member === newMember.name) && g.savings.some((a) => a.member === newMember.name), 'registration provisions share and savings accounts')
  assert(g.journal[0].sourceRef.startsWith(`MBR-${newMember.memberNo}`), 'registration posts accounting entries')
  g = store.demoReducer(g, { type: 'UPDATE_MEMBER_STATUS', memberId: newMember.id, status: 'Active', approver: 'GM' })
  assert(g.members.find((m) => m.id === newMember.id).status === 'Active', 'application approval activates the member')
  assert(g.auditLog[0].reference === newMember.memberNo, 'membership status change is written to the audit trail')
  assert(g.syncLogs[0].source === 'ERP', 'membership status change emits an integration event')

  const finalTotals = store.journalTotals(g.journal)
  assert(finalTotals.balanced, `all ${g.journal.length} journal entries in the environment are balanced`)
  assert(new Set(g.journal.map((j) => j.sourceRef)).size === g.journal.length, 'journal source references are unique (no duplicate postings)')

  // ==================== Demo reset & auto-cleanup ====================
  const baseline = store.seedState()
  const mkSale = (stateIn, receiptNo, memberId) => {
    const p = stateIn.products[0]
    const total = p.price
    const m = stateIn.members.find((x) => x.id === memberId)
    return {
      id: `PS-${receiptNo}`, receiptNo, datetime: store.DEMO_NOW, cashier: 'QA Tester',
      memberId, memberName: m?.name,
      lines: [{ code: p.code, name: p.name, qty: 1, price: p.price, cost: p.cost }],
      subtotal: total, discount: 0, tax: 0, total, payment: 'Cash', tendered: total, change: 0, status: 'Completed',
    }
  }

  // TEST 1 – register a member, then reset
  let t1 = store.demoReducer(store.seedState(), { type: 'ADD_MEMBER', member: { name: 'Reset Test Member', phone: '0917-000-0000', email: 'reset@test', branch: 'Main Office', category: 'Regular', initialShare: 1000, initialSavings: 500 } })
  assert(t1.members.length === baseline.members.length + 1, 'TEST 1: registration adds one member')
  assert(t1.demoSession.records.length > 0 && t1.demoSession.records[0].isDemoData === true && t1.demoSession.records[0].sessionId === t1.demoSession.id, 'demo records are tagged with shared session metadata')
  t1 = store.demoReducer(t1, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'full' })
  assert(t1.members.length === baseline.members.length && !t1.members.some((m) => m.name === 'Reset Test Member'), 'TEST 1: new member disappears and sample members remain after reset')

  // TEST 2 – savings deposit, then reset
  let t2 = store.seedState()
  const acct2 = t2.savings[0]
  const owner2 = t2.members.find((m) => m.name === acct2.member)
  const bal2 = acct2.balance
  const je2 = t2.journal.length
  t2 = store.demoReducer(t2, { type: 'SAVINGS_DEPOSIT', memberId: owner2.id, accountId: acct2.id, amount: 1234, orNo: 'OR-RESET-1', method: 'Cash' })
  assert(t2.savings.find((a) => a.id === acct2.id).balance === bal2 + 1234 && t2.journal.length === je2 + 1, 'TEST 2: deposit updates balance and accounting')
  t2 = store.demoReducer(t2, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'full' })
  assert(t2.savings.find((a) => a.id === acct2.id).balance === bal2 && t2.journal.length === je2, 'TEST 2: reset restores the original savings balance and journal')

  // TEST 3 – approve/disburse a loan, then reset
  let t3 = store.seedState()
  const app3 = t3.loans.find((l) => l.approval === 'Pending' && !l.released)
  t3 = store.demoReducer(t3, { type: 'APPROVE_LOAN', loanId: app3.id, decision: 'Approved', approver: 'GM' })
  t3 = store.demoReducer(t3, { type: 'DISBURSE_LOAN', loanId: app3.id })
  assert(t3.loans.find((l) => l.id === app3.id).status === 'Released', 'TEST 3: demo loan becomes active')
  t3 = store.demoReducer(t3, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'full' })
  assert(JSON.stringify(t3.loans) === JSON.stringify(baseline.loans), 'TEST 3: loan portfolio returns to baseline after reset')

  // TEST 4 – receive inventory + POS sale, then reset
  let t4 = store.seedState()
  const stock4 = t4.products[0].stock
  t4 = store.demoReducer(t4, { type: 'RECEIVE_PO', poNo: 'PO-RESET-1', supplier: 'QA Supplier', amount: 1000, items: [{ code: t4.products[0].code, qty: 3 }] })
  t4 = store.demoReducer(t4, { type: 'POS_SALE', sale: mkSale(t4, 'POS-RESET-1') })
  assert(t4.products[0].stock === stock4 + 3 - 1, 'TEST 4: receiving and sale update stock')
  t4 = store.demoReducer(t4, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'full' })
  assert(t4.products[0].stock === stock4, 'TEST 4: original stock quantities restored after reset')

  // TEST 5 – entries from several modules, then reset
  let t5 = store.seedState()
  t5 = store.demoReducer(t5, { type: 'POST_DEPRECIATION', period: 'QA', amount: 500 })
  t5 = store.demoReducer(t5, { type: 'POST_PAYROLL', period: 'QA', gross: 1000, net: 800, deductions: 200 })
  assert(store.journalTotals(t5.journal).balanced, 'TEST 5: multi-module entries are balanced')
  t5 = store.demoReducer(t5, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'full' })
  assert(t5.journal.length === baseline.journal.length && store.journalTotals(t5.journal).balanced, 'TEST 5: accounting baseline restored after reset')

  // TEST 6 – records from both apps, then reset
  let t6 = store.demoReducer(store.seedState(), { type: 'MEMBER_LOGIN', memberId: 'M-2016-0001' })
  t6 = store.demoReducer(t6, { type: 'STORE_LOGIN', user: store.STORE_USERS[0] })
  t6 = store.demoReducer(t6, { type: 'POS_SALE', sale: mkSale(t6, 'POS-RESET-2', 'M-2016-0001') })
  const t6Entries = store.demoReducer(t6, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'entries' })
  assert(t6Entries.memberSessionId === t6.memberSessionId && t6Entries.storeSession?.role === 'Cashier', 'TEST 6: clear entries keeps app sessions')
  assert(JSON.stringify(t6Entries.products) === JSON.stringify(baseline.products) && JSON.stringify(t6Entries.posSales) === JSON.stringify(baseline.posSales), 'TEST 6: both apps return to baseline data')
  const t6Full = store.demoReducer(t6, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'full' })
  assert(t6Full.memberSessionId === null && t6Full.storeSession === null, 'TEST 6: full reset returns apps to signed-out baseline')

  // TEST 7 – auto-cleanup rules
  const now7 = Date.now()
  const cfg7 = { enabled: true, interval: '1h' }
  assert(store.cleanupDue(cfg7, now7 - 2 * 60 * 60 * 1000, now7), 'TEST 7: expired session is due for cleanup')
  assert(!store.cleanupDue(cfg7, now7 - 5 * 60 * 1000, now7), 'TEST 7: active session is never cleaned')
  assert(!store.cleanupDue({ enabled: false, interval: '1h' }, now7 - 2 * 60 * 60 * 1000, now7), 'TEST 7: disabled cleanup does nothing')
  assert(!store.cleanupDue({ enabled: true, interval: 'manual' }, now7 - 9 * 60 * 60 * 1000, now7), 'TEST 7: manual mode never auto-cleans')
  const t7 = { ...store.seedState(), autoCleanup: cfg7 }
  assert(store.demoReducer(t7, { type: 'AUTO_CLEANUP', now: now7, lastActivity: now7 - 60_000 }).syncLogs.length === t7.syncLogs.length, 'TEST 7: recent heartbeat prevents automatic reset')
  assert(store.demoReducer(t7, { type: 'AUTO_CLEANUP', now: now7, lastActivity: now7 - 3 * 60 * 60 * 1000 }).resetHistory[0].action === 'Auto Cleanup', 'TEST 7: expired session triggers an automatic cleanup')

  // TEST 8 – simulated reset failure leaves the environment untouched
  let t8 = store.demoReducer(store.seedState(), { type: 'ADD_MEMBER', member: { name: 'Rollback Test', phone: '0917', email: 'r@t', branch: 'Main Office', category: 'Regular' } })
  const before8 = JSON.stringify(t8.members)
  t8 = store.demoReducer(t8, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'full', simulateFailure: true })
  assert(JSON.stringify(t8.members) === before8, 'TEST 8: failed reset leaves data unchanged (no partial reset)')
  assert(t8.resetHistory[0].status === 'Failed', 'TEST 8: failed reset is logged')

  // ==================== Installment financing ====================
  let i1 = store.seedState()
  const itemStock = i1.installmentItems.find((x) => x.id === 'INS-003').stock
  const appsBefore = i1.installmentApps.length
  i1 = store.demoReducer(i1, { type: 'APPLY_INSTALLMENT', memberId: 'M-2016-0001', itemId: 'INS-003', term: 24 })
  const applied = i1.installmentApps[0]
  assert(i1.installmentApps.length === appsBefore + 1 && applied.status === 'Submitted', 'installment application is created as Submitted')
  assert(applied.balance === 0 && !applied.contractNo, 'application is not an active contract before approval and release')
  const jeBeforeApprove = i1.journal.length
  i1 = store.demoReducer(i1, { type: 'APPROVE_INSTALLMENT', appId: applied.id, decision: 'Approved', approver: 'GM' })
  assert(i1.installmentApps.find((a) => a.id === applied.id).status === 'Approved' && i1.journal.length === jeBeforeApprove, 'approval does not book a receivable yet')
  i1 = store.demoReducer(i1, { type: 'RELEASE_INSTALLMENT', appId: applied.id, user: 'GM' })
  const released = i1.installmentApps.find((a) => a.id === applied.id)
  assert(released.status === 'Active' && released.balance === released.principal && Boolean(released.contractNo), 'release activates the contract and books the receivable')
  assert(i1.installmentItems.find((x) => x.id === 'INS-003').stock === itemStock - 1, 'release decrements catalog stock')
  const releaseJe = i1.journal.find((j) => j.sourceRef === released.contractNo)
  assert(Boolean(releaseJe) && balanced(releaseJe), 'release posts a balanced journal entry')
  const jeAfterRelease = i1.journal.length
  i1 = store.demoReducer(i1, { type: 'RELEASE_INSTALLMENT', appId: applied.id, user: 'GM' })
  assert(i1.journal.length === jeAfterRelease && i1.installmentItems.find((x) => x.id === 'INS-003').stock === itemStock - 1, 'releasing the same contract twice is ignored (idempotent)')
  const balanceBeforePay = released.balance
  i1 = store.demoReducer(i1, { type: 'PAY_INSTALLMENT', appId: applied.id, amount: 2000, orNo: 'OR-INST-1', method: 'Cash' })
  const paidApp = i1.installmentApps.find((a) => a.id === applied.id)
  assert(paidApp.balance < balanceBeforePay && paidApp.paidToDate === 2000, 'installment payment reduces the contract balance')
  const payJe = i1.journal.find((j) => j.sourceRef === 'OR-INST-1')
  assert(Boolean(payJe) && balanced(payJe) && payJe.lines.some((l) => l.account === '4000' && l.credit > 0), 'installment payment allocates interest and stays balanced')
  i1 = store.demoReducer(i1, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'full' })
  assert(i1.installmentItems.find((x) => x.id === 'INS-003').stock === itemStock && i1.installmentApps.length === store.seedState().installmentApps.length, 'installment data resets to baseline')

  // ==================== Member Hub online orders ====================
  let h = store.seedState()
  const hMember = h.members[0]
  const hProduct = h.products[0]
  const hStock = hProduct.stock
  h = store.demoReducer(h, { type: 'CART_ADD', code: hProduct.code })
  assert(h.cart.length === 1 && h.cart[0].qty === 1, 'adding a product fills the shared cart')
  const order = {
    id: 'ONL-TEST', ref: 'MH-TEST', memberId: hMember.id, memberName: hMember.name, memberNo: hMember.memberNo,
    items: [{ code: hProduct.code, name: hProduct.name, qty: 2, price: hProduct.price, memberPrice: hProduct.price * 0.95 }],
    subtotal: hProduct.price * 2, discount: hProduct.price * 0.1, deliveryFee: 0, total: hProduct.price * 1.9,
    payment: 'Cash on Pickup', paymentStatus: 'Pending', fulfillment: 'Pickup', branch: 'Main Office', contact: '0917-000-0000',
    status: 'Pending Confirmation', timeline: [{ status: 'Pending Confirmation', at: store.DEMO_NOW, by: 'Member' }], createdAt: store.DEMO_NOW,
  }
  h = store.demoReducer(h, { type: 'PLACE_ORDER', order })
  assert(h.cart.length === 0, 'placing an order clears the cart')
  assert(h.onlineOrders[0].id === 'ONL-TEST', 'order appears in the shared Consumer Store order list')
  h = store.demoReducer(h, { type: 'ORDER_STATUS', orderId: 'ONL-TEST', status: 'Accepted', by: 'Store Supervisor' })
  assert(h.onlineOrders[0].status === 'Accepted', 'POS can accept the online order')
  assert(h.products.find((p) => p.code === hProduct.code).stock === hStock, 'accepting reserves stock without deducting it')
  assert(store.reservedQty(h, hProduct.code) === 2, 'accepted order reserves the ordered quantity')
  h = store.demoReducer(h, { type: 'ORDER_STATUS', orderId: 'ONL-TEST', status: 'Completed', by: 'Store Supervisor' })
  assert(h.products.find((p) => p.code === hProduct.code).stock === hStock - 2, 'completing the order deducts stock')
  assert(store.reservedQty(h, hProduct.code) === 0, 'reservation is released after completion')
  assert(h.notifications.some((nt) => nt.memberId === hMember.id && nt.title.includes('Completed')), 'member receives the POS status update as a notification')
  assert(!h.journal.some((j) => j.sourceRef === 'MH-TEST'), 'online orders stay simulated and do not post to the ERP ledger')
  assert(h.onlineOrders[0].timeline.length >= 3, 'order timeline records every status change')

  // ==================== Marketplace state & vouchers ====================
  let mp = store.seedState()
  mp = store.demoReducer(mp, { type: 'CART_ADD', code: mp.products[2].code })
  assert(mp.cart.length === 1 && mp.cart[0].selected === true, 'marketplace cart line is selected by default')
  mp = store.demoReducer(mp, { type: 'CART_TOGGLE', code: mp.products[2].code })
  assert(mp.cart[0].selected === false, 'cart line can be deselected')
  mp = store.demoReducer(mp, { type: 'CART_SELECT_ALL', selected: true })
  assert(mp.cart[0].selected === true, 'select all restores selection')
  mp = store.demoReducer(mp, { type: 'SAVE_FOR_LATER', code: mp.products[2].code })
  assert(mp.cart.length === 0 && mp.savedForLater.length === 1, 'save for later moves the item out of the cart')
  mp = store.demoReducer(mp, { type: 'MOVE_TO_CART', code: mp.products[2].code })
  assert(mp.cart.length === 1 && mp.savedForLater.length === 0, 'move to cart restores the saved item')
  const favCode = mp.products[5].code
  const wasFav = mp.favorites.includes(favCode)
  mp = store.demoReducer(mp, { type: 'FAVORITE_TOGGLE', code: favCode })
  assert(mp.favorites.includes(favCode) === !wasFav, 'favorites toggle flips the state')
  mp = store.demoReducer(mp, { type: 'CLAIM_VOUCHER', code: 'VCH-50' })
  assert(mp.claimedVouchers.includes('VCH-50'), 'voucher can be claimed')
  mp = store.demoReducer(mp, { type: 'RECORD_SEARCH', term: 'milk' })
  assert(mp.recentSearches[0] === 'milk', 'recent searches are recorded')
  mp = store.demoReducer(mp, { type: 'VIEW_PRODUCT', code: mp.products[3].code })
  assert(mp.recentlyViewed[0] === mp.products[3].code, 'recently viewed is recorded')
  mp = store.demoReducer(mp, { type: 'SET_CART_VOUCHER', code: 'VCH-50' })
  assert(mp.cartVoucher === 'VCH-50', 'selected voucher is stored in the shared cart')

  const mh = await server.ssrLoadModule('/src/apps/member/marketHelpers.ts')
  const v50 = mh.VOUCHERS.find((v) => v.code === 'VCH-50')
  assert(mh.voucherDiscountFor(v50, 400, 0).ok === false, 'voucher below the minimum purchase is rejected')
  assert(mh.voucherDiscountFor(v50, 600, 0).discount === 50, 'voucher applies above the minimum purchase')
  const vfd = mh.VOUCHERS.find((v) => v.code === 'VCH-FD')
  assert(mh.voucherDiscountFor(vfd, 100, 50).delivery === 0, 'free-delivery voucher waives the delivery fee')

  // ==================== Local merchant marketplace ====================
  let mk = store.seedState()
  assert(mk.merchants.length >= 6 && mk.marketListings.length >= 18, 'marketplace seeds merchants and listings')
  const pendingListing = mk.marketListings.find((l) => l.status === 'Pending Approval')
  mk = store.demoReducer(mk, { type: 'APPROVE_LISTING', listingId: pendingListing.id, decision: 'Active', approver: 'Admin' })
  assert(mk.marketListings.find((l) => l.id === pendingListing.id).status === 'Active', 'listing approval publishes it to the Member Hub')
  mk = store.demoReducer(mk, { type: 'CART_ADD', code: 'MKT-2001', sellerId: 'MER-001' })
  assert(mk.cart[0].sellerId === 'MER-001', 'marketplace item is carted with its seller')
  const cartView = store.cartLines(mk)
  assert(cartView[0].market === true && cartView[0].sellerName.includes('Aling Nena'), 'cart resolves the local merchant name')
  const sellerStock = mk.marketListings.find((l) => l.id === 'MKT-2001').stock
  const mOrder = {
    id: 'ONL-MKT-TEST', ref: 'MH-MKT-TEST', sellerId: 'MER-001', sellerName: "Aling Nena's Fresh Produce",
    memberId: mk.members[0].id, memberName: mk.members[0].name, memberNo: mk.members[0].memberNo,
    items: [{ code: 'MKT-2001', name: 'Fresh Tomatoes 1kg', qty: 2, price: 65, memberPrice: 65, sellerId: 'MER-001', sellerName: "Aling Nena's Fresh Produce" }],
    subtotal: 130, discount: 0, deliveryFee: 0, total: 130, payment: 'Cash on Pickup', paymentStatus: 'Pending',
    fulfillment: 'Pickup', branch: 'Main Office', contact: '0917-000-0000', status: 'Pending Confirmation',
    timeline: [{ status: 'Pending Confirmation', at: store.DEMO_NOW, by: 'Member' }], createdAt: store.DEMO_NOW,
  }
  mk = store.demoReducer(mk, { type: 'PLACE_ORDER', order: mOrder })
  mk = store.demoReducer(mk, { type: 'ORDER_STATUS', orderId: 'ONL-MKT-TEST', status: 'Completed', by: 'Store Manager' })
  assert(mk.marketListings.find((l) => l.id === 'MKT-2001').stock === sellerStock - 2, 'completed marketplace order deducts the merchant listing stock')
  mk = store.demoReducer(mk, { type: 'MERCHANT_STATUS', merchantId: 'MER-001', status: 'Suspended' })
  assert(mk.merchants.find((m) => m.id === 'MER-001').status === 'Suspended', 'merchant status can be managed from the ERP')
  mk = store.demoReducer(mk, { type: 'RESET_DEMO_DATA', user: 'QA', scope: 'full' })
  assert(mk.marketListings.find((l) => l.id === 'MKT-2001').stock === store.seedState().marketListings.find((l) => l.id === 'MKT-2001').stock && mk.merchants.find((m) => m.id === 'MER-001').status === 'Active', 'marketplace resets to baseline')

  // ERP staff posting
  let mkt = store.seedState()
  const listingsBefore = mkt.marketListings.length
  mkt = store.demoReducer(mkt, { type: 'POST_LISTING', sellerId: 'MER-001', name: 'Test Squash 1kg', category: 'Fruits & Vegetables', price: 55, unit: 'kg', stock: 12, description: 'QA listing' })
  const posted = mkt.marketListings[0]
  assert(mkt.marketListings.length === listingsBefore + 1 && posted.status === 'Pending Approval', 'ERP posting creates a pending marketplace listing')
  assert(mkt.marketListings.filter((l) => l.id === posted.id).length === 1, 'posted listing id is unique')
  mkt = store.demoReducer(mkt, { type: 'APPROVE_LISTING', listingId: posted.id, decision: 'Active', approver: 'Admin' })
  assert(mkt.marketListings.find((l) => l.id === posted.id).status === 'Active', 'posted listing becomes visible after approval')

  // Merchant & category management
  let mc = store.seedState()
  const merchantsBefore = mc.merchants.length
  mc = store.demoReducer(mc, { type: 'ADD_MERCHANT', merchant: { name: 'QA Test Merchant', owner: 'QA Owner', category: 'Other', barangay: 'San Fernando', contact: '0917-000-0000', rating: 4.6 } })
  assert(mc.merchants.length === merchantsBefore + 1 && mc.merchants[0].status === 'Active', 'ERP can add a merchant')
  const dup = store.demoReducer(mc, { type: 'ADD_MERCHANT', merchant: { name: 'QA Test Merchant', owner: 'Dup', category: 'Other', barangay: 'X', contact: '1' } })
  assert(dup.merchants.length === mc.merchants.length, 'duplicate merchant names are rejected')
  mc = store.demoReducer(mc, { type: 'ADD_MARKET_CATEGORY', category: 'QA Category' })
  assert(mc.marketCategories.includes('QA Category'), 'ERP can add a marketplace category')
  mc = store.demoReducer(mc, { type: 'POST_LISTING', sellerId: mc.merchants[0].id, name: 'QA Listing', category: 'QA Category', price: 100, unit: 'pc', stock: 5, description: 'QA' })
  assert(mc.marketListings[0].category === 'QA Category' && mc.marketListings[0].sellerId === mc.merchants[0].id, 'listing can use the new merchant and category')
  mc = store.demoReducer(mc, { type: 'REMOVE_MARKET_CATEGORY', category: 'QA Category' })
  assert(!mc.marketCategories.includes('QA Category'), 'ERP can remove a marketplace category')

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
