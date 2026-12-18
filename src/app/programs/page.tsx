import Link from "next/link";
import { ArrowRight, Calendar, Layers, Repeat } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ProgramsPage() {
  const [user, templates] = await Promise.all([
    getSessionUser(),
    prisma.trainingTemplate.findMany({ where: { isActive: true } }),
  ]);

  const timelines = [
    { weeks: "4 Weeks", focus: "Movement baseline, habit formation, initial strength logs" },
    { weeks: "8 Weeks", focus: "Technique mastery + first progressive overload cycle" },
    { weeks: "12 Weeks", focus: "Full 3-phase transformation block with mid-block deload" },
    { weeks: "16 Weeks", focus: "Sustained hypertrophy, recomposition, or strength peak" },
    { weeks: "6 Months+", focus: "Multi-block periodization with recurring benchmark evaluations" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171A19]">
      <PublicNavbar isAuthenticated={Boolean(user)} />

      <main className="flex-1">
        <section className="border-b border-[#E6E9E5] bg-[#F4F5F2] py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
              TRANSFORMATION PROGRAMMING
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Splits and timelines engineered around your week.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#747B76]">
              Instead of forcing every member into a 6-day gym split, FORGE
              selects Full Body, Upper/Lower, Push/Pull/Legs, 4-Day Hypertrophy,
              Athletic Conditioning, or Home Bodyweight structures from your
              assessment.
            </p>
          </div>
        </section>

        <section className="border-b border-[#E6E9E5] py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold">Time-Based Transformation Durations</h2>
            <p className="mt-1 text-sm text-[#747B76]">
              Milestones represent structured training checkpoints—not guaranteed physical outcomes.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {timelines.map((t) => (
                <div
                  key={t.weeks}
                  className="rounded-lg border border-[#E6E9E5] bg-[#F4F5F2]/50 p-5"
                >
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#286B52]">
                    <Calendar className="h-4 w-4" />
                    {t.weeks}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#747B76]">
                    {t.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold">Reference Training Templates</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {templates.map((tpl) => {
                let days: string[] = [];
                try {
                  days = JSON.parse(tpl.structureJson);
                } catch {}
                return (
                  <div
                    key={tpl.id}
                    className="rounded-lg border border-[#E6E9E5] bg-white p-6"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#286B52]">
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" />
                        {tpl.splitType.replace(/_/g, " ")}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#747B76]">
                        <Repeat className="h-3.5 w-3.5" />
                        {tpl.daysPerWeek} days/wk · {tpl.experienceLevel}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold">{tpl.name}</h3>
                    <p className="mt-2 text-sm text-[#747B76]">{tpl.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {days.map((d, idx) => (
                        <span
                          key={idx}
                          className="rounded border border-[#E6E9E5] bg-[#F4F5F2] px-2.5 py-1 text-xs font-medium text-[#171A19]"
                        >
                          D{idx + 1}: {d}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex justify-center">
              <Link
                href={user ? "/plan" : "/signup"}
                className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-6 py-3 text-sm font-semibold text-white hover:bg-[#194735]"
              >
                Build My Custom Timeline <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
