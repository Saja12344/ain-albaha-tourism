import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Lang } from "../i18n/translations";
import {
  defaultWeather,
  isDangerousWeather,
  type WeatherCondition,
} from "../data/weather";
import { fetchAlbahaWeather, type AlbahaWeatherSnapshot } from "../utils/albahaWeather";

const VISITED_KEY = "ain-albaha-visited";
const LANG_KEY = "ain-albaha-lang";
const THEME_KEY = "ain-albaha-theme";

export type Theme = "light" | "dark";

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  theme: Theme;
  toggleTheme: () => void;
  weather: WeatherCondition;
  temperatureC: number | null;
  humidityPercent: number | null;
  weatherLoading: boolean;
  weatherError: boolean;
  refreshWeather: () => void;
  isDangerous: boolean;
  visited: Set<string>;
  markVisited: (id: string) => void;
  isVisited: (id: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const REFRESH_MS = 30 * 60 * 1000;

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === "en" ? "en" : "ar";
  });

  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "dark" ? "dark" : "light";
  });

  const [weather, setWeather] = useState<WeatherCondition>(defaultWeather);
  const [temperatureC, setTemperatureC] = useState<number | null>(null);
  const [humidityPercent, setHumidityPercent] = useState<number | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(false);

  const [visited, setVisited] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(VISITED_KEY);
      return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  const applySnapshot = useCallback((snap: AlbahaWeatherSnapshot) => {
    setWeather(snap.condition);
    setTemperatureC(snap.temperatureC);
    setHumidityPercent(snap.humidityPercent);
    setWeatherError(false);
  }, []);

  const refreshWeather = useCallback(() => {
    setWeatherLoading(true);
    fetchAlbahaWeather()
      .then(applySnapshot)
      .catch(() => setWeatherError(true))
      .finally(() => setWeatherLoading(false));
  }, [applySnapshot]);

  useEffect(() => {
    refreshWeather();
    const id = window.setInterval(refreshWeather, REFRESH_MS);
    return () => window.clearInterval(id);
  }, [refreshWeather]);

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(VISITED_KEY, JSON.stringify([...visited]));
  }, [visited]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const toggleLang = useCallback(
    () => setLangState((l) => (l === "ar" ? "en" : "ar")),
    []
  );

  const toggleTheme = useCallback(
    () => setTheme((t) => (t === "light" ? "dark" : "light")),
    []
  );

  const markVisited = useCallback((id: string) => {
    setVisited((prev) => new Set([...prev, id]));
  }, []);

  const isVisited = useCallback((id: string) => visited.has(id), [visited]);
  const isDangerous = isDangerousWeather(weather);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang,
      theme,
      toggleTheme,
      weather,
      temperatureC,
      humidityPercent,
      weatherLoading,
      weatherError,
      refreshWeather,
      isDangerous,
      visited,
      markVisited,
      isVisited,
    }),
    [
      lang,
      setLang,
      toggleLang,
      theme,
      toggleTheme,
      weather,
      temperatureC,
      humidityPercent,
      weatherLoading,
      weatherError,
      refreshWeather,
      isDangerous,
      visited,
      markVisited,
      isVisited,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
