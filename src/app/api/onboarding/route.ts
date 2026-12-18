import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { evaluateSafetyScreening } from "@/lib/safety";
import {
  generateWeeklySchedule,
  GOAL_PROFILES,
  type ExperienceLevelKey,
  type GoalProfileKey,
  type TrainingEnvironmentKey,
} from "@/lib/workout-engine";
import {
  buildDailyMealSuggestions,
  calculateNutritionTargets,
  type DietTypeKey,
} from "@/lib/nutrition-engine";

const onboardingSchema = z.object({
  age: z.number().int().min(13).max(95),
  sex: z.enum(["MALE", "FEMALE", "OTHER"]),
  heightCm: z.number().min(110).max(240),
  weightKg: z.number().min(30).max(260),
  targetWeightKg: z.number().min(30).max(260).nullable().optional(),
  units: z.enum(["METRIC", "IMPERIAL"]).default("METRIC"),
  activityLevel: z.enum([
    "SEDENTARY",
    "LIGHT",
    "MODERATE",
    "ACTIVE",
    "VERY_ACTIVE",
  ]),
  experienceLevel: z.enum([
    "COMPLETE_BEGINNER",
    "BEGINNER",
    "INTERMEDIATE",
    "ADVANCED",
  ]),
  primaryGoal: z.enum([
    "MUSCLE_BUILDING",
    "LEAN_ATHLETIC",
    "FAT_LOSS",
    "STRENGTH_PERFORMANCE",
  ]),
  secondaryGoals: z.array(z.string()).default([]),
  sportInterest: z.string().nullable().optional(),
  trainingEnvironment: z.enum([
    "COMMERCIAL_GYM",
    "HOME_GYM",
    "MINIMAL_EQUIPMENT",
    "BODYWEIGHT_ONLY",
  ]),
  availableEquipment: z.array(z.string()).default([]),
  daysPerWeek: z.number().int().min(2).max(6),
  workoutDurationMin: z.number().int().min(25).max(120),
  preferredDays: z.array(z.string()).default(["Mon", "Tue", "Thu", "Fri"]),
  restDays: z.array(z.string()).default(["Wed", "Sat", "Sun"]),
  durationWeeks: z.number().int().min(4).max(52).default(12),
  favouriteExercises: z.array(z.string()).default([]),
  dislikedExercises: z.array(z.string()).default([]),
  injuries: z.array(z.string()).default([]),
  movementLimitations: z.array(z.string()).default([]),
  exercisesToAvoid: z.array(z.string()).default([]),
  healthConditions: z.array(z.string()).default([]),
  pregnantOrPostpartum: z.boolean().default(false),
  eatingDisorderHistory: z.boolean().default(false),
  dietaryType: z
    .enum([
      "BALANCED",
      "MUSCLE_BUILDING",
      "FAT_LOSS",
      "MAINTENANCE",
      "HIGH_PROTEIN",
      "VEGETARIAN",
      "VEGAN",
      "PAKISTANI_TRADITIONAL",
      "BUDGET_CONSCIOUS",
    ])
    .default("BALANCED"),
  budgetLevel: z.enum(["BUDGET", "MODERATE", "FLEXIBLE"]).default("MODERATE"),
  mealFrequency: z.number().int().min(2).max(6).default(4),
  allergies: z.array(z.string()).default([]),
  restrictions: z.array(z.string()).default([]),
  safetyNotes: z.string().max(400).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please complete all required assessment fields.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const safety = evaluateSafetyScreening({
      age: d.age,
      pregnantOrPostpartum: d.pregnantOrPostpartum,
      eatingDisorderHistory: d.eatingDisorderHistory,
      healthConditions: d.healthConditions,
      injuries: d.injuries,
      movementLimitations: d.movementLimitations,
      primaryGoal: d.primaryGoal,
    });

    const existingAssessments = await prisma.fitnessAssessment.count({
      where: { userId: user.id },
    });

    await prisma.fitnessAssessment.create({
      data: {
        userId: user.id,
        version: existingAssessments + 1,
        rawAnswersJson: JSON.stringify(d),
        favouriteExercisesJson: JSON.stringify(d.favouriteExercises),
        dislikedExercisesJson: JSON.stringify([
          ...d.dislikedExercises,
          ...d.exercisesToAvoid,
        ]),
        availableEquipmentJson: JSON.stringify(d.availableEquipment),
        injuriesJson: JSON.stringify(d.injuries),
        movementLimitsJson: JSON.stringify(d.movementLimitations),
        exercisesToAvoidJson: JSON.stringify(d.exercisesToAvoid),
        healthConditionsJson: JSON.stringify(d.healthConditions),
        pregnantOrPostpartum: d.pregnantOrPostpartum,
        minorFlag: safety.minorFlag,
        eatingDisorderFlag: safety.eatingDisorderFlag,
        safetyReferralRequired: safety.safetyReferralRequired,
        safetyGuidance: safety.guidanceDetails.join(" "),
      },
    });

    await prisma.userProfile.upsert({
      where: { userId: user.id },
      update: {
        age: d.age,
        sex: d.sex,
        heightCm: d.heightCm,
        weightKg: d.weightKg,
        targetWeightKg: d.targetWeightKg ?? null,
        units: d.units,
        activityLevel: d.activityLevel,
        experienceLevel: d.experienceLevel,
        primaryGoal: d.primaryGoal,
        secondaryGoalsJson: JSON.stringify(d.secondaryGoals),
        sportInterest: d.sportInterest || null,
        trainingEnvironment: d.trainingEnvironment,
        daysPerWeek: d.daysPerWeek,
        workoutDurationMin: d.workoutDurationMin,
        preferredDaysJson: JSON.stringify(d.preferredDays),
        restDaysJson: JSON.stringify(d.restDays),
        dietaryType: d.dietaryType,
        budgetLevel: d.budgetLevel,
        mealFrequency: d.mealFrequency,
        allergiesJson: JSON.stringify(d.allergies),
        restrictionsJson: JSON.stringify(d.restrictions),
        onboardingCompleted: true,
        safetyReferralRequired: safety.safetyReferralRequired,
        safetyNotes: d.safetyNotes ? sanitizeText(d.safetyNotes, 400) : null,
      },
      create: {
        userId: user.id,
        age: d.age,
        sex: d.sex,
        heightCm: d.heightCm,
        weightKg: d.weightKg,
        targetWeightKg: d.targetWeightKg ?? null,
        units: d.units,
        activityLevel: d.activityLevel,
        experienceLevel: d.experienceLevel,
        primaryGoal: d.primaryGoal,
        secondaryGoalsJson: JSON.stringify(d.secondaryGoals),
        sportInterest: d.sportInterest || null,
        trainingEnvironment: d.trainingEnvironment,
        daysPerWeek: d.daysPerWeek,
        workoutDurationMin: d.workoutDurationMin,
        preferredDaysJson: JSON.stringify(d.preferredDays),
        restDaysJson: JSON.stringify(d.restDays),
        dietaryType: d.dietaryType,
        budgetLevel: d.budgetLevel,
        mealFrequency: d.mealFrequency,
        allergiesJson: JSON.stringify(d.allergies),
        restrictionsJson: JSON.stringify(d.restrictions),
        onboardingCompleted: true,
        safetyReferralRequired: safety.safetyReferralRequired,
        safetyNotes: d.safetyNotes ? sanitizeText(d.safetyNotes, 400) : null,
      },
    });

    // Archive previous active programs
    await prisma.trainingProgram.updateMany({
      where: { userId: user.id, status: "ACTIVE" },
      data: { status: "ARCHIVED" },
    });

    const allExercises = await prisma.exercise.findMany({
      where: { isPublished: true },
    });
    const generated = generateWeeklySchedule(allExercises, {
      goalProfile: d.primaryGoal as GoalProfileKey,
      secondaryGoals: d.secondaryGoals,
      experienceLevel: d.experienceLevel as ExperienceLevelKey,
      environment: d.trainingEnvironment as TrainingEnvironmentKey,
      availableEquipment: d.availableEquipment,
      daysPerWeek: d.daysPerWeek,
      workoutDurationMin: d.workoutDurationMin,
      preferredDays: d.preferredDays,
      durationWeeks: d.durationWeeks,
      favouriteExercises: d.favouriteExercises,
      dislikedExercises: [...d.dislikedExercises, ...d.exercisesToAvoid],
      excludedTags: safety.excludedTags,
      sportInterest: d.sportInterest || null,
      safetyReferralRequired: safety.safetyReferralRequired,
    });

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + d.durationWeeks * 7);
    const goalDef = GOAL_PROFILES[d.primaryGoal as GoalProfileKey];

    const program = await prisma.trainingProgram.create({
      data: {
        userId: user.id,
        title: `${d.durationWeeks}-Week ${goalDef.title} Plan`,
        goalProfile: d.primaryGoal,
        splitType: generated.splitType,
        durationWeeks: d.durationWeeks,
        currentWeek: 1,
        status: "ACTIVE",
        sportModule: d.sportInterest || null,
        milestonesJson: JSON.stringify(generated.milestones),
        recoveryStrategy: generated.recoveryStrategy,
        safetyDisclaimer: safety.safetyReferralRequired
          ? `${safety.guidanceHeadline}: ${safety.guidanceDetails.join(" ")}`
          : generated.safetyDisclaimer,
        startDate,
        endDate,
        phases: { create: generated.phases },
        schedules: {
          create: generated.days.map((day) => ({
            dayOfWeek: day.dayOfWeek,
            dayIndex: day.dayIndex,
            sessionTitle: day.sessionTitle,
            isRestDay: day.isRestDay,
            focusMusclesJson: JSON.stringify(day.focusMuscles),
            estimatedMinutes: day.estimatedMinutes,
            exercisesJson: JSON.stringify(day.exercises),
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
      include: { phases: true, schedules: true, milestones: true },
    });

    // Generate or update Nutrition Plan
    const nutritionCalc = calculateNutritionTargets({
      age: d.age,
      sex: d.sex,
      heightCm: d.heightCm,
      weightKg: d.weightKg,
      activityLevel: d.activityLevel,
      primaryGoal: d.primaryGoal as GoalProfileKey,
      dietType: d.dietaryType as DietTypeKey,
      budgetLevel: d.budgetLevel,
      mealFrequency: d.mealFrequency,
      restrictAggressiveNutrition: safety.restrictAggressiveNutrition,
      allergies: d.allergies,
      restrictions: d.restrictions,
    });

    const foods = await prisma.foodItem.findMany({ where: { isPublished: true } });
    const meals = buildDailyMealSuggestions(foods, {
      targetCalories: nutritionCalc.targetCalories,
      dietType: d.dietaryType as DietTypeKey,
      budgetLevel: d.budgetLevel,
      mealFrequency: d.mealFrequency,
      allergies: d.allergies,
    });

    const nutritionPlan = await prisma.nutritionPlan.upsert({
      where: { userId: user.id },
      update: {
        dietType: d.dietaryType,
        bmrEstimate: nutritionCalc.bmrEstimate,
        tdeeEstimate: nutritionCalc.tdeeEstimate,
        targetCalories: nutritionCalc.targetCalories,
        proteinGrams: nutritionCalc.proteinGrams,
        carbsGrams: nutritionCalc.carbsGrams,
        fatGrams: nutritionCalc.fatGrams,
        waterTargetMl: nutritionCalc.waterTargetMl,
        mealFrequency: d.mealFrequency,
        budgetLevel: d.budgetLevel,
        safetyRestricted: nutritionCalc.safetyRestricted,
        safetyMessage: nutritionCalc.safetyMessage,
        disclaimer: nutritionCalc.disclaimer,
        mealsTemplateJson: JSON.stringify(meals),
      },
      create: {
        userId: user.id,
        dietType: d.dietaryType,
        bmrEstimate: nutritionCalc.bmrEstimate,
        tdeeEstimate: nutritionCalc.tdeeEstimate,
        targetCalories: nutritionCalc.targetCalories,
        proteinGrams: nutritionCalc.proteinGrams,
        carbsGrams: nutritionCalc.carbsGrams,
        fatGrams: nutritionCalc.fatGrams,
        waterTargetMl: nutritionCalc.waterTargetMl,
        mealFrequency: d.mealFrequency,
        budgetLevel: d.budgetLevel,
        safetyRestricted: nutritionCalc.safetyRestricted,
        safetyMessage: nutritionCalc.safetyMessage,
        disclaimer: nutritionCalc.disclaimer,
        mealsTemplateJson: JSON.stringify(meals),
      },
    });

    // Baseline progress record
    const todayStr = new Date().toISOString().slice(0, 10);
    await prisma.progressRecord.create({
      data: {
        userId: user.id,
        recordDate: todayStr,
        weightKg: d.weightKg,
        adherenceScore: 100,
        weeklyWorkoutsDone: 0,
        weeklyWorkoutsTarget: d.daysPerWeek,
        notes: "Initial onboarding baseline",
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        type: safety.safetyReferralRequired ? "SAFETY" : "WORKOUT",
        title: safety.safetyReferralRequired
          ? "Safety Referral Guidance Active"
          : `${d.durationWeeks}-Week Plan Generated`,
        body: safety.safetyReferralRequired
          ? safety.guidanceDetails[0]
          : `Your ${program.title} (${generated.splitType.replace(/_/g, " ")}) and nutrition estimates are ready.`,
        link: "/plan",
      },
    });

    return NextResponse.json({
      safety,
      program,
      nutritionPlan,
    });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to process onboarding assessment." },
      { status: 500 }
    );
  }
}
