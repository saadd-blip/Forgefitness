import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [program, sessions] = await Promise.all([
    prisma.trainingProgram.findFirst({
      where: { userId: user.id, status: "ACTIVE" },
      include: { schedules: { orderBy: { dayIndex: "asc" } } },
    }),
    prisma.workoutSession.findMany({
      where: { userId: user.id },
      orderBy: { scheduledDate: "desc" },
      take: 30,
      include: { sets: true },
    }),
  ]);

  return NextResponse.json({ program, sessions });
}

const createSessionSchema = z.object({
  scheduleId: z.string().optional(),
  title: z.string().min(2).max(120),
  exercisesJson: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid workout request" }, { status: 400 });
  }

  const program = await prisma.trainingProgram.findFirst({
    where: { userId: user.id, status: "ACTIVE" },
    include: { schedules: true },
  });

  let exercisesJson = parsed.data.exercisesJson || "[]";
  if (parsed.data.scheduleId && program) {
    const sched = program.schedules.find((s) => s.id === parsed.data.scheduleId);
    if (sched) {
      exercisesJson = sched.exercisesJson;
    }
  }

  const session = await prisma.workoutSession.create({
    data: {
      userId: user.id,
      programId: program?.id ?? null,
      scheduleId: parsed.data.scheduleId ?? null,
      title: parsed.data.title,
      weekNumber: program?.currentWeek ?? 1,
      scheduledDate: new Date(),
      status: "IN_PROGRESS",
      exercisesJson,
      startedAt: new Date(),
    },
  });

  return NextResponse.json({ session });
}
