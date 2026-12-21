import { eq } from "drizzle-orm";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { hashPassword, startSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const age = Number(body?.age);
  const password = String(body?.password ?? "");
  const consent = Boolean(body?.consent);
  if (name.length < 2 || name.length > 60) {
    return Response.json({ error: "Ad 2–60 simvol olmalıdır." }, { status: 400 });
  }
  if (!Number.isInteger(age) || age < 6 || age > 99) {
    return Response.json({ error: "Yaş 6 ilə 99 arasında olmalıdır." }, { status: 400 });
  }
  if (password.length < 4 || password.length > 100) {
    return Response.json({ error: "Parol ən azı 4 simvol olmalıdır." }, { status: 400 });
  }
  if (!consent) {
    return Response.json({ error: "Davam etmək üçün razılıq vacibdir." }, { status: 400 });
  }
  const nameKey = name.toLocaleLowerCase("az");
  const [exists] = await db.select({ id: clients.id }).from(clients).where(eq(clients.nameKey, nameKey)).limit(1);
  if (exists) {
    return Response.json({ error: "Bu ad artıq mövcuddur. Soyad və ya rəqəm əlavə edin." }, { status: 409 });
  }
  const [created] = await db
    .insert(clients)
    .values({ name, nameKey, age, passHash: hashPassword(password) })
    .returning({ id: clients.id });
  await startSession(created.id);
  return Response.json({ ok: true });
}
