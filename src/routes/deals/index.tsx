import { createFileRoute, Link } from '@tanstack/react-router'
import { DEAL_STAGES, listDeals, pipelineSummary, type DealRow, type DealStage } from '../../db/deals'
import { formatMoney } from '../../lib/format'

export const Route = createFileRoute('/deals/')({
  component: DealsBoard,
  loader: async () => ({
    deals: await listDeals(),
    summary: await pipelineSummary(),
  }),
})

const STAGE_LABEL: Record<DealStage, string> = {
  lead: 'Lead',
  qualified: 'Qualified',
  proposal: 'Proposal',
  won: 'Won',
  lost: 'Lost',
}

function DealsBoard() {
  const { deals, summary } = Route.useLoaderData()
  const byStage = (stage: DealStage) => (deals as DealRow[]).filter((d) => d.stage === stage)

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="island-kicker mb-1">CRM</p>
          <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">Pipeline</h1>
        </div>
        <Link
          to="/deals/new"
          className="rounded-full bg-[var(--lagoon-deep)] px-5 py-2.5 text-sm font-semibold text-white no-underline transition hover:-translate-y-0.5"
        >
          + New deal
        </Link>
      </div>

      <div className="island-shell mb-5 flex flex-wrap gap-6 rounded-2xl p-4 text-sm">
        <div>
          <div className="text-xs uppercase tracking-wide text-[var(--sea-ink-soft)]">Open pipeline</div>
          <div className="text-xl font-bold text-[var(--sea-ink)]">{formatMoney(summary.openTotal)}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wide text-[var(--sea-ink-soft)]">Won</div>
          <div className="text-xl font-bold text-emerald-700">{formatMoney(summary.wonTotal)}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wide text-[var(--sea-ink-soft)]">Total deals</div>
          <div className="text-xl font-bold text-[var(--sea-ink)]">{deals.length}</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        {DEAL_STAGES.map((stage) => {
          const items = byStage(stage)
          const total = items.reduce((a, d) => a + d.amount, 0)
          return (
            <div key={stage} className="island-shell rounded-2xl p-3">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-sm font-semibold text-[var(--sea-ink)]">{STAGE_LABEL[stage]}</span>
                <span className="text-xs text-[var(--sea-ink-soft)]">{items.length}</span>
              </div>
              <div className="mb-2 px-1 text-xs text-[var(--sea-ink-soft)]">{formatMoney(total)}</div>
              <div className="grid gap-2">
                {items.map((d) => (
                  <Link
                    key={d.id}
                    to="/deals/$id"
                    params={{ id: String(d.id) }}
                    className="block rounded-xl border border-[var(--line)] bg-white/50 p-3 no-underline transition hover:-translate-y-0.5"
                  >
                    <div className="text-sm font-semibold text-[var(--sea-ink)]">{d.title}</div>
                    {d.company_name && <div className="text-xs text-[var(--sea-ink-soft)]">{d.company_name}</div>}
                    <div className="mt-1 text-sm font-semibold text-[var(--lagoon-deep)]">{formatMoney(d.amount)}</div>
                  </Link>
                ))}
                {items.length === 0 && <p className="px-1 text-xs text-[var(--sea-ink-soft)]">—</p>}
              </div>
            </div>
          )
        })}
      </div>
    </main>
  )
}
