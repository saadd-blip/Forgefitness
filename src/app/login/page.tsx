"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ForgeMark } from "@/components/ForgeMark";
import { ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitLogin(loginEmail: string, loginPass: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      if (!data.user.onboardingCompleted && data.user.role !== "ADMIN") {
        router.push("/onboarding");
      } else if (data.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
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
            Sign in to FORGE FITNESS
          </h1>
          <p className="mt-1 text-sm text-[#747B76]">
            Access your training plan, nutrition logs, and progress tracker.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitLogin(email, password);
          }}
          className="space-y-4 rounded-lg border border-[#E6E9E5] bg-white p-6 sm:p-8"
        >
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
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#171A19]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#286B52] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>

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
            {loading ? "Signing in..." : "Sign in"}
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="border-t border-[#E6E9E5] pt-4">
            <p className="text-[11px] font-bold tracking-wider text-[#747B76] uppercase">
              Seeded Demo Accounts
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => submitLogin("demo@forgefitness.app", "ForgeUser123!")}
                className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-3 py-2 text-xs font-semibold text-[#171A19] hover:bg-[#E6E9E5]"
              >
                Demo Athlete
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => submitLogin("admin@forgefitness.app", "ForgeAdmin123!")}
                className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-3 py-2 text-xs font-semibold text-[#171A19] hover:bg-[#E6E9E5]"
              >
                Demo Admin
              </button>
            </div>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-[#747B76]">
          New to FORGE?{" "}
          <Link href="/signup" className="font-semibold text-[#286B52] underline">
            Start your fitness assessment
          </Link>
        </p>
      </div>
    </div>
  );
}
