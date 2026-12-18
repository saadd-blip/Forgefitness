import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { ShieldAlert, CheckCircle2, RefreshCw } from "lucide-react";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const latestAssessment = await prisma.fitnessAssessment.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const p = user.profile;

  return (
    <AppShell
      user={user}
      title="User Profile & Assessment"
      subtitle="Your training parameters, environment, dietary preferences, and safety profile"
    >
      <div className="space-y-6">
        {p?.safetyReferralRequired && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-xs text-amber-950">
            <div className="flex items-center gap-2 font-bold">
              <ShieldAlert className="h-4 w-4 text-amber-700" />
              Professional Clinical Guidance Flag Active
            </div>
            <p className="mt-1.5 leading-relaxed">
              {latestAssessment?.safetyGuidance ||
                "Your assessment includes a health, age, or pregnancy flag. Aggressive deficits and high-risk loading are restricted."}
            </p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
            <h2 className="text-base font-bold">Athlete Profile</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Name</dt>
                <dd className="font-semibold">{user.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Age / Sex</dt>
                <dd className="font-semibold">
                  {p?.age ?? "—"} yrs · {p?.sex ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Height / Weight</dt>
                <dd className="font-semibold">
                  {p?.heightCm ?? "—"} cm · {p?.weightKg ?? "—"} kg
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Experience</dt>
                <dd className="font-semibold">
                  {p?.experienceLevel?.replace(/_/g, " ") ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Primary Goal</dt>
                <dd className="font-semibold text-[#286B52]">
                  {p?.primaryGoal?.replace(/_/g, " ") ?? "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
            <h2 className="text-base font-bold">Schedule &amp; Nutrition</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Environment</dt>
                <dd className="font-semibold">
                  {p?.trainingEnvironment?.replace(/_/g, " ") ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Weekly Frequency</dt>
                <dd className="font-semibold">
                  {p?.daysPerWeek ?? 4} days × {p?.workoutDurationMin ?? 60} min
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Sport Overlay</dt>
                <dd className="font-semibold">{p?.sportInterest ?? "None"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Diet Preference</dt>
                <dd className="font-semibold">
                  {p?.dietaryType?.replace(/_/g, " ") ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#747B76]">Assessment Status</dt>
                <dd className="inline-flex items-center gap-1 font-semibold text-[#286B52]">
                  <CheckCircle2 className="h-4 w-4" />
                  {p?.onboardingCompleted ? "Completed" : "Pending"}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="flex justify-end">
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#194735]"
          >
            <RefreshCw className="h-4 w-4" />
            Update Assessment &amp; Regenerate Plan
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
