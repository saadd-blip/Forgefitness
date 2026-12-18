import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeProgressiveOverload } from "@/lib/workout-engine";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const session = await prisma.workoutSession.findFirst({
    where: { id, userId: user.id },
    include: { sets: { orderBy: { setNumber: "asc" } }, program: { include: { phases: true } } },
  });

  if (!session) {
    return NextResponse.json({ error: "Workout session not found" }, { status: 404 });
  }

  const recentPerf = await prisma.exercisePerformance.findMany({
    where: { userId: user.id },
    orderBy: { recordedAt: "desc" },
    take: 50,
  });

  const allExercises = await prisma.exercise.findMany({
    where: { isPublished: true },
    select: {
      id: true,
      slug: true,
      name: true,
      muscleGroup: true,
      primaryMuscle: true,
      equipment: true,
      instructionsJson: true,
      commonMistakesJson: true,
      safetyConsiderations: true,
      alternativesJson: true,
    },
  });

  return NextResponse.json({
    session,
    previousPerformance: recentPerf,
    exerciseDetails: allExercises,
  });
}

const patchWorkoutSchema = z.object({
  action: z.enum(["LOG_PROGRESS", "SUBSTITUTE_EXERCISE", "COMPLETE_WORKOUT", "SKIP_WORKOUT"]),
  durationMinutes: z.number().int().min(1).max(300).optional(),
  fatigueRating: z.number().int().min(1).max(10).optional(),
  notes: z.string().max(600).optional(),
  // For SUBSTITUTION
  oldExerciseId: z.string().optional(),
  newExerciseId: z.string().optional(),
  // Sets payload
  sets: z
    .array(
      z.object({
        exerciseId: z.string(),
        exerciseName: z.string(),
        setNumber: z.number().int().min(1).max(20),
        targetReps: z.string(),
        actualReps: z.number().int().min(0).max(200).nullable().optional(),
        targetWeightKg: z.number().min(0).max(500).nullable().optional(),
        actualWeightKg: z.number().min(0).max(500).nullable().optional(),
        rpe: z.number().min(1).max(10).nullable().optional(),
        completed: z.boolean().default(false),
        skipped: z.boolean().default(false),
        skipReason: z.string().max(200).nullable().optional(),
        substitutedFrom: z.string().nullable().optional(),
      })
    )
    .optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const session = await prisma.workoutSession.findFirst({
    where: { id, userId: user.id },
    include: { program: { include: { phases: true } } },
  });
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchWorkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid workout payload" }, { status: 400 });
  }

  const d = parsed.data;

  if (d.action === "SUBSTITUTE_EXERCISE" && d.oldExerciseId && d.newExerciseId) {
    const newEx = await prisma.exercise.findUnique({
      where: { id: d.newExerciseId },
    });
    if (!newEx) {
      return NextResponse.json({ error: "Substitute exercise not found" }, { status: 404 });
    }
    let exercises: Array<Record<string, unknown>> = [];
    try {
      exercises = JSON.parse(session.exercisesJson);
    } catch {}
    exercises = exercises.map((ex) =>
      ex.exerciseId === d.oldExerciseId
        ? {
            ...ex,
            substitutedFrom: ex.name,
            exerciseId: newEx.id,
            slug: newEx.slug,
            name: newEx.name,
            equipment: newEx.equipment,
            notes: newEx.techniqueNotes,
          }
        : ex
    );

    const updated = await prisma.workoutSession.update({
      where: { id: session.id },
      data: { exercisesJson: JSON.stringify(exercises) },
    });
    return NextResponse.json({ session: updated });
  }

  if (d.sets) {
    await prisma.workoutSet.deleteMany({ where: { sessionId: session.id } });
    if (d.sets.length > 0) {
      await prisma.workoutSet.createMany({
        data: d.sets.map((s) => ({
          sessionId: session.id,
          userId: user.id,
          exerciseId: s.exerciseId,
          exerciseName: s.exerciseName,
          setNumber: s.setNumber,
          targetReps: s.targetReps,
          actualReps: s.actualReps ?? null,
          targetWeightKg: s.targetWeightKg ?? null,
          actualWeightKg: s.actualWeightKg ?? null,
          rpe: s.rpe ?? null,
          completed: s.completed,
          skipped: s.skipped,
          skipReason: s.skipReason ? sanitizeText(s.skipReason, 200) : null,
          substitutedFrom: s.substitutedFrom ?? null,
        })),
      });
    }
  }

  const totalVolumeKg = (d.sets ?? []).reduce((sum, s) => {
    if (!s.completed || s.skipped) return sum;
    return sum + (s.actualWeightKg ?? 0) * (s.actualReps ?? 0);
  }, 0);

  if (d.action === "SKIP_WORKOUT") {
    const updated = await prisma.workoutSession.update({
      where: { id: session.id },
      data: {
        status: "SKIPPED",
        notes: d.notes ? sanitizeText(d.notes, 600) : "Skipped by user",
      },
    });
    return NextResponse.json({ session: updated });
  }

  if (d.action === "COMPLETE_WORKOUT") {
    const isDeloadWeek = Boolean(
      session.program?.phases.some((p) => p.deloadWeek === session.weekNumber)
    );
    const hasInjuryFlag = Boolean(user.profile?.safetyReferralRequired);

    // Record ExercisePerformance + compute progressive overload recommendation
    const byExercise = new Map<string, typeof d.sets>();
    for (const s of d.sets ?? []) {
      if (!s.completed || s.skipped) continue;
      const list = byExercise.get(s.exerciseId) ?? [];
      list.push(s);
      byExercise.set(s.exerciseId, list);
    }

    const recommendations: Array<{
      exerciseName: string;
      action: string;
      suggestedWeightKg: number;
      reason: string;
    }> = [];

    for (const [exerciseId, exSets] of byExercise.entries()) {
      if (!exSets || exSets.length === 0) continue;
      const bestSet = exSets.reduce((best, cur) =>
        (cur.actualWeightKg ?? 0) >= (best.actualWeightKg ?? 0) ? cur : best
      );
      const bestWeight = bestSet.actualWeightKg ?? 0;
      const bestReps = bestSet.actualReps ?? 0;
      const vol = exSets.reduce(
        (acc, s) => acc + (s.actualWeightKg ?? 0) * (s.actualReps ?? 0),
        0
      );
      const rpes = exSets.map((s) => s.rpe).filter((r): r is number => r != null);
      const avgRpe = rpes.length
        ? rpes.reduce((a, b) => a + b, 0) / rpes.length
        : null;

      const prog = computeProgressiveOverload({
        exerciseName: bestSet.exerciseName,
        lastWeightKg: bestWeight,
        lastReps: bestReps,
        targetRepRange: bestSet.targetReps,
        avgRpe,
        fatigueRating: d.fatigueRating ?? null,
        isDeloadWeek,
        hasInjuryFlag,
      });

      recommendations.push({
        exerciseName: bestSet.exerciseName,
        action: prog.action,
        suggestedWeightKg: prog.suggestedWeightKg,
        reason: prog.reason,
      });

      await prisma.exercisePerformance.create({
        data: {
          userId: user.id,
          exerciseId,
          exerciseName: bestSet.exerciseName,
          sessionId: session.id,
          bestWeightKg: bestWeight,
          bestReps,
          estimated1Rm: Math.round(bestWeight * (1 + bestReps / 30) * 10) / 10,
          totalVolumeKg: Math.round(vol),
          avgRpe,
          recommendation: prog.reason,
        },
      });
    }

    const updated = await prisma.workoutSession.update({
      where: { id: session.id },
      data: {
        status: "COMPLETED",
        durationMinutes: d.durationMinutes ?? 45,
        totalVolumeKg: Math.round(totalVolumeKg),
        fatigueRating: d.fatigueRating ?? 6,
        notes: d.notes ? sanitizeText(d.notes, 600) : null,
        completedAt: new Date(),
      },
      include: { sets: true },
    });

    // Update weekly adherence progress record
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const doneLast7 = await prisma.workoutSession.count({
      where: {
        userId: user.id,
        status: "COMPLETED",
        completedAt: { gte: weekAgo },
      },
    });
    const target = user.profile?.daysPerWeek ?? 4;
    await prisma.progressRecord.create({
      data: {
        userId: user.id,
        recordDate: new Date().toISOString().slice(0, 10),
        weeklyWorkoutsDone: doneLast7,
        weeklyWorkoutsTarget: target,
        adherenceScore: Math.min(100, Math.round((doneLast7 / target) * 100)),
        notes: `Completed ${session.title} (${Math.round(totalVolumeKg)} kg volume)`,
      },
    });

    return NextResponse.json({ session: updated, recommendations });
  }

  const updated = await prisma.workoutSession.update({
    where: { id: session.id },
    data: {
      durationMinutes: d.durationMinutes ?? session.durationMinutes,
      totalVolumeKg: Math.round(totalVolumeKg),
      fatigueRating: d.fatigueRating ?? session.fatigueRating,
      notes: d.notes ? sanitizeText(d.notes, 600) : session.notes,
    },
    include: { sets: true },
  });

  return NextResponse.json({ session: updated });
}
