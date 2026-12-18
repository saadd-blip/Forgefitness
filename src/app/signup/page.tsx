"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ForgeMark } from "@/components/ForgeMark";
import { ArrowRight, ShieldCheck } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          consentAccepted: consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        return;
      }
      router.push("/onboarding");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F4F5F2] px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <ForgeMark href="/" />
          <h1 className="mt-6 text-2xl font-extrabold text-[#171A19]">
            Create your FORGE account
          </h1>
          <p className="mt-1 text-sm text-[#747B76]">
            Next step: complete your personalized fitness &amp; safety assessment.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-[#E6E9E5] bg-white p-6 sm:p-8"
        >
          <div>
            <label className="block text-xs font-semibold text-[#171A19]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Zainab Raza"
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#171A19]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#171A19]">
              Password (minimum 8 characters)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-start gap-2.5 rounded-md border border-[#E6E9E5] bg-[#F4F5F2] p-3 text-xs text-[#171A19] cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#286B52]"
            />
            <span>
              I understand FORGE FITNESS provides structured training and
              nutrition estimates (not medical diagnosis), and that my profile
              and photos remain strictly private to my account.
            </span>
          </label>

          {error && (
            <p className="rounded-md bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[#286B52] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#194735] disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Continue to Assessment"}
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex items-center justify-center gap-1.5 pt-2 text-xs text-[#747B76]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#286B52]" />
            <span>You can export or permanently delete your data anytime.</span>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-[#747B76]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#286B52] underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
