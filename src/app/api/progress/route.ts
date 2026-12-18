import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    progressRecords,
    measurements,
    sessions,
    exercisePerf,
    milestones,
    foodLogs,
    nutritionPlan,
  ] = await Promise.all([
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
      orderBy: { completedAt: "asc" },
    }),
    prisma.exercisePerformance.findMany({
      where: { userId: user.id },
      orderBy: { recordedAt: "asc" },
    }),
    prisma.transformationMilestone.findMany({
      where: { userId: user.id },
      orderBy: { weekNumber: "asc" },
    }),
    prisma.foodLog.findMany({
      where: { userId: user.id },
      orderBy: { logDate: "asc" },
    }),
    prisma.nutritionPlan.findUnique({ where: { userId: user.id } }),
  ]);

  return NextResponse.json({
    progressRecords,
    measurements,
    sessions,
    exercisePerf,
    milestones,
    foodLogs,
    nutritionPlan,
  });
}

const logProgressSchema = z.object({
  type: z.enum(["WEIGHT", "MEASUREMENT"]),
  recordDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weightKg: z.number().min(30).max(260).optional(),
  notes: z.string().max(300).optional(),
  chestCm: z.number().min(40).max(200).nullable().optional(),
  waistCm: z.number().min(40).max(200).nullable().optional(),
  hipsCm: z.number().min(40).max(200).nullable().optional(),
  armCm: z.number().min(15).max(80).nullable().optional(),
  thighCm: z.number().min(25).max(120).nullable().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = logProgressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid progress data" }, { status: 400 });
  }

  const d = parsed.data;
  if (d.type === "WEIGHT" && d.weightKg !== undefined) {
    const rec = await prisma.progressRecord.create({
      data: {
        userId: user.id,
        recordDate: d.recordDate,
        weightKg: d.weightKg,
        notes: d.notes ? sanitizeText(d.notes, 300) : null,
      },
    });
    await prisma.userProfile.update({
      where: { userId: user.id },
      data: { weightKg: d.weightKg },
    });
    return NextResponse.json({ record: rec });
  }

  const meas = await prisma.measurement.create({
    data: {
      userId: user.id,
      recordDate: d.recordDate,
      chestCm: d.chestCm ?? null,
      waistCm: d.waistCm ?? null,
      hipsCm: d.hipsCm ?? null,
      armCm: d.armCm ?? null,
      thighCm: d.thighCm ?? null,
    },
  });
  return NextResponse.json({ measurement: meas });
}
