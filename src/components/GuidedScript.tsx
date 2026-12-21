"use client";

import { useEffect, useRef, useState } from "react";
import { chime } from "@/lib/audio";
import { fmtClock } from "@/lib/client-api";
import { speak, speechSupported, stopSpeaking } from "@/lib/speech";
import { Btn } from "./inputs";

export default function GuidedScript({
  steps,
  tags,
  secondsPerStep = 40,
  intro,
  onDone,
  autoAdvance = true,
}: {
  steps: string[];
  tags?: (string | undefined)[];
  secondsPerStep?: number;
  intro?: string;
  onDone?: () => void;
  autoAdvance?: boolean;
}) {
  const [i, setI] = useState(0);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(secondsPerStep);
  const [voice, setVoice] = useState(false);
  const [done, setDone] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    setLeft(secondsPerStep);
  }, [secondsPerStep]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const go = (next: number) => {
    if (next >= steps.length) {
      setRunning(false);
      setDone(true);
      stopSpeaking();
      doneRef.current?.();
      return;
    }
    setI(Math.max(0, next));
    setLeft(secondsPerStep);
    if (voice) speak(steps[next]);
  };

  useEffect(() => {
    if (running && left <= 0) {
      chime();
      if (autoAdvance) go(i + 1);
      else setRunning(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, running]);

  useEffect(() => () => stopSpeaking(), []);

  const start = () => {
    setDone(false);
    setRunning(true);
    if (voice) speak(steps[i]);
  };

  return (
    <div className="space-y-4">
      {intro && <p className="rounded-2xl bg-indigo-50 p-4 text-sm text-indigo-900">{intro}</p>}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-teal-950 p-6 text-white shadow-lg sm:p-8">
        <div className="mb-3 flex items-center justify-between text-xs text-white/60">
          <span>
            Addım {Math.min(i + 1, steps.length)} / {steps.length}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5">{tags?.[i] ?? "Bələdçi"}</span>
          <span className="tabular-nums">{running ? fmtClock(left) : "⏸"}</span>
        </div>
        <p className="min-h-[7rem] text-lg leading-relaxed sm:text-xl">{done ? "✨ Tapşırıq tamamlandı. Yavaşca gözlərinizi açın, bədəninizi hiss edin və aşağıda qeydlərinizi yazın." : steps[i]}</p>
        <div className="mt-4 flex gap-1.5">
          {steps.map((_, k) => (
            <div key={k} className={`h-1.5 flex-1 rounded-full ${k < i || done ? "bg-teal-300" : k === i ? "bg-teal-300/60" : "bg-white/15"}`} />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {!running ? <Btn onClick={start}>{done ? "↺ Yenidən" : i === 0 && left === secondsPerStep ? "▶ Başla" : "▶ Davam"}</Btn> : <Btn onClick={() => setRunning(false)}>⏸ Pauza</Btn>}
        <Btn variant="ghost" onClick={() => go(i - 1)} disabled={i === 0 || done}>← Əvvəlki</Btn>
        <Btn variant="ghost" onClick={() => go(i + 1)} disabled={done}>Növbəti →</Btn>
        {speechSupported() && (
          <label className="ml-1 flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={voice}
              onChange={(e) => {
                setVoice(e.target.checked);
                if (e.target.checked) speak(steps[i]);
                else stopSpeaking();
              }}
              className="accent-teal-600"
            />
            🔊 Səslə oxu
          </label>
        )}
      </div>
    </div>
  );
}
