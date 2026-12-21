import Link from "next/link";
import { notFound } from "next/navigation";
import SessionResult from "@/components/SessionResult";
import SessionRunner from "@/components/SessionRunner";
import { requireClient } from "@/lib/auth";
import { loadData } from "@/lib/data";
import { getPlan } from "@/lib/program";
import { getAgeGroup } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function SessionPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const num = Number(n);
  const plan = Number.isInteger(num) ? getPlan(num) : undefined;
  if (!plan) notFound();

  const client = await requireClient();
  const data = await loadData(client);
  const done = data.sessions.find((s) => s.number === num);

  if (done) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <SessionResult session={done} history={data.sessions} baseline={data.baseline} flags={data.flags} plan={plan} progress={data.progress} />
        {done.task?.text && (
          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-2 font-bold text-slate-900">Şüuraltı tapşırığı üzrə qeydlərim</h3>
            <p className="whitespace-pre-line text-sm text-slate-700">{done.task.text}</p>
          </div>
        )}
      </div>
    );
  }

  if (client.status === "completed" || num > data.progress.unlockedMax) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="text-5xl">🔒</div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Bu seans hələ açıq deyil</h1>
        <p className="mt-2 text-slate-600">
          {num > 16 ? "17–20-ci seanslar yalnız 16-cı seansdan sonra hədəflər hələ tam təmizlənməyibsə açılır." : "Seanslar ardıcıl keçilir. Əvvəlki seansı tamamlayın."}
        </p>
        <Link href="/dashboard" className="mt-6 inline-block rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700">Panelə qayıt</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <SessionRunner
        plan={plan}
        clientId={client.id}
        ageGroup={getAgeGroup(client.age)}
        flags={data.flags}
        baseline={data.baseline}
        history={data.sessions}
      />
    </div>
  );
}
