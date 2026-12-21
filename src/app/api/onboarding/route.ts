import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assessments, clients, sessions } from "@/db/schema";
import { getClient } from "@/lib/auth";
import { buildAssessment, getAgeGroup } from "@/lib/scoring";
import type { AssessmentInput, ClientFlags } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const client = await getClient();
  if (!client) return Response.json({ error: "Giriş tələb olunur." }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Yanlış sorğu." }, { status: 400 });

  const existing = await db.select({ id: sessions.id }).from(sessions).where(eq(sessions.clientId, client.id)).limit(1);
  if (existing.length) {
    return Response.json({ error: "Proqram artıq başlayıb, seçim dəyişdirilə bilməz." }, { status: 400 });
  }

  const flags: ClientFlags = {
    trauma: Boolean(body.trauma),
    alcohol: Boolean(body.alcohol) && client.age >= 18,
    smoking: Boolean(body.smoking) && client.age >= 14,
  };
  if (!flags.trauma && !flags.alcohol && !flags.smoking) {
    return Response.json({ error: "Ən azı bir proqram seçin." }, { status: 400 });
  }
  const input = (body.input ?? {}) as AssessmentInput;
  const data = buildAssessment(input, flags, getAgeGroup(client.age));

  await db.delete(assessments).where(and(eq(assessments.clientId, client.id), eq(assessments.kind, "baseline")));
  await db.insert(assessments).values({ clientId: client.id, kind: "baseline", data });
  await db
    .update(clients)
    .set({ ...flags, riskFlag: Boolean(body.riskFlag), onboarded: true })
    .where(eq(clients.id, client.id));
  return Response.json({ ok: true, data });
}
