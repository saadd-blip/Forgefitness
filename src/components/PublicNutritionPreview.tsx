"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator } from "lucide-react";
import { calculateNutritionTargets } from "@/lib/nutrition-engine";

export function PublicNutritionPreview({
  sampleFoods,
  isAuthenticated,
}: {
  sampleFoods: Array<{
    id: string;
    name: string;
    isPakistani: boolean;
    servingLabel: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    budgetTier: string;
    sourceReference: string;
  }>;
  isAuthenticated: boolean;
}) {
  const [age, setAge] = useState(26);
  const [sex, setSex] = useState<"MALE" | "FEMALE">("MALE");
  const [weightKg, setWeightKg] = useState(74);
  const [heightCm, setHeightCm] = useState(176);
  const [goal, setGoal] = useState<
    "MUSCLE_BUILDING" | "FAT_LOSS" | "LEAN_ATHLETIC" | "STRENGTH_PERFORMANCE"
  >("MUSCLE_BUILDING");
  const [pakistaniFilter, setPakistaniFilter] = useState(true);

  const estimate = calculateNutritionTargets({
    age: Math.max(18, age),
    sex,
    heightCm,
    weightKg,
    activityLevel: "MODERATE",
    primaryGoal: goal,
    dietType: pakistaniFilter ? "PAKISTANI_TRADITIONAL" : "BALANCED",
    budgetLevel: "MODERATE",
    mealFrequency: 4,
    restrictAggressiveNutrition: age < 18,
  });

  const shownFoods = sampleFoods
    .filter((f) => (pakistaniFilter ? f.isPakistani : true))
    .slice(0, 12);

  return (
    <div className="space-y-12">
      {/* Interactive Mifflin-St Jeor Estimator */}
      <div className="grid gap-6 rounded-lg border border-[#E6E9E5] bg-white p-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#286B52] uppercase">
            <Calculator className="h-4 w-4" />
            MIFFLIN-ST JEOR ENERGY &amp; MACRO ESTIMATOR
          </div>
          <h2 className="text-xl font-extrabold text-[#171A19]">
            Preview your daily calorie &amp; macro estimate
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#747B76]">
                Age (18+ for estimator)
              </label>
              <input
                type="number"
                min={18}
                max={85}
                value={age}
                onChange={(e) => setAge(Number(e.target.value) || 25)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#747B76]">
                Biological Sex (BMR formula)
              </label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as "MALE" | "FEMALE")}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#747B76]">
                Height (cm)
              </label>
              <input
                type="number"
                min={130}
                max={220}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value) || 170)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#747B76]">
                Weight (kg)
              </label>
              <input
                type="number"
                min={40}
                max={200}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value) || 70)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#747B76]">
              Goal Priority
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {[
                { key: "MUSCLE_BUILDING", label: "Muscle Building" },
                { key: "FAT_LOSS", label: "Sustainable Fat Loss" },
                { key: "LEAN_ATHLETIC", label: "Lean & Athletic" },
                { key: "STRENGTH_PERFORMANCE", label: "Strength" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    setGoal(
                      item.key as
                        | "MUSCLE_BUILDING"
                        | "FAT_LOSS"
                        | "LEAN_ATHLETIC"
                        | "STRENGTH_PERFORMANCE"
                    )
                  }
                  className={`rounded px-3 py-1.5 text-xs font-semibold ${
                    goal === item.key
                      ? "bg-[#286B52] text-white"
                      : "bg-[#F4F5F2] text-[#171A19]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-[#E6E9E5] bg-[#171A19] p-6 text-white lg:col-span-5">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#4CA884] uppercase">
              ESTIMATED DAILY TARGETS
            </p>
            <p className="mt-3 text-4xl font-extrabold">
              ~{estimate.targetCalories}{" "}
              <span className="text-base font-medium text-[#A3AAA4]">
                kcal / day
              </span>
            </p>
            <p className="mt-1 text-xs text-[#A3AAA4]">
              Est. BMR: {estimate.bmrEstimate} kcal · Est. TDEE:{" "}
              {estimate.tdeeEstimate} kcal
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
              <div>
                <p className="text-xs text-[#A3AAA4]">Protein</p>
                <p className="mt-1 text-lg font-bold">{estimate.proteinGrams}g</p>
              </div>
              <div>
                <p className="text-xs text-[#A3AAA4]">Carbs</p>
                <p className="mt-1 text-lg font-bold">{estimate.carbsGrams}g</p>
              </div>
              <div>
                <p className="text-xs text-[#A3AAA4]">Fat</p>
                <p className="mt-1 text-lg font-bold">{estimate.fatGrams}g</p>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
            <p className="text-[11px] leading-relaxed text-[#A3AAA4]">
              {estimate.disclaimer}
            </p>
            <Link
              href={isAuthenticated ? "/nutrition-planner" : "/signup"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#286B52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#194735]"
            >
              {isAuthenticated ? "Open Full Nutrition Planner" : "Generate My Meal Plan"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Food Composition Preview */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#171A19]">
              Whole-Food &amp; Pakistani Meal Database
            </h2>
            <p className="text-xs text-[#747B76]">
              Grounded in USDA FoodData Central &amp; standard food composition reference values.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPakistaniFilter(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                pakistaniFilter
                  ? "bg-[#286B52] text-white"
                  : "border border-[#E6E9E5] bg-white text-[#171A19]"
              }`}
            >
              Pakistani Staples
            </button>
            <button
              type="button"
              onClick={() => setPakistaniFilter(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                !pakistaniFilter
                  ? "bg-[#286B52] text-white"
                  : "border border-[#E6E9E5] bg-white text-[#171A19]"
              }`}
            >
              All Reference Foods
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-[#E6E9E5] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E6E9E5] bg-[#F4F5F2] text-xs font-bold text-[#747B76] uppercase">
              <tr>
                <th className="px-4 py-3">Food Item</th>
                <th className="px-4 py-3">Serving</th>
                <th className="px-4 py-3">Kcal (Est.)</th>
                <th className="px-4 py-3">Protein</th>
                <th className="px-4 py-3">Carbs</th>
                <th className="px-4 py-3">Fat</th>
                <th className="px-4 py-3">Budget</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E9E5]">
              {shownFoods.map((f) => (
                <tr key={f.id} className="hover:bg-[#F4F5F2]/50">
                  <td className="px-4 py-3 font-semibold text-[#171A19]">
                    {f.name}
                    <div className="text-[11px] font-normal text-[#747B76]">
                      {f.sourceReference}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#747B76]">{f.servingLabel}</td>
                  <td className="px-4 py-3 font-bold text-[#171A19]">{f.calories}</td>
                  <td className="px-4 py-3 font-semibold text-[#286B52]">{f.proteinG}g</td>
                  <td className="px-4 py-3 text-xs">{f.carbsG}g</td>
                  <td className="px-4 py-3 text-xs">{f.fatG}g</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-[#F4F5F2] px-2 py-0.5 text-[11px] font-semibold">
                      {f.budgetTier}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
