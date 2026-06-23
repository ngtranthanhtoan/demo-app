import { createServerFn } from '@tanstack/react-start'
import { env } from 'cloudflare:workers'

export interface Company {
  id: number
  name: string
  domain: string
  industry: string
  notes: string
  created_at: string
  updated_at: string
}

export interface CompanyInput {
  name: string
  domain?: string
  industry?: string
  notes?: string
}

function normalize(input: Partial<CompanyInput> & Record<string, unknown>) {
  return {
    name: String(input?.name ?? '').trim(),
    domain: String(input?.domain ?? '').trim(),
    industry: String(input?.industry ?? '').trim(),
    notes: String(input?.notes ?? '').trim(),
  }
}

export const listCompanies = createServerFn({ method: 'GET' }).handler(async () => {
  const { results } = await env.DB.prepare(
    'SELECT * FROM companies ORDER BY name COLLATE NOCASE ASC',
  ).all<Company>()
  return results
})

export const getCompany = createServerFn({ method: 'GET' })
  .validator((id: number) => Number(id))
  .handler(async ({ data: id }) => {
    const company = await env.DB.prepare('SELECT * FROM companies WHERE id = ?')
      .bind(id)
      .first<Company>()
    if (!company) return null
    const { results: deals } = await env.DB.prepare(
      'SELECT id, title, amount, stage FROM deals WHERE company_id = ? ORDER BY created_at DESC',
    )
      .bind(id)
      .all<{ id: number; title: string; amount: number; stage: string }>()
    return { company, deals }
  })

export const createCompany = createServerFn({ method: 'POST' })
  .validator((d: CompanyInput) => normalize(d))
  .handler(async ({ data }) => {
    if (!data.name) throw new Error('name is required')
    return await env.DB.prepare(
      `INSERT INTO companies (name,domain,industry,notes) VALUES (?,?,?,?) RETURNING *`,
    )
      .bind(data.name, data.domain, data.industry, data.notes)
      .first<Company>()
  })

export const updateCompany = createServerFn({ method: 'POST' })
  .validator((d: CompanyInput & { id: number }) => ({ id: Number(d.id), ...normalize(d) }))
  .handler(async ({ data }) => {
    return await env.DB.prepare(
      `UPDATE companies SET name=?,domain=?,industry=?,notes=?,updated_at=datetime('now')
       WHERE id=? RETURNING *`,
    )
      .bind(data.name, data.domain, data.industry, data.notes, data.id)
      .first<Company>()
  })

export const deleteCompany = createServerFn({ method: 'POST' })
  .validator((id: number) => Number(id))
  .handler(async ({ data: id }) => {
    await env.DB.prepare('DELETE FROM companies WHERE id = ?').bind(id).run()
    return { ok: true }
  })
