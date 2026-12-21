"use client";

import type { ReactNode } from "react";

const FACES = ["😌", "🙂", "🙂", "😐", "😐", "😕", "😟", "😣", "😖", "😫", "😭"];

export function ScaleSlider({
  value,
  onChange,
  min = 0,
  max = 10,
  lowLabel,
  highLabel,
  faces = true,
  invert = false,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  lowLabel?: string;
  highLabel?: string;
  faces?: boolean;
  invert?: boolean; // true: yüksək = yaxşı (VOC)
}) {
  const ratio = (value - min) / (max - min);
  const bad = invert ? 1 - ratio : ratio;
  const hue = Math.round(150 - bad * 150); // yaşıl → qırmızı
  const face = FACES[Math.round(bad * 10)];
  return (
    <div className="w-full">
      <div className="flex items-center gap-3">
        {faces && <span className="text-3xl select-none">{face}</span>}
        <div
          className="min-w-[3.2rem] rounded-xl px-3 py-1 text-center text-xl font-bold text-white shadow"
          style={{ background: `hsl(${hue} 65% 42%)` }}
        >
          {value}
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-3 flex-1 cursor-pointer accent-teal-600"
          style={{ minHeight: 28 }}
        />
      </div>
      {(lowLabel || highLabel) && (
        <div className="mt-1 flex justify-between text-xs text-slate-500">
          <span>
            {min} · {lowLabel}
          </span>
          <span>
            {highLabel} · {max}
          </span>
        </div>
      )}
    </div>
  );
}

export function Choice({
  options,
  value,
  onChange,
  small,
}: {
  options: { label: string; value: number }[];
  value: number | null;
  onChange: (v: number) => void;
  small?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value + o.label}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-xl border px-3 ${small ? "py-1.5 text-sm" : "py-2 text-sm"} transition ${
            value === o.value
              ? "border-teal-600 bg-teal-600 text-white shadow"
              : "border-slate-200 bg-white text-slate-700 hover:border-teal-400"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Chips({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <button
            key={o}
            type="button"
            onClick={() => onToggle(o)}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
              on ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-400"
            }`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

export function MoodPicker({ value, onChange, emojis }: { value: number; onChange: (v: number) => void; emojis: string[] }) {
  return (
    <div className="flex gap-2">
      {emojis.map((e, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          className={`h-14 w-14 rounded-2xl border text-3xl transition ${
            value === i + 1 ? "scale-110 border-teal-600 bg-teal-50 shadow" : "border-slate-200 bg-white opacity-70 hover:opacity-100"
          }`}
          aria-label={`Əhval ${i + 1}`}
        >
          {e}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-800">{label}</span>
      {hint && <span className="mb-2 block text-xs text-slate-500">{hint}</span>}
      {children}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6 ${className}`}>{children}</div>;
}

export function Btn({
  children,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger" | "soft";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  const styles = {
    primary: "bg-teal-600 text-white hover:bg-teal-700 shadow-sm shadow-teal-600/30",
    ghost: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
    soft: "bg-teal-50 text-teal-800 hover:bg-teal-100",
  }[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}
