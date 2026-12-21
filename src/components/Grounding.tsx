"use client";

import { useState } from "react";
import { GROUND_54321 } from "@/lib/scripts";
import { Btn } from "./inputs";

export default function Grounding() {
  const [step, setStep] = useState(0);
  const [taps, setTaps] = useState(0);
  const cur = GROUND_54321[step];
  const finished = step >= GROUND_54321.length;

  const tap = () => {
    if (taps + 1 >= cur.n) {
      setTaps(0);
      setStep((s) => s + 1);
    } else setTaps(taps + 1);
  };

  if (finished) {
    return (
      <div className="rounded-3xl bg-emerald-50 p-8 text-center">
        <div className="text-5xl">🌿</div>
        <h3 className="mt-3 text-xl font-bold text-emerald-900">Siz indiki andasınız</h3>
        <p className="mt-2 text-emerald-800">Ayaqlarınızı yerdə hiss edin, 3 yavaş nəfəs alın. İndi təhlükəsizsiniz.</p>
        <div className="mt-4">
          <Btn
            onClick={() => {
              setStep(0);
              setTaps(0);
            }}
          >
            ↺ Yenidən
          </Btn>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-3xl bg-gradient-to-b from-emerald-50 to-teal-50 p-6 text-center">
      <div className="text-6xl font-black text-teal-700">{cur.n}</div>
      <h3 className="mt-1 text-lg font-bold tracking-wide text-teal-900">{cur.sense}</h3>
      <p className="mx-auto mt-2 max-w-md text-slate-700">{cur.prompt}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {Array.from({ length: cur.n }).map((_, k) => (
          <div
            key={k}
            className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-lg font-bold transition ${
              k < taps ? "border-teal-600 bg-teal-600 text-white" : "border-teal-300 bg-white text-teal-400"
            }`}
          >
            {k < taps ? "✓" : k + 1}
          </div>
        ))}
      </div>
      <div className="mt-5">
        <Btn onClick={tap}>Adlandırdım ✓</Btn>
      </div>
    </div>
  );
}
