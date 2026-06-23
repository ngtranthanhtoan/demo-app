import { createServerFn } from '@tanstack/react-start'
import { env } from 'cloudflare:workers'

export type ActivityType = 'note' | 'call' | 'email' | 'meeting'
export const ACTIVITY_TYPES: ActivityType[] = ['note', 'call', 'email', 'meeting']

export interface Activity {
  id: number
  contact_id: number | null
  deal_id: number | null
  type: ActivityType
  body: string
  created_at: string
}

export interface ActivityRow extends Activity {
  contact_name: string | null
  deal_title: string | null
}

export interface ActivityInput {
  contact_id?: number | null
  deal_id?: number | null
  type?: ActivityType
  body: string
}

function normalize(input: Partial<ActivityInput> & Record<string, unknown>) {
  const type = ACTIVITY_TYPES.includes(input?.type as ActivityType)
    ? (input.type as ActivityType)
    : 'note'
  return {
    contact_id: input?.contact_id ? Number(input.contact_id) : null,
    deal_id: input?.deal_id ? Number(input.deal_id) : null,
    type,
    body: String(input?.body ?? '').trim(),
  }
}

const SELECT_JOINED = `
  SELECT a.*,
         CASE WHEN p.id IS NULL THEN NULL ELSE trim(p.first_name || ' ' || p.last_name) END AS contact_name,
         d.title AS deal_title
  FROM activities a
  LEFT JOIN contacts p ON p.id = a.contact_id
  LEFT JOIN deals d ON d.id = a.deal_id`

export const listRecentActivities = createServerFn({ method: 'GET' })
  .validator((limit?: number) => (limit ? Number(limit) : 20))
  .handler(async ({ data: limit }) => {
    const { results } = await env.DB.prepare(
      `${SELECT_JOINED} ORDER BY a.created_at DESC LIMIT ?`,
    )
      .bind(limit)
      .all<ActivityRow>()
    return results
  })

export const listActivitiesForContact = createServerFn({ method: 'GET' })
  .validator((contactId: number) => Number(contactId))
  .handler(async ({ data: contactId }) => {
    const { results } = await env.DB.prepare(
      `SELECT * FROM activities WHERE contact_id = ? ORDER BY created_at DESC`,
    )
      .bind(contactId)
      .all<Activity>()
    return results
  })

export const createActivity = createServerFn({ method: 'POST' })
  .validator((d: ActivityInput) => normalize(d))
  .handler(async ({ data }) => {
    if (!data.body) throw new Error('body is required')
    return await env.DB.prepare(
      `INSERT INTO activities (contact_id,deal_id,type,body) VALUES (?,?,?,?) RETURNING *`,
    )
      .bind(data.contact_id, data.deal_id, data.type, data.body)
      .first<Activity>()
  })

export const deleteActivity = createServerFn({ method: 'POST' })
  .validator((id: number) => Number(id))
  .handler(async ({ data: id }) => {
    await env.DB.prepare('DELETE FROM activities WHERE id = ?').bind(id).run()
    return { ok: true }
  })
