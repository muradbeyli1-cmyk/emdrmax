import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getClient } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function GirisPage() {
  const c = await getClient();
  if (c) redirect(c.onboarded ? "/dashboard" : "/onboarding");
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Sükunət-ə xoş gəlmisiniz</h1>
        <p className="mt-2 text-slate-600">Profil yaradın və giriş ölçməsi ilə başlayın. Məlumatlarınız yalnız sizə və psixoloqunuza aiddir.</p>
      </div>
      <AuthForm />
    </div>
  );
}
