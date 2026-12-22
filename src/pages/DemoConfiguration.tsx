import { Activity, AlertTriangle, ArrowRight, CheckCircle2, Database, FlaskConical, History, Play, PlayCircle, RefreshCcw, RotateCcw, ShieldCheck, Sparkles, Square, Timer, Trash2, UserPlus, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, KpiCard, Modal, Progress, Tabs, useToast } from '../components/ui'
import { DEMO_ROLES } from '../data/demo'
import { useRole } from '../lib/role'
import { AUTO_CLEANUP_OPTIONS, useDemo } from '../store/demoStore'

const SAMPLE_NAMES = ['Marisol T. Panganiban', 'Eduardo C. Ramos', 'Nenita B. Salazar', 'Ferdinand L. Aquino', 'Lorna M. Castillo', 'Arturo P. Villamor']

export function DemoConfiguration() {
  const { state, dispatch } = useDemo()
  const { roleId, role, setRoleId } = useRole()
  const toast = useToast()
  const [flow, setFlow] = useState<null | { scope: 'entries' | 'full' | 'default' }>(null)
  const [phase, setPhase] = useState<'confirm' | 'progress' | 'done'>('confirm')
  const [typed, setTyped] = useState('')
  const [activityOpen, setActivityOpen] = useState(false)

  const startFlow = (scope: 'entries' | 'full' | 'default') => {
    setFlow({ scope })
    setPhase('confirm')
    setTyped('')
  }

  const execute = () => {
    if (!flow) return
    setPhase('progress')
    window.setTimeout(() => {
      dispatch({ type: 'RESET_DEMO_DATA', user: role.person, scope: flow.scope })
      setPhase('done')
    }, 900)
  }

  const lastReset = state.resetHistory[0]
  const session = state.demoSession

  const failed = state.syncLogs.filter((l) => l.status === 'Failed')
  const balanced = state.journal.reduce((s, j) => s + j.lines.reduce((t, l) => t + l.debit - l.credit, 0), 0) === 0

  const generateData = () => {
    const name = SAMPLE_NAMES[state.members.length % SAMPLE_NAMES.length]
    dispatch({ type: 'ADD_MEMBER', member: { name, phone: `0917-${String(200 + state.members.length)}-${String(1000 + state.members.length)}`, email: `${name.split(' ')[0].toLowerCase()}.demo@loftcoop.demo`, branch: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'][state.members.length % 3], category: 'Regular', initialShare: 10000, initialSavings: 2500, occupation: 'Demo member' } })
    toast({ tone: 'success', title: 'Sample member generated', message: 'A member number was assigned and share/savings accounts were opened.' })
  }

  const generateTransactions = () => {
    const stamp = Date.now()
    const member = state.members[0]
    const account = state.savings.find((a) => a.member === member.name) ?? state.savings[0]
    const loan = state.loans.find((l) => l.balance > 0 && l.memberId === member.id) ?? state.loans.find((l) => l.balance > 0)
    const product = state.products[0]
    dispatch({ type: 'SHARE_CONTRIBUTION', memberId: member.id, amount: 5000, method: 'Cash', ref: `SC-DEMO-${stamp}` })
    if (account) dispatch({ type: 'SAVINGS_DEPOSIT', memberId: member.id, accountId: account.id, amount: 2000, orNo: `OR-DEMO-${stamp}`, method: 'Cash' })
    if (loan) dispatch({ type: 'PAY_LOAN', memberId: member.id, loanId: loan.id, amount: 1500, orNo: `OR-DEMO-${stamp}-L`, method: 'Cash' })
    dispatch({ type: 'RECEIVE_PO', poNo: `PO-DEMO-${stamp}`, supplier: 'Bauang Grocers Wholesale', amount: 24000, items: [{ code: product.code, qty: 10 }] })
    dispatch({ type: 'POST_DEPRECIATION', period: `DEMO-${stamp}`, amount: 12000 })
    toast({ tone: 'success', title: 'Sample transactions generated', message: '5 integrated events posted across modules.' })
  }

  const actionCards = [
    { title: 'Generate Sample Data', desc: 'Register a new demo member with share capital and savings accounts.', icon: UserPlus, tone: 'text-brand-600 bg-brand-50', count: `${state.members.length} members`, onClick: generateData, button: 'Generate member' },
    { title: 'Generate Sample Transactions', desc: 'Post a share contribution, savings deposit, loan payment, PO receiving and depreciation.', icon: PlayCircle, tone: 'text-emerald-600 bg-emerald-50', count: `${state.journal.length} journal entries`, onClick: generateTransactions, button: 'Generate 5 events' },
    { title: 'Clear Demo Transactions', desc: 'Restore transactional records (sales, journal, events, audit) to the seeded set. Master data is kept.', icon: Trash2, tone: 'text-amber-600 bg-amber-50', count: `${state.posSales.length} sales · ${state.syncLogs.length} events`, onClick: () => startFlow('entries'), button: 'Clear transactions' },
    { title: 'Reset Demo Database', desc: 'Restore every record, setting and session to the original presentation state.', icon: RotateCcw, tone: 'text-rose-600 bg-rose-50', count: 'Full restore', onClick: () => startFlow('full'), button: 'Reset demo' },
    { title: 'Restore Default Dataset', desc: 'Reload the fictional cooperative dataset exactly as delivered.', icon: Database, tone: 'text-violet-600 bg-violet-50', count: 'Default dataset', onClick: () => startFlow('default'), button: 'Restore defaults' },
    { title: 'View Integration Events', desc: 'Inspect every event sent between modules and applications.', icon: Activity, tone: 'text-sky-600 bg-sky-50', count: `${state.syncLogs.length} events`, onClick: () => toast({ tone: 'info', title: 'Open the events tab', message: 'Use the Integration events tab below for full details.' }), button: 'View events' },
  ]

  return (
    <div>
      <PageHeader
        title="Demo Environment"
        description="Presentation control center: generate activity, reset the environment and monitor integration health."
        badge={<Badge tone="warning">DEMO ENVIRONMENT</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">System Administration</span><span>·</span><span>Build v1.0 · The Loft I.T. Solutions</span><span>·</span><span>Data persisted in the demo service</span></>}
        actions={<><Link to="/admin/connected-apps" className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-[12px] font-medium text-slate-600 hover:bg-slate-50">Connected applications <ArrowRight size={12} /></Link><Link to="/admin/integration-monitor" className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand-600 px-3 text-[12px] font-medium text-white hover:bg-brand-700">Integration monitor <ArrowRight size={12} /></Link></>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-[11px] text-amber-900">
        <span className="inline-flex items-center gap-1 rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold tracking-wide"><Sparkles size={10} /> DEMO MODE ACTIVE</span>
        <span>All transactions are simulated. No bank, payment gateway or government system is connected.</span>
        <span className="ml-auto flex items-center gap-1 rounded bg-white/70 px-2 py-0.5 text-[9.5px] font-medium"><ShieldCheck size={10} className="text-emerald-600" /> Signed in as {role.name}</span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Members" value={String(state.members.length)} hint="Central member database" icon={<Users size={14} />} tone="default" />
        <KpiCard label="Products" value={String(state.products.length)} hint="Shared store catalog" icon={<Database size={14} />} tone="info" />
        <KpiCard label="POS sales" value={String(state.posSales.length)} hint="Across terminals" icon={<Activity size={14} />} tone="default" />
        <KpiCard label="Journal entries" value={String(state.journal.length)} delta={balanced ? 'Balanced' : 'Review'} hint="Accounting engine" icon={<FlaskConical size={14} />} tone={balanced ? 'positive' : 'danger'} />
        <KpiCard label="Integration events" value={String(state.syncLogs.length)} hint="Module to module" icon={<RefreshCcw size={14} />} tone="info" />
        <KpiCard label="Failed events" value={String(failed.length)} hint={failed.length ? 'Retry from monitor' : 'All clear'} icon={<AlertTriangle size={14} />} tone={failed.length ? 'warning' : 'positive'} />
      </div>

      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Play size={14} /></span>
            <div>
              <p className="text-[10.5px] font-semibold text-slate-700">Active demo session</p>
              <p className="font-mono text-[9px] text-slate-400">{session.id} · started {session.startedAt.slice(0, 16).replace('T', ' ')} by {session.startedBy}</p>
            </div>
          </div>
          <div className="hidden h-8 w-px bg-slate-100 sm:block" />
          <div className="flex flex-1 flex-wrap gap-x-5 gap-y-1 text-[9.5px]">
            <span><span className="text-slate-400">Demo records:</span> <b className="text-slate-600">{session.records.length}</b></span>
            <span><span className="text-slate-400">Status:</span> <b className={session.active ? 'text-emerald-600' : 'text-slate-500'}>{session.active ? 'Active' : 'Ended'}</b></span>
            <span><span className="text-slate-400">Last reset:</span> <b className="text-slate-600">{lastReset ? `${lastReset.action} · ${lastReset.status}` : 'None'}</b></span>
            <span><span className="text-slate-400">Auto-cleanup:</span> <b className="text-slate-600">{state.autoCleanup.enabled ? AUTO_CLEANUP_OPTIONS.find((o) => o.value === state.autoCleanup.interval)?.label : 'Disabled'}</b></span>
          </div>
          <div className="flex flex-wrap gap-1">
            <Button size="xs" icon={<Play size={10} />} onClick={() => { dispatch({ type: 'START_DEMO_SESSION', user: role.person }); toast({ tone: 'success', title: 'New demo session started', message: 'A fresh session ID was created and the environment restored.' }) }}>Start new session</Button>
            <Button size="xs" icon={<History size={10} />} onClick={() => setActivityOpen(true)}>View activity</Button>
            <Button size="xs" icon={<Square size={10} />} onClick={() => { dispatch({ type: 'END_DEMO_SESSION', user: role.person }); toast({ tone: 'info', title: 'Demo session ended', message: 'You can start a new session at any time.' }) }}>End session</Button>
          </div>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {actionCards.map((a) => (
              <div key={a.title} className="card flex flex-col p-3.5">
                <div className="flex items-start justify-between">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${a.tone}`}><a.icon size={15} /></span>
                  <span className="rounded bg-slate-50 px-1.5 py-0.5 text-[8.5px] font-medium text-slate-400 ring-1 ring-inset ring-slate-100">{a.count}</span>
                </div>
                <p className="mt-2 text-[11.5px] font-semibold text-slate-800">{a.title}</p>
                <p className="mt-0.5 flex-1 text-[9.5px] leading-snug text-slate-400">{a.desc}</p>
                <Button size="xs" className="mt-2 w-full justify-center" onClick={a.onClick}>{a.button}</Button>
              </div>
            ))}
          </div>

          <Tabs
            compact
            tabs={[
              {
                id: 'activity',
                label: 'Demo activity',
                count: state.auditLog.length,
                content: (
                  <div className="card overflow-hidden">
                    <div className="border-b border-slate-200 px-4 py-2"><p className="text-[11.5px] font-semibold text-slate-700">Audit trail · recent activity</p></div>
                    <div className="max-h-[280px] overflow-auto">
                      <table className="w-full text-left text-[10.5px]">
                        <thead className="table-head sticky top-0"><tr><th className="px-3 py-1.5">Time</th><th className="px-2 py-1.5">User</th><th className="px-2 py-1.5">Module</th><th className="px-2 py-1.5">Reference</th><th className="px-2 py-1.5">Change</th><th className="px-2 py-1.5">Status</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                          {state.auditLog.slice(0, 12).map((a) => (
                            <tr key={a.id}><td className="whitespace-nowrap px-3 py-1 text-slate-400">{a.timestamp.replace('T', ' ').slice(5, 16)}</td><td className="px-2 py-1 text-slate-600">{a.user}</td><td className="px-2 py-1"><Badge tone="neutral">{a.module}</Badge></td><td className="px-2 py-1 font-mono text-[9px] text-slate-500">{a.reference}</td><td className="px-2 py-1 text-slate-400">{a.previous} <span className="text-slate-300">→</span> <span className="text-slate-600">{a.next}</span></td><td className="px-2 py-1"><Badge>{a.status}</Badge></td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ),
              },
              {
                id: 'events',
                label: 'Integration events',
                count: state.syncLogs.length,
                content: (
                  <div className="card overflow-hidden">
                    <div className="max-h-[280px] overflow-auto">
                      <table className="w-full text-left text-[10.5px]">
                        <thead className="table-head sticky top-0"><tr><th className="px-3 py-1.5">Event</th><th className="px-2 py-1.5">Source</th><th className="px-2 py-1.5">Destination</th><th className="px-2 py-1.5">Transaction</th><th className="px-2 py-1.5">Status</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                          {state.syncLogs.slice(0, 14).map((l) => (
                            <tr key={l.id}><td className="px-3 py-1 font-mono text-[9px] text-slate-400">{l.id}</td><td className="px-2 py-1 text-slate-600">{l.source}</td><td className="px-2 py-1 text-slate-500">{l.target}</td><td className="px-2 py-1 text-slate-500">{l.event}</td><td className="px-2 py-1"><Badge>{l.status}</Badge></td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ),
              },
              {
                id: 'failed',
                label: 'Failed transactions',
                count: failed.length,
                content: (
                  <div className="card p-3">
                    {failed.length === 0 ? (
                      <p className="flex items-center justify-center gap-1.5 py-8 text-[11px] text-slate-400"><CheckCircle2 size={13} className="text-emerald-500" /> No failed transactions. All integrations processed successfully.</p>
                    ) : failed.map((f) => (
                      <div key={f.id} className="mb-1.5 flex items-start justify-between gap-3 rounded-lg border border-rose-100 bg-rose-50/50 p-2.5 last:mb-0">
                        <div><p className="text-[10.5px] font-medium text-rose-800">{f.event}</p><p className="text-[9px] text-rose-500">{f.message ?? 'Processing failed'} · {f.id}</p></div>
                        <Button size="xs" onClick={() => { dispatch({ type: 'RETRY_SYNC', logId: f.id }); toast({ tone: 'success', title: 'Event retried', message: `${f.id} processed successfully (demo).` }) }}>Retry</Button>
                      </div>
                    ))}
                  </div>
                ),
              },
              {
                id: 'status',
                label: 'Synchronization status',
                content: (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {state.apps.map((a) => (
                      <div key={a.id} className="card p-3">
                        <div className="flex items-center justify-between"><p className="text-[11.5px] font-semibold text-slate-700">{a.name}</p><Badge tone={a.enabled ? 'positive' : 'neutral'} dot>{a.enabled ? a.status : 'Disabled'}</Badge></div>
                        <p className="mt-1 text-[9.5px] text-slate-400">Active users: {a.activeUsers.toLocaleString()} · Last sync: Dec 19 · 10:40 AM</p>
                        <p className="text-[9.5px] text-slate-400">API: <span className="font-mono">{a.apiBase}</span> · v{a.version}</p>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${a.enabled ? 'bg-emerald-500' : 'bg-slate-300'}`} style={{ width: a.enabled ? '96%' : '20%' }} /></div>
                      </div>
                    ))}
                  </div>
                ),
              },
            ]}
          />
        </div>

        <div className="space-y-3">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><Timer size={13} className="text-brand-600" /> Auto-cleanup</h3>
              <button
                role="switch"
                aria-checked={state.autoCleanup.enabled}
                onClick={() => dispatch({ type: 'CONFIGURE_AUTO_CLEANUP', patch: { enabled: !state.autoCleanup.enabled } })}
                className={`relative h-4.5 w-8 rounded-full transition ${state.autoCleanup.enabled ? 'bg-brand-600' : 'bg-slate-300'}`}
              >
                <span className={`absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow transition-all ${state.autoCleanup.enabled ? 'left-4' : 'left-0.5'}`} />
              </button>
            </div>
            <p className="mt-0.5 text-[9.5px] leading-snug text-slate-400">Only demonstration data is cleaned. Configuration, accounts, permissions and settings are never removed.</p>
            <select
              value={state.autoCleanup.interval}
              disabled={!state.autoCleanup.enabled}
              onChange={(e) => dispatch({ type: 'CONFIGURE_AUTO_CLEANUP', patch: { interval: e.target.value as typeof state.autoCleanup.interval } })}
              className="field-input mt-2 text-[10.5px] disabled:bg-slate-50 disabled:text-slate-400"
            >
              {AUTO_CLEANUP_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <p className="mt-1.5 text-[9px] leading-snug text-slate-400">Inactivity is tracked across ERP, Member Portal and Store tabs in this browser. A warning is shown 2 minutes before cleanup.</p>
          </div>
          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Demo role</h3>
            <p className="text-[9.5px] text-slate-400">Controls the ERP sidebar and permissions.</p>
            <select value={roleId} onChange={(e) => setRoleId(e.target.value)} className="field-input mt-2 text-[11px]">
              {DEMO_ROLES.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.person}</option>)}
            </select>
            <p className="mt-1 text-[9px] text-slate-400">Scope: {role.scope}</p>
          </div>
          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Environment</h3>
            {[['Product', 'LOFT COOP ERP'], ['Version', '1.0.0 · Demo'], ['Data service', 'Central demo store'], ['Persistence', 'Browser localStorage'], ['Backend', 'Not connected'], ['Provider', 'The Loft I.T. Solutions']].map(([a, b]) => <p key={a} className="flex justify-between border-b border-slate-50 py-1 text-[10px] last:border-0"><span className="text-slate-400">{a}</span><span className="font-medium text-slate-600">{b}</span></p>)}
          </div>
          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Latest activity</h3>
            {state.auditLog.slice(0, 4).map((a) => (
              <div key={a.id} className="border-b border-slate-50 py-1.5 last:border-0">
                <p className="text-[10px] font-medium text-slate-600">{a.module} · {a.reference}</p>
                <p className="text-[9px] text-slate-400">{a.user} · {a.status} · {a.timestamp.slice(11, 16)}</p>
              </div>
            ))}
            <Link to="/admin/integration-monitor" className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-brand-600 hover:underline">Open integration monitor <ArrowRight size={10} /></Link>
          </div>
          <div className="card border-amber-100 p-4">
            <p className="flex items-center gap-1.5 text-[10.5px] font-semibold text-amber-800"><AlertTriangle size={12} /> Presentation note</p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-slate-500">Generated data is stored in this browser only. Reset before a new client presentation to return to the original dataset.</p>
          </div>
        </div>
      </div>

      <Modal
        open={flow !== null}
        onClose={() => phase !== 'progress' && setFlow(null)}
        title={phase === 'done' ? 'Demo environment restored' : flow?.scope === 'full' ? 'Reset Demo Environment?' : flow?.scope === 'entries' ? 'Clear demo entries?' : 'Restore default dataset?'}
        description="Applies to LOFT COOP ERP, LOFT Member Portal and LOFT Consumer Store / POS."
        size="sm"
        footer={
          phase === 'confirm' ? (
            <>
              <Button onClick={() => setFlow(null)}>Cancel</Button>
              <Button variant={flow?.scope === 'full' ? 'danger' : 'primary'} disabled={flow?.scope === 'full' && typed !== 'RESET'} onClick={execute}>
                {flow?.scope === 'full' ? 'Confirm reset' : flow?.scope === 'entries' ? 'Clear entries' : 'Restore dataset'}
              </Button>
            </>
          ) : phase === 'done' ? (
            <Button variant="primary" onClick={() => setFlow(null)}>Done</Button>
          ) : undefined
        }
      >
        {phase === 'confirm' && (
          <div className="space-y-3 text-[11.5px] leading-relaxed text-slate-600">
            {flow?.scope === 'full' ? (
              <p>This action will remove demonstration entries and restore the original LOFT COOP sample dataset. All simulated transactions created during the selected demo session will be cleared. System settings, accounts and permissions are preserved.</p>
            ) : flow?.scope === 'entries' ? (
              <p>Demo-created records and transactions will be deleted. Original sample members, products, inventory balances and default demo accounts are preserved, so the next presentation starts cleanly.</p>
            ) : (
              <p>The complete predefined sample database will be rebuilt: members, financial records, inventory, loans, collections, POS transactions and initial accounting balances.</p>
            )}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[10.5px]">
              <p className="flex justify-between"><span className="text-slate-500">Demo records in session</span><span className="font-medium text-slate-700">{session.records.length}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Applications affected</span><span className="font-medium text-slate-700">ERP · Member Portal · Store</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Protected</span><span className="font-medium text-slate-700">Settings · accounts · permissions</span></p>
            </div>
            {flow?.scope === 'full' && (
              <label className="block">
                <span className="field-label">Type <span className="font-mono font-semibold">RESET</span> to confirm</span>
                <input className="field-input" value={typed} onChange={(e) => setTyped(e.target.value.toUpperCase())} placeholder="RESET" />
              </label>
            )}
          </div>
        )}
        {phase === 'progress' && (
          <div className="py-5 text-center">
            <RefreshCcw className="mx-auto animate-spin text-brand-500" size={22} />
            <p className="mt-2 text-[12px] font-medium text-slate-700">Restoring demo environment…</p>
            <p className="text-[10px] text-slate-400">Reversing demo entries, restoring balances, inventory and accounting.</p>
            <Progress value={100} className="mt-3 animate-pulse" />
          </div>
        )}
        {phase === 'done' && lastReset && (
          <div>
            <div className={`flex items-center gap-2 rounded-lg p-3 ${lastReset.status === 'Success' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>
              <CheckCircle2 size={16} className="shrink-0" />
              <p className="text-[11.5px] font-medium">{lastReset.status === 'Success' ? 'Demo environment successfully restored.' : 'Reset failed – the environment was left unchanged (rolled back).'}</p>
            </div>
            <div className="mt-2 space-y-1 text-[10.5px]">
              {[['Reset date and time', lastReset.timestamp.replace('T', ' ').slice(0, 16)], ['Performed by', lastReset.user], ['Demo records cleared', String(lastReset.recordsCleared)], ['Modules restored', lastReset.modulesRestored.join(', ')], ['Reset status', lastReset.status]].map(([a, b]) => (
                <p key={a} className="flex justify-between gap-4 border-b border-slate-50 py-1"><span className="text-slate-400">{a}</span><span className="text-right font-medium text-slate-600">{b}</span></p>
              ))}
            </div>
            <p className="mt-2 text-[9px] text-slate-400">All three applications share this environment; the Member Portal and Store now show the restored data.</p>
          </div>
        )}
      </Modal>

      <Modal open={activityOpen} onClose={() => setActivityOpen(false)} title="Demo session activity" description={`${session.id} · ${session.records.length} tagged demo record(s)`} size="md" footer={<Button onClick={() => setActivityOpen(false)}>Close</Button>}>
        <div className="mb-2 rounded-lg bg-slate-50 px-3 py-2 text-[10px] text-slate-500">
          Every action during this session is tagged with <span className="font-mono">is_demo_data</span>, <span className="font-mono">demo_session_id</span>, <span className="font-mono">created_by</span>, <span className="font-mono">created_at</span>, <span className="font-mono">resettable</span> and <span className="font-mono">data_origin</span>.
        </div>
        <div className="max-h-[360px] overflow-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-[10.5px]">
            <thead className="table-head sticky top-0"><tr><th className="px-3 py-1.5">Record</th><th className="px-2 py-1.5">Entity</th><th className="px-2 py-1.5">Module</th><th className="px-2 py-1.5">Created by</th><th className="px-2 py-1.5">Session</th><th className="px-2 py-1.5">Origin</th><th className="px-2 py-1.5">Resettable</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {session.records.length === 0 ? (
                <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-400">No demo records in this session yet.</td></tr>
              ) : session.records.map((r) => (
                <tr key={r.id}><td className="px-3 py-1 font-mono text-[9px] text-slate-400">{r.id}</td><td className="px-2 py-1 text-slate-600">{r.entity}</td><td className="px-2 py-1 text-slate-500">{r.module}</td><td className="px-2 py-1 text-slate-500">{r.createdBy}</td><td className="px-2 py-1 font-mono text-[9px] text-slate-400">{r.sessionId}</td><td className="px-2 py-1"><Badge tone="info">{r.dataOrigin}</Badge></td><td className="px-2 py-1"><Badge tone="positive">{r.resettable ? 'Yes' : 'No'}</Badge></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  )
}
