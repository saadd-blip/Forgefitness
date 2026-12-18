"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ShieldAlert, Trophy, ArrowRight } from "lucide-react";
import { SPORT_MODULES } from "@/lib/workout-engine";

export function SportsClient({
  isAuthenticated,
  activeSport,
}: {
  isAuthenticated: boolean;
  activeSport?: string | null;
}) {
  const router = useRouter();
  const keys = Object.keys(SPORT_MODULES);
  const [selectedKey, setSelectedKey] = useState(
    activeSport && SPORT_MODULES[activeSport] ? activeSport : "CRICKET"
  );
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const mod = SPORT_MODULES[selectedKey] || SPORT_MODULES.CRICKET;

  async function handleActivateSport() {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/account/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sportInterest: selectedKey }),
      });
      if (res.ok) {
        setStatusMsg(`${mod.name} saved to your profile! Regenerating or syncing in My Fitness Plan.`);
        router.refresh();
      } else {
        setStatusMsg("Could not save sport preference.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setSelectedKey(k);
              setStatusMsg(null);
            }}
            className={`rounded-md px-4 py-2 text-xs font-bold tracking-wide uppercase transition-colors ${
              selectedKey === k
                ? "bg-[#286B52] text-white"
                : "border border-[#E6E9E5] bg-white text-[#171A19] hover:bg-[#F4F5F2]"
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E6E9E5] bg-white p-6 lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#286B52] uppercase">
            <Trophy className="h-4 w-4" />
            SUPPLEMENTARY ATHLETIC MODULE
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-[#171A19]">
            {mod.name}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#747B76]">
            {mod.summary}
          </p>

          <h3 className="mt-6 text-xs font-bold tracking-wider text-[#171A19] uppercase">
            Key Conditioning &amp; Physical Focus
          </h3>
          <ul className="mt-3 space-y-2">
            {mod.focusAreas.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#286B52]" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-4">
            <h3 className="text-xs font-bold tracking-wider text-[#171A19] uppercase">
              Sample Weekly Supplementary Sessions
            </h3>
            {mod.weeklySupplementaryPlan.map((sess) => (
              <div
                key={sess.session}
                className="rounded-lg border border-[#E6E9E5] bg-[#F4F5F2] p-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#171A19]">
                    {sess.session}
                  </h4>
                  <span className="text-xs font-semibold text-[#286B52]">
                    ~{sess.durationMin} min
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-[#747B76] list-disc pl-4">
                  {sess.drills.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-lg border border-[#E6E9E5] bg-[#171A19] p-6 text-white">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#4CA884] uppercase">
              <ShieldAlert className="h-4 w-4" />
              INJURY PREVENTION &amp; COACHING NOTE
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E6E9E5]">
              {mod.injuryPrevention.map((note) => (
                <li key={note} className="leading-relaxed">
                  • {note}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#A3AAA4]">
              These physical preparation sessions support sport participation
              and durability—they do not replace qualified sport-specific skill
              coaching or medical advice.
            </p>
          </div>

          <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
            {isAuthenticated ? (
              <>
                <h3 className="text-base font-bold text-[#171A19]">
                  Apply {mod.key} to your profile
                </h3>
                <p className="mt-1 text-xs text-[#747B76]">
                  Connect this sport overlay with your current weekly schedule.
                </p>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleActivateSport}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#286B52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#194735] disabled:opacity-60"
                >
                  {saving ? "Saving..." : `Activate ${mod.key} Support`}
                </button>
                {statusMsg && (
                  <p className="mt-3 text-xs font-semibold text-[#286B52]">
                    {statusMsg}
                  </p>
                )}
              </>
            ) : (
              <>
                <h3 className="text-base font-bold text-[#171A19]">
                  Combine sport prep with your gym plan
                </h3>
                <p className="mt-1 text-xs text-[#747B76]">
                  Select your sport during onboarding to integrate mobility and
                  conditioning seamlessly.
                </p>
                <Link
                  href="/signup"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#286B52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#194735]"
                >
                  Start Assessment <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
