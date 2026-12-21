"use client";

import { useState } from "react";
import {
  BRIEF_CHECK,
  BRIEF_CHECK_CHILD,
  CHILD_OPTIONS,
  EMOTIONS,
  MOODS,
  NEGATIVE_COGNITIONS,
  PCL_OPTIONS,
  POSITIVE_COGNITIONS,
} from "@/lib/instruments";
import type { SessionPlan } from "@/lib/program";
import { BODY_SCAN } from "@/lib/scripts";
import { reduction, traumaIndex } from "@/lib/scoring";
import type { AgeGroup, AssessmentData, BlsEntry, ClientFlags } from "@/lib/types";
import BlsPlayer from "./BlsPlayer";
import BreathingGuide from "./BreathingGuide";
import GuidedScript from "./GuidedScript";
import Grounding from "./Grounding";
import { Btn, Chips, Choice, Field, MoodPicker, ScaleSlider, inputCls } from "./inputs";

export interface RunState {
  mood0: number;
  symptoms: number[];
  alc: { craving0: number; use: number; craving1: number };
  smk: { craving0: number; use: number; craving1: number };
  memory: string;
  image: string;
  nc: string;
  pc: string;
  emotions: string[];
  bodyLoc: string;
  sud0: number;
  voc0: number;
  body0: number;
  blsLog: BlsEntry[];
  sudCur: number | null;
  vocCur: number | null;
  bodyScan: number | null;
  cravingBls: number | null;
  ans1: string;
  ans2: string;
  sud1: number | null;
  voc1: number | null;
  body1: number | null;
  mood1: number;
  notes: string;
}

export type UpdateFn = (p: Partial<RunState> | ((r: RunState) => Partial<RunState>)) => void;

export interface PhaseProps {
  run: RunState;
  set: UpdateFn;
  plan: SessionPlan;
  flags: ClientFlags;
  ageGroup: AgeGroup;
  minutes: number;
  baseline: AssessmentData | null;
}

export function initialRun(plan: SessionPlan, flags: ClientFlags, baseline: AssessmentData | null): RunState {
  const addOnly = !flags.trauma;
  return {
    mood0: 3,
    symptoms: [0, 0, 0, 0, 0],
    alc: { craving0: baseline?.alcohol?.craving ?? 5, use: 0, craving1: 0 },
    smk: { craving0: baseline?.smoking?.craving ?? 5, use: 0, craving1: 0 },
    memory: "",
    image: "",
    nc: addOnly ? "Mən bunsuz bacarmaram" : "",
    pc: addOnly ? "Mən istəyə qalib gəlməyi öyrənirəm" : plan.affirmation.replace(/\.$/, ""),
    emotions: [],
    bodyLoc: "",
    sud0: 5,
    voc0: 3,
    body0: 5,
    blsLog: [],
    sudCur: null,
    vocCur: null,
    bodyScan: null,
    cravingBls: null,
    ans1: "",
    ans2: "",
    sud1: null,
    voc1: null,
    body1: null,
    mood1: 3,
    notes: "",
  };
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
    <h4 className="font-semibold text-slate-900">{title}</h4>
    {children}
  </div>
);

/* ---------- 1. Giriş ölçməsi ---------- */
export function CheckInPhase({ run, set, plan, flags, ageGroup }: PhaseProps) {
  const kid = ageGroup === "child";
  const qs = kid ? BRIEF_CHECK_CHILD : BRIEF_CHECK;
  const opts = kid ? CHILD_OPTIONS : PCL_OPTIONS;
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-teal-50 p-4">
        {flags.trauma ? (
          <>
            <p className="text-sm font-semibold text-indigo-900">Bugünkü məqsəd</p>
            <p className="mt-1 text-slate-800">{plan.goal}</p>
            <p className="mt-2 text-sm text-slate-600">{plan.focus}</p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-indigo-900">Bugünkü məqsəd</p>
            <p className="mt-1 text-slate-800">{plan.addiction.title}: asılılıq davranışı və istək üzərində işləyirik.</p>
          </>
        )}
      </div>
      <Section title={kid ? "Bu gün özünü necə hiss edirsən?" : "Hazırda əhvalınız necədir?"}>
        <MoodPicker value={run.mood0} onChange={(v) => set({ mood0: v })} emojis={MOODS} />
      </Section>
      {flags.trauma && (
        <Section title={kid ? "Son seansdan bəri nələr oldu?" : "Son seansdan bəri (və ya son günlərdə) bunlar nə dərəcədə olub?"}>
          {qs.map((q, i) => (
            <div key={q.text} className="space-y-1.5">
              <p className="text-sm text-slate-700">{q.text}</p>
              <Choice small options={opts} value={run.symptoms[i]} onChange={(v) => set((r) => ({ symptoms: r.symptoms.map((x, k) => (k === i ? v : x)) }))} />
            </div>
          ))}
        </Section>
      )}
      {flags.alcohol && (
        <Section title="🍷 Alkoqol">
          <p className="text-sm text-slate-700">İndi içki içmək istəyiniz nə qədər güclüdür?</p>
          <ScaleSlider value={run.alc.craving0} onChange={(v) => set((r) => ({ alc: { ...r.alc, craving0: v } }))} lowLabel="yoxdur" highLabel="çox güclü" />
          <Field label="Son 7 gündə neçə standart içki içmisiniz?" hint="1 standart = 1 stəkan pivə / 1 qədəh şərab / 1 qədəh araq. Dürüst cavab ən vacibdir.">
            <input type="number" min={0} max={300} className={inputCls + " max-w-[10rem]"} value={run.alc.use} onChange={(e) => set((r) => ({ alc: { ...r.alc, use: Math.max(0, Number(e.target.value) || 0) } }))} />
          </Field>
        </Section>
      )}
      {flags.smoking && (
        <Section title="🚬 Siqaret / elektron siqaret">
          <p className="text-sm text-slate-700">İndi siqaret çəkmək istəyiniz nə qədər güclüdür?</p>
          <ScaleSlider value={run.smk.craving0} onChange={(v) => set((r) => ({ smk: { ...r.smk, craving0: v } }))} lowLabel="yoxdur" highLabel="çox güclü" />
          <Field label="Son 24 saatda neçə siqaret çəkmisiniz?">
            <input type="number" min={0} max={200} className={inputCls + " max-w-[10rem]"} value={run.smk.use} onChange={(e) => set((r) => ({ smk: { ...r.smk, use: Math.max(0, Number(e.target.value) || 0) } }))} />
          </Field>
        </Section>
      )}
    </div>
  );
}

/* ---------- 2. Hazırlıq ---------- */
export function GroundPhase({ ageGroup }: PhaseProps) {
  const [tab, setTab] = useState<"breath" | "ground">("breath");
  return (
    <div className="space-y-4">
      <p className="text-slate-700">
        Əvvəlcə bədəni sakitləşdiririk. Əyləşin, ayaqlarınızı yerə qoyun, çiyinlərinizi boşaldın. <b>Nəfəs</b> məşqini ən azı 6–8 dövr edin, sonra <b>5-4-3-2-1</b> ilə diqqəti indiki ana bağlayın.
      </p>
      <div className="flex gap-2">
        <Btn variant={tab === "breath" ? "primary" : "ghost"} onClick={() => setTab("breath")}>🌬️ Nəfəs</Btn>
        <Btn variant={tab === "ground" ? "primary" : "ghost"} onClick={() => setTab("ground")}>🌿 5-4-3-2-1</Btn>
      </div>
      {tab === "breath" ? <BreathingGuide initial={ageGroup === "child" ? "long" : "coherent"} /> : <Grounding />}
    </div>
  );
}

/* ---------- 3. Hədəf ---------- */
export function TargetPhase({ run, set, plan, flags, ageGroup }: PhaseProps) {
  const kid = ageGroup === "child";
  const addOnly = !flags.trauma;
  const stab = plan.mode === "stabilize";
  const memLabel = addOnly
    ? "İstək yaranan an (tətikləyici vəziyyət)"
    : stab
      ? "Bu gün sizi ən çox narahat edən mövzu / hiss (qısa)"
      : "Hədəf xatirə (qısa təsvir)";
  return (
    <div className="space-y-4">
      <p className="rounded-2xl bg-indigo-50 p-3 text-sm text-indigo-900">
        {stab && !addOnly
          ? "Bu seans stabilizasiya mərhələsindədir: travmatik xatirənin təfərrüatlarına girmək məcburi deyil. Ümumi gərginliyi qiymətləndirin."
          : kid
            ? "Hansı hadisə və ya hiss üzərində işləyəcəyimizi seçək. Hər şeyi danışmaq məcburi deyil, qısa yazmaq kifayətdir."
            : "Təfərrüatlara girmədən yalnız lazım olan qədər yazın. Xatirəni hələ yenidən yaşamayın, yalnız adlandırın."}
      </p>
      <Field label={memLabel}>
        <textarea className={inputCls} rows={2} value={run.memory} onChange={(e) => set({ memory: e.target.value })} placeholder="Məs.: avtomobil qəzası / uşaqlıqdakı mübahisə / içki içdiyim axşam..." />
      </Field>
      {!stab && (
        <Field label="Ən çətin anı təmsil edən şəkil / an">
          <input className={inputCls} value={run.image} onChange={(e) => set({ image: e.target.value })} placeholder="Məs.: qapının açılması, ağ işıq, ... " />
        </Field>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Mənfi inanc (hazırda özüm haqqında)" hint="Siyahıdan seçin və ya özünüz yazın.">
          <input className={inputCls} list="nc-list" value={run.nc} onChange={(e) => set({ nc: e.target.value })} placeholder="Mən ..." />
          <datalist id="nc-list">{NEGATIVE_COGNITIONS.map((x) => <option key={x} value={x} />)}</datalist>
        </Field>
        <Field label="Müsbət inanc (olmaq istədiyim)" hint="Bu seansın təklifi əvvəlcədən yazılıb.">
          <input className={inputCls} list="pc-list" value={run.pc} onChange={(e) => set({ pc: e.target.value })} placeholder="Mən ..." />
          <datalist id="pc-list">{POSITIVE_COGNITIONS.map((x) => <option key={x} value={x} />)}</datalist>
        </Field>
      </div>
      <Field label="İndi hansı hisslər var?">
        <Chips options={EMOTIONS} selected={run.emotions} onToggle={(v) => set((r) => ({ emotions: r.emotions.includes(v) ? r.emotions.filter((x) => x !== v) : [...r.emotions, v] }))} />
      </Field>
      <div className="grid gap-5 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 md:grid-cols-3">
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-800">{addOnly ? "İstək gücü (SUD)" : stab ? "Hazırkı gərginlik (SUD)" : "Narahatlıq (SUD)"}</p>
          <ScaleSlider value={run.sud0} onChange={(v) => set({ sud0: v })} lowLabel="sakit" highLabel="ən pis" />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-800">Müsbət inanc nə qədər doğrudur? (VOC)</p>
          <ScaleSlider faces={false} invert min={1} max={7} value={run.voc0} onChange={(v) => set({ voc0: v })} lowLabel="yalan" highLabel="tam doğru" />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-800">Bədən gərginliyi</p>
          <ScaleSlider value={run.body0} onChange={(v) => set({ body0: v })} lowLabel="boş" highLabel="çox gərgin" />
        </div>
      </div>
      <Field label="Bədəndə harada hiss edirsiniz?">
        <input className={inputCls} value={run.bodyLoc} onChange={(e) => set({ bodyLoc: e.target.value })} placeholder="Məs.: sinə, boğaz, qarın, çiyinlər..." />
      </Field>
    </div>
  );
}

/* ---------- 4. BLS ---------- */
export function BlsPhase({ run, set, plan, flags, ageGroup }: PhaseProps) {
  const kid = ageGroup === "child";
  const addOnly = !flags.trauma;
  const stab = plan.mode === "stabilize";
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
        <p className="font-semibold text-slate-900">🎯 Hədəf: {run.memory || "—"}</p>
        <p className="mt-1">Mənfi inanc: <b>“{run.nc || "—"}”</b> · Bədəndə: <b>{run.bodyLoc || "—"}</b></p>
        <p className="mt-2 text-slate-600">
          {stab && !addOnly
            ? "Təhlükəsiz məkan/resurs obrazını təsəvvür edin: stimulyasiya onu bədəninizdə möhkəmləndirir. Hər set arasında nə hiss etdiyinizi qiymətləndirin."
            : kid
              ? "Nöqtəni gözlərinlə izlə. Nə gəlirsə, gəlsin: şəkil, səs və ya hiss. Heç nəyi dəyişməyə çalışma."
              : "Şəkli, mənfi inancı və bədən hissini birlikdə nəzərə gətirin, nöqtəni izləyin. Nə gəlirsə gəlsin (fikir, şəkil, hiss, səs), sadəcə müşahidə edin, dəyişməyə çalışmayın. Hər set sonunda qısa qiymətləndirin."}
        </p>
        <p className="mt-2 text-xs text-slate-500">Çox çətinləşərsə, dayandırın, “Təhlükəsiz məkan”a keçin və ya yuxarıdakı nəfəs məşqini edin. SUD ≤ 1 olduqda növbəti mərhələyə keçin.</p>
      </div>
      <BlsPlayer
        defaultPattern={plan.bls.pattern}
        defaultSpeed={ageGroup === "child" || ageGroup === "senior" ? Math.min(plan.bls.speed, 0.6) : plan.bls.speed}
        defaultSetSec={plan.bls.setSec}
        checkLabel={addOnly ? "İstək intensivliyi indi (0–10)" : "Narahatlıq indi (SUD 0–10)"}
        checkInitial={run.sudCur ?? run.sud0}
        checkLow="sakit"
        checkHigh="ən pis"
        kid={kid}
        onLog={(e) => set((r) => ({ blsLog: [...r.blsLog, e], sudCur: e.value }))}
      />
      {run.blsLog.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-slate-600">Qeydlər:</span>
          {run.blsLog.map((b, i) => (
            <span key={i} className="rounded-full bg-teal-50 px-2.5 py-1 text-teal-800">Set {b.set}: <b>{b.value}</b></span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- 5. Yerləşdirmə ---------- */
export function InstallPhase({ run, set, plan, ageGroup }: PhaseProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-900">
        <p className="text-sm font-semibold">Müsbət inanc</p>
        <p className="mt-1 text-xl font-bold">“{run.pc}”</p>
        <p className="mt-2 text-sm">Bu cümləni hədəflə birlikdə düşünün və yavaş stimulyasiyanı izləyin. Cümlə daha doğru gəldikcə VOC yüksəlir (hədəf 6–7).</p>
      </div>
      <BlsPlayer
        defaultPattern={plan.bls.pattern === "butterfly" ? "butterfly" : "horizontal"}
        defaultSpeed={0.5}
        defaultSetSec={15}
        checkLabel="Bu inanc indi nə qədər doğru gəlir? (VOC 1–7)"
        checkMin={1}
        checkMax={7}
        checkInitial={run.vocCur ?? run.voc0}
        checkInvert
        checkLow="yalan"
        checkHigh="tam doğru"
        kid={ageGroup === "child"}
        onLog={(e) => set({ vocCur: e.value })}
      />
      {run.vocCur != null && <p className="text-sm text-slate-600">Son VOC: <b>{run.vocCur}</b> / 7</p>}
    </div>
  );
}

/* ---------- 6. Bədən skanı ---------- */
export function BodyPhase({ run, set, minutes }: PhaseProps) {
  const per = Math.max(15, Math.floor((minutes * 60 - 30) / BODY_SCAN.steps.length));
  return (
    <div className="space-y-4">
      <GuidedScript steps={BODY_SCAN.steps} intro={BODY_SCAN.intro} secondsPerStep={per} />
      <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
        <p className="mb-2 text-sm font-semibold text-slate-800">Skandan sonra bədən gərginliyi (0–10)</p>
        <ScaleSlider value={run.bodyScan ?? run.body0} onChange={(v) => set({ bodyScan: v })} lowLabel="boş" highLabel="çox gərgin" />
        <p className="mt-2 text-xs text-slate-500">Hələ gərginlik qalırsa, onun üzərinə 1–2 qısa BLS seti əlavə edə bilərsiniz (geri qayıdıb).</p>
      </div>
    </div>
  );
}

/* ---------- 7. Şüuraltı tapşırığı ---------- */
export function SubconsciousPhase({ run, set, plan, flags, minutes }: PhaseProps) {
  const hasAdd = flags.alcohol || flags.smoking;
  const addOnly = !flags.trauma;
  const sub = plan.subconscious;
  const add = plan.addiction;
  const steps = addOnly ? add.steps : hasAdd ? [...sub.steps, ...add.steps] : sub.steps;
  const tags = addOnly
    ? add.steps.map(() => "Asılılıq tapşırığı")
    : hasAdd
      ? [...sub.steps.map(() => "Şüuraltı tapşırığı"), ...add.steps.map(() => "Asılılıq tapşırığı")]
      : sub.steps.map(() => "Şüuraltı tapşırığı");
  const budget = hasAdd && flags.trauma ? minutes * 60 * 0.72 : minutes * 60 * 0.85;
  const per = Math.max(20, Math.floor(budget / steps.length));
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xl font-bold text-slate-900">🌌 {addOnly ? add.title : sub.title}</h3>
        {hasAdd && flags.trauma && <p className="text-sm text-slate-600">+ Asılılıq tapşırığı: <b>{add.title}</b></p>}
      </div>
      <div className="rounded-2xl bg-violet-50 p-3 text-sm text-violet-900">
        🎧 Qulaqcıq taxın və gözlərinizi yumun. Yuxarıdakı <b>qulaqcıq düyməsi</b> ilə seansın fon səsi (<b>{plan.sound === "none" ? "səssiz" : plan.sound}</b>) avtomatik işə düşür; səs səviyyəsini rahat edin.
      </div>
      <GuidedScript steps={steps} tags={tags} intro={addOnly ? undefined : sub.intro} secondsPerStep={per} />
      <Field label={addOnly ? add.prompt : sub.prompt}>
        <textarea className={inputCls} rows={3} value={run.ans1} onChange={(e) => set({ ans1: e.target.value })} placeholder="Qeydləriniz yalnız sizə və psixoloqunuza görünür." />
      </Field>
      {hasAdd && flags.trauma && (
        <Field label={add.prompt}>
          <textarea className={inputCls} rows={2} value={run.ans2} onChange={(e) => set({ ans2: e.target.value })} />
        </Field>
      )}
      {hasAdd && flags.trauma && (
        <details className="rounded-2xl border border-slate-200 p-4">
          <summary className="cursor-pointer font-semibold text-slate-800">➕ İstək üçün qısa BLS (2–3 set)</summary>
          <div className="mt-3">
            <BlsPlayer
              defaultPattern="horizontal"
              defaultSpeed={0.7}
              defaultSetSec={20}
              checkLabel="İstək intensivliyi indi (0–10)"
              checkInitial={run.cravingBls ?? Math.max(run.alc.craving0, run.smk.craving0)}
              onLog={(e) => set({ cravingBls: e.value })}
            />
          </div>
        </details>
      )}
    </div>
  );
}

/* ---------- 8. Yekun ölçmə ---------- */
export function ClosingPhase({ run, set, plan, flags, ageGroup, baseline }: PhaseProps) {
  const kid = ageGroup === "child";
  const addOnly = !flags.trauma;
  const sud1 = run.sud1 ?? run.sudCur ?? run.sud0;
  const voc1 = run.voc1 ?? run.vocCur ?? run.voc0;
  const body1 = run.body1 ?? run.bodyScan ?? run.body0;
  const pre = traumaIndex(run.sud0, run.voc0, run.body0);
  const post = traumaIndex(sud1, voc1, body1);
  const red = reduction(pre, post);
  const fromStart = reduction(baseline?.traumaIndex, post);
  return (
    <div className="space-y-4">
      <p className="text-slate-700">{kid ? "Çox yaxşı! İndi son dəfə özünü yoxlayaq." : "Seansın sonunda hədəfi yenidən qiymətləndirin. Bu ölçmə qrafikdə görünəcək."}</p>
      <div className="grid gap-5 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 md:grid-cols-3">
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-800">{addOnly ? "Hədəfə istək (SUD)" : "Hədəfi düşünəndə narahatlıq (SUD)"}</p>
          <ScaleSlider value={sud1} onChange={(v) => set({ sud1: v })} lowLabel="sakit" highLabel="ən pis" />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-800">Müsbət inanc (VOC)</p>
          <ScaleSlider faces={false} invert min={1} max={7} value={voc1} onChange={(v) => set({ voc1: v })} lowLabel="yalan" highLabel="doğru" />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-800">Bədən gərginliyi</p>
          <ScaleSlider value={body1} onChange={(v) => set({ body1: v })} lowLabel="boş" highLabel="çox gərgin" />
        </div>
      </div>
      {flags.alcohol && (
        <Section title="🍷 Alkoqola istək (seansın sonunda)">
          <ScaleSlider value={run.alc.craving1} onChange={(v) => set((r) => ({ alc: { ...r.alc, craving1: v } }))} lowLabel="yoxdur" highLabel="çox güclü" />
        </Section>
      )}
      {flags.smoking && (
        <Section title="🚬 Siqarete istək (seansın sonunda)">
          <ScaleSlider value={run.smk.craving1} onChange={(v) => set((r) => ({ smk: { ...r.smk, craving1: v } }))} lowLabel="yoxdur" highLabel="çox güclü" />
        </Section>
      )}
      <Section title={kid ? "İndi özünü necə hiss edirsən?" : "Seansın sonunda əhvalınız"}>
        <MoodPicker value={run.mood1} onChange={(v) => set({ mood1: v })} emojis={MOODS} />
      </Section>
      {flags.trauma && (
        <div className="rounded-2xl bg-gradient-to-r from-teal-50 to-emerald-50 p-4 text-center">
          <p className="text-sm text-slate-600">Qabaqcadan baxış, Travma indeksi</p>
          <p className="mt-1 text-3xl font-black text-teal-800">{pre}% → {post}%</p>
          <p className="text-sm text-teal-900">
            {red != null && red > 0 ? `Bu seansda ${red}% azalma` : "Dəyişiklik az ola bilər. Bu da normal prosesin hissəsidir"}
            {fromStart != null && fromStart > 0 ? ` · başlanğıcdan ${fromStart}% azalma` : ""}
          </p>
        </div>
      )}
      <Field label="Seans haqqında qeydlər (istəyə bağlı)">
        <textarea className={inputCls} rows={2} value={run.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Nə faydalı oldu? Nə çətin oldu?" />
      </Field>
      <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-semibold">Bağlanış (Konteyner): </p>
        <p>Seans bitdi. Hələ də narahat edən fikir qalıbsa, onları təsəvvürdə möhkəm bir qutuya qoyun, kilidləyin və qutunu uzağa qoyun. Bir neçə yavaş nəfəs alın. Ev tapşırıqları: {plan.homework.join(" · ")}</p>
      </div>
    </div>
  );
}
