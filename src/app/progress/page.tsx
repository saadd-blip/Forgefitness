import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { ProgressClient } from "@/components/ProgressClient";

export default async function ProgressPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [progressRecords, measurements, sessions, exercisePerf] =
    await Promise.all([
      prisma.progressRecord.findMany({
        where: { userId: user.id },
        orderBy: { recordDate: "asc" },
      }),
      prisma.measurement.findMany({
        where: { userId: user.id },
        orderBy: { recordDate: "asc" },
      }),
      prisma.workoutSession.findMany({
        where: { userId: user.id, status: "COMPLETED" },
        orderBy: { scheduledDate: "asc" },
      }),
      prisma.exercisePerformance.findMany({
        where: { userId: user.id },
        orderBy: { recordedAt: "asc" },
      }),
    ]);

  return (
    <AppShell
      user={user}
      title="Progress & Transformation Analytics"
      subtitle="Charts driven strictly by your logged weigh-ins, measurements, sessions, and lifts"
    >
      <ProgressClient
        progressRecords={progressRecords}
        measurements={measurements}
        sessions={sessions.map((s) => ({
          id: s.id,
          title: s.title,
          scheduledDate: s.scheduledDate.toISOString(),
          totalVolumeKg: s.totalVolumeKg,
          durationMinutes: s.durationMinutes,
        }))}
        exercisePerf={exercisePerf.map((p) => ({
          id: p.id,
          exerciseName: p.exerciseName,
          bestWeightKg: p.bestWeightKg,
          bestReps: p.bestReps,
          estimated1Rm: p.estimated1Rm,
          recordedAt: p.recordedAt.toISOString(),
        }))}
      />
    </AppShell>
  );
}
