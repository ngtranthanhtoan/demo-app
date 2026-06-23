import { createFileRoute, Link, useNavigate, useRouter, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import DealForm from '../../components/DealForm'
import { deleteDeal, getDeal, updateDeal, type DealInput } from '../../db/deals'
import { listCompanies } from '../../db/companies'
import { listContacts } from '../../db/contacts'
import { formatMoney } from '../../lib/format'

export const Route = createFileRoute('/deals/$id')({
  component: DealDetail,
  loader: async ({ params }) => {
    const deal = await getDeal({ data: Number(params.id) })
    if (!deal) throw notFound()
    const [companies, contacts] = await Promise.all([listCompanies(), listContacts()])
    return {
      deal,
      companies: companies.map((c) => ({ id: c.id, name: c.name })),
      contacts: contacts.map((c) => ({ id: c.id, name: `${c.first_name} ${c.last_name}`.trim() })),
    }
  },
  notFoundComponent: () => (
    <main className="page-wrap px-4 py-16 text-center">
      <p className="text-[var(--sea-ink-soft)]">Deal not found.</p>
      <Link to="/deals" className="text-[var(--lagoon-deep)]">← Back to pipeline</Link>
    </main>
  ),
})

function DealDetail() {
  const { deal, companies, contacts } = Route.useLoaderData()
  const navigate = useNavigate()
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)

  async function save(data: DealInput) {
    setBusy(true)
    try {
      await updateDeal({ data: { ...data, id: deal.id } })
      await router.invalidate()
      setEditing(false)
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!confirm(`Delete deal "${deal.title}"?`)) return
    setBusy(true)
    try {
      await deleteDeal({ data: deal.id })
      await router.invalidate()
      navigate({ to: '/deals' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <Link to="/deals" className="text-sm text-[var(--sea-ink-soft)] no-underline hover:underline">
        ← Back to pipeline
      </Link>

      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)]">{deal.title}</h1>
          <p className="m-0 text-sm text-[var(--sea-ink-soft)] capitalize">{deal.stage} · {formatMoney(deal.amount)}</p>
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
          <DealForm
            initial={{ ...deal, amount: deal.amount / 100 }}
            companies={companies}
            contacts={contacts}
            submitLabel="Save changes"
            onSubmit={save}
            busy={busy}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">Company</div>
              <div className="text-sm text-[var(--sea-ink)]">
                {deal.company_id ? (
                  <Link to="/companies/$id" params={{ id: String(deal.company_id) }} className="text-[var(--lagoon-deep)] no-underline hover:underline">
                    {deal.company_name}
                  </Link>
                ) : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">Contact</div>
              <div className="text-sm text-[var(--sea-ink)]">
                {deal.contact_id ? (
                  <Link to="/contacts/$id" params={{ id: String(deal.contact_id) }} className="text-[var(--lagoon-deep)] no-underline hover:underline">
                    {deal.contact_name}
                  </Link>
                ) : '—'}
              </div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">Notes</div>
              <div className="text-sm text-[var(--sea-ink)]">{deal.notes || '—'}</div>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
