import { eq } from "drizzle-orm";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { startSession, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim().toLocaleLowerCase("az");
  const password = String(body?.password ?? "");
  const [c] = await db.select().from(clients).where(eq(clients.nameKey, name)).limit(1);
  if (!c || !verifyPassword(password, c.passHash)) {
    return Response.json({ error: "Ad və ya parol yanlışdır." }, { status: 401 });
  }
  await startSession(c.id);
  return Response.json({ ok: true, onboarded: c.onboarded });
}
