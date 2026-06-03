import { useApp } from "../context/AppContext";
import { translations } from "../i18n/translations";
export function SafetyPage() {
  const { lang, weather, isDangerous } = useApp();
  const t = translations[lang];
  const ts = t.safety;
  const weatherLabel = t.weather[weather as keyof typeof t.weather] ?? weather;

  const status = isDangerous
    ? ts.danger
    : weather === "rain" || weather === "foggy"
      ? ts.caution
      : ts.safe;

  const tips = [
    ts.tips.fog,
    ts.tips.sun,
    ts.tips.rain,
    ts.tips.storm,
  ];

  return (
    <section className="page safety-page">
      <div className="safety-intro">
        <h2>{ts.title}</h2>
        <p>{ts.subtitle}</p>
      </div>

      <div className={`safety-status ${isDangerous ? "danger" : weather === "rain" ? "caution" : "safe"}`}>
        <span className="safety-weather">{weatherLabel}</span>
        <p>{status}</p>
        {isDangerous && (
          <a href="tel:911" className="sos-btn large">
            🆘 {t.sosCall}
          </a>
        )}
      </div>

      <ul className="safety-tips">
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>

      <div className="emergency-card">
        <h3>{ts.emergency}</h3>
        <ul>
          <li>
            <a href="tel:911">{ts.unified}</a>
          </li>
          <li>
            <a href="tel:998">{ts.civil}</a>
          </li>
          <li>
            <a href="tel:999">{ts.police}</a>
          </li>
          <li>
            <a href="tel:997">{ts.ambulance}</a>
          </li>
        </ul>
      </div>
    </section>
  );
}
