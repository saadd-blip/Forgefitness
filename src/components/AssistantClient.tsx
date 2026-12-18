"use client";

import { useRef, useState } from "react";
import { Send, Bot, ShieldCheck } from "lucide-react";

interface Msg {
  id: string;
  role: string;
  content: string;
  providerUsed: string;
}

const SUGGESTED_PROMPTS = [
  "Summarize my active plan and today's session",
  "Suggest an alternative to Barbell Back Squat",
  "How is my nutrition tracking today?",
  "Summarize my recent workout progress",
  "What should I do if my fatigue is high?",
];

export function AssistantClient({
  initialMessages,
}: {
  initialMessages: Msg[];
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const nextIdRef = useRef(0);

  async function sendMessage(text: string) {
    if (!text.trim()) return;
    setSending(true);
    nextIdRef.current += 1;
    const optimisticUser: Msg = {
      id: `tmp-${nextIdRef.current}`,
      role: "USER",
      content: text,
      providerUsed: "USER",
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setInput("");

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      if (res.ok && data.message) {
        setMessages((prev) => [...prev, data.message]);
      } else {
        nextIdRef.current += 1;
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${nextIdRef.current}`,
            role: "ASSISTANT",
            content: data.error || "Unable to respond right now.",
            providerUsed: "ERROR",
          },
        ]);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-lg border border-[#E6E9E5] bg-white p-4 text-xs text-[#747B76]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#286B52]" />
        <span>
          Grounded strictly in your verified profile, active training program,
          logged sessions, and nutrition records. Never diagnoses medical
          conditions or fabricates training history.
        </span>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            disabled={sending}
            onClick={() => sendMessage(p)}
            className="rounded-full border border-[#E6E9E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#171A19] hover:border-[#286B52]"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="min-h-[380px] max-h-[540px] overflow-y-auto rounded-lg border border-[#E6E9E5] bg-white p-5 space-y-4">
        {messages.length === 0 && (
          <div className="py-16 text-center text-sm text-[#747B76]">
            <Bot className="mx-auto h-8 w-8 text-[#286B52] mb-2" />
            Ask about your workout split, exercise form, alternatives, nutrition
            targets, or recovery.
          </div>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${
              m.role === "USER" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[85%] rounded-lg px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                m.role === "USER"
                  ? "bg-[#286B52] text-white"
                  : "border border-[#E6E9E5] bg-[#F4F5F2] text-[#171A19]"
              }`}
            >
              {m.content}
              {m.role === "ASSISTANT" && (
                <div className="mt-2 text-[10px] font-bold tracking-wider text-[#747B76] uppercase">
                  Engine: {m.providerUsed.replace(/_/g, " ")}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask FORGE Coach about your plan, exercises, or nutrition..."
          className="flex-1 rounded-md border border-[#E6E9E5] bg-white px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#194735] disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          Send
        </button>
      </form>
    </div>
  );
}
