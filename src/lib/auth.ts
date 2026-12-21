import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { clients, type Client } from "@/db/schema";

const COOKIE = "sukunet_token";

export function hashPassword(pw: string): string {
  const salt = randomBytes(16).toString("hex");
  const h = scryptSync(pw, salt, 32).toString("hex");
  return `${salt}:${h}`;
}

export function verifyPassword(pw: string, stored: string): boolean {
  const [salt, h] = stored.split(":");
  if (!salt || !h) return false;
  const test = scryptSync(pw, salt, 32);
  const real = Buffer.from(h, "hex");
  return real.length === test.length && timingSafeEqual(real, test);
}

export async function startSession(clientId: number): Promise<void> {
  const token = randomBytes(32).toString("hex");
  await db.update(clients).set({ token }).where(eq(clients.id, clientId));
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.update(clients).set({ token: null }).where(eq(clients.token, token));
  jar.delete(COOKIE);
}

export const getClient = cache(async (): Promise<Client | null> => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const [c] = await db.select().from(clients).where(eq(clients.token, token)).limit(1);
  return c ?? null;
});

/** Səhifələr üçün: giriş tələb edir, onboarding tamamlanmayıbsa yönləndirir */
export async function requireClient(opts?: { allowIncomplete?: boolean }): Promise<Client> {
  const c = await getClient();
  if (!c) redirect("/giris");
  if (!c.onboarded && !opts?.allowIncomplete) redirect("/onboarding");
  return c;
}
