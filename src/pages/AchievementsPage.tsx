import { useMemo } from "react";
import { places, type PlaceCategory } from "../data/places";
import { useApp } from "../context/AppContext";
import { translations } from "../i18n/translations";

interface Badge {
  id: string;
  icon: string;
  titleKey: keyof typeof translations.ar.achievements;
  minVisited: number;
  category?: PlaceCategory;
}

const badges: Badge[] = [
  { id: "explorer", icon: "🧭", titleKey: "explorer", minVisited: 1 },
  { id: "coffee", icon: "☕", titleKey: "coffeeLover", minVisited: 2, category: "cafe" },
  { id: "foodie", icon: "🍽", titleKey: "foodie", minVisited: 2, category: "restaurant" },
  { id: "parks", icon: "🌳", titleKey: "natureFan", minVisited: 3, category: "park" },
  { id: "heritage", icon: "🏛", titleKey: "heritageFan", minVisited: 2, category: "heritage" },
  { id: "cabins", icon: "🏕", titleKey: "cabinFan", minVisited: 1, category: "cabin" },
  { id: "farmer", icon: "🌾", titleKey: "farmer", minVisited: 2, category: "farm" },
  { id: "complete", icon: "🏆", titleKey: "complete", minVisited: places.length },
];

export function AchievementsPage() {
  const { lang, visited } = useApp();
  const t = translations[lang];
  const ta = t.achievements;

  const visitedCount = visited.size;
  const total = places.length;
  const progress = Math.round((visitedCount / total) * 100);

  const level = useMemo(() => {
    if (visitedCount >= 28) return 5;
    if (visitedCount >= 21) return 4;
    if (visitedCount >= 14) return 3;
    if (visitedCount >= 7) return 2;
    if (visitedCount >= 1) return 1;
    return 0;
  }, [visitedCount]);

  const isBadgeUnlocked = (badge: Badge) => {
    if (badge.category) {
      const catVisited = places.filter(
        (p) => p.category === badge.category && visited.has(p.id)
      ).length;
      return catVisited >= badge.minVisited;
    }
    return visitedCount >= badge.minVisited;
  };

  const unvisited = places.filter((p) => !visited.has(p.id));

  return (
    <section className="page achievements-page">
      <div className="achievements-intro">
        <h2>{ta.title}</h2>
        <p>{ta.subtitle}</p>
      </div>

      <div className="progress-card">
        <div className="progress-header">
          <span>{ta.progress}</span>
          <span>
            {ta.visited} {visitedCount} {ta.of} {total} {ta.places}
          </span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="level-text">
          {ta.level} {level} / 5 — {progress}%
        </p>
      </div>

      <div className="badges-section">
        <h3>{ta.badges}</h3>
        <div className="badges-grid">
          {badges.map((badge) => {
            const unlocked = isBadgeUnlocked(badge);
            return (
              <div
                key={badge.id}
                className={`badge-card ${unlocked ? "unlocked" : "locked"}`}
              >
                <span className="badge-icon" aria-hidden>
                  {badge.icon}
                </span>
                <strong>{ta[badge.titleKey]}</strong>
                <span className="badge-status">
                  {unlocked ? ta.unlocked : ta.locked}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {unvisited.length > 0 && (
        <div className="explore-hint">
          <p>{ta.hint}</p>
          <ul className="unvisited-list">
            {unvisited.slice(0, 5).map((p) => (
              <li key={p.id}>{p.name[lang]}</li>
            ))}
            {unvisited.length > 5 && <li>+{unvisited.length - 5} …</li>}
          </ul>
        </div>
      )}

      {visitedCount === total && (
        <div className="complete-banner">🎉 {ta.complete}</div>
      )}
    </section>
  );
}
