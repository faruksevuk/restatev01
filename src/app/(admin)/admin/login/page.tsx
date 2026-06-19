"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

const initial: LoginState = {};

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState(login, initial);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin sign in</h1>
        <p className="mt-1 text-sm opacity-70">Placeholder login (demo).</p>
      </div>
      <form action={action} className="flex flex-col gap-3">
        <input
          name="username"
          placeholder="Username"
          autoComplete="username"
          defaultValue="admin"
          className="rounded-md border border-foreground/20 bg-transparent px-3 py-2"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          className="rounded-md border border-foreground/20 bg-transparent px-3 py-2"
        />
        {state?.error ? (
          <p className="text-sm text-red-500">{state.error}</p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-foreground px-3 py-2 font-medium text-background disabled:opacity-50"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
