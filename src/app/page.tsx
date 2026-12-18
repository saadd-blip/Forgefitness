import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Activity,
  Utensils,
  LineChart,
  CalendarClock,
  Trophy,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { getSessionUser } from "@/lib/auth";
import { GOAL_PROFILES } from "@/lib/workout-engine";

export default async function HomePage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171A19]">
      <PublicNavbar isAuthenticated={Boolean(user)} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#E6E9E5] bg-[#171A19] text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#E6E9E5]">
                <span className="h-2 w-2 rounded-full bg-[#286B52]" />
                PERSONALIZED FITNESS OPERATING PLATFORM
              </div>
              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                Build your strength.
                <br />
                <span className="text-[#4CA884]">Shape your journey.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#C9CFC9] sm:text-lg">
                FORGE FITNESS connects your personal assessment, structured
                training splits, progressive overload, nutrition calculations,
                and real performance tracking into one disciplined system.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#194735]"
                >
                  {user ? "Open My Dashboard" : "Start Fitness Assessment"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Explore Programming Logic
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
                <div>
                  <p className="text-2xl font-extrabold text-white">4</p>
                  <p className="mt-1 text-xs text-[#A3AAA4]">
                    Adaptable Goal Profiles
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white">4–52 wk</p>
                  <p className="mt-1 text-xs text-[#A3AAA4]">
                    Phased Milestone Plans
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white">100%</p>
                  <p className="mt-1 text-xs text-[#A3AAA4]">
                    Real Logged Analytics
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[#232725]">
                <Image
                  src="/images/hero-athlete.jpg"
                  alt="Athlete preparing a barbell lift in a sunlit architectural gym"
                  width={960}
                  height={540}
                  priority
                  className="h-[340px] w-full object-cover sm:h-[420px]"
                />
                <div className="grid grid-cols-2 gap-3 border-t border-white/10 bg-[#171A19]/95 p-4 text-xs">
                  <div className="rounded border border-white/10 bg-white/5 p-3">
                    <p className="font-semibold text-[#4CA884]">
                      Structured Engine
                    </p>
                    <p className="mt-1 text-[#C9CFC9]">
                      Splits adapt to schedule, equipment &amp; injury flags.
                    </p>
                  </div>
                  <div className="rounded border border-white/10 bg-white/5 p-3">
                    <p className="font-semibold text-[#4CA884]">
                      Safety Guardrails
                    </p>
                    <p className="mt-1 text-[#C9CFC9]">
                      Realistic targets—no crash diets or guaranteed hype.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Connected Architecture Strip */}
        <section className="border-b border-[#E6E9E5] bg-[#F4F5F2] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
                ONE CONNECTED SYSTEM
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#171A19] sm:text-3xl">
                Built around real training logic, not generic chatbot replies.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Activity,
                  title: "1. Multi-Step Assessment",
                  desc: "Captures experience, environment, schedule, disliked lifts, and medical/injury safety flags.",
                },
                {
                  icon: CalendarClock,
                  title: "2. Phased Programming",
                  desc: "Selects Full Body, Upper/Lower, PPL, or Athletic splits across 4 to 52-week milestones.",
                },
                {
                  icon: Utensils,
                  title: "3. Precision Nutrition",
                  desc: "Mifflin-St Jeor energy estimates with whole-food, vegetarian, vegan, and Pakistani options.",
                },
                {
                  icon: LineChart,
                  title: "4. Progressive Overload",
                  desc: "Evaluates logged reps, RPE, and fatigue before recommending load increases or deloads.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-lg border border-[#E6E9E5] bg-white p-6"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#F4F5F2] text-[#286B52]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#171A19]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Four Primary Goal Profiles */}
        <section className="border-b border-[#E6E9E5] bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
                  GOAL PROFILES
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#171A19]">
                  Four primary training pathways. Combine freely.
                </h2>
              </div>
              <Link
                href="/goals"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#286B52] hover:text-[#194735]"
              >
                Compare all goal profiles <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {Object.values(GOAL_PROFILES).map((profile) => (
                <div
                  key={profile.key}
                  className="flex flex-col justify-between rounded-lg border border-[#E6E9E5] bg-[#F4F5F2]/60 p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold tracking-wider text-[#286B52] uppercase">
                        {profile.subtitle}
                      </span>
                      <span className="rounded border border-[#E6E9E5] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#171A19]">
                        {profile.repRange} reps
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl font-extrabold text-[#171A19]">
                      {profile.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
                      {profile.description}
                    </p>
                    <ul className="mt-5 space-y-2">
                      {profile.pillars.map((pillar) => (
                        <li
                          key={pillar}
                          className="flex items-start gap-2.5 text-sm text-[#171A19]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#286B52]" />
                          <span>{pillar}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 border-t border-[#E6E9E5] pt-4">
                    <Link
                      href="/signup"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171A19] hover:text-[#286B52]"
                    >
                      Configure {profile.title} plan{" "}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Editorial Feature Triplet */}
        <section className="border-b border-[#E6E9E5] bg-[#F4F5F2] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-3">
              <article className="overflow-hidden rounded-lg border border-[#E6E9E5] bg-white">
                <Image
                  src="/images/strength-training.jpg"
                  alt="Controlled unilateral strength training in minimalist studio"
                  width={640}
                  height={480}
                  className="h-56 w-full object-cover"
                />
                <div className="p-6">
                  <p className="text-xs font-bold tracking-wider text-[#286B52] uppercase">
                    Workout Programming
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-[#171A19]">
                    Live Workout Player &amp; Smart Substitutions
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
                    Log sets, reps, weight, and RPE alongside previous session
                    benchmarks. Swap equipment-constrained lifts in one click.
                  </p>
                  <Link
                    href="/exercises"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#286B52]"
                  >
                    Browse Exercise Library <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>

              <article className="overflow-hidden rounded-lg border border-[#E6E9E5] bg-white">
                <Image
                  src="/images/nutrition-editorial.jpg"
                  alt="High protein whole food meal with chicken, basmati rice, daal, yogurt, and roti"
                  width={640}
                  height={480}
                  className="h-56 w-full object-cover"
                />
                <div className="p-6">
                  <p className="text-xs font-bold tracking-wider text-[#286B52] uppercase">
                    Nutrition Engine
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-[#171A19]">
                    Balanced, Vegetarian &amp; Pakistani Meal Plans
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
                    Realistic meals built with eggs, chicken, daal, chana, roti,
                    basmati rice, dahi, and budget-friendly swaps.
                  </p>
                  <Link
                    href="/nutrition"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#286B52]"
                  >
                    Explore Nutrition Module <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>

              <article className="overflow-hidden rounded-lg border border-[#E6E9E5] bg-white">
                <Image
                  src="/images/athletic-conditioning.jpg"
                  alt="Athlete performing lateral agility drills on turf"
                  width={640}
                  height={480}
                  className="h-56 w-full object-cover"
                />
                <div className="p-6">
                  <p className="text-xs font-bold tracking-wider text-[#286B52] uppercase">
                    Sports Performance
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-[#171A19]">
                    Cricket, Football, Basketball &amp; Boxing Support
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
                    Supplementary rotational power, acceleration, landing
                    mechanics, and injury-prevention blocks built around your
                    sport.
                  </p>
                  <Link
                    href="/sports"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#286B52]"
                  >
                    View Sports Mode <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Trust, Safety & Demo Access */}
        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-xl border border-[#E6E9E5] bg-[#171A19] p-8 text-white sm:p-12">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#4CA884] uppercase">
                    <ShieldCheck className="h-4 w-4" />
                    CLINICAL SAFETY &amp; PRIVACY STANDARDS
                  </div>
                  <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                    Honest fitness technology without unrealistic promises.
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#C9CFC9]">
                    FORGE separates target milestones from guaranteed outcomes,
                    screens for injuries, pregnancy, youth age, and health
                    conditions before programming, and protects private progress
                    photos behind strict owner-only authorization.
                  </p>
                </div>
                <div className="flex flex-col gap-3 lg:col-span-4">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#286B52] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#194735]"
                  >
                    Create Free Account <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    <Trophy className="h-4 w-4 text-[#4CA884]" />
                    Explore Demo Athlete Account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
