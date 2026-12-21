"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { tick, type TickKind } from "@/lib/audio";
import type { Pattern } from "@/lib/program";
import { Btn, ScaleSlider } from "./inputs";

const PATTERNS: { id: Pattern; label: string }[] = [
  { id: "horizontal", label: "Üfüqi" },
  { id: "diagonal", label: "Diaqonal" },
  { id: "infinity", label: "Sonsuzluq ∞" },
  { id: "circle", label: "Dairə" },
  { id: "butterfly", label: "Kəpənək 🦋" },
];
const SOUNDS: { id: TickKind; label: string }[] = [
  { id: "soft", label: "Yumşaq ton" },
  { id: "bell", label: "Zəng" },
  { id: "click", label: "Klik" },
  { id: "drum", label: "Nəbz" },
  { id: "off", label: "Səssiz" },
];
const SET_OPTIONS = [15, 20, 30, 45, 60, 0];

export interface BlsPlayerProps {
  defaultPattern?: Pattern;
  defaultSpeed?: number;
  defaultSetSec?: number; // 0 = fasiləsiz
  checkLabel?: string;
  checkMin?: number;
  checkMax?: number;
  checkInitial?: number;
  checkInvert?: boolean;
  checkLow?: string;
  checkHigh?: string;
  onLog?: (e: { set: number; value: number }) => void;
  kid?: boolean;
  header?: ReactNode;
}

export default function BlsPlayer({
  defaultPattern = "horizontal",
  defaultSpeed = 0.8,
  defaultSetSec = 30,
  checkLabel,
  checkMin = 0,
  checkMax = 10,
  checkInitial = 5,
  checkInvert = false,
  checkLow,
  checkHigh,
  onLog,
  kid,
  header,
}: BlsPlayerProps) {
  const [running, setRunning] = useState(false);
  const [pattern, setPattern] = useState<Pattern>(defaultPattern);
  const [speed, setSpeed] = useState(defaultSpeed);
  const [sound, setSound] = useState<TickKind>("soft");
  const [vol, setVol] = useState(0.5);
  const [vibrate, setVibrate] = useState(false);
  const [setSec, setSetSec] = useState(defaultSetSec);
  const [setNo, setSetNo] = useState(0);
  const [awaiting, setAwaiting] = useState(false);
  const [checkVal, setCheckVal] = useState(checkInitial);
  const [fs, setFs] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const thetaRef = useRef(-Math.PI / 2);
  const elapsedRef = useRef(0);
  const cfg = useRef({ speed, pattern, sound, vol, vibrate, setSec });

  useEffect(() => {
    cfg.current = { speed, pattern, sound, vol, vibrate, setSec };
  }, [speed, pattern, sound, vol, vibrate, setSec]);

  const place = useCallback((theta: number, pat: Pattern) => {
    const x = Math.cos(theta);
    let y = 0;
    if (pat === "diagonal") y = -0.7 * x;
    if (pat === "infinity") y = 0.5 * Math.sin(2 * theta);
    if (pat === "circle") y = 0.7 * Math.sin(theta);
    const dot = dotRef.current;
    if (dot) {
      dot.style.left = `${50 + 42 * x}%`;
      dot.style.top = `${50 + 36 * y}%`;
    }
    const l = leftRef.current;
    const r = rightRef.current;
    if (l && r) {
      const gl = Math.max(0, -x);
      const gr = Math.max(0, x);
      l.style.opacity = String(0.2 + 0.8 * gl);
      l.style.transform = `scale(${1 + 0.18 * gl})`;
      r.style.opacity = String(0.2 + 0.8 * gr);
      r.style.transform = `scale(${1 + 0.18 * gr})`;
    }
  }, []);

  // Animasiya dövrü
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const c = cfg.current;
      const prev = thetaRef.current;
      thetaRef.current += 2 * Math.PI * c.speed * dt;
      const k0 = Math.floor(prev / Math.PI);
      const k1 = Math.floor(thetaRef.current / Math.PI);
      if (k1 > k0) {
        tick(c.sound, k1 % 2 === 0 ? 1 : -1, c.vol);
        if (c.vibrate && typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(35);
      }
      place(thetaRef.current, c.pattern);
      elapsedRef.current += dt;
      if (c.setSec > 0) {
        if (barRef.current) barRef.current.style.width = `${Math.min(100, (elapsedRef.current / c.setSec) * 100)}%`;
        if (elapsedRef.current >= c.setSec) {
          setRunning(false);
          if (checkLabel) setAwaiting(true);
          return;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, place, checkLabel]);

  useEffect(() => {
    if (!running) place(-Math.PI / 2 + (pattern === "butterfly" ? Math.PI / 2 : 0), pattern);
  }, [pattern, running, place]);

  useEffect(() => {
    const onFs = () => setFs(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const startSet = () => {
    thetaRef.current = -Math.PI / 2;
    elapsedRef.current = 0;
    if (barRef.current) barRef.current.style.width = "0%";
    setSetNo((n) => n + 1);
    setAwaiting(false);
    setRunning(true);
  };
  const toggle = () => {
    if (running) setRunning(false);
    else if (setNo === 0 || cfg.current.setSec === 0) {
      if (setNo === 0) startSet();
      else setRunning(true);
    } else if (elapsedRef.current > 0 && elapsedRef.current < cfg.current.setSec) setRunning(true);
    else startSet();
  };
  const submitCheck = () => {
    onLog?.({ set: setNo, value: checkVal });
    startSet();
  };
  const stopAfterCheck = () => {
    onLog?.({ set: setNo, value: checkVal });
    setAwaiting(false);
    elapsedRef.current = 0;
    if (barRef.current) barRef.current.style.width = "0%";
    setSetNo(0);
  };
  const goFs = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  const chip = (on: boolean) =>
    `rounded-lg border px-2.5 py-1 text-xs transition ${on ? "border-teal-600 bg-teal-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-teal-400"}`;

  return (
    <div className="space-y-3">
      {header}
      <div
        ref={stageRef}
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 ${
          fs ? "h-screen rounded-none" : "h-64 sm:h-80"
        }`}
      >
        <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 50% 50%, rgba(45,212,191,.25), transparent 60%)" }} />
        {pattern !== "butterfly" ? (
          <div
            ref={dotRef}
            className="absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-300 shadow-[0_0_50px_14px_rgba(94,234,212,0.55)] flex items-center justify-center text-2xl"
            style={{ left: "50%", top: "50%" }}
          >
            {kid ? "⭐" : ""}
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-between px-[12%]">
            <div ref={leftRef} className="flex h-24 w-24 items-center justify-center rounded-full bg-teal-300/90 text-3xl shadow-[0_0_40px_10px_rgba(94,234,212,0.45)]">🤚</div>
            <div className="text-4xl opacity-80">🦋</div>
            <div ref={rightRef} className="flex h-24 w-24 items-center justify-center rounded-full bg-teal-300/90 text-3xl shadow-[0_0_40px_10px_rgba(94,234,212,0.45)]">✋</div>
          </div>
        )}
        {setSec > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/10">
            <div ref={barRef} className="h-full w-0 bg-teal-300" />
          </div>
        )}
        <div className="absolute left-3 top-3 rounded-full bg-white/10 px-3 py-1 text-xs text-white/80 backdrop-blur">
          {setNo > 0 ? `Set ${setNo}` : "Hazırdır"} · {speed.toFixed(1)} Hz
        </div>
        <button
          type="button"
          onClick={goFs}
          className="absolute right-3 top-3 rounded-full bg-white/10 px-3 py-1 text-xs text-white/80 backdrop-blur hover:bg-white/20"
        >
          {fs ? "Bağla ✕" : "Tam ekran ⛶"}
        </button>
        {fs && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
            <Btn onClick={toggle}>{running ? "⏸ Dayandır" : "▶ Başla"}</Btn>
          </div>
        )}
        {awaiting && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
              <p className="text-sm font-semibold text-teal-700">Set {setNo} bitdi</p>
              <p className="mt-1 text-slate-700">{kid ? "Dərin nəfəs al. İndi nə hiss edirsən?" : "Dərin nəfəs alın. Nə gəldi? Heç nəyi dəyişməyə çalışmayın. İndi vəziyyətinizi qiymətləndirin:"}</p>
              <div className="my-4">
                <p className="mb-2 text-sm font-medium text-slate-800">{checkLabel}</p>
                <ScaleSlider value={checkVal} onChange={setCheckVal} min={checkMin} max={checkMax} invert={checkInvert} lowLabel={checkLow} highLabel={checkHigh} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Btn onClick={submitCheck}>Növbəti set →</Btn>
                <Btn variant="ghost" onClick={stopAfterCheck}>Kifayətdir</Btn>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {!fs && (
          <Btn onClick={toggle} disabled={awaiting}>
            {running ? "⏸ Pauza" : setNo === 0 ? "▶ Stimulyasiyaya başla" : "▶ Davam et"}
          </Btn>
        )}
        <Btn variant="soft" onClick={() => setShowSettings((s) => !s)}>⚙️ Parametrlər</Btn>
        <span className="text-xs text-slate-500">🎧 Qulaqcıq tövsiyə olunur: səs sol və sağ qulağa növbə ilə gəlir.</span>
      </div>

      {showSettings && (
        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-600">Hərəkət növü</p>
            <div className="flex flex-wrap gap-1.5">
              {PATTERNS.map((p) => (
                <button key={p.id} type="button" className={chip(pattern === p.id)} onClick={() => setPattern(p.id)}>{p.label}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-600">Səs növü</p>
            <div className="flex flex-wrap gap-1.5">
              {SOUNDS.map((p) => (
                <button key={p.id} type="button" className={chip(sound === p.id)} onClick={() => { setSound(p.id); tick(p.id, 0, vol); }}>{p.label}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold text-slate-600">Sürət: {speed.toFixed(1)} dövr/san (yavaş ← → sürətli)</p>
            <input type="range" min={0.3} max={1.6} step={0.1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold text-slate-600">Səs səviyyəsi: {Math.round(vol * 100)}%</p>
            <input type="range" min={0.05} max={1} step={0.05} value={vol} onChange={(e) => setVol(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-600">Set müddəti</p>
            <div className="flex flex-wrap gap-1.5">
              {SET_OPTIONS.map((s) => (
                <button key={s} type="button" className={chip(setSec === s)} onClick={() => setSetSec(s)}>{s === 0 ? "Fasiləsiz" : `${s} san`}</button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={vibrate} onChange={(e) => setVibrate(e.target.checked)} className="h-4 w-4 accent-teal-600" />
            Telefon titrəməsi (dəstəkləyən cihazlarda)
          </label>
        </div>
      )}
    </div>
  );
}
