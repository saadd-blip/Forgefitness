export interface SafetyAssessmentInput {
  age?: number | null;
  pregnantOrPostpartum?: boolean;
  eatingDisorderHistory?: boolean;
  healthConditions?: string[];
  injuries?: string[];
  movementLimitations?: string[];
  primaryGoal?: string;
}

export interface SafetyEvaluation {
  minorFlag: boolean;
  pregnantFlag: boolean;
  eatingDisorderFlag: boolean;
  medicalConditionFlag: boolean;
  injuryFlag: boolean;
  safetyReferralRequired: boolean;
  restrictAggressiveNutrition: boolean;
  restrictHighImpactTraining: boolean;
  guidanceHeadline: string;
  guidanceDetails: string[];
  excludedTags: string[];
}

const HIGH_RISK_CONDITIONS = new Set([
  "CARDIAC",
  "CHEST_PAIN",
  "UNCONTROLLED_HYPERTENSION",
  "DIABETES_UNSTABLE",
  "EATING_DISORDER",
  "PREGNANCY",
  "RECENT_SURGERY",
  "SEVERE_BACK_DISC",
  "RESPIRATORY_SEVERE",
  "MEDICAL_OTHER",
]);

export function evaluateSafetyScreening(
  input: SafetyAssessmentInput
): SafetyEvaluation {
  const age = input.age ?? 25;
  const minorFlag = age < 18;
  const pregnantFlag = Boolean(input.pregnantOrPostpartum);
  const eatingDisorderFlag = Boolean(input.eatingDisorderHistory);
  const conditions = (input.healthConditions ?? []).map((c) => c.toUpperCase());
  const injuries = (input.injuries ?? []).map((i) => i.toUpperCase());
  const limits = (input.movementLimitations ?? []).map((l) => l.toUpperCase());

  const medicalConditionFlag = conditions.some((c) =>
    HIGH_RISK_CONDITIONS.has(c) || (c !== "NONE" && c.trim().length > 0)
  );
  const injuryFlag = injuries.some((i) => i !== "NONE" && i.trim().length > 0);

  const safetyReferralRequired =
    minorFlag || pregnantFlag || eatingDisorderFlag || medicalConditionFlag;

  const restrictAggressiveNutrition =
    minorFlag || pregnantFlag || eatingDisorderFlag || medicalConditionFlag;

  const restrictHighImpactTraining =
    pregnantFlag || medicalConditionFlag || injuryFlag;

  const guidanceDetails: string[] = [];
  if (minorFlag) {
    guidanceDetails.push(
      "Users under 18 require pediatric or sports-medicine clearance before structured caloric restriction or maximal loading. Calorie targets default to balanced growth-supportive maintenance estimates."
    );
  }
  if (pregnantFlag) {
    guidanceDetails.push(
      "Pregnancy and postpartum recovery require individualized clearance from an OB-GYN or pelvic-health specialist. High-impact plyometrics, heavy Valsalva bracing, and caloric deficits are disabled."
    );
  }
  if (eatingDisorderFlag) {
    guidanceDetails.push(
      "Because you noted eating-disorder concerns, FORGE disables aggressive calorie deficits and weight-manipulation targets. Please work alongside a registered dietitian and healthcare provider."
    );
  }
  if (medicalConditionFlag) {
    guidanceDetails.push(
      "A reported health condition requires medical clearance before starting or intensifying exercise or nutrition changes. FORGE provides educational, low-barrier structure only."
    );
  }
  if (injuryFlag) {
    guidanceDetails.push(
      `Active injury/limitation flags (${[...injuries, ...limits].filter((x) => x !== "NONE").join(", ")}) automatically exclude contraindicated movements and prioritize joint-friendly alternatives.`
    );
  }

  if (guidanceDetails.length === 0) {
    guidanceDetails.push(
      "No acute clinical referral triggers reported. Stop any movement that causes sharp joint pain, dizziness, or chest discomfort, and consult a qualified clinician when needed."
    );
  }

  const excludedTags = [
    ...injuries.filter((i) => i !== "NONE"),
    ...limits.filter((l) => l !== "NONE"),
  ];
  if (pregnantFlag) {
    excludedTags.push("HIGH_IMPACT", "SUPINE_LATE", "MAX_VALSALVA");
  }

  const guidanceHeadline = safetyReferralRequired
    ? "Professional Medical Guidance Recommended Before Intensive Training"
    : injuryFlag
      ? "Modified Joint-Safe Programming Active"
      : "Standard Safety Guardrails Active";

  return {
    minorFlag,
    pregnantFlag,
    eatingDisorderFlag,
    medicalConditionFlag,
    injuryFlag,
    safetyReferralRequired,
    restrictAggressiveNutrition,
    restrictHighImpactTraining,
    guidanceHeadline,
    guidanceDetails,
    excludedTags,
  };
}
