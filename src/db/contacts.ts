import { createServerFn } from '@tanstack/react-start'
import { env } from 'cloudflare:workers'

export type ContactStatus = 'lead' | 'active' | 'inactive'

export interface Contact {
  id: number
  first_name: string
  last_name: string
  email: string
  phone: string
  company: string
  title: string
  status: ContactStatus
  notes: string
  created_at: string
  updated_at: string
}

export interface ContactInput {
  first_name: string
  last_name?: string
  email?: string
  phone?: string
  company?: string
  title?: string
  status?: ContactStatus
  notes?: string
}

const STATUSES: ContactStatus[] = ['lead', 'active', 'inactive']

function normalize(input: Partial<ContactInput> & Record<string, unknown>) {
  const status = STATUSES.includes(input?.status as ContactStatus)
    ? (input.status as ContactStatus)
    : 'lead'
  return {
    first_name: String(input?.first_name ?? '').trim(),
    last_name: String(input?.last_name ?? '').trim(),
    email: String(input?.email ?? '').trim(),
    phone: String(input?.phone ?? '').trim(),
    company: String(input?.company ?? '').trim(),
    title: String(input?.title ?? '').trim(),
    status,
    notes: String(input?.notes ?? '').trim(),
  }
}

export const listContacts = createServerFn({ method: 'GET' }).handler(async () => {
  const { results } = await env.DB.prepare(
    'SELECT * FROM contacts ORDER BY created_at DESC',
  ).all<Contact>()
  return results
})

export const getContact = createServerFn({ method: 'GET' })
  .validator((id: number) => Number(id))
  .handler(async ({ data: id }) => {
    return await env.DB.prepare('SELECT * FROM contacts WHERE id = ?')
      .bind(id)
      .first<Contact>()
  })

export const createContact = createServerFn({ method: 'POST' })
  .validator((d: ContactInput) => normalize(d))
  .handler(async ({ data }) => {
    if (!data.first_name) throw new Error('first_name is required')
    return await env.DB.prepare(
      `INSERT INTO contacts (first_name,last_name,email,phone,company,title,status,notes)
       VALUES (?,?,?,?,?,?,?,?) RETURNING *`,
    )
      .bind(
        data.first_name,
        data.last_name,
        data.email,
        data.phone,
        data.company,
        data.title,
        data.status,
        data.notes,
      )
      .first<Contact>()
  })

export const updateContact = createServerFn({ method: 'POST' })
  .validator((d: ContactInput & { id: number }) => ({
    id: Number(d.id),
    ...normalize(d),
  }))
  .handler(async ({ data }) => {
    return await env.DB.prepare(
      `UPDATE contacts SET first_name=?,last_name=?,email=?,phone=?,company=?,title=?,status=?,notes=?,
         updated_at=datetime('now')
       WHERE id=? RETURNING *`,
    )
      .bind(
        data.first_name,
        data.last_name,
        data.email,
        data.phone,
        data.company,
        data.title,
        data.status,
        data.notes,
        data.id,
      )
      .first<Contact>()
  })

export const deleteContact = createServerFn({ method: 'POST' })
  .validator((id: number) => Number(id))
  .handler(async ({ data: id }) => {
    await env.DB.prepare('DELETE FROM contacts WHERE id = ?').bind(id).run()
    return { ok: true }
  })

export const contactStats = createServerFn({ method: 'GET' }).handler(async () => {
  const { results } = await env.DB.prepare(
    'SELECT status, COUNT(*) as count FROM contacts GROUP BY status',
  ).all<{ status: ContactStatus; count: number }>()
  const total = results.reduce((a, r) => a + Number(r.count), 0)
  return { total, byStatus: results }
})

const SEED: ContactInput[] = [
  { first_name: 'Ada', last_name: 'Lovelace', email: 'ada@analytical.io', company: 'Analytical Engines', title: 'Founder', status: 'active', phone: '+1 202 555 0100' },
  { first_name: 'Grace', last_name: 'Hopper', email: 'grace@cobolworks.com', company: 'COBOL Works', title: 'CTO', status: 'active', phone: '+1 202 555 0142' },
  { first_name: 'Alan', last_name: 'Turing', email: 'alan@bombe.uk', company: 'Bletchley Ltd', title: 'Head of Research', status: 'lead', phone: '+44 20 7946 0011' },
  { first_name: 'Katherine', last_name: 'Johnson', email: 'kat@orbit.space', company: 'Orbit Dynamics', title: 'Lead Mathematician', status: 'lead' },
  { first_name: 'Margaret', last_name: 'Hamilton', email: 'margaret@apollo.dev', company: 'Apollo Software', title: 'Director of Engineering', status: 'inactive' },
]

export const seedContacts = createServerFn({ method: 'POST' }).handler(async () => {
  const existing = await env.DB.prepare('SELECT COUNT(*) as c FROM contacts').first<{ c: number }>()
  if ((existing?.c ?? 0) > 0) return { seeded: 0 }
  for (const c of SEED) {
    const n = normalize(c)
    await env.DB.prepare(
      `INSERT INTO contacts (first_name,last_name,email,phone,company,title,status,notes)
       VALUES (?,?,?,?,?,?,?,?)`,
    )
      .bind(n.first_name, n.last_name, n.email, n.phone, n.company, n.title, n.status, n.notes)
      .run()
  }
  return { seeded: SEED.length }
})
