import { redirect } from "next/navigation";
import AssessmentWizard from "@/components/AssessmentWizard";
import { requireClient } from "@/lib/auth";
import { getAgeGroup } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const client = await requireClient({ allowIncomplete: true });
  if (client.onboarded) redirect("/dashboard");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <AssessmentWizard mode="baseline" age={client.age} ageGroup={getAgeGroup(client.age)} />
    </div>
  );
}
