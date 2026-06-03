import type { Place } from "../data/places";
import { useApp } from "../context/AppContext";
import { translations } from "../i18n/translations";
import { LocationBlock } from "./LocationBlock";
import { PlaceImage } from "./PlaceImage";

interface PlanStopCardProps {
  place: Place;
  cost: number;
  index: number;
}

export function PlanStopCard({ place, cost, index }: PlanStopCardProps) {
  const { lang } = useApp();
  const t = translations[lang];

  return (
    <article className="plan-stop-card">
      <div className="plan-stop-header">
        <span className="plan-stop-num">{index}</span>
        <div className="plan-stop-thumb-wrap">
          <PlaceImage
            place={place}
            alt={place.name[lang]}
            className="plan-stop-thumb"
          />
        </div>
        <div className="plan-stop-info">
          <span className="plan-cat">{t.categories[place.category]}</span>
          <h5>{place.name[lang]}</h5>
          <span className="plan-meta">
            ⏱ {place.durationHours} {t.hours} · ★ {place.rating} ·{" "}
            <strong>
              {cost === 0 ? t.planner.freeEntry : `${cost} ${t.planner.sar}`}
            </strong>
          </span>
        </div>
      </div>
      <LocationBlock place={place} compact />
    </article>
  );
}
