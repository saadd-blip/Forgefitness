import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const fullExport = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      profile: true,
      preferences: true,
      assessments: true,
      programs: { include: { phases: true, schedules: true, milestones: true } },
      workoutSessions: { include: { sets: true } },
      exercisePerf: true,
      nutritionPlan: true,
      foodLogs: true,
      waterLogs: true,
      progressRecords: true,
      measurements: true,
      progressPhotos: {
        select: {
          id: true,
          recordDate: true,
          angle: true,
          caption: true,
          isPrivate: true,
          createdAt: true,
        },
      },
    },
  });

  return new NextResponse(JSON.stringify(fullExport, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="forge-fitness-export-${user.id}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
