import { createServerFn } from '@tanstack/react-start'
import { env } from 'cloudflare:workers'

export type DealStage = 'lead' | 'qualified' | 'proposal' | 'won' | 'lost'
export const DEAL_STAGES: DealStage[] = ['lead', 'qualified', 'proposal', 'won', 'lost']

export interface Deal {
  id: number
  title: string
  company_id: number | null
  contact_id: number | null
  amount: number // cents
  stage: DealStage
  notes: string
  created_at: string
  updated_at: string
}

export interface DealRow extends Deal {
  company_name: string | null
  contact_name: string | null
}

export interface DealInput {
  title: string
  company_id?: number | null
  contact_id?: number | null
  amount?: number // dollars from form; converted to cents
  stage?: DealStage
  notes?: string
}

function normalize(input: Partial<DealInput> & Record<string, unknown>) {
  const stage = DEAL_STAGES.includes(input?.stage as DealStage)
    ? (input.stage as DealStage)
    : 'lead'
  const rawAmount = Number(input?.amount ?? 0)
  return {
    title: String(input?.title ?? '').trim(),
    company_id: input?.company_id ? Number(input.company_id) : null,
    contact_id: input?.contact_id ? Number(input.contact_id) : null,
    amount: Number.isFinite(rawAmount) ? Math.round(rawAmount * 100) : 0,
    stage,
    notes: String(input?.notes ?? '').trim(),
  }
}

const SELECT_JOINED = `
  SELECT d.*, c.name AS company_name,
         CASE WHEN p.id IS NULL THEN NULL
              ELSE trim(p.first_name || ' ' || p.last_name) END AS contact_name
  FROM deals d
  LEFT JOIN companies c ON c.id = d.company_id
  LEFT JOIN contacts p ON p.id = d.contact_id`

export const listDeals = createServerFn({ method: 'GET' }).handler(async () => {
  const { results } = await env.DB.prepare(
    `${SELECT_JOINED} ORDER BY d.updated_at DESC`,
  ).all<DealRow>()
  return results
})

export const getDeal = createServerFn({ method: 'GET' })
  .validator((id: number) => Number(id))
  .handler(async ({ data: id }) => {
    return await env.DB.prepare(`${SELECT_JOINED} WHERE d.id = ?`)
      .bind(id)
      .first<DealRow>()
  })

export const createDeal = createServerFn({ method: 'POST' })
  .validator((d: DealInput) => normalize(d))
  .handler(async ({ data }) => {
    if (!data.title) throw new Error('title is required')
    return await env.DB.prepare(
      `INSERT INTO deals (title,company_id,contact_id,amount,stage,notes)
       VALUES (?,?,?,?,?,?) RETURNING *`,
    )
      .bind(data.title, data.company_id, data.contact_id, data.amount, data.stage, data.notes)
      .first<Deal>()
  })

export const updateDeal = createServerFn({ method: 'POST' })
  .validator((d: DealInput & { id: number }) => ({ id: Number(d.id), ...normalize(d) }))
  .handler(async ({ data }) => {
    return await env.DB.prepare(
      `UPDATE deals SET title=?,company_id=?,contact_id=?,amount=?,stage=?,notes=?,
         updated_at=datetime('now')
       WHERE id=? RETURNING *`,
    )
      .bind(data.title, data.company_id, data.contact_id, data.amount, data.stage, data.notes, data.id)
      .first<Deal>()
  })

export const setDealStage = createServerFn({ method: 'POST' })
  .validator((d: { id: number; stage: DealStage }) => ({
    id: Number(d.id),
    stage: DEAL_STAGES.includes(d.stage) ? d.stage : 'lead',
  }))
  .handler(async ({ data }) => {
    return await env.DB.prepare(
      `UPDATE deals SET stage=?, updated_at=datetime('now') WHERE id=? RETURNING *`,
    )
      .bind(data.stage, data.id)
      .first<Deal>()
  })

export const deleteDeal = createServerFn({ method: 'POST' })
  .validator((id: number) => Number(id))
  .handler(async ({ data: id }) => {
    await env.DB.prepare('DELETE FROM deals WHERE id = ?').bind(id).run()
    return { ok: true }
  })

export const pipelineSummary = createServerFn({ method: 'GET' }).handler(async () => {
  const { results } = await env.DB.prepare(
    `SELECT stage, COUNT(*) AS count, COALESCE(SUM(amount),0) AS total
     FROM deals GROUP BY stage`,
  ).all<{ stage: DealStage; count: number; total: number }>()
  const byStage: Record<string, { count: number; total: number }> = {}
  for (const r of results) byStage[r.stage] = { count: Number(r.count), total: Number(r.total) }
  const openTotal = results
    .filter((r) => r.stage !== 'won' && r.stage !== 'lost')
    .reduce((a, r) => a + Number(r.total), 0)
  const wonTotal = byStage['won']?.total ?? 0
  return { byStage, openTotal, wonTotal }
})
