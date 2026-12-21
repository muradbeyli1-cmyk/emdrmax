import ToolsClient from "@/components/ToolsClient";

export default async function ToolsPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900">🧰 Alətlər və əlavə üsullar</h1>
      <p className="mt-2 mb-6 max-w-2xl text-slate-600">
        Seanslar arasında özünüzə kömək üçün qısa texnikalar. Qulaqcıq taxmaq təsiri artırır, çünki bilateral səs sol və sağ qulağa növbə ilə çatır.
      </p>
      <ToolsClient initial={sp.t} />
    </div>
  );
}
