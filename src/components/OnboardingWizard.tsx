"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  Lock,
} from "lucide-react";
import { evaluateSafetyScreening } from "@/lib/safety";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const EQUIPMENT_LIST = [
  "BARBELL",
  "DUMBBELL",
  "CABLE",
  "MACHINE",
  "KETTLEBELL",
  "BAND",
  "BENCH",
  "PULLUP_BAR",
];
const INJURY_FLAGS = [
  { key: "SHOULDER_ACUTE", label: "Shoulder Pain / Impingement" },
  { key: "KNEE_ACUTE", label: "Knee Pain / Tendon Sensitivity" },
  { key: "LOWER_BACK_ACUTE", label: "Lower Back Pain / Disc Sensitivity" },
  { key: "WRIST_INJURY", label: "Wrist Strain" },
];
const HEALTH_CONDITIONS = [
  { key: "CARDIAC", label: "Heart / Cardiovascular Condition" },
  { key: "UNCONTROLLED_HYPERTENSION", label: "Uncontrolled High Blood Pressure" },
  { key: "DIABETES_UNSTABLE", label: "Metabolic / Blood Sugar Condition" },
  { key: "RECENT_SURGERY", label: "Recent Surgery or Rehab" },
  { key: "MEDICAL_OTHER", label: "Other Medical Condition Requiring Guidance" },
];

export function OnboardingWizard({
  initialProfile,
  exerciseNames,
}: {
  initialProfile?: {
    age?: number | null;
    sex?: string | null;
    heightCm?: number | null;
    weightKg?: number | null;
    targetWeightKg?: number | null;
    units?: string;
    activityLevel?: string;
    experienceLevel?: string;
    primaryGoal?: string;
    sportInterest?: string | null;
    trainingEnvironment?: string;
    daysPerWeek?: number;
    workoutDurationMin?: number;
    dietaryType?: string;
    budgetLevel?: string;
    mealFrequency?: number;
  } | null;
  exerciseNames: string[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Personal
  const [age, setAge] = useState(initialProfile?.age ?? 25);
  const [sex, setSex] = useState<"MALE" | "FEMALE" | "OTHER">(
    (initialProfile?.sex as "MALE" | "FEMALE" | "OTHER") ?? "MALE"
  );
  const [units, setUnits] = useState<"METRIC" | "IMPERIAL">(
    (initialProfile?.units as "METRIC" | "IMPERIAL") ?? "METRIC"
  );
  const [heightCm, setHeightCm] = useState(initialProfile?.heightCm ?? 175);
  const [weightKg, setWeightKg] = useState(initialProfile?.weightKg ?? 74);
  const [targetWeightKg, setTargetWeightKg] = useState<string>(
    initialProfile?.targetWeightKg ? String(initialProfile.targetWeightKg) : ""
  );
  const [activityLevel, setActivityLevel] = useState(
    initialProfile?.activityLevel ?? "MODERATE"
  );

  // Step 2: Goals & Timeline
  const [experienceLevel, setExperienceLevel] = useState(
    initialProfile?.experienceLevel ?? "BEGINNER"
  );
  const [primaryGoal, setPrimaryGoal] = useState(
    initialProfile?.primaryGoal ?? "MUSCLE_BUILDING"
  );
  const [secondaryGoals, setSecondaryGoals] = useState<string[]>([]);
  const [sportInterest, setSportInterest] = useState<string>(
    initialProfile?.sportInterest ?? ""
  );
  const [durationWeeks, setDurationWeeks] = useState(12);
  const [customWeeks, setCustomWeeks] = useState(10);
  const [useCustomWeeks, setUseCustomWeeks] = useState(false);

  // Step 3: Environment & Schedule
  const [trainingEnvironment, setTrainingEnvironment] = useState(
    initialProfile?.trainingEnvironment ?? "COMMERCIAL_GYM"
  );
  const [availableEquipment, setAvailableEquipment] = useState<string[]>([
    "BARBELL",
    "DUMBBELL",
    "CABLE",
    "MACHINE",
  ]);
  const [daysPerWeek, setDaysPerWeek] = useState(
    initialProfile?.daysPerWeek ?? 4
  );
  const [workoutDurationMin, setWorkoutDurationMin] = useState(
    initialProfile?.workoutDurationMin ?? 60
  );
  const [preferredDays, setPreferredDays] = useState<string[]>([
    "Mon",
    "Tue",
    "Thu",
    "Fri",
  ]);
  const [favouriteExercises, setFavouriteExercises] = useState<string[]>([]);
  const [dislikedExercises, setDislikedExercises] = useState<string[]>([]);

  // Step 4: Nutrition & Safety
  const [dietaryType, setDietaryType] = useState(
    initialProfile?.dietaryType ?? "PAKISTANI_TRADITIONAL"
  );
  const [budgetLevel, setBudgetLevel] = useState(
    initialProfile?.budgetLevel ?? "MODERATE"
  );
  const [mealFrequency, setMealFrequency] = useState(
    initialProfile?.mealFrequency ?? 4
  );
  const [allergiesText, setAllergiesText] = useState("");
  const [injuries, setInjuries] = useState<string[]>([]);
  const [healthConditions, setHealthConditions] = useState<string[]>([]);
  const [pregnantOrPostpartum, setPregnantOrPostpartum] = useState(false);
  const [eatingDisorderHistory, setEatingDisorderHistory] = useState(false);
  const [safetyNotes, setSafetyNotes] = useState("");

  const safetyPreview = evaluateSafetyScreening({
    age,
    pregnantOrPostpartum,
    eatingDisorderHistory,
    healthConditions,
    injuries,
    primaryGoal,
  });

  function toggleArrayItem(
    list: string[],
    setList: (v: string[]) => void,
    val: string
  ) {
    if (list.includes(val)) {
      setList(list.filter((x) => x !== val));
    } else {
      setList([...list, val]);
    }
  }

  async function handleFinish() {
    setSubmitting(true);
    setError(null);
    const finalWeeks = useCustomWeeks ? customWeeks : durationWeeks;
    const restDays = DAYS.filter((d) => !preferredDays.includes(d));
    const allergies = allergiesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: Number(age),
          sex,
          heightCm: Number(heightCm),
          weightKg: Number(weightKg),
          targetWeightKg: targetWeightKg ? Number(targetWeightKg) : null,
          units,
          activityLevel,
          experienceLevel,
          primaryGoal,
          secondaryGoals,
          sportInterest: sportInterest || null,
          trainingEnvironment,
          availableEquipment,
          daysPerWeek: Number(daysPerWeek),
          workoutDurationMin: Number(workoutDurationMin),
          preferredDays,
          restDays,
          durationWeeks: Number(finalWeeks),
          favouriteExercises,
          dislikedExercises,
          injuries,
          movementLimitations: [],
          exercisesToAvoid: dislikedExercises,
          healthConditions,
          pregnantOrPostpartum,
          eatingDisorderHistory,
          dietaryType,
          budgetLevel,
          mealFrequency: Number(mealFrequency),
          allergies,
          restrictions: [],
          safetyNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save assessment.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-bold text-[#747B76]">
          <span>STEP {step} OF 4</span>
          <span>
            {step === 1 && "Personal Baseline"}
            {step === 2 && "Goals & Transformation Timeline"}
            {step === 3 && "Schedule, Equipment & Preferences"}
            {step === 4 && "Nutrition & Clinical Safety Screening"}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6E9E5]">
          <div
            className="h-full bg-[#286B52] transition-all"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      <div className="rounded-lg border border-[#E6E9E5] bg-white p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#171A19]">
                Personal Metrics &amp; Activity Baseline
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#747B76]">
                <Lock className="h-3.5 w-3.5 text-[#286B52]" />
                Used strictly for Mifflin-St Jeor BMR/TDEE energy estimates and age-safe programming.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold">Age</label>
                <input
                  type="number"
                  min={13}
                  max={95}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Sex (for BMR calculation)
                </label>
                <select
                  value={sex}
                  onChange={(e) =>
                    setSex(e.target.value as "MALE" | "FEMALE" | "OTHER")
                  }
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Prefer neutral estimate</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Preferred Units
                </label>
                <select
                  value={units}
                  onChange={(e) =>
                    setUnits(e.target.value as "METRIC" | "IMPERIAL")
                  }
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                >
                  <option value="METRIC">Metric (kg / cm)</option>
                  <option value="IMPERIAL">Imperial display (lbs / ft)</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold">Height (cm)</label>
                <input
                  type="number"
                  min={110}
                  max={240}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Current Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={30}
                  max={260}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Optional Target Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  placeholder="Optional"
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold">
                Daily Activity Level (outside gym)
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              >
                <option value="SEDENTARY">Sedentary (desk job, &lt;4,000 steps/day)</option>
                <option value="LIGHT">Lightly Active (4,000–7,000 steps/day)</option>
                <option value="MODERATE">Moderately Active (7,000–10,000 steps/day)</option>
                <option value="ACTIVE">Active (physical job or 10,000+ steps)</option>
                <option value="VERY_ACTIVE">Very Active (athlete / heavy manual work)</option>
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#171A19]">
                Experience, Goal Profile &amp; Timeline
              </h2>
              <p className="mt-1 text-xs text-[#747B76]">
                Combine goals freely and pick a realistic milestone timeframe.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2">
                Training Experience
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { key: "COMPLETE_BEGINNER", label: "Complete Beginner (0–3 months)" },
                  { key: "BEGINNER", label: "Beginner (3–12 months)" },
                  { key: "INTERMEDIATE", label: "Intermediate (1–3 years)" },
                  { key: "ADVANCED", label: "Advanced (3+ years consistent)" },
                ].map((e) => (
                  <button
                    key={e.key}
                    type="button"
                    onClick={() => setExperienceLevel(e.key)}
                    className={`rounded-md border px-3 py-2.5 text-left text-xs font-semibold ${
                      experienceLevel === e.key
                        ? "border-[#286B52] bg-[#286B52] text-white"
                        : "border-[#E6E9E5] bg-[#F4F5F2] text-[#171A19]"
                    }`}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2">
                Primary Goal Profile
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { key: "MUSCLE_BUILDING", label: "Muscle Building (Hypertrophy)" },
                  { key: "LEAN_ATHLETIC", label: "Lean & Athletic (Conditioning)" },
                  { key: "FAT_LOSS", label: "Fat Loss & Fitness (Sustainable)" },
                  { key: "STRENGTH_PERFORMANCE", label: "Strength & Performance" },
                ].map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setPrimaryGoal(g.key)}
                    className={`rounded-md border px-3 py-2.5 text-left text-xs font-semibold ${
                      primaryGoal === g.key
                        ? "border-[#286B52] bg-[#286B52] text-white"
                        : "border-[#E6E9E5] bg-[#F4F5F2] text-[#171A19]"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2">
                Secondary Goals (optional combination)
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  "Improve Endurance",
                  "Sports Performance",
                  "General Health & Mobility",
                  "Core Stability",
                ].map((sg) => (
                  <button
                    key={sg}
                    type="button"
                    onClick={() =>
                      toggleArrayItem(secondaryGoals, setSecondaryGoals, sg)
                    }
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      secondaryGoals.includes(sg)
                        ? "bg-[#171A19] text-white"
                        : "bg-[#F4F5F2] text-[#747B76]"
                    }`}
                  >
                    {sg}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold">
                  Goal Timeline (Milestone Planner)
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {[4, 8, 12, 16, 26].map((wk) => (
                    <button
                      key={wk}
                      type="button"
                      onClick={() => {
                        setUseCustomWeeks(false);
                        setDurationWeeks(wk);
                      }}
                      className={`rounded px-2.5 py-1.5 text-xs font-semibold ${
                        !useCustomWeeks && durationWeeks === wk
                          ? "bg-[#286B52] text-white"
                          : "bg-[#F4F5F2] text-[#171A19]"
                      }`}
                    >
                      {wk === 26 ? "6 Months" : `${wk} Weeks`}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setUseCustomWeeks(true)}
                    className={`rounded px-2.5 py-1.5 text-xs font-semibold ${
                      useCustomWeeks
                        ? "bg-[#286B52] text-white"
                        : "bg-[#F4F5F2] text-[#171A19]"
                    }`}
                  >
                    Custom
                  </button>
                </div>
                {useCustomWeeks && (
                  <input
                    type="number"
                    min={4}
                    max={52}
                    value={customWeeks}
                    onChange={(e) => setCustomWeeks(Number(e.target.value))}
                    className="mt-2 w-32 rounded-md border border-[#E6E9E5] px-3 py-1.5 text-xs"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Supplementary Sport Mode (Optional)
                </label>
                <select
                  value={sportInterest}
                  onChange={(e) => setSportInterest(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                >
                  <option value="">None / General Fitness</option>
                  <option value="CRICKET">Cricket</option>
                  <option value="FOOTBALL">Football</option>
                  <option value="BASKETBALL">Basketball</option>
                  <option value="RUNNING">Running</option>
                  <option value="BOXING">Boxing Fitness</option>
                  <option value="CYCLING">Cycling</option>
                  <option value="ATHLETIC">General Athletic Conditioning</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#171A19]">
                Training Environment, Schedule &amp; Exercise Preferences
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold">
                  Training Environment
                </label>
                <select
                  value={trainingEnvironment}
                  onChange={(e) => setTrainingEnvironment(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                >
                  <option value="COMMERCIAL_GYM">Commercial Full Gym</option>
                  <option value="HOME_GYM">Home Gym</option>
                  <option value="MINIMAL_EQUIPMENT">Minimal Equipment</option>
                  <option value="BODYWEIGHT_ONLY">Bodyweight Only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Days Available / Week
                </label>
                <select
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                >
                  {[2, 3, 4, 5, 6].map((d) => (
                    <option key={d} value={d}>
                      {d} days / week
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Session Duration (min)
                </label>
                <select
                  value={workoutDurationMin}
                  onChange={(e) => setWorkoutDurationMin(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                >
                  {[30, 45, 60, 75, 90].map((m) => (
                    <option key={m} value={m}>
                      {m} minutes
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Preferred Training Days
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() =>
                      toggleArrayItem(preferredDays, setPreferredDays, day)
                    }
                    className={`rounded px-3 py-1.5 text-xs font-semibold ${
                      preferredDays.includes(day)
                        ? "bg-[#286B52] text-white"
                        : "bg-[#F4F5F2] text-[#747B76]"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Available Equipment
              </label>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_LIST.map((eq) => (
                  <button
                    key={eq}
                    type="button"
                    onClick={() =>
                      toggleArrayItem(
                        availableEquipment,
                        setAvailableEquipment,
                        eq
                      )
                    }
                    className={`rounded px-2.5 py-1 text-xs font-semibold ${
                      availableEquipment.includes(eq)
                        ? "bg-[#171A19] text-white"
                        : "bg-[#F4F5F2] text-[#747B76]"
                    }`}
                  >
                    {eq.replace(/_/g, " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Favourite Exercises (prioritized)
                </label>
                <div className="max-h-36 overflow-y-auto rounded border border-[#E6E9E5] p-2 space-y-1">
                  {exerciseNames.slice(0, 18).map((name) => (
                    <label
                      key={`fav-${name}`}
                      className="flex items-center gap-2 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={favouriteExercises.includes(name)}
                        onChange={() =>
                          toggleArrayItem(
                            favouriteExercises,
                            setFavouriteExercises,
                            name
                          )
                        }
                        className="accent-[#286B52]"
                      />
                      <span>{name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Disliked / Exercises to Avoid
                </label>
                <div className="max-h-36 overflow-y-auto rounded border border-[#E6E9E5] p-2 space-y-1">
                  {exerciseNames.slice(0, 18).map((name) => (
                    <label
                      key={`dis-${name}`}
                      className="flex items-center gap-2 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={dislikedExercises.includes(name)}
                        onChange={() =>
                          toggleArrayItem(
                            dislikedExercises,
                            setDislikedExercises,
                            name
                          )
                        }
                        className="accent-[#171A19]"
                      />
                      <span>{name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#171A19]">
                Nutrition Preferences &amp; Safety Screening
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold">
                  Dietary Preference
                </label>
                <select
                  value={dietaryType}
                  onChange={(e) => setDietaryType(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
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
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Budget Tier
                </label>
                <select
                  value={budgetLevel}
                  onChange={(e) => setBudgetLevel(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                >
                  <option value="BUDGET">Budget-Conscious</option>
                  <option value="MODERATE">Moderate</option>
                  <option value="FLEXIBLE">Flexible</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Meals / Day
                </label>
                <select
                  value={mealFrequency}
                  onChange={(e) => setMealFrequency(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                >
                  {[3, 4, 5].map((m) => (
                    <option key={m} value={m}>
                      {m} meals / day
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold">
                Allergies or Foods to Exclude (comma-separated)
              </label>
              <input
                type="text"
                value={allergiesText}
                onChange={(e) => setAllergiesText(e.target.value)}
                placeholder="e.g. peanuts, shellfish, lactose"
                className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
              />
            </div>

            <div className="border-t border-[#E6E9E5] pt-4 space-y-3">
              <h3 className="text-sm font-bold text-[#171A19]">
                Injuries &amp; Health Safety Screening
              </h3>

              <div className="grid gap-2 sm:grid-cols-2">
                {INJURY_FLAGS.map((inj) => (
                  <label
                    key={inj.key}
                    className="flex items-center gap-2 rounded border border-[#E6E9E5] bg-[#F4F5F2] p-2.5 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={injuries.includes(inj.key)}
                      onChange={() =>
                        toggleArrayItem(injuries, setInjuries, inj.key)
                      }
                      className="accent-[#286B52]"
                    />
                    <span>{inj.label}</span>
                  </label>
                ))}
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {HEALTH_CONDITIONS.map((cond) => (
                  <label
                    key={cond.key}
                    className="flex items-center gap-2 rounded border border-[#E6E9E5] p-2.5 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={healthConditions.includes(cond.key)}
                      onChange={() =>
                        toggleArrayItem(
                          healthConditions,
                          setHealthConditions,
                          cond.key
                        )
                      }
                      className="accent-[#286B52]"
                    />
                    <span>{cond.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pregnantOrPostpartum}
                    onChange={(e) => setPregnantOrPostpartum(e.target.checked)}
                    className="accent-[#286B52]"
                  />
                  <span>Pregnant or early postpartum</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={eatingDisorderHistory}
                    onChange={(e) => setEatingDisorderHistory(e.target.checked)}
                    className="accent-[#286B52]"
                  />
                  <span>History of eating disorder concerns</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Additional Limitations or Notes (Optional)
                </label>
                <input
                  type="text"
                  value={safetyNotes}
                  onChange={(e) => setSafetyNotes(e.target.value)}
                  placeholder="Any movement notes..."
                  className="mt-1 w-full rounded-md border border-[#E6E9E5] px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Live Clinical Safety Guardrail Preview */}
            <div
              className={`rounded-lg border p-4 text-xs ${
                safetyPreview.safetyReferralRequired
                  ? "border-amber-300 bg-amber-50 text-amber-950"
                  : "border-[#286B52]/30 bg-[#F4F5F2] text-[#171A19]"
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {safetyPreview.safetyReferralRequired ? (
                  <ShieldAlert className="h-4 w-4 text-amber-700" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-[#286B52]" />
                )}
                <span>{safetyPreview.guidanceHeadline}</span>
              </div>
              <ul className="mt-2 space-y-1 leading-relaxed">
                {safetyPreview.guidanceDetails.map((g, i) => (
                  <li key={i}>• {g}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {error && (
          <p className="mt-4 rounded-md bg-red-50 p-3 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-[#E6E9E5] pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E9E5] px-4 py-2 text-sm font-semibold text-[#171A19] hover:bg-[#F4F5F2]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#286B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#194735]"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleFinish}
              className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#194735] disabled:opacity-60"
            >
              {submitting
                ? "Generating Program & Nutrition..."
                : "Generate My Personalized System"}
              <CheckCircle2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
