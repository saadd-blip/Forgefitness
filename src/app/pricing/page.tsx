import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { getSessionUser } from "@/lib/auth";

export default async function PricingPage() {
  const user = await getSessionUser();

  const tiers = [
    {
      name: "Foundation",
      price: "\$0",
      period: "forever",
      desc: "Complete core fitness operating platform for individual training and nutrition.",
      features: [
        "Full multi-step assessment & safety screening",
        "Custom 4–52 week workout splits",
        "Live workout player & progressive overload",
        "Mifflin-St Jeor nutrition + Pakistani food DB",
        "Weight, measurement & private photo journal",
      ],
      cta: "Start Free",
      highlighted: false,
    },
    {
      name: "FORGE Pro",
      price: "\$14",
      period: "per month",
      desc: "Enhanced periodization analytics, unlimited program blocks, and LLM coach mode.",
      features: [
        "Everything in Foundation",
        "Configurable LLM AI Fitness Assistant",
        "Multi-block periodization & sport overlays",
        "Full JSON training & nutrition data export",
        "Priority exercise media updates",
      ],
      cta: "Start Free Trial",
      highlighted: true,
    },
    {
      name: "Team & Coach",
      price: "\$39",
      period: "per month",
      desc: "Designed for athletic clubs, gyms, and performance specialists managing rosters.",
      features: [
        "Admin content & exercise library management",
        "Custom training & meal template authoring",
        "AI safety prompt & provider governance",
        "System audit logs & role permissions",
      ],
      cta: "Create Account",
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171A19]">
      <PublicNavbar isAuthenticated={Boolean(user)} />

      <main className="flex-1">
        <section className="border-b border-[#E6E9E5] bg-[#F4F5F2] py-14">
          <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
            <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
              TRANSPARENT PLANS
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Start training immediately with full core access.
            </h1>
            <p className="mt-3 text-sm text-[#747B76]">
              No aggressive upsells or locked safety essentials.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
            {tiers.map((t) => (
              <div
                key={t.name}
                className={`flex flex-col justify-between rounded-lg border p-7 ${
                  t.highlighted
                    ? "border-[#286B52] bg-[#171A19] text-white"
                    : "border-[#E6E9E5] bg-white text-[#171A19]"
                }`}
              >
                <div>
                  <h2 className="text-lg font-bold">{t.name}</h2>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold">{t.price}</span>
                    <span
                      className={`text-xs ${
                        t.highlighted ? "text-[#A3AAA4]" : "text-[#747B76]"
                      }`}
                    >
                      {t.period}
                    </span>
                  </div>
                  <p
                    className={`mt-3 text-sm ${
                      t.highlighted ? "text-[#C9CFC9]" : "text-[#747B76]"
                    }`}
                  >
                    {t.desc}
                  </p>
                  <ul className="mt-6 space-y-2.5">
                    {t.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4CA884]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className={`mt-8 inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
                    t.highlighted
                      ? "bg-[#286B52] text-white hover:bg-[#194735]"
                      : "border border-[#E6E9E5] bg-[#F4F5F2] text-[#171A19] hover:bg-[#E6E9E5]"
                  }`}
                >
                  {user ? "Open Dashboard" : t.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
