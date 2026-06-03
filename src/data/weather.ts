export type WeatherCondition =
  | "foggy"
  | "sunny"
  | "cool"
  | "night"
  | "storm"
  | "rain";

export const weatherCycle: WeatherCondition[] = [
  "foggy",
  "sunny",
  "cool",
  "night",
  "rain",
  "storm",
];

export function isDangerousWeather(w: WeatherCondition): boolean {
  return w === "storm" || w === "rain";
}

export const defaultWeather: WeatherCondition = "foggy";
