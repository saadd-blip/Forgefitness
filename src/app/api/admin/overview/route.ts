import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (user.role !== "ADMIN") {
    return { error: NextResponse.json({ error: "Forbidden: Admin role required" }, { status: 403 }) };
  }
  return { user };
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth && auth.error) return auth.error;

  const [
    users,
    exercises,
    foods,
    trainingTemplates,
    mealTemplates,
    aiConfig,
    siteContent,
    logs,
    sessionsCount,
    programsCount,
  ] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        profile: {
          select: {
            primaryGoal: true,
            experienceLevel: true,
            onboardingCompleted: true,
            safetyReferralRequired: true,
          },
        },
      },
    }),
    prisma.exercise.findMany({ orderBy: [{ muscleGroup: "asc" }, { name: "asc" }] }),
    prisma.foodItem.findMany({ orderBy: [{ isPakistani: "desc" }, { name: "asc" }] }),
    prisma.trainingTemplate.findMany({ orderBy: { name: "asc" } }),
    prisma.mealTemplate.findMany({ orderBy: { name: "asc" } }),
    prisma.aiConfiguration.findUnique({ where: { id: "default" } }),
    prisma.siteContent.findMany({ orderBy: { key: "asc" } }),
    prisma.systemLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.workoutSession.count({ where: { status: "COMPLETED" } }),
    prisma.trainingProgram.count({ where: { status: "ACTIVE" } }),
  ]);

  return NextResponse.json({
    metrics: {
      totalUsers: users.length,
      activePrograms: programsCount,
      completedWorkouts: sessionsCount,
      totalExercises: exercises.length,
      totalFoods: foods.length,
    },
    users,
    exercises,
    foods,
    trainingTemplates,
    mealTemplates,
    aiConfig,
    siteContent,
    logs,
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth && auth.error) return auth.error;

  const body = await req.json();
  const section = String(body?.section || "");

  if (section === "USER" && body.userId) {
    const role = body.role === "ADMIN" ? "ADMIN" : "USER";
    const status = body.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE";
    const updated = await prisma.user.update({
      where: { id: String(body.userId) },
      data: { role, status },
      select: { id: true, email: true, role: true, status: true },
    });
    await prisma.systemLog.create({
      data: {
        level: "SECURITY",
        category: "ADMIN",
        actorUserId: auth.user.id,
        message: `Updated user ${updated.email} -> role=${role}, status=${status}`,
      },
    });
    return NextResponse.json({ updated });
  }

  if (section === "AI_CONFIG") {
    const provider = ["FALLBACK", "OPENAI", "GEMINI"].includes(body.provider)
      ? body.provider
      : "FALLBACK";
    const updated = await prisma.aiConfiguration.upsert({
      where: { id: "default" },
      update: {
        provider,
        modelName: sanitizeText(String(body.modelName || "forge-structured-coach-v1"), 80),
        temperature: Math.min(1, Math.max(0, Number(body.temperature ?? 0.4))),
        maxTokens: Math.min(2000, Math.max(100, Number(body.maxTokens ?? 700))),
        systemSafetyPrompt: sanitizeText(String(body.systemSafetyPrompt || ""), 1000),
        isEnabled: Boolean(body.isEnabled ?? true),
      },
      create: {
        id: "default",
        provider,
        modelName: sanitizeText(String(body.modelName || "forge-structured-coach-v1"), 80),
        temperature: Number(body.temperature ?? 0.4),
        maxTokens: Number(body.maxTokens ?? 700),
        systemSafetyPrompt: sanitizeText(String(body.systemSafetyPrompt || ""), 1000),
        isEnabled: Boolean(body.isEnabled ?? true),
      },
    });
    return NextResponse.json({ updated });
  }

  if (section === "SITE_CONTENT" && body.key) {
    const updated = await prisma.siteContent.upsert({
      where: { key: String(body.key) },
      update: {
        title: sanitizeText(String(body.title || ""), 160),
        body: sanitizeText(String(body.body || ""), 1200),
      },
      create: {
        key: sanitizeText(String(body.key), 60),
        title: sanitizeText(String(body.title || ""), 160),
        body: sanitizeText(String(body.body || ""), 1200),
        category: sanitizeText(String(body.category || "MARKETING"), 40),
      },
    });
    return NextResponse.json({ updated });
  }

  if (section === "EXERCISE_MEDIA" && body.exerciseId) {
    const updated = await prisma.exercise.update({
      where: { id: String(body.exerciseId) },
      data: {
        mediaType: ["DIAGRAM", "IMAGE", "VIDEO"].includes(body.mediaType)
          ? body.mediaType
          : "DIAGRAM",
        mediaUrl: body.mediaUrl ? String(body.mediaUrl).slice(0, 300) : null,
        isPublished: body.isPublished !== undefined ? Boolean(body.isPublished) : true,
      },
    });
    return NextResponse.json({ updated });
  }

  return NextResponse.json({ error: "Unsupported admin action" }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth && auth.error) return auth.error;

  const body = await req.json();
  const section = String(body?.section || "");

  if (section === "EXERCISE") {
    const name = sanitizeText(String(body.name || ""), 100);
    if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const created = await prisma.exercise.create({
      data: {
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        name,
        muscleGroup: String(body.muscleGroup || "CHEST").toUpperCase(),
        primaryMuscle: sanitizeText(String(body.primaryMuscle || name), 80),
        equipment: String(body.equipment || "DUMBBELL").toUpperCase(),
        difficulty: String(body.difficulty || "BEGINNER").toUpperCase(),
        category: String(body.category || "COMPOUND").toUpperCase(),
        instructionsJson: JSON.stringify([sanitizeText(String(body.instruction || "Perform with controlled tempo."), 250)]),
        techniqueNotes: sanitizeText(String(body.techniqueNotes || "Control eccentric phase."), 250),
        safetyConsiderations: sanitizeText(String(body.safetyConsiderations || "Stop if sharp pain occurs."), 250),
      },
    });
    return NextResponse.json({ created });
  }

  if (section === "FOOD") {
    const name = sanitizeText(String(body.name || ""), 100);
    if (!name) return NextResponse.json({ error: "Food name required" }, { status: 400 });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const created = await prisma.foodItem.create({
      data: {
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        name,
        category: String(body.category || "PROTEIN").toUpperCase(),
        isPakistani: Boolean(body.isPakistani ?? true),
        servingLabel: sanitizeText(String(body.servingLabel || "100g"), 60),
        servingGrams: Number(body.servingGrams || 100),
        calories: Math.round(Number(body.calories || 150)),
        proteinG: Number(body.proteinG || 10),
        carbsG: Number(body.carbsG || 15),
        fatG: Number(body.fatG || 5),
        budgetTier: String(body.budgetTier || "LOW").toUpperCase(),
        sourceReference: sanitizeText(String(body.sourceReference || "Admin Reference Entry"), 120),
      },
    });
    return NextResponse.json({ created });
  }

  if (section === "TRAINING_TEMPLATE") {
    const name = sanitizeText(String(body.name || ""), 100);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const created = await prisma.trainingTemplate.create({
      data: {
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        name,
        goalProfile: String(body.goalProfile || "MUSCLE_BUILDING"),
        splitType: String(body.splitType || "UPPER_LOWER"),
        daysPerWeek: Number(body.daysPerWeek || 4),
        experienceLevel: String(body.experienceLevel || "INTERMEDIATE"),
        description: sanitizeText(String(body.description || "Custom split template."), 300),
        structureJson: JSON.stringify(["Day 1", "Day 2", "Rest", "Day 3", "Day 4", "Rest", "Rest"]),
      },
    });
    return NextResponse.json({ created });
  }

  return NextResponse.json({ error: "Unsupported create action" }, { status: 400 });
}
