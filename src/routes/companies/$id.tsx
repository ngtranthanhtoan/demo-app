import { createFileRoute, Link, useNavigate, useRouter, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import CompanyForm from '../../components/CompanyForm'
import { deleteCompany, getCompany, updateCompany, type CompanyInput } from '../../db/companies'
import { formatMoney } from '../../lib/format'

export const Route = createFileRoute('/companies/$id')({
  component: CompanyDetail,
  loader: async ({ params }) => {
    const data = await getCompany({ data: Number(params.id) })
    if (!data) throw notFound()
    return data
  },
  notFoundComponent: () => (
    <main className="page-wrap px-4 py-16 text-center">
      <p className="text-[var(--sea-ink-soft)]">Company not found.</p>
      <Link to="/companies" className="text-[var(--lagoon-deep)]">← Back to companies</Link>
    </main>
  ),
})

function CompanyDetail() {
  const { company, deals } = Route.useLoaderData()
  const navigate = useNavigate()
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)

  async function save(data: CompanyInput) {
    setBusy(true)
    try {
      await updateCompany({ data: { ...data, id: company.id } })
      await router.invalidate()
      setEditing(false)
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!confirm(`Delete ${company.name}?`)) return
    setBusy(true)
    try {
      await deleteCompany({ data: company.id })
      await router.invalidate()
      navigate({ to: '/companies' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <Link to="/companies" className="text-sm text-[var(--sea-ink-soft)] no-underline hover:underline">
        ← Back to companies
      </Link>

      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)]">{company.name}</h1>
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

      <section className="island-shell mb-6 rounded-2xl p-6 sm:p-8">
        {editing ? (
          <CompanyForm initial={company} submitLabel="Save changes" onSubmit={save} busy={busy} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">Industry</div>
              <div className="text-sm text-[var(--sea-ink)]">{company.industry || '—'}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">Domain</div>
              <div className="text-sm text-[var(--sea-ink)]">{company.domain || '—'}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">Notes</div>
              <div className="text-sm text-[var(--sea-ink)]">{company.notes || '—'}</div>
            </div>
          </div>
        )}
      </section>

      <h2 className="mb-3 text-lg font-semibold text-[var(--sea-ink)]">Deals ({deals.length})</h2>
      {deals.length === 0 ? (
        <p className="text-sm text-[var(--sea-ink-soft)]">No deals linked to this company yet.</p>
      ) : (
        <div className="island-shell overflow-hidden rounded-2xl">
          <table className="w-full text-sm">
            <tbody>
              {deals.map((d) => (
                <tr key={d.id} className="border-b border-[var(--line)] last:border-0">
                  <td className="px-4 py-3">
                    <Link to="/deals/$id" params={{ id: String(d.id) }} className="font-semibold text-[var(--sea-ink)] no-underline hover:underline">
                      {d.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[var(--sea-ink-soft)] capitalize">{d.stage}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[var(--sea-ink)]">{formatMoney(d.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
