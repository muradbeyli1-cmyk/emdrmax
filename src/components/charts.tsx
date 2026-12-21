import type { ReactNode } from "react";

export function Ring({
  value,
  size = 120,
  stroke = 12,
  color = "#0d9488",
  track = "#e2e8f0",
  label,
  sub,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  label?: ReactNode;
  sub?: ReactNode;
}) {
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * v) / 100}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="text-2xl font-bold text-slate-800 leading-none">{label ?? `${Math.round(v)}%`}</div>
        {sub ? <div className="mt-1 text-[11px] text-slate-500 leading-tight px-2">{sub}</div> : null}
      </div>
    </div>
  );
}

export interface Series {
  name: string;
  color: string;
  points: (number | null)[];
  dashed?: boolean;
}

export function LineChart({
  series,
  labels,
  height = 230,
  baseline,
  threshold,
  yMax = 100,
  ySuffix = "%",
  baselineLabel = "Başlanğıc",
  thresholdLabel = "Hədəf zonası",
}: {
  series: Series[];
  labels: string[];
  height?: number;
  baseline?: number | null;
  threshold?: number | null;
  yMax?: number;
  ySuffix?: string;
  baselineLabel?: string;
  thresholdLabel?: string;
}) {
  const W = 640;
  const H = height;
  const pl = 40;
  const pr = 16;
  const pt = 14;
  const pb = 34;
  const n = Math.max(labels.length, 1);
  const x = (i: number) => (n === 1 ? (pl + W - pr) / 2 : pl + (i * (W - pl - pr)) / (n - 1));
  const y = (v: number) => pt + (1 - Math.min(v, yMax) / yMax) * (H - pt - pb);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(t * yMax));
  const step = n > 12 ? 2 : 1;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={pl - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#94a3b8">
              {t}
              {ySuffix}
            </text>
          </g>
        ))}
        {threshold != null && (
          <g>
            <rect x={pl} y={y(threshold)} width={W - pl - pr} height={y(0) - y(threshold)} fill="#10b981" opacity={0.08} />
            <text x={W - pr - 4} y={y(threshold) - 4} textAnchor="end" fontSize={10} fill="#059669">
              {thresholdLabel}
            </text>
          </g>
        )}
        {baseline != null && (
          <g>
            <line x1={pl} x2={W - pr} y1={y(baseline)} y2={y(baseline)} stroke="#f43f5e" strokeDasharray="6 5" strokeWidth={1.5} />
            <text x={pl + 4} y={y(baseline) - 5} fontSize={10} fill="#e11d48">
              {baselineLabel} {Math.round(baseline)}
              {ySuffix}
            </text>
          </g>
        )}
        {labels.map((l, i) =>
          i % step === 0 ? (
            <text key={i} x={x(i)} y={H - 12} textAnchor="middle" fontSize={11} fill="#64748b">
              {l}
            </text>
          ) : null,
        )}
        {series.map((s) => {
          let d = "";
          let pen = false;
          s.points.forEach((p, i) => {
            if (p == null) {
              pen = false;
              return;
            }
            d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(p).toFixed(1)} `;
            pen = true;
          });
          return (
            <g key={s.name}>
              <path d={d} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dashed ? "5 5" : undefined} />
              {s.points.map((p, i) =>
                p == null ? null : (
                  <circle key={i} cx={x(i)} cy={y(p)} r={4} fill="#fff" stroke={s.color} strokeWidth={2.5}>
                    <title>
                      {s.name} · {labels[i]}: {Math.round(p)}
                      {ySuffix}
                    </title>
                  </circle>
                ),
              )}
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
        {series.map((s) => (
          <span key={s.name} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-4 rounded-full" style={{ background: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PrePostBars({
  items,
  max = 10,
}: {
  items: { label: string; pre: number | null; post: number | null }[];
  max?: number;
}) {
  const W = 640;
  const H = 200;
  const pl = 30;
  const pb = 28;
  const pt = 10;
  const gw = (W - pl - 10) / Math.max(items.length, 1);
  const bw = Math.min(16, gw / 3);
  const h = (v: number) => (Math.min(v, max) / max) * (H - pb - pt);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={pl} x2={W - 6} y1={H - pb - t * (H - pb - pt)} y2={H - pb - t * (H - pb - pt)} stroke="#e2e8f0" />
            <text x={pl - 5} y={H - pb - t * (H - pb - pt) + 4} textAnchor="end" fontSize={10} fill="#94a3b8">
              {Math.round(t * max)}
            </text>
          </g>
        ))}
        {items.map((it, i) => {
          const cx = pl + gw * i + gw / 2;
          return (
            <g key={i}>
              {it.pre != null && <rect x={cx - bw - 1} y={H - pb - h(it.pre)} width={bw} height={h(it.pre)} rx={3} fill="#fb7185" />}
              {it.post != null && <rect x={cx + 1} y={H - pb - h(it.post)} width={bw} height={h(it.post)} rx={3} fill="#14b8a6" />}
              <text x={cx} y={H - 10} textAnchor="middle" fontSize={11} fill="#64748b">
                {it.label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-rose-400" /> Seansdan əvvəl</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-teal-500" /> Seansdan sonra</span>
      </div>
    </div>
  );
}
