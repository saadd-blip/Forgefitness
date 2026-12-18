import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ForgeMark } from "@/components/ForgeMark";
import { OnboardingWizard } from "@/components/OnboardingWizard";

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const exercises = await prisma.exercise.findMany({
    where: { isPublished: true },
    orderBy: { name: "asc" },
    select: { name: true },
  });

  return (
    <div className="min-h-screen bg-[#F4F5F2] py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl mb-8 flex items-center justify-between">
        <ForgeMark href="/dashboard" />
        <span className="text-xs font-semibold text-[#747B76]">
          Fitness Assessment · {user.name}
        </span>
      </div>
      <OnboardingWizard
        initialProfile={user.profile}
        exerciseNames={exercises.map((e) => e.name)}
      />
    </div>
  );
}
