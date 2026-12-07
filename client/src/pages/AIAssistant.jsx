import { useEffect, useRef, useState } from "react";
import { api } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";

export default function AIAssistant() {
  const [messages, setMessages] = useState([]); // {role: "user" | "bot", text}
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const send = async (e) => {
    e.preventDefault();
    const message = text.trim();
    if (!message || sending) return;
    setMessages((m) => [...m, { role: "user", text: message }]);
    setText("");
    setSending(true);
    try {
      const data = await api.post("/ai/chat", { message });
      setMessages((m) => [...m, { role: "bot", text: data.reply || "No response." }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "bot", text: `Sorry, something went wrong: ${err.message}` }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader title="AI Inventory Assistant" subtitle="Ask questions about your inventory" chip="🤖 AI Assistant" />

      <div className="card">
        <h2>How can I help you?</h2>
        <p className="sub">Ask me anything about your inventory data.</p>

        <div className="chat-box">
          <div className="msg bot">
            <div className="who">🤖 Inventory AI</div>
            <p>Hello! I'm your AI Inventory Assistant.</p>
            <p style={{ marginTop: 8 }}>
              Ask me about stock levels, products, customers, orders, top-selling items and stock movements.
            </p>
          </div>

          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {m.role === "bot" && <div className="who">🤖 Inventory AI</div>}
              {m.text}
            </div>
          ))}
          {sending && (
            <div className="msg bot">
              <div className="who">🤖 Inventory AI</div>
              Thinking...
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form className="chat-input" onSubmit={send}>
          <input placeholder="Ask your inventory question..." value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn-primary" type="submit" disabled={sending}>Send</button>
        </form>
      </div>
    </>
  );
}
