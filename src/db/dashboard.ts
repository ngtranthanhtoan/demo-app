import { createServerFn } from '@tanstack/react-start'
import { env } from 'cloudflare:workers'
import type { ContactStatus } from './contacts'
import type { DealStage } from './deals'

export const dashboardSummary = createServerFn({ method: 'GET' }).handler(async () => {
  const db = env.DB

  const contactsByStatus = await db
    .prepare('SELECT status, COUNT(*) AS count FROM contacts GROUP BY status')
    .all<{ status: ContactStatus; count: number }>()

  const dealsByStage = await db
    .prepare('SELECT stage, COUNT(*) AS count, COALESCE(SUM(amount),0) AS total FROM deals GROUP BY stage')
    .all<{ stage: DealStage; count: number; total: number }>()

  const companies = await db.prepare('SELECT COUNT(*) AS c FROM companies').first<{ c: number }>()
  const contacts = await db.prepare('SELECT COUNT(*) AS c FROM contacts').first<{ c: number }>()

  const contactStatus: Record<string, number> = {}
  for (const r of contactsByStatus.results) contactStatus[r.status] = Number(r.count)

  let openTotal = 0
  let wonTotal = 0
  let dealCount = 0
  const stageTotals: Record<string, { count: number; total: number }> = {}
  for (const r of dealsByStage.results) {
    stageTotals[r.stage] = { count: Number(r.count), total: Number(r.total) }
    dealCount += Number(r.count)
    if (r.stage === 'won') wonTotal += Number(r.total)
    else if (r.stage !== 'lost') openTotal += Number(r.total)
  }

  return {
    contacts: Number(contacts?.c ?? 0),
    companies: Number(companies?.c ?? 0),
    dealCount,
    openTotal,
    wonTotal,
    contactStatus,
    stageTotals,
  }
})
