"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AUDIT, CHILD_CHECK, CHILD_OPTIONS, FTND, PCL5, PCL_OPTIONS, type Question } from "@/lib/instruments";
import { postJson } from "@/lib/client-api";
import type { AgeGroup, AssessmentData, AssessmentInput, ClientFlags } from "@/lib/types";
import { Ring } from "./charts";
import { Btn, Card, Choice, Field, ScaleSlider, inputCls } from "./inputs";

type StepId = "program" | "safety" | "target" | "pcl" | "alcohol" | "smoking";

function Questionnaire({
  questions,
  defaultOptions,
  value,
  onChange,
}: {
  questions: Question[];
  defaultOptions?: { label: string; value: number }[];
  value: (number | null)[];
  onChange: (v: (number | null)[]) => void;
}) {
  const answered = value.filter((v) => v !== null).length;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-xs text-slate-500">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-teal-500 transition-all" style={{ width: `${(answered / questions.length) * 100}%` }} />
        </div>
        {answered}/{questions.length}
      </div>
      {questions.map((q, i) => (
        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="mb-2.5 text-sm font-medium text-slate-800">
            <span className="mr-1.5 text-teal-600">{i + 1}.</span>
            {q.text}
          </p>
          <Choice small options={q.options ?? defaultOptions ?? []} value={value[i]} onChange={(v) => onChange(value.map((x, k) => (k === i ? v : x)))} />
        </div>
      ))}
    </div>
  );
}

export default function AssessmentWizard({
  mode,
  age,
  ageGroup,
  fixedFlags,
  baselineMemory,
}: {
  mode: "baseline" | "final";
  age: number;
  ageGroup: AgeGroup;
  fixedFlags?: ClientFlags;
  baselineMemory?: string;
}) {
  const router = useRouter();
  const kid = ageGroup === "child";
  const canAlc = age >= 18;
  const canSmk = age >= 14;

  const [flags, setFlags] = useState<ClientFlags>(fixedFlags ?? { trauma: true, alcohol: false, smoking: false });
  const [safety, setSafety] = useState<{ self: boolean | null; psych: boolean | null; intox: boolean | null; withdraw: boolean | null }>({ self: null, psych: null, intox: null, withdraw: null });
  const [ack, setAck] = useState(false);
  const [memory, setMemory] = useState(baselineMemory ?? "");
  const [sud, setSud] = useState(6);
  const [voc, setVoc] = useState(3);
  const [body, setBody] = useState(5);
  const pclQs = kid ? CHILD_CHECK : PCL5;
  const [pcl, setPcl] = useState<(number | null)[]>(() => Array(kid ? CHILD_CHECK.length : PCL5.length).fill(null));
  const [audit, setAudit] = useState<(number | null)[]>(Array(AUDIT.length).fill(null));
  const [ftnd, setFtnd] = useState<(number | null)[]>(Array(FTND.length).fill(null));
  const [alcCrave, setAlcCrave] = useState(5);
  const [alcAmount, setAlcAmount] = useState(0);
  const [smkCrave, setSmkCrave] = useState(5);
  const [smkAmount, setSmkAmount] = useState(0);

  const [stepIdx, setStepIdx] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<AssessmentData | null>(null);

  const steps = useMemo<StepId[]>(() => {
    const s: StepId[] = [];
    if (mode === "baseline") s.push("program", "safety");
    if (flags.trauma) s.push("target", "pcl");
    if (flags.alcohol) s.push("alcohol");
    if (flags.smoking) s.push("smoking");
    return s;
  }, [mode, flags]);

  const step = steps[Math.min(stepIdx, steps.length - 1)];
  const riskHigh = safety.self === true;
  const alcWarn = flags.alcohol && (safety.withdraw === true || audit.reduce<number>((a, b) => a + (b ?? 0), 0) >= 20);

  const valid = (): string | null => {
    if (step === "program" && !flags.trauma && !flags.alcohol && !flags.smoking) return "Ən azı bir istiqamət seçin.";
    if (step === "safety") {
      if (safety.self === null || safety.psych === null || safety.intox === null) return "Bütün təhlükəsizlik suallarını cavablandırın.";
      if (flags.alcohol && safety.withdraw === null) return "Alkoqolla bağlı təhlükəsizlik sualını cavablandırın.";
      if ((riskHigh || safety.psych) && !ack) return "Davam etmək üçün xəbərdarlığı oxuduğunuzu təsdiqləyin.";
    }
    if (step === "target" && mode === "baseline" && memory.trim().length < 2) return "Hədəf xatirəni qısaca təsvir edin (və ya ümumi gərginlik mövzusunu).";
    if (step === "pcl" && pcl.some((x) => x === null)) return "Bütün sualları cavablandırın.";
    if (step === "alcohol" && audit.some((x) => x === null)) return "Bütün AUDIT suallarını cavablandırın.";
    if (step === "smoking" && ftnd.some((x) => x === null)) return "Bütün sualları cavablandırın.";
    return null;
  };

  const submit = async () => {
    setSaving(true);
    const input: AssessmentInput = {};
    if (flags.trauma) {
      input.memory = memory;
      input.sud = sud;
      input.voc = voc;
      input.body = body;
      input.pcl = pcl.map((x) => x ?? 0);
    }
    if (flags.alcohol) input.alcohol = { answers: audit.map((x) => x ?? 0), craving: alcCrave, amount: alcAmount };
    if (flags.smoking) input.smoking = { answers: ftnd.map((x) => x ?? 0), craving: smkCrave, amount: smkAmount };
    const res =
      mode === "baseline"
        ? await postJson<{ data: AssessmentData }>("/api/onboarding", {
            ...flags,
            riskFlag: safety.self === true || safety.psych === true,
            input,
          })
        : await postJson("/api/final", { input });
    setSaving(false);
    if (!res.ok) {
      setError(res.data.error ?? "Xəta baş verdi.");
      return;
    }
    if (mode === "final") {
      router.push("/hesabat");
      router.refresh();
      return;
    }
    setDone((res.data as { data: AssessmentData }).data);
  };

  const next = () => {
    const err = valid();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    if (stepIdx >= steps.length - 1) void submit();
    else {
      setStepIdx(stepIdx + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (done) {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-indigo-700 p-6 text-white">
          <h1 className="text-2xl font-bold">Giriş ölçməsi tamamlandı ✅</h1>
          <p className="mt-1 text-white/85">Bu nəticələr proqramın başlanğıc nöqtəsidir (100% = başlanğıc). Hər seansdan sonra azalmanı bu göstəricilərlə müqayisə edəcəyik.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {done.traumaIndex != null && (
            <Card className="flex flex-col items-center text-center">
              <Ring value={done.traumaIndex} color="#e11d48" size={130} sub="Travma indeksi" />
              <p className="mt-3 text-sm text-slate-600">SUD {done.sud}/10 · VOC {done.voc}/7 · Bədən {done.body}/10</p>
            </Card>
          )}
          {done.pcl && (
            <Card className="flex flex-col items-center text-center">
              <Ring value={done.pcl.percent} color="#6366f1" size={130} sub={kid ? "Simptom şkalası" : "PCL-5"} />
              <p className="mt-3 text-sm text-slate-600">{done.pcl.score}/{done.pcl.max} bal · Səviyyə: <b>{done.pcl.level}</b></p>
            </Card>
          )}
          {done.alcohol && (
            <Card className="flex flex-col items-center text-center">
              <Ring value={done.alcohol.percent} color="#d97706" size={130} sub="AUDIT" />
              <p className="mt-3 text-sm text-slate-600">{done.alcohol.score}/40 · <b>{done.alcohol.level}</b></p>
            </Card>
          )}
          {done.smoking && (
            <Card className="flex flex-col items-center text-center">
              <Ring value={done.smoking.percent} color="#b45309" size={130} sub="Fagerström" />
              <p className="mt-3 text-sm text-slate-600">{done.smoking.score}/10 · <b>{done.smoking.level}</b></p>
            </Card>
          )}
        </div>
        <p className="text-xs text-slate-500">Bu şkalalar diaqnoz qoymur, yalnız simptomların səviyyəsini izləmək üçündür. Yekun qiymətləndirməni lisenziyalı psixoloq/psixiatr aparır.</p>
        <Link href="/dashboard" className="inline-flex rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700">Proqramı başlat →</Link>
      </div>
    );
  }

  const title: Record<StepId, string> = {
    program: "Proqram istiqaməti",
    safety: "Təhlükəsizlik yoxlaması",
    target: mode === "final" ? "Hədəf xatirənin yenidən qiymətləndirilməsi" : "İlkin hədəf və ölçmə",
    pcl: kid ? "Hisslər və simptomlar" : "PCL-5 · Travma simptomları şkalası",
    alcohol: "AUDIT · Alkoqol istifadəsi",
    smoking: "Fagerström · Nikotin asılılığı",
  };

  const yn = (key: keyof typeof safety, label: string) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="mb-2 text-sm font-medium text-slate-800">{label}</p>
      <Choice options={[{ label: "Xeyr", value: 0 }, { label: "Bəli", value: 1 }]} value={safety[key] === null ? null : safety[key] ? 1 : 0} onChange={(v) => setSafety((s) => ({ ...s, [key]: v === 1 }))} />
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-teal-700">{mode === "baseline" ? "Giriş ölçməsi" : "Yekun ölçmə"} · Addım {stepIdx + 1}/{steps.length}</p>
        <h1 className="text-2xl font-bold text-slate-900">{title[step]}</h1>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-indigo-500 transition-all" style={{ width: `${((stepIdx + 1) / steps.length) * 100}%` }} />
        </div>
      </div>

      <Card className="space-y-5">
        {step === "program" && (
          <>
            <p className="text-slate-600">Hansı istiqamətdə kömək almaq istəyirsiniz? Bir neçəsini seçə bilərsiniz. Hər biri eyni qaydada ölçülür: giriş ölçməsi → hər seans sonunda faiz → yekun hesabat.</p>
            {[
              { k: "trauma" as const, icon: "🧠", t: "Travma", d: "EMDR prinsipləri: stabilizasiya, desensibilizasiya, yerləşdirmə, bədən skanı, gələcək şablonu.", ok: true, note: "" },
              { k: "alcohol" as const, icon: "🍷", t: "Alkoqol asılılığı", d: "İstək hədəflərinin emalı, həvəs dalğası, trigger xəritəsi, relaps profilaktikası.", ok: canAlc, note: "18 yaşdan yuxarı üçün" },
              { k: "smoking" as const, icon: "🚬", t: "Siqaret / vape asılılığı", d: "Nikotin istəyi, vərdiş zənciri, əvəzedici hərəkətlər və dəstək planı.", ok: canSmk, note: "14 yaşdan yuxarı üçün" },
            ].map((o) => (
              <button
                key={o.k}
                type="button"
                disabled={!o.ok}
                onClick={() => setFlags((f) => ({ ...f, [o.k]: !f[o.k] }))}
                className={`flex w-full items-start gap-4 rounded-2xl border-2 p-4 text-left transition ${flags[o.k] ? "border-teal-600 bg-teal-50" : "border-slate-200 bg-white hover:border-teal-300"} disabled:cursor-not-allowed disabled:opacity-40`}
              >
                <span className="text-3xl">{o.icon}</span>
                <span className="flex-1">
                  <span className="block font-bold text-slate-900">{o.t} {!o.ok && <span className="text-xs font-normal text-slate-500">({o.note})</span>}</span>
                  <span className="text-sm text-slate-600">{o.d}</span>
                </span>
                <span className={`mt-1 flex h-6 w-6 items-center justify-center rounded-full border-2 text-sm ${flags[o.k] ? "border-teal-600 bg-teal-600 text-white" : "border-slate-300"}`}>{flags[o.k] ? "✓" : ""}</span>
              </button>
            ))}
          </>
        )}

        {step === "safety" && (
          <>
            <p className="text-slate-600">Bu suallar təhlükəsizliyiniz üçündür. Cavablarınız yalnız proqramı sizə uyğunlaşdırmaq üçün istifadə olunur.</p>
            {yn("self", "Son 2 həftədə özünüzə zərər vermək və ya həyatınıza son qoymaq barədə fikirləriniz olubmu?")}
            {yn("psych", "Hazırda reallıqdan qopma, səslər eşitmə və ya özünüzü “bədəninizdən kənarda” hiss etmə epizodları yaşayırsınızmı?")}
            {yn("intox", "Hazırda alkoqol və ya narkotik maddənin təsiri altındasınızmı?")}
            {flags.alcohol && yn("withdraw", "İçkini kəsəndə titrəmə, güclü tərləmə, qıcolma və ya aldanmalar olubmu?")}
            {(riskHigh || safety.psych) && (
              <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 text-rose-900">
                <p className="font-bold">Siz təkdə deyilsiniz 💙</p>
                <p className="mt-1 text-sm">Bu cavablar o deməkdir ki, proqramı yalnız lisenziyalı psixoloq/psixiatr nəzarəti ilə aparmaq daha təhlükəsizdir. Təcili hal olarsa <b>112</b> nömrəsinə zəng edin və ya yaxın adama/həkiminizə dərhal müraciət edin. Bu proqram peşəkar yardımı əvəz etmir.</p>
                <label className="mt-3 flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-0.5 h-4 w-4 accent-rose-600" />
                  Oxudum və başa düşdüm; peşəkar dəstəklə davam edəcəyəm.
                </label>
              </div>
            )}
            {safety.intox && <div className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">Maddənin təsiri altında seans aparmaq tövsiyə olunmur. Ölçməni bitirə bilərsiniz, seansları isə ayıq vəziyyətdə başlayın.</div>}
            {flags.alcohol && safety.withdraw && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">⚠️ İçkini qəfil kəsmək ağır xəstəlik doğura bilər. Dərhal həkim (narkoloq) ilə məsləhətləşin, bu proqram tibbi müalicəni əvəz etmir.</div>
            )}
          </>
        )}

        {step === "target" && (
          <>
            {mode === "baseline" ? (
              <>
                <p className="text-slate-600">{kid ? "Səni ən çox narahat edən hadisə və ya hiss haqqında 1–2 cümlə yaz (və ya böyüyə de)." : "Sizi ən çox narahat edən travmatik hadisəni və ya xatirəni 1–2 cümlə ilə adlandırın. Təfərrüat lazım deyil."}</p>
                <Field label="Əsas hədəf xatirə">
                  <textarea className={inputCls} rows={3} value={memory} onChange={(e) => setMemory(e.target.value)} placeholder="Məs.: avtomobil qəzası, itki, zorakılıq, müharibə təcrübəsi, uşaqlıq narahatlığı..." />
                </Field>
              </>
            ) : (
              <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-900">
                <p className="text-sm font-semibold">Başlanğıcda seçdiyiniz hədəf:</p>
                <p className="mt-1">{baselineMemory || "—"}</p>
              </div>
            )}
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">Bu xatirəni indi düşünəndə narahatlıq (SUD)</p>
              <ScaleSlider value={sud} onChange={setSud} lowLabel="tam sakit" highLabel="ən pis" />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">“İndi təhlükəsizəm / Mən əlimdən gələni etdim” cümləsi sizə nə qədər doğru gəlir? (VOC)</p>
              <ScaleSlider faces={false} invert min={1} max={7} value={voc} onChange={setVoc} lowLabel="tam yalan" highLabel="tam doğru" />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">Bədəndəki gərginlik</p>
              <ScaleSlider value={body} onChange={setBody} lowLabel="boş" highLabel="çox gərgin" />
            </div>
          </>
        )}

        {step === "pcl" && (
          <>
            <p className="text-slate-600">{kid ? "Son bir ayda aşağıdakılar sənin başına gəlibmi?" : "Son 1 ay ərzində aşağıdakı problemlər sizi nə dərəcədə narahat edib?"}</p>
            <Questionnaire questions={pclQs} defaultOptions={kid ? CHILD_OPTIONS : PCL_OPTIONS} value={pcl} onChange={setPcl} />
          </>
        )}

        {step === "alcohol" && (
          <>
            <p className="text-slate-600">Dünya Səhiyyə Təşkilatının AUDIT testi (son 12 ay).</p>
            <Questionnaire questions={AUDIT} value={audit} onChange={setAudit} />
            <div className="grid gap-5 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-800">İçki istəyinin ümumi gücü (son həftə)</p>
                <ScaleSlider value={alcCrave} onChange={setAlcCrave} lowLabel="yoxdur" highLabel="dözülməz" />
              </div>
              <Field label="Son 7 gündə neçə standart içki?" hint="1 standart = 1 stəkan pivə / 1 qədəh şərab / 1 qədəh araq">
                <input type="number" min={0} className={inputCls} value={alcAmount} onChange={(e) => setAlcAmount(Math.max(0, Number(e.target.value) || 0))} />
              </Field>
            </div>
            {alcWarn && <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">⚠️ Nəticələr yüksək riskə işarə edir. İçkini qəfil kəsmədən əvvəl həkimlə məsləhətləşin.</div>}
          </>
        )}

        {step === "smoking" && (
          <>
            <p className="text-slate-600">Fagerström nikotin asılılığı testi.</p>
            <Questionnaire questions={FTND} value={ftnd} onChange={setFtnd} />
            <div className="grid gap-5 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-800">Siqaret istəyinin ümumi gücü</p>
                <ScaleSlider value={smkCrave} onChange={setSmkCrave} lowLabel="yoxdur" highLabel="dözülməz" />
              </div>
              <Field label="Gündə orta neçə siqaret (və ya vape “puf” dəstəsi)?">
                <input type="number" min={0} className={inputCls} value={smkAmount} onChange={(e) => setSmkAmount(Math.max(0, Number(e.target.value) || 0))} />
              </Field>
            </div>
          </>
        )}
      </Card>

      {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}
      <div className="flex items-center justify-between">
        <Btn variant="ghost" onClick={() => { setError(null); setStepIdx(Math.max(0, stepIdx - 1)); }} disabled={stepIdx === 0}>← Geri</Btn>
        <Btn onClick={next} disabled={saving}>{saving ? "Saxlanılır..." : stepIdx >= steps.length - 1 ? (mode === "final" ? "Yekun ölçməni bitir" : "Ölçməni tamamla ✓") : "Davam →"}</Btn>
      </div>
    </div>
  );
}
