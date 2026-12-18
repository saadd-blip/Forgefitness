"use client";

import { useState } from "react";
import Link from "next/link";
import { ForgeMark } from "@/components/ForgeMark";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    message: string;
    devPreviewUrl?: string | null;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F4F5F2] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <ForgeMark href="/" />
          <h1 className="mt-6 text-2xl font-extrabold text-[#171A19]">
            Password Recovery
          </h1>
          <p className="mt-1 text-sm text-[#747B76]">
            Enter your account email to generate a secure reset link.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-[#E6E9E5] bg-white p-6"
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
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#286B52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#194735]"
          >
            {loading ? "Generating..." : "Send Reset Link"}
          </button>

          {result && (
            <div className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] p-3 text-xs text-[#171A19]">
              <p>{result.message}</p>
              {result.devPreviewUrl && (
                <p className="mt-2">
                  Local Dev Preview (SMTP not configured):{" "}
                  <Link
                    href={result.devPreviewUrl}
                    className="font-semibold text-[#286B52] underline break-all"
                  >
                    Open Reset Link
                  </Link>
                </p>
              )}
            </div>
          )}
        </form>

        <p className="mt-5 text-center text-xs text-[#747B76]">
          <Link href="/login" className="font-semibold text-[#286B52] underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
