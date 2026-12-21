import { redirect } from "next/navigation";
import AssessmentWizard from "@/components/AssessmentWizard";
import { requireClient } from "@/lib/auth";
import { loadData } from "@/lib/data";
import { getAgeGroup } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function FinalPage() {
  const client = await requireClient();
  if (client.status === "completed") redirect("/hesabat");
  const data = await loadData(client);
  if (!data.progress.canFinish) redirect("/dashboard");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        Yekun ölçmə giriş ölçməsi ilə eyni şkalalardan istifadə edir ki, dəyişiklik dəqiq müqayisə olunsun. Bitirdikdən sonra proqram tamamlanır və hesabat hazırlanır.
      </div>
      <AssessmentWizard
        mode="final"
        age={client.age}
        ageGroup={getAgeGroup(client.age)}
        fixedFlags={data.flags}
        baselineMemory={data.baseline?.memory}
      />
    </div>
  );
}
