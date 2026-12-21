import { db } from "@/db";
import { sessions } from "@/db/schema";
import { getClient } from "@/lib/auth";
import { loadData } from "@/lib/data";
import { evaluateProgress, getAgeGroup, sessionAddictionIndex, traumaIndex } from "@/lib/scoring";
import type { BlsEntry, SessionAddiction, SessionTarget, SessionTask } from "@/lib/types";

export const dynamic = "force-dynamic";

const int = (v: unknown, lo: number, hi: number): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return null;
  return Math.min(hi, Math.max(lo, n));
};

export async function POST(req: Request) {
  const client = await getClient();
  if (!client || !client.onboarded) return Response.json({ error: "Giriş tələb olunur." }, { status: 401 });
  if (client.status === "completed") return Response.json({ error: "Proqram tamamlanıb." }, { status: 400 });
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Yanlış sorğu." }, { status: 400 });

  const data = await loadData(client);
  const number = Number(body.number);
  if (!Number.isInteger(number) || number < 1 || number > data.progress.unlockedMax) {
    return Response.json({ error: "Bu seans hələ açıq deyil." }, { status: 400 });
  }
  if (data.sessions.some((s) => s.number === number)) {
    return Response.json({ error: "Bu seans artıq tamamlanıb." }, { status: 400 });
  }

  const flags = data.flags;
  const sud0 = int(body.sud0, 0, 10);
  const sud1 = int(body.sud1, 0, 10);
  const voc0 = int(body.voc0, 1, 7);
  const voc1 = int(body.voc1, 1, 7);
  const body0 = int(body.body0, 0, 10);
  const body1 = int(body.body1, 0, 10);

  let traumaPre: number | null = null;
  let traumaPost: number | null = null;
  if (flags.trauma && sud0 !== null && sud1 !== null && voc0 !== null && voc1 !== null && body0 !== null && body1 !== null) {
    traumaPre = traumaIndex(sud0, voc0, body0);
    traumaPost = traumaIndex(sud1, voc1, body1);
  }

  const addiction = (body.addiction ?? null) as SessionAddiction | null;
  const addictionPre = sessionAddictionIndex(addiction, "pre", data.baseline);
  const addictionPost = sessionAddictionIndex(addiction, "post", data.baseline);

  let symptomsPct: number | null = null;
  if (flags.trauma && Array.isArray(body.symptoms) && body.symptoms.length) {
    const arr = (body.symptoms as unknown[]).map((x) => Number(x) || 0);
    const per = getAgeGroup(client.age) === "child" ? 2 : 4;
    symptomsPct = Math.round((arr.reduce((a, b) => a + b, 0) / (arr.length * per)) * 100);
  }

  const [row] = await db
    .insert(sessions)
    .values({
      clientId: client.id,
      number,
      durationSec: int(body.durationSec, 0, 36000) ?? 0,
      mood0: int(body.mood0, 1, 5),
      mood1: int(body.mood1, 1, 5),
      symptomsPct,
      sud0,
      sud1,
      voc0,
      voc1,
      body0,
      body1,
      traumaPre,
      traumaPost,
      addictionPre,
      addictionPost,
      addiction,
      target: (body.target ?? null) as SessionTarget | null,
      blsLog: (Array.isArray(body.blsLog) ? body.blsLog : []) as BlsEntry[],
      task: (body.task ?? null) as SessionTask | null,
      notes: typeof body.notes === "string" ? body.notes.slice(0, 2000) : null,
    })
    .returning();

  const progress = evaluateProgress([...data.sessions, row], flags);
  return Response.json({ ok: true, session: row, progress });
}
