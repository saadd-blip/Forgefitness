"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Droplets, Search } from "lucide-react";

interface FoodItemRow {
  id: string;
  name: string;
  isPakistani: boolean;
  servingLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

interface FoodLogRow {
  id: string;
  mealSlot: string;
  customName: string;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export function MealTrackerClient({
  date,
  plan,
  initialLogs,
  initialWaterMl,
  foods,
}: {
  date: string;
  plan: {
    targetCalories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    waterTargetMl: number;
  } | null;
  initialLogs: FoodLogRow[];
  initialWaterMl: number;
  foods: FoodItemRow[];
}) {
  const router = useRouter();
  const [mealSlot, setMealSlot] = useState<"BREAKFAST" | "LUNCH" | "SNACK" | "DINNER">("LUNCH");
  const [selectedFoodId, setSelectedFoodId] = useState(foods[0]?.id || "");
  const [servings, setServings] = useState(1);
  const [foodSearch, setFoodSearch] = useState("");
  const [pakistaniOnly, setPakistaniOnly] = useState(false);

  // Custom entry
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customCal, setCustomCal] = useState(300);
  const [customP, setCustomP] = useState(20);
  const [customC, setCustomC] = useState(35);
  const [customF, setCustomF] = useState(8);

  const totalCalories = initialLogs.reduce((s, l) => s + l.calories, 0);
  const totalProtein = Math.round(initialLogs.reduce((s, l) => s + l.proteinG, 0));
  const totalCarbs = Math.round(initialLogs.reduce((s, l) => s + l.carbsG, 0));
  const totalFat = Math.round(initialLogs.reduce((s, l) => s + l.fatG, 0));

  const targetCal = plan?.targetCalories ?? 2200;
  const targetP = plan?.proteinGrams ?? 140;
  const targetWater = plan?.waterTargetMl ?? 3000;

  const filteredFoods = foods.filter((f) => {
    if (pakistaniOnly && !f.isPakistani) return false;
    if (foodSearch && !f.name.toLowerCase().includes(foodSearch.toLowerCase())) {
      return false;
    }
    return true;
  });

  async function handleLogFood(e: React.FormEvent) {
    e.preventDefault();
    if (customMode) {
      await fetch("/api/nutrition/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logDate: date,
          mealSlot,
          customName,
          servings: 1,
          calories: Number(customCal),
          proteinG: Number(customP),
          carbsG: Number(customC),
          fatG: Number(customF),
        }),
      });
      setCustomName("");
    } else {
      const food = foods.find((f) => f.id === selectedFoodId) || filteredFoods[0];
      if (!food) return;
      await fetch("/api/nutrition/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logDate: date,
          mealSlot,
          foodItemId: food.id,
          customName: `${food.name} (${servings}x ${food.servingLabel})`,
          servings: Number(servings),
          calories: Math.round(food.calories * servings),
          proteinG: food.proteinG * servings,
          carbsG: food.carbsG * servings,
          fatG: food.fatG * servings,
        }),
      });
    }
    router.refresh();
  }

  async function handleDeleteLog(id: string) {
    await fetch(`/api/nutrition/logs?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    router.refresh();
  }

  async function handleAddWater(amountMl: number) {
    await fetch("/api/nutrition/water", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logDate: date, amountMl }),
    });
    router.refresh();
  }

  const calPct = Math.min(100, Math.round((totalCalories / targetCal) * 100));
  const protPct = Math.min(100, Math.round((totalProtein / targetP) * 100));
  const waterPct = Math.min(100, Math.round((initialWaterMl / targetWater) * 100));

  return (
    <div className="space-y-6">
      {/* Daily Progress Bars */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
          <p className="text-xs font-semibold text-[#747B76]">Calories (Est.)</p>
          <p className="mt-1 text-2xl font-extrabold">
            {totalCalories} <span className="text-xs font-normal">/ {targetCal}</span>
          </p>
          <div className="mt-3 h-2 w-full rounded-full bg-[#E6E9E5]">
            <div
              className="h-full rounded-full bg-[#286B52]"
              style={{ width: `${calPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
          <p className="text-xs font-semibold text-[#747B76]">Protein</p>
          <p className="mt-1 text-2xl font-extrabold text-[#286B52]">
            {totalProtein}g <span className="text-xs font-normal text-[#747B76]">/ {targetP}g</span>
          </p>
          <div className="mt-3 h-2 w-full rounded-full bg-[#E6E9E5]">
            <div
              className="h-full rounded-full bg-[#286B52]"
              style={{ width: `${protPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
          <p className="text-xs font-semibold text-[#747B76]">Carbs &amp; Fat</p>
          <p className="mt-1 text-xl font-extrabold">
            {totalCarbs}g C · {totalFat}g F
          </p>
          <p className="mt-2 text-xs text-[#747B76]">
            Target: ~{plan?.carbsGrams ?? 240}g C · ~{plan?.fatGrams ?? 65}g F
          </p>
        </div>

        <div className="rounded-lg border border-[#E6E9E5] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#747B76]">Hydration</p>
            <Droplets className="h-4 w-4 text-[#286B52]" />
          </div>
          <p className="mt-1 text-xl font-extrabold">
            {(initialWaterMl / 1000).toFixed(2)}L{" "}
            <span className="text-xs font-normal text-[#747B76]">
              / {(targetWater / 1000).toFixed(1)}L
            </span>
          </p>
          <div className="mt-2 h-2 w-full rounded-full bg-[#E6E9E5]">
            <div
              className="h-full rounded-full bg-[#286B52]"
              style={{ width: `${waterPct}%` }}
            />
          </div>
          <div className="mt-2.5 flex gap-1.5">
            <button
              type="button"
              onClick={() => handleAddWater(250)}
              className="rounded border border-[#E6E9E5] bg-[#F4F5F2] px-2 py-1 text-[11px] font-semibold hover:bg-[#E6E9E5]"
            >
              +250ml
            </button>
            <button
              type="button"
              onClick={() => handleAddWater(500)}
              className="rounded border border-[#E6E9E5] bg-[#F4F5F2] px-2 py-1 text-[11px] font-semibold hover:bg-[#E6E9E5]"
            >
              +500ml
            </button>
          </div>
        </div>
      </div>

      {/* Add Food Form */}
      <form
        onSubmit={handleLogFood}
        className="rounded-lg border border-[#E6E9E5] bg-white p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold">Log Food or Meal ({date})</h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCustomMode(false)}
              className={`rounded px-3 py-1 text-xs font-semibold ${
                !customMode
                  ? "bg-[#286B52] text-white"
                  : "bg-[#F4F5F2] text-[#747B76]"
              }`}
            >
              Food Database
            </button>
            <button
              type="button"
              onClick={() => setCustomMode(true)}
              className={`rounded px-3 py-1 text-xs font-semibold ${
                customMode
                  ? "bg-[#286B52] text-white"
                  : "bg-[#F4F5F2] text-[#747B76]"
              }`}
            >
              Custom Entry
            </button>
          </div>
        </div>

        {!customMode ? (
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold">Meal Slot</label>
              <select
                value={mealSlot}
                onChange={(e) =>
                  setMealSlot(
                    e.target.value as "BREAKFAST" | "LUNCH" | "SNACK" | "DINNER"
                  )
                }
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              >
                <option value="BREAKFAST">Breakfast</option>
                <option value="LUNCH">Lunch</option>
                <option value="SNACK">Snack</option>
                <option value="DINNER">Dinner</option>
              </select>
            </div>

            <div className="md:col-span-6">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold">
                  Select Food Item
                </label>
                <label className="flex items-center gap-1 text-[11px] font-semibold text-[#286B52] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pakistaniOnly}
                    onChange={(e) => setPakistaniOnly(e.target.checked)}
                    className="accent-[#286B52]"
                  />
                  Pakistani staples only
                </label>
              </div>
              <div className="relative mt-1 mb-1.5">
                <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-[#747B76]" />
                <input
                  type="text"
                  value={foodSearch}
                  onChange={(e) => setFoodSearch(e.target.value)}
                  placeholder="Filter foods (e.g. roti, daal, chicken, eggs)..."
                  className="w-full rounded-md border border-[#E6E9E5] bg-[#F4F5F2] py-1.5 pr-2 pl-8 text-xs"
                />
              </div>
              <select
                value={selectedFoodId}
                onChange={(e) => setSelectedFoodId(e.target.value)}
                className="w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              >
                {filteredFoods.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} — {f.calories} kcal / {f.proteinG}g P
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex flex-col justify-end gap-2">
              <div>
                <label className="block text-xs font-semibold">Servings</label>
                <input
                  type="number"
                  step="0.5"
                  min={0.5}
                  max={10}
                  value={servings}
                  onChange={(e) => setServings(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#286B52] px-4 py-2 text-sm font-semibold text-white hover:bg-[#194735]"
              >
                <Plus className="h-4 w-4" />
                Add Food
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-6">
            <select
              value={mealSlot}
              onChange={(e) =>
                setMealSlot(
                  e.target.value as "BREAKFAST" | "LUNCH" | "SNACK" | "DINNER"
                )
              }
              className="rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            >
              <option value="BREAKFAST">Breakfast</option>
              <option value="LUNCH">Lunch</option>
              <option value="SNACK">Snack</option>
              <option value="DINNER">Dinner</option>
            </select>
            <input
              type="text"
              required
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Food name"
              className="sm:col-span-2 rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={customCal}
              onChange={(e) => setCustomCal(Number(e.target.value))}
              placeholder="kcal"
              className="rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={customP}
              onChange={(e) => setCustomP(Number(e.target.value))}
              placeholder="Protein (g)"
              className="rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={customC}
              onChange={(e) => setCustomC(Number(e.target.value))}
              placeholder="Carbs (g)"
              className="rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={customF}
              onChange={(e) => setCustomF(Number(e.target.value))}
              placeholder="Fat (g)"
              className="rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-md bg-[#286B52] px-4 py-2 text-sm font-semibold text-white"
            >
              Log Custom
            </button>
          </div>
        )}
      </form>

      {/* Food Log List */}
      <div className="rounded-lg border border-[#E6E9E5] bg-white p-6">
        <h3 className="text-base font-bold">Today&apos;s Food Log</h3>
        {initialLogs.length === 0 ? (
          <p className="mt-3 text-sm text-[#747B76]">
            No food entries logged yet today.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#E6E9E5]">
            {initialLogs.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <span className="text-[11px] font-bold text-[#286B52] uppercase">
                    {item.mealSlot}
                  </span>
                  <p className="text-sm font-semibold text-[#171A19]">
                    {item.customName}
                  </p>
                  <p className="text-xs text-[#747B76]">
                    {item.calories} kcal · {item.proteinG}g P · {item.carbsG}g C ·{" "}
                    {item.fatG}g F
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteLog(item.id)}
                  aria-label="Delete food log"
                  className="rounded p-1.5 text-[#747B76] hover:bg-[#F4F5F2] hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
