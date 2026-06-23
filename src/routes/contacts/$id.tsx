import { createFileRoute, Link, useNavigate, useRouter, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import ContactForm from '../../components/ContactForm'
import { StatusBadge } from './index'
import { deleteContact, getContact, updateContact, type ContactInput } from '../../db/contacts'

export const Route = createFileRoute('/contacts/$id')({
  component: ContactDetail,
  loader: async ({ params }) => {
    const contact = await getContact({ data: Number(params.id) })
    if (!contact) throw notFound()
    return { contact }
  },
  notFoundComponent: () => (
    <main className="page-wrap px-4 py-16 text-center">
      <p className="text-[var(--sea-ink-soft)]">Contact not found.</p>
      <Link to="/contacts" className="text-[var(--lagoon-deep)]">← Back to contacts</Link>
    </main>
  ),
})

function ContactDetail() {
  const { contact } = Route.useLoaderData()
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
    </main>
  )
}
