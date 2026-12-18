"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SimpleBarChart, SimpleLineChart } from "./ProgressCharts";
import { Scale, Ruler, Trophy } from "lucide-react";

export function ProgressClient({
  progressRecords,
  measurements,
  sessions,
  exercisePerf,
}: {
  progressRecords: Array<{
    id: string;
    recordDate: string;
    weightKg: number | null;
    adherenceScore: number | null;
    notes: string | null;
  }>;
  measurements: Array<{
    id: string;
    recordDate: string;
    chestCm: number | null;
    waistCm: number | null;
    hipsCm: number | null;
    armCm: number | null;
    thighCm: number | null;
  }>;
  sessions: Array<{
    id: string;
    title: string;
    scheduledDate: string;
    totalVolumeKg: number;
    durationMinutes: number | null;
  }>;
  exercisePerf: Array<{
    id: string;
    exerciseName: string;
    bestWeightKg: number;
    bestReps: number;
    estimated1Rm: number;
    recordedAt: string;
  }>;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);

  const [weightDate, setWeightDate] = useState(today);
  const [weightKg, setWeightKg] = useState(74.5);
  const [weightNotes, setWeightNotes] = useState("");

  const [measDate, setMeasDate] = useState(today);
  const [chestCm, setChestCm] = useState("");
  const [waistCm, setWaistCm] = useState("");
  const [armCm, setArmCm] = useState("");
  const [thighCm, setThighCm] = useState("");
  const [saving, setSaving] = useState(false);

  async function logWeight(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "WEIGHT",
          recordDate: weightDate,
          weightKg: Number(weightKg),
          notes: weightNotes,
        }),
      });
      setWeightNotes("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function logMeasurements(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "MEASUREMENT",
          recordDate: measDate,
          chestCm: chestCm ? Number(chestCm) : null,
          waistCm: waistCm ? Number(waistCm) : null,
          armCm: armCm ? Number(armCm) : null,
          thighCm: thighCm ? Number(thighCm) : null,
        }),
      });
      setChestCm("");
      setWaistCm("");
      setArmCm("");
      setThighCm("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const weightPoints = progressRecords
    .filter((r) => r.weightKg != null)
    .map((r) => ({ label: r.recordDate, value: Number(r.weightKg) }));

  const adherencePoints = progressRecords
    .filter((r) => r.adherenceScore != null)
    .map((r) => ({ label: r.recordDate, value: Number(r.adherenceScore) }));

  const volumePoints = sessions.map((s) => ({
    label: s.scheduledDate.slice(0, 10),
    value: Math.round(s.totalVolumeKg),
  }));

  const strengthPoints = exercisePerf.map((p) => ({
    label: p.recordedAt.slice(0, 10),
    value: p.estimated1Rm,
  }));

  // Compute Personal Records by exercise name
  const prs = new Map<
    string,
    { exerciseName: string; bestWeightKg: number; bestReps: number; e1rm: number }
  >();
  for (const p of exercisePerf) {
    const existing = prs.get(p.exerciseName);
    if (!existing || p.estimated1Rm > existing.e1rm) {
      prs.set(p.exerciseName, {
        exerciseName: p.exerciseName,
        bestWeightKg: p.bestWeightKg,
        bestReps: p.bestReps,
        e1rm: p.estimated1Rm,
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Real Data Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SimpleLineChart
          title="Body Weight Trend"
          unit="kg"
          points={weightPoints}
          emptyText="Record your first weigh-in below to track weight trends."
        />
        <SimpleBarChart
          title="Workout Training Volume"
          unit="kg"
          points={volumePoints}
          emptyText="Complete a workout session to chart training volume."
        />
        <SimpleLineChart
          title="Estimated Strength Progression (1RM Est.)"
          unit="kg"
          points={strengthPoints}
          emptyText="Log exercise sets in Workout Player to track strength progression."
        />
        <SimpleBarChart
          title="Adherence Score"
          unit="%"
          points={adherencePoints}
          emptyText="Adherence trends appear as you log weekly sessions."
        />
      </div>

      {/* Loggers */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={logWeight}
          className="rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-4"
        >
          <h3 className="flex items-center gap-2 text-base font-bold">
            <Scale className="h-4 w-4 text-[#286B52]" />
            Log Body Weight
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Date</label>
              <input
                type="date"
                value={weightDate}
                onChange={(e) => setWeightDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                min={30}
                max={260}
                required
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <input
            type="text"
            value={weightNotes}
            onChange={(e) => setWeightNotes(e.target.value)}
            placeholder="Morning fasted check-in..."
            className="w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-[#286B52] px-4 py-2 text-sm font-semibold text-white hover:bg-[#194735]"
          >
            Save Weight Entry
          </button>
        </form>

        <form
          onSubmit={logMeasurements}
          className="rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-4"
        >
          <h3 className="flex items-center gap-2 text-base font-bold">
            <Ruler className="h-4 w-4 text-[#286B52]" />
            Record Body Measurements (cm)
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold">Date</label>
              <input
                type="date"
                value={measDate}
                onChange={(e) => setMeasDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Chest (cm)</label>
              <input
                type="number"
                step="0.1"
                value={chestCm}
                onChange={(e) => setChestCm(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Waist (cm)</label>
              <input
                type="number"
                step="0.1"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Arm (cm)</label>
              <input
                type="number"
                step="0.1"
                value={armCm}
                onChange={(e) => setArmCm(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Thigh (cm)</label>
              <input
                type="number"
                step="0.1"
                value={thighCm}
                onChange={(e) => setThighCm(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-2.5 py-1.5 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-[#171A19] px-4 py-2 text-sm font-semibold text-white hover:bg-[#286B52]"
          >
            Save Measurements
          </button>
        </form>
      </div>

      {/* Personal Records & Measurement History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
          <h3 className="flex items-center gap-2 text-base font-bold">
            <Trophy className="h-4 w-4 text-[#286B52]" />
            Personal Records
          </h3>
          {prs.size === 0 ? (
            <p className="mt-3 text-sm text-[#747B76]">
              No strength PRs recorded yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#E6E9E5]">
              {Array.from(prs.values()).map((pr) => (
                <div
                  key={pr.exerciseName}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="font-semibold">{pr.exerciseName}</span>
                  <span className="text-xs font-bold text-[#286B52]">
                    {pr.bestWeightKg} kg × {pr.bestReps} (Est. 1RM: {pr.e1rm} kg)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
          <h3 className="text-base font-bold">Measurement History</h3>
          {measurements.length === 0 ? (
            <p className="mt-3 text-sm text-[#747B76]">
              No body measurements logged yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#E6E9E5] text-xs">
              {measurements
                .slice()
                .reverse()
                .map((m) => (
                  <div key={m.id} className="py-2.5 flex justify-between gap-2">
                    <span className="font-bold">{m.recordDate}</span>
                    <span className="text-[#747B76]">
                      {m.chestCm ? `Chest ${m.chestCm}cm · ` : ""}
                      {m.waistCm ? `Waist ${m.waistCm}cm · ` : ""}
                      {m.armCm ? `Arm ${m.armCm}cm · ` : ""}
                      {m.thighCm ? `Thigh ${m.thighCm}cm` : ""}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
