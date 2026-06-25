export const COACH_REDIRECT_MESSAGE =
  "I'm your Anatolic Nutritionist Coach — I can help with meals, macros, recovery fuel, and training-day nutrition. Try asking about today's protein target, what to eat after your workout, or log a meal you've eaten.";

const ALLOWED_PATTERNS = [
  /\b(meal|food|eat|diet|macro|protein|carb|fat|calorie|kcal|nutrition|snack|breakfast|lunch|dinner|recipe|cook|hungry)\b/i,
  /\b(workout|train|gym|exercise|lift|cardio|pre-?workout|post-?workout|recovery|rest day|hydrat|water|supplement|creatine|vitamin)\b/i,
  /\b(vegan|vegetarian|keto|paleo|bulk|cut|maintain|weight|body fat|muscle)\b/i,
  /\b(log|logged|ate|eating|chicken|rice|egg|shake|oats|salmon|beef|tofu)\b/i,
];

const OFF_TOPIC_PATTERNS = [
  /\b(code|coding|programming|javascript|python|react|bug|github)\b/i,
  /\b(politics|election|president|war|news|stock|crypto|bitcoin)\b/i,
  /\b(homework|essay|math problem|history|geography)\b/i,
  /\b(weather|forecast|movie|song|celebrity|relationship advice)\b/i,
  /\b(diagnos|prescri|medication|antibiotic|disease treatment)\b/i,
];

export type DomainGuardResult =
  | { allowed: true }
  | { allowed: false; redirect: string };

export function checkNutritionDomain(message: string): DomainGuardResult {
  const trimmed = message.trim();
  if (trimmed.length < 2) return { allowed: true };

  const lower = trimmed.toLowerCase();

  if (OFF_TOPIC_PATTERNS.some((p) => p.test(lower))) {
    const hasAllowed = ALLOWED_PATTERNS.some((p) => p.test(lower));
    if (!hasAllowed) {
      return { allowed: false, redirect: COACH_REDIRECT_MESSAGE };
    }
  }

  if (trimmed.length > 20 && !ALLOWED_PATTERNS.some((p) => p.test(lower))) {
    const questionWords = ['what', 'how', 'should', 'can', 'help', 'best', 'idea', 'plan'];
    if (!questionWords.some((w) => lower.includes(w))) {
      return { allowed: false, redirect: COACH_REDIRECT_MESSAGE };
    }
  }

  return { allowed: true };
}
