import { getAgentProfile } from "@/lib/listings";
import { SubmitButton } from "@/components/admin/ActionButton";
import { UploadButton } from "@/components/admin/UploadButton";
import { updateAgentProfile, uploadAgentPhoto } from "./actions";

const field =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none";
const label = "mb-1 block text-xs uppercase tracking-wide text-muted";

export default async function SettingsPage() {
  const a = await getAgentProfile();
  const bio = (a?.bio ?? {}) as Record<string, string>;
  const socials = (a?.socials ?? {}) as Record<string, string>;

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-3xl">Settings</h1>
        <p className="mt-1 text-muted">
          Your profile and contact details — shown on the About and Contact pages.
        </p>
      </div>

      <div className="flex items-center gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={a?.photo_url ?? "/demo/agent.svg"}
          alt=""
          className="h-24 w-24 rounded-full border border-border object-cover"
        />
        <UploadButton action={uploadAgentPhoto} label="Change photo" />
      </div>

      <form action={updateAgentProfile} className="flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>Name</label>
            <input name="name" defaultValue={a?.name ?? ""} className={field} />
          </div>
          <div>
            <label className={label}>Title</label>
            <input name="title" defaultValue={a?.title ?? ""} className={field} />
          </div>
          <div>
            <label className={label}>Phone</label>
            <input name="phone" defaultValue={a?.phone ?? ""} className={field} />
          </div>
          <div>
            <label className={label}>WhatsApp (digits only)</label>
            <input name="whatsapp" defaultValue={a?.whatsapp ?? ""} className={field} />
          </div>
          <div>
            <label className={label}>Email</label>
            <input name="email" defaultValue={a?.email ?? ""} className={field} />
          </div>
          <div>
            <label className={label}>Instagram URL</label>
            <input name="instagram" defaultValue={socials.instagram ?? ""} className={field} />
          </div>
          <div>
            <label className={label}>LinkedIn URL</label>
            <input name="linkedin" defaultValue={socials.linkedin ?? ""} className={field} />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted">Bio by language (shown on About)</p>
          <textarea name="bio_en" defaultValue={bio.en ?? ""} placeholder="Bio — English" rows={2} className={field} />
          <textarea name="bio_tr" defaultValue={bio.tr ?? ""} placeholder="Bio — Türkçe" rows={2} className={field} />
          <textarea name="bio_ar" defaultValue={bio.ar ?? ""} placeholder="Bio — العربية" rows={2} className={field} />
          <textarea name="bio_ru" defaultValue={bio.ru ?? ""} placeholder="Bio — Русский" rows={2} className={field} />
        </div>

        <SubmitButton className="self-start rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50">
          Save changes
        </SubmitButton>
      </form>
    </div>
  );
}
