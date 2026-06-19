import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/auth/session";

// Server-side gate (defense-in-depth alongside proxy.ts). Anything under
// (protected) requires a valid admin session.
export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const session = await verifyAdminSession(token);
  if (!session) {
    redirect("/admin/login");
  }
  return <>{children}</>;
}
