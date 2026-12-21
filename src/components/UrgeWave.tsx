"use client";

import { useEffect, useState } from "react";
import { fmtClock } from "@/lib/client-api";
import { LineChart } from "./charts";
import { Btn, ScaleSlider } from "./inputs";

const TOTAL = 15 * 60;

function waveAt(p: number): number {
  // 0..1 → intensivlik 0..1 (yüksəlir, zirvə, enir)
  if (p < 0.4) return Math.sin((p / 0.4) * (Math.PI / 2));
  return Math.cos(((p - 0.4) / 0.6) * (Math.PI / 2)) ** 1.6;
}

export default function UrgeWave() {
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0);
  const [val, setVal] = useState(6);
  const [logs, setLogs] = useState<{ t: number; v: number }[]>([]);
  const [fast, setFast] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setT((x) => Math.min(TOTAL, x + (fast ? 15 : 1))), 1000);
    return () => clearInterval(id);
  }, [running, fast]);

  const p = t / TOTAL;
  const W = 600;
  const H = 150;
  let d = "";
  for (let i = 0; i <= 60; i++) {
    const px = i / 60;
    d += `${i === 0 ? "M" : "L"}${(px * W).toFixed(1)},${(H - 12 - waveAt(px) * (H - 30)).toFixed(1)} `;
  }
  const msg =
    p === 0
      ? "Dalğa hələ başlamayıb. Başlayın və istəyi bədəninizdə tapın."
      : p < 0.4
        ? "İstək yüksəlir. Bu normaldır. Dalğa kimi izləyin, ona qarşı vuruşmayın."
        : p < 0.5
          ? "Zirvə nöqtəsindəsiniz. Bu an keçicidir. Nəfəs alın, taxtanın üstündə qalın."
          : p < 1
            ? "Dalğa enir. İstək öz-özünə zəifləyir. Davam edin!"
            : "🎉 Dalğa keçdi! İstəyə qalib gəldiniz. Bu uğuru qeyd edin.";

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">İstək adətən 15–20 dəqiqə ərzində zirvəyə çatır və düşür. Siz yalnız izləyirsiniz: “Bu bir dalğadır, keçəcək”.</p>
      <div className="rounded-3xl bg-gradient-to-b from-sky-100 to-cyan-50 p-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
          <path d={`${d} L${W},${H} L0,${H} Z`} fill="#38bdf8" opacity={0.25} />
          <path d={d} fill="none" stroke="#0284c7" strokeWidth={3} />
          <circle cx={p * W} cy={H - 12 - waveAt(p) * (H - 30)} r={9} fill="#0f766e" stroke="#fff" strokeWidth={3} />
        </svg>
        <div className="mt-2 flex items-center justify-between text-sm">
          <span className="font-mono text-slate-700">{fmtClock(t)} / {fmtClock(TOTAL)}</span>
          <label className="flex items-center gap-1.5 text-xs text-slate-500">
            <input type="checkbox" checked={fast} onChange={(e) => setFast(e.target.checked)} className="accent-teal-600" /> sürətli nümayiş
          </label>
        </div>
        <p className="mt-2 font-medium text-sky-900">{msg}</p>
      </div>
      <div className="flex gap-2">
        <Btn onClick={() => setRunning((r) => !r)}>{running ? "⏸ Pauza" : t === 0 ? "▶ Dalğanı başlat" : "▶ Davam"}</Btn>
        <Btn variant="ghost" onClick={() => { setRunning(false); setT(0); setLogs([]); }}>↺ Sıfırla</Btn>
      </div>
      <div className="rounded-2xl border border-slate-200 p-4">
        <p className="mb-2 text-sm font-semibold text-slate-800">İstəyin hazırkı intensivliyi</p>
        <ScaleSlider value={val} onChange={setVal} lowLabel="yoxdur" highLabel="dözülməz" />
        <div className="mt-3">
          <Btn variant="soft" onClick={() => setLogs((l) => [...l, { t, v: val }])}>Qeyd et</Btn>
        </div>
        {logs.length > 1 && (
          <div className="mt-4">
            <LineChart
              series={[{ name: "İstək (0–10)", color: "#0284c7", points: logs.map((l) => l.v) }]}
              labels={logs.map((l) => fmtClock(l.t))}
              yMax={10}
              ySuffix=""
              height={180}
            />
          </div>
        )}
      </div>
    </div>
  );
}
