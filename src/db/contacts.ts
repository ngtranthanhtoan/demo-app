import { env } from "cloudflare:workers";

export type ContactStatus = "lead" | "active" | "inactive";

export interface Contact {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  title: string;
  status: ContactStatus;
  created_at: string;
}

export interface StatusCount {
  status: ContactStatus;
  count: number;
}

export async function dbListContacts(): Promise<Contact[]> {
  const { results } = await env.DB.prepare(
    "SELECT * FROM contacts ORDER BY created_at DESC"
  ).all<Contact>();
  return results;
}

export async function dbGetContact(id: number): Promise<Contact | null> {
  return env.DB.prepare("SELECT * FROM contacts WHERE id = ?")
    .bind(id)
    .first<Contact>();
}

export async function dbCreateContact(data: {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  title: string;
  status: ContactStatus;
}): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO contacts (first_name, last_name, email, phone, company, title, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      data.first_name,
      data.last_name,
      data.email,
      data.phone,
      data.company,
      data.title,
      data.status
    )
    .run();
}

export async function dbDeleteContact(id: number): Promise<void> {
  await env.DB.prepare("DELETE FROM contacts WHERE id = ?").bind(id).run();
}

export async function dbStatusCounts(): Promise<StatusCount[]> {
  const { results } = await env.DB.prepare(
    "SELECT status, COUNT(*) as count FROM contacts GROUP BY status"
  ).all<StatusCount>();
  return results;
}

export async function dbTotalContacts(): Promise<number> {
  const row = await env.DB.prepare(
    "SELECT COUNT(*) as total FROM contacts"
  ).first<{ total: number }>();
  return row?.total ?? 0;
}

export async function dbIsSeeded(): Promise<boolean> {
  const row = await env.DB.prepare(
    "SELECT COUNT(*) as total FROM contacts"
  ).first<{ total: number }>();
  return (row?.total ?? 0) > 0;
}

export async function dbSeed(): Promise<void> {
  const contacts = [
    ["Alice", "Johnson", "alice@acmecorp.com", "555-1001", "Acme Corp", "CEO", "active"],
    ["Bob", "Smith", "bob@globex.com", "555-1002", "Globex", "Sales Manager", "lead"],
    ["Carol", "Williams", "carol@initech.com", "555-1003", "Initech", "Engineer", "active"],
    ["David", "Brown", "david@umbrella.com", "555-1004", "Umbrella Ltd", "Director", "inactive"],
    ["Eva", "Martinez", "eva@acmecorp.com", "555-1005", "Acme Corp", "CTO", "lead"],
  ];
  for (const [fn, ln, email, phone, company, title, status] of contacts) {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO contacts (first_name, last_name, email, phone, company, title, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(fn, ln, email, phone, company, title, status)
      .run();
  }
}