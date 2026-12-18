import type { Exercise } from "@prisma/client";

export type GoalProfileKey =
  | "MUSCLE_BUILDING"
  | "LEAN_ATHLETIC"
  | "FAT_LOSS"
  | "STRENGTH_PERFORMANCE";

export type ExperienceLevelKey =
  | "COMPLETE_BEGINNER"
  | "BEGINNER"
  | "INTERMEDIATE"
  | "ADVANCED";

export type TrainingEnvironmentKey =
  | "COMMERCIAL_GYM"
  | "HOME_GYM"
  | "MINIMAL_EQUIPMENT"
  | "BODYWEIGHT_ONLY";

export type SplitTypeKey =
  | "FULL_BODY"
  | "UPPER_LOWER"
  | "PUSH_PULL_LEGS"
  | "HYPERTROPHY_4_DAY"
  | "BRO_SPLIT"
  | "STRENGTH_FOCUSED"
  | "ATHLETIC_CONDITIONING"
  | "HOME_BODYWEIGHT";

export interface GoalProfileDefinition {
  key: GoalProfileKey;
  title: string;
  subtitle: string;
  description: string;
  pillars: string[];
  repRange: string;
  restRange: string;
  cardioWeeklyNote: string;
  proteinMultiplierPerKg: number;
}

export const GOAL_PROFILES: Record<GoalProfileKey, GoalProfileDefinition> = {
  MUSCLE_BUILDING: {
    key: "MUSCLE_BUILDING",
    title: "Muscle Building",
    subtitle: "Hypertrophy & Progressive Overload",
    description:
      "Structured resistance volume across key movement patterns to support muscular hypertrophy, steady progressive overload, and controlled recovery.",
    pillars: [
      "Hypertrophy rep ranges (6-15 reps) near controlled RPE 7-9",
      "10-18 weekly working sets per major muscle group scaled by experience",
      "Progressive overload tracked session-to-session",
      "Protein-focused nutrition & 7-9h sleep recovery strategy",
    ],
    repRange: "8-12",
    restRange: "90-120s",
    cardioWeeklyNote: "2x 20-25 min low-impact Zone 2 sessions for recovery",
    proteinMultiplierPerKg: 2.0,
  },
  LEAN_ATHLETIC: {
    key: "LEAN_ATHLETIC",
    title: "Lean & Athletic",
    subtitle: "Strength, Conditioning & Functional Mobility",
    description:
      "Balanced resistance training paired with work-capacity conditioning, rotational core stability, and joint mobility for versatile athletic fitness.",
    pillars: [
      "Compound strength lifts paired with unilateral & functional movements",
      "Structured aerobic & anaerobic conditioning intervals",
      "Core stability and thoracic/hip mobility integration",
      "Balanced macro nutrition supporting energy & lean composition",
    ],
    repRange: "6-12",
    restRange: "60-90s",
    cardioWeeklyNote: "2-3x structured conditioning & mobility finishers",
    proteinMultiplierPerKg: 1.8,
  },
  FAT_LOSS: {
    key: "FAT_LOSS",
    title: "Fat Loss & Fitness",
    subtitle: "Sustainable Fat Loss & Muscle Preservation",
    description:
      "Resistance-first programming designed to maintain lean muscle and strength while pairing moderate cardiovascular work with a sustainable nutrition deficit.",
    pillars: [
      "Full-body or upper/lower resistance sessions to preserve strength",
      "Low-impact sustainable cardio & daily step targets",
      "Moderate calorie deficit without crash dieting",
      "Adherence, recovery, and trend monitoring over scale fluctuations",
    ],
    repRange: "8-12",
    restRange: "60-90s",
    cardioWeeklyNote: "3x 25-35 min Zone 2 cardio + daily step consistency",
    proteinMultiplierPerKg: 2.0,
  },
  STRENGTH_PERFORMANCE: {
    key: "STRENGTH_PERFORMANCE",
    title: "Strength & Performance",
    subtitle: "Force Production, Technique & Benchmarks",
    description:
      "Lower-rep compound barbell and dumbbell progressions focused on movement quality, neural efficiency, targeted accessories, and measurable benchmarks.",
    pillars: [
      "Primary compound progressions (3-6 reps) with longer rest intervals",
      "Technical mastery & bar-speed consistency before load jumps",
      "Targeted accessory lifts for joint resilience and weak points",
      "Scheduled deloads and objective strength benchmarks",
    ],
    repRange: "4-6",
    restRange: "150-180s",
    cardioWeeklyNote: "2x 20 min recovery conditioning to support work capacity",
    proteinMultiplierPerKg: 1.8,
  },
};

export interface ProgramGenerationInput {
  goalProfile: GoalProfileKey;
  secondaryGoals?: string[];
  experienceLevel: ExperienceLevelKey;
  environment: TrainingEnvironmentKey;
  availableEquipment: string[];
  daysPerWeek: number;
  workoutDurationMin: number;
  preferredDays: string[];
  durationWeeks: number;
  favouriteExercises?: string[];
  dislikedExercises?: string[];
  excludedTags?: string[];
  sportInterest?: string | null;
  safetyReferralRequired?: boolean;
}

export interface PlannedExerciseItem {
  exerciseId: string;
  slug: string;
  name: string;
  muscleGroup: string;
  primaryMuscle: string;
  equipment: string;
  category: string;
  sets: number;
  reps: string;
  restSeconds: number;
  notes: string;
  alternatives: string[];
}

export interface GeneratedDayPlan {
  dayOfWeek: string;
  dayIndex: number;
  sessionTitle: string;
  isRestDay: boolean;
  focusMuscles: string[];
  estimatedMinutes: number;
  exercises: PlannedExerciseItem[];
}

export interface GeneratedPhasePlan {
  phaseNumber: number;
  title: string;
  focus: string;
  startWeek: number;
  endWeek: number;
  volumeTarget: string;
  intensityNote: string;
  deloadWeek: number | null;
}

export interface GeneratedMilestone {
  weekNumber: number;
  title: string;
  targetMetric: string;
}

export function selectTrainingSplit(input: {
  goalProfile: GoalProfileKey;
  experienceLevel: ExperienceLevelKey;
  environment: TrainingEnvironmentKey;
  daysPerWeek: number;
}): SplitTypeKey {
  const { goalProfile, experienceLevel, environment, daysPerWeek } = input;
  if (environment === "BODYWEIGHT_ONLY") {
    return "HOME_BODYWEIGHT";
  }
  if (goalProfile === "STRENGTH_PERFORMANCE" && daysPerWeek >= 3) {
    return "STRENGTH_FOCUSED";
  }
  if (goalProfile === "LEAN_ATHLETIC" && daysPerWeek >= 3) {
    return "ATHLETIC_CONDITIONING";
  }
  if (daysPerWeek <= 3) {
    return "FULL_BODY";
  }
  if (daysPerWeek === 4) {
    return goalProfile === "MUSCLE_BUILDING" &&
      (experienceLevel === "INTERMEDIATE" || experienceLevel === "ADVANCED")
      ? "HYPERTROPHY_4_DAY"
      : "UPPER_LOWER";
  }
  if (daysPerWeek === 5) {
    return experienceLevel === "ADVANCED" && goalProfile === "MUSCLE_BUILDING"
      ? "BRO_SPLIT"
      : "PUSH_PULL_LEGS";
  }
  return "PUSH_PULL_LEGS";
}

function getAllowedEquipment(
  environment: TrainingEnvironmentKey,
  explicitEquipment: string[]
): Set<string> {
  const normalized = new Set(explicitEquipment.map((e) => e.toUpperCase()));
  normalized.add("BODYWEIGHT");

  if (environment === "COMMERCIAL_GYM") {
    [
      "BARBELL",
      "DUMBBELL",
      "CABLE",
      "MACHINE",
      "KETTLEBELL",
      "BAND",
      "BENCH",
      "PULLUP_BAR",
    ].forEach((e) => normalized.add(e));
  } else if (environment === "HOME_GYM") {
    ["BARBELL", "DUMBBELL", "BENCH", "PULLUP_BAR", "BAND", "KETTLEBELL"].forEach(
      (e) => normalized.add(e)
    );
  } else if (environment === "MINIMAL_EQUIPMENT") {
    ["DUMBBELL", "BAND", "KETTLEBELL"].forEach((e) => normalized.add(e));
  }
  return normalized;
}

function parseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function filterSafeExercises(
  allExercises: Exercise[],
  input: ProgramGenerationInput
): Exercise[] {
  const allowedEquip = getAllowedEquipment(
    input.environment,
    input.availableEquipment
  );
  const dislikedSet = new Set(
    (input.dislikedExercises ?? []).map((x) => x.toLowerCase())
  );
  const excludedTags = new Set(
    (input.excludedTags ?? []).map((x) => x.toUpperCase())
  );

  return allExercises.filter((ex) => {
    if (!ex.isPublished) return false;
    if (!allowedEquip.has(ex.equipment.toUpperCase())) return false;
    if (
      dislikedSet.has(ex.slug.toLowerCase()) ||
      dislikedSet.has(ex.name.toLowerCase())
    ) {
      return false;
    }
    if (
      input.experienceLevel === "COMPLETE_BEGINNER" &&
      ex.difficulty === "ADVANCED"
    ) {
      return false;
    }
    const contras = parseJsonArray(ex.contraindicationsJson).map((c) =>
      c.toUpperCase()
    );
    if (contras.some((c) => excludedTags.has(c))) {
      return false;
    }
    if (
      input.safetyReferralRequired &&
      ex.category === "CONDITIONING" &&
      ex.difficulty === "ADVANCED"
    ) {
      return false;
    }
    return true;
  });
}

function pickExercisesForMuscles(
  pool: Exercise[],
  muscles: string[],
  count: number,
  favourites: Set<string>,
  goal: GoalProfileKey,
  experience: ExperienceLevelKey,
  alreadyUsed: Set<string>
): PlannedExerciseItem[] {
  const targetMuscles = new Set(muscles.map((m) => m.toUpperCase()));
  const candidates = pool
    .filter((ex) => targetMuscles.has(ex.muscleGroup.toUpperCase()))
    .sort((a, b) => {
      const aFav =
        favourites.has(a.slug.toLowerCase()) ||
        favourites.has(a.name.toLowerCase())
          ? 1
          : 0;
      const bFav =
        favourites.has(b.slug.toLowerCase()) ||
        favourites.has(b.name.toLowerCase())
          ? 1
          : 0;
      if (aFav !== bFav) return bFav - aFav;
      const aUsed = alreadyUsed.has(a.id) ? 1 : 0;
      const bUsed = alreadyUsed.has(b.id) ? 1 : 0;
      if (aUsed !== bUsed) return aUsed - bUsed;
      // Prefer compounds first
      const aComp = a.category === "COMPOUND" ? 0 : 1;
      const bComp = b.category === "COMPOUND" ? 0 : 1;
      return aComp - bComp;
    });

  const selected = candidates.slice(0, count);
  selected.forEach((ex) => alreadyUsed.add(ex.id));

  const baseSets =
    experience === "COMPLETE_BEGINNER"
      ? 2
      : experience === "BEGINNER"
        ? 3
        : experience === "INTERMEDIATE"
          ? 3
          : 4;

  const profileDef = GOAL_PROFILES[goal];

  return selected.map((ex) => {
    const isCompound = ex.category === "COMPOUND";
    const sets =
      ex.category === "MOBILITY" || ex.category === "CORE"
        ? Math.min(3, baseSets)
        : isCompound
          ? baseSets + (experience === "INTERMEDIATE" ? 1 : 0)
          : baseSets;

    const reps =
      ex.category === "CONDITIONING" || ex.category === "MOBILITY"
        ? ex.defaultReps
        : isCompound && goal === "STRENGTH_PERFORMANCE"
          ? "4-6"
          : isCompound && goal === "LEAN_ATHLETIC"
            ? "6-8"
            : profileDef.repRange;

    const restSeconds =
      isCompound && goal === "STRENGTH_PERFORMANCE"
        ? 150
        : isCompound
          ? 90
          : 60;

    return {
      exerciseId: ex.id,
      slug: ex.slug,
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      primaryMuscle: ex.primaryMuscle,
      equipment: ex.equipment,
      category: ex.category,
      sets,
      reps,
      restSeconds,
      notes: ex.techniqueNotes,
      alternatives: parseJsonArray(ex.alternativesJson),
    };
  });
}

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface SplitTemplateDay {
  title: string;
  muscles: string[];
}

function getSplitDayTemplates(
  split: SplitTypeKey,
  daysPerWeek: number,
  sportInterest?: string | null
): SplitTemplateDay[] {
  const sportTag = sportInterest ? ` + ${sportInterest} Prep` : "";
  switch (split) {
    case "FULL_BODY":
      return Array.from({ length: daysPerWeek }, (_, idx) => ({
        title: `Full Body ${String.fromCharCode(65 + idx)}${idx === 0 ? sportTag : ""}`,
        muscles:
          idx % 2 === 0
            ? ["LEGS", "CHEST", "BACK", "CORE"]
            : ["GLUTES", "SHOULDERS", "BACK", "BICEPS", "TRICEPS"],
      }));
    case "UPPER_LOWER":
      return [
        { title: "Upper Body Strength & Push Focus", muscles: ["CHEST", "BACK", "SHOULDERS", "TRICEPS"] },
        { title: `Lower Body Strength${sportTag}`, muscles: ["LEGS", "GLUTES", "CALVES", "CORE"] },
        { title: "Upper Body Pull & Hypertrophy", muscles: ["BACK", "SHOULDERS", "CHEST", "BICEPS"] },
        { title: "Lower Body Power & Posterior Chain", muscles: ["GLUTES", "LEGS", "CALVES", "CORE"] },
      ].slice(0, daysPerWeek);
    case "HYPERTROPHY_4_DAY":
      return [
        { title: "Chest, Front Delts & Triceps", muscles: ["CHEST", "SHOULDERS", "TRICEPS"] },
        { title: "Back, Rear Delts & Biceps", muscles: ["BACK", "BICEPS", "FOREARMS"] },
        { title: `Quads, Hamstrings & Calves${sportTag}`, muscles: ["LEGS", "GLUTES", "CALVES"] },
        { title: "Upper Sculpt, Arms & Core", muscles: ["SHOULDERS", "CHEST", "BACK", "CORE"] },
      ];
    case "BRO_SPLIT":
      return [
        { title: "Chest & Core", muscles: ["CHEST", "CORE"] },
        { title: "Back & Forearms", muscles: ["BACK", "FOREARMS"] },
        { title: "Shoulders & Mobility", muscles: ["SHOULDERS", "CONDITIONING"] },
        { title: "Legs, Glutes & Calves", muscles: ["LEGS", "GLUTES", "CALVES"] },
        { title: "Arms & Conditioning", muscles: ["BICEPS", "TRICEPS", "CORE"] },
      ].slice(0, daysPerWeek);
    case "STRENGTH_FOCUSED":
      return [
        { title: "Squat & Lower Strength", muscles: ["LEGS", "GLUTES", "CORE"] },
        { title: "Press & Upper Horizontal", muscles: ["CHEST", "BACK", "TRICEPS"] },
        { title: "Hinge & Posterior Chain", muscles: ["GLUTES", "BACK", "BICEPS"] },
        { title: `Overhead & Athletic Accessory${sportTag}`, muscles: ["SHOULDERS", "CHEST", "CALVES", "CORE"] },
      ].slice(0, Math.max(3, daysPerWeek));
    case "ATHLETIC_CONDITIONING":
      return [
        { title: `Lower Power & Agility${sportTag}`, muscles: ["LEGS", "GLUTES", "CONDITIONING"] },
        { title: "Upper Strength & Rotational Core", muscles: ["CHEST", "BACK", "CORE"] },
        { title: "Full-Body Conditioning & Mobility", muscles: ["SHOULDERS", "LEGS", "CONDITIONING", "CORE"] },
        { title: "Athletic Posterior & Work Capacity", muscles: ["GLUTES", "BACK", "BICEPS", "TRICEPS"] },
      ].slice(0, Math.max(3, daysPerWeek));
    case "HOME_BODYWEIGHT":
      return Array.from({ length: daysPerWeek }, (_, idx) => ({
        title: `Bodyweight Control ${idx + 1}${idx === 0 ? sportTag : ""}`,
        muscles:
          idx % 2 === 0
            ? ["CHEST", "LEGS", "CORE", "CONDITIONING"]
            : ["BACK", "SHOULDERS", "GLUTES", "CORE"],
      }));
    case "PUSH_PULL_LEGS":
    default:
      return [
        { title: "Push (Chest, Shoulders, Triceps)", muscles: ["CHEST", "SHOULDERS", "TRICEPS"] },
        { title: "Pull (Back, Biceps, Forearms)", muscles: ["BACK", "BICEPS", "FOREARMS"] },
        { title: `Legs & Core${sportTag}`, muscles: ["LEGS", "GLUTES", "CALVES", "CORE"] },
        { title: "Upper Push & Conditioning", muscles: ["CHEST", "SHOULDERS", "CONDITIONING"] },
        { title: "Pull & Posterior Focus", muscles: ["BACK", "GLUTES", "BICEPS"] },
        { title: "Lower Hypertrophy & Core", muscles: ["LEGS", "CALVES", "CORE"] },
      ].slice(0, daysPerWeek);
  }
}

export function generatePhasesAndMilestones(
  durationWeeks: number,
  goal: GoalProfileKey,
  experience: ExperienceLevelKey
): { phases: GeneratedPhasePlan[]; milestones: GeneratedMilestone[] } {
  const safeWeeks = Math.max(4, Math.min(52, durationWeeks));
  const phases: GeneratedPhasePlan[] = [];

  if (safeWeeks <= 4) {
    phases.push({
      phaseNumber: 1,
      title: "Foundation & Execution",
      focus: "Movement quality, baseline loads, and training rhythm",
      startWeek: 1,
      endWeek: safeWeeks,
      volumeTarget: "Baseline working sets at RPE 7-8",
      intensityNote: "Prioritize clean tempo and full range of motion",
      deloadWeek: null,
    });
  } else if (safeWeeks <= 8) {
    const split = Math.floor(safeWeeks / 2);
    phases.push(
      {
        phaseNumber: 1,
        title: "Phase 1 — Technique & Work Capacity",
        focus: "Establish movement consistency and baseline weights",
        startWeek: 1,
        endWeek: split,
        volumeTarget: "Moderate volume (RPE 7-8)",
        intensityNote: "Track baseline reps and rest discipline",
        deloadWeek: null,
      },
      {
        phaseNumber: 2,
        title: "Phase 2 — Progressive Accumulation",
        focus: "Controlled load/rep progression and peak adherence",
        startWeek: split + 1,
        endWeek: safeWeeks,
        volumeTarget: "Progressive overload (+2.5-5% where form holds)",
        intensityNote: "Evaluate checkpoints at final week",
        deloadWeek: safeWeeks >= 8 ? 8 : null,
      }
    );
  } else {
    const p1End = Math.max(3, Math.round(safeWeeks * 0.3));
    const p2End = Math.max(p1End + 3, Math.round(safeWeeks * 0.7));
    phases.push(
      {
        phaseNumber: 1,
        title: "Phase 1 — Structural Foundation",
        focus: "Joint readiness, technique consistency, baseline tracking",
        startWeek: 1,
        endWeek: p1End,
        volumeTarget: "Baseline sets (RPE 7)",
        intensityNote: "Zero ego loading; establish repeatable logs",
        deloadWeek: null,
      },
      {
        phaseNumber: 2,
        title: "Phase 2 — Progressive Volume & Overload",
        focus:
          goal === "STRENGTH_PERFORMANCE"
            ? "Force production and compound load progression"
            : "Hypertrophy volume and progressive rep/load targets",
        startWeek: p1End + 1,
        endWeek: p2End,
        volumeTarget:
          experience === "COMPLETE_BEGINNER"
            ? "Steady linear progression"
            : "High-quality working sets (RPE 7.5-8.5)",
        intensityNote: "Scheduled recovery deload mid-block",
        deloadWeek: Math.min(p2End, p1End + 4),
      },
      {
        phaseNumber: 3,
        title: "Phase 3 — Consolidation & Evaluation",
        focus: "Peak consistency, benchmark testing, and next-block planning",
        startWeek: p2End + 1,
        endWeek: safeWeeks,
        volumeTarget: "Targeted intensification & benchmark checks",
        intensityNote: "End-of-phase assessment and recovery review",
        deloadWeek: safeWeeks >= 12 ? safeWeeks : null,
      }
    );
  }

  const milestones: GeneratedMilestone[] = [];
  for (let w = 2; w <= safeWeeks; w += w < 8 ? 2 : 4) {
    milestones.push({
      weekNumber: w,
      title:
        w === 2
          ? "Habit & Baseline Check-In"
          : w === safeWeeks
            ? "End-of-Phase Evaluation"
            : `Week ${w} Performance Review`,
      targetMetric:
        w === 2
          ? "Target: >=80% scheduled sessions logged with clean form notes"
          : w === safeWeeks
            ? "Target: Review body measurements, strength trends, and plan next phase"
            : "Target: Sustained consistency & 1-2 rep or small load gains on primary lifts",
    });
  }
  if (!milestones.some((m) => m.weekNumber === safeWeeks)) {
    milestones.push({
      weekNumber: safeWeeks,
      title: "End-of-Phase Evaluation",
      targetMetric:
        "Target: Review total consistency, measurements, and strength progression",
    });
  }

  return { phases, milestones };
}

export function generateWeeklySchedule(
  allExercises: Exercise[],
  input: ProgramGenerationInput
): {
  splitType: SplitTypeKey;
  days: GeneratedDayPlan[];
  phases: GeneratedPhasePlan[];
  milestones: GeneratedMilestone[];
  recoveryStrategy: string;
  safetyDisclaimer: string;
} {
  const splitType = selectTrainingSplit({
    goalProfile: input.goalProfile,
    experienceLevel: input.experienceLevel,
    environment: input.environment,
    daysPerWeek: input.daysPerWeek,
  });

  const safePool = filterSafeExercises(allExercises, input);
  const fallbackPool =
    safePool.length >= 6
      ? safePool
      : allExercises.filter((e) => e.isPublished);

  const dayTemplates = getSplitDayTemplates(
    splitType,
    input.daysPerWeek,
    input.sportInterest
  );

  const preferredIndices = new Set<number>();
  for (const d of input.preferredDays) {
    const idx = WEEK_DAYS.findIndex(
      (wd) => wd.toLowerCase() === d.slice(0, 3).toLowerCase()
    );
    if (idx >= 0) preferredIndices.add(idx);
  }

  // Fill up to daysPerWeek if preferredDays had fewer entries
  for (let i = 0; i < 7 && preferredIndices.size < input.daysPerWeek; i++) {
    preferredIndices.add(i);
  }
  const sortedTrainIndices = Array.from(preferredIndices)
    .sort((a, b) => a - b)
    .slice(0, input.daysPerWeek);

  const exercisesPerSession =
    input.workoutDurationMin <= 35
      ? 4
      : input.workoutDurationMin <= 50
        ? 5
        : input.workoutDurationMin <= 70
          ? 6
          : 7;

  const favourites = new Set(
    (input.favouriteExercises ?? []).map((f) => f.toLowerCase())
  );
  const usedInWeek = new Set<string>();
  let templateCursor = 0;

  const days: GeneratedDayPlan[] = WEEK_DAYS.map((dayName, idx) => {
    if (!sortedTrainIndices.includes(idx)) {
      return {
        dayOfWeek: dayName,
        dayIndex: idx,
        sessionTitle: "Active Recovery & Mobility",
        isRestDay: true,
        focusMuscles: ["MOBILITY"],
        estimatedMinutes: 20,
        exercises: [],
      };
    }

    const template = dayTemplates[templateCursor % dayTemplates.length];
    templateCursor += 1;

    const planned = pickExercisesForMuscles(
      fallbackPool,
      template.muscles,
      exercisesPerSession,
      favourites,
      input.goalProfile,
      input.experienceLevel,
      usedInWeek
    );

    return {
      dayOfWeek: dayName,
      dayIndex: idx,
      sessionTitle: template.title,
      isRestDay: false,
      focusMuscles: template.muscles,
      estimatedMinutes: input.workoutDurationMin,
      exercises: planned,
    };
  });

  const { phases, milestones } = generatePhasesAndMilestones(
    input.durationWeeks,
    input.goalProfile,
    input.experienceLevel
  );

  const goalDef = GOAL_PROFILES[input.goalProfile];
  const recoveryStrategy = `Target 7-9 hours of sleep, keep ${7 - input.daysPerWeek} structured recovery days weekly, stay hydrated, and include ${goalDef.cardioWeeklyNote}.`;

  const safetyDisclaimer =
    "Target milestones represent realistic programming checkpoints, not guaranteed outcomes. Individual results vary based on genetics, training consistency, nutrition adherence, sleep, and recovery.";

  return {
    splitType,
    days,
    phases,
    milestones,
    recoveryStrategy,
    safetyDisclaimer,
  };
}

export interface ProgressionInput {
  exerciseName: string;
  lastWeightKg: number;
  lastReps: number;
  targetRepRange: string;
  avgRpe: number | null;
  fatigueRating: number | null; // 1-10
  isDeloadWeek: boolean;
  hasInjuryFlag: boolean;
}

export interface ProgressionRecommendation {
  action: "INCREASE_LOAD" | "INCREASE_REPS" | "MAINTAIN" | "DELOAD";
  suggestedWeightKg: number;
  reason: string;
}

export function computeProgressiveOverload(
  input: ProgressionInput
): ProgressionRecommendation {
  const [, maxRepStr] = input.targetRepRange.split("-");
  const maxTargetReps = Number(maxRepStr || input.targetRepRange) || 10;
  const rpe = input.avgRpe ?? 7.5;
  const fatigue = input.fatigueRating ?? 5;

  if (input.isDeloadWeek) {
    const deloadWeight = Math.max(
      0,
      Math.round((input.lastWeightKg * 0.85) / 2.5) * 2.5
    );
    return {
      action: "DELOAD",
      suggestedWeightKg: deloadWeight,
      reason:
        "Scheduled deload week: reduce working weight ~15% to dissipate accumulated fatigue and consolidate technique.",
    };
  }

  if (input.hasInjuryFlag || fatigue >= 8 || rpe >= 9.5) {
    return {
      action: "MAINTAIN",
      suggestedWeightKg: input.lastWeightKg,
      reason:
        "Fatigue or RPE was high in your last log (or joint safety modification is active). Hold load steady and prioritize clean technique and recovery.",
    };
  }

  if (input.lastReps >= maxTargetReps && rpe <= 8.5) {
    const increment = input.lastWeightKg >= 60 ? 2.5 : 1.25;
    const nextWeight = Math.round((input.lastWeightKg + increment) * 4) / 4;
    return {
      action: "INCREASE_LOAD",
      suggestedWeightKg: nextWeight,
      reason: `You reached ${input.lastReps} reps at RPE ${rpe.toFixed(1)} with clean recovery. Progress by +${increment} kg.`,
    };
  }

  return {
    action: "INCREASE_REPS",
    suggestedWeightKg: input.lastWeightKg,
    reason: `Keep ${input.lastWeightKg} kg and aim for +1 rep per set with controlled tempo until you hit the top of the ${input.targetRepRange} range.`,
  };
}

export interface SportModuleDefinition {
  key: string;
  name: string;
  summary: string;
  focusAreas: string[];
  weeklySupplementaryPlan: Array<{
    session: string;
    durationMin: number;
    drills: string[];
  }>;
  injuryPrevention: string[];
}

export const SPORT_MODULES: Record<string, SportModuleDefinition> = {
  CRICKET: {
    key: "CRICKET",
    name: "Cricket Performance Support",
    summary:
      "Supplementary general strength, rotational core control, shoulder resilience, and repeat-sprint conditioning designed to support cricket practice (not replace specialist coaching).",
    focusAreas: [
      "Rotational core stability & anti-rotation control",
      "Rotator cuff & scapular endurance for throwing/bowling",
      "Unilateral lower-body deceleration strength",
      "Anaerobic repeat-sprint interval conditioning",
    ],
    weeklySupplementaryPlan: [
      {
        session: "Rotational Power & Shoulder Health",
        durationMin: 35,
        drills: [
          "Pallof Press Hold (3x12/side)",
          "Face Pulls & External Rotations (3x15)",
          "Single-Leg RDL (3x8/side)",
          "Controlled Landmine or Cable Rotation (3x10/side)",
        ],
      },
      {
        session: "Repeat-Sprint & Deceleration Conditioning",
        durationMin: 30,
        drills: [
          "Hip & Ankle Dynamic Warmup (8 min)",
          "20m Shuttle Accelerations at 80% effort (8x15s, 45s rest)",
          "Lateral Split-Squat Stability (3x8/side)",
        ],
      },
    ],
    injuryPrevention: [
      "Avoid sudden bowling/throwing volume spikes across back-to-back days.",
      "Warm up thoracic rotation and posterior shoulder before high-velocity deliveries.",
    ],
  },
  FOOTBALL: {
    key: "FOOTBALL",
    name: "Football Conditioning Support",
    summary:
      "Lower-body force production, hamstring/groin resilience, acceleration mechanics, and aerobic-anaerobic endurance to complement pitch training.",
    focusAreas: [
      "Lower-body unilateral & eccentric hamstring strength",
      "Acceleration & deceleration mechanics",
      "Aerobic base + repeated high-intensity shuttle conditioning",
      "Ankle & hip mobility",
    ],
    weeklySupplementaryPlan: [
      {
        session: "Lower Strength & Hamstring Resilience",
        durationMin: 40,
        drills: [
          "Bulgarian Split Squat (3x8/side)",
          "Romanian Deadlift or Nordic Eccentric (3x6-8)",
          "Copenhagen Adductor Plank (3x20s/side)",
          "Single-Leg Calf Raise (3x15)",
        ],
      },
      {
        session: "Acceleration & Aerobic Interval Prep",
        durationMin: 30,
        drills: [
          "A-Skips & Hip Mobility (8 min)",
          "10-15m Acceleration Starts (6 reps, full walkback recovery)",
          "4x3 min Zone 3-4 Tempo Runs (2 min easy walk)",
        ],
      },
    ],
    injuryPrevention: [
      "Prioritize eccentric hamstring and adductor conditioning to reduce non-contact strain risk.",
      "Schedule heavy lower-body lifting at least 48h away from match day.",
    ],
  },
  BASKETBALL: {
    key: "BASKETBALL",
    name: "Basketball Athletic Support",
    summary:
      "Strength, landing mechanics, jump preparation, lateral agility, and core stability tailored to court athletes alongside team coaching.",
    focusAreas: [
      "Controlled jump prep & soft landing mechanics",
      "Lateral change-of-direction stability",
      "Core anti-extension & contact strength",
      "Knee & ankle joint durability",
    ],
    weeklySupplementaryPlan: [
      {
        session: "Jump Prep & Landing Control",
        durationMin: 35,
        drills: [
          "Goblet Squat with 2s Pause (3x8)",
          "Low-Box Snap-Down Landings (3x5 focus on quiet landings)",
          "Lateral Band Walks & Side Lunges (3x10/side)",
          "Dead Bug & Side Plank (3x30s)",
        ],
      },
      {
        session: "Court Conditioning & Upper Resilience",
        durationMin: 30,
        drills: [
          "Dumbbell Push Press or Landmine Press (3x8)",
          "Inverted Row or Pull-Up (3x8-10)",
          "17s Court Shuffles or Bike Intervals (6x20s)",
        ],
      },
    ],
    injuryPrevention: [
      "Master quiet two-foot and single-foot landings before increasing jump volume.",
      "Monitor patellar tendon soreness during high court-minute weeks.",
    ],
  },
  RUNNING: {
    key: "RUNNING",
    name: "Running Strength & Durability",
    summary:
      "Single-leg strength, calf/Achilles capacity, and hip stability to improve running economy and durability alongside structured mileage.",
    focusAreas: [
      "Calf & soleus tendon load capacity",
      "Single-leg hip & glute medius control",
      "Postural core endurance",
    ],
    weeklySupplementaryPlan: [
      {
        session: "Runner Strength Circuit",
        durationMin: 35,
        drills: [
          "Step-Ups with Knee Drive (3x10/side)",
          "Bent-Knee & Straight-Knee Calf Raises (3x15)",
          "Single-Leg Glute Bridge (3x12/side)",
          "Front Plank (3x40s)",
        ],
      },
    ],
    injuryPrevention: [
      "Increase weekly running volume gradually (~10% guideline) and protect easy days as truly easy.",
    ],
  },
  BOXING: {
    key: "BOXING",
    name: "Boxing Fitness Conditioning",
    summary:
      "Rotational conditioning, shoulder endurance, footwork agility, and aerobic capacity for boxing fitness enthusiasts.",
    focusAreas: [
      "Shoulder & upper-back stamina",
      "Rotational core & hip snap",
      "3-minute round work-capacity intervals",
    ],
    weeklySupplementaryPlan: [
      {
        session: "Round Conditioning & Rotational Core",
        durationMin: 35,
        drills: [
          "Shadowboxing Footwork Rounds (4x3 min, 1 min rest)",
          "Push-Up to Shoulder Tap (3x12)",
          "Medicine Ball or Banded Rotational Press (3x10/side)",
        ],
      },
    ],
    injuryPrevention: [
      "Protect wrists and shoulders by warming up scapular stabilizers before bag work.",
    ],
  },
  CYCLING: {
    key: "CYCLING",
    name: "Cycling Strength & Mobility",
    summary:
      "Hip flexor/thoracic mobility and posterior-chain balance to offset prolonged cycling posture and sustain pedal power.",
    focusAreas: [
      "Posterior-chain strength (glutes/hamstrings)",
      "Thoracic extension & hip flexor mobility",
      "Core endurance for saddle stability",
    ],
    weeklySupplementaryPlan: [
      {
        session: "Posterior Strength & Mobility Reset",
        durationMin: 35,
        drills: [
          "Romanian Deadlift (3x8-10)",
          "Split Squat (3x8/side)",
          "Couch Stretch & Thoracic Openers (2x45s/side)",
        ],
      },
    ],
    injuryPrevention: [
      "Balance high saddle mileage with thoracic extension and hip-extension strength work.",
    ],
  },
  ATHLETIC: {
    key: "ATHLETIC",
    name: "General Athletic Conditioning",
    summary:
      "All-around strength, agility, aerobic engine, and mobility for multi-sport readiness.",
    focusAreas: [
      "Multi-planar movement competence",
      "Zone 2 aerobic base + threshold intervals",
      "Full-body power & joint mobility",
    ],
    weeklySupplementaryPlan: [
      {
        session: "Athletic Engine & Multi-Planar Prep",
        durationMin: 35,
        drills: [
          "Kettlebell Swing or Hinge Pull (4x10)",
          "Lateral Lunge to Balance (3x8/side)",
          "30s Hard / 60s Easy Erg/Run Intervals (8 rounds)",
        ],
      },
    ],
    injuryPrevention: [
      "Alternate high-neural conditioning days with low-impact Zone 2 recovery.",
    ],
  },
};
