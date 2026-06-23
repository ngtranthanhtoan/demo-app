import { createServerFn } from '@tanstack/react-start'
import { env } from 'cloudflare:workers'

// Idempotent: seeds a full sample CRM (companies, contacts, deals, activities)
// only when the contacts table is empty.
export const seedSampleData = createServerFn({ method: 'POST' }).handler(async () => {
  const db = env.DB
  const existing = await db.prepare('SELECT COUNT(*) AS c FROM contacts').first<{ c: number }>()
  if ((existing?.c ?? 0) > 0) return { seeded: false }

  await db.batch([
    db.prepare(
      `INSERT INTO companies (id,name,domain,industry) VALUES
        (1,'Analytical Engines','analytical.io','Computing'),
        (2,'COBOL Works','cobolworks.com','Enterprise Software'),
        (3,'Bletchley Ltd','bombe.uk','Cryptography'),
        (4,'Orbit Dynamics','orbit.space','Aerospace')`,
    ),
    db.prepare(
      `INSERT INTO contacts (id,first_name,last_name,email,phone,company,title,status,notes) VALUES
        (1,'Ada','Lovelace','ada@analytical.io','+1 202 555 0100','Analytical Engines','Founder','active','Champion'),
        (2,'Grace','Hopper','grace@cobolworks.com','+1 202 555 0142','COBOL Works','CTO','active','Decision maker'),
        (3,'Alan','Turing','alan@bombe.uk','+44 20 7946 0011','Bletchley Ltd','Head of Research','lead',''),
        (4,'Katherine','Johnson','kat@orbit.space','','Orbit Dynamics','Lead Mathematician','lead',''),
        (5,'Margaret','Hamilton','margaret@apollo.dev','','Apollo Software','Director of Engineering','inactive','')`,
    ),
    db.prepare(
      `INSERT INTO deals (id,title,company_id,contact_id,amount,stage,notes) VALUES
        (1,'Mainframe rollout',1,1,5000000,'proposal','Q3 target'),
        (2,'COBOL migration',2,2,12000000,'qualified',''),
        (3,'Cipher consulting',3,3,1200000,'lead',''),
        (4,'Launch telemetry',4,4,3400000,'proposal',''),
        (5,'Support renewal',1,1,800000,'won','Renewed annually'),
        (6,'Legacy audit',2,2,450000,'lost','Went with incumbent')`,
    ),
    db.prepare(
      `INSERT INTO activities (contact_id,deal_id,type,body) VALUES
        (1,1,'call','Discussed mainframe rollout timeline'),
        (1,NULL,'note','Sent follow-up deck'),
        (2,2,'meeting','Scoping workshop for COBOL migration'),
        (3,3,'email','Intro email, awaiting reply')`,
    ),
  ])

  return { seeded: true, companies: 4, contacts: 5, deals: 6, activities: 4 }
})

// Wipes all CRM data (for re-seeding demos).
export const resetSampleData = createServerFn({ method: 'POST' }).handler(async () => {
  const db = env.DB
  await db.batch([
    db.prepare('DELETE FROM activities'),
    db.prepare('DELETE FROM deals'),
    db.prepare('DELETE FROM contacts'),
    db.prepare('DELETE FROM companies'),
  ])
  return { ok: true }
})
