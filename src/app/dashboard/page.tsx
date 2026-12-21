import Link from "next/link";
import { Ring } from "@/components/charts";
import ProgressCharts from "@/components/ProgressCharts";
import { requireClient } from "@/lib/auth";
import { loadData } from "@/lib/data";
import { PLANS, STAGES, getPlan } from "@/lib/program";
import { AGE_LABEL, BASE_TOTAL, COMPLETION_LABEL, getAgeGroup, reduction } from "@/lib/scoring";
import { TOOLS } from "@/lib/scripts";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const client = await requireClient();
  const data = await loadData(client);
  const { flags, sessions: rows, baseline, progress } = data;
  const last = rows[rows.length - 1];
  const curTrauma = last?.traumaPost ?? baseline?.traumaIndex ?? null;
  const traumaRed = reduction(baseline?.traumaIndex, curTrauma);
  const curAdd = last?.addictionPost ?? baseline?.addictionIndex ?? null;
  const addRed = reduction(baseline?.addictionIndex, curAdd);
  const nextPlan = progress.nextSession ? getPlan(progress.nextSession) : null;
  const completed = client.status === "completed";
  const hasAdd = flags.alcohol || flags.smoking;
  const total = progress.total;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Salam, {client.name} 👋</h1>
          <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-slate-200 px-3 py-1 text-slate-700">{AGE_LABEL[getAgeGroup(client.age)]}</span>
            {flags.trauma && <span className="rounded-full bg-indigo-100 px-3 py-1 text-indigo-800">🧠 Travma</span>}
            {flags.alcohol && <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">🍷 Alkoqol</span>}
            {flags.smoking && <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-800">🚬 Siqaret</span>}
          </div>
        </div>
        <Link href="/hesabat" className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">📄 {completed ? "Yekun hesabat" : "Ara hesabat"}</Link>
      </div>

      {client.riskFlag && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          💙 Giriş ölçməsində peşəkar dəstək tövsiyə olunan cavablar var. Seansları lisenziyalı psixoloq/psixiatr nəzarəti ilə aparın. Təcili hal olarsa <b>112</b>.
        </div>
      )}

      {completed && (
        <div className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white shadow-lg">
          <h2 className="text-xl font-bold">🎓 Proqram tamamlandı</h2>
          <p className="mt-1 text-white/90">{COMPLETION_LABEL[client.completionType ?? "standard"]} · {progress.completed} seans</p>
          <Link href="/hesabat" className="mt-4 inline-block rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-emerald-700">Hesabata bax və psixoloqa imzalat →</Link>
        </div>
      )}

      {/* göstəricilər */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex items-center gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <Ring value={(progress.completed / total) * 100} size={110} color="#6366f1" label={`${progress.completed}`} sub={`/ ${total} seans`} />
          <div>
            <p className="font-bold text-slate-900">Proqram gedişi</p>
            <p className="text-sm text-slate-500">{progress.completed < BASE_TOTAL ? `${BASE_TOTAL - progress.completed} seans standart proqramın sonuna qədər` : progress.extended ? "Uzadılmış mərhələ (17–20)" : "Standart proqram tamamlandı"}</p>
          </div>
        </div>
        {flags.trauma && curTrauma != null && (
          <div className="flex items-center gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <Ring value={curTrauma} size={110} color="#0d9488" sub="Travma indeksi" />
            <div>
              <p className="font-bold text-slate-900">Travma azalması</p>
              <p className="text-2xl font-black text-emerald-600">{traumaRed != null && rows.length ? `−${Math.max(traumaRed, 0)}%` : "—"}</p>
              <p className="text-xs text-slate-500">Başlanğıc: {baseline?.traumaIndex ?? "—"}%</p>
            </div>
          </div>
        )}
        {hasAdd && curAdd != null && (
          <div className="flex items-center gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <Ring value={curAdd} size={110} color="#d97706" sub="Asılılıq indeksi" />
            <div>
              <p className="font-bold text-slate-900">Asılılıq azalması</p>
              <p className="text-2xl font-black text-emerald-600">{addRed != null && rows.length ? `−${Math.max(addRed, 0)}%` : "—"}</p>
              <p className="text-xs text-slate-500">Başlanğıc: {baseline?.addictionIndex ?? "—"}%</p>
            </div>
          </div>
        )}
      </div>

      {/* növbəti seans */}
      {!completed && nextPlan && (
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-900 p-6 text-white shadow-lg sm:p-8">
          <p className="text-sm text-teal-200">Növbəti seans · 50 dəqiqə</p>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Seans {nextPlan.n}: {nextPlan.title}</h2>
          <p className="mt-2 max-w-2xl text-slate-200">{nextPlan.goal}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {flags.trauma && <span className="rounded-full bg-white/10 px-3 py-1">🌌 {nextPlan.subconscious.title}</span>}
            {hasAdd && <span className="rounded-full bg-white/10 px-3 py-1">🚭 {nextPlan.addiction.title}</span>}
            <span className="rounded-full bg-white/10 px-3 py-1">🎧 Qulaqcıq</span>
          </div>
          <Link href={`/seans/${nextPlan.n}`} className="mt-6 inline-block rounded-2xl bg-teal-400 px-7 py-3 font-bold text-slate-900 hover:bg-teal-300">Seansa başla →</Link>
        </div>
      )}

      {!completed && progress.canFinish && (
        <div className="rounded-3xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-900">
          <b>{progress.canFinishEarly ? "🌟 Erkən tamamlama mümkündür!" : "✅ Proqramı tamamlaya bilərsiniz."}</b>{" "}
          {progress.canFinishEarly ? "Hədəflər ardıcıl 2 seansda təmizlənib: SUD ≤ 1, VOC ≥ 6 və indeks ≤ 15%." : "Yekun ölçməni aparıb hesabat hazırlaya bilərsiniz."}
          <div className="mt-3 flex gap-3">
            <Link href="/yekun-olcme" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Yekun ölçməyə keç →</Link>
            {progress.nextSession && <span className="self-center text-sm">və ya növbəti seansla möhkəmləndirməyə davam edin.</span>}
          </div>
        </div>
      )}

      {/* qrafik */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-slate-900">📈 Tərəqqi qrafiki</h2>
        <ProgressCharts history={rows} baseline={baseline} flags={flags} />
        {!rows.length && <p className="mt-3 text-sm text-slate-500">İlk seansdan sonra bu qrafikdə dəyişiklik görünəcək. Hazırda yalnız giriş ölçməsi (başlanğıc) göstərilir.</p>}
      </div>

      {/* seans şəbəkəsi */}
      <div>
        <h2 className="mb-4 text-xl font-bold text-slate-900">🗓️ Seanslar</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((p) => {
            const row = rows.find((r) => r.number === p.n);
            const isNext = !completed && progress.nextSession === p.n;
            const ext = p.n > BASE_TOTAL;
            const inner = (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black text-slate-800">{p.n}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STAGES[p.stage].color}`}>{ext ? "Uzadılmış" : STAGES[p.stage].title.split(" ")[0]}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-800">{p.title}</p>
                {row ? (
                  <p className="mt-2 text-xs font-medium text-emerald-700">
                    ✓ {flags.trauma && row.traumaPre != null ? `${row.traumaPre}% → ${row.traumaPost}%` : row.addictionPre != null ? `${row.addictionPre}% → ${row.addictionPost}%` : "Tamamlandı"}
                  </p>
                ) : isNext ? (
                  <p className="mt-2 text-xs font-bold text-teal-700">▶ Növbəti</p>
                ) : (
                  <p className="mt-2 text-xs text-slate-400">{ext ? "Lazım olsa açılır" : "🔒 Kilidli"}</p>
                )}
              </>
            );
            const base = "block rounded-2xl border p-4 transition";
            if (row || isNext) {
              return (
                <Link key={p.n} href={`/seans/${p.n}`} className={`${base} ${isNext ? "border-teal-500 bg-teal-50 shadow-md" : "border-emerald-200 bg-white hover:shadow-md"}`}>{inner}</Link>
              );
            }
            return <div key={p.n} className={`${base} border-slate-200 bg-white/60 ${ext ? "border-dashed" : ""} opacity-70`}>{inner}</div>;
          })}
        </div>
      </div>

      {/* sürətli alətlər */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">🧰 Gündəlik alətlər</h2>
          <Link href="/aletler" className="text-sm font-semibold text-teal-700 hover:underline">Hamısı →</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.filter((t) => ["breath", "ground", "butterfly", "safe", ...(hasAdd ? ["urge"] : ["sound"])].includes(t.id)).map((t) => (
            <Link key={t.id} href={`/aletler?t=${t.id}`} className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-teal-300 hover:shadow">
              <span className="text-3xl">{t.icon}</span>
              <p className="mt-2 font-semibold text-slate-900">{t.title}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
