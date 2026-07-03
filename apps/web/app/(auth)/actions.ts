"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabase } from "@emlak/db/server";

export type AuthState = { error?: string; message?: string };

/** Only accept a same-origin relative path (blocks open-redirect via `next`). */
function safeNext(raw: FormDataEntryValue | null): string {
  const v = typeof raw === "string" ? raw : "";
  return /^\/(?!\/)/.test(v) ? v : "/dashboard";
}

const credentials = z.object({
  email: z.string().email("Geçerli bir e-posta giriniz"),
  password: z.string().min(8, "Şifre en az 8 karakter olmalı"),
});

const registration = credentials.extend({
  full_name: z.string().min(2, "Ad Soyad giriniz").max(120),
});

export async function signIn(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Geçersiz giriş" };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { error: "E-posta veya şifre hatalı." };
  }

  redirect(safeNext(formData.get("next")));
}

export async function signUp(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = registration.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    full_name: formData.get("full_name"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Geçersiz giriş" };
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.full_name } },
  });

  if (error) {
    return { error: error.message };
  }

  // Autoconfirm on → session present → straight into the panel.
  if (data.session) {
    redirect("/dashboard");
  }

  // No session yet. Accounts are auto-confirmed at the DB level (migration
  // 0012), so an immediate password sign-in establishes the session even when
  // GoTrue's "Confirm email" flag withholds one from signUp.
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (!signInError) {
    redirect("/dashboard");
  }

  // Confirmation genuinely required (trigger absent) — fall back to email flow.
  return {
    message:
      "Hesabın oluşturuldu. Girişi tamamlamak için e-postandaki bağlantıyı onayla.",
  };
}

/**
 * One-click demo sign-in — bypasses typing credentials by logging in as a
 * fixed demo agent. This is a REAL authenticated session (RLS + per-agent
 * scoping still apply), not an auth bypass. Credentials default to the seeded
 * demo agent but can be pointed at a throwaway account via env.
 * ⚠️ Publicly exposed: anyone can enter this account. Fine for a demo build;
 * remove the button (or gate on NODE_ENV) before real customer data lands.
 */
export async function signInDemo() {
  const email = process.env.DEMO_AGENT_EMAIL ?? "agent-a@test.emlak";
  const password = process.env.DEMO_AGENT_PASSWORD ?? "test12345";

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  // redirect() throws to perform the navigation, so keep it out of any try/catch.
  redirect(error ? "/login?demo=error" : "/dashboard");
}

export async function signOut() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/login");
}
