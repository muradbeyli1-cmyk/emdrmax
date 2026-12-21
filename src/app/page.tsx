import Link from "next/link";
import { getClient } from "@/lib/auth";
import { PHASES, STAGES, phaseMinutes } from "@/lib/program";
import { TOOLS } from "@/lib/scripts";

const FEATURES = [
  { icon: "📏", t: "Giriş ölçməsi", d: "PCL-5 (travma), AUDIT (alkoqol), Fagerström (nikotin) və SUD/VOC şkalaları ilə dəqiq başlanğıc nöqtəsi." },
  { icon: "📉", t: "Hər seans sonunda faiz və qrafik", d: "Travma və asılılıq indeksləri seansdan əvvəl/sonra və başlanğıca nisbətən faizlə göstərilir." },
  { icon: "⏱️", t: "50 dəqiqəlik strukturlaşdırılmış seans", d: "8 EMDR fazasına uyğun mərhələlər, hər mərhələ üçün taymer və bələdçi." },
  { icon: "🎧", t: "Qulaqcıqla bilateral stimulyasiya", d: "Sol–sağ stereo səs, hərəkət edən nöqtə, kəpənək qucaqlaması və binaural dalğalar." },
  { icon: "🌌", t: "Hər seansın öz şüuraltı tapşırığı", d: "20 fərqli texnika: təhlükəsiz məkan, işıq axını, daxili uşaq, şüuraltı körpü və s." },
  { icon: "🚭", t: "İçki və siqaret korreksiyası", d: "Eyni qaydada ölçülən ayrıca modul: istək hədəfləri, həvəs dalğası, relaps profilaktikası." },
  { icon: "🏁", t: "Erkən bitmə imkanı", d: "Hədəflər ardıcıl 2 seansda təmizlənibsə, proqram 16 seansdan əvvəl də tamamlana bilər." },
  { icon: "✍️", t: "Psixoloq imzalı hesabat", d: "Addım-addım inkişaf, qrafiklər, yekun qiymətləndirmə və psixoloqun imzası ilə çap olunan hesabat." },
];

export default async function Home() {
  const client = await getClient();
  const cta = client?.onboarded ? { href: "/dashboard", label: "Panelə keç →" } : client ? { href: "/onboarding", label: "Giriş ölçməsinə davam et →" } : { href: "/giris", label: "Proqrama başla →" };
  const mins = phaseMinutes({ trauma: true, alcohol: false, smoking: false });
  let acc = 0;
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-900 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-medium tracking-wide text-teal-100 backdrop-blur">EMDR üslubunda · 6–99 yaş · 16–20 seans</span>
            <h1 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">Travmanın izini <span className="bg-gradient-to-r from-teal-300 to-sky-300 bg-clip-text text-transparent">ölçərək</span> sil, sükuneti qaytar.</h1>
            <p className="mt-5 max-w-xl text-lg text-slate-200">
              Sükunət; bilateral stimulyasiya, şüuraltı tapşırıqlar və qulaqcıqlı səs terapiyası ilə travmanı və içki/siqaret asılılığını addım-addım azaldan proqramdır. Hər seans sonunda nəticənizi <b>faizlə və qrafiklə</b> görürsünüz.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={cta.href} className="rounded-2xl bg-teal-400 px-7 py-3.5 font-bold text-slate-900 shadow-lg shadow-teal-500/30 transition hover:bg-teal-300">{cta.label}</Link>
              <Link href="/sos" className="rounded-2xl border border-white/25 px-6 py-3.5 font-semibold text-white hover:bg-white/10">🆘 Təcili sakitləşmə</Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-sm">
            <div className="absolute inset-0 rounded-[2.5rem] border border-white/10 bg-white/5 backdrop-blur" />
            <div className="absolute inset-x-6 top-1/3 h-16 -translate-y-1/2">
              <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-teal-300/60 via-white/30 to-sky-300/60" />
              <div className="bls-demo absolute top-0 h-16 w-16 rounded-full bg-teal-300 shadow-[0_0_50px_14px_rgba(94,234,212,0.55)]" />
            </div>
            <p className="absolute left-0 right-0 top-[48%] text-center text-xs text-slate-300">Nöqtəni gözlərinizlə izləyin 👀 · 🎧 sol–sağ səs</p>
            <div className="absolute bottom-8 left-8 right-8 rounded-2xl bg-white/10 p-4 text-sm backdrop-blur">
              <div className="flex justify-between text-teal-100"><span>Travma indeksi</span><span>100% → 14%</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full w-[14%] rounded-full bg-teal-300" /></div>
              <p className="mt-2 text-xs text-slate-300">Nümunə: 12-ci seansdan sonrakı nəticə</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-bold text-slate-900">Proqramın əsas imkanları</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.t} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-3xl">{f.icon}</div>
              <h3 className="mt-3 font-bold text-slate-900">{f.t}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-slate-900">50 dəqiqəlik seans necə keçir?</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">Hər seans EMDR-in 8 fazasını izləyir: ölçmə → sakitləşmə → hədəf → bilateral stimulyasiya → yerləşdirmə → bədən skanı → şüuraltı tapşırığı → yekun ölçmə.</p>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PHASES.map((p, i) => {
              const from = acc;
              acc += mins[p.id];
              return (
                <div key={p.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{p.icon}</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-teal-700">{from}–{acc} dəq</span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-400">MƏRHƏLƏ {i + 1}</p>
                  <h3 className="font-bold text-slate-900">{p.title}</h3>
                  <p className="text-xs text-slate-500">{p.emdr}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-bold text-slate-900">16–20 seanslıq yol xəritəsi</h2>
        <div className="mx-auto mt-10 grid max-w-4xl gap-4">
          {(Object.keys(STAGES) as (keyof typeof STAGES)[]).map((k) => (
            <div key={k} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
              <span className={`rounded-xl px-3 py-2 text-sm font-bold ${STAGES[k].color}`}>Seans {STAGES[k].range}</span>
              <div>
                <p className="font-bold text-slate-900">{STAGES[k].title}</p>
                <p className="text-sm text-slate-500">
                  {k === "stab" && "Təhlükəsiz məkan, resurslar, həyat xətti, bədən və nəfəs bacarıqları."}
                  {k === "proc" && "Hədəf xatirələrin bilateral stimulyasiya ilə emalı: günah, qorxu, utanc, itki, bədən yaddaşı."}
                  {k === "deep" && "Şüuraltı körpü, daxili uşaqla görüş, bu günün tetikləyiciləri."}
                  {k === "future" && "Gələcək şablonu, müsbət inancın dərinləşməsi, “Yeni Mən” və yekun qiymətləndirmə."}
                  {k === "ext" && "Yalnız hədəflər tam təmizlənməyibsə açılır: qalıq hədəflər, dərin emal, stress peyvəndi, yekun."}
                </p>
              </div>
            </div>
          ))}
          <p className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
            <b>Erkən bitmə:</b> 8-ci seansdan sonra SUD ≤ 1, VOC ≥ 6 və Travma indeksi ≤ 15% göstəriciləri ardıcıl 2 seansda saxlanılarsa, proqram 16 seansı gözləmədən yekunlaşdırıla bilər.
          </p>
        </div>
      </section>

      <section className="bg-gradient-to-b from-indigo-50 to-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-slate-900">Əlavə üsullar və alətlər</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">Seanslardan əlavə, istədiyiniz vaxt istifadə edə biləcəyiniz 12 alət.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {TOOLS.map((t) => (
              <span key={t.id} className="rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">{t.icon} {t.title}</span>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href={cta.href} className="inline-block rounded-2xl bg-teal-600 px-8 py-3.5 font-bold text-white shadow-lg shadow-teal-600/30 hover:bg-teal-700">{cta.label}</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          <h3 className="mb-1 font-bold">Vacib xəbərdarlıq</h3>
          <p>
            EMDR dərin travma terapiyasıdır və ən təhlükəsiz şəkildə təlim keçmiş psixoloq/psixoterapevt nəzarəti ilə aparılır. Sükunət bu prinsiplərə əsaslanan <b>dəstəkləyici və izləmə vasitəsidir</b>: diaqnoz qoymur, tibbi müalicəni əvəz etmir və nəticəni zəmanət vermir.
            Ağır travma, intihar fikirləri, psixotik əlamətlər və ya alkoqoldan qəfil imtinada <b>mütləq mütəxəssis/həkimlə</b> işləyin. Uşaqlar valideyn iştirakı ilə istifadə etməlidir.
          </p>
        </div>
      </section>
    </div>
  );
}
