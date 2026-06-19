import { logout } from "../actions";

export default function AdminDashboard() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-8 px-6 py-16">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin dashboard</h1>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-md border border-foreground/20 px-3 py-1.5 text-sm"
          >
            Sign out
          </button>
        </form>
      </header>
      <p className="opacity-70">
        Placeholder dashboard. Listing CRUD, media manager, leads kanban, and the
        calendar arrive in later milestones.
      </p>
    </main>
  );
}
