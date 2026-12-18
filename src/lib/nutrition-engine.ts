import type { FoodItem } from "@prisma/client";

export type DietTypeKey =
  | "BALANCED"
  | "MUSCLE_BUILDING"
  | "FAT_LOSS"
  | "MAINTENANCE"
  | "HIGH_PROTEIN"
  | "VEGETARIAN"
  | "VEGAN"
  | "PAKISTANI_TRADITIONAL"
  | "BUDGET_CONSCIOUS";

export interface NutritionCalculationInput {
  age: number;
  sex: "MALE" | "FEMALE" | "OTHER";
  heightCm: number;
  weightKg: number;
  activityLevel:
    | "SEDENTARY"
    | "LIGHT"
    | "MODERATE"
    | "ACTIVE"
    | "VERY_ACTIVE";
  primaryGoal:
    | "MUSCLE_BUILDING"
    | "LEAN_ATHLETIC"
    | "FAT_LOSS"
    | "STRENGTH_PERFORMANCE";
  dietType: DietTypeKey;
  budgetLevel: "BUDGET" | "MODERATE" | "FLEXIBLE";
  mealFrequency: number;
  restrictAggressiveNutrition?: boolean;
  allergies?: string[];
  restrictions?: string[];
}

export interface CalculatedNutritionTargets {
  bmrEstimate: number;
  tdeeEstimate: number;
  targetCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  waterTargetMl: number;
  safetyRestricted: boolean;
  safetyMessage: string | null;
  disclaimer: string;
}

const ACTIVITY_MULTIPLIERS: Record<
  NutritionCalculationInput["activityLevel"],
  number
> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  VERY_ACTIVE: 1.9,
};

export function calculateNutritionTargets(
  input: NutritionCalculationInput
): CalculatedNutritionTargets {
  // Validated Mifflin-St Jeor Equation (for OTHER, average constant -78)
  const sexOffset =
    input.sex === "MALE" ? 5 : input.sex === "FEMALE" ? -161 : -78;
  const rawBmr =
    10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + sexOffset;
  const bmrEstimate = Math.max(1000, Math.round(rawBmr));
  const multiplier = ACTIVITY_MULTIPLIERS[input.activityLevel] ?? 1.55;
  const tdeeEstimate = Math.round(bmrEstimate * multiplier);

  let targetCalories = tdeeEstimate;
  let safetyMessage: string | null = null;

  if (input.restrictAggressiveNutrition) {
    // Do not apply aggressive deficits or surplus manipulation
    targetCalories = tdeeEstimate;
    safetyMessage =
      "Based on your safety profile (age, pregnancy, medical, or eating-disorder flag), aggressive caloric deficits or surplus targets are disabled. Estimates default to balanced maintenance energy — please consult a qualified physician or registered dietitian.";
  } else if (input.primaryGoal === "FAT_LOSS") {
    // Cap deficit safely at max 450 kcal or 18% below TDEE, never below conservative floor
    const maxDeficit = Math.min(450, Math.round(tdeeEstimate * 0.18));
    const safeFloor = input.sex === "MALE" ? 1500 : 1300;
    targetCalories = Math.max(safeFloor, tdeeEstimate - maxDeficit);
  } else if (input.primaryGoal === "MUSCLE_BUILDING") {
    targetCalories = tdeeEstimate + 250;
  } else if (input.primaryGoal === "STRENGTH_PERFORMANCE") {
    targetCalories = tdeeEstimate + 150;
  } else {
    targetCalories = tdeeEstimate;
  }

  // Macro distribution
  const proteinPerKg =
    input.dietType === "HIGH_PROTEIN" ||
    input.primaryGoal === "MUSCLE_BUILDING" ||
    input.primaryGoal === "FAT_LOSS"
      ? 1.9
      : 1.7;
  const proteinGrams = Math.round(
    Math.min(220, Math.max(60, input.weightKg * proteinPerKg))
  );
  const fatCalories = Math.round(targetCalories * 0.27);
  const fatGrams = Math.max(40, Math.round(fatCalories / 9));
  const remainingCalories = Math.max(
    200,
    targetCalories - proteinGrams * 4 - fatGrams * 9
  );
  const carbsGrams = Math.round(remainingCalories / 4);
  const waterTargetMl = Math.round(Math.max(2200, input.weightKg * 35));

  return {
    bmrEstimate,
    tdeeEstimate,
    targetCalories,
    proteinGrams,
    carbsGrams,
    fatGrams,
    waterTargetMl,
    safetyRestricted: Boolean(input.restrictAggressiveNutrition),
    safetyMessage,
    disclaimer:
      "All calorie, macronutrient, and BMR/TDEE figures are estimates derived from the Mifflin-St Jeor equation and standard USDA/food composition reference averages. Individual metabolism varies.",
  };
}

export interface GeneratedMealSuggestion {
  mealSlot: "BREAKFAST" | "LUNCH" | "SNACK" | "DINNER";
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

function parseTags(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((x) => String(x).toUpperCase()) : [];
  } catch {
    return [];
  }
}

export function buildDailyMealSuggestions(
  foods: FoodItem[],
  input: {
    targetCalories: number;
    dietType: DietTypeKey;
    budgetLevel: "BUDGET" | "MODERATE" | "FLEXIBLE";
    mealFrequency: number;
    allergies?: string[];
  }
): GeneratedMealSuggestion[] {
  const allergySet = new Set(
    (input.allergies ?? []).map((a) => a.toLowerCase())
  );

  const compatibleFoods = foods.filter((f) => {
    if (!f.isPublished) return false;
    const tags = parseTags(f.dietTagsJson);
    if (input.dietType === "VEGAN" && !tags.includes("VEGAN")) return false;
    if (
      input.dietType === "VEGETARIAN" &&
      !tags.includes("VEGETARIAN") &&
      !tags.includes("VEGAN")
    ) {
      return false;
    }
    if (
      (input.budgetLevel === "BUDGET" || input.dietType === "BUDGET_CONSCIOUS") &&
      f.budgetTier === "PREMIUM"
    ) {
      return false;
    }
    const lowerName = f.name.toLowerCase();
    for (const allergen of allergySet) {
      if (allergen && allergen !== "none" && lowerName.includes(allergen)) {
        return false;
      }
    }
    return true;
  });

  const pool = compatibleFoods.length >= 6 ? compatibleFoods : foods;
  const bySlug = new Map(pool.map((f) => [f.slug, f]));
  const pick = (slugs: string[]) => {
    for (const s of slugs) {
      const found = bySlug.get(s);
      if (found) return found;
    }
    return pool[0];
  };

  const isPakistani = input.dietType === "PAKISTANI_TRADITIONAL";
  const isVegan = input.dietType === "VEGAN";
  const isVeg = input.dietType === "VEGETARIAN";

  const makeSlot = (
    mealSlot: GeneratedMealSuggestion["mealSlot"],
    name: string,
    picks: Array<{ food: FoodItem | undefined; multiplier: number }>,
    prepInstructions: string,
    alternatives: string[]
  ): GeneratedMealSuggestion => {
    const items = picks
      .filter((p): p is { food: FoodItem; multiplier: number } => Boolean(p.food))
      .map(({ food, multiplier }) => ({
        foodSlug: food.slug,
        name: food.name,
        portion:
          multiplier === 1
            ? food.servingLabel
            : `${multiplier}x (${food.servingLabel})`,
        calories: Math.round(food.calories * multiplier),
        proteinG: Math.round(food.proteinG * multiplier * 10) / 10,
        carbsG: Math.round(food.carbsG * multiplier * 10) / 10,
        fatG: Math.round(food.fatG * multiplier * 10) / 10,
      }));

    return {
      mealSlot,
      name,
      items,
      totalCalories: items.reduce((s, i) => s + i.calories, 0),
      totalProteinG: Math.round(items.reduce((s, i) => s + i.proteinG, 0)),
      totalCarbsG: Math.round(items.reduce((s, i) => s + i.carbsG, 0)),
      totalFatG: Math.round(items.reduce((s, i) => s + i.fatG, 0)),
      prepInstructions,
      alternatives,
    };
  };

  const scaleFactor = Math.max(0.75, Math.min(1.4, input.targetCalories / 2200));
  const roundHalf = (n: number) => Math.max(0.5, Math.round(n * 2) / 2);

  const breakfast = isVegan
    ? makeSlot(
        "BREAKFAST",
        "Plant Protein Oats & Chana Bowl",
        [
          { food: pick(["rolled-oats", "daliya-porridge"]), multiplier: roundHalf(1.5 * scaleFactor) },
          { food: pick(["roasted-peanuts", "almonds-raw"]), multiplier: 1 },
          { food: pick(["banana-medium", "apple-medium"]), multiplier: 1 },
        ],
        "Simmer oats in water or unsweetened soy milk for 5 minutes; top with sliced banana and nuts.",
        ["Besan chilla (chickpea flour pancakes) with mixed herbs", "Boiled kala chana chaat with fruit"]
      )
    : isPakistani || isVeg
      ? makeSlot(
          "BREAKFAST",
          isVeg ? "Desi Oats, Milk & Yogurt Bowl" : "Anda Paratha-Alternative: Eggs, Roti & Dahi",
          isVeg
            ? [
                { food: pick(["rolled-oats"]), multiplier: roundHalf(1.5 * scaleFactor) },
                { food: pick(["low-fat-milk"]), multiplier: 1 },
                { food: pick(["plain-yogurt-dahi"]), multiplier: 1 },
                { food: pick(["banana-medium"]), multiplier: 1 },
              ]
            : [
                { food: pick(["whole-eggs"]), multiplier: roundHalf(1.5 * scaleFactor) },
                { food: pick(["whole-wheat-roti"]), multiplier: 1 },
                { food: pick(["plain-yogurt-dahi"]), multiplier: 1 },
              ],
          "Scramble or boil eggs with minimal oil (1 tsp), serve with freshly baked whole wheat roti and plain dahi.",
          ["Oats cooked in milk with 2 boiled eggs", "Moong daal chilla with plain yogurt"]
        )
      : makeSlot(
          "BREAKFAST",
          "High-Protein Oats & Eggs Plate",
          [
            { food: pick(["whole-eggs"]), multiplier: 1.5 },
            { food: pick(["rolled-oats"]), multiplier: roundHalf(1 * scaleFactor) },
            { food: pick(["banana-medium"]), multiplier: 1 },
          ],
          "Cook oats in water or milk; serve alongside scrambled eggs and sliced banana.",
          ["Greek/plain yogurt parfait with oats and almonds", "Whole-wheat toast with 3 eggs and fruit"]
        );

  const lunch = isVegan
    ? makeSlot(
        "LUNCH",
        "Masoor Daal, Chana & Basmati Rice Bowl",
        [
          { food: pick(["masoor-daal-cooked"]), multiplier: roundHalf(1.5 * scaleFactor) },
          { food: pick(["boiled-chana-chickpeas"]), multiplier: 1 },
          { food: pick(["basmati-rice-steamed"]), multiplier: roundHalf(1 * scaleFactor) },
          { food: pick(["mixed-seasonal-sabzi"]), multiplier: 1 },
        ],
        "Serve warm cooked daal and boiled chickpeas over steamed basmati rice with a side of sautéed seasonal vegetables.",
        ["Rajma (kidney beans) with whole-wheat roti and salad", "Tofu/soya chunks stir-fry with rice"]
      )
    : isVeg
      ? makeSlot(
          "LUNCH",
          "Daal, Paneer / Yogurt & Roti Plate",
          [
            { food: pick(["masoor-daal-cooked"]), multiplier: roundHalf(1.5 * scaleFactor) },
            { food: pick(["paneer-cottage-cheese", "plain-yogurt-dahi"]), multiplier: 1 },
            { food: pick(["whole-wheat-roti"]), multiplier: roundHalf(1.5 * scaleFactor) },
            { food: pick(["mixed-seasonal-sabzi"]), multiplier: 1 },
          ],
          "Pair thick masoor or moong daal with grilled/lightly spiced paneer, whole wheat roti, and seasonal sabzi.",
          ["Chana masala with steamed basmati rice and dahi", "Lobia (black-eyed peas) with roti"]
        )
      : makeSlot(
          "LUNCH",
          isPakistani
            ? "Grilled Chicken Tikka, Basmati Rice & Daal"
            : "Herb Chicken, Basmati Rice & Vegetables",
          [
            { food: pick(["chicken-breast-grilled", "chicken-tikka-lean"]), multiplier: roundHalf(1.2 * scaleFactor) },
            { food: pick(["basmati-rice-steamed"]), multiplier: roundHalf(1.2 * scaleFactor) },
            { food: pick(["masoor-daal-cooked"]), multiplier: 1 },
            { food: pick(["mixed-seasonal-sabzi"]), multiplier: 1 },
          ],
          "Marinate chicken in yogurt, garlic, cumin, and lemon; grill or pan-sear with 1 tsp oil and serve with steamed rice and daal.",
          ["Home-style chicken karahi (light oil) with 2 rotis", "Grilled rohu fish with rice and kachumber salad"]
        );

  const snack = makeSlot(
    "SNACK",
    isVegan ? "Roasted Chana & Fruit" : "Dahi / Milk & Roasted Nuts",
    isVegan
      ? [
          { food: pick(["boiled-chana-chickpeas"]), multiplier: 1 },
          { food: pick(["apple-medium", "guava-fresh"]), multiplier: 1 },
          { food: pick(["roasted-peanuts"]), multiplier: 0.5 },
        ]
      : [
          { food: pick(["plain-yogurt-dahi", "low-fat-milk"]), multiplier: 1 },
          { food: pick(["almonds-raw", "roasted-peanuts"]), multiplier: 1 },
          { food: pick(["guava-fresh", "apple-medium"]), multiplier: 1 },
        ],
    "Quick afternoon protein and micronutrient snack; swap almonds for roasted peanuts for a lower-cost option.",
    ["1 glass unsweetened lassi + roasted chana", "2 boiled egg whites + 1 banana"]
  );

  const dinner = isVegan || isVeg
    ? makeSlot(
        "DINNER",
        "Moong Daal, Sabzi & Whole Wheat Roti",
        [
          { food: pick(["moong-daal-cooked", "masoor-daal-cooked"]), multiplier: roundHalf(1.5 * scaleFactor) },
          { food: pick(["whole-wheat-roti"]), multiplier: roundHalf(1.5 * scaleFactor) },
          { food: pick(["mixed-seasonal-sabzi"]), multiplier: 1.5 },
        ],
        "Light, digestible evening meal with whole-grain roti, protein-rich lentils, and fiber-rich vegetables.",
        ["Kala chana salad with whole-wheat roti", "Vegetable khichdi with extra moong daal"]
      )
    : makeSlot(
        "DINNER",
        isPakistani
          ? "Lean Beef Keema / Fish, Roti & Sabzi"
          : "Baked Fish / Lean Beef, Roti & Greens",
        [
          { food: pick(["lean-beef-keema", "rohu-fish-grilled", "chicken-breast-grilled"]), multiplier: roundHalf(1 * scaleFactor) },
          { food: pick(["whole-wheat-roti"]), multiplier: roundHalf(1.5 * scaleFactor) },
          { food: pick(["mixed-seasonal-sabzi"]), multiplier: 1.5 },
        ],
        "Cook lean minced beef or fish fillets with onions, tomatoes, ginger, and minimal oil; serve with fresh roti and vegetables.",
        ["Chicken breast stir-fry with basmati rice", "2-egg bhurji with moong daal and 1 roti"]
      );

  const suggestions = [breakfast, lunch, dinner];
  if (input.mealFrequency >= 4) {
    suggestions.splice(2, 0, snack);
  }
  return suggestions;
}
