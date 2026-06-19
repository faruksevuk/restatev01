import "server-only";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyAdminSession } from "./session";

// Guards every admin mutation (server actions can be invoked directly, so the
// page-level gate is not enough). Throws if there is no valid admin session.
export async function requireAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const session = await verifyAdminSession(token);
  if (!session) throw new Error("Unauthorized");
  return session;
}
