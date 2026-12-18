"use client";

import { useState } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { Send, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Platform Question");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedback({ ok: true, text: data.message });
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setFeedback({ ok: false, text: data.error || "Submission failed." });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F2] text-[#171A19]">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
          CONTACT FORGE FITNESS
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          Questions, partnerships, or support.
        </h1>
        <p className="mt-2 text-sm text-[#747B76]">
          Send a note directly to our product and coaching operations team.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-lg border border-[#E6E9E5] bg-white p-6 sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#171A19]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ayesha Khan"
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
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#171A19]">
              Topic
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            >
              <option value="Platform Question">Platform Question</option>
              <option value="Team & Coaching Access">Team &amp; Coaching Access</option>
              <option value="Privacy & Data Request">Privacy &amp; Data Request</option>
              <option value="Technical Support">Technical Support</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#171A19]">
              Message
            </label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share how we can help..."
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-md p-3 text-xs font-semibold ${
                feedback.ok
                  ? "bg-[#F4F5F2] text-[#286B52]"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {feedback.ok && <CheckCircle2 className="h-4 w-4" />}
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#194735] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Sending..." : "Submit Inquiry"}
          </button>
        </form>
      </main>
      <PublicFooter />
    </div>
  );
}
