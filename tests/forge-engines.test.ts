import { describe, it, expect } from "vitest";
import { evaluateSafetyScreening } from "@/lib/safety";
import {
  computeProgressiveOverload,
  filterSafeExercises,
  generatePhasesAndMilestones,
  selectTrainingSplit,
} from "@/lib/workout-engine";
import {
  buildDailyMealSuggestions,
  calculateNutritionTargets,
} from "@/lib/nutrition-engine";
import {
  createSessionToken,
  hashPassword,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import { SEED_EXERCISES, SEED_FOODS } from "../prisma/seed-data";
import type { Exercise, FoodItem } from "@prisma/client";

function toExerciseRows(): Exercise[] {
  return SEED_EXERCISES.map((ex, i) => ({
    id: `ex-${i}`,
    slug: ex.slug,
    name: ex.name,
    muscleGroup: ex.muscleGroup,
    primaryMuscle: ex.primaryMuscle,
    secondaryMusclesJson: JSON.stringify(ex.secondaryMuscles),
    equipment: ex.equipment,
    difficulty: ex.difficulty,
    category: ex.category,
    instructionsJson: JSON.stringify(ex.instructions),
    defaultSets: ex.defaultSets,
    defaultReps: ex.defaultReps,
    restSeconds: ex.restSeconds,
    techniqueNotes: ex.techniqueNotes,
    commonMistakesJson: JSON.stringify(ex.commonMistakes),
    alternativesJson: JSON.stringify(ex.alternatives),
    safetyConsiderations: ex.safetyConsiderations,
    contraindicationsJson: JSON.stringify(ex.contraindications),
    mediaType: "DIAGRAM",
    mediaUrl: null,
    isPublished: true,
    createdAt: new Date(),
  }));
}

function toFoodRows(): FoodItem[] {
  return SEED_FOODS.map((f, i) => ({
    id: `food-${i}`,
    slug: f.slug,
    name: f.name,
    category: f.category,
    isPakistani: f.isPakistani,
    servingLabel: f.servingLabel,
    servingGrams: f.servingGrams,
    calories: f.calories,
    proteinG: f.proteinG,
    carbsG: f.carbsG,
    fatG: f.fatG,
    fiberG: f.fiberG,
    budgetTier: f.budgetTier,
    dietTagsJson: JSON.stringify(f.dietTags),
    sourceReference: f.sourceReference,
    isPublished: true,
  }));
}

describe("Safety Screening Guardrails", () => {
  it("flags minors under 18 and disables aggressive nutrition", () => {
    const res = evaluateSafetyScreening({ age: 16, primaryGoal: "FAT_LOSS" });
    expect(res.minorFlag).toBe(true);
    expect(res.safetyReferralRequired).toBe(true);
    expect(res.restrictAggressiveNutrition).toBe(true);
  });

  it("flags pregnancy and excludes high-impact/supine movements", () => {
    const res = evaluateSafetyScreening({
      age: 29,
      pregnantOrPostpartum: true,
    });
    expect(res.pregnantFlag).toBe(true);
    expect(res.safetyReferralRequired).toBe(true);
    expect(res.excludedTags).toContain("HIGH_IMPACT");
  });

  it("flags eating disorder history and disables weight manipulation", () => {
    const res = evaluateSafetyScreening({
      age: 24,
      eatingDisorderHistory: true,
    });
    expect(res.eatingDisorderFlag).toBe(true);
    expect(res.restrictAggressiveNutrition).toBe(true);
  });

  it("passes healthy adults with injury exclusions cleanly", () => {
    const res = evaluateSafetyScreening({
      age: 27,
      injuries: ["SHOULDER_ACUTE"],
    });
    expect(res.safetyReferralRequired).toBe(false);
    expect(res.injuryFlag).toBe(true);
    expect(res.excludedTags).toContain("SHOULDER_ACUTE");
  });
});

describe("Workout Programming & Progressive Overload Engine", () => {
  it("selects split dynamically based on environment, goal, and days", () => {
    expect(
      selectTrainingSplit({
        goalProfile: "MUSCLE_BUILDING",
        experienceLevel: "BEGINNER",
        environment: "BODYWEIGHT_ONLY",
        daysPerWeek: 4,
      })
    ).toBe("HOME_BODYWEIGHT");

    expect(
      selectTrainingSplit({
        goalProfile: "FAT_LOSS",
        experienceLevel: "BEGINNER",
        environment: "COMMERCIAL_GYM",
        daysPerWeek: 3,
      })
    ).toBe("FULL_BODY");

    expect(
      selectTrainingSplit({
        goalProfile: "STRENGTH_PERFORMANCE",
        experienceLevel: "INTERMEDIATE",
        environment: "COMMERCIAL_GYM",
        daysPerWeek: 4,
      })
    ).toBe("STRENGTH_FOCUSED");
  });

  it("filters out contraindicated, disliked, and unavailable-equipment lifts", () => {
    const all = toExerciseRows();
    const filtered = filterSafeExercises(all, {
      goalProfile: "MUSCLE_BUILDING",
      experienceLevel: "BEGINNER",
      environment: "BODYWEIGHT_ONLY",
      availableEquipment: [],
      daysPerWeek: 3,
      workoutDurationMin: 45,
      preferredDays: ["Mon", "Wed", "Fri"],
      durationWeeks: 12,
      dislikedExercises: ["Controlled Push-Up"],
      excludedTags: ["LOWER_BACK_ACUTE"],
    });

    expect(filtered.every((e) => e.equipment === "BODYWEIGHT")).toBe(true);
    expect(filtered.some((e) => e.name === "Controlled Push-Up")).toBe(false);
  });

  it("recommends progressive load increase only when form/RPE/fatigue allow", () => {
    const increase = computeProgressiveOverload({
      exerciseName: "Barbell Bench Press",
      lastWeightKg: 60,
      lastReps: 10,
      targetRepRange: "8-10",
      avgRpe: 8,
      fatigueRating: 5,
      isDeloadWeek: false,
      hasInjuryFlag: false,
    });
    expect(increase.action).toBe("INCREASE_LOAD");
    expect(increase.suggestedWeightKg).toBe(62.5);

    const hold = computeProgressiveOverload({
      exerciseName: "Barbell Bench Press",
      lastWeightKg: 60,
      lastReps: 10,
      targetRepRange: "8-10",
      avgRpe: 9.5,
      fatigueRating: 9,
      isDeloadWeek: false,
      hasInjuryFlag: false,
    });
    expect(hold.action).toBe("MAINTAIN");
    expect(hold.suggestedWeightKg).toBe(60);

    const deload = computeProgressiveOverload({
      exerciseName: "Barbell Bench Press",
      lastWeightKg: 100,
      lastReps: 8,
      targetRepRange: "8-10",
      avgRpe: 7.5,
      fatigueRating: 5,
      isDeloadWeek: true,
      hasInjuryFlag: false,
    });
    expect(deload.action).toBe("DELOAD");
    expect(deload.suggestedWeightKg).toBe(85);
  });

  it("generates phased mesocycles and milestones for custom durations", () => {
    const { phases, milestones } = generatePhasesAndMilestones(
      12,
      "MUSCLE_BUILDING",
      "INTERMEDIATE"
    );
    expect(phases.length).toBe(3);
    expect(milestones[milestones.length - 1].weekNumber).toBe(12);
  });
});

describe("Nutrition & Pakistani Meal Engine", () => {
  it("computes bounded Mifflin-St Jeor estimates and respects safety restrictions", () => {
    const normalCut = calculateNutritionTargets({
      age: 28,
      sex: "MALE",
      heightCm: 178,
      weightKg: 82,
      activityLevel: "MODERATE",
      primaryGoal: "FAT_LOSS",
      dietType: "PAKISTANI_TRADITIONAL",
      budgetLevel: "MODERATE",
      mealFrequency: 4,
    });
    expect(normalCut.targetCalories).toBeLessThan(normalCut.tdeeEstimate);
    expect(normalCut.targetCalories).toBeGreaterThanOrEqual(1500);

    const restricted = calculateNutritionTargets({
      age: 16,
      sex: "FEMALE",
      heightCm: 162,
      weightKg: 54,
      activityLevel: "MODERATE",
      primaryGoal: "FAT_LOSS",
      dietType: "BALANCED",
      budgetLevel: "MODERATE",
      mealFrequency: 4,
      restrictAggressiveNutrition: true,
    });
    expect(restricted.safetyRestricted).toBe(true);
    expect(restricted.targetCalories).toBe(restricted.tdeeEstimate);
  });

  it("builds Pakistani traditional meal plans with non-zero protein and substitutions", () => {
    const foods = toFoodRows();
    const meals = buildDailyMealSuggestions(foods, {
      targetCalories: 2300,
      dietType: "PAKISTANI_TRADITIONAL",
      budgetLevel: "MODERATE",
      mealFrequency: 4,
    });
    expect(meals.length).toBe(4);
    expect(meals.every((m) => m.totalProteinG > 0 && m.alternatives.length > 0)).toBe(
      true
    );
  });
});

describe("Authentication Crypto & JWT Session Integrity", () => {
  it("hashes passwords and verifies signed session JWTs", async () => {
    const hash = await hashPassword("ForgeSecure123!");
    expect(await verifyPassword("ForgeSecure123!", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);

    const token = await createSessionToken({
      userId: "user-123",
      email: "athlete@forgefitness.app",
      role: "USER",
      name: "Athlete",
    });
    const decoded = await verifySessionToken(token);
    expect(decoded?.userId).toBe("user-123");
    expect(decoded?.role).toBe("USER");
  });
});
