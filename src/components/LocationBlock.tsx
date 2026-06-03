import type { Place } from "../data/places";
import { useApp } from "../context/AppContext";
import { translations } from "../i18n/translations";

interface LocationBlockProps {
  place: Place;
  compact?: boolean;
}

export function LocationBlock({ place, compact = false }: LocationBlockProps) {
  const { lang } = useApp();
  const t = translations[lang];
  const placeName = place.name[lang];

  return (
    <div className={`location-block ${compact ? "compact" : ""}`}>
      {!compact && (
        <p className="location-text" title={place.address[lang]}>
          {place.address[lang]}
        </p>
      )}
      <a
        href={place.mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="maps-link-btn"
        title={placeName}
      >
        📍 {t.openMaps}
      </a>
    </div>
  );
}
