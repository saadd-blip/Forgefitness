import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { MealTrackerClient } from "@/components/MealTrackerClient";

export default async function MealTrackerPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const today = new Date().toISOString().slice(0, 10);
  const [plan, logs, waterLogs, foods] = await Promise.all([
    prisma.nutritionPlan.findUnique({ where: { userId: user.id } }),
    prisma.foodLog.findMany({
      where: { userId: user.id, logDate: today },
      orderBy: { createdAt: "asc" },
    }),
    prisma.waterLog.findMany({
      where: { userId: user.id, logDate: today },
    }),
    prisma.foodItem.findMany({
      where: { isPublished: true },
      orderBy: [{ isPakistani: "desc" }, { name: "asc" }],
    }),
  ]);

  const waterTotal = waterLogs.reduce((s, w) => s + w.amountMl, 0);

  return (
    <AppShell
      user={user}
      title="Meal & Hydration Tracker"
      subtitle="Log daily meals, Pakistani whole foods, custom entries, and water intake"
    >
      <MealTrackerClient
        date={today}
        plan={plan}
        initialLogs={logs}
        initialWaterMl={waterTotal}
        foods={foods}
      />
    </AppShell>
  );
}
