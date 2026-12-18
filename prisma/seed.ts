import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SEED_EXERCISES, SEED_FOODS } from "./seed-data";
import { generateWeeklySchedule } from "../src/lib/workout-engine";
import {
  buildDailyMealSuggestions,
  calculateNutritionTargets,
} from "../src/lib/nutrition-engine";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding FORGE FITNESS database...");

  // 1. Seed Exercises
  for (const ex of SEED_EXERCISES) {
    await prisma.exercise.upsert({
      where: { slug: ex.slug },
      update: {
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
        isPublished: true,
      },
      create: {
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
        isPublished: true,
      },
    });
  }

  // 2. Seed Food Items
  for (const food of SEED_FOODS) {
    await prisma.foodItem.upsert({
      where: { slug: food.slug },
      update: {
        name: food.name,
        category: food.category,
        isPakistani: food.isPakistani,
        servingLabel: food.servingLabel,
        servingGrams: food.servingGrams,
        calories: food.calories,
        proteinG: food.proteinG,
        carbsG: food.carbsG,
        fatG: food.fatG,
        fiberG: food.fiberG,
        budgetTier: food.budgetTier,
        dietTagsJson: JSON.stringify(food.dietTags),
        sourceReference: food.sourceReference,
        isPublished: true,
      },
      create: {
        slug: food.slug,
        name: food.name,
        category: food.category,
        isPakistani: food.isPakistani,
        servingLabel: food.servingLabel,
        servingGrams: food.servingGrams,
        calories: food.calories,
        proteinG: food.proteinG,
        carbsG: food.carbsG,
        fatG: food.fatG,
        fiberG: food.fiberG,
        budgetTier: food.budgetTier,
        dietTagsJson: JSON.stringify(food.dietTags),
        sourceReference: food.sourceReference,
        isPublished: true,
      },
    });
  }

  // 3. Seed Training Templates
  const templates = [
    {
      slug: "hypertrophy-upper-lower-4d",
      name: "4-Day Upper / Lower Hypertrophy",
      goalProfile: "MUSCLE_BUILDING",
      splitType: "UPPER_LOWER",
      daysPerWeek: 4,
      experienceLevel: "INTERMEDIATE",
      description:
        "Balanced four-day upper/lower split emphasizing compound movement quality and 12-16 weekly sets per major muscle group.",
      structure: ["Upper Strength", "Lower Strength", "Rest", "Upper Hypertrophy", "Lower Posterior", "Rest", "Rest"],
    },
    {
      slug: "sustainable-fat-loss-3d",
      name: "3-Day Full Body Fat-Loss Foundation",
      goalProfile: "FAT_LOSS",
      splitType: "FULL_BODY",
      daysPerWeek: 3,
      experienceLevel: "BEGINNER",
      description:
        "Three full-body resistance sessions paired with low-impact Zone 2 conditioning to protect lean muscle during a moderate deficit.",
      structure: ["Full Body A", "Zone 2 Walk", "Full Body B", "Recovery", "Full Body C", "Zone 2 Walk", "Rest"],
    },
    {
      slug: "lean-athletic-4d",
      name: "4-Day Lean & Athletic Conditioning",
      goalProfile: "LEAN_ATHLETIC",
      splitType: "ATHLETIC_CONDITIONING",
      daysPerWeek: 4,
      experienceLevel: "INTERMEDIATE",
      description:
        "Combines lower-body power, rotational core stability, upper-body strength, and multi-planar work-capacity intervals.",
      structure: ["Lower Power & Agility", "Upper & Core", "Mobility", "Full Conditioning", "Posterior Strength", "Rest", "Rest"],
    },
    {
      slug: "strength-performance-4d",
      name: "4-Day Linear Strength & Benchmarks",
      goalProfile: "STRENGTH_PERFORMANCE",
      splitType: "STRENGTH_FOCUSED",
      daysPerWeek: 4,
      experienceLevel: "INTERMEDIATE",
      description:
        "Structured compound progression around squat, bench, hinge, and overhead press with targeted accessory work.",
      structure: ["Squat Focus", "Press Focus", "Rest", "Hinge Focus", "Overhead & Accessory", "Rest", "Rest"],
    },
  ];
  for (const t of templates) {
    await prisma.trainingTemplate.upsert({
      where: { slug: t.slug },
      update: {
        name: t.name,
        goalProfile: t.goalProfile,
        splitType: t.splitType,
        daysPerWeek: t.daysPerWeek,
        experienceLevel: t.experienceLevel,
        description: t.description,
        structureJson: JSON.stringify(t.structure),
      },
      create: {
        slug: t.slug,
        name: t.name,
        goalProfile: t.goalProfile,
        splitType: t.splitType,
        daysPerWeek: t.daysPerWeek,
        experienceLevel: t.experienceLevel,
        description: t.description,
        structureJson: JSON.stringify(t.structure),
      },
    });
  }

  // 4. Seed Meal Templates
  const mealTemplates = [
    {
      slug: "pk-breakfast-eggs-roti-dahi",
      name: "Eggs, Whole Wheat Roti & Dahi",
      dietType: "PAKISTANI_TRADITIONAL",
      mealSlot: "BREAKFAST",
      budgetTier: "LOW",
      calories: 445,
      proteinG: 28,
      carbsG: 44,
      fatG: 15,
      items: ["2 Whole Eggs + 2 Egg Whites", "1 Medium Whole Wheat Roti", "1 Cup Low-Fat Dahi"],
      prepInstructions: "Scramble eggs with 1 tsp oil and spices; serve with fresh roti and plain dahi.",
      alternatives: ["Oats with milk and 2 boiled eggs", "Moong daal chilla with dahi"],
    },
    {
      slug: "pk-lunch-tikka-rice-daal",
      name: "Chicken Tikka, Basmati Rice & Masoor Daal",
      dietType: "PAKISTANI_TRADITIONAL",
      mealSlot: "LUNCH",
      budgetTier: "MODERATE",
      calories: 640,
      proteinG: 54,
      carbsG: 72,
      fatG: 13,
      items: ["150g Lean Chicken Tikka", "1 Cup Steamed Basmati Rice", "1/2 Bowl Masoor Daal", "Cucumber Salad"],
      prepInstructions: "Grill yogurt-marinated chicken breast; serve over steamed rice and warm daal.",
      alternatives: ["Grilled Rohu fish with rice", "Boiled chana with chicken karahi"],
    },
  ];
  for (const m of mealTemplates) {
    await prisma.mealTemplate.upsert({
      where: { slug: m.slug },
      update: {
        name: m.name,
        dietType: m.dietType,
        mealSlot: m.mealSlot,
        budgetTier: m.budgetTier,
        calories: m.calories,
        proteinG: m.proteinG,
        carbsG: m.carbsG,
        fatG: m.fatG,
        itemsJson: JSON.stringify(m.items),
        prepInstructions: m.prepInstructions,
        alternativesJson: JSON.stringify(m.alternatives),
      },
      create: {
        slug: m.slug,
        name: m.name,
        dietType: m.dietType,
        mealSlot: m.mealSlot,
        budgetTier: m.budgetTier,
        calories: m.calories,
        proteinG: m.proteinG,
        carbsG: m.carbsG,
        fatG: m.fatG,
        itemsJson: JSON.stringify(m.items),
        prepInstructions: m.prepInstructions,
        alternativesJson: JSON.stringify(m.alternatives),
      },
    });
  }

  // 5. AI Configuration & Site Content
  await prisma.aiConfiguration.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      provider: "FALLBACK",
      modelName: "forge-structured-coach-v1",
      temperature: 0.4,
      maxTokens: 700,
      systemSafetyPrompt:
        "You are FORGE FITNESS Coach. Provide clear, evidence-informed exercise, programming, and nutrition guidance strictly anchored to the user's verified records. Never diagnose medical conditions, prescribe medication, or guarantee physique outcomes.",
      isEnabled: true,
    },
  });

  const siteBlocks = [
    {
      key: "home_hero_tagline",
      title: "Build your strength. Shape your journey.",
      body: "An intelligent fitness operating system connecting assessment, structured programming, nutrition calculations, and real progress analytics.",
      category: "MARKETING",
    },
    {
      key: "safety_banner",
      title: "Evidence-Informed Guardrails",
      body: "All energy targets are estimates. Medical conditions, injuries, pregnancy, or youth profiles automatically trigger modified programming and professional referral guidance.",
      category: "SAFETY",
    },
  ];
  for (const b of siteBlocks) {
    await prisma.siteContent.upsert({
      where: { key: b.key },
      update: { title: b.title, body: b.body, category: b.category },
      create: b,
    });
  }

  // 6. Demo Admin & Demo Athlete Users
  const adminHash = await bcrypt.hash("ForgeAdmin123!", 10);
  await prisma.user.upsert({
    where: { email: "admin@forgefitness.app" },
    update: { passwordHash: adminHash, role: "ADMIN" },
    create: {
      email: "admin@forgefitness.app",
      name: "FORGE Admin",
      passwordHash: adminHash,
      role: "ADMIN",
      consentAcceptedAt: new Date(),
      profile: {
        create: {
          age: 31,
          sex: "MALE",
          heightCm: 178,
          weightKg: 78,
          primaryGoal: "STRENGTH_PERFORMANCE",
          onboardingCompleted: true,
        },
      },
      preferences: { create: {} },
    },
  });

  const demoHash = await bcrypt.hash("ForgeUser123!", 10);
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@forgefitness.app" },
    update: { passwordHash: demoHash },
    create: {
      email: "demo@forgefitness.app",
      name: "Hamza Tariq",
      passwordHash: demoHash,
      role: "USER",
      consentAcceptedAt: new Date(),
      profile: {
        create: {
          age: 26,
          sex: "MALE",
          heightCm: 177,
          weightKg: 74.5,
          targetWeightKg: 78,
          units: "METRIC",
          activityLevel: "MODERATE",
          experienceLevel: "INTERMEDIATE",
          primaryGoal: "MUSCLE_BUILDING",
          secondaryGoalsJson: JSON.stringify(["STRENGTH_PERFORMANCE"]),
          sportInterest: "CRICKET",
          trainingEnvironment: "COMMERCIAL_GYM",
          daysPerWeek: 4,
          workoutDurationMin: 60,
          preferredDaysJson: JSON.stringify(["Mon", "Tue", "Thu", "Fri"]),
          restDaysJson: JSON.stringify(["Wed", "Sat", "Sun"]),
          dietaryType: "PAKISTANI_TRADITIONAL",
          budgetLevel: "MODERATE",
          mealFrequency: 4,
          allergiesJson: JSON.stringify([]),
          restrictionsJson: JSON.stringify([]),
          onboardingCompleted: true,
          safetyReferralRequired: false,
        },
      },
      preferences: { create: {} },
    },
  });

  // Seed Demo Program + Logs only if demo user doesn't have a program yet
  const existingProgram = await prisma.trainingProgram.findFirst({
    where: { userId: demoUser.id },
  });
  if (!existingProgram) {
    const allExercises = await prisma.exercise.findMany();
    const allFoods = await prisma.foodItem.findMany();

    const generated = generateWeeklySchedule(allExercises, {
      goalProfile: "MUSCLE_BUILDING",
      experienceLevel: "INTERMEDIATE",
      environment: "COMMERCIAL_GYM",
      availableEquipment: ["BARBELL", "DUMBBELL", "CABLE", "MACHINE"],
      daysPerWeek: 4,
      workoutDurationMin: 60,
      preferredDays: ["Mon", "Tue", "Thu", "Fri"],
      durationWeeks: 12,
      sportInterest: "CRICKET",
      safetyReferralRequired: false,
    });

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 14);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 12 * 7);

    const program = await prisma.trainingProgram.create({
      data: {
        userId: demoUser.id,
        title: "12-Week Hypertrophy & Cricket Conditioning Plan",
        goalProfile: "MUSCLE_BUILDING",
        splitType: generated.splitType,
        durationWeeks: 12,
        currentWeek: 3,
        status: "ACTIVE",
        sportModule: "CRICKET",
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
          create: generated.milestones.map((m, i) => ({
            userId: demoUser.id,
            weekNumber: m.weekNumber,
            title: m.title,
            targetMetric: m.targetMetric,
            status: i === 0 ? "COMPLETED" : "UPCOMING",
            completedAt: i === 0 ? new Date() : null,
          })),
        },
      },
    });

    // Seed 3 completed workout sessions for real chart & progressive overload history
    const trainDays = generated.days.filter((d) => !d.isRestDay);
    for (let i = 0; i < 3; i++) {
      const dayTemplate = trainDays[i % trainDays.length];
      const dDate = new Date();
      dDate.setDate(dDate.getDate() - (9 - i * 3));
      const session = await prisma.workoutSession.create({
        data: {
          userId: demoUser.id,
          programId: program.id,
          title: dayTemplate.sessionTitle,
          weekNumber: i < 2 ? 2 : 3,
          scheduledDate: dDate,
          status: "COMPLETED",
          durationMinutes: 54 + i * 3,
          totalVolumeKg: 4120 + i * 280,
          fatigueRating: 6 + (i % 2),
          notes: "Clean tempo and steady bar speed.",
          exercisesJson: JSON.stringify(dayTemplate.exercises),
          startedAt: dDate,
          completedAt: dDate,
        },
      });

      const firstEx = dayTemplate.exercises[0];
      if (firstEx) {
        await prisma.workoutSet.create({
          data: {
            sessionId: session.id,
            userId: demoUser.id,
            exerciseId: firstEx.exerciseId,
            exerciseName: firstEx.name,
            setNumber: 1,
            targetReps: firstEx.reps,
            actualReps: 10,
            targetWeightKg: 60 + i * 2.5,
            actualWeightKg: 60 + i * 2.5,
            rpe: 7.5,
            completed: true,
          },
        });
        await prisma.exercisePerformance.create({
          data: {
            userId: demoUser.id,
            exerciseId: firstEx.exerciseId,
            exerciseName: firstEx.name,
            sessionId: session.id,
            bestWeightKg: 60 + i * 2.5,
            bestReps: 10,
            estimated1Rm: Math.round((60 + i * 2.5) * (1 + 10 / 30)),
            totalVolumeKg: (60 + i * 2.5) * 30,
            avgRpe: 7.5,
            recommendation:
              i === 2
                ? "Progress +2.5 kg next session if RPE stays <= 8.5"
                : "Hold load and build rep quality",
            recordedAt: dDate,
          },
        });
      }
    }

    // Seed Nutrition Plan + Today's Food Log
    const calc = calculateNutritionTargets({
      age: 26,
      sex: "MALE",
      heightCm: 177,
      weightKg: 74.5,
      activityLevel: "MODERATE",
      primaryGoal: "MUSCLE_BUILDING",
      dietType: "PAKISTANI_TRADITIONAL",
      budgetLevel: "MODERATE",
      mealFrequency: 4,
    });
    const meals = buildDailyMealSuggestions(allFoods, {
      targetCalories: calc.targetCalories,
      dietType: "PAKISTANI_TRADITIONAL",
      budgetLevel: "MODERATE",
      mealFrequency: 4,
    });
    await prisma.nutritionPlan.create({
      data: {
        userId: demoUser.id,
        dietType: "PAKISTANI_TRADITIONAL",
        bmrEstimate: calc.bmrEstimate,
        tdeeEstimate: calc.tdeeEstimate,
        targetCalories: calc.targetCalories,
        proteinGrams: calc.proteinGrams,
        carbsGrams: calc.carbsGrams,
        fatGrams: calc.fatGrams,
        waterTargetMl: calc.waterTargetMl,
        mealFrequency: 4,
        budgetLevel: "MODERATE",
        safetyRestricted: calc.safetyRestricted,
        safetyMessage: calc.safetyMessage,
        disclaimer: calc.disclaimer,
        mealsTemplateJson: JSON.stringify(meals),
      },
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    await prisma.foodLog.createMany({
      data: [
        {
          userId: demoUser.id,
          logDate: todayStr,
          mealSlot: "BREAKFAST",
          customName: "Whole Eggs (3) + Whole Wheat Roti + Dahi",
          servings: 1,
          calories: 485,
          proteinG: 34,
          carbsG: 44,
          fatG: 18,
        },
        {
          userId: demoUser.id,
          logDate: todayStr,
          mealSlot: "LUNCH",
          customName: "Chicken Tikka (150g) + Basmati Rice + Masoor Daal",
          servings: 1,
          calories: 615,
          proteinG: 52,
          carbsG: 70,
          fatG: 12,
        },
      ],
    });
    await prisma.waterLog.create({
      data: { userId: demoUser.id, logDate: todayStr, amountMl: 1500 },
    });

    // Seed Progress Records & Measurements
    const weights = [73.6, 73.9, 74.2, 74.5];
    for (let i = 0; i < weights.length; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (weights.length - 1 - i) * 5);
      await prisma.progressRecord.create({
        data: {
          userId: demoUser.id,
          recordDate: d.toISOString().slice(0, 10),
          weightKg: weights[i],
          adherenceScore: 85 + i * 3,
          weeklyWorkoutsDone: 3 + (i % 2),
          weeklyWorkoutsTarget: 4,
          notes: `Check-in ${i + 1}`,
        },
      });
    }
    await prisma.measurement.create({
      data: {
        userId: demoUser.id,
        recordDate: todayStr,
        chestCm: 101.5,
        waistCm: 80.5,
        armCm: 36.2,
        thighCm: 56.8,
      },
    });
    await prisma.notification.createMany({
      data: [
        {
          userId: demoUser.id,
          type: "WORKOUT",
          title: "Week 3 Training Ready",
          body: "Your 4-day Upper/Lower & Cricket prep schedule is ready. Log today's workout to track progression.",
          link: "/workout",
        },
        {
          userId: demoUser.id,
          type: "MILESTONE",
          title: "Week 2 Checkpoint Completed",
          body: "You maintained >85% session consistency across your opening phase.",
          link: "/progress",
        },
      ],
    });
  }

  console.log("FORGE FITNESS seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
