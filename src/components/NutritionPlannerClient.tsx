"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RefreshCw, ShieldAlert, Utensils, Plus } from "lucide-react";

interface MealSuggestion {
  mealSlot: string;
  name: string;
  items: Array<{
    foodSlug: string;
    name: string;
    portion: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  }>;
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  prepInstructions: string;
  alternatives: string[];
}

export function NutritionPlannerClient({
  plan,
}: {
  plan: {
    dietType: string;
    bmrEstimate: number;
    tdeeEstimate: number;
    targetCalories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    waterTargetMl: number;
    mealFrequency: number;
    budgetLevel: string;
    safetyRestricted: boolean;
    safetyMessage: string | null;
    disclaimer: string;
    mealsTemplateJson: string;
  } | null;
}) {
  const router = useRouter();
  const [dietType, setDietType] = useState(
    plan?.dietType || "PAKISTANI_TRADITIONAL"
  );
  const [budgetLevel, setBudgetLevel] = useState(plan?.budgetLevel || "MODERATE");
  const [mealFrequency, setMealFrequency] = useState(plan?.mealFrequency ?? 4);
  const [updating, setUpdating] = useState(false);
  const [loggedMealMsg, setLoggedMealMsg] = useState<string | null>(null);

  let meals: MealSuggestion[] = [];
  if (plan?.mealsTemplateJson) {
    try {
      meals = JSON.parse(plan.mealsTemplateJson);
    } catch {}
  }

  async function handleRecalculate() {
    setUpdating(true);
    try {
      await fetch("/api/nutrition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dietType,
          budgetLevel,
          mealFrequency: Number(mealFrequency),
        }),
      });
      router.refresh();
    } finally {
      setUpdating(false);
    }
  }

  async function handleQuickLogMeal(m: MealSuggestion) {
    const today = new Date().toISOString().slice(0, 10);
    const res = await fetch("/api/nutrition/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        logDate: today,
        mealSlot: m.mealSlot,
        customName: m.name,
        servings: 1,
        calories: m.totalCalories,
        proteinG: m.totalProteinG,
        carbsG: m.totalCarbsG,
        fatG: m.totalFatG,
      }),
    });
    if (res.ok) {
      setLoggedMealMsg(`Logged "${m.name}" to today's Meal Tracker.`);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {/* Controls & Targets */}
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#286B52] uppercase">
              MIFFLIN-ST JEOR ESTIMATES
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#171A19]">
              {plan ? `~${plan.targetCalories} kcal / day` : "Generate Your Plan"}
            </h2>
            {plan && (
              <p className="mt-1 text-xs text-[#747B76]">
                Est. BMR {plan.bmrEstimate} kcal · Est. TDEE {plan.tdeeEstimate} kcal ·
                Water target {(plan.waterTargetMl / 1000).toFixed(1)} L
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={dietType}
              onChange={(e) => setDietType(e.target.value)}
              aria-label="Diet preference"
              className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-3 py-2 text-xs font-semibold"
            >
              <option value="PAKISTANI_TRADITIONAL">Pakistani Traditional</option>
              <option value="BALANCED">General Balanced</option>
              <option value="HIGH_PROTEIN">High-Protein</option>
              <option value="MUSCLE_BUILDING">Muscle-Building</option>
              <option value="FAT_LOSS">Sustainable Fat-Loss</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="VEGETARIAN">Vegetarian</option>
              <option value="VEGAN">Vegan</option>
              <option value="BUDGET_CONSCIOUS">Budget-Conscious</option>
            </select>
            <select
              value={budgetLevel}
              onChange={(e) => setBudgetLevel(e.target.value)}
              aria-label="Budget tier"
              className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-3 py-2 text-xs font-semibold"
            >
              <option value="BUDGET">Budget-Conscious</option>
              <option value="MODERATE">Moderate</option>
              <option value="FLEXIBLE">Flexible</option>
            </select>
            <select
              value={mealFrequency}
              onChange={(e) => setMealFrequency(Number(e.target.value))}
              aria-label="Meals per day"
              className="rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-3 py-2 text-xs font-semibold"
            >
              <option value={3}>3 meals</option>
              <option value={4}>4 meals</option>
              <option value={5}>5 meals</option>
            </select>
            <button
              type="button"
              disabled={updating}
              onClick={handleRecalculate}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#286B52] px-4 py-2 text-xs font-semibold text-white hover:bg-[#194735]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {updating ? "Updating..." : "Update Plan"}
            </button>
          </div>
        </div>

        {plan && (
          <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#E6E9E5] pt-5 sm:grid-cols-4">
            <div>
              <p className="text-xs text-[#747B76]">Protein Estimate</p>
              <p className="text-lg font-extrabold text-[#286B52]">
                {plan.proteinGrams}g
              </p>
            </div>
            <div>
              <p className="text-xs text-[#747B76]">Carbohydrate Estimate</p>
              <p className="text-lg font-extrabold text-[#171A19]">
                {plan.carbsGrams}g
              </p>
            </div>
            <div>
              <p className="text-xs text-[#747B76]">Fat Estimate</p>
              <p className="text-lg font-extrabold text-[#171A19]">
                {plan.fatGrams}g
              </p>
            </div>
            <div className="hidden sm:block">
              <p className="text-xs text-[#747B76]">Daily Log</p>
              <Link
                href="/meal-tracker"
                className="inline-block mt-1 text-xs font-bold text-[#286B52] underline"
              >
                Open Meal Tracker →
              </Link>
            </div>
          </div>
        )}

        {plan?.safetyRestricted && plan.safetyMessage && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{plan.safetyMessage}</span>
          </div>
        )}

        {plan && (
          <p className="mt-4 text-[11px] text-[#747B76]">{plan.disclaimer}</p>
        )}
      </div>

      {loggedMealMsg && (
        <div className="rounded-md border border-[#286B52]/30 bg-white p-3 text-xs font-semibold text-[#286B52]">
          {loggedMealMsg}{" "}
          <Link href="/meal-tracker" className="underline ml-2">
            View Meal Tracker
          </Link>
        </div>
      )}

      {/* Structured Daily Meal Recommendations */}
      <div className="grid gap-4 md:grid-cols-2">
        {meals.map((m, idx) => (
          <div
            key={`${m.mealSlot}-${idx}`}
            className="flex flex-col justify-between rounded-lg border border-[#E6E9E5] bg-white p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-bold tracking-wider text-[#286B52] uppercase">
                  <Utensils className="h-3.5 w-3.5" />
                  {m.mealSlot}
                </span>
                <span className="text-xs font-bold text-[#171A19]">
                  ~{m.totalCalories} kcal · {m.totalProteinG}g P / {m.totalCarbsG}g C /{" "}
                  {m.totalFatG}g F
                </span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-[#171A19]">{m.name}</h3>

              <ul className="mt-3 space-y-1.5 border-y border-[#E6E9E5] py-3 text-xs">
                {m.items.map((item, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span className="font-medium text-[#171A19]">
                      {item.name}{" "}
                      <span className="text-[#747B76]">({item.portion})</span>
                    </span>
                    <span className="shrink-0 text-[#747B76]">
                      {item.calories} kcal · {item.proteinG}g P
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-xs leading-relaxed text-[#747B76]">
                <strong className="text-[#171A19]">Prep:</strong>{" "}
                {m.prepInstructions}
              </p>

              {m.alternatives.length > 0 && (
                <p className="mt-2 text-[11px] text-[#747B76]">
                  <strong>Budget / Preference Swaps:</strong>{" "}
                  {m.alternatives.join(" · ")}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleQuickLogMeal(m)}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-md border border-[#E6E9E5] bg-[#F4F5F2] px-3 py-2 text-xs font-semibold text-[#171A19] hover:bg-[#E6E9E5]"
            >
              <Plus className="h-3.5 w-3.5 text-[#286B52]" />
              Log This Meal Today
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
