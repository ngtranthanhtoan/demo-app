import { createFileRoute, Link, useNavigate, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { seedSampleData } from '../db/seed'

export const Route = createFileRoute('/')({ component: Home })

const LINKS: { to: string; title: string; desc: string }[] = [
  { to: '/dashboard', title: 'Dashboard', desc: 'Pipeline value, status mix, and recent activity at a glance.' },
  { to: '/contacts', title: 'Contacts', desc: 'People you work with — search, filter, and track status.' },
  { to: '/companies', title: 'Companies', desc: 'Accounts and the deals attached to them.' },
  { to: '/deals', title: 'Pipeline', desc: 'Deals by stage, from lead to won.' },
]

function Home() {
  const router = useRouter()
  const navigate = useNavigate()
  const [seeding, setSeeding] = useState(false)

  async function loadSample() {
    setSeeding(true)
    try {
      await seedSampleData()
      await router.invalidate()
      navigate({ to: '/dashboard' })
    } finally {
      setSeeding(false)
    }
  }

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.32),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.18),transparent_66%)]" />
        <p className="island-kicker mb-3">demo-app · jedibuild example #1</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          A tiny CRM that actually works.
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          Contacts, companies, a deal pipeline, and an activity log — built on TanStack Start and
          Cloudflare Workers + D1. Load the sample data to explore it in seconds.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={loadSample}
            disabled={seeding}
            className="rounded-full bg-[var(--lagoon-deep)] px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {seeding ? 'Loading…' : 'Load sample data'}
          </button>
          <Link
            to="/dashboard"
            className="rounded-full border border-[rgba(23,58,64,0.2)] bg-white/50 px-5 py-2.5 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:border-[rgba(23,58,64,0.35)]"
          >
            Open dashboard
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LINKS.map((l, i) => (
          <Link
            key={l.to}
            to={l.to}
            className="island-shell feature-card rise-in rounded-2xl p-5 no-underline transition hover:-translate-y-0.5"
            style={{ animationDelay: `${i * 90 + 80}ms` }}
          >
            <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">{l.title}</h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{l.desc}</p>
          </Link>
        ))}
      </section>
    </main>
  )
}
