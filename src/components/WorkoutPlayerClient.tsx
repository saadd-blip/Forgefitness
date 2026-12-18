"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  RefreshCw,
  SkipForward,
  Info,
  TrendingUp,
} from "lucide-react";

interface PlannedEx {
  exerciseId: string;
  slug: string;
  name: string;
  muscleGroup: string;
  primaryMuscle: string;
  equipment: string;
  sets: number;
  reps: string;
  restSeconds: number;
  notes: string;
  alternatives: string[];
  substitutedFrom?: string;
}

interface SetRow {
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  targetReps: string;
  actualReps: number;
  targetWeightKg: number;
  actualWeightKg: number;
  rpe: number;
  completed: boolean;
  skipped: boolean;
  skipReason: string;
  substitutedFrom?: string;
}

interface PrevPerf {
  exerciseId: string;
  exerciseName: string;
  bestWeightKg: number;
  bestReps: number;
  recommendation: string;
}

interface ExerciseDetail {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  instructionsJson: string;
  commonMistakesJson: string;
  safetyConsiderations: string;
}

export function WorkoutPlayerClient({
  session,
  previousPerformance,
  exerciseDetails,
}: {
  session: {
    id: string;
    title: string;
    weekNumber: number;
    status: string;
    durationMinutes: number | null;
    fatigueRating: number | null;
    notes: string | null;
    exercisesJson: string;
    sets: Array<{
      exerciseId: string;
      exerciseName: string;
      setNumber: number;
      targetReps: string;
      actualReps: number | null;
      targetWeightKg: number | null;
      actualWeightKg: number | null;
      rpe: number | null;
      completed: boolean;
      skipped: boolean;
      skipReason: string | null;
      substitutedFrom: string | null;
    }>;
  };
  previousPerformance: PrevPerf[];
  exerciseDetails: ExerciseDetail[];
}) {
  const router = useRouter();
  const [exercises, setExercises] = useState<PlannedEx[]>(() => {
    try {
      return JSON.parse(session.exercisesJson);
    } catch {
      return [];
    }
  });

  const [sets, setSets] = useState<SetRow[]>(() => {
    if (session.sets.length > 0) {
      return session.sets.map((s) => ({
        exerciseId: s.exerciseId,
        exerciseName: s.exerciseName,
        setNumber: s.setNumber,
        targetReps: s.targetReps,
        actualReps: s.actualReps ?? 10,
        targetWeightKg: s.targetWeightKg ?? 20,
        actualWeightKg: s.actualWeightKg ?? 20,
        rpe: s.rpe ?? 7.5,
        completed: s.completed,
        skipped: s.skipped,
        skipReason: s.skipReason ?? "",
        substitutedFrom: s.substitutedFrom ?? undefined,
      }));
    }
    const rows: SetRow[] = [];
    for (const ex of exercises) {
      const prev = previousPerformance.find((p) => p.exerciseId === ex.exerciseId);
      const defaultW = prev ? prev.bestWeightKg : ex.equipment === "BODYWEIGHT" ? 0 : 20;
      const defaultR = prev ? prev.bestReps : 10;
      for (let i = 1; i <= (ex.sets || 3); i++) {
        rows.push({
          exerciseId: ex.exerciseId,
          exerciseName: ex.name,
          setNumber: i,
          targetReps: ex.reps,
          actualReps: defaultR,
          targetWeightKg: defaultW,
          actualWeightKg: defaultW,
          rpe: 7.5,
          completed: false,
          skipped: false,
          skipReason: "",
        });
      }
    }
    return rows;
  });

  const [durationMin, setDurationMin] = useState(session.durationMinutes ?? 45);
  const [fatigueRating, setFatigueRating] = useState(session.fatigueRating ?? 6);
  const [notes, setNotes] = useState(session.notes ?? "");
  const [expandedExId, setExpandedExId] = useState<string | null>(null);
  const [subModalEx, setSubModalEx] = useState<PlannedEx | null>(null);
  const [skipModalExId, setSkipModalExId] = useState<string | null>(null);
  const [skipReasonText, setSkipReasonText] = useState("Equipment busy");
  const [saving, setSaving] = useState(false);
  const [recommendations, setRecommendations] = useState<
    Array<{
      exerciseName: string;
      action: string;
      suggestedWeightKg: number;
      reason: string;
    }>
  >([]);

  // Rest timer
  const [timerSec, setTimerSec] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  function updateSetRow(
    exerciseId: string,
    setNumber: number,
    patch: Partial<SetRow>
  ) {
    setSets((prev) =>
      prev.map((row) =>
        row.exerciseId === exerciseId && row.setNumber === setNumber
          ? { ...row, ...patch }
          : row
      )
    );
  }

  async function handleSubstitute(oldEx: PlannedEx, newEx: ExerciseDetail) {
    await fetch(`/api/workouts/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SUBSTITUTE_EXERCISE",
        oldExerciseId: oldEx.exerciseId,
        newExerciseId: newEx.id,
      }),
    });

    setExercises((prev) =>
      prev.map((e) =>
        e.exerciseId === oldEx.exerciseId
          ? {
              ...e,
              substitutedFrom: e.name,
              exerciseId: newEx.id,
              name: newEx.name,
              equipment: newEx.equipment,
            }
          : e
      )
    );
    setSets((prev) =>
      prev.map((s) =>
        s.exerciseId === oldEx.exerciseId
          ? {
              ...s,
              substitutedFrom: oldEx.name,
              exerciseId: newEx.id,
              exerciseName: newEx.name,
            }
          : s
      )
    );
    setSubModalEx(null);
  }

  function confirmSkipExercise(exerciseId: string) {
    setSets((prev) =>
      prev.map((s) =>
        s.exerciseId === exerciseId
          ? { ...s, skipped: true, completed: false, skipReason: skipReasonText }
          : s
      )
    );
    setSkipModalExId(null);
  }

  async function saveOrComplete(action: "LOG_PROGRESS" | "COMPLETE_WORKOUT") {
    setSaving(true);
    try {
      const res = await fetch(`/api/workouts/${session.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          durationMinutes: Number(durationMin),
          fatigueRating: Number(fatigueRating),
          notes,
          sets,
        }),
      });
      const data = await res.json();
      if (res.ok && action === "COMPLETE_WORKOUT") {
        setRecommendations(data.recommendations || []);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  const completedSetsCount = sets.filter((s) => s.completed).length;

  return (
    <div className="space-y-6">
      {/* Top Timer & Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E6E9E5] bg-[#171A19] p-5 text-white">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#4CA884] uppercase">
            WEEK {session.weekNumber} · {session.status}
          </p>
          <h2 className="mt-1 text-xl font-extrabold">{session.title}</h2>
          <p className="mt-1 text-xs text-[#A3AAA4]">
            {completedSetsCount} / {sets.length} sets completed
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-[#A3AAA4] uppercase">
              Rest Timer
            </p>
            <p className="text-xl font-extrabold tabular-nums">
              {Math.floor(timerSec / 60)}:
              {String(timerSec % 60).padStart(2, "0")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTimerRunning(!timerRunning)}
            aria-label={timerRunning ? "Pause timer" : "Start timer"}
            className="rounded bg-[#286B52] p-2 text-white hover:bg-[#194735]"
          >
            {timerRunning ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setTimerSec(90);
            }}
            aria-label="Reset timer"
            className="rounded border border-white/20 p-2 text-white hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Exercises List */}
      <div className="space-y-4">
        {exercises.map((ex) => {
          const exSets = sets.filter((s) => s.exerciseId === ex.exerciseId);
          const prev = previousPerformance.find(
            (p) => p.exerciseId === ex.exerciseId
          );
          const detail = exerciseDetails.find((d) => d.id === ex.exerciseId);
          const isSkipped = exSets.length > 0 && exSets.every((s) => s.skipped);

          return (
            <div
              key={ex.exerciseId}
              className={`rounded-lg border p-5 ${
                isSkipped
                  ? "border-[#E6E9E5] bg-[#F4F5F2]/60 opacity-75"
                  : "border-[#E6E9E5] bg-white"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-[#286B52] uppercase">
                    {ex.muscleGroup} · {ex.equipment.replace(/_/g, " ")}
                  </span>
                  <h3 className="mt-0.5 text-lg font-bold text-[#171A19]">
                    {ex.name}
                    {ex.substitutedFrom && (
                      <span className="ml-2 text-xs font-normal text-[#747B76]">
                        (Swapped from {ex.substitutedFrom})
                      </span>
                    )}
                  </h3>
                  {prev && (
                    <p className="mt-1 text-xs font-medium text-[#286B52]">
                      Previous best: {prev.bestWeightKg} kg × {prev.bestReps} reps
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedExId(
                        expandedExId === ex.exerciseId ? null : ex.exerciseId
                      )
                    }
                    className="inline-flex items-center gap-1 rounded border border-[#E6E9E5] px-2.5 py-1 text-xs font-semibold hover:bg-[#F4F5F2]"
                  >
                    <Info className="h-3.5 w-3.5" />
                    Form &amp; Safety
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubModalEx(ex)}
                    className="inline-flex items-center gap-1 rounded border border-[#E6E9E5] px-2.5 py-1 text-xs font-semibold hover:bg-[#F4F5F2]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Substitute
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkipModalExId(ex.exerciseId)}
                    className="inline-flex items-center gap-1 rounded border border-[#E6E9E5] px-2.5 py-1 text-xs font-semibold text-[#747B76] hover:bg-[#F4F5F2]"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                    Skip
                  </button>
                </div>
              </div>

              {expandedExId === ex.exerciseId && detail && (
                <div className="mt-3 rounded-md border border-[#E6E9E5] bg-[#F4F5F2] p-3.5 text-xs space-y-1.5">
                  <p>
                    <strong>Instructions:</strong>{" "}
                    {(() => {
                      try {
                        return JSON.parse(detail.instructionsJson).join(" ");
                      } catch {
                        return ex.notes;
                      }
                    })()}
                  </p>
                  <p>
                    <strong>Safety:</strong> {detail.safetyConsiderations}
                  </p>
                </div>
              )}

              {/* Set Logging Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E6E9E5] text-[#747B76] uppercase">
                    <tr>
                      <th className="py-2 pr-3">Set</th>
                      <th className="py-2 pr-3">Target</th>
                      <th className="py-2 pr-3">Weight (kg)</th>
                      <th className="py-2 pr-3">Reps</th>
                      <th className="py-2 pr-3">RPE (1–10)</th>
                      <th className="py-2">Done</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E9E5]">
                    {exSets.map((s) => (
                      <tr key={`${s.exerciseId}-${s.setNumber}`}>
                        <td className="py-2 pr-3 font-bold">{s.setNumber}</td>
                        <td className="py-2 pr-3 text-[#747B76]">{s.targetReps}</td>
                        <td className="py-2 pr-3">
                          <input
                            type="number"
                            step="1.25"
                            min={0}
                            value={s.actualWeightKg}
                            onChange={(e) =>
                              updateSetRow(s.exerciseId, s.setNumber, {
                                actualWeightKg: Number(e.target.value),
                              })
                            }
                            className="w-20 rounded border border-[#E6E9E5] px-2 py-1"
                          />
                        </td>
                        <td className="py-2 pr-3">
                          <input
                            type="number"
                            min={0}
                            value={s.actualReps}
                            onChange={(e) =>
                              updateSetRow(s.exerciseId, s.setNumber, {
                                actualReps: Number(e.target.value),
                              })
                            }
                            className="w-16 rounded border border-[#E6E9E5] px-2 py-1"
                          />
                        </td>
                        <td className="py-2 pr-3">
                          <input
                            type="number"
                            step="0.5"
                            min={5}
                            max={10}
                            value={s.rpe}
                            onChange={(e) =>
                              updateSetRow(s.exerciseId, s.setNumber, {
                                rpe: Number(e.target.value),
                              })
                            }
                            className="w-16 rounded border border-[#E6E9E5] px-2 py-1"
                          />
                        </td>
                        <td className="py-2">
                          <button
                            type="button"
                            onClick={() => {
                              updateSetRow(s.exerciseId, s.setNumber, {
                                completed: !s.completed,
                                skipped: false,
                              });
                              if (!s.completed) {
                                setTimerSec(ex.restSeconds || 90);
                                setTimerRunning(true);
                              }
                            }}
                            className={`rounded px-2.5 py-1 font-semibold ${
                              s.completed
                                ? "bg-[#286B52] text-white"
                                : "border border-[#E6E9E5] bg-[#F4F5F2] text-[#171A19]"
                            }`}
                          >
                            {s.completed ? "Logged" : "Mark"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* Session Completion Card */}
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-4">
        <h3 className="text-base font-bold">Session Wrap-Up &amp; Fatigue Check</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold">
              Duration (minutes)
            </label>
            <input
              type="number"
              min={5}
              max={240}
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">
              Session Fatigue (1 easy – 10 exhausted)
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={fatigueRating}
              onChange={(e) => setFatigueRating(Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Session Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Form felt sharp..."
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => saveOrComplete("LOG_PROGRESS")}
            className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-4 py-2.5 text-sm font-semibold text-[#171A19] hover:bg-[#E6E9E5]"
          >
            Save Draft Progress
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveOrComplete("COMPLETE_WORKOUT")}
            className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#194735]"
          >
            <CheckCircle2 className="h-4 w-4" />
            {saving ? "Saving..." : "Complete & Evaluate Progression"}
          </button>
        </div>

        {recommendations.length > 0 && (
          <div className="mt-4 rounded-lg border border-[#286B52]/30 bg-[#F4F5F2] p-4 space-y-2">
            <h4 className="flex items-center gap-2 text-sm font-bold text-[#286B52]">
              <TrendingUp className="h-4 w-4" />
              Next-Session Progressive Overload Recommendations
            </h4>
            {recommendations.map((rec, i) => (
              <div key={i} className="text-xs text-[#171A19]">
                <strong>{rec.exerciseName}</strong> ({rec.action.replace(/_/g, " ")}{" "}
                → {rec.suggestedWeightKg} kg): {rec.reason}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Substitute Exercise Modal */}
      {subModalEx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">
              Substitute {subModalEx.name}
            </h3>
            <p className="mt-1 text-xs text-[#747B76]">
              Select a joint-friendly or available-equipment alternative targeting{" "}
              {subModalEx.muscleGroup}:
            </p>
            <div className="mt-4 space-y-2">
              {exerciseDetails
                .filter(
                  (d) =>
                    d.id !== subModalEx.exerciseId &&
                    d.muscleGroup === subModalEx.muscleGroup
                )
                .map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => handleSubstitute(subModalEx, alt)}
                    className="flex w-full items-center justify-between rounded-md border border-[#E6E9E5] p-3 text-left text-sm hover:border-[#286B52]"
                  >
                    <span className="font-semibold">{alt.name}</span>
                    <span className="text-xs text-[#747B76]">
                      {alt.equipment}
                    </span>
                  </button>
                ))}
            </div>
            <button
              type="button"
              onClick={() => setSubModalEx(null)}
              className="mt-4 w-full rounded-md border border-[#E6E9E5] py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Skip Reason Modal */}
      {skipModalExId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 space-y-4">
            <h3 className="text-base font-bold">Skip Exercise</h3>
            <select
              value={skipReasonText}
              onChange={(e) => setSkipReasonText(e.target.value)}
              className="w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            >
              <option value="Equipment busy">Equipment unavailable / busy</option>
              <option value="Joint discomfort">Joint discomfort or soreness</option>
              <option value="Time constraint">Time constraint</option>
              <option value="Fatigue">High fatigue</option>
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSkipModalExId(null)}
                className="flex-1 rounded-md border border-[#E6E9E5] py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => confirmSkipExercise(skipModalExId)}
                className="flex-1 rounded-md bg-[#171A19] py-2 text-xs font-semibold text-white"
              >
                Confirm Skip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
