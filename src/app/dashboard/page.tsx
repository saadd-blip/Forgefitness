import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import {
  Play,
  Utensils,
  Scale,
  ClipboardList,
  TrendingUp,
  Bot,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.profile?.onboardingCompleted && user.role !== "ADMIN") {
    redirect("/onboarding");
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [
    program,
    nutritionPlan,
    todayFoods,
    completedLast7,
    latestWeight,
    recentPerf,
    upcomingMilestones,
  ] = await Promise.all([
    prisma.trainingProgram.findFirst({
      where: { userId: user.id, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      include: { schedules: { orderBy: { dayIndex: "asc" } } },
    }),
    prisma.nutritionPlan.findUnique({ where: { userId: user.id } }),
    prisma.foodLog.findMany({ where: { userId: user.id, logDate: todayStr } }),
    prisma.workoutSession.count({
      where: {
        userId: user.id,
        status: "COMPLETED",
        completedAt: { gte: weekAgo },
      },
    }),
    prisma.progressRecord.findFirst({
      where: { userId: user.id, weightKg: { not: null } },
      orderBy: { recordDate: "desc" },
    }),
    prisma.exercisePerformance.findFirst({
      where: { userId: user.id },
      orderBy: { recordedAt: "desc" },
    }),
    prisma.transformationMilestone.findMany({
      where: { userId: user.id, status: "UPCOMING" },
      orderBy: { weekNumber: "asc" },
      take: 3,
    }),
  ]);

  const dayIdx = (new Date().getDay() + 6) % 7;
  const todaySchedule =
    program?.schedules.find((s) => s.dayIndex === dayIdx) ??
    program?.schedules.find((s) => !s.isRestDay) ??
    null;

  let todayExercises: Array<{ name: string; sets: number; reps: string }> = [];
  if (todaySchedule?.exercisesJson) {
    try {
      todayExercises = JSON.parse(todaySchedule.exercisesJson);
    } catch {}
  }

  const targetWorkouts = user.profile?.daysPerWeek ?? 4;
  const consistencyPct = Math.min(
    100,
    Math.round((completedLast7 / Math.max(1, targetWorkouts)) * 100)
  );
  const loggedCalories = todayFoods.reduce((s, f) => s + f.calories, 0);
  const loggedProtein = Math.round(
    todayFoods.reduce((s, f) => s + f.proteinG, 0)
  );

  // Actionable insights grounded strictly in real recorded data
  const insights: string[] = [];
  if (completedLast7 === 0) {
    insights.push(
      "No workouts completed in the past 7 days. Launch today's session to establish your baseline performance."
    );
  } else {
    insights.push(
      `Weekly consistency is at ${consistencyPct}% (${completedLast7}/${targetWorkouts} sessions completed in the last 7 days).`
    );
  }
  if (nutritionPlan) {
    const protGap = nutritionPlan.proteinGrams - loggedProtein;
    if (todayFoods.length === 0) {
      insights.push(
        `No meals logged yet today. Target estimate is ~${nutritionPlan.targetCalories} kcal with ${nutritionPlan.proteinGrams}g protein.`
      );
    } else if (protGap > 20) {
      insights.push(
        `You've logged ${loggedProtein}g protein today (~${protGap}g remaining toward your ${nutritionPlan.proteinGrams}g estimate).`
      );
    } else {
      insights.push(
        `Protein intake is closely aligned today (${loggedProtein}g logged vs ~${nutritionPlan.proteinGrams}g target).`
      );
    }
  }
  if (recentPerf) {
    insights.push(
      `Latest lift benchmark (${recentPerf.exerciseName}: ${recentPerf.bestWeightKg} kg × ${recentPerf.bestReps}): ${recentPerf.recommendation}`
    );
  }

  return (
    <AppShell
      user={user}
      title={`Welcome back, ${user.name.split(" ")[0]}`}
      subtitle={`Active Goal: ${
        user.profile?.primaryGoal?.replace(/_/g, " ") || "Personalized Fitness"
      }${program ? ` · Week ${program.currentWeek} of ${program.durationWeeks}` : ""}`}
    >
      <div className="space-y-6">
        {user.profile?.safetyReferralRequired && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <strong>Clinical Safety Flag Active:</strong> Your plan excludes
              contraindicated movements and aggressive calorie deficits. Consult
              your healthcare provider for personalized medical guidance.
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { href: "/workout", label: "Start Workout", icon: Play, primary: true },
            { href: "/meal-tracker", label: "Log Food", icon: Utensils },
            { href: "/progress", label: "Record Weight", icon: Scale },
            { href: "/plan", label: "View Plan", icon: ClipboardList },
            { href: "/progress", label: "Update Progress", icon: TrendingUp },
            { href: "/assistant", label: "Ask Assistant", icon: Bot },
          ].map((qa) => {
            const Icon = qa.icon;
            return (
              <Link
                key={qa.label}
                href={qa.href}
                className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-xs font-semibold transition-colors ${
                  qa.primary
                    ? "border-[#286B52] bg-[#286B52] text-white hover:bg-[#194735]"
                    : "border-[#E6E9E5] bg-white text-[#171A19] hover:bg-[#F4F5F2]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{qa.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Today's Workout */}
          <div className="rounded-lg border border-[#E6E9E5] bg-white p-6 lg:col-span-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-wider text-[#286B52] uppercase">
                  TODAY&apos;S SESSION
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[#171A19]">
                  {todaySchedule
                    ? todaySchedule.sessionTitle
                    : "Complete Assessment to Generate"}
                </h2>
                <p className="mt-1 text-xs text-[#747B76]">
                  {todaySchedule
                    ? todaySchedule.isRestDay
                      ? "Scheduled recovery & light mobility day (~20 min)"
                      : `${todayExercises.length} exercises · ~${todaySchedule.estimatedMinutes} min`
                    : ""}
                </p>
              </div>
              <Link
                href="/workout"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#286B52] px-4 py-2 text-xs font-semibold text-white hover:bg-[#194735]"
              >
                <Play className="h-3.5 w-3.5" />
                Start
              </Link>
            </div>

            {todayExercises.length > 0 && (
              <ul className="mt-4 divide-y divide-[#E6E9E5] border-t border-[#E6E9E5]">
                {todayExercises.slice(0, 6).map((ex, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="font-semibold text-[#171A19]">
                      {ex.name}
                    </span>
                    <span className="text-xs text-[#747B76]">
                      {ex.sets} × {ex.reps}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Nutrition Overview & Weekly Consistency */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#171A19]">
                  Nutrition Overview (Today)
                </h3>
                <Link
                  href="/meal-tracker"
                  className="text-xs font-semibold text-[#286B52] hover:underline"
                >
                  Log Food →
                </Link>
              </div>
              {nutritionPlan ? (
                <>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold">
                      {loggedCalories}{" "}
                      <span className="text-xs font-normal text-[#747B76]">
                        / ~{nutritionPlan.targetCalories} kcal
                      </span>
                    </span>
                    <span className="text-xs font-bold text-[#286B52]">
                      {loggedProtein}g / {nutritionPlan.proteinGrams}g P
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full rounded-full bg-[#E6E9E5]">
                    <div
                      className="h-full rounded-full bg-[#286B52]"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (loggedCalories / nutritionPlan.targetCalories) * 100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-[#747B76]">
                    {todayFoods.length} meal item(s) logged today ·{" "}
                    {nutritionPlan.dietType.replace(/_/g, " ")}
                  </p>
                </>
              ) : (
                <p className="mt-3 text-xs text-[#747B76]">
                  Open Nutrition Planner to calculate energy &amp; macro estimates.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#171A19]">
                  Weekly Consistency &amp; Weight
                </h3>
                <Link
                  href="/progress"
                  className="text-xs font-semibold text-[#286B52] hover:underline"
                >
                  Progress →
                </Link>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#747B76]">7-Day Sessions</p>
                  <p className="mt-1 text-xl font-extrabold text-[#286B52]">
                    {completedLast7} / {targetWorkouts}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#747B76]">Latest Weight</p>
                  <p className="mt-1 text-xl font-extrabold text-[#171A19]">
                    {latestWeight?.weightKg ?? user.profile?.weightKg ?? "—"} kg
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Insights & Upcoming Milestones */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-[#E6E9E5] bg-[#171A19] p-6 text-white">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#4CA884] uppercase tracking-wider">
                <Sparkles className="h-4 w-4" />
                Data-Grounded Insights
              </h3>
              <Link
                href="/assistant"
                className="text-xs font-semibold text-[#C9CFC9] hover:text-white"
              >
                Open AI Coach →
              </Link>
            </div>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#E6E9E5]">
              {insights.map((ins, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4CA884]" />
                  <span>{ins}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#171A19]">
                Upcoming Target Milestones
              </h3>
              <Link
                href="/plan"
                className="text-xs font-semibold text-[#286B52] hover:underline"
              >
                All Milestones →
              </Link>
            </div>
            {upcomingMilestones.length === 0 ? (
              <p className="mt-3 text-xs text-[#747B76]">
                All current milestones completed or no active program yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {upcomingMilestones.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] p-3 text-xs"
                  >
                    <p className="font-bold text-[#171A19]">
                      Week {m.weekNumber}: {m.title}
                    </p>
                    <p className="mt-0.5 text-[#747B76]">{m.targetMetric}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
