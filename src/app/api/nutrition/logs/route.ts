import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const logSchema = z.object({
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mealSlot: z.enum(["BREAKFAST", "LUNCH", "SNACK", "DINNER"]),
  foodItemId: z.string().optional(),
  customName: z.string().min(1).max(120),
  servings: z.number().min(0.25).max(15).default(1),
  calories: z.number().int().min(0).max(5000),
  proteinG: z.number().min(0).max(400),
  carbsG: z.number().min(0).max(600),
  fatG: z.number().min(0).max(300),
  notes: z.string().max(250).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = logSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid food log data" }, { status: 400 });
  }

  const d = parsed.data;
  const entry = await prisma.foodLog.create({
    data: {
      userId: user.id,
      logDate: d.logDate,
      mealSlot: d.mealSlot,
      foodItemId: d.foodItemId ?? null,
      customName: sanitizeText(d.customName, 120),
      servings: d.servings,
      calories: d.calories,
      proteinG: Math.round(d.proteinG * 10) / 10,
      carbsG: Math.round(d.carbsG * 10) / 10,
      fatG: Math.round(d.fatG * 10) / 10,
      notes: d.notes ? sanitizeText(d.notes, 250) : null,
    },
  });

  return NextResponse.json({ entry });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Log ID required" }, { status: 400 });
  }

  const existing = await prisma.foodLog.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }

  await prisma.foodLog.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
