import BreathingGuide from "@/components/BreathingGuide";
import Grounding from "@/components/Grounding";

export default function SosPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="rounded-3xl bg-gradient-to-br from-rose-600 to-orange-500 p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">🆘 Təcili sakitləşmə</h1>
        <p className="mt-2 text-white/90">Panika, flashback və ya güclü istək anında: hazırda təhlükəsizsiniz. Bu hiss keçəcək. Addımları ardıcıl edin.</p>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-lg font-bold text-slate-900">1) Yavaş nəfəs</h2>
        <p className="mb-4 text-sm text-slate-600">Burundan 4 saniyə nəfəs alın, ağızdan 6 saniyə yavaş verin. Ən azı 6 dövr.</p>
        <BreathingGuide initial="long" selectable={false} />
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-bold text-slate-900">2) 5-4-3-2-1 ilə indiyə qayıdın</h2>
        <Grounding />
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-2 text-lg font-bold text-slate-900">3) Özünüzə deyin</h2>
        <ul className="list-disc space-y-1 pl-5 text-slate-700">
          <li>“Bu, xatirədir. İndi təhlükəsizəm.”</li>
          <li>“Hissləri keçici dalğadır, enəcək.”</li>
          <li>“Mən bu anı nəfəs-nəfəs keçirəm.”</li>
          <li>Soyuq su ilə üzünüzü və ya biləklərinizi yuyun, ayaqlarınızı yerdə hiss edin.</li>
        </ul>
      </section>

      <section className="rounded-3xl border-2 border-rose-200 bg-rose-50 p-6 text-rose-900">
        <h2 className="mb-2 text-lg font-bold">Özünüzə zərər vermək fikri varsa</h2>
        <p>Dərhal <b className="text-xl">112</b> nömrəsinə zəng edin, yaxın bir adama deyin və ya ən yaxın təcili yardım şöbəsinə müraciət edin. Təkbaşına qalmayın. Siz yardım almağa layiqsiniz 💙</p>
        <p className="mt-2 text-sm">İçkini kəsdikdən sonra titrəmə, qıcolma, aldanmalar və ya güclü tərləmə olarsa, bu tibbi təcili haldır: <b>112</b>.</p>
      </section>
    </div>
  );
}
