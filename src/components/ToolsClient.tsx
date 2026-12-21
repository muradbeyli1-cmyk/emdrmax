"use client";

import { useState, type ReactNode } from "react";
import { PLANS } from "@/lib/program";
import { SCRIPTS, TOOLS } from "@/lib/scripts";
import BlsPlayer from "./BlsPlayer";
import BreathingGuide from "./BreathingGuide";
import GuidedScript from "./GuidedScript";
import Grounding from "./Grounding";
import SoundPanel from "./SoundPanel";
import UrgeWave from "./UrgeWave";
import { Btn, Card } from "./inputs";

const scriptById = (id: string) => SCRIPTS.find((s) => s.id === id)!;

function renderTool(id: string): ReactNode {
  switch (id) {
    case "bls":
      return (
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            Gözlərinizlə nöqtəni izləyin (başınızı tərpətmədən) və səsi sol–sağ qulaqda dinləyin. Bu alət travmatik xatirə ilə dərin emal üçün deyil, sakitləşmə və stabilizasiya üçündür. Dərin emalı seanslarda aparın.
          </p>
          <BlsPlayer defaultSetSec={0} defaultSpeed={0.7} />
        </div>
      );
    case "breath":
      return <BreathingGuide />;
    case "ground":
      return <Grounding />;
    case "butterfly":
      return (
        <div className="space-y-4">
          <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700">
            <li>Qollarınızı sinənizin üstündə çarpaz edin: sağ əl sol çiyində, sol əl sağ çiyində (kəpənək qanadı kimi).</li>
            <li>Barmaqlarınızı köynək sümüyünə yaxın qoyun, əllərinizi növbə ilə yüngülcə vurun (sol, sağ, sol, sağ).</li>
            <li>Tempi ekrandakı ritmə uyğunlaşdırın, yavaş nəfəs alın.</li>
            <li>Sakitləşdirici və ya xoş bir obrazı düşünün. 30–60 saniyə davam edin.</li>
          </ol>
          <BlsPlayer defaultPattern="butterfly" defaultSetSec={0} defaultSpeed={0.6} />
        </div>
      );
    case "safe": {
      const s = PLANS[0].subconscious;
      return <GuidedScript steps={s.steps} intro={s.intro} secondsPerStep={45} />;
    }
    case "light": {
      const s = PLANS[6].subconscious;
      return <GuidedScript steps={s.steps} intro={s.intro} secondsPerStep={45} />;
    }
    case "innerchild": {
      const s = PLANS[11].subconscious;
      return <GuidedScript steps={s.steps} intro={s.intro} secondsPerStep={50} />;
    }
    case "container": {
      const s = scriptById("container");
      return <GuidedScript steps={s.steps} intro={s.intro} secondsPerStep={40} />;
    }
    case "pmr": {
      const s = scriptById("pmr");
      return <GuidedScript steps={s.steps} intro={s.intro} secondsPerStep={25} />;
    }
    case "tapping": {
      const s = scriptById("tapping");
      return <GuidedScript steps={s.steps} intro={s.intro} secondsPerStep={20} />;
    }
    case "urge":
      return <UrgeWave />;
    case "sound":
      return <SoundPanel />;
    default:
      return null;
  }
}

export default function ToolsClient({ initial }: { initial?: string }) {
  const [sel, setSel] = useState<string | null>(TOOLS.some((t) => t.id === initial) ? (initial as string) : null);
  const tool = TOOLS.find((t) => t.id === sel);

  if (tool) {
    return (
      <div className="space-y-4">
        <Btn variant="ghost" onClick={() => setSel(null)}>← Bütün alətlər</Btn>
        <Card>
          <div className="mb-4 flex items-center gap-3">
            <span className="text-4xl">{tool.icon}</span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{tool.title}</h2>
              <p className="text-sm text-slate-500">{tool.desc}</p>
            </div>
          </div>
          {renderTool(tool.id)}
        </Card>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {TOOLS.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setSel(t.id)}
          className="group rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <span className="text-4xl">{t.icon}</span>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">{t.tag}</span>
          </div>
          <h3 className="mt-3 font-bold text-slate-900 group-hover:text-teal-700">{t.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{t.desc}</p>
        </button>
      ))}
    </div>
  );
}
