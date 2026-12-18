import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { PlanClient } from "@/components/PlanClient";

export default async function PlanPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const program = await prisma.trainingProgram.findFirst({
    where: { userId: user.id, status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    include: {
      phases: { orderBy: { phaseNumber: "asc" } },
      schedules: { orderBy: { dayIndex: "asc" } },
      milestones: { orderBy: { weekNumber: "asc" } },
    },
  });

  return (
    <AppShell
      user={user}
      title="My Fitness Plan & Transformation Timeline"
      subtitle="Phased periodization, weekly split, recovery strategy, and target milestones"
    >
      <PlanClient program={program} />
    </AppShell>
  );
}
