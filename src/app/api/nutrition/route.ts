import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  buildDailyMealSuggestions,
  calculateNutritionTargets,
  type DietTypeKey,
} from "@/lib/nutrition-engine";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date =
    searchParams.get("date") || new Date().toISOString().slice(0, 10);

  const [plan, foodLogs, waterLogs, foods] = await Promise.all([
    prisma.nutritionPlan.findUnique({ where: { userId: user.id } }),
    prisma.foodLog.findMany({
      where: { userId: user.id, logDate: date },
      orderBy: { createdAt: "asc" },
    }),
    prisma.waterLog.findMany({
      where: { userId: user.id, logDate: date },
      orderBy: { createdAt: "asc" },
    }),
    prisma.foodItem.findMany({
      where: { isPublished: true },
      orderBy: [{ isPakistani: "desc" }, { name: "asc" }],
    }),
  ]);

  return NextResponse.json({ plan, foodLogs, waterLogs, foods, date });
}

const updatePlanSchema = z.object({
  dietType: z.enum([
    "BALANCED",
    "MUSCLE_BUILDING",
    "FAT_LOSS",
    "MAINTENANCE",
    "HIGH_PROTEIN",
    "VEGETARIAN",
    "VEGAN",
    "PAKISTANI_TRADITIONAL",
    "BUDGET_CONSCIOUS",
  ]),
  budgetLevel: z.enum(["BUDGET", "MODERATE", "FLEXIBLE"]),
  mealFrequency: z.number().int().min(2).max(6),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = updatePlanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid nutrition preferences." },
      { status: 400 }
    );
  }

  const p = user.profile;
  const age = p?.age ?? 26;
  const sex = (p?.sex ?? "MALE") as "MALE" | "FEMALE" | "OTHER";
  const heightCm = p?.heightCm ?? 175;
  const weightKg = p?.weightKg ?? 72;
  const activityLevel = (p?.activityLevel ?? "MODERATE") as
    | "SEDENTARY"
    | "LIGHT"
    | "MODERATE"
    | "ACTIVE"
    | "VERY_ACTIVE";
  const primaryGoal = (p?.primaryGoal ?? "MUSCLE_BUILDING") as
    | "MUSCLE_BUILDING"
    | "LEAN_ATHLETIC"
    | "FAT_LOSS"
    | "STRENGTH_PERFORMANCE";

  let allergies: string[] = [];
  try {
    allergies = JSON.parse(p?.allergiesJson || "[]");
  } catch {}

  const calc = calculateNutritionTargets({
    age,
    sex,
    heightCm,
    weightKg,
    activityLevel,
    primaryGoal,
    dietType: parsed.data.dietType as DietTypeKey,
    budgetLevel: parsed.data.budgetLevel,
    mealFrequency: parsed.data.mealFrequency,
    restrictAggressiveNutrition: Boolean(p?.safetyReferralRequired),
    allergies,
  });

  const foods = await prisma.foodItem.findMany({ where: { isPublished: true } });
  const meals = buildDailyMealSuggestions(foods, {
    targetCalories: calc.targetCalories,
    dietType: parsed.data.dietType as DietTypeKey,
    budgetLevel: parsed.data.budgetLevel,
    mealFrequency: parsed.data.mealFrequency,
    allergies,
  });

  await prisma.userProfile.update({
    where: { userId: user.id },
    data: {
      dietaryType: parsed.data.dietType,
      budgetLevel: parsed.data.budgetLevel,
      mealFrequency: parsed.data.mealFrequency,
    },
  });

  const plan = await prisma.nutritionPlan.upsert({
    where: { userId: user.id },
    update: {
      dietType: parsed.data.dietType,
      bmrEstimate: calc.bmrEstimate,
      tdeeEstimate: calc.tdeeEstimate,
      targetCalories: calc.targetCalories,
      proteinGrams: calc.proteinGrams,
      carbsGrams: calc.carbsGrams,
      fatGrams: calc.fatGrams,
      waterTargetMl: calc.waterTargetMl,
      mealFrequency: parsed.data.mealFrequency,
      budgetLevel: parsed.data.budgetLevel,
      safetyRestricted: calc.safetyRestricted,
      safetyMessage: calc.safetyMessage,
      disclaimer: calc.disclaimer,
      mealsTemplateJson: JSON.stringify(meals),
    },
    create: {
      userId: user.id,
      dietType: parsed.data.dietType,
      bmrEstimate: calc.bmrEstimate,
      tdeeEstimate: calc.tdeeEstimate,
      targetCalories: calc.targetCalories,
      proteinGrams: calc.proteinGrams,
      carbsGrams: calc.carbsGrams,
      fatGrams: calc.fatGrams,
      waterTargetMl: calc.waterTargetMl,
      mealFrequency: parsed.data.mealFrequency,
      budgetLevel: parsed.data.budgetLevel,
      safetyRestricted: calc.safetyRestricted,
      safetyMessage: calc.safetyMessage,
      disclaimer: calc.disclaimer,
      mealsTemplateJson: JSON.stringify(meals),
    },
  });

  return NextResponse.json({ plan });
}
