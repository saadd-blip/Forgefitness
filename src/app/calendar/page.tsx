import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";
import { CheckCircle2, Clock } from "lucide-react";

export default async function CalendarPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [program, sessions] = await Promise.all([
    prisma.trainingProgram.findFirst({
      where: { userId: user.id, status: "ACTIVE" },
      include: { schedules: { orderBy: { dayIndex: "asc" } } },
    }),
    prisma.workoutSession.findMany({
      where: { userId: user.id },
      orderBy: { scheduledDate: "desc" },
      take: 20,
    }),
  ]);

  const todayIdx = (new Date().getDay() + 6) % 7;

  return (
    <AppShell
      user={user}
      title="Workout Calendar"
      subtitle="Weekly training layout and logged session history"
    >
      <div className="space-y-6">
        <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">
              This Week&apos;s Blueprint ({program?.splitType.replace(/_/g, " ") || "Custom"})
            </h2>
            <Link
              href="/plan"
              className="text-xs font-semibold text-[#286B52] hover:underline"
            >
              Edit Timeline
            </Link>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {(program?.schedules ?? []).map((s) => {
              const isToday = s.dayIndex === todayIdx;
              return (
                <div
                  key={s.id}
                  className={`rounded-lg border p-4 ${
                    isToday
                      ? "border-[#286B52] bg-[#F4F5F2]"
                      : "border-[#E6E9E5] bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-[#286B52]">
                      {s.dayOfWeek}
                    </span>
                    {isToday && (
                      <span className="rounded bg-[#286B52] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        TODAY
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-bold text-[#171A19]">
                    {s.sessionTitle}
                  </p>
                  <p className="mt-1 text-xs text-[#747B76]">
                    {s.isRestDay ? "Rest / Mobility" : `~${s.estimatedMinutes} min`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
          <h2 className="text-base font-bold">Recorded Sessions</h2>
          {sessions.length === 0 ? (
            <p className="mt-4 text-sm text-[#747B76]">
              No workouts logged yet. Start today&apos;s session from Workout Player.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E6E9E5]">
              {sessions.map((sess) => (
                <Link
                  key={sess.id}
                  href={`/workout/${sess.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 hover:bg-[#F4F5F2]/60 px-2 rounded"
                >
                  <div className="flex items-center gap-3">
                    {sess.status === "COMPLETED" ? (
                      <CheckCircle2 className="h-4 w-4 text-[#286B52]" />
                    ) : (
                      <Clock className="h-4 w-4 text-[#747B76]" />
                    )}
                    <div>
                      <p className="text-sm font-bold text-[#171A19]">
                        {sess.title}
                      </p>
                      <p className="text-xs text-[#747B76]">
                        {sess.scheduledDate.toISOString().slice(0, 10)} · Week{" "}
                        {sess.weekNumber}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-semibold text-[#171A19]">
                      {Math.round(sess.totalVolumeKg)} kg volume
                    </p>
                    <p className="text-[#747B76]">
                      {sess.durationMinutes ? `${sess.durationMinutes} min` : sess.status}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
