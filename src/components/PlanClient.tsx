"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  RefreshCw,
  Calendar,
  Play,
  ShieldAlert,
} from "lucide-react";

interface PhaseItem {
  id: string;
  phaseNumber: number;
  title: string;
  focus: string;
  startWeek: number;
  endWeek: number;
  volumeTarget: string;
  intensityNote: string;
  deloadWeek: number | null;
}

interface ScheduleItem {
  id: string;
  dayOfWeek: string;
  dayIndex: number;
  sessionTitle: string;
  isRestDay: boolean;
  estimatedMinutes: number;
  exercisesJson: string;
}

interface MilestoneItem {
  id: string;
  weekNumber: number;
  title: string;
  targetMetric: string;
  status: string;
}

interface ProgramData {
  id: string;
  title: string;
  goalProfile: string;
  splitType: string;
  durationWeeks: number;
  currentWeek: number;
  sportModule: string | null;
  recoveryStrategy: string;
  safetyDisclaimer: string;
  phases: PhaseItem[];
  schedules: ScheduleItem[];
  milestones: MilestoneItem[];
}

export function PlanClient({ program }: { program: ProgramData | null }) {
  const router = useRouter();
  const [weeks, setWeeks] = useState(program?.durationWeeks ?? 12);
  const [goalProfile, setGoalProfile] = useState(
    program?.goalProfile ?? "MUSCLE_BUILDING"
  );
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [regenerating, setRegenerating] = useState(false);
  const [startingDayId, setStartingDayId] = useState<string | null>(null);

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      const res = await fetch("/api/program", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          durationWeeks: Number(weeks),
          goalProfile,
          daysPerWeek: Number(daysPerWeek),
        }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setRegenerating(false);
    }
  }

  async function handleToggleMilestone(m: MilestoneItem) {
    const nextStatus = m.status === "COMPLETED" ? "UPCOMING" : "COMPLETED";
    await fetch("/api/program/milestones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, status: nextStatus }),
    });
    router.refresh();
  }

  async function handleStartSession(sched: ScheduleItem) {
    setStartingDayId(sched.id);
    try {
      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduleId: sched.id,
          title: sched.sessionTitle,
          exercisesJson: sched.exercisesJson,
        }),
      });
      const data = await res.json();
      if (res.ok && data.session?.id) {
        router.push(`/workout/${data.session.id}`);
      }
    } finally {
      setStartingDayId(null);
    }
  }

  if (!program) {
    return (
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-8 text-center">
        <h2 className="text-lg font-bold">No Active Training Plan</h2>
        <p className="mt-2 text-sm text-[#747B76]">
          Complete your fitness assessment to generate a personalized training
          schedule and phased transformation timeline.
        </p>
        <Link
          href="/onboarding"
          className="mt-5 inline-flex rounded-md bg-[#286B52] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Complete Assessment
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Summary + Timeline Switcher */}
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#286B52] uppercase">
              {program.splitType.replace(/_/g, " ")} · WEEK {program.currentWeek} OF{" "}
              {program.durationWeeks}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#171A19]">
              {program.title}
            </h2>
            {program.sportModule && (
              <p className="mt-1 text-xs font-semibold text-[#747B76]">
                Sport Overlay Active: {program.sportModule}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={goalProfile}
              onChange={(e) => setGoalProfile(e.target.value)}
              aria-label="Goal profile"
              className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-3 py-2 text-xs font-semibold"
            >
              <option value="MUSCLE_BUILDING">Muscle Building</option>
              <option value="LEAN_ATHLETIC">Lean &amp; Athletic</option>
              <option value="FAT_LOSS">Fat Loss &amp; Fitness</option>
              <option value="STRENGTH_PERFORMANCE">Strength &amp; Performance</option>
            </select>
            <select
              value={weeks}
              onChange={(e) => setWeeks(Number(e.target.value))}
              aria-label="Timeline weeks"
              className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-3 py-2 text-xs font-semibold"
            >
              <option value={4}>4 Weeks</option>
              <option value={8}>8 Weeks</option>
              <option value={12}>12 Weeks</option>
              <option value={16}>16 Weeks</option>
              <option value={26}>6 Months (26w)</option>
            </select>
            <select
              value={daysPerWeek}
              onChange={(e) => setDaysPerWeek(Number(e.target.value))}
              aria-label="Days per week"
              className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-3 py-2 text-xs font-semibold"
            >
              {[2, 3, 4, 5, 6].map((d) => (
                <option key={d} value={d}>
                  {d} days/wk
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={regenerating}
              onClick={handleRegenerate}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#286B52] px-4 py-2 text-xs font-semibold text-white hover:bg-[#194735] disabled:opacity-60"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {regenerating ? "Rebuilding..." : "Regenerate Plan"}
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-md border border-[#E6E9E5] bg-[#F4F5F2] p-3 text-xs text-[#747B76] flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#286B52] mt-0.5" />
          <span>{program.safetyDisclaimer}</span>
        </div>
      </div>

      {/* Training Phases */}
      <div className="grid gap-4 md:grid-cols-3">
        {program.phases.map((phase) => (
          <div
            key={phase.id}
            className="rounded-lg border border-[#E6E9E5] bg-white p-5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-[#286B52]">
              <span>
                WEEKS {phase.startWeek}–{phase.endWeek}
              </span>
              {phase.deloadWeek && (
                <span className="rounded bg-[#F4F5F2] px-2 py-0.5 text-[#171A19]">
                  Deload Wk {phase.deloadWeek}
                </span>
              )}
            </div>
            <h3 className="mt-2 text-base font-bold text-[#171A19]">
              {phase.title}
            </h3>
            <p className="mt-1.5 text-xs text-[#747B76]">{phase.focus}</p>
            <p className="mt-3 text-xs font-semibold text-[#171A19]">
              {phase.volumeTarget}
            </p>
            <p className="mt-1 text-[11px] text-[#747B76]">
              {phase.intensityNote}
            </p>
          </div>
        ))}
      </div>

      {/* Weekly Schedule */}
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#171A19]">
            <Calendar className="h-4 w-4 text-[#286B52]" />
            Weekly Training Structure
          </h3>
          <Link
            href="/calendar"
            className="text-xs font-semibold text-[#286B52] hover:underline"
          >
            Open Full Calendar
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {program.schedules.map((sched) => {
            let exCount = 0;
            try {
              exCount = JSON.parse(sched.exercisesJson).length;
            } catch {}
            return (
              <div
                key={sched.id}
                className={`flex flex-col justify-between rounded-lg border p-4 ${
                  sched.isRestDay
                    ? "border-[#E6E9E5] bg-[#F4F5F2]/60"
                    : "border-[#E6E9E5] bg-white"
                }`}
              >
                <div>
                  <span className="text-xs font-extrabold text-[#286B52] uppercase">
                    {sched.dayOfWeek}
                  </span>
                  <h4 className="mt-1 text-sm font-bold text-[#171A19]">
                    {sched.sessionTitle}
                  </h4>
                  <p className="mt-1 text-xs text-[#747B76]">
                    {sched.isRestDay
                      ? "Recovery & Mobility"
                      : `${exCount} exercises · ~${sched.estimatedMinutes}m`}
                  </p>
                </div>

                {!sched.isRestDay && (
                  <button
                    type="button"
                    disabled={startingDayId === sched.id}
                    onClick={() => handleStartSession(sched)}
                    className="mt-4 inline-flex items-center justify-center gap-1 rounded bg-[#286B52] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#194735]"
                  >
                    <Play className="h-3 w-3" />
                    {startingDayId === sched.id ? "Starting..." : "Start"}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 rounded-md border border-[#E6E9E5] bg-[#F4F5F2] p-4 text-xs text-[#171A19]">
          <strong>Recovery Strategy:</strong> {program.recoveryStrategy}
        </div>
      </div>

      {/* Transformation Milestones */}
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
        <h3 className="text-base font-bold text-[#171A19]">
          Target Checkpoints &amp; Milestones
        </h3>
        <p className="mt-1 text-xs text-[#747B76]">
          Click any milestone to mark it complete or upcoming as you progress.
        </p>
        <div className="mt-4 space-y-2.5">
          {program.milestones.map((m) => {
            const done = m.status === "COMPLETED";
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleToggleMilestone(m)}
                className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                  done
                    ? "border-[#286B52]/40 bg-[#F4F5F2]"
                    : "border-[#E6E9E5] bg-white hover:bg-[#F4F5F2]/50"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#286B52]" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#747B76]" />
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#171A19]">
                      Week {m.weekNumber}: {m.title}
                    </span>
                    <span className="text-[11px] font-bold text-[#286B52] uppercase">
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#747B76]">{m.targetMetric}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
