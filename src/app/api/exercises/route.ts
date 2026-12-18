import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const muscle = searchParams.get("muscle")?.toUpperCase() ?? "";
  const equipment = searchParams.get("equipment")?.toUpperCase() ?? "";
  const difficulty = searchParams.get("difficulty")?.toUpperCase() ?? "";

  const exercises = await prisma.exercise.findMany({
    where: {
      isPublished: true,
      ...(muscle && muscle !== "ALL" ? { muscleGroup: muscle } : {}),
      ...(equipment && equipment !== "ALL" ? { equipment } : {}),
      ...(difficulty && difficulty !== "ALL" ? { difficulty } : {}),
    },
    orderBy: [{ muscleGroup: "asc" }, { name: "asc" }],
  });

  const filtered = q
    ? exercises.filter(
        (ex) =>
          ex.name.toLowerCase().includes(q) ||
          ex.primaryMuscle.toLowerCase().includes(q) ||
          ex.muscleGroup.toLowerCase().includes(q) ||
          ex.equipment.toLowerCase().includes(q)
      )
    : exercises;

  return NextResponse.json({ exercises: filtered });
}
