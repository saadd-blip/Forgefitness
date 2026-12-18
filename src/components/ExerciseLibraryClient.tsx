"use client";

import { useState, useMemo } from "react";
import { Search, X, AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { ExerciseDiagram } from "./ExerciseDiagram";

export interface ExerciseRecord {
  id: string;
  slug: string;
  name: string;
  muscleGroup: string;
  primaryMuscle: string;
  secondaryMusclesJson: string;
  equipment: string;
  difficulty: string;
  category: string;
  instructionsJson: string;
  defaultSets: number;
  defaultReps: string;
  restSeconds: number;
  techniqueNotes: string;
  commonMistakesJson: string;
  alternativesJson: string;
  safetyConsiderations: string;
}

function parseList(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function ExerciseLibraryClient({
  exercises,
}: {
  exercises: ExerciseRecord[];
}) {
  const [query, setQuery] = useState("");
  const [muscle, setMuscle] = useState("ALL");
  const [equipment, setEquipment] = useState("ALL");
  const [difficulty, setDifficulty] = useState("ALL");
  const [selected, setSelected] = useState<ExerciseRecord | null>(null);

  const muscles = useMemo(
    () => ["ALL", ...Array.from(new Set(exercises.map((e) => e.muscleGroup)))],
    [exercises]
  );
  const equipments = useMemo(
    () => ["ALL", ...Array.from(new Set(exercises.map((e) => e.equipment)))],
    [exercises]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscle !== "ALL" && ex.muscleGroup !== muscle) return false;
      if (equipment !== "ALL" && ex.equipment !== equipment) return false;
      if (difficulty !== "ALL" && ex.difficulty !== difficulty) return false;
      if (
        q &&
        !ex.name.toLowerCase().includes(q) &&
        !ex.primaryMuscle.toLowerCase().includes(q) &&
        !ex.muscleGroup.toLowerCase().includes(q) &&
        !ex.equipment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [exercises, query, muscle, equipment, difficulty]);

  return (
    <div>
      {/* Search & Filters */}
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-[#747B76]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exercise, muscle, or equipment..."
              className="w-full rounded-md border border-[#E6E9E5] bg-[#F4F5F2] py-2 pr-3 pl-9 text-sm text-[#171A19] placeholder:text-[#747B76]"
            />
          </div>

          <select
            value={muscle}
            onChange={(e) => setMuscle(e.target.value)}
            aria-label="Filter by muscle group"
            className="rounded-md border border-[#E6E9E5] bg-white px-3 py-2 text-sm text-[#171A19]"
          >
            {muscles.map((m) => (
              <option key={m} value={m}>
                {m === "ALL" ? "All Muscle Groups" : m}
              </option>
            ))}
          </select>

          <select
            value={equipment}
            onChange={(e) => setEquipment(e.target.value)}
            aria-label="Filter by equipment"
            className="rounded-md border border-[#E6E9E5] bg-white px-3 py-2 text-sm text-[#171A19]"
          >
            {equipments.map((eq) => (
              <option key={eq} value={eq}>
                {eq === "ALL" ? "All Equipment" : eq.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED"].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficulty(diff)}
                className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                  difficulty === diff
                    ? "bg-[#286B52] text-white"
                    : "bg-[#F4F5F2] text-[#747B76] hover:text-[#171A19]"
                }`}
              >
                {diff === "ALL" ? "All Levels" : diff}
              </button>
            ))}
          </div>
          <p className="text-xs font-medium text-[#747B76]">
            Showing {filtered.length} of {exercises.length} exercises
          </p>
        </div>
      </div>

      {/* Exercise Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => setSelected(ex)}
            className="flex flex-col justify-between rounded-lg border border-[#E6E9E5] bg-white p-5 text-left transition-colors hover:border-[#286B52]"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-[#286B52] uppercase">
                    {ex.muscleGroup} · {ex.equipment.replace(/_/g, " ")}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-[#171A19]">
                    {ex.name}
                  </h3>
                </div>
                <ExerciseDiagram muscleGroup={ex.muscleGroup} className="shrink-0 !p-1.5 [&>svg]:h-12 [&>svg]:w-12" />
              </div>
              <p className="mt-2 text-xs text-[#747B76]">
                Primary: {ex.primaryMuscle}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#E6E9E5] pt-3 text-xs">
              <span className="font-semibold text-[#171A19]">
                {ex.defaultSets} sets × {ex.defaultReps}
              </span>
              <span className="rounded bg-[#F4F5F2] px-2 py-0.5 font-medium text-[#747B76]">
                {ex.difficulty}
              </span>
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-8 rounded-lg border border-[#E6E9E5] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#171A19]">
            No exercises matched your filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setMuscle("ALL");
              setEquipment("ALL");
              setDifficulty("ALL");
            }}
            className="mt-3 text-xs font-semibold text-[#286B52] underline"
          >
            Reset all filters
          </button>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E6E9E5] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-wider text-[#286B52] uppercase">
                  {selected.muscleGroup} · {selected.equipment.replace(/_/g, " ")} ·{" "}
                  {selected.difficulty}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-[#171A19]">
                  {selected.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close exercise detail"
                className="rounded-md border border-[#E6E9E5] p-1.5 text-[#747B76] hover:text-[#171A19]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <ExerciseDiagram muscleGroup={selected.muscleGroup} />
              <div className="sm:col-span-2 space-y-2 text-sm">
                <p>
                  <strong className="text-[#171A19]">Primary Target:</strong>{" "}
                  <span className="text-[#747B76]">{selected.primaryMuscle}</span>
                </p>
                <p>
                  <strong className="text-[#171A19]">Secondary Muscles:</strong>{" "}
                  <span className="text-[#747B76]">
                    {parseList(selected.secondaryMusclesJson).join(", ") || "Stabilizers"}
                  </span>
                </p>
                <p>
                  <strong className="text-[#171A19]">Default Prescription:</strong>{" "}
                  <span className="text-[#286B52] font-semibold">
                    {selected.defaultSets} sets × {selected.defaultReps} · Rest{" "}
                    {selected.restSeconds}s
                  </span>
                </p>
                <p className="rounded bg-[#F4F5F2] p-2.5 text-xs text-[#171A19]">
                  <strong>Technique Cue:</strong> {selected.techniqueNotes}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h3 className="text-xs font-bold tracking-wider text-[#171A19] uppercase">
                  Step-by-Step Instructions
                </h3>
                <ol className="mt-2 space-y-1.5 text-sm text-[#171A19] list-decimal pl-5">
                  {parseList(selected.instructionsJson).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[#E6E9E5] p-4">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#171A19] uppercase">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    Common Mistakes
                  </h4>
                  <ul className="mt-2 space-y-1 text-xs text-[#747B76] list-disc pl-4">
                    {parseList(selected.commonMistakesJson).map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#E6E9E5] p-4">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#171A19] uppercase">
                    <RefreshCw className="h-3.5 w-3.5 text-[#286B52]" />
                    Smart Alternatives
                  </h4>
                  <ul className="mt-2 space-y-1 text-xs text-[#747B76]">
                    {parseList(selected.alternativesJson).map((alt, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3 w-3 text-[#286B52]" />
                        {alt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-lg border border-[#286B52]/30 bg-[#F4F5F2] p-4 text-xs text-[#171A19]">
                <strong>Safety Considerations:</strong> {selected.safetyConsiderations}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
