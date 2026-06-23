import { createFileRoute, Link, useNavigate, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import DealForm from '../../components/DealForm'
import { createDeal, type DealInput } from '../../db/deals'
import { listCompanies } from '../../db/companies'
import { listContacts } from '../../db/contacts'

export const Route = createFileRoute('/deals/new')({
  component: NewDeal,
  loader: async () => {
    const [companies, contacts] = await Promise.all([listCompanies(), listContacts()])
    return {
      companies: companies.map((c) => ({ id: c.id, name: c.name })),
      contacts: contacts.map((c) => ({ id: c.id, name: `${c.first_name} ${c.last_name}`.trim() })),
    }
  },
})

function NewDeal() {
  const { companies, contacts } = Route.useLoaderData()
  const navigate = useNavigate()
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function submit(data: DealInput) {
    setBusy(true)
    try {
      const created = await createDeal({ data })
      await router.invalidate()
      navigate({ to: '/deals/$id', params: { id: String(created?.id ?? '') } })
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <Link to="/deals" className="text-sm text-[var(--sea-ink-soft)] no-underline hover:underline">
        ← Back to pipeline
      </Link>
      <h1 className="display-title mb-6 mt-2 text-3xl font-bold text-[var(--sea-ink)]">New deal</h1>
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <DealForm companies={companies} contacts={contacts} submitLabel="Create deal" onSubmit={submit} busy={busy} />
      </section>
    </main>
  )
}
