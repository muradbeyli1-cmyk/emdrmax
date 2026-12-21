"use client";

import { SOUND_LABELS } from "@/lib/audio";
import type { SoundId } from "@/lib/program";
import { useSound } from "./useSound";

const ORDER: SoundId[] = ["alpha", "theta", "delta", "ocean", "rain"];

export default function SoundPanel() {
  const s = useSound(0.45);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
        🎧 <b>Binaural vurğular yalnız qulaqcıqla işləyir:</b> sol və sağ qulağa bir qədər fərqli tezlik verilir, beyin isə fərqi (məs. 10 Hz) “eşidir”. Səs səviyyəsini aşağı saxlayın. Epilepsiya və ya ağır ürək xəstəliyi olanlar həkimlə məsləhətləşsin.
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {ORDER.map((id) => {
          const on = s.current === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => (on ? s.stop() : s.play(id))}
              className={`rounded-2xl border p-4 text-left transition ${on ? "border-teal-600 bg-teal-50 shadow" : "border-slate-200 bg-white hover:border-teal-300"}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">{SOUND_LABELS[id].name}</span>
                <span className="text-xl">{on ? "⏸" : "▶"}</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{SOUND_LABELS[id].desc}</p>
            </button>
          );
        })}
      </div>
      <div>
        <p className="mb-1 text-xs font-semibold text-slate-600">Səs səviyyəsi: {Math.round(s.volume * 100)}%</p>
        <input type="range" min={0.05} max={1} step={0.05} value={s.volume} onChange={(e) => s.setVolume(Number(e.target.value))} className="w-full accent-teal-600" />
      </div>
    </div>
  );
}
