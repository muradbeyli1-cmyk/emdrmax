import { eq } from "drizzle-orm";
import { db } from "@/db";
import { reports } from "@/db/schema";
import { getClient } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const client = await getClient();
  if (!client || !client.onboarded) return Response.json({ error: "Giriş tələb olunur." }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Yanlış sorğu." }, { status: 400 });

  const expected = process.env.PSYCHOLOGIST_CODE || "PSIX-2026";
  if (String(body.code ?? "") !== expected) {
    return Response.json({ error: "Psixoloq giriş kodu yanlışdır." }, { status: 403 });
  }
  const psychologistName = String(body.psychologistName ?? "").trim();
  const signature = String(body.signature ?? "");
  if (psychologistName.length < 3) {
    return Response.json({ error: "Psixoloqun ad və soyadını daxil edin." }, { status: 400 });
  }
  if (!signature.startsWith("data:image/png;base64,") || signature.length > 600_000) {
    return Response.json({ error: "İmza düzgün deyil. Zəhmət olmasa yenidən imzalayın." }, { status: 400 });
  }
  const values = {
    clientId: client.id,
    psychologistName: psychologistName.slice(0, 120),
    license: String(body.license ?? "").slice(0, 80) || null,
    institution: String(body.institution ?? "").slice(0, 160) || null,
    summary: String(body.summary ?? "").slice(0, 4000) || null,
    recommendations: String(body.recommendations ?? "").slice(0, 4000) || null,
    signature,
    signedAt: new Date(),
  };
  await db.delete(reports).where(eq(reports.clientId, client.id));
  await db.insert(reports).values(values);
  return Response.json({ ok: true });
}


