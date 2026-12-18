import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { Play, CheckCircle2 } from "lucide-react";

export default async function WorkoutHubPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [program, recentSessions] = await Promise.all([
    prisma.trainingProgram.findFirst({
      where: { userId: user.id, status: "ACTIVE" },
      include: { schedules: { orderBy: { dayIndex: "asc" } } },
    }),
    prisma.workoutSession.findMany({
      where: { userId: user.id },
      orderBy: { scheduledDate: "desc" },
      take: 8,
    }),
  ]);

  const todayIdx = (new Date().getDay() + 6) % 7;
  const todaySched =
    program?.schedules.find((s) => s.dayIndex === todayIdx && !s.isRestDay) ||
    program?.schedules.find((s) => !s.isRestDay);

  async function launchTodayAction() {
    "use server";
    const u = await getSessionUser();
    if (!u || !todaySched) return;
    const p = await prisma.trainingProgram.findFirst({
      where: { userId: u.id, status: "ACTIVE" },
    });
    const created = await prisma.workoutSession.create({
      data: {
        userId: u.id,
        programId: p?.id ?? null,
        scheduleId: todaySched.id,
        title: todaySched.sessionTitle,
        weekNumber: p?.currentWeek ?? 1,
        scheduledDate: new Date(),
        status: "IN_PROGRESS",
        exercisesJson: todaySched.exercisesJson,
        startedAt: new Date(),
      },
    });
    redirect(`/workout/${created.id}`);
  }

  return (
    <AppShell
      user={user}
      title="Workout Player"
      subtitle="Launch today's session or resume a logged training session"
    >
      <div className="space-y-6">
        <div className="rounded-lg border border-[#E6E9E5] bg-[#171A19] p-6 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#4CA884] uppercase">
              NEXT RECOMMENDED SESSION
            </p>
            <h2 className="mt-1 text-2xl font-extrabold">
              {todaySched ? todaySched.sessionTitle : "No Active Schedule"}
            </h2>
            <p className="mt-1 text-xs text-[#C9CFC9]">
              {todaySched
                ? `${todaySched.dayOfWeek} · ~${todaySched.estimatedMinutes} min`
                : "Complete onboarding to generate your workouts."}
            </p>
          </div>
          {todaySched ? (
            <form action={launchTodayAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-5 py-3 text-sm font-semibold text-white hover:bg-[#194735]"
              >
                <Play className="h-4 w-4" />
                Launch Workout Player
              </button>
            </form>
          ) : (
            <Link
              href="/onboarding"
              className="rounded-md bg-[#286B52] px-5 py-3 text-sm font-semibold text-white"
            >
              Start Assessment
            </Link>
          )}
        </div>

        <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
          <h3 className="text-base font-bold">Recent Workout Sessions</h3>
          {recentSessions.length === 0 ? (
            <p className="mt-3 text-sm text-[#747B76]">
              No workout sessions recorded yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E6E9E5]">
              {recentSessions.map((s) => (
                <Link
                  key={s.id}
                  href={`/workout/${s.id}`}
                  className="flex items-center justify-between py-3 px-2 rounded hover:bg-[#F4F5F2]"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        s.status === "COMPLETED"
                          ? "text-[#286B52]"
                          : "text-[#747B76]"
                      }`}
                    />
                    <div>
                      <p className="text-sm font-bold">{s.title}</p>
                      <p className="text-xs text-[#747B76]">
                        {s.scheduledDate.toISOString().slice(0, 10)} · {s.status}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#286B52]">
                    Open →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
