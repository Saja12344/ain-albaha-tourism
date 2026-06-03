import type { Place, PlaceCategory } from "../data/places";

/** تكلفة تقديرية للزيارة (ر.س) — دخول + أنشطة بسيطة */
const baseCostSar: Record<PlaceCategory, number> = {
  park: 0,
  viewpoint: 15,
  heritage: 30,
  farm: 50,
  cafe: 40,
  restaurant: 90,
  cabin: 0,
  hotel: 0,
};

const levelMult: Record<Place["priceLevel"], number> = {
  1: 1,
  2: 1.35,
  3: 1.75,
};

export function estimatePlaceCost(place: Place): number {
  let cost = baseCostSar[place.category] * levelMult[place.priceLevel];
  if (place.category === "cabin" || place.category === "hotel") {
    cost = place.priceLevel === 3 ? 450 : place.priceLevel === 2 ? 280 : 180;
  }
  return Math.round(cost);
}
