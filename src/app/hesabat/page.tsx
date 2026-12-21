import ProgressCharts from "@/components/ProgressCharts";
import ReportSigner, { PrintButton } from "@/components/ReportSigner";
import { requireClient } from "@/lib/auth";
import { loadData } from "@/lib/data";
import { PLANS, STAGES, getPlan, type StageId } from "@/lib/program";
import { AGE_LABEL, COMPLETION_LABEL, fmtDate, getAgeGroup, reduction } from "@/lib/scoring";

export const dynamic = "force-dynamic";

function Stat({ label, from, to, suffix = "%", good = "down" }: { label: string; from: number | null | undefined; to: number | null | undefined; suffix?: string; good?: "down" | "up" }) {
  if (from == null || to == null) return null;
  const diff = good === "down" ? from - to : to - from;
  return (
    <div className="print-avoid rounded-2xl border border-slate-200 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-black text-slate-900">
        {from}{suffix} <span className="text-slate-400">→</span> {to}{suffix}
      </p>
      <p className={`text-sm font-semibold ${diff > 0 ? "text-emerald-600" : diff === 0 ? "text-slate-500" : "text-rose-600"}`}>
        {diff > 0 ? "Yaxşılaşma" : diff === 0 ? "Dəyişiklik yoxdur" : "Pisləşmə"}
        {good === "down" && from > 0 ? ` (${diff > 0 ? "−" : "+"}${Math.abs(Math.round((diff / from) * 100))}%)` : ""}
      </p>
    </div>
  );
}

export default async function ReportPage() {
  const client = await requireClient();
  const data = await loadData(client);
  const { flags, sessions: rows, baseline, final, report, progress } = data;
  const completed = client.status === "completed";
  const hasAdd = flags.alcohol || flags.smoking;
  const last = rows[rows.length - 1];

  const tStart = baseline?.traumaIndex ?? null;
  const tEnd = final?.traumaIndex ?? last?.traumaPost ?? null;
  const aStart = baseline?.addictionIndex ?? null;
  const aEnd = final?.addictionIndex ?? last?.addictionPost ?? null;
  const totalMin = Math.round(rows.reduce((a, r) => a + r.durationSec, 0) / 60);
  const tRed = reduction(tStart, tEnd);
  const aRed = reduction(aStart, aEnd);

  const lines: string[] = [];
  if (flags.trauma && tStart != null && tEnd != null) {
    lines.push(`Giriş ölçməsində Travma indeksi ${tStart}% idi${rows.length ? `; ${rows.length} seansdan sonra ${tEnd}%-ə enib${tRed != null ? ` (${tRed >= 0 ? "−" : "+"}${Math.abs(tRed)}%)` : ""}` : ""}.`);
    if (baseline?.pcl && final?.pcl) lines.push(`PCL-5 simptom şkalası ${baseline.pcl.percent}%-dən ${final.pcl.percent}%-ə dəyişib (${baseline.pcl.level} → ${final.pcl.level}).`);
  }
  if (hasAdd && aStart != null && aEnd != null) {
    lines.push(`Asılılıq indeksi ${aStart}%-dən ${aEnd}%-ə dəyişib${aRed != null ? ` (${aRed >= 0 ? "−" : "+"}${Math.abs(aRed)}%)` : ""}.`);
  }
  if (completed) lines.push(`${COMPLETION_LABEL[client.completionType ?? "standard"]}. Ümumi seans müddəti təxminən ${totalMin} dəqiqə.`);
  else lines.push(`Proqram davam edir: ${progress.completed} seans tamamlanıb.`);

  const stages = (Object.keys(STAGES) as StageId[])
    .map((k) => ({ key: k, rows: rows.filter((r) => getPlan(r.number)?.stage === k) }))
    .filter((s) => s.rows.length);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 print:max-w-none print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">📄 {completed ? "Yekun" : "Ara"} hesabat</h1>
          <p className="text-sm text-slate-500">{report ? "Psixoloq tərəfindən imzalanıb." : "Psixoloq imzası gözlənilir."}</p>
        </div>
        <PrintButton />
      </div>

      <article className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-4 border-b-2 border-teal-600 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xl font-black text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white">◐</span> Sükunət
            </div>
            <h2 className="mt-3 text-2xl font-bold text-slate-900">Psixoloji inkişaf hesabatı</h2>
            <p className="text-sm text-slate-500">EMDR prinsiplərinə əsaslanan {progress.completed}/{progress.total} seanslıq proqram</p>
          </div>
          <div className="text-right text-sm text-slate-600">
            <p className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${completed ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{completed ? "YEKUN HESABAT" : "ARA HESABAT"}</p>
            <p className="mt-2">Tarix: {fmtDate(report?.signedAt ?? (completed ? client.completedAt : new Date()))}</p>
          </div>
        </header>

        <section className="print-avoid grid gap-x-8 gap-y-2 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <p><span className="text-slate-500">İştirakçı:</span> <b>{client.name}</b></p>
          <p><span className="text-slate-500">Yaş qrupu:</span> <b>{client.age} · {AGE_LABEL[getAgeGroup(client.age)]}</b></p>
          <p><span className="text-slate-500">İstiqamət:</span> <b>{[flags.trauma && "Travma", flags.alcohol && "Alkoqol", flags.smoking && "Siqaret/nikotin"].filter(Boolean).join(" + ")}</b></p>
          <p><span className="text-slate-500">Başlama tarixi:</span> <b>{fmtDate(client.createdAt)}</b></p>
          <p><span className="text-slate-500">Tamamlanan seans:</span> <b>{progress.completed} (hər biri 50 dəq)</b></p>
          <p><span className="text-slate-500">Status:</span> <b>{completed ? COMPLETION_LABEL[client.completionType ?? "standard"] : "Davam edir"}</b></p>
          {baseline?.memory && <p className="sm:col-span-2"><span className="text-slate-500">İlkin hədəf:</span> <b>{baseline.memory}</b></p>}
        </section>

        <section>
          <h3 className="mb-3 text-lg font-bold text-slate-900">1. Ümumi nəticə</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {flags.trauma && <Stat label="Travma indeksi (SUD·VOC·bədən)" from={tStart} to={tEnd} />}
            {flags.trauma && <Stat label="PCL-5 / simptom şkalası" from={baseline?.pcl?.percent} to={final?.pcl?.percent} />}
            {flags.trauma && <Stat label="SUD (narahatlıq 0–10)" from={baseline?.sud} to={final?.sud ?? last?.sud1} suffix="" />}
            {flags.trauma && <Stat label="VOC (müsbət inanc 1–7)" from={baseline?.voc} to={final?.voc ?? last?.voc1} suffix="" good="up" />}
            {hasAdd && <Stat label="Asılılıq indeksi" from={aStart} to={aEnd} />}
            {flags.alcohol && <Stat label="AUDIT balı (0–40)" from={baseline?.alcohol?.score} to={final?.alcohol?.score} suffix="" />}
            {flags.smoking && <Stat label="Fagerström balı (0–10)" from={baseline?.smoking?.score} to={final?.smoking?.score} suffix="" />}
            {flags.alcohol && <Stat label="Alkoqol istəyi (0–10)" from={baseline?.alcohol?.craving} to={final?.alcohol?.craving ?? last?.addiction?.alcohol?.craving1} suffix="" />}
            {flags.smoking && <Stat label="Siqaret istəyi (0–10)" from={baseline?.smoking?.craving} to={final?.smoking?.craving ?? last?.addiction?.smoking?.craving1} suffix="" />}
          </div>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {lines.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </section>

        <section className="print-avoid">
          <h3 className="mb-3 text-lg font-bold text-slate-900">2. İnkişaf qrafiki</h3>
          <ProgressCharts history={rows} baseline={baseline} flags={flags} />
        </section>

        <section>
          <h3 className="mb-3 text-lg font-bold text-slate-900">3. Addım-addım inkişaf (seans-seans)</h3>
          {!rows.length && <p className="text-sm text-slate-500">Hələ seans tamamlanmayıb.</p>}
          {stages.map((st) => {
            const avg = st.rows.filter((r) => r.traumaPost != null && r.traumaPre != null);
            const gain = avg.length ? Math.round(avg.reduce((a, r) => a + ((r.traumaPre ?? 0) - (r.traumaPost ?? 0)), 0) / avg.length) : null;
            return (
              <div key={st.key} className="print-avoid mb-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${STAGES[st.key].color}`}>{STAGES[st.key].title} · seans {STAGES[st.key].range}</span>
                  {gain != null && <span className="text-xs text-slate-500">Seans başına orta azalma: <b className="text-emerald-700">{gain} bənd</b></span>}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-300 bg-slate-50 text-slate-600">
                        <th className="p-2">№</th><th className="p-2">Tarix</th><th className="p-2">Mövzu</th>
                        {flags.trauma && <><th className="p-2">SUD</th><th className="p-2">VOC</th><th className="p-2">Travma ind.</th><th className="p-2">Başl.dan</th></>}
                        {hasAdd && <th className="p-2">Asılılıq ind.</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {st.rows.map((r) => (
                        <tr key={r.number} className="border-b border-slate-100 align-top">
                          <td className="p-2 font-bold">{r.number}</td>
                          <td className="p-2 whitespace-nowrap">{fmtDate(r.completedAt)}</td>
                          <td className="p-2">{PLANS[r.number - 1]?.title}</td>
                          {flags.trauma && (
                            <>
                              <td className="p-2 whitespace-nowrap">{r.sud0} → <b>{r.sud1}</b></td>
                              <td className="p-2 whitespace-nowrap">{r.voc0} → <b>{r.voc1}</b></td>
                              <td className="p-2 whitespace-nowrap">{r.traumaPre}% → <b>{r.traumaPost}%</b></td>
                              <td className="p-2 font-bold text-emerald-700">{reduction(baseline?.traumaIndex, r.traumaPost) ?? "—"}%</td>
                            </>
                          )}
                          {hasAdd && <td className="p-2 whitespace-nowrap">{r.addictionPre}% → <b>{r.addictionPost}%</b></td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </section>

        <section className="print-avoid">
          <h3 className="mb-2 text-lg font-bold text-slate-900">4. Psixoloqun rəyi</h3>
          {report?.summary ? <p className="whitespace-pre-line text-sm text-slate-800">{report.summary}</p> : <p className="text-sm italic text-slate-400">Psixoloq rəyi hələ əlavə edilməyib.</p>}
          {report?.recommendations && (
            <>
              <h4 className="mt-4 text-sm font-bold text-slate-900">Tövsiyələr</h4>
              <p className="whitespace-pre-line text-sm text-slate-800">{report.recommendations}</p>
            </>
          )}
        </section>

        <section className="print-avoid mt-8 grid items-end gap-6 border-t border-slate-300 pt-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Psixoloq</p>
            <p className="mt-1 text-base font-bold text-slate-900">{report?.psychologistName ?? "______________________"}</p>
            {report?.license && <p className="text-sm text-slate-600">Lisenziya №: {report.license}</p>}
            {report?.institution && <p className="text-sm text-slate-600">{report.institution}</p>}
            {report && <p className="text-sm text-slate-600">Təsdiq tarixi: {fmtDate(report.signedAt)}</p>}
          </div>
          <div className="text-center">
            {report ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={report.signature} alt="Psixoloqun imzası" className="mx-auto h-24 object-contain" />
            ) : (
              <div className="h-24 border-b border-slate-400" />
            )}
            <p className="mt-1 text-xs text-slate-500">İmza</p>
          </div>
        </section>

        <p className="border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500">
          Qeyd: Bu hesabatdakı indekslər (SUD, VOC, PCL-5, AUDIT, Fagerström) simptomların dinamikasını izləmək üçün özünüqiymətləndirmə şkalalarıdır, diaqnoz deyil. Rəsmi klinik nəticə psixoloq/psixiatrın qiymətləndirməsinə əsaslanır.
        </p>
      </article>

      <ReportSigner
        signed={Boolean(report)}
        defaults={report ? { psychologistName: report.psychologistName, license: report.license, institution: report.institution, summary: report.summary, recommendations: report.recommendations } : undefined}
      />
    </div>
  );
}
