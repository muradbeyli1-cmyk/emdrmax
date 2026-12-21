"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { chime, SOUND_LABELS } from "@/lib/audio";
import { fmtClock, postJson } from "@/lib/client-api";
import { PHASES, phaseMinutes, STAGES, type SessionPlan } from "@/lib/program";
import type { AgeGroup, AssessmentData, ClientFlags, ProgressState } from "@/lib/types";
import { Btn, Card } from "./inputs";
import type { SessionView } from "./ProgressCharts";
import SessionResult from "./SessionResult";
import {
  BlsPhase,
  BodyPhase,
  CheckInPhase,
  ClosingPhase,
  GroundPhase,
  InstallPhase,
  SubconsciousPhase,
  TargetPhase,
  initialRun,
  type PhaseProps,
  type RunState,
  type UpdateFn,
} from "./SessionPhases";
import { useSound } from "./useSound";

interface Props {
  plan: SessionPlan;
  clientId: number;
  ageGroup: AgeGroup;
  flags: ClientFlags;
  baseline: AssessmentData | null;
  history: SessionView[];
}

const TOTAL_SEC = 50 * 60;

export default function SessionRunner({ plan, clientId, ageGroup, flags, baseline, history }: Props) {
  const minutes = useMemo(() => phaseMinutes(flags), [flags]);
  const hasAdd = flags.alcohol || flags.smoking;
  const draftKey = `sukunet-draft-${clientId}-${plan.n}`;

  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState(0);
  const [run, setRun] = useState<RunState>(() => initialRun(plan, flags, baseline));
  const [elapsed, setElapsed] = useState(0);
  const [phaseElapsed, setPhaseElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fast, setFast] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const [result, setResult] = useState<{ session: SessionView; progress: ProgressState } | null>(null);
  const sound = useSound(0.4);
  const chimed = useRef(false);
  const closingInit = useRef(false);

  const update: UpdateFn = useCallback((p) => setRun((r) => ({ ...r, ...(typeof p === "function" ? p(r) : p) })), []);

  // qaralamanı bərpa et
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const d = JSON.parse(raw) as { run: RunState; phase: number; elapsed: number; phaseElapsed: number };
        setRun(d.run);
        setPhase(d.phase);
        setElapsed(d.elapsed);
        setPhaseElapsed(d.phaseElapsed);
        setStarted(true);
        setPaused(true);
        setRestored(true);
        closingInit.current = d.phase >= PHASES.length - 1;
      }
    } catch {
      /* boş */
    }
  }, [draftKey]);

  useEffect(() => {
    if (!started || result) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify({ run, phase, elapsed, phaseElapsed }));
    } catch {
      /* boş */
    }
  }, [run, phase, elapsed, phaseElapsed, started, result, draftKey]);

  // taymer
  useEffect(() => {
    if (!started || paused || result) return;
    const inc = fast ? 10 : 1;
    const t = setInterval(() => {
      setElapsed((e) => e + inc);
      setPhaseElapsed((e) => e + inc);
    }, 1000);
    return () => clearInterval(t);
  }, [started, paused, fast, result]);

  const cur = PHASES[phase];
  const budget = minutes[cur.id] * 60;
  const phaseLeft = budget - phaseElapsed;

  useEffect(() => {
    if (started && phaseLeft <= 0 && !chimed.current) {
      chimed.current = true;
      chime();
    }
  }, [phaseLeft, started]);

  const goTo = (to: number) => {
    setError(null);
    const toId = PHASES[to]?.id;
    if (toId === "subconscious" && plan.sound !== "none" && sound.current === "none") sound.play(plan.sound);
    if ((toId === "bls" || toId === "closing" || toId === "target") && sound.current !== "none") sound.stop();
    if (toId === "closing" && !closingInit.current) {
      closingInit.current = true;
      update((r) => ({
        alc: { ...r.alc, craving1: r.cravingBls ?? r.alc.craving0 },
        smk: { ...r.smk, craving1: r.cravingBls ?? r.smk.craving0 },
        sud1: r.sud1 ?? r.sudCur ?? r.sud0,
        voc1: r.voc1 ?? r.vocCur ?? r.voc0,
        body1: r.body1 ?? r.bodyScan ?? r.body0,
      }));
    }
    chimed.current = false;
    setPhase(to);
    setPhaseElapsed(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    if (cur.id === "target" && run.memory.trim().length < 2) {
      setError("Davam etmək üçün hədəfi qısaca (1–2 cümlə) yazın.");
      return;
    }
    goTo(phase + 1);
  };

  const finish = async () => {
    setSaving(true);
    setError(null);
    const sud1 = run.sud1 ?? run.sudCur ?? run.sud0;
    const voc1 = run.voc1 ?? run.vocCur ?? run.voc0;
    const body1 = run.body1 ?? run.bodyScan ?? run.body0;
    const task = {
      text: [
        `${plan.subconscious.prompt} ${run.ans1}`.trim(),
        hasAdd && flags.trauma ? `${plan.addiction.prompt} ${run.ans2}`.trim() : "",
      ]
        .filter(Boolean)
        .join("\n"),
      done: [flags.trauma ? plan.subconscious.title : "", hasAdd ? plan.addiction.title : ""].filter(Boolean),
    };
    const payload = {
      number: plan.n,
      durationSec: elapsed,
      mood0: run.mood0,
      mood1: run.mood1,
      symptoms: flags.trauma ? run.symptoms : undefined,
      target: {
        kind: flags.trauma ? "trauma" : "addiction",
        memory: run.memory,
        image: run.image,
        nc: run.nc,
        pc: run.pc,
        emotions: run.emotions,
        bodyLoc: run.bodyLoc,
      },
      sud0: run.sud0,
      sud1,
      voc0: run.voc0,
      voc1,
      body0: run.body0,
      body1,
      addiction: hasAdd
        ? {
            ...(flags.alcohol ? { alcohol: { craving0: run.alc.craving0, craving1: run.alc.craving1, use: run.alc.use } } : {}),
            ...(flags.smoking ? { smoking: { craving0: run.smk.craving0, craving1: run.smk.craving1, use: run.smk.use } } : {}),
          }
        : null,
      blsLog: run.blsLog,
      task,
      notes: run.notes,
    };
    const res = await postJson<{ session: SessionView; progress: ProgressState }>("/api/sessions", payload);
    setSaving(false);
    if (!res.ok) {
      setError(res.data.error ?? "Yadda saxlama alınmadı.");
      return;
    }
    sound.stop();
    try {
      localStorage.removeItem(draftKey);
    } catch {
      /* boş */
    }
    setResult({ session: res.data.session, progress: res.data.progress });
    window.scrollTo({ top: 0 });
  };

  /* ---------- nəticə ---------- */
  if (result) {
    return (
      <SessionResult
        session={result.session}
        history={[...history, result.session]}
        baseline={baseline}
        flags={flags}
        plan={plan}
        progress={result.progress}
      />
    );
  }

  /* ---------- giriş ekranı ---------- */
  if (!started) {
    let acc = 0;
    return (
      <div className="space-y-5">
        <Card>
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${STAGES[plan.stage].color}`}>{STAGES[plan.stage].title}</span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">Seans {plan.n}: {plan.title}</h1>
          <p className="mt-2 text-slate-700">{plan.goal}</p>
          <p className="mt-1 text-sm text-slate-500">{plan.focus}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {flags.trauma && (
              <div className="rounded-2xl bg-violet-50 p-4 text-sm text-violet-900">
                <p className="font-semibold">🌌 Bugünkü şüuraltı tapşırığı</p>
                <p className="mt-1">{plan.subconscious.title}</p>
              </div>
            )}
            {hasAdd && (
              <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-semibold">🚭 Bugünkü asılılıq tapşırığı</p>
                <p className="mt-1">{plan.addiction.title}</p>
              </div>
            )}
            <div className="rounded-2xl bg-sky-50 p-4 text-sm text-sky-900">
              <p className="font-semibold">🎧 Qulaqcıq rejimi</p>
              <p className="mt-1">{SOUND_LABELS[plan.sound].name}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-semibold">💬 Bugünkü müsbət cümlə</p>
              <p className="mt-1">“{plan.affirmation}”</p>
            </div>
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-bold text-slate-900">50 dəqiqəlik plan</h2>
          <ol className="space-y-2">
            {PHASES.map((p) => {
              const from = acc;
              acc += minutes[p.id];
              return (
                <li key={p.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2">
                  <span className="text-xl">{p.icon}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">{p.title}</p>
                    <p className="text-xs text-slate-500">{p.emdr}</p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600">{from}–{acc} dəq</span>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p>• Sakit, ara verilməyən bir yer seçin. Telefonu “narahat etməyin” rejiminə qoyun. Qulaqcıq taxın.</p>
            <p>• İstənilən anda dayandıra bilərsiniz. Çox çətinləşərsə yuxarı sağdakı <b>Təcili kömək</b> düyməsini istifadə edin.</p>
            {ageGroup === "child" && <p>• 👨‍👩‍👧 Uşaqlar üçün: seans zamanı yanında valideyn və ya etibar etdiyi böyük olmalıdır.</p>}
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={fast} onChange={(e) => setFast(e.target.checked)} className="h-4 w-4 accent-teal-600" />
            Sürətli nümayiş rejimi (taymer ×10, yalnız proqramı sınamaq üçün)
          </label>
          <div className="mt-5 flex flex-wrap gap-3">
            <Btn onClick={() => { setStarted(true); setPaused(false); }}>▶ Seansı başlat</Btn>
            <Link href="/dashboard" className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Geri</Link>
          </div>
        </Card>
      </div>
    );
  }

  /* ---------- seans gedişi ---------- */
  const pp: PhaseProps = { run, set: update, plan, flags, ageGroup, minutes: minutes[cur.id], baseline };
  const Phase = {
    checkin: CheckInPhase,
    ground: GroundPhase,
    target: TargetPhase,
    bls: BlsPhase,
    install: InstallPhase,
    body: BodyPhase,
    subconscious: SubconsciousPhase,
    closing: ClosingPhase,
  }[cur.id];
  const totalLeft = TOTAL_SEC - elapsed;
  const last = phase === PHASES.length - 1;

  return (
    <div className="space-y-4">
      <div className="sticky top-14 z-20 -mx-1 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs text-slate-500">Seans {plan.n} · {plan.title}</p>
            <p className="truncate font-bold text-slate-900">{cur.icon} {cur.title}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <p className={`font-mono text-lg font-bold leading-none ${phaseLeft <= 0 ? "text-amber-600" : "text-teal-700"}`}>{phaseLeft > 0 ? fmtClock(phaseLeft) : "Vaxt bitdi"}</p>
              <p className="text-[11px] text-slate-500">ümumi qalan {totalLeft > 0 ? fmtClock(totalLeft) : "0:00"}</p>
            </div>
            <button type="button" onClick={() => setPaused((p) => !p)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm hover:bg-slate-50" title="Pauza">{paused ? "▶" : "⏸"}</button>
            <button
              type="button"
              onClick={() => (sound.current === "none" ? sound.play(plan.sound === "none" ? "ocean" : plan.sound) : sound.stop())}
              className={`rounded-lg border px-2.5 py-1.5 text-sm ${sound.current !== "none" ? "border-teal-500 bg-teal-50 text-teal-800" : "border-slate-200 hover:bg-slate-50"}`}
              title={SOUND_LABELS[plan.sound].name}
            >
              🎧
            </button>
          </div>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-indigo-500 transition-all" style={{ width: `${Math.min(100, (elapsed / TOTAL_SEC) * 100)}%` }} />
        </div>
        <div className="mt-2 flex justify-between gap-1">
          {PHASES.map((p, i) => (
            <div key={p.id} title={p.title} className={`flex h-7 flex-1 items-center justify-center rounded-lg text-sm ${i === phase ? "bg-teal-600 text-white" : i < phase ? "bg-teal-100" : "bg-slate-100 opacity-60"}`}>
              {i < phase ? "✓" : p.icon}
            </div>
          ))}
        </div>
        {sound.current !== "none" && (
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
            🔉 <input type="range" min={0.05} max={1} step={0.05} value={sound.volume} onChange={(e) => sound.setVolume(Number(e.target.value))} className="h-1 flex-1 accent-teal-600" />
            <span>{SOUND_LABELS[sound.current].name}</span>
          </div>
        )}
      </div>

      {restored && paused && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Yarımçıq qalmış seans bərpa olundu. Hazır olduqda <b>▶</b> düyməsi ilə davam edin.
        </div>
      )}

      <Card>
        <p className="mb-4 text-xs font-medium uppercase tracking-wide text-slate-400">{cur.emdr}</p>
        <Phase {...pp} />
      </Card>

      {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}

      <div className="flex items-center justify-between gap-3">
        <Btn variant="ghost" onClick={() => goTo(phase - 1)} disabled={phase === 0}>← Geri</Btn>
        {last ? (
          <Btn onClick={finish} disabled={saving}>{saving ? "Saxlanılır..." : "✅ Seansı bitir və nəticəyə bax"}</Btn>
        ) : (
          <Btn onClick={next} className={phaseLeft <= 0 ? "animate-pulse" : ""}>Növbəti mərhələ →</Btn>
        )}
      </div>
    </div>
  );
}
