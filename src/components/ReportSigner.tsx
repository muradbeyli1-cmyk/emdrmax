"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { postJson } from "@/lib/client-api";
import { Btn, Field, inputCls } from "./inputs";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
    >
      🖨️ Çap et / PDF kimi saxla
    </button>
  );
}

export default function ReportSigner({
  signed,
  defaults,
}: {
  signed: boolean;
  defaults?: { psychologistName?: string; license?: string | null; institution?: string | null; summary?: string | null; recommendations?: string | null };
}) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const [name, setName] = useState(defaults?.psychologistName ?? "");
  const [license, setLicense] = useState(defaults?.license ?? "");
  const [institution, setInstitution] = useState(defaults?.institution ?? "");
  const [summary, setSummary] = useState(defaults?.summary ?? "");
  const [recs, setRecs] = useState(defaults?.recommendations ?? "");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(!signed);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0f172a";
  }, [open]);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.1, p.y + 0.1);
    ctx.stroke();
    setHasInk(true);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = pos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };
  const up = () => {
    drawing.current = false;
  };
  const clear = () => {
    const c = canvasRef.current;
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  };

  const submit = async () => {
    setError(null);
    if (!hasInk) {
      setError("Zəhmət olmasa imza lövhəsində imzalayın.");
      return;
    }
    setBusy(true);
    const res = await postJson("/api/report", {
      psychologistName: name,
      license,
      institution,
      summary,
      recommendations: recs,
      code,
      signature: canvasRef.current!.toDataURL("image/png"),
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.data.error ?? "İmzalama alınmadı.");
      return;
    }
    setOpen(false);
    router.refresh();
  };

  if (!open) {
    return (
      <div className="print:hidden">
        <Btn variant="ghost" onClick={() => setOpen(true)}>✍️ Psixoloq rəyini/imzanı yenilə</Btn>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-3xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-6 print:hidden">
      <div>
        <h3 className="text-lg font-bold text-slate-900">✍️ Psixoloq təsdiqi və imza</h3>
        <p className="text-sm text-slate-600">Bu bölmə yalnız psixoloq tərəfindən doldurulur. İmza üçün psixoloqa verilmiş giriş kodunu daxil edin.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Psixoloqun ad, soyad, ata adı">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Lisenziya / sertifikat №">
          <input className={inputCls} value={license} onChange={(e) => setLicense(e.target.value)} />
        </Field>
        <Field label="Təşkilat / klinika">
          <input className={inputCls} value={institution} onChange={(e) => setInstitution(e.target.value)} />
        </Field>
        <Field label="Psixoloq giriş kodu">
          <input type="password" className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} />
        </Field>
      </div>
      <Field label="Psixoloqun yekun rəyi">
        <textarea className={inputCls} rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Klinik müşahidələr, dinamika, nailiyyətlər..." />
      </Field>
      <Field label="Tövsiyələr">
        <textarea className={inputCls} rows={3} value={recs} onChange={(e) => setRecs(e.target.value)} placeholder="Dəstəkləyici görüşlər, ev tapşırıqları, nəzarət ölçməsi..." />
      </Field>
      <div>
        <p className="mb-1.5 text-sm font-semibold text-slate-800">İmza (barmaq/siçan/qələmlə)</p>
        <canvas
          ref={canvasRef}
          width={700}
          height={220}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
          className="w-full cursor-crosshair rounded-2xl border border-slate-300 bg-white"
          style={{ touchAction: "none" }}
        />
        <button type="button" onClick={clear} className="mt-1 text-xs font-medium text-slate-500 underline">İmzanı təmizlə</button>
      </div>
      {error && <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}
      <Btn onClick={submit} disabled={busy}>{busy ? "Saxlanılır..." : "İmzala və təsdiqlə"}</Btn>
    </div>
  );
}
