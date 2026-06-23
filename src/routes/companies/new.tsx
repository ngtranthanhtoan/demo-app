import { createFileRoute, Link, useNavigate, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import CompanyForm from '../../components/CompanyForm'
import { createCompany, type CompanyInput } from '../../db/companies'

export const Route = createFileRoute('/companies/new')({
  component: NewCompany,
})

function NewCompany() {
  const navigate = useNavigate()
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function submit(data: CompanyInput) {
    setBusy(true)
    try {
      const created = await createCompany({ data })
      await router.invalidate()
      navigate({ to: '/companies/$id', params: { id: String(created?.id ?? '') } })
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <Link to="/companies" className="text-sm text-[var(--sea-ink-soft)] no-underline hover:underline">
        ← Back to companies
      </Link>
      <h1 className="display-title mb-6 mt-2 text-3xl font-bold text-[var(--sea-ink)]">New company</h1>
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <CompanyForm submitLabel="Create company" onSubmit={submit} busy={busy} />
      </section>
    </main>
  )
}
