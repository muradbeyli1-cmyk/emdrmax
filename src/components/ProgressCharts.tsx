import type { AssessmentData, BlsEntry, ClientFlags, SessionLike, SessionTarget, SessionTask } from "@/lib/types";
import { LineChart } from "./charts";

export type SessionView = SessionLike & {
  blsLog: BlsEntry[] | null;
  durationSec: number;
  mood0: number | null;
  mood1: number | null;
  target: SessionTarget | null;
  task: SessionTask | null;
  notes: string | null;
  completedAt: string | Date;
};

export default function ProgressCharts({
  history,
  baseline,
  flags,
}: {
  history: SessionView[];
  baseline: AssessmentData | null;
  flags: ClientFlags;
}) {
  const labels = ["Giriş", ...history.map((s) => `S${s.number}`)];
  const hasAdd = flags.alcohol || flags.smoking;
  return (
    <div className="space-y-8">
      {flags.trauma && (
        <div>
          <h4 className="mb-2 font-semibold text-slate-800">Travma indeksi (SUD · VOC · bədən gərginliyi)</h4>
          <LineChart
            labels={labels}
            baseline={baseline?.traumaIndex ?? null}
            threshold={15}
            series={[
              { name: "Seansın sonu", color: "#0d9488", points: [baseline?.traumaIndex ?? null, ...history.map((s) => s.traumaPost)] },
              { name: "Seansın əvvəli", color: "#fb7185", dashed: true, points: [null, ...history.map((s) => s.traumaPre)] },
              { name: "Simptom indeksi (seanslararası)", color: "#6366f1", points: [baseline?.pcl?.percent ?? null, ...history.map((s) => s.symptomsPct)] },
            ]}
          />
        </div>
      )}
      {hasAdd && (
        <div>
          <h4 className="mb-2 font-semibold text-slate-800">Asılılıq indeksi (istək + istifadə həcmi)</h4>
          <LineChart
            labels={labels}
            baseline={baseline?.addictionIndex ?? null}
            threshold={20}
            series={[
              { name: "Seansın sonu", color: "#d97706", points: [baseline?.addictionIndex ?? null, ...history.map((s) => s.addictionPost)] },
              { name: "Seansın əvvəli", color: "#fbbf24", dashed: true, points: [null, ...history.map((s) => s.addictionPre)] },
            ]}
          />
        </div>
      )}
    </div>
  );
}
