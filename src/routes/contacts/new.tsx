import { createFileRoute, Link, useNavigate, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import ContactForm from '../../components/ContactForm'
import { createContact, type ContactInput } from '../../db/contacts'

export const Route = createFileRoute('/contacts/new')({
  component: NewContact,
})

function NewContact() {
  const navigate = useNavigate()
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function submit(data: ContactInput) {
    setBusy(true)
    try {
      const created = await createContact({ data })
      await router.invalidate()
      navigate({ to: '/contacts/$id', params: { id: String(created?.id ?? '') } })
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page-wrap px-4 pb-12 pt-10">
      <Link to="/contacts" className="text-sm text-[var(--sea-ink-soft)] no-underline hover:underline">
        ← Back to contacts
      </Link>
      <h1 className="display-title mb-6 mt-2 text-3xl font-bold text-[var(--sea-ink)]">New contact</h1>
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <ContactForm submitLabel="Create contact" onSubmit={submit} busy={busy} />
      </section>
    </main>
  )
}
