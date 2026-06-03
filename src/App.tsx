import { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { Header } from "./components/Header";
import { TabNav, type TabId } from "./components/TabNav";
import { PlacesPage } from "./pages/PlacesPage";
import { PlannerPage } from "./pages/PlannerPage";
import { SafetyPage } from "./pages/SafetyPage";
import { AchievementsPage } from "./pages/AchievementsPage";
import { GuidePage } from "./pages/GuidePage";
import { translations } from "./i18n/translations";

function AppContent() {
  const { lang } = useApp();
  const t = translations[lang];
  const [tab, setTab] = useState<TabId>("places");

  return (
    <div className="app">
      <Header />
      <TabNav active={tab} onChange={setTab} labels={t.tabs} />
      <main className="main-content">
        {tab === "places" && <PlacesPage />}
        {tab === "planner" && <PlannerPage />}
        {tab === "safety" && <SafetyPage />}
        {tab === "achievements" && <AchievementsPage />}
        {tab === "guide" && <GuidePage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
