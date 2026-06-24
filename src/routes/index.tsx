import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { dbTotalContacts, dbStatusCounts, dbIsSeeded, dbSeed } from "../db/contacts";

const getDashboard = createServerFn({ method: "GET" }).handler(async () => {
  const seeded = await dbIsSeeded();
  if (!seeded) await dbSeed();
  const [total, statusCounts] = await Promise.all([
    dbTotalContacts(),
    dbStatusCounts(),
  ]);
  return { total, statusCounts };
});

export const Route = createFileRoute("/")({
  loader: () => getDashboard(),
  component: Dashboard,
});

const STATUS_STYLES: Record<string, string> = {
  lead: "bg-yellow-100 text-yellow-800",
  active: "bg-green-100 text-green-800",
  inactive: "bg-gray-100 text-gray-600",
};

function Dashboard() {
  const { total, statusCounts } = Route.useLoaderData();

  const allStatuses = ["lead", "active", "inactive"];
  const countMap = Object.fromEntries(statusCounts.map((s) => [s.status, s.count]));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center">
          <span className="text-4xl font-bold text-blue-600">{total}</span>
          <span className="text-sm text-gray-500 mt-1">Total Contacts</span>
        </div>
        {allStatuses.map((status) => (
          <div
            key={status}
            className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center"
          >
            <span className="text-4xl font-bold text-gray-800">
              {countMap[status] ?? 0}
            </span>
            <span className={`mt-2 px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[status]}`}>
              {status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}