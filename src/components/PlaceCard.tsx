import type { Place } from "../data/places";
import { useApp } from "../context/AppContext";
import type { Lang } from "../i18n/translations";
import { translations } from "../i18n/translations";
import { LocationBlock } from "./LocationBlock";
import { PlaceImage } from "./PlaceImage";

interface PlaceCardProps {
  place: Place;
  lang: Lang;
}

export function PlaceCard({ place, lang }: PlaceCardProps) {
  const { isVisited, markVisited } = useApp();
  const t = translations[lang];
  const visited = isVisited(place.id);

  return (
    <article className={`place-card ${visited ? "visited" : ""}`}>
      <div className="place-image-wrap">
        <PlaceImage
          place={place}
          alt={place.name[lang]}
          className="place-card-img"
        />
        {visited && (
          <span className="place-tag visited-badge">{t.visited}</span>
        )}
      </div>
      <div className="place-body">
        <div className="place-title-row">
          <h3>{place.name[lang]}</h3>
          <div className="rating">
            <span className="stars" aria-hidden>
              {"★".repeat(Math.round(place.rating))}
            </span>
            <span className="rating-num">{place.rating}</span>
          </div>
        </div>
        <p className="place-desc">{place.description[lang]}</p>
        <div className="place-meta">
          <span>⏱ {place.durationHours} {t.hours}</span>
        </div>
        <div className="place-footer">
          <LocationBlock place={place} compact />
          <button
            type="button"
            className={`action-btn primary visit-btn ${visited ? "done" : ""}`}
            onClick={() => markVisited(place.id)}
            disabled={visited}
          >
            {visited ? "✓ " + t.visited : "✓ " + t.markVisited}
          </button>
        </div>
      </div>
    </article>
  );
}
