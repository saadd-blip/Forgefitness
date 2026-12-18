import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  generateWeeklySchedule,
  GOAL_PROFILES,
  type ExperienceLevelKey,
  type GoalProfileKey,
  type TrainingEnvironmentKey,
} from "@/lib/workout-engine";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const program = await prisma.trainingProgram.findFirst({
    where: { userId: user.id, status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    include: {
      phases: { orderBy: { phaseNumber: "asc" } },
      schedules: { orderBy: { dayIndex: "asc" } },
      milestones: { orderBy: { weekNumber: "asc" } },
    },
  });

  return NextResponse.json({ program, profile: user.profile });
}

const regenerateSchema = z.object({
  durationWeeks: z.number().int().min(4).max(52),
  goalProfile: z
    .enum([
      "MUSCLE_BUILDING",
      "LEAN_ATHLETIC",
      "FAT_LOSS",
      "STRENGTH_PERFORMANCE",
    ])
    .optional(),
  daysPerWeek: z.number().int().min(2).max(6).optional(),
  sportModule: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = regenerateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid program configuration." },
      { status: 400 }
    );
  }

  const profile = user.profile;
  const goalProfile = (parsed.data.goalProfile ??
    profile?.primaryGoal ??
    "MUSCLE_BUILDING") as GoalProfileKey;
  const daysPerWeek = parsed.data.daysPerWeek ?? profile?.daysPerWeek ?? 4;
  const sportModule =
    parsed.data.sportModule !== undefined
      ? parsed.data.sportModule
      : profile?.sportInterest ?? null;

  const latestAssessment = await prisma.fitnessAssessment.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const parseArr = (raw?: string | null): string[] => {
    if (!raw) return [];
    try {
      const val = JSON.parse(raw);
      return Array.isArray(val) ? val : [];
    } catch {
      return [];
    }
  };

  const allExercises = await prisma.exercise.findMany({
    where: { isPublished: true },
  });

  const generated = generateWeeklySchedule(allExercises, {
    goalProfile,
    experienceLevel: (profile?.experienceLevel ??
      "BEGINNER") as ExperienceLevelKey,
    environment: (profile?.trainingEnvironment ??
      "COMMERCIAL_GYM") as TrainingEnvironmentKey,
    availableEquipment: parseArr(latestAssessment?.availableEquipmentJson),
    daysPerWeek,
    workoutDurationMin: profile?.workoutDurationMin ?? 60,
    preferredDays: parseArr(profile?.preferredDaysJson),
    durationWeeks: parsed.data.durationWeeks,
    favouriteExercises: parseArr(latestAssessment?.favouriteExercisesJson),
    dislikedExercises: parseArr(latestAssessment?.dislikedExercisesJson),
    excludedTags: parseArr(latestAssessment?.injuriesJson),
    sportInterest: sportModule,
    safetyReferralRequired: Boolean(profile?.safetyReferralRequired),
  });

  await prisma.trainingProgram.updateMany({
    where: { userId: user.id, status: "ACTIVE" },
    data: { status: "ARCHIVED" },
  });

  if (profile) {
    await prisma.userProfile.update({
      where: { userId: user.id },
      data: {
        primaryGoal: goalProfile,
        daysPerWeek,
        sportInterest: sportModule,
      },
    });
  }

  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + parsed.data.durationWeeks * 7);
  const goalDef = GOAL_PROFILES[goalProfile];

  const program = await prisma.trainingProgram.create({
    data: {
      userId: user.id,
      title: `${parsed.data.durationWeeks}-Week ${goalDef.title} Plan`,
      goalProfile,
      splitType: generated.splitType,
      durationWeeks: parsed.data.durationWeeks,
      currentWeek: 1,
      status: "ACTIVE",
      sportModule,
      milestonesJson: JSON.stringify(generated.milestones),
      recoveryStrategy: generated.recoveryStrategy,
      safetyDisclaimer: generated.safetyDisclaimer,
      startDate,
      endDate,
      phases: { create: generated.phases },
      schedules: {
        create: generated.days.map((d) => ({
          dayOfWeek: d.dayOfWeek,
          dayIndex: d.dayIndex,
          sessionTitle: d.sessionTitle,
          isRestDay: d.isRestDay,
          focusMusclesJson: JSON.stringify(d.focusMuscles),
          estimatedMinutes: d.estimatedMinutes,
          exercisesJson: JSON.stringify(d.exercises),
        })),
      },
      milestones: {
        create: generated.milestones.map((m) => ({
          userId: user.id,
          weekNumber: m.weekNumber,
          title: m.title,
          targetMetric: m.targetMetric,
          status: "UPCOMING",
        })),
      },
    },
    include: {
      phases: { orderBy: { phaseNumber: "asc" } },
      schedules: { orderBy: { dayIndex: "asc" } },
      milestones: { orderBy: { weekNumber: "asc" } },
    },
  });

  return NextResponse.json({ program });
}
