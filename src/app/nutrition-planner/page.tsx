import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { NutritionPlannerClient } from "@/components/NutritionPlannerClient";

export default async function NutritionPlannerPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const plan = await prisma.nutritionPlan.findUnique({
    where: { userId: user.id },
  });

  return (
    <AppShell
      user={user}
      title="Nutrition Planner"
      subtitle="Mifflin-St Jeor calorie & macro estimates, meal schedules, and Pakistani/whole-food swaps"
    >
      <NutritionPlannerClient plan={plan} />
    </AppShell>
  );
}
