export type TabId = "places" | "planner" | "safety" | "achievements" | "guide";

interface TabNavProps {
  active: TabId;
  onChange: (tab: TabId) => void;
  labels: {
    places: string;
    planner: string;
    safety: string;
    achievements: string;
    guide: string;
  };
}

export function TabNav({ active, onChange, labels }: TabNavProps) {
  const tabs: { id: TabId; icon: string; label: string }[] = [
    { id: "places", icon: "🗺️", label: labels.places },
    { id: "planner", icon: "📅", label: labels.planner },
    { id: "safety", icon: "🛡️", label: labels.safety },
    { id: "achievements", icon: "🏅", label: labels.achievements },
    { id: "guide", icon: "🤖", label: labels.guide },
  ];

  return (
    <nav className="tab-nav" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          className={`tab-btn ${active === tab.id ? "active" : ""}`}
          onClick={() => onChange(tab.id)}
        >
          <span className="tab-icon" aria-hidden>
            {tab.icon}
          </span>
          <span className="tab-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
