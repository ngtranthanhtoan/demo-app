import { createFileRoute, Link } from '@tanstack/react-router'
import { dashboardSummary } from '../db/dashboard'
import { listRecentActivities } from '../db/activities'
import { formatMoney } from '../lib/format'

export const Route = createFileRoute('/dashboard')({
  component: Dashboard,
  loader: async () => ({
    summary: await dashboardSummary(),
    activities: await listRecentActivities({ data: 12 }),
  }),
})

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="island-shell rounded-2xl p-5">
      <div className="text-xs uppercase tracking-wide text-[var(--sea-ink-soft)]">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${accent ?? 'text-[var(--sea-ink)]'}`}>{value}</div>
    </div>
  )
}

function Dashboard() {
  const { summary, activities } = Route.useLoaderData()

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <p className="island-kicker mb-1">CRM</p>
      <h1 className="display-title mb-6 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">Dashboard</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open pipeline" value={formatMoney(summary.openTotal)} accent="text-[var(--lagoon-deep)]" />
        <Stat label="Won" value={formatMoney(summary.wonTotal)} accent="text-emerald-700" />
        <Stat label="Contacts" value={String(summary.contacts)} />
        <Stat label="Companies" value={String(summary.companies)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="island-shell rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--sea-ink)]">Contacts by status</h2>
            <Link to="/contacts" className="text-sm text-[var(--lagoon-deep)] no-underline hover:underline">View all →</Link>
          </div>
          <div className="grid gap-2">
            {(['lead', 'active', 'inactive'] as const).map((s) => (
              <div key={s} className="flex items-center justify-between border-b border-[var(--line)] py-2 last:border-0">
                <span className="capitalize text-[var(--sea-ink-soft)]">{s}</span>
                <span className="font-semibold text-[var(--sea-ink)]">{summary.contactStatus[s] ?? 0}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="island-shell rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--sea-ink)]">Recent activity</h2>
            <span className="text-sm text-[var(--sea-ink-soft)]">{summary.dealCount} deals</span>
          </div>
          {activities.length === 0 ? (
            <p className="text-sm text-[var(--sea-ink-soft)]">No activity logged yet. Add notes from a contact's page.</p>
          ) : (
            <ul className="m-0 grid list-none gap-3 p-0">
              {activities.map((a) => (
                <li key={a.id} className="border-b border-[var(--line)] pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[rgba(79,184,178,0.18)] px-2 py-0.5 text-xs font-semibold capitalize text-[var(--lagoon-deep)]">{a.type}</span>
                    <span className="text-xs text-[var(--sea-ink-soft)]">{a.created_at}</span>
                  </div>
                  <p className="m-0 mt-1 text-sm text-[var(--sea-ink)]">{a.body}</p>
                  {(a.contact_name || a.deal_title) && (
                    <p className="m-0 text-xs text-[var(--sea-ink-soft)]">
                      {a.contact_name ? `re: ${a.contact_name}` : ''}{a.deal_title ? ` · ${a.deal_title}` : ''}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
