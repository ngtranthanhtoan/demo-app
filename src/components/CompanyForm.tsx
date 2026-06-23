import { useState } from 'react'
import type { CompanyInput } from '../db/companies'

const FIELD =
  'w-full rounded-xl border border-[var(--line)] bg-white/60 px-3 py-2 text-sm text-[var(--sea-ink)] outline-none transition focus:border-[rgba(50,143,151,0.6)] focus:bg-white'
const LABEL = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]'

export default function CompanyForm({
  initial,
  submitLabel,
  onSubmit,
  busy,
}: {
  initial?: Partial<CompanyInput>
  submitLabel: string
  onSubmit: (data: CompanyInput) => void
  busy?: boolean
}) {
  const [form, setForm] = useState<CompanyInput>({
    name: initial?.name ?? '',
    domain: initial?.domain ?? '',
    industry: initial?.industry ?? '',
    notes: initial?.notes ?? '',
  })
  const [error, setError] = useState('')

  function set<K extends keyof CompanyInput>(key: K, value: CompanyInput[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name?.trim()) return setError('Company name is required.')
    setError('')
    onSubmit(form)
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      {error && (
        <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL}>Name *</label>
          <input className={FIELD} value={form.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div>
          <label className={LABEL}>Industry</label>
          <input className={FIELD} value={form.industry} onChange={(e) => set('industry', e.target.value)} />
        </div>
        <div>
          <label className={LABEL}>Domain</label>
          <input className={FIELD} value={form.domain} onChange={(e) => set('domain', e.target.value)} placeholder="acme.com" />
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
