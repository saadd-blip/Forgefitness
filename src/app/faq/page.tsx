import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { getSessionUser } from "@/lib/auth";

const FAQS = [
  {
    q: "How does FORGE FITNESS build my workout program?",
    a: "During onboarding, FORGE captures your primary/secondary goals, training experience, available days, session duration, equipment environment (full gym, home gym, minimal, or bodyweight), preferred/disliked lifts, and injury flags. Our deterministic programming engine selects an appropriate split (Full Body, Upper/Lower, PPL, 4-Day Hypertrophy, Athletic Conditioning, or Bodyweight) and filters out contraindicated exercises.",
  },
  {
    q: "Does FORGE promise a specific body transformation in 12 weeks?",
    a: "No. FORGE distinguishes target milestones (consistency, volume progression, checkpoint reviews) from guaranteed outcomes. Actual physical changes depend on consistency, genetics, sleep, recovery, and nutrition adherence.",
  },
  {
    q: "How are calories and Pakistani food macros calculated?",
    a: "Energy targets use the Mifflin-St Jeor BMR equation multiplied by your activity level and bounded safely (no extreme deficits). Food items—including eggs, chicken tikka/karahi, daal, chana, basmati rice, whole-wheat roti, dahi, fish, and nuts—are grounded in USDA FoodData Central and standard food composition reference averages and clearly marked as estimates.",
  },
  {
    q: "What happens if I report an injury, medical condition, pregnancy, or under-18 age?",
    a: "Our safety screening automatically flags higher-risk circumstances, disables aggressive caloric deficits or intense load prescriptions, removes contraindicated movements, and provides clear guidance to consult a qualified physician, physical therapist, or registered dietitian.",
  },
  {
    q: "Are my progress photos private?",
    a: "Yes. Progress photos are never stored in public folders or exposed via public URLs. They are stored privately and streamed strictly through an authenticated owner-only route requiring your active session.",
  },
  {
    q: "Does the AI Assistant work without an external API key?",
    a: "Yes. FORGE supports OpenAI and Gemini via server-side environment variables, and automatically falls back to a deterministic, context-grounded coaching engine anchored to your real workout and nutrition records.",
  },
];

export default async function FaqPage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171A19]">
      <PublicNavbar isAuthenticated={Boolean(user)} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
          METHODOLOGY &amp; FAQ
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          Frequently Asked Questions
        </h1>
        <div className="mt-8 divide-y divide-[#E6E9E5] border-y border-[#E6E9E5]">
          {FAQS.map((item) => (
            <div key={item.q} className="py-6">
              <h2 className="text-base font-bold text-[#171A19]">{item.q}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
                {item.a}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-lg border border-[#E6E9E5] bg-[#F4F5F2] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-base font-bold">Still have a question?</h3>
            <p className="text-xs text-[#747B76]">
              Reach out to our team directly through the contact portal.
            </p>
          </div>
          <Link
            href="/contact"
            className="rounded-md bg-[#286B52] px-4 py-2 text-center text-sm font-semibold text-white hover:bg-[#194735]"
          >
            Contact Us
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
