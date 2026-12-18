import { prisma } from "./prisma";

export interface CoachContext {
  userName: string;
  goal: string;
  experience: string;
  environment: string;
  daysPerWeek: number;
  safetyReferralRequired: boolean;
  safetyNotes: string | null;
  activeProgramTitle: string | null;
  activeProgramSplit: string | null;
  currentWeek: number | null;
  durationWeeks: number | null;
  todaySessionTitle: string | null;
  recentSessions: Array<{
    title: string;
    date: string;
    status: string;
    volumeKg: number;
    durationMinutes: number | null;
  }>;
  nutritionTargets: {
    targetCalories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    dietType: string;
  } | null;
  todayFoodSummary: {
    calories: number;
    proteinG: number;
    entriesCount: number;
  };
  latestWeightKg: number | null;
}

export async function gatherVerifiedUserContext(
  userId: string
): Promise<CoachContext> {
  const today = new Date().toISOString().slice(0, 10);
  const [
    user,
    program,
    sessions,
    nutritionPlan,
    todayFoods,
    latestProgress,
  ] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    }),
    prisma.trainingProgram.findFirst({
      where: { userId, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      include: { schedules: true },
    }),
    prisma.workoutSession.findMany({
      where: { userId },
      orderBy: { scheduledDate: "desc" },
      take: 5,
    }),
    prisma.nutritionPlan.findUnique({ where: { userId } }),
    prisma.foodLog.findMany({ where: { userId, logDate: today } }),
    prisma.progressRecord.findFirst({
      where: { userId, weightKg: { not: null } },
      orderBy: { recordDate: "desc" },
    }),
  ]);

  const dayIndex = (new Date().getDay() + 6) % 7; // Mon=0..Sun=6
  const todaySchedule = program?.schedules.find(
    (s) => s.dayIndex === dayIndex
  );

  return {
    userName: user?.name ?? "Athlete",
    goal: user?.profile?.primaryGoal ?? "MUSCLE_BUILDING",
    experience: user?.profile?.experienceLevel ?? "BEGINNER",
    environment: user?.profile?.trainingEnvironment ?? "COMMERCIAL_GYM",
    daysPerWeek: user?.profile?.daysPerWeek ?? 4,
    safetyReferralRequired: Boolean(user?.profile?.safetyReferralRequired),
    safetyNotes: user?.profile?.safetyNotes ?? null,
    activeProgramTitle: program?.title ?? null,
    activeProgramSplit: program?.splitType ?? null,
    currentWeek: program?.currentWeek ?? null,
    durationWeeks: program?.durationWeeks ?? null,
    todaySessionTitle: todaySchedule?.sessionTitle ?? null,
    recentSessions: sessions.map((s) => ({
      title: s.title,
      date: s.scheduledDate.toISOString().slice(0, 10),
      status: s.status,
      volumeKg: Math.round(s.totalVolumeKg),
      durationMinutes: s.durationMinutes,
    })),
    nutritionTargets: nutritionPlan
      ? {
          targetCalories: nutritionPlan.targetCalories,
          proteinGrams: nutritionPlan.proteinGrams,
          carbsGrams: nutritionPlan.carbsGrams,
          fatGrams: nutritionPlan.fatGrams,
          dietType: nutritionPlan.dietType,
        }
      : null,
    todayFoodSummary: {
      calories: todayFoods.reduce((sum, f) => sum + f.calories, 0),
      proteinG: Math.round(todayFoods.reduce((sum, f) => sum + f.proteinG, 0)),
      entriesCount: todayFoods.length,
    },
    latestWeightKg: latestProgress?.weightKg ?? user?.profile?.weightKg ?? null,
  };
}

const MEDICAL_OR_UNSAFE_REGEX =
  /\b(diagnose|prescription|medication|steroid|sarms|tren|insulin|cure|chest pain|fainting|starve|crash diet|500 calories|guarantee|10kg in 2 weeks)\b/i;

async function generateFallbackResponse(
  prompt: string,
  ctx: CoachContext
): Promise<string> {
  const lower = prompt.toLowerCase();

  if (MEDICAL_OR_UNSAFE_REGEX.test(lower)) {
    return [
      "I cannot diagnose medical conditions, prescribe medications or performance-enhancing substances, endorse extreme crash diets, or guarantee specific physique outcomes.",
      ctx.safetyReferralRequired
        ? "Your profile also indicates a safety/clinical flag — please consult a qualified physician, physical therapist, or registered dietitian for personalized medical clearance."
        : "For medical symptoms (such as chest pain, dizziness, or sharp joint pain) or aggressive weight-loss questions, please seek evaluation from a qualified healthcare professional.",
    ].join("\n\n");
  }

  // Exercise alternative lookup grounded in Exercise DB
  if (
    lower.includes("alternative") ||
    lower.includes("substitute") ||
    lower.includes("replace") ||
    lower.includes("swap") ||
    lower.includes("explain") ||
    lower.includes("form") ||
    lower.includes("how to do")
  ) {
    const exercises = await prisma.exercise.findMany({
      where: { isPublished: true },
      take: 80,
    });
    const matched = exercises.find(
      (ex) =>
        lower.includes(ex.name.toLowerCase()) ||
        lower.includes(ex.slug.replace(/-/g, " "))
    );
    if (matched) {
      let alts: string[] = [];
      let instructions: string[] = [];
      try {
        alts = JSON.parse(matched.alternativesJson);
      } catch {}
      try {
        instructions = JSON.parse(matched.instructionsJson);
      } catch {}

      return [
        `**${matched.name}** (${matched.primaryMuscle} — ${matched.equipment}, ${matched.difficulty})`,
        instructions.length
          ? `**Execution Cues:** ${instructions.slice(0, 3).join(" ")}`
          : `**Technique Notes:** ${matched.techniqueNotes}`,
        `**Safety:** ${matched.safetyConsiderations}`,
        alts.length
          ? `**Verified Alternatives:** ${alts.join(", ")}`
          : "You can swap this directly inside your active Workout Player for any movement targeting the same muscle group.",
      ].join("\n\n");
    }
  }

  if (
    lower.includes("nutrition") ||
    lower.includes("diet") ||
    lower.includes("calorie") ||
    lower.includes("protein") ||
    lower.includes("meal") ||
    lower.includes("food") ||
    lower.includes("roti") ||
    lower.includes("daal")
  ) {
    if (!ctx.nutritionTargets) {
      return "You do not have a generated nutrition plan yet. Complete your Fitness Assessment or open the Nutrition Planner to compute your Mifflin-St Jeor energy and macro estimates.";
    }
    const remainingKcal =
      ctx.nutritionTargets.targetCalories - ctx.todayFoodSummary.calories;
    const remainingProt =
      ctx.nutritionTargets.proteinGrams - ctx.todayFoodSummary.proteinG;

    return [
      `**Your Current Nutrition Estimate (${ctx.nutritionTargets.dietType}):** ~${ctx.nutritionTargets.targetCalories} kcal/day · ${ctx.nutritionTargets.proteinGrams}g protein · ${ctx.nutritionTargets.carbsGrams}g carbs · ${ctx.nutritionTargets.fatGrams}g fat.`,
      ctx.todayFoodSummary.entriesCount > 0
        ? `**Today's Recorded Intake:** ${ctx.todayFoodSummary.calories} kcal and ${ctx.todayFoodSummary.proteinG}g protein across ${ctx.todayFoodSummary.entriesCount} logged item(s). Remaining estimate: ~${Math.max(0, remainingKcal)} kcal and ~${Math.max(0, remainingProt)}g protein.`
        : "**Today's Log:** No food entries logged yet today. Use the Meal Tracker to log whole-food options like eggs, chicken tikka, daal, chana, basmati rice, or whole-wheat roti.",
      "Note: Calorie and macro targets are structured estimates. Prioritize consistent protein across meals and sustainable habits.",
    ].join("\n\n");
  }

  if (
    lower.includes("progress") ||
    lower.includes("summary") ||
    lower.includes("history") ||
    lower.includes("volume") ||
    lower.includes("weight")
  ) {
    const completed = ctx.recentSessions.filter(
      (s) => s.status === "COMPLETED"
    );
    return [
      `**Progress Summary for ${ctx.userName}:**`,
      ctx.latestWeightKg
        ? `- Latest recorded weight: **${ctx.latestWeightKg} kg**`
        : "- Weight: No weight logs recorded yet.",
      completed.length > 0
        ? `- Recent completed workouts (${completed.length} shown): ${completed.map((s) => `${s.title} on ${s.date} (${s.volumeKg} kg volume)`).join("; ")}`
        : "- Recent workouts: No completed workout sessions recorded yet. Start today's session in Workout Player to begin tracking progressive overload.",
      "- Recommendation: Focus on weekly adherence first; FORGE automatically evaluates RPE and target reps before suggesting weight increments.",
    ].join("\n");
  }

  if (
    lower.includes("recovery") ||
    lower.includes("sore") ||
    lower.includes("tired") ||
    lower.includes("fatigue") ||
    lower.includes("deload")
  ) {
    return [
      "**Recovery & Fatigue Guidance:**",
      `- Your current ${ctx.daysPerWeek}-day schedule includes ${7 - ctx.daysPerWeek} recovery/mobility days per week.`,
      "- If session RPE exceeds 9 or soreness limits range of motion, hold your current working weights steady rather than adding load, sleep 7-9 hours, and hit your daily protein and hydration estimates.",
      "- If fatigue persists across 2+ consecutive sessions, take a planned deload (~15% lighter loads, 1-2 sets fewer per movement).",
    ].join("\n");
  }

  // Default plan & today overview
  return [
    `**FORGE Coach Overview for ${ctx.userName}**`,
    `- **Goal & Profile:** ${ctx.goal.replace(/_/g, " ")} · ${ctx.experience.replace(/_/g, " ")} · ${ctx.environment.replace(/_/g, " ")}`,
    ctx.activeProgramTitle
      ? `- **Active Program:** ${ctx.activeProgramTitle} (${ctx.activeProgramSplit?.replace(/_/g, " ")}) — Week ${ctx.currentWeek ?? 1} of ${ctx.durationWeeks ?? 12}`
      : "- **Active Program:** Not generated yet — complete Onboarding or visit My Plan to build your schedule.",
    ctx.todaySessionTitle
      ? `- **Today's Schedule:** ${ctx.todaySessionTitle}`
      : "- **Today's Schedule:** Open Workout Calendar to view your weekly layout.",
    ctx.nutritionTargets
      ? `- **Daily Nutrition Estimate:** ~${ctx.nutritionTargets.targetCalories} kcal (${ctx.nutritionTargets.proteinGrams}g P / ${ctx.nutritionTargets.carbsGrams}g C / ${ctx.nutritionTargets.fatGrams}g F)`
      : "",
    "\nAsk me to explain any exercise, suggest injury-safe alternatives, review your logged nutrition/workout progress, or adjust recovery strategy.",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function generateAiCoachReply(
  userId: string,
  userMessage: string
): Promise<{ reply: string; providerUsed: string }> {
  const ctx = await gatherVerifiedUserContext(userId);
  const config = await prisma.aiConfiguration.findUnique({
    where: { id: "default" },
  });

  if (MEDICAL_OR_UNSAFE_REGEX.test(userMessage)) {
    return {
      reply: await generateFallbackResponse(userMessage, ctx),
      providerUsed: "SAFETY_GUARDRAIL",
    };
  }

  const provider = config?.provider ?? process.env.AI_PROVIDER ?? "FALLBACK";

  // Attempt OpenAI if explicitly configured and key exists server-side
  if (
    provider === "OPENAI" &&
    config?.isEnabled !== false &&
    process.env.OPENAI_API_KEY
  ) {
    try {
      const systemPrompt = `${config?.systemSafetyPrompt || "You are FORGE FITNESS AI Coach."}
Rules: Never diagnose medical conditions, never prescribe drugs, never promise physique outcomes, never invent workout/nutrition history not present in context.
Verified User Context JSON: ${JSON.stringify(ctx)}`;

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: config?.modelName || "gpt-4o-mini",
          temperature: config?.temperature ?? 0.4,
          max_tokens: config?.maxTokens ?? 650,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
        }),
        signal: AbortSignal.timeout(12_000),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (typeof text === "string" && text.trim()) {
          return { reply: text.trim(), providerUsed: "OPENAI" };
        }
      }
    } catch {
      // Graceful fallback
    }
  }

  // Attempt Gemini if explicitly configured and key exists server-side
  if (
    provider === "GEMINI" &&
    config?.isEnabled !== false &&
    process.env.GEMINI_API_KEY
  ) {
    try {
      const model = config?.modelName || "gemini-2.0-flash";
      const systemPrompt = `${config?.systemSafetyPrompt || "You are FORGE FITNESS AI Coach."}
Verified User Context JSON: ${JSON.stringify(ctx)}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemPrompt}\n\nUser question: ${userMessage}` }],
              },
            ],
            generationConfig: {
              temperature: config?.temperature ?? 0.4,
              maxOutputTokens: config?.maxTokens ?? 650,
            },
          }),
          signal: AbortSignal.timeout(12_000),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === "string" && text.trim()) {
          return { reply: text.trim(), providerUsed: "GEMINI" };
        }
      }
    } catch {
      // Graceful fallback
    }
  }

  return {
    reply: await generateFallbackResponse(userMessage, ctx),
    providerUsed: "STRUCTURED_FALLBACK",
  };
}
