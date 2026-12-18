"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ForgeMark } from "@/components/ForgeMark";

function ResetForm() {
  const params = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, newPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatus({ ok: true, text: data.message });
    } else {
      setStatus({ ok: false, text: data.error || "Failed to reset password." });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-[#E6E9E5] bg-white p-6"
    >
      <div>
        <label className="block text-xs font-semibold text-[#171A19]">
          Reset Token
        </label>
        <input
          type="text"
          required
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-[#171A19]">
          New Password (8+ chars)
        </label>
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-md bg-[#286B52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#194735]"
      >
        Update Password
      </button>

      {status && (
        <div
          className={`rounded-md p-3 text-xs font-semibold ${
            status.ok
              ? "bg-[#F4F5F2] text-[#286B52]"
              : "bg-red-50 text-red-700"
          }`}
        >
          {status.text}{" "}
          {status.ok && (
            <Link href="/login" className="underline ml-1">
              Sign in now
            </Link>
          )}
        </div>
      )}
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F4F5F2] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <ForgeMark href="/" />
          <h1 className="mt-6 text-2xl font-extrabold text-[#171A19]">
            Set New Password
          </h1>
        </div>
        <Suspense fallback={<div className="text-center text-sm">Loading...</div>}>
          <ResetForm />
        </Suspense>
      </div>
    </div>
  );
}
