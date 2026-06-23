import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { listContacts, seedContacts, type Contact, type ContactStatus } from '../../db/contacts'

export const Route = createFileRoute('/contacts/')({
  component: ContactsList,
  loader: async () => ({ contacts: await listContacts() }),
})

const STATUS_STYLE: Record<ContactStatus, string> = {
  lead: 'bg-amber-100 text-amber-800 border-amber-200',
  active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  inactive: 'bg-slate-100 text-slate-600 border-slate-200',
}

export function StatusBadge({ status }: { status: ContactStatus }) {
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[status] ?? STATUS_STYLE.lead}`}>
      {status}
    </span>
  )
}

function ContactsList() {
  const { contacts } = Route.useLoaderData()
  const router = useRouter()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'all' | ContactStatus>('all')
  const [seeding, setSeeding] = useState(false)

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (contacts as Contact[]).filter((c) => {
      if (status !== 'all' && c.status !== status) return false
      if (!needle) return true
      return [c.first_name, c.last_name, c.email, c.company, c.title]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
  }, [contacts, q, status])

  async function seed() {
    setSeeding(true)
    try {
      await seedContacts()
      await router.invalidate()
    } finally {
      setSeeding(false)
    }
  }

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="island-kicker mb-1">CRM</p>
          <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">Contacts</h1>
        </div>
        <Link
          to="/contacts/new"
          className="rounded-full bg-[var(--lagoon-deep)] px-5 py-2.5 text-sm font-semibold text-white no-underline transition hover:-translate-y-0.5"
        >
          + New contact
        </Link>
      </div>

      <div className="island-shell mb-5 flex flex-wrap items-center gap-3 rounded-2xl p-4">
        <input
          placeholder="Search name, email, company…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="min-w-[220px] flex-1 rounded-xl border border-[var(--line)] bg-white/60 px-3 py-2 text-sm outline-none focus:border-[rgba(50,143,151,0.6)]"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'all' | ContactStatus)}
          className="rounded-xl border border-[var(--line)] bg-white/60 px-3 py-2 text-sm outline-none"
        >
          <option value="all">All statuses</option>
          <option value="lead">Lead</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <span className="text-sm text-[var(--sea-ink-soft)]">{filtered.length} shown</span>
      </div>

      {contacts.length === 0 ? (
        <div className="island-shell rounded-2xl p-10 text-center">
          <p className="mb-4 text-[var(--sea-ink-soft)]">No contacts yet.</p>
          <button
            onClick={seed}
            disabled={seeding}
            className="rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-5 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {seeding ? 'Seeding…' : 'Load sample contacts'}
          </button>
        </div>
      ) : (
        <div className="island-shell overflow-hidden rounded-2xl">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] text-left text-xs uppercase tracking-wide text-[var(--sea-ink-soft)]">
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="hidden px-4 py-3 font-semibold sm:table-cell">Company</th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">Email</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b border-[var(--line)] last:border-0 transition hover:bg-[var(--link-bg-hover)]">
                  <td className="px-4 py-3">
                    <Link to="/contacts/$id" params={{ id: String(c.id) }} className="font-semibold text-[var(--sea-ink)] no-underline hover:underline">
                      {c.first_name} {c.last_name}
                    </Link>
                    {c.title && <div className="text-xs text-[var(--sea-ink-soft)]">{c.title}</div>}
                  </td>
                  <td className="hidden px-4 py-3 text-[var(--sea-ink-soft)] sm:table-cell">{c.company || '—'}</td>
                  <td className="hidden px-4 py-3 text-[var(--sea-ink-soft)] md:table-cell">{c.email || '—'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
