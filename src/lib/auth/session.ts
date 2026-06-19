import { SignJWT, jwtVerify, type JWTPayload } from "jose";

// Placeholder admin session (demo only). jose is edge-safe (Web Crypto), so this
// module can run in proxy.ts (edge) and in server actions (node) alike.
// Replace with Neon Auth (email-OTP) before any public deploy.

export const ADMIN_COOKIE = "admin_session";

function secret(): Uint8Array {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value) throw new Error("ADMIN_SESSION_SECRET is not set");
  return new TextEncoder().encode(value);
}

export async function createAdminSession(username: string): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(username)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret());
}

export async function verifyAdminSession(
  token: string | undefined | null,
): Promise<JWTPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.role === "admin" ? payload : null;
  } catch {
    return null;
  }
}
