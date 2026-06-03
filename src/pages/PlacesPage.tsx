import { useMemo, useState } from "react";
import { places, type PlaceCategory } from "../data/places";
import { PlaceCard } from "../components/PlaceCard";
import { useApp } from "../context/AppContext";
import { translations } from "../i18n/translations";

type Filter = "all" | PlaceCategory;

const categoryOrder: PlaceCategory[] = [
  "park",
  "heritage",
  "viewpoint",
  "farm",
  "cabin",
  "hotel",
  "cafe",
  "restaurant",
];

export function PlacesPage() {
  const { lang } = useApp();
  const t = translations[lang];
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(
    () =>
      filter === "all" ? places : places.filter((p) => p.category === filter),
    [filter]
  );

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: t.categories.all },
    ...categoryOrder.map((c) => ({
      id: c as Filter,
      label: t.categories[c],
    })),
  ];

  return (
    <section className="page places-page">
      <div className="category-filters">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`chip ${filter === f.id ? "active" : ""}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p className="empty-msg">{t.noPlaces}</p>
      ) : (
        <div className="places-grid">
          {filtered.map((place) => (
            <PlaceCard key={place.id} place={place} lang={lang} />
          ))}
        </div>
      )}
    </section>
  );
}
