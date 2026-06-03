import { useRef, useState } from "react";
import { TOURIST_GUIDE_PDF } from "../constants/assets";
import { useApp } from "../context/AppContext";
import { translations } from "../i18n/translations";
import { getGuideReply } from "../utils/guideBot";

interface Message {
  role: "user" | "bot";
  text: string;
}

export function GuidePage() {
  const { lang, weather } = useApp();
  const t = translations[lang].guide;
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: t.greeting },
  ]);
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const send = (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || thinking) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: msg }]);
    setThinking(true);
    setTimeout(() => {
      const reply = getGuideReply(msg, lang, weather);
      setMessages((m) => [...m, { role: "bot", text: reply }]);
      setThinking(false);
      listRef.current?.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 450);
  };

  return (
    <section className="page guide-page">
      <div className="guide-intro">
        <h2>{t.title}</h2>
        <p>{t.subtitle}</p>
      </div>
      <div className="official-guide-card">
        <div className="official-guide-text">
          <strong>{t.officialGuide}</strong>
          <p>{t.officialGuideHint}</p>
        </div>
        <div className="official-guide-actions">
          <a
            className="btn-primary"
            href={TOURIST_GUIDE_PDF}
            target="_blank"
            rel="noopener noreferrer"
          >
            📖 {t.openGuide}
          </a>
          <a className="btn-secondary" href={TOURIST_GUIDE_PDF} download>
            ⬇️ {t.downloadGuide}
          </a>
        </div>
      </div>
      <div className="guide-suggestions" role="group" aria-label={t.suggestionsLabel}>
        {t.suggestions.map((s) => (
          <button
            key={s}
            type="button"
            className="guide-chip"
            onClick={() => send(s)}
            disabled={thinking}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="chat-box" ref={listRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`chat-bubble ${msg.role}`}>
            {msg.role === "bot" && <span className="bot-avatar">🤖</span>}
            <p className="chat-text">{msg.text}</p>
          </div>
        ))}
        {thinking && (
          <div className="chat-bubble bot">
            <span className="bot-avatar">🤖</span>
            <p className="thinking">{t.thinking}</p>
          </div>
        )}
      </div>
      <form
        className="chat-input-row"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.placeholder}
          aria-label={t.placeholder}
        />
        <button type="submit" disabled={thinking}>
          {t.send}
        </button>
      </form>
    </section>
  );
}
