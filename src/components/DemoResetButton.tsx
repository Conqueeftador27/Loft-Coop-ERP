import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { useRole } from '../lib/role'
import { useDemo } from '../store/demoStore'
import { Badge, Button, Modal, Progress, useToast } from './ui'

/**
 * Quick-access demo reset for authorized ERP administrators.
 * Restores the presentation baseline across the ERP, Member Portal and Store.
 */
export function DemoResetButton() {
  const { state, dispatch } = useDemo()
  const { roleId, role } = useRole()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState<'confirm' | 'progress' | 'done'>('confirm')
  const [ack, setAck] = useState(false)

  if (!['super-admin', 'gm'].includes(roleId)) return null

  const last = state.resetHistory[0]
  const sessionRecords = state.demoSession.records.length

  const start = () => {
    setAck(false)
    setPhase('confirm')
    setOpen(true)
  }

  const execute = () => {
    setPhase('progress')
    window.setTimeout(() => {
      dispatch({ type: 'RESET_DEMO_DATA', user: role.person, scope: 'full' })
      setPhase('done')
      toast({ tone: 'success', title: 'Demo environment restored', message: 'All demo entries were cleared and the baseline dataset restored.' })
    }, 700)
  }

  return (
    <>
      <button
        onClick={start}
        title="Reset demo data"
        className="flex h-7 items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-1.5 text-[10px] font-medium text-rose-600 transition hover:bg-rose-100"
      >
        <RotateCcw size={12} />
        <span className="hidden xl:inline">Reset demo</span>
      </button>

      <Modal
        open={open}
        onClose={() => phase !== 'progress' && setOpen(false)}
        title={phase === 'done' ? 'Demo environment restored' : 'Reset demo environment?'}
        description="Applies to LOFT COOP ERP, LOFT Member Portal and LOFT Consumer Store / POS."
        size="sm"
        footer={
          phase === 'confirm' ? (
            <>
              <Button onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="danger" disabled={!ack} onClick={execute}>Confirm reset</Button>
            </>
          ) : phase === 'done' ? (
            <Button variant="primary" onClick={() => setOpen(false)}>Done</Button>
          ) : undefined
        }
      >
        {phase === 'confirm' && (
          <div className="space-y-3 text-[11.5px] leading-relaxed text-slate-600">
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-800">
              <AlertTriangle size={15} className="mt-0.5 shrink-0" />
              <p>Demonstration entries and simulated transactions will be removed, and the original LOFT COOP sample dataset restored. System settings, user accounts and permissions are preserved.</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[10.5px]">
              <p className="flex justify-between"><span className="text-slate-500">Session</span><span className="font-mono">{state.demoSession.id}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Demo records to clear</span><span className="font-medium">{sessionRecords}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Applications affected</span><span className="font-medium">ERP · Portal · Store</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Performed by</span><span className="font-medium">{role.person}</span></p>
            </div>
            <label className="flex items-start gap-2 text-[10.5px] text-slate-600">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-0.5 accent-rose-600" />
              I understand this clears the current demonstration session and restores the baseline dataset.
            </label>
          </div>
        )}
        {phase === 'progress' && (
          <div className="py-5 text-center">
            <RotateCcw className="mx-auto animate-spin text-rose-500" size={22} />
            <p className="mt-2 text-[12px] font-medium text-slate-700">Restoring the demo environment…</p>
            <p className="text-[10px] text-slate-400">Reversing demo entries and restoring balances across all modules.</p>
            <Progress value={100} className="mt-3 animate-pulse" />
          </div>
        )}
        {phase === 'done' && last && (
          <div>
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-emerald-800">
              <CheckCircle2 size={16} className="shrink-0" />
              <p className="text-[11.5px] font-medium">{last.status === 'Success' ? 'Demo environment successfully restored.' : 'Reset failed – the environment was left unchanged.'}</p>
            </div>
            <div className="mt-2 space-y-1 text-[10.5px]">
              {[['Performed by', last.user], ['Records cleared', String(last.recordsCleared)], ['Modules restored', last.modulesRestored.join(', ')], ['Status', last.status]].map(([a, b]) => (
                <p key={a} className="flex justify-between gap-4 border-b border-slate-50 py-1"><span className="text-slate-400">{a}</span><span className="text-right font-medium text-slate-600">{b}</span></p>
              ))}
            </div>
            <p className="mt-2 flex items-center gap-1 text-[9px] text-slate-400"><Badge tone="neutral">DEMO</Badge> The Member Portal and Store now show the restored data.</p>
          </div>
        )}
      </Modal>
    </>
  )
}
