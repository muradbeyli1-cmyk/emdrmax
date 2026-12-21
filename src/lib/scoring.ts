import { AUDIT_MAX, FTND_MAX } from "./instruments";
import type {
  AgeGroup,
  AssessmentData,
  AssessmentInput,
  ClientFlags,
  ProgressState,
  SessionAddiction,
  SessionLike,
  SubstanceAssessment,
} from "./types";

export const MIN_EARLY = 8; // erkən bitmə üçün minimum seans
export const BASE_TOTAL = 16;
export const MAX_TOTAL = 20;

export function getAgeGroup(age: number): AgeGroup {
  if (age <= 12) return "child";
  if (age <= 17) return "teen";
  if (age >= 60) return "senior";
  return "adult";
}

export const AGE_LABEL: Record<AgeGroup, string> = {
  child: "Uşaq (6–12)",
  teen: "Yeniyetmə (13–17)",
  adult: "Yetkin (18–59)",
  senior: "Yaşlı (60+)",
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Travma İndeksi (0–100): SUD 60%, VOC 20%, bədən gərginliyi 20% */
export function traumaIndex(sud: number, voc: number, body: number): number {
  const s = clamp(sud, 0, 10) * 10;
  const v = ((7 - clamp(voc, 1, 7)) / 6) * 100;
  const b = clamp(body, 0, 10) * 10;
  return Math.round(0.6 * s + 0.2 * v + 0.2 * b);
}

/** Asılılıq İndeksi (0–100): istək 60%, istifadənin ilkin həddə nisbəti 40% */
export function substanceIndex(craving: number, use: number, baseAmount: number): number {
  const rel = baseAmount > 0 ? Math.min(100, (use / baseAmount) * 100) : use > 0 ? 100 : 0;
  return Math.round(0.6 * clamp(craving, 0, 10) * 10 + 0.4 * rel);
}

export function reduction(base: number | null | undefined, cur: number | null | undefined): number | null {
  if (base == null || cur == null || base <= 0) return null;
  return Math.round(((base - cur) / base) * 100);
}

export function pclLevel(percent: number): string {
  if (percent < 25) return "Minimal";
  if (percent < 40) return "Yüngül";
  if (percent < 62) return "Orta";
  if (percent < 80) return "Ağır";
  return "Çox ağır";
}
export function auditLevel(score: number): string {
  if (score <= 7) return "Aşağı risk";
  if (score <= 15) return "Orta risk";
  if (score <= 19) return "Yüksək risk";
  return "Asılılıq ehtimalı yüksək";
}
export function ftndLevel(score: number): string {
  if (score <= 2) return "Çox aşağı asılılıq";
  if (score <= 4) return "Aşağı asılılıq";
  if (score === 5) return "Orta asılılıq";
  if (score <= 7) return "Yüksək asılılıq";
  return "Çox yüksək asılılıq";
}

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

function substance(
  kind: "alcohol" | "smoking",
  inp: { answers: number[]; craving: number; amount: number },
): SubstanceAssessment {
  const score = sum(inp.answers);
  const max = kind === "alcohol" ? AUDIT_MAX : FTND_MAX;
  return {
    answers: inp.answers,
    score,
    max,
    percent: Math.round((score / max) * 100),
    level: kind === "alcohol" ? auditLevel(score) : ftndLevel(score),
    craving: clamp(inp.craving, 0, 10),
    amount: Math.max(0, inp.amount),
  };
}

export function buildAssessment(
  input: AssessmentInput,
  flags: ClientFlags,
  ageGroup: AgeGroup,
): AssessmentData {
  const out: AssessmentData = {};
  if (flags.trauma) {
    out.memory = (input.memory ?? "").slice(0, 600);
    out.sud = clamp(input.sud ?? 0, 0, 10);
    out.voc = clamp(input.voc ?? 1, 1, 7);
    out.body = clamp(input.body ?? 0, 0, 10);
    if (input.pcl && input.pcl.length) {
      const perItem = ageGroup === "child" ? 2 : 4;
      const max = input.pcl.length * perItem;
      const score = sum(input.pcl);
      const percent = Math.round((score / max) * 100);
      out.pcl = { answers: input.pcl, score, max, percent, level: pclLevel(percent) };
    }
    out.traumaIndex = traumaIndex(out.sud, out.voc, out.body);
  }
  const idx: number[] = [];
  if (flags.alcohol && input.alcohol) {
    out.alcohol = substance("alcohol", input.alcohol);
    idx.push(substanceIndex(out.alcohol.craving, out.alcohol.amount, out.alcohol.amount));
  }
  if (flags.smoking && input.smoking) {
    out.smoking = substance("smoking", input.smoking);
    idx.push(substanceIndex(out.smoking.craving, out.smoking.amount, out.smoking.amount));
  }
  if (idx.length) out.addictionIndex = Math.round(sum(idx) / idx.length);
  return out;
}

export function sessionAddictionIndex(
  add: SessionAddiction | null | undefined,
  when: "pre" | "post",
  base: AssessmentData | null,
): number | null {
  if (!add || !base) return null;
  const vals: number[] = [];
  if (add.alcohol && base.alcohol) {
    vals.push(
      substanceIndex(when === "pre" ? add.alcohol.craving0 : add.alcohol.craving1, add.alcohol.use, base.alcohol.amount),
    );
  }
  if (add.smoking && base.smoking) {
    vals.push(
      substanceIndex(when === "pre" ? add.smoking.craving0 : add.smoking.craving1, add.smoking.use, base.smoking.amount),
    );
  }
  if (!vals.length) return null;
  return Math.round(sum(vals) / vals.length);
}

export function isCleared(s: SessionLike, flags: ClientFlags): boolean {
  const hasAdd = flags.alcohol || flags.smoking;
  const t =
    !flags.trauma ||
    ((s.sud1 ?? 10) <= 1 && (s.voc1 ?? 1) >= 6 && (s.traumaPost ?? 100) <= 15 && (s.symptomsPct ?? 100) <= 35);
  const cravingOk =
    (!flags.alcohol || (s.addiction?.alcohol?.craving1 ?? 10) <= 2) &&
    (!flags.smoking || (s.addiction?.smoking?.craving1 ?? 10) <= 2);
  const a = !hasAdd || ((s.addictionPost ?? 100) <= 20 && cravingOk);
  return t && a;
}

export function evaluateProgress(sessions: SessionLike[], flags: ClientFlags): ProgressState {
  const sorted = [...sessions].sort((a, b) => a.number - b.number);
  const completed = sorted.length;
  let streak = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (isCleared(sorted[i], flags)) streak++;
    else break;
  }
  const lastCleared2 = streak >= 2;
  const canFinishEarly = completed >= MIN_EARLY && completed < BASE_TOTAL && lastCleared2;
  const canFinish = (completed >= MIN_EARLY && lastCleared2) || completed >= BASE_TOTAL;
  const extended = completed >= BASE_TOTAL && !lastCleared2;
  const unlockedMax =
    completed >= BASE_TOTAL && lastCleared2 ? completed : Math.min(MAX_TOTAL, completed + 1);
  const nextSession = completed + 1 <= unlockedMax ? completed + 1 : null;
  return {
    completed,
    clearedStreak: streak,
    lastCleared2,
    canFinishEarly,
    canFinish,
    unlockedMax,
    nextSession,
    total: extended || completed > BASE_TOTAL ? MAX_TOTAL : BASE_TOTAL,
    extended,
  };
}

export function completionTypeFor(completed: number): "early" | "standard" | "extended" {
  if (completed < BASE_TOTAL) return "early";
  if (completed === BASE_TOTAL) return "standard";
  return "extended";
}

export const COMPLETION_LABEL: Record<string, string> = {
  early: "Erkən tamamlanma (hədəflər təmizləndi)",
  standard: "Standart 16 seanslıq proqram tamamlandı",
  extended: "Uzadılmış proqram (17–20 seans) tamamlandı",
};

export function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  return dt.toLocaleDateString("az-AZ", { day: "2-digit", month: "2-digit", year: "numeric" });
}
