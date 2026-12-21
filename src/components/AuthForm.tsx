"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/client-api";
import { Btn, Field, inputCls } from "./inputs";

export default function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const minor = Number(age) > 0 && Number(age) < 18;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res =
      mode === "register"
        ? await postJson("/api/auth/register", { name, age: Number(age), password, consent })
        : await postJson<{ onboarded?: boolean }>("/api/auth/login", { name, password });
    setBusy(false);
    if (!res.ok) {
      setError(res.data.error ?? "Xəta baş verdi.");
      return;
    }
    const onboarded = mode === "login" ? Boolean((res.data as { onboarded?: boolean }).onboarded) : false;
    router.push(onboarded ? "/dashboard" : "/onboarding");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
      <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
        {(["register", "login"] as const).map((m) => (
          <button key={m} type="button" onClick={() => { setMode(m); setError(null); }} className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${mode === m ? "bg-white text-teal-700 shadow" : "text-slate-500"}`}>
            {m === "register" ? "Qeydiyyat" : "Daxil ol"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Ad (profil adı)">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Məs.: Aysel M." autoComplete="username" required />
        </Field>
        {mode === "register" && (
          <Field label="Yaş" hint="Proqram 6 yaşdan 99 yaşa qədər uyğunlaşdırılır.">
            <input type="number" min={6} max={99} className={inputCls} value={age} onChange={(e) => setAge(e.target.value)} required />
          </Field>
        )}
        <Field label="Parol" hint={mode === "register" ? "Ən azı 4 simvol. Məlumatlarınızı qoruyur." : undefined}>
          <input type="password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} required />
        </Field>
        {mode === "register" && (
          <label className="flex items-start gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-teal-600" />
            <span>
              Bu proqramın EMDR prinsiplərinə əsaslanan <b>dəstəkləyici vasitə</b> olduğunu, diaqnoz qoymadığını və lisenziyalı psixoloq/psixiatrı əvəz etmədiyini başa düşürəm.
              {minor && " 18 yaşdan kiçik istifadəçi üçün valideyn/qəyyum razılığı və iştirakı tələb olunur, bunu təsdiq edirəm."}
            </span>
          </label>
        )}
        {error && <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}
        <Btn type="submit" disabled={busy} className="w-full">{busy ? "Gözləyin..." : mode === "register" ? "Qeydiyyatdan keç" : "Daxil ol"}</Btn>
      </form>
    </div>
  );
}
