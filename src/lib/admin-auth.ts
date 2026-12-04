import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "tfh_admin_session";

function getSecret(): string {
  return process.env.ADMIN_PASSWORD || "techfest2026";
}

export function createAdminToken(): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update("techfest-hub-admin-v1")
    .digest("hex");
}

export function verifyPassword(password: string): boolean {
  const expected = getSecret();
  if (password.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(password), Buffer.from(expected));
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const expected = createAdminToken();
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

export { COOKIE_NAME };
