import { createFileRoute, Link, useNavigate, useRouter, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import ContactForm from '../../components/ContactForm'
import { StatusBadge } from './index'
import { deleteContact, getContact, updateContact, type ContactInput } from '../../db/contacts'
import {
  ACTIVITY_TYPES,
  createActivity,
  listActivitiesForContact,
  type ActivityType,
} from '../../db/activities'

export const Route = createFileRoute('/contacts/$id')({
  component: ContactDetail,
  loader: async ({ params }) => {
    const id = Number(params.id)
    const contact = await getContact({ data: id })
    if (!contact) throw notFound()
    const activities = await listActivitiesForContact({ data: id })
    return { contact, activities }
  },
  notFoundComponent: () => (
    <main className="page-wrap px-4 py-16 text-center">
      <p className="text-[var(--sea-ink-soft)]">Contact not found.</p>
      <Link to="/contacts" className="text-[var(--lagoon-deep)]">← Back to contacts</Link>
    </main>
  ),
})

function ContactDetail() {
  const { contact, activities } = Route.useLoaderData()
  const navigate = useNavigate()
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)

  async function save(data: ContactInput) {
    setBusy(true)
    try {
      await updateContact({ data: { ...data, id: contact.id } })
      await router.invalidate()
      setEditing(false)
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!confirm(`Delete ${contact.first_name} ${contact.last_name}?`)) return
    setBusy(true)
    try {
      await deleteContact({ data: contact.id })
      await router.invalidate()
      navigate({ to: '/contacts' })
    } finally {
      setBusy(false)
    }
  }

  const field = (label: string, value: string) => (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">{label}</div>
      <div className="text-sm text-[var(--sea-ink)]">{value || '—'}</div>
    </div>
  )

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <Link to="/contacts" className="text-sm text-[var(--sea-ink-soft)] no-underline hover:underline">
        ← Back to contacts
      </Link>

      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)]">
            {contact.first_name} {contact.last_name}
          </h1>
          <StatusBadge status={contact.status} />
        </div>
        {!editing && (
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(true)}
              className="rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-4 py-2 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:-translate-y-0.5"
            >
              Edit
            </button>
            <button
              onClick={remove}
              disabled={busy}
              className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      <section className="island-shell rounded-2xl p-6 sm:p-8">
        {editing ? (
          <ContactForm initial={contact} submitLabel="Save changes" onSubmit={save} busy={busy} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {field('Company', contact.company)}
            {field('Title', contact.title)}
            {field('Email', contact.email)}
            {field('Phone', contact.phone)}
            <div className="sm:col-span-2">{field('Notes', contact.notes)}</div>
            <div className="sm:col-span-2 text-xs text-[var(--sea-ink-soft)]">
              Added {contact.created_at} · Updated {contact.updated_at}
            </div>
          </div>
        )}
      </section>

      <ActivityLog contactId={contact.id} activities={activities} />
    </main>
  )
}

function ActivityLog({
  contactId,
  activities,
}: {
  contactId: number
  activities: { id: number; type: string; body: string; created_at: string }[]
}) {
  const router = useRouter()
  const [type, setType] = useState<ActivityType>('note')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)

  async function add(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim()) return
    setBusy(true)
    try {
      await createActivity({ data: { contact_id: contactId, type, body } })
      setBody('')
      setType('note')
      await router.invalidate()
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="island-shell mt-6 rounded-2xl p-6">
      <h2 className="mb-4 text-lg font-semibold text-[var(--sea-ink)]">Activity</h2>
      <form onSubmit={add} className="mb-5 grid gap-3">
        <div className="flex gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ActivityType)}
            className="rounded-xl border border-[var(--line)] bg-white/60 px-3 py-2 text-sm capitalize outline-none"
          >
            {ACTIVITY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Log a note, call, email…"
            className="flex-1 rounded-xl border border-[var(--line)] bg-white/60 px-3 py-2 text-sm outline-none focus:border-[rgba(50,143,151,0.6)]"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-[var(--lagoon-deep)] px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {busy ? 'Adding…' : 'Add'}
          </button>
        </div>
      </form>

      {activities.length === 0 ? (
        <p className="text-sm text-[var(--sea-ink-soft)]">No activity yet.</p>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {activities.map((a) => (
            <li key={a.id} className="border-b border-[var(--line)] pb-3 last:border-0 last:pb-0">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[rgba(79,184,178,0.18)] px-2 py-0.5 text-xs font-semibold capitalize text-[var(--lagoon-deep)]">
                  {a.type}
                </span>
                <span className="text-xs text-[var(--sea-ink-soft)]">{a.created_at}</span>
              </div>
              <p className="m-0 mt-1 text-sm text-[var(--sea-ink)]">{a.body}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
