import { useState } from "react";
import { useApp } from "../context/AppContext";
import { translations } from "../i18n/translations";
import { PlanStopCard } from "../components/PlanStopCard";
import { generatePlan, type Mood } from "../utils/planGenerator";

export function PlannerPage() {
  const { lang, weather, temperatureC, weatherLoading, isDangerous } = useApp();
  const t = translations[lang];
  const tp = t.planner;

  const [mood, setMood] = useState<Mood>("family");
  const [days, setDays] = useState(2);
  const [budgetSar, setBudgetSar] = useState(500);
  const [plan, setPlan] = useState<ReturnType<typeof generatePlan> | null>(null);

  const moods: { id: Mood; label: string }[] = [
    { id: "family", label: tp.moods.family },
    { id: "foggy", label: tp.moods.foggy },
    { id: "sunny", label: tp.moods.sunny },
    { id: "adventure", label: tp.moods.adventure },
  ];

  const globalWeather = t.weather[weather as keyof typeof t.weather] ?? weather;
  const dailyHint = Math.max(80, Math.floor(budgetSar / days));

  return (
    <section className="page planner-page">
      <div className="planner-intro">
        <h2>{tp.title}</h2>
        <p>{tp.subtitle}</p>
        <p className="planner-weather-now">
          {t.weatherLive}:{" "}
          <strong>
            {weatherLoading ? "…" : globalWeather}
            {temperatureC != null && ` · ${temperatureC}°C`}
          </strong>
          {isDangerous && (
            <a href="tel:911" className="inline-sos">
              {t.sos}
            </a>
          )}
        </p>
        <p className="planner-weather-hint">{tp.weatherHint}</p>
      </div>

      <div className="planner-form">
        <fieldset>
          <legend>{tp.mood}</legend>
          <div className="option-grid">
            {moods.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`option-btn ${mood === m.id ? "active" : ""}`}
                onClick={() => setMood(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>{tp.days}</legend>
          <div className="days-row">
            {[1, 2, 3, 4, 5, 7].map((d) => (
              <button
                key={d}
                type="button"
                className={`day-btn ${days === d ? "active" : ""}`}
                onClick={() => setDays(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>{tp.budget}</legend>
          <label className="budget-input-row">
            <span>{tp.budgetTotal}</span>
            <input
              type="number"
              min={150}
              max={15000}
              step={50}
              value={budgetSar}
              onChange={(e) =>
                setBudgetSar(Math.max(150, Number(e.target.value) || 150))
              }
            />
            <span>{tp.sar}</span>
          </label>
          <p className="budget-hint">
            {tp.budgetPerDay}: ~{dailyHint} {tp.sar}
          </p>
        </fieldset>

        <button
          type="button"
          className="generate-btn"
          onClick={() =>
            setPlan(generatePlan(mood, days, budgetSar, weather))
          }
        >
          {tp.generate}
        </button>
      </div>

      <div className="plan-result">
        <h3>{tp.yourPlan}</h3>
        {!plan ? (
          <p className="empty-msg">{t.emptyPlan}</p>
        ) : (
          <>
            <p className="plan-total">
              {tp.estimated}: <strong>{plan.totalCost}</strong> {tp.sar}
              <span className="plan-budget-of">
                {" "}
                {tp.budgetOf} {budgetSar} {tp.sar}
              </span>
            </p>
            {plan.days.map((day) => (
              <div key={day.day} className="day-plan">
                <h4>
                  {tp.day} {day.day} — {day.estimatedCost} {tp.sar}
                </h4>
                <div className="plan-stops">
                  {day.items.map((stop, i) => (
                    <PlanStopCard
                      key={stop.place.id}
                      place={stop.place}
                      cost={stop.cost}
                      index={i + 1}
                    />
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </section>
  );
}
