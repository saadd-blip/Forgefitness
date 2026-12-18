import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  units: z.enum(["METRIC", "IMPERIAL"]).optional(),
  emailReminders: z.boolean().optional(),
  workoutReminders: z.boolean().optional(),
  nutritionReminders: z.boolean().optional(),
  aiCoachTone: z.enum(["STRUCTURED", "SUPPORTIVE", "CONCISE"]).optional(),
  privacyHidePhotosOverview: z.boolean().optional(),
  sportInterest: z.string().max(40).nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid settings input" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.name) {
    await prisma.user.update({
      where: { id: user.id },
      data: { name: sanitizeText(d.name, 80) },
    });
  }

  if (d.units !== undefined || d.sportInterest !== undefined) {
    await prisma.userProfile.update({
      where: { userId: user.id },
      data: {
        ...(d.units !== undefined ? { units: d.units } : {}),
        ...(d.sportInterest !== undefined
          ? { sportInterest: d.sportInterest }
          : {}),
      },
    });
  }

  await prisma.userPreference.upsert({
    where: { userId: user.id },
    update: {
      ...(d.emailReminders !== undefined
        ? { emailReminders: d.emailReminders }
        : {}),
      ...(d.workoutReminders !== undefined
        ? { workoutReminders: d.workoutReminders }
        : {}),
      ...(d.nutritionReminders !== undefined
        ? { nutritionReminders: d.nutritionReminders }
        : {}),
      ...(d.aiCoachTone !== undefined ? { aiCoachTone: d.aiCoachTone } : {}),
      ...(d.privacyHidePhotosOverview !== undefined
        ? { privacyHidePhotosOverview: d.privacyHidePhotosOverview }
        : {}),
    },
    create: {
      userId: user.id,
      emailReminders: d.emailReminders ?? true,
      workoutReminders: d.workoutReminders ?? true,
      nutritionReminders: d.nutritionReminders ?? true,
      aiCoachTone: d.aiCoachTone ?? "STRUCTURED",
      privacyHidePhotosOverview: d.privacyHidePhotosOverview ?? true,
    },
  });

  const updated = await getSessionUser();
  return NextResponse.json({ user: updated });
}
