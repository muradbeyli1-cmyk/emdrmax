import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  assessments,
  reports,
  sessions,
  type Client,
  type ReportRow,
  type SessionRow,
} from "@/db/schema";
import { evaluateProgress } from "./scoring";
import type { AssessmentData, ClientFlags, ProgressState } from "./types";

export interface ClientData {
  flags: ClientFlags;
  sessions: SessionRow[];
  baseline: AssessmentData | null;
  final: AssessmentData | null;
  report: ReportRow | null;
  progress: ProgressState;
}

export async function loadData(client: Client): Promise<ClientData> {
  const [rows, assess, rep] = await Promise.all([
    db.select().from(sessions).where(eq(sessions.clientId, client.id)).orderBy(asc(sessions.number)),
    db.select().from(assessments).where(eq(assessments.clientId, client.id)),
    db.select().from(reports).where(eq(reports.clientId, client.id)).limit(1),
  ]);
  const flags: ClientFlags = { trauma: client.trauma, alcohol: client.alcohol, smoking: client.smoking };
  return {
    flags,
    sessions: rows,
    baseline: assess.find((a) => a.kind === "baseline")?.data ?? null,
    final: assess.find((a) => a.kind === "final")?.data ?? null,
    report: rep[0] ?? null,
    progress: evaluateProgress(rows, flags),
  };
}
