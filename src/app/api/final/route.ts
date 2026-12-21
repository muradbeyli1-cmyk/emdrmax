import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assessments, clients } from "@/db/schema";
import { getClient } from "@/lib/auth";
import { loadData } from "@/lib/data";
import { buildAssessment, completionTypeFor, getAgeGroup } from "@/lib/scoring";
import type { AssessmentInput } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const client = await getClient();
  if (!client || !client.onboarded) return Response.json({ error: "Giriş tələb olunur." }, { status: 401 });
  if (client.status === "completed") return Response.json({ error: "Proqram artıq tamamlanıb." }, { status: 400 });
  const data = await loadData(client);
  if (!data.progress.canFinish) {
    return Response.json({ error: "Proqramı hələ tamamlamaq olmaz." }, { status: 400 });
  }
  const body = await req.json().catch(() => null);
  const input = (body?.input ?? {}) as AssessmentInput;
  const final = buildAssessment(input, data.flags, getAgeGroup(client.age));

  await db.delete(assessments).where(and(eq(assessments.clientId, client.id), eq(assessments.kind, "final")));
  await db.insert(assessments).values({ clientId: client.id, kind: "final", data: final });
  await db
    .update(clients)
    .set({
      status: "completed",
      completionType: completionTypeFor(data.progress.completed),
      completedAt: new Date(),
    })
    .where(eq(clients.id, client.id));
  return Response.json({ ok: true });
}
