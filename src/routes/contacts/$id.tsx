import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { dbGetContact, dbDeleteContact } from "../../db/contacts";

const getContact = createServerFn({ method: "GET" })
  .validator((d: { id: number }) => d)
  .handler(async ({ data }) => {
    const contact = await dbGetContact(data.id);
    if (!contact) throw new Error("Contact not found");
    return contact;
  });

const deleteContact = createServerFn({ method: "POST" })
  .validator((d: { id: number }) => d)
  .handler(async ({ data }) => {
    await dbDeleteContact(data.id);
  });

export const Route = createFileRoute("/contacts/$id")({
  loader: ({ params }) => getContact({ data: { id: Number(params.id) } }),
  component: ContactDetail,
});

const STATUS_STYLES: Record<string, string> = {
  lead: "bg-yellow-100 text-yellow-800",
  active: "bg-green-100 text-green-800",
  inactive: "bg-gray-100 text-gray-600",
};

function ContactDetail() {
  const contact = Route.useLoaderData();
  const router = useRouter();

  async function handleDelete() {
    if (!confirm(`Delete ${contact.first_name} ${contact.last_name}?`)) return;
    await deleteContact({ data: { id: contact.id } });
    await router.invalidate();
    router.navigate({ to: "/contacts" });
  }

  return (
    <div className="max-w-lg">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/contacts" className="text-sm text-gray-500 hover:text-blue-600">
          ← Contacts
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">
              {contact.first_name} {contact.last_name}
            </h1>
            {contact.title && (
              <p className="text-gray-500 text-sm mt-0.5">{contact.title}</p>
            )}
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[contact.status]}`}
          >
            {contact.status}
          </span>
        </div>

        <dl className="space-y-3 text-sm">
          <Row label="Email" value={contact.email} />
          <Row label="Phone" value={contact.phone || "—"} />
          <Row label="Company" value={contact.company || "—"} />
          <Row label="Added" value={new Date(contact.created_at).toLocaleDateString()} />
        </dl>

        <div className="mt-6 pt-4 border-t border-gray-100">
          <button
            onClick={handleDelete}
            className="text-sm text-red-500 hover:text-red-700 font-medium"
          >
            Delete Contact
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4">
      <dt className="w-24 text-gray-500 shrink-0">{label}</dt>
      <dd className="text-gray-900">{value}</dd>
    </div>
  );
}