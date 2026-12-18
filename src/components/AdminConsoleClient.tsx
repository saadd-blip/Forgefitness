"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Dumbbell,
  Utensils,
  Bot,
  FileText,
  Activity,
  Layers,
  Image as ImageIcon,
} from "lucide-react";

type TabKey =
  | "ANALYTICS"
  | "USERS"
  | "EXERCISES"
  | "MEDIA"
  | "TEMPLATES"
  | "FOODS"
  | "AI"
  | "CONTENT"
  | "LOGS";

export function AdminConsoleClient({
  metrics,
  users,
  exercises,
  foods,
  trainingTemplates,
  mealTemplates,
  aiConfig,
  siteContent,
  logs,
}: {
  metrics: {
    totalUsers: number;
    activePrograms: number;
    completedWorkouts: number;
    totalExercises: number;
    totalFoods: number;
  };
  users: Array<{
    id: string;
    email: string;
    name: string;
    role: string;
    status: string;
    profile: {
      primaryGoal: string;
      experienceLevel: string;
      onboardingCompleted: boolean;
      safetyReferralRequired: boolean;
    } | null;
  }>;
  exercises: Array<{
    id: string;
    name: string;
    muscleGroup: string;
    equipment: string;
    difficulty: string;
    mediaType: string;
    mediaUrl: string | null;
    isPublished: boolean;
  }>;
  foods: Array<{
    id: string;
    name: string;
    category: string;
    isPakistani: boolean;
    calories: number;
    proteinG: number;
    budgetTier: string;
  }>;
  trainingTemplates: Array<{
    id: string;
    name: string;
    goalProfile: string;
    splitType: string;
    daysPerWeek: number;
  }>;
  mealTemplates: Array<{
    id: string;
    name: string;
    dietType: string;
    mealSlot: string;
    calories: number;
  }>;
  aiConfig: {
    provider: string;
    modelName: string;
    temperature: number;
    maxTokens: number;
    systemSafetyPrompt: string;
    isEnabled: boolean;
  } | null;
  siteContent: Array<{
    id: string;
    key: string;
    title: string;
    body: string;
    category: string;
  }>;
  logs: Array<{
    id: string;
    level: string;
    category: string;
    message: string;
    createdAt: string;
  }>;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("ANALYTICS");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // New exercise form
  const [newExName, setNewExName] = useState("");
  const [newExMuscle, setNewExMuscle] = useState("CHEST");
  const [newExEquip, setNewExEquip] = useState("DUMBBELL");

  // New food form
  const [newFoodName, setNewFoodName] = useState("");
  const [newFoodCal, setNewFoodCal] = useState(180);
  const [newFoodProt, setNewFoodProt] = useState(12);

  // AI config state
  const [provider, setProvider] = useState(aiConfig?.provider || "FALLBACK");
  const [modelName, setModelName] = useState(
    aiConfig?.modelName || "forge-structured-coach-v1"
  );
  const [temperature, setTemperature] = useState(aiConfig?.temperature ?? 0.4);
  const [safetyPrompt, setSafetyPrompt] = useState(
    aiConfig?.systemSafetyPrompt || ""
  );

  // Content edit state
  const [contentTitle, setContentTitle] = useState(
    siteContent[0]?.title || ""
  );
  const [contentBody, setContentBody] = useState(siteContent[0]?.body || "");
  const [contentKey, setContentKey] = useState(
    siteContent[0]?.key || "home_hero_tagline"
  );

  async function patchAdmin(payload: Record<string, unknown>, msg: string) {
    setStatusMsg(null);
    const res = await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setStatusMsg(msg);
      router.refresh();
    }
  }

  async function postAdmin(payload: Record<string, unknown>, msg: string) {
    setStatusMsg(null);
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setStatusMsg(msg);
      router.refresh();
    }
  }

  const tabs: Array<{ key: TabKey; label: string; icon: typeof Users }> = [
    { key: "ANALYTICS", label: "Overview & Analytics", icon: Activity },
    { key: "USERS", label: "Users", icon: Users },
    { key: "EXERCISES", label: "Exercises", icon: Dumbbell },
    { key: "MEDIA", label: "Exercise Media", icon: ImageIcon },
    { key: "TEMPLATES", label: "Templates", icon: Layers },
    { key: "FOODS", label: "Nutrition DB", icon: Utensils },
    { key: "AI", label: "AI Config", icon: Bot },
    { key: "CONTENT", label: "Content", icon: FileText },
    { key: "LOGS", label: "System Logs", icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setStatusMsg(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                tab === t.key
                  ? "bg-[#171A19] text-white"
                  : "border border-[#E6E9E5] bg-white text-[#171A19] hover:bg-[#F4F5F2]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {statusMsg && (
        <div className="rounded-md border border-[#286B52]/40 bg-white p-3 text-xs font-semibold text-[#286B52]">
          {statusMsg}
        </div>
      )}

      {tab === "ANALYTICS" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Total Users", val: metrics.totalUsers },
            { label: "Active Programs", val: metrics.activePrograms },
            { label: "Completed Workouts", val: metrics.completedWorkouts },
            { label: "Exercises Published", val: metrics.totalExercises },
            { label: "Foods in Database", val: metrics.totalFoods },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-lg border border-[#E6E9E5] bg-white p-5"
            >
              <p className="text-xs font-semibold text-[#747B76]">{m.label}</p>
              <p className="mt-2 text-3xl font-extrabold text-[#171A19]">
                {m.val}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === "USERS" && (
        <div className="overflow-x-auto rounded-lg border border-[#E6E9E5] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E6E9E5] bg-[#F4F5F2] font-bold text-[#747B76] uppercase">
              <tr>
                <th className="px-4 py-3">Name / Email</th>
                <th className="px-4 py-3">Goal &amp; Safety</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E9E5]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#171A19]">{u.name}</p>
                    <p className="text-[#747B76]">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    {u.profile?.primaryGoal || "—"}
                    {u.profile?.safetyReferralRequired && (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                        SAFETY FLAG
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold">{u.role}</td>
                  <td className="px-4 py-3 font-semibold">{u.status}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      type="button"
                      onClick={() =>
                        patchAdmin(
                          {
                            section: "USER",
                            userId: u.id,
                            role: u.role === "ADMIN" ? "USER" : "ADMIN",
                            status: u.status,
                          },
                          `Updated role for ${u.email}`
                        )
                      }
                      className="rounded border border-[#E6E9E5] px-2 py-1 font-semibold hover:bg-[#F4F5F2]"
                    >
                      Toggle Role
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        patchAdmin(
                          {
                            section: "USER",
                            userId: u.id,
                            role: u.role,
                            status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                          },
                          `Updated status for ${u.email}`
                        )
                      }
                      className="rounded border border-[#E6E9E5] px-2 py-1 font-semibold hover:bg-[#F4F5F2]"
                    >
                      {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "EXERCISES" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              postAdmin(
                {
                  section: "EXERCISE",
                  name: newExName,
                  muscleGroup: newExMuscle,
                  equipment: newExEquip,
                },
                "Added new exercise to database."
              );
              setNewExName("");
            }}
            className="flex flex-wrap gap-2 rounded-lg border border-[#E6E9E5] bg-white p-4"
          >
            <input
              type="text"
              required
              value={newExName}
              onChange={(e) => setNewExName(e.target.value)}
              placeholder="New exercise name..."
              className="flex-1 min-w-[200px] rounded-md border border-[#E6E9E5] px-3 py-1.5 text-sm"
            />
            <select
              value={newExMuscle}
              onChange={(e) => setNewExMuscle(e.target.value)}
              className="rounded-md border border-[#E6E9E5] px-3 py-1.5 text-xs font-semibold"
            >
              {["CHEST", "BACK", "SHOULDERS", "BICEPS", "TRICEPS", "LEGS", "GLUTES", "CORE"].map(
                (m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                )
              )}
            </select>
            <select
              value={newExEquip}
              onChange={(e) => setNewExEquip(e.target.value)}
              className="rounded-md border border-[#E6E9E5] px-3 py-1.5 text-xs font-semibold"
            >
              {["BARBELL", "DUMBBELL", "CABLE", "MACHINE", "BODYWEIGHT"].map((eq) => (
                <option key={eq} value={eq}>
                  {eq}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-md bg-[#286B52] px-4 py-1.5 text-xs font-semibold text-white"
            >
              Add Exercise
            </button>
          </form>

          <div className="rounded-lg border border-[#E6E9E5] bg-white p-4 divide-y divide-[#E6E9E5] text-xs">
            {exercises.map((ex) => (
              <div key={ex.id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-bold text-[#171A19]">{ex.name}</span>{" "}
                  <span className="text-[#747B76]">
                    ({ex.muscleGroup} · {ex.equipment} · {ex.difficulty})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    patchAdmin(
                      {
                        section: "EXERCISE_MEDIA",
                        exerciseId: ex.id,
                        mediaType: ex.mediaType,
                        mediaUrl: ex.mediaUrl,
                        isPublished: !ex.isPublished,
                      },
                      `Updated visibility for ${ex.name}`
                    )
                  }
                  className="rounded border border-[#E6E9E5] px-2.5 py-1 font-semibold"
                >
                  {ex.isPublished ? "Published" : "Hidden"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "MEDIA" && (
        <div className="rounded-lg border border-[#E6E9E5] bg-white p-5 space-y-3 text-xs">
          <p className="text-[#747B76]">
            Manage demonstration media modes (Diagram, Image, or licensed Video URL) per exercise.
          </p>
          {exercises.slice(0, 15).map((ex) => (
            <div
              key={ex.id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E9E5] pb-2.5"
            >
              <span className="font-bold text-[#171A19]">{ex.name}</span>
              <div className="flex items-center gap-2">
                <span className="rounded bg-[#F4F5F2] px-2 py-1 font-semibold">
                  {ex.mediaType}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    patchAdmin(
                      {
                        section: "EXERCISE_MEDIA",
                        exerciseId: ex.id,
                        mediaType: ex.mediaType === "DIAGRAM" ? "IMAGE" : "DIAGRAM",
                      },
                      `Switched media mode for ${ex.name}`
                    )
                  }
                  className="rounded border border-[#E6E9E5] px-2.5 py-1 font-semibold hover:bg-[#F4F5F2]"
                >
                  Toggle Diagram/Image
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "TEMPLATES" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
            <h3 className="text-sm font-bold">Training Templates ({trainingTemplates.length})</h3>
            <ul className="mt-3 space-y-2 text-xs">
              {trainingTemplates.map((t) => (
                <li key={t.id} className="rounded border border-[#E6E9E5] p-3">
                  <p className="font-bold">{t.name}</p>
                  <p className="text-[#747B76]">
                    {t.goalProfile} · {t.splitType} · {t.daysPerWeek}d/wk
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
            <h3 className="text-sm font-bold">Meal Templates ({mealTemplates.length})</h3>
            <ul className="mt-3 space-y-2 text-xs">
              {mealTemplates.map((m) => (
                <li key={m.id} className="rounded border border-[#E6E9E5] p-3">
                  <p className="font-bold">{m.name}</p>
                  <p className="text-[#747B76]">
                    {m.dietType} · {m.mealSlot} · ~{m.calories} kcal
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === "FOODS" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              postAdmin(
                {
                  section: "FOOD",
                  name: newFoodName,
                  calories: newFoodCal,
                  proteinG: newFoodProt,
                  isPakistani: true,
                },
                "Added food item to nutrition database."
              );
              setNewFoodName("");
            }}
            className="flex flex-wrap gap-2 rounded-lg border border-[#E6E9E5] bg-white p-4"
          >
            <input
              type="text"
              required
              value={newFoodName}
              onChange={(e) => setNewFoodName(e.target.value)}
              placeholder="Food name (e.g. Grilled Chapli Kebab Lean)..."
              className="flex-1 min-w-[200px] rounded-md border border-[#E6E9E5] px-3 py-1.5 text-sm"
            />
            <input
              type="number"
              value={newFoodCal}
              onChange={(e) => setNewFoodCal(Number(e.target.value))}
              className="w-24 rounded-md border border-[#E6E9E5] px-3 py-1.5 text-sm"
            />
            <input
              type="number"
              value={newFoodProt}
              onChange={(e) => setNewFoodProt(Number(e.target.value))}
              className="w-24 rounded-md border border-[#E6E9E5] px-3 py-1.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-md bg-[#286B52] px-4 py-1.5 text-xs font-semibold text-white"
            >
              Add Food Item
            </button>
          </form>

          <div className="rounded-lg border border-[#E6E9E5] bg-white p-4 divide-y divide-[#E6E9E5] text-xs">
            {foods.map((f) => (
              <div key={f.id} className="flex items-center justify-between py-2.5">
                <span className="font-bold">
                  {f.name}{" "}
                  {f.isPakistani && (
                    <span className="ml-1 rounded bg-[#F4F5F2] px-1.5 py-0.5 text-[10px] text-[#286B52]">
                      PK Staple
                    </span>
                  )}
                </span>
                <span className="text-[#747B76]">
                  {f.calories} kcal · {f.proteinG}g P · {f.budgetTier}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "AI" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            patchAdmin(
              {
                section: "AI_CONFIG",
                provider,
                modelName,
                temperature,
                systemSafetyPrompt: safetyPrompt,
                isEnabled: true,
              },
              "AI configuration saved."
            );
          }}
          className="max-w-2xl rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-4"
        >
          <h3 className="text-base font-bold">AI Provider &amp; Safety Guardrails</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Provider Mode</label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              >
                <option value="FALLBACK">Structured Context Fallback (Zero Key)</option>
                <option value="OPENAI">OpenAI (requires server OPENAI_API_KEY)</option>
                <option value="GEMINI">Gemini (requires server GEMINI_API_KEY)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Model Name</label>
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold">
              Temperature ({temperature})
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="mt-1 w-full accent-[#286B52]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">
              System Safety Prompt
            </label>
            <textarea
              rows={3}
              value={safetyPrompt}
              onChange={(e) => setSafetyPrompt(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-[#286B52] px-5 py-2 text-sm font-semibold text-white"
          >
            Save AI Configuration
          </button>
        </form>
      )}

      {tab === "CONTENT" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            patchAdmin(
              {
                section: "SITE_CONTENT",
                key: contentKey,
                title: contentTitle,
                body: contentBody,
              },
              "Site content updated."
            );
          }}
          className="max-w-2xl rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-4"
        >
          <h3 className="text-base font-bold">Content Management</h3>
          <select
            value={contentKey}
            onChange={(e) => {
              const k = e.target.value;
              setContentKey(k);
              const found = siteContent.find((s) => s.key === k);
              if (found) {
                setContentTitle(found.title);
                setContentBody(found.body);
              }
            }}
            className="w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
          >
            {siteContent.map((s) => (
              <option key={s.key} value={s.key}>
                {s.key} ({s.category})
              </option>
            ))}
          </select>
          <input
            type="text"
            value={contentTitle}
            onChange={(e) => setContentTitle(e.target.value)}
            className="w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
          />
          <textarea
            rows={4}
            value={contentBody}
            onChange={(e) => setContentBody(e.target.value)}
            className="w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-md bg-[#286B52] px-5 py-2 text-sm font-semibold text-white"
          >
            Update Content Block
          </button>
        </form>
      )}

      {tab === "LOGS" && (
        <div className="rounded-lg border border-[#E6E9E5] bg-white p-4 divide-y divide-[#E6E9E5] text-xs">
          {logs.map((l) => (
            <div key={l.id} className="flex items-center justify-between py-2.5 gap-3">
              <div>
                <span
                  className={`mr-2 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    l.level === "SECURITY"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-[#F4F5F2] text-[#286B52]"
                  }`}
                >
                  {l.level} · {l.category}
                </span>
                <span className="font-medium text-[#171A19]">{l.message}</span>
              </div>
              <span className="shrink-0 text-[#747B76]">
                {l.createdAt.slice(0, 19).replace("T", " ")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
