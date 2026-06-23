import { createFileRoute, Link } from '@tanstack/react-router'
import { listCompanies } from '../../db/companies'

export const Route = createFileRoute('/companies/')({
  component: CompaniesList,
  loader: async () => ({ companies: await listCompanies() }),
})

function CompaniesList() {
  const { companies } = Route.useLoaderData()

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="island-kicker mb-1">CRM</p>
          <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">Companies</h1>
        </div>
        <Link
          to="/companies/new"
          className="rounded-full bg-[var(--lagoon-deep)] px-5 py-2.5 text-sm font-semibold text-white no-underline transition hover:-translate-y-0.5"
        >
          + New company
        </Link>
      </div>

      {companies.length === 0 ? (
        <div className="island-shell rounded-2xl p-10 text-center text-[var(--sea-ink-soft)]">
          No companies yet. Create your first one.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((c) => (
            <Link
              key={c.id}
              to="/companies/$id"
              params={{ id: String(c.id) }}
              className="island-shell rounded-2xl p-5 no-underline transition hover:-translate-y-0.5"
            >
              <h2 className="mb-1 text-base font-semibold text-[var(--sea-ink)]">{c.name}</h2>
              {c.industry && <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{c.industry}</p>}
              {c.domain && <p className="m-0 text-xs text-[var(--sea-ink-soft)]">{c.domain}</p>}
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}
