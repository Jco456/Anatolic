import { NutritionistClient, NutritionistReplyOptions } from './NutritionistClient';
import { UserProfile, DIET_LABELS, GOAL_LABELS } from '@/src/features/profile/types';
import { ChatMessage } from '@/src/features/nutrition/types';
import { checkNutritionDomain, COACH_REDIRECT_MESSAGE } from './nutritionDomainGuard';
import { buildCoachRecommendation } from '@/src/features/nutrition/dailyNutrition';

export class MockNutritionist implements NutritionistClient {
  async reply(
    messages: ChatMessage[],
    profile: UserProfile | null,
    options?: NutritionistReplyOptions
  ): Promise<string> {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser) {
      return "I'm your Anatolic Nutritionist Coach — ask about meals, macros, recovery fuel, or training-day nutrition.";
    }

    const guard = checkNutritionDomain(lastUser.content);
    if (!guard.allowed) {
      return guard.redirect;
    }

    const query = lastUser.content.toLowerCase();
    const name = profile?.name ?? 'there';
    const macros = profile?.macros;
    const goal = profile?.goal ?? 'maintain';
    const diet = profile?.dietaryPreference ?? 'none';
    const ctx = options?.coachContext;
    const remaining = ctx?.dailyNutrition.remaining;
    const remainingLine = remaining
      ? `\n\n**Today so far:** ${ctx.dailyNutrition.totals.protein}g protein logged · **${remaining.protein}g protein left.**`
      : '';

    if (
      query.includes('protein left') ||
      query.includes('how much protein') ||
      query.includes('remaining')
    ) {
      if (remaining) {
        const tip = buildCoachRecommendation(remaining, 'dinner');
        return `**Protein remaining for ${name}**\n\nYou have **${remaining.protein}g protein** left today (${remaining.calories} kcal remaining).\n\n${tip ?? 'You have hit your protein target — focus on balanced carbs and fats for the rest of the day.'}`;
      }
      return this.proteinAdvice(profile);
    }

    if (query.includes('meal plan') || query.includes('eat today') || query.includes('what should i eat')) {
      return this.buildMealPlan(name, profile) + remainingLine;
    }

    if (query.includes('protein') || query.includes('hit my')) {
      return this.proteinAdvice(profile) + remainingLine;
    }

    if (query.includes('pre-workout') || query.includes('before workout')) {
      const restNote = ctx?.todayWorkout.isRestDay
        ? 'Today is a rest day — lighter pre-activity fuel is fine if you move lightly.'
        : `Today: ${ctx?.todayWorkout.title ?? 'training day'}.`;
      return `**Pre-Workout Fuel for ${name}**

${restNote}

Aim for easily digestible carbs + moderate protein 60–90 min before training:

• **Option A:** Greek yogurt with banana and honey (~350 kcal, 25g protein)
• **Option B:** Oatmeal with berries and a scoop of whey (~400 kcal, 30g protein)
• **Option C:** Rice cakes with almond butter (~280 kcal, 8g protein)

${goal === 'cut' ? 'Keep it light — you want energy without feeling heavy.' : 'Add a bit more carbs if you\'re doing heavy compound lifts.'}${remainingLine}`;
    }

    if (query.includes('post-workout') || query.includes('recovery') || query.includes('after workout')) {
      const postTarget = remaining
        ? Math.min(Math.round((macros?.protein ?? 60) * 0.3), remaining.protein)
        : Math.round((macros?.protein ?? 60) * 0.3);
      return `**Post-Workout Recovery for ${name}**

Within 2 hours of training, prioritize protein + carbs:

• **Shake:** Whey protein + banana + oats blended (~450 kcal, 40g protein)
• **Meal:** Grilled chicken, white rice, and steamed broccoli (~550 kcal, 45g protein)
• **Quick:** Cottage cheese with pineapple (~300 kcal, 28g protein)

Aim for ~${postTarget}g protein in this meal.${remaining ? ` You have ${remaining.protein}g protein left for the day.` : ''}`;
    }

    if (query.includes('snack') || query.includes('swap')) {
      return this.snackAdvice(profile);
    }

    if (query.includes('macro') || query.includes('calorie')) {
      return this.macroBreakdown(profile) + remainingLine;
    }

    if (query.includes('dinner') && remaining) {
      const tip = buildCoachRecommendation(remaining, 'dinner');
      return `**Dinner ideas for ${name}**\n\n${tip}\n\n• Grilled salmon + rice + greens\n• Chicken stir-fry with vegetables\n• Lean beef tacos with avocado${remainingLine}`;
    }

    return this.generalResponse(name, profile, query);
  }

  private buildMealPlan(name: string, profile: UserProfile | null): string {
    if (!profile) {
      return `Hi ${name}! Complete your profile first so I can build a personalized meal plan with accurate macro targets.`;
    }

    const { macros, goal, dietaryPreference } = profile;
    const dietNote =
      dietaryPreference !== 'none'
        ? `\n\n*Tailored for ${DIET_LABELS[dietaryPreference]} diet.*`
        : '';

    const meals =
      dietaryPreference === 'vegan'
        ? this.veganMeals(macros)
        : dietaryPreference === 'vegetarian'
          ? this.vegetarianMeals(macros)
          : dietaryPreference === 'keto'
            ? this.ketoMeals(macros)
            : this.standardMeals(macros);

    return `**Daily Meal Plan for ${name}**
*Goal: ${GOAL_LABELS[goal]} | ${macros.calories} kcal | ${macros.protein}P / ${macros.carbs}C / ${macros.fat}F*

${meals}${dietNote}

**Tip:** Prep proteins in bulk on Sunday to stay consistent all week.`;
  }

  private standardMeals(macros: UserProfile['macros']): string {
    return `**Breakfast (~${Math.round(macros.calories * 0.25)} kcal)**
Scrambled eggs (3), whole grain toast, avocado half

**Lunch (~${Math.round(macros.calories * 0.3)} kcal)**
Grilled chicken breast, brown rice, mixed greens with olive oil

**Snack (~${Math.round(macros.calories * 0.1)} kcal)**
Greek yogurt with almonds

**Dinner (~${Math.round(macros.calories * 0.3)} kcal)**
Salmon fillet, sweet potato, roasted vegetables

**Evening (~${Math.round(macros.calories * 0.05)} kcal)**
Protein shake or cottage cheese`;
  }

  private vegetarianMeals(macros: UserProfile['macros']): string {
    return `**Breakfast:** Tofu scramble with spinach and whole grain toast
**Lunch:** Lentil curry with basmati rice
**Snack:** Hummus with veggie sticks
**Dinner:** Paneer stir-fry with quinoa
**Evening:** Greek yogurt with berries`;
  }

  private veganMeals(macros: UserProfile['macros']): string {
    return `**Breakfast:** Overnight oats with plant protein and chia seeds
**Lunch:** Chickpea Buddha bowl with tahini dressing
**Snack:** Edamame and mixed nuts
**Dinner:** Tempeh stir-fry with brown rice
**Evening:** Smoothie with pea protein and banana`;
  }

  private ketoMeals(macros: UserProfile['macros']): string {
    return `**Breakfast:** Eggs with avocado and bacon
**Lunch:** Grilled salmon with Caesar salad (no croutons)
**Snack:** Cheese cubes with macadamia nuts
**Dinner:** Ribeye steak with buttered asparagus
**Evening:** Bulletproof coffee or bone broth`;
  }

  private proteinAdvice(profile: UserProfile | null): string {
    if (!profile) {
      return COACH_REDIRECT_MESSAGE;
    }

    const { macros, weightKg, goal } = profile;
    return `**Protein Strategy for ${profile.name}**

Your target: **${macros.protein}g/day** (${(macros.protein / weightKg).toFixed(1)}g per kg)

**Spread across 4 meals (~${Math.round(macros.protein / 4)}g each):**
1. Breakfast: eggs or Greek yogurt
2. Lunch: chicken, fish, or legumes
3. Snack: protein shake or cottage cheese
4. Dinner: lean meat or tofu

${goal === 'cut' ? 'During a cut, protein preserves muscle — never drop below your target.' : goal === 'bulk' ? 'On a bulk, protein supports growth but don\'t neglect carbs for energy.' : 'Consistency beats perfection. Hit your target 6/7 days.'}`;
  }

  private snackAdvice(profile: UserProfile | null): string {
    const diet = profile?.dietaryPreference ?? 'none';
    const base = `**Smart Snack Options**

• Rice cakes + almond butter (quick energy)
• Hard-boiled eggs (portable protein)
• Apple + string cheese (balanced)
• Protein bar (check labels — aim <200 kcal, >15g protein)
• Cottage cheese + pineapple (slow-digesting casein)`;

    if (diet === 'vegan') {
      return base + '\n\n**Vegan swaps:** Roasted chickpeas, edamame, nut butter on rice cakes, plant protein shake.';
    }
    if (diet === 'keto') {
      return '**Keto Snacks:** Cheese crisps, pork rinds, avocado halves, macadamia nuts, celery with cream cheese.';
    }
    return base;
  }

  private macroBreakdown(profile: UserProfile | null): string {
    if (!profile) {
      return 'Complete your profile to see personalized macro targets calculated from your stats and goals.';
    }

    const { macros, goal, activityLevel } = profile;
    return `**Your Macro Breakdown**

| Macro | Target | Role |
|-------|--------|------|
| Calories | ${macros.calories} kcal | ${GOAL_LABELS[goal]} |
| Protein | ${macros.protein}g | Muscle preservation & recovery |
| Carbs | ${macros.carbs}g | Training fuel & energy |
| Fat | ${macros.fat}g | Hormones & satiety |

Activity level: ${activityLevel.replace('_', ' ')}
Protein = ${Math.round((macros.protein * 4 / macros.calories) * 100)}% of calories
Carbs = ${Math.round((macros.carbs * 4 / macros.calories) * 100)}% | Fat = ${Math.round((macros.fat * 9 / macros.calories) * 100)}%`;
  }

  private generalResponse(name: string, profile: UserProfile | null, query: string): string {
    const context = profile
      ? `Based on your ${GOAL_LABELS[profile.goal].toLowerCase()} goal and ${profile.macros.calories} kcal target, `
      : '';

    if (query.includes('water') || query.includes('hydrat')) {
      return `${context}aim for 2.5–3.5L of water daily. Add 500ml per hour of intense training. Electrolytes help on leg day!`;
    }

    if (query.includes('supplement')) {
      return `${context}the essentials are: **creatine monohydrate** (5g/day), **vitamin D** if deficient, and **omega-3s**. Protein powder is convenient but food comes first. Skip fat burners — they don't work.`;
    }

    return `${context}I'd recommend focusing on whole foods, hitting your protein target, and staying consistent. Try asking:
• "What should I eat today?"
• "How much protein left?"
• "Dinner idea to hit protein"

I'm your Anatolic Nutritionist Coach — here to help you fuel your training effectively!`;
  }
}
