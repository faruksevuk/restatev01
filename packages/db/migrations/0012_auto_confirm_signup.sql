-- 0012 · Auto-confirm new signups
--
-- Agents must be able to register and reach the panel without SMTP-based email
-- confirmation (no SMTP is configured). This trigger stamps email_confirmed_at
-- on insert so accounts are usable immediately. Combined with a fallback
-- password sign-in in the signUp server action (apps/web/app/(auth)/actions.ts),
-- registration works end-to-end whether or not GoTrue's "Confirm email" flag is
-- on. Reversible: drop the trigger and function.

create or replace function public.auto_confirm_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email_confirmed_at is null then
    new.email_confirmed_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists auto_confirm_email_trigger on auth.users;
create trigger auto_confirm_email_trigger
  before insert on auth.users
  for each row execute function public.auto_confirm_email();
