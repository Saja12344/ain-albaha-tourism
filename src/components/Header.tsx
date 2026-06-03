import { useApp } from "../context/AppContext";
import { translations } from "../i18n/translations";

const weatherIcons: Record<string, string> = {
  foggy: "🌫",
  sunny: "☀️",
  cool: "🌤",
  night: "🌙",
  rain: "🌧",
  storm: "⛈",
};

export function Header() {
  const {
    lang,
    toggleLang,
    theme,
    toggleTheme,
    weather,
    temperatureC,
    weatherLoading,
    weatherError,
    refreshWeather,
    isDangerous,
  } = useApp();
  const t = translations[lang];
  const weatherLabel = t.weather[weather as keyof typeof t.weather] ?? weather;
  const temp =
    temperatureC != null ? `${temperatureC}°` : weatherLoading ? "…" : "—";

  return (
    <header className="header">
      <div className="header-top">
        <div className="brand">
          <span className="brand-icon" aria-hidden>
            ⛰
          </span>
          <div>
            <h1 className="brand-name">{t.brand}</h1>
            <p className="brand-tagline">{t.tagline}</p>
          </div>
        </div>
        <div className="header-controls">
          <button
            type="button"
            className="weather-pill"
            onClick={refreshWeather}
            title={t.weatherRefresh}
            disabled={weatherLoading}
          >
            {weatherIcons[weather]} {weatherLabel} · {temp}
            {weatherError && <span className="weather-stale">!</span>}
          </button>
          {isDangerous && (
            <a href="tel:911" className="sos-btn">
              {t.sos}
            </a>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === "light" ? t.themeDark : t.themeLight}
            aria-label={theme === "light" ? t.themeDark : t.themeLight}
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>
          <button type="button" className="lang-btn" onClick={toggleLang}>
            {lang === "ar" ? "EN" : "ع"}
          </button>
        </div>
      </div>
      {isDangerous && (
        <div className="danger-banner" role="alert">
          ⚠️ {t.sosHint}{" "}
          <a href="tel:911">{t.sosCall}</a>
        </div>
      )}
      <div className="hero-banner">
        <div className="hero-pattern" aria-hidden />
        <p className="hero-welcome">
          {t.welcome} <span aria-hidden>👋</span>
        </p>
        <p className="hero-season">{t.season}</p>
        <p className="hero-weather-live">
          {t.weatherLive}: <strong>{weatherLabel}</strong>
          {temperatureC != null && (
            <>
              {" "}
              · {temperatureC}°C
            </>
          )}
        </p>
      </div>
    </header>
  );
}
