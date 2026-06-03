import type { WeatherCondition } from "../data/weather";
import { places, type Place, type PlaceCategory } from "../data/places";
import { estimatePlaceCost } from "./placeCost";

export type Mood = "family" | "foggy" | "sunny" | "adventure";

export interface PlanStop {
  place: Place;
  cost: number;
}

export interface DayPlan {
  day: number;
  items: PlanStop[];
  estimatedCost: number;
}

/** ترتيب محطات اليوم — تنويع (حديقة واحدة كحد أقصى) */
const daySlotOrder: PlaceCategory[][] = [
  ["heritage", "viewpoint", "park"],
  ["farm", "cafe", "restaurant"],
  ["viewpoint", "heritage", "restaurant"],
  ["park", "farm", "cafe"],
];

const moodPreferredTags: Record<Mood, Place["weather"][]> = {
  family: ["family", "cool"],
  foggy: ["foggy", "cool"],
  sunny: ["sunny"],
  adventure: ["sunny", "foggy"],
};

function weatherTagMatches(
  placeTag: Place["weather"],
  live: WeatherCondition
): boolean {
  if (live === "rain" || live === "storm") return false;
  if (live === "night") return placeTag === "cool" || placeTag === "family";
  if (live === "foggy") return placeTag === "foggy" || placeTag === "cool";
  if (live === "sunny") return placeTag === "sunny" || placeTag === "family";
  if (live === "cool") return placeTag === "cool" || placeTag === "family";
  return true;
}

function scorePlace(
  place: Place,
  mood: Mood,
  liveWeather: WeatherCondition
): number {
  let score = place.rating * 2;
  if (weatherTagMatches(place.weather, liveWeather)) score += 2.5;
  if (moodPreferredTags[mood].includes(place.weather)) score += 1;
  if (mood === "family" && ["heritage", "park", "farm"].includes(place.category))
    score += 1;
  if (mood === "adventure" && ["viewpoint", "park"].includes(place.category))
    score += 1.5;
  if (mood === "foggy" && place.category === "heritage") score += 1;
  if (liveWeather === "rain" || liveWeather === "storm") {
    if (["heritage", "cafe", "restaurant", "hotel"].includes(place.category))
      score += 2;
    if (place.category === "park" || place.category === "viewpoint") score -= 3;
  }
  return score;
}

function pickBest(
  category: PlaceCategory,
  used: Set<string>,
  maxCost: number,
  mood: Mood,
  liveWeather: WeatherCondition,
  allowLodging: boolean
): Place | null {
  const candidates = places
    .filter((p) => {
      if (p.category !== category) return false;
      if (used.has(p.id)) return false;
      if (!allowLodging && (p.category === "hotel" || p.category === "cabin"))
        return false;
      return estimatePlaceCost(p) <= maxCost;
    })
    .sort((a, b) => scorePlace(b, mood, liveWeather) - scorePlace(a, mood, liveWeather));

  return candidates[0] ?? null;
}

export function generatePlan(
  mood: Mood,
  days: number,
  totalBudgetSar: number,
  liveWeather: WeatherCondition
): { days: DayPlan[]; totalCost: number; budgetUsed: number } {
  const dailyBudget = Math.max(80, Math.floor(totalBudgetSar / days));
  const usedGlobal = new Set<string>();
  const dayPlans: DayPlan[] = [];
  let totalCost = 0;

  for (let d = 1; d <= days; d++) {
    const slots = daySlotOrder[(d - 1) % daySlotOrder.length];
    const items: PlanStop[] = [];
    let daySpent = 0;
    let parksToday = 0;
    const allowLodging = dailyBudget >= 350 && d === days;

    for (const slot of slots) {
      if (slot === "park" && parksToday >= 1) continue;
      const remaining = dailyBudget - daySpent;
      if (remaining < 10) break;

      const place = pickBest(
        slot,
        usedGlobal,
        remaining,
        mood,
        liveWeather,
        allowLodging
      );
      if (!place) continue;

      const cost = estimatePlaceCost(place);
      if (daySpent + cost > dailyBudget && items.length >= 2) continue;

      items.push({ place, cost });
      usedGlobal.add(place.id);
      daySpent += cost;
      if (slot === "park") parksToday++;
    }

    if (items.length < 2) {
      const fallback = [...places]
        .filter((p) => !usedGlobal.has(p.id))
        .filter((p) => p.category !== "hotel" && p.category !== "cabin")
        .sort(
          (a, b) => scorePlace(b, mood, liveWeather) - scorePlace(a, mood, liveWeather)
        );
      for (const p of fallback) {
        if (items.length >= 3) break;
        const cost = estimatePlaceCost(p);
        if (daySpent + cost > dailyBudget) continue;
        if (items.some((i) => i.place.category === p.category && p.category === "park"))
          continue;
        items.push({ place: p, cost });
        usedGlobal.add(p.id);
        daySpent += cost;
      }
    }

    dayPlans.push({ day: d, items, estimatedCost: daySpent });
    totalCost += daySpent;
  }

  return { days: dayPlans, totalCost, budgetUsed: totalCost };
}
