import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { getSessionUser } from "@/lib/auth";
import { GOAL_PROFILES } from "@/lib/workout-engine";

export default async function GoalsPage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171A19]">
      <PublicNavbar isAuthenticated={Boolean(user)} />

      <main className="flex-1">
        <section className="border-b border-[#E6E9E5] bg-[#F4F5F2] py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
              TRAINING GOAL PROFILES
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Choose your primary focus—and combine secondary goals.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#747B76]">
              These profiles define programming priorities (rep ranges, volume,
              conditioning, and macro distribution), never rigid body labels or
              unrealistic physique promises.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
            {Object.values(GOAL_PROFILES).map((g, idx) => (
              <div
                key={g.key}
                className="grid gap-6 rounded-lg border border-[#E6E9E5] bg-white p-7 lg:grid-cols-12"
              >
                <div className="lg:col-span-5">
                  <span className="text-xs font-bold tracking-wider text-[#286B52] uppercase">
                    PROFILE 0{idx + 1} · {g.subtitle}
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold">{g.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#747B76]">
                    {g.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded bg-[#F4F5F2] px-3 py-1">
                      Target Reps: {g.repRange}
                    </span>
                    <span className="rounded bg-[#F4F5F2] px-3 py-1">
                      Rest: {g.restRange}
                    </span>
                    <span className="rounded bg-[#F4F5F2] px-3 py-1">
                      Protein Est: {g.proteinMultiplierPerKg} g/kg
                    </span>
                  </div>
                </div>
                <div className="lg:col-span-7 flex flex-col justify-between border-t border-[#E6E9E5] pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-[#747B76] uppercase">
                      Programming &amp; Nutrition Pillars
                    </h3>
                    <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {g.pillars.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#286B52]" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 rounded border border-[#E6E9E5] bg-[#F4F5F2] p-3 text-xs text-[#747B76]">
                      <strong className="text-[#171A19]">Conditioning integration:</strong>{" "}
                      {g.cardioWeeklyNote}
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      href={user ? "/onboarding" : "/signup"}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#286B52] hover:text-[#194735]"
                    >
                      Select {g.title} in Assessment{" "}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
