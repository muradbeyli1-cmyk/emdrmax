"use client";

import { useEffect, useState } from "react";
import { BREATH_PATTERNS } from "@/lib/scripts";
import { speak, speechSupported, stopSpeaking } from "@/lib/speech";
import { Btn } from "./inputs";

export default function BreathingGuide({ initial = "box", selectable = true }: { initial?: string; selectable?: boolean }) {
  const [pid, setPid] = useState(initial);
  const pattern = BREATH_PATTERNS.find((p) => p.id === pid) ?? BREATH_PATTERNS[0];
  const [running, setRunning] = useState(false);
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(pattern.phases[0].sec);
  const [cycles, setCycles] = useState(0);
  const [voice, setVoice] = useState(false);

  useEffect(() => {
    setRunning(false);
    setIdx(0);
    setLeft(pattern.phases[0].sec);
    setCycles(0);
  }, [pid, pattern]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (running && left <= 0) {
      const next = (idx + 1) % pattern.phases.length;
      if (next === 0) setCycles((c) => c + 1);
      setIdx(next);
      setLeft(pattern.phases[next].sec);
      if (voice) speak(pattern.phases[next].label, 1);
    }
  }, [left, running, idx, pattern, voice]);

  useEffect(() => () => stopSpeaking(), []);

  const ph = pattern.phases[idx];
  const scale = running ? ph.scale : 0.55;

  return (
    <div className="space-y-4">
      {selectable && (
        <div className="flex flex-wrap gap-2">
          {BREATH_PATTERNS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPid(p.id)}
              className={`rounded-xl border px-3 py-1.5 text-sm ${pid === p.id ? "border-teal-600 bg-teal-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-teal-400"}`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}
      <p className="text-sm text-slate-600">{pattern.desc}</p>
      <div className="flex flex-col items-center gap-4 rounded-3xl bg-gradient-to-b from-sky-50 to-teal-50 py-8">
        <div className="relative flex h-56 w-56 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-teal-200" />
          <div
            className="flex h-56 w-56 items-center justify-center rounded-full bg-gradient-to-br from-teal-300 to-sky-400 shadow-xl shadow-teal-300/50"
            style={{ transform: `scale(${scale})`, transition: `transform ${running ? ph.sec : 1}s ease-in-out` }}
          />
          <div className="absolute text-center">
            <div className="text-xl font-bold text-teal-900">{running ? ph.label : "Hazırsınız?"}</div>
            {running && <div className="text-4xl font-bold text-teal-900">{Math.max(left, 0)}</div>}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Btn onClick={() => setRunning((r) => !r)}>{running ? "⏸ Dayandır" : "▶ Başla"}</Btn>
          {speechSupported() && (
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} className="accent-teal-600" /> Səsli bələdçi
            </label>
          )}
          <span className="text-sm text-slate-500">Tamamlanan dövr: {cycles}</span>
        </div>
      </div>
    </div>
  );
}
