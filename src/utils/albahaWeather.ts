import type { WeatherCondition } from "../data/weather";

/** مدينة الباحة — إحداثيات تقريبية */
export const ALBAHA_LAT = 20.0129;
export const ALBAHA_LNG = 41.4677;

export interface AlbahaWeatherSnapshot {
  condition: WeatherCondition;
  temperatureC: number;
  humidityPercent: number;
  windKmh: number;
  isDay: boolean;
  fetchedAt: number;
}

/** Open-Meteo — مجاني بدون مفتاح */
export async function fetchAlbahaWeather(): Promise<AlbahaWeatherSnapshot> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(ALBAHA_LAT));
  url.searchParams.set("longitude", String(ALBAHA_LNG));
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day"
  );
  url.searchParams.set("timezone", "Asia/Riyadh");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`weather ${res.status}`);

  const data = (await res.json()) as {
    current: {
      temperature_2m: number;
      relative_humidity_2m: number;
      weather_code: number;
      wind_speed_10m: number;
      is_day: 0 | 1;
    };
  };

  const c = data.current;
  const isDay = c.is_day === 1;

  return {
    condition: wmoToCondition(c.weather_code, isDay),
    temperatureC: Math.round(c.temperature_2m),
    humidityPercent: Math.round(c.relative_humidity_2m),
    windKmh: Math.round(c.wind_speed_10m),
    isDay,
    fetchedAt: Date.now(),
  };
}

/** WMO weather code + ليل/نهار */
export function wmoToCondition(code: number, isDay: boolean): WeatherCondition {
  if (code >= 95) return "storm";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if (code === 45 || code === 48) return "foggy";

  if (!isDay) {
    if (code <= 3) return "night";
    return "cool";
  }

  if (code === 0 || code === 1) return "sunny";
  if (code === 2 || code === 3) return "cool";
  return "cool";
}
