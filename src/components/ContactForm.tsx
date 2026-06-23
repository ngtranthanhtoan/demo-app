import { useState } from 'react'
import type { ContactInput, ContactStatus } from '../db/contacts'

const STATUS_OPTIONS: ContactStatus[] = ['lead', 'active', 'inactive']

const FIELD =
  'w-full rounded-xl border border-[var(--line)] bg-white/60 px-3 py-2 text-sm text-[var(--sea-ink)] outline-none transition focus:border-[rgba(50,143,151,0.6)] focus:bg-white'
const LABEL = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]'

export default function ContactForm({
  initial,
  submitLabel,
  onSubmit,
  busy,
}: {
  initial?: Partial<ContactInput>
  submitLabel: string
  onSubmit: (data: ContactInput) => void
  busy?: boolean
}) {
  const [form, setForm] = useState<ContactInput>({
    first_name: initial?.first_name ?? '',
    last_name: initial?.last_name ?? '',
    email: initial?.email ?? '',
    phone: initial?.phone ?? '',
    company: initial?.company ?? '',
    title: initial?.title ?? '',
    status: initial?.status ?? 'lead',
    notes: initial?.notes ?? '',
  })
  const [error, setError] = useState('')

  function set<K extends keyof ContactInput>(key: K, value: ContactInput[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.first_name?.trim()) {
      setError('First name is required.')
      return
    }
    setError('')
    onSubmit(form)
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      {error && (
        <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL}>First name *</label>
          <input className={FIELD} value={form.first_name} onChange={(e) => set('first_name', e.target.value)} />
        </div>
        <div>
          <label className={LABEL}>Last name</label>
          <input className={FIELD} value={form.last_name} onChange={(e) => set('last_name', e.target.value)} />
        </div>
        <div>
          <label className={LABEL}>Email</label>
          <input className={FIELD} type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </div>
        <div>
          <label className={LABEL}>Phone</label>
          <input className={FIELD} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </div>
        <div>
          <label className={LABEL}>Company</label>
          <input className={FIELD} value={form.company} onChange={(e) => set('company', e.target.value)} />
        </div>
        <div>
          <label className={LABEL}>Title</label>
          <input className={FIELD} value={form.title} onChange={(e) => set('title', e.target.value)} />
        </div>
        <div>
          <label className={LABEL}>Status</label>
          <select className={FIELD} value={form.status} onChange={(e) => set('status', e.target.value as ContactStatus)}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className={LABEL}>Notes</label>
        <textarea className={FIELD} rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
      </div>
      <div className="flex gap-3">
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
