import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../api/client.js";
import { useChatbot } from "./ChatbotContext.jsx";
import "./chatbot.css";

const suggestions = ["Available courses", "How to enroll?", "My progress"];
const welcome = { role: "assistant", content: "Hi! I'm your UpSkill learning assistant. Ask me about courses, lessons, enrollment, or your progress." };
function initialMessages() {
  try { const saved = JSON.parse(sessionStorage.getItem("upskill-ai-chat") || "[]"); return Array.isArray(saved) && saved.length ? saved.slice(-20) : [welcome]; }
  catch { return [welcome]; }
}

export default function Chatbot() {
  const { isOpen, closeChat } = useChatbot();
  const { user } = useAuth();
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const sending = useRef(false);

  useEffect(() => { sessionStorage.setItem("upskill-ai-chat", JSON.stringify(messages.slice(-20))); }, [messages]);
  useEffect(() => { if (isOpen) { inputRef.current?.focus(); endRef.current?.scrollIntoView({ behavior: "smooth" }); } }, [isOpen, messages, loading]);
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === "Escape") closeChat(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeChat]);

  const send = async (value = draft) => {
    const message = value.trim();
    if (!message || loading || sending.current) return;
    sending.current = true; setLoading(true); setError(""); setDraft("");
    const history = messages.filter((m) => m.role === "user" || m.role === "assistant").slice(-8);
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    try {
      const result = await api("/ai/chat", { method: "POST", body: { message, history }, auth: true });
      setMessages((prev) => [...prev, { role: "assistant", content: result.answer }]);
    } catch (e) { setError(e.message || "Sorry, something went wrong. Please try again."); }
    finally { sending.current = false; setLoading(false); }
  };

  if (!isOpen) return null;
  return <>
    <button className="upskill-chat-scrim" aria-label="Close AI assistant" onClick={closeChat} />
    <aside className="upskill-chat-panel" role="dialog" aria-modal="true" aria-label="UpSkill AI Assistant">
      <header className="upskill-chat-header">
        <div className="upskill-chat-avatar">✦</div>
        <div><h2>UpSkill AI Assistant</h2><p>Course &amp; Enrollment Advisor</p></div>
        <button className="upskill-chat-close" onClick={closeChat} aria-label="Close chatbot">×</button>
      </header>
      <div className="upskill-chat-messages" aria-live="polite">
        {messages.map((m, i) => <div className={`upskill-chat-row ${m.role}`} key={`${i}-${m.role}`}><div className="upskill-chat-bubble">{m.content}</div></div>)}
        {loading && <div className="upskill-chat-row assistant"><div className="upskill-chat-bubble upskill-chat-typing"><i/><i/><i/></div></div>}
        {error && <div className="upskill-chat-error" role="alert">{error}</div>}
        <div ref={endRef}/>
      </div>
      {messages.length <= 1 && <div className="upskill-chat-suggestions"><span>Try asking</span>{suggestions.map((q) => <button key={q} onClick={() => send(q)} disabled={loading}>{q}</button>)}</div>}
      {!user && <div className="upskill-chat-login-hint">Log in to ask about your personal enrollment and progress.</div>}
      <form className="upskill-chat-compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Ask about courses or enrollment..." maxLength={1200} rows={2} disabled={loading}/>
        <button type="submit" disabled={!draft.trim() || loading} aria-label="Send message">➤</button>
      </form>
    </aside>
  </>;
}
