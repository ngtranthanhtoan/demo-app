import { useState } from 'react'
import { DEAL_STAGES, type DealInput, type DealStage } from '../db/deals'

const FIELD =
  'w-full rounded-xl border border-[var(--line)] bg-white/60 px-3 py-2 text-sm text-[var(--sea-ink)] outline-none transition focus:border-[rgba(50,143,151,0.6)] focus:bg-white'
const LABEL = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]'

export default function DealForm({
  initial,
  companies,
  contacts,
  submitLabel,
  onSubmit,
  busy,
}: {
  initial?: Partial<DealInput>
  companies: { id: number; name: string }[]
  contacts: { id: number; name: string }[]
  submitLabel: string
  onSubmit: (data: DealInput) => void
  busy?: boolean
}) {
  const [form, setForm] = useState<DealInput>({
    title: initial?.title ?? '',
    company_id: initial?.company_id ?? null,
    contact_id: initial?.contact_id ?? null,
    amount: initial?.amount ?? 0,
    stage: initial?.stage ?? 'lead',
    notes: initial?.notes ?? '',
  })
  const [error, setError] = useState('')

  function set<K extends keyof DealInput>(key: K, value: DealInput[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title?.trim()) return setError('Deal title is required.')
    setError('')
    onSubmit(form)
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      {error && (
        <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
      <div>
        <label className={LABEL}>Title *</label>
        <input className={FIELD} value={form.title} onChange={(e) => set('title', e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL}>Amount (USD)</label>
          <input
            className={FIELD}
            type="number"
            min="0"
            step="100"
            value={form.amount}
            onChange={(e) => set('amount', Number(e.target.value))}
          />
        </div>
        <div>
          <label className={LABEL}>Stage</label>
          <select className={FIELD} value={form.stage} onChange={(e) => set('stage', e.target.value as DealStage)}>
            {DEAL_STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL}>Company</label>
          <select
            className={FIELD}
            value={form.company_id ?? ''}
            onChange={(e) => set('company_id', e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">— none —</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL}>Contact</label>
          <select
            className={FIELD}
            value={form.contact_id ?? ''}
            onChange={(e) => set('contact_id', e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">— none —</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className={LABEL}>Notes</label>
        <textarea className={FIELD} rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
      </div>
      <div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-[var(--lagoon-deep)] px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
        >
          {busy ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
