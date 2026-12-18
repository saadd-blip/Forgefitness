import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { AdminConsoleClient } from "@/components/AdminConsoleClient";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [
    users,
    exercises,
    foods,
    trainingTemplates,
    mealTemplates,
    aiConfig,
    siteContent,
    logs,
    completedWorkouts,
    activePrograms,
  ] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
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
    prisma.exercise.findMany({
      orderBy: [{ muscleGroup: "asc" }, { name: "asc" }],
    }),
    prisma.foodItem.findMany({
      orderBy: [{ isPakistani: "desc" }, { name: "asc" }],
    }),
    prisma.trainingTemplate.findMany({ orderBy: { name: "asc" } }),
    prisma.mealTemplate.findMany({ orderBy: { name: "asc" } }),
    prisma.aiConfiguration.findUnique({ where: { id: "default" } }),
    prisma.siteContent.findMany({ orderBy: { key: "asc" } }),
    prisma.systemLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.workoutSession.count({ where: { status: "COMPLETED" } }),
    prisma.trainingProgram.count({ where: { status: "ACTIVE" } }),
  ]);

  return (
    <AppShell
      user={user}
      title="Admin Console"
      subtitle="Role-protected governance for users, exercises, media, templates, nutrition DB, AI config, and logs"
    >
      <AdminConsoleClient
        metrics={{
          totalUsers: users.length,
          activePrograms,
          completedWorkouts,
          totalExercises: exercises.length,
          totalFoods: foods.length,
        }}
        users={users}
        exercises={exercises}
        foods={foods}
        trainingTemplates={trainingTemplates}
        mealTemplates={mealTemplates}
        aiConfig={aiConfig}
        siteContent={siteContent}
        logs={logs.map((l) => ({
          id: l.id,
          level: l.level,
          category: l.category,
          message: l.message,
          createdAt: l.createdAt.toISOString(),
        }))}
      />
    </AppShell>
  );
}
