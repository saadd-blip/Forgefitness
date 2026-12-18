import { redirect, notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { WorkoutPlayerClient } from "@/components/WorkoutPlayerClient";

export default async function WorkoutSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const [session, previousPerformance, exerciseDetails] = await Promise.all([
    prisma.workoutSession.findFirst({
      where: { id, userId: user.id },
      include: { sets: { orderBy: { setNumber: "asc" } } },
    }),
    prisma.exercisePerformance.findMany({
      where: { userId: user.id },
      orderBy: { recordedAt: "desc" },
      take: 40,
    }),
    prisma.exercise.findMany({
      where: { isPublished: true },
      select: {
        id: true,
        name: true,
        muscleGroup: true,
        equipment: true,
        instructionsJson: true,
        commonMistakesJson: true,
        safetyConsiderations: true,
      },
    }),
  ]);

  if (!session) notFound();

  return (
    <AppShell
      user={user}
      title={session.title}
      subtitle="Interactive workout logger, rest timer, substitutions, and progressive overload evaluation"
    >
      <WorkoutPlayerClient
        session={session}
        previousPerformance={previousPerformance}
        exerciseDetails={exerciseDetails}
      />
    </AppShell>
  );
}
