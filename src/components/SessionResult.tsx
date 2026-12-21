import Link from "next/link";
import type { SessionPlan } from "@/lib/program";
import { reduction } from "@/lib/scoring";
import type { AssessmentData, ClientFlags, ProgressState } from "@/lib/types";
import { LineChart, Ring } from "./charts";
import ProgressCharts, { type SessionView } from "./ProgressCharts";

function Metric({ label, pre, post, max, invert }: { label: string; pre: number | null; post: number | null; max: number; invert?: boolean }) {
  if (pre == null || post == null) return null;
  const better = invert ? post > pre : post < pre;
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className={`font-bold ${better ? "text-emerald-600" : post === pre ? "text-slate-500" : "text-rose-500"}`}>
          {pre} → {post} {better ? (invert ? "▲" : "▼") : ""}
        </span>
      </div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-rose-300" style={{ width: `${(pre / max) * 100}%` }} />
      </div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-teal-500 transition-all" style={{ width: `${(post / max) * 100}%` }} />
      </div>
    </div>
  );
}

export default function SessionResult({
  session,
  history,
  baseline,
  flags,
  plan,
  progress,
}: {
  session: SessionView;
  history: SessionView[];
  baseline: AssessmentData | null;
  flags: ClientFlags;
  plan: SessionPlan;
  progress: ProgressState;
}) {
  const hasAdd = flags.alcohol || flags.smoking;
  const inSess = reduction(session.traumaPre, session.traumaPost);
  const fromStart = reduction(baseline?.traumaIndex, session.traumaPost);
  const addIn = reduction(session.addictionPre, session.addictionPost);
  const addStart = reduction(baseline?.addictionIndex, session.addictionPost);
  const curve = session.blsLog && session.blsLog.length ? [session.sud0, ...session.blsLog.map((b) => b.value), session.sud1] : null;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-indigo-700 p-6 text-white shadow-lg">
        <p className="text-sm text-white/80">Seans {session.number} · {Math.round(session.durationSec / 60)} dəq</p>
        <h2 className="mt-1 text-2xl font-bold">Seans tamamlandı 🎉</h2>
        <p className="mt-1 text-white/90">{plan.title}</p>
      </div>

      {flags.trauma && session.traumaPost != null && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-bold text-slate-900">Travma ölçməsi</h3>
          <div className="grid gap-6 md:grid-cols-[auto_1fr]">
            <div className="flex flex-col items-center gap-2">
              <Ring value={session.traumaPost} size={150} stroke={14} color="#0d9488" label={`${session.traumaPost}%`} sub="Travma indeksi" />
              <div className={`rounded-full px-3 py-1 text-sm font-semibold ${inSess != null && inSess > 0 ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
                Bu seansda: {inSess != null ? (inSess > 0 ? `−${inSess}%` : `${-inSess}%`) : "—"}
              </div>
              {fromStart != null && <div className="text-xs text-slate-500">Başlanğıcdan bəri azalma: <b className="text-emerald-700">{fromStart}%</b></div>}
            </div>
            <div className="space-y-3">
              <p className="text-sm text-slate-600">Seansdan əvvəl <b>{session.traumaPre}%</b> → sonra <b>{session.traumaPost}%</b>. Giriş ölçməsi: <b>{baseline?.traumaIndex ?? "—"}%</b>.</p>
              <Metric label="SUD (narahatlıq, 0–10)" pre={session.sud0} post={session.sud1} max={10} />
              <Metric label="VOC (müsbət inancın doğruluğu, 1–7)" pre={session.voc0} post={session.voc1} max={7} invert />
              <Metric label="Bədən gərginliyi (0–10)" pre={session.body0} post={session.body1} max={10} />
            </div>
          </div>
          {curve && curve.length > 2 && (
            <div className="mt-6">
              <h4 className="mb-2 text-sm font-semibold text-slate-800">Seans daxilində SUD dinamikası</h4>
              <LineChart
                height={170}
                yMax={10}
                ySuffix=""
                labels={["Başl.", ...session.blsLog!.map((b) => `Set ${b.set}`), "Son"]}
                series={[{ name: "SUD", color: "#0d9488", points: curve as (number | null)[] }]}
              />
            </div>
          )}
        </div>
      )}

      {hasAdd && session.addictionPost != null && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-bold text-slate-900">Asılılıq ölçməsi</h3>
          <div className="grid gap-6 md:grid-cols-[auto_1fr]">
            <div className="flex flex-col items-center gap-2">
              <Ring value={session.addictionPost} size={150} stroke={14} color="#d97706" label={`${session.addictionPost}%`} sub="Asılılıq indeksi" />
              <div className={`rounded-full px-3 py-1 text-sm font-semibold ${addIn != null && addIn > 0 ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
                Bu seansda: {addIn != null ? (addIn > 0 ? `−${addIn}%` : `${-addIn}%`) : "—"}
              </div>
              {addStart != null && <div className="text-xs text-slate-500">Başlanğıcdan bəri: <b className="text-emerald-700">{addStart}%</b></div>}
            </div>
            <div className="space-y-3">
              {session.addiction?.alcohol && <Metric label="🍷 Alkoqola istək (0–10)" pre={session.addiction.alcohol.craving0} post={session.addiction.alcohol.craving1} max={10} />}
              {session.addiction?.smoking && <Metric label="🚬 Siqaretə istək (0–10)" pre={session.addiction.smoking.craving0} post={session.addiction.smoking.craving1} max={10} />}
              <p className="text-xs text-slate-500">
                İstifadə həcmi: {session.addiction?.alcohol ? `alkoqol ${session.addiction.alcohol.use} standart içki/həftə` : ""}
                {session.addiction?.alcohol && session.addiction?.smoking ? " · " : ""}
                {session.addiction?.smoking ? `siqaret ${session.addiction.smoking.use}/gün` : ""}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-bold text-slate-900">Ümumi tərəqqi qrafiki</h3>
        <ProgressCharts history={history} baseline={baseline} flags={flags} />
      </div>

      {progress.canFinishEarly && (
        <div className="rounded-3xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-900">
          <b>🌟 Hədəflər ardıcıl 2 seansda təmizlənib!</b> Travma/istək göstəriciləri hədəf zonasına düşüb. Proqramı erkən tamamlaya bilərsiniz: yekun ölçmə və imzalı hesabat hazırlanacaq. İstəsəniz, möhkəmləndirmək üçün seansları davam etdirə bilərsiniz.
          <div className="mt-3"><Link href="/yekun-olcme" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Yekun ölçməyə keç →</Link></div>
        </div>
      )}
      {!progress.canFinishEarly && progress.canFinish && (
        <div className="rounded-3xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-900">
          <b>✅ Proqramı tamamlaya bilərsiniz.</b>
          <div className="mt-3"><Link href="/yekun-olcme" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Yekun ölçməyə keç →</Link></div>
        </div>
      )}
      {progress.extended && session.number === 16 && (
        <div className="rounded-3xl border border-amber-300 bg-amber-50 p-5 text-amber-900">
          <b>Hədəflər hələ tam təmizlənməyib.</b> Bu normaldır: 17–20-ci əlavə seanslar sizin üçün açıldı.
        </div>
      )}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-2 text-lg font-bold text-slate-900">📝 Ev tapşırıqları</h3>
        <ul className="list-disc space-y-1 pl-5 text-slate-700">
          {plan.homework.map((h) => <li key={h}>{h}</li>)}
        </ul>
        <p className="mt-3 rounded-xl bg-teal-50 p-3 text-teal-900">💬 Gün ərzində özünüzə deyin: <b>“{plan.affirmation}”</b></p>
        <p className="mt-3 text-xs text-slate-500">Seansdan sonra qısa müddət yorğunluq, canlı yuxular və ya hissləri yenidən yaşamaq normaldır. Çətinləşərsə “Təcili kömək” bölməsindən istifadə edin.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/dashboard" className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">← Panelə qayıt</Link>
        <Link href="/aletler" className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Alətlər</Link>
      </div>
    </div>
  );
}
