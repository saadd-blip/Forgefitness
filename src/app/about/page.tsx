import Link from "next/link";
import { ShieldCheck, Cpu, Lock, ArrowRight } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { getSessionUser } from "@/lib/auth";

export default async function AboutPage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171A19]">
      <PublicNavbar isAuthenticated={Boolean(user)} />

      <main className="flex-1">
        <section className="border-b border-[#E6E9E5] bg-[#F4F5F2] py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
              ABOUT FORGE FITNESS
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#171A19] sm:text-4xl">
              Personal fitness needs a structured operating system—not another
              generic template or chatbot.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#747B76]">
              Every individual trains with a different schedule, recovery
              capacity, injury history, equipment environment, and food
              culture. FORGE FITNESS integrates multi-step assessment,
              deterministic exercise programming rules, nutrition calculation,
              and transparent adherence analytics into a single connected platform.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
            <div className="rounded-lg border border-[#E6E9E5] p-6">
              <Cpu className="h-6 w-6 text-[#286B52]" />
              <h2 className="mt-4 text-lg font-bold">Deterministic First</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
                Training splits, volume targets, Mifflin-St Jeor energy
                estimates, and progressive overload decisions run on transparent
                programming rules rather than unpredictable prompt guesswork.
              </p>
            </div>
            <div className="rounded-lg border border-[#E6E9E5] p-6">
              <ShieldCheck className="h-6 w-6 text-[#286B52]" />
              <h2 className="mt-4 text-lg font-bold">Clinical Guardrails</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
                Medical conditions, youth ages, pregnancy, and eating-disorder
                risks automatically disable aggressive targets and surface
                appropriate professional referral guidance.
              </p>
            </div>
            <div className="rounded-lg border border-[#E6E9E5] p-6">
              <Lock className="h-6 w-6 text-[#286B52]" />
              <h2 className="mt-4 text-lg font-bold">Private by Default</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
                Health questionnaires and progress photos belong solely to the
                account owner, backed by private storage, export controls, and
                full account deletion.
              </p>
            </div>
          </div>

          <div className="mx-auto mt-14 max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <Link
              href={user ? "/dashboard" : "/signup"}
              className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-6 py-3 text-sm font-semibold text-white hover:bg-[#194735]"
            >
              Start Your Assessment <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
