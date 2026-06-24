import {
  createRootRoute,
  Link,
  Outlet,
} from "@tanstack/react-router";
import { HeadContent, Scripts } from "@tanstack/react-start";
import "../styles.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Demo CRM" },
    ],
  }),
  component: Root,
});

function Root() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-gray-50 min-h-screen text-gray-900">
        <nav className="bg-white border-b border-gray-200 px-6 py-3 flex gap-6 items-center">
          <span className="font-bold text-blue-600 text-lg tracking-tight">Demo CRM</span>
          <Link to="/" className="text-sm text-gray-600 hover:text-blue-600 [&.active]:text-blue-600 [&.active]:font-semibold">
            Dashboard
          </Link>
          <Link to="/contacts" className="text-sm text-gray-600 hover:text-blue-600 [&.active]:text-blue-600 [&.active]:font-semibold">
            Contacts
          </Link>
        </nav>
        <main className="max-w-5xl mx-auto px-4 py-8">
          <Outlet />
        </main>
        <Scripts />
      </body>
    </html>
  );
}