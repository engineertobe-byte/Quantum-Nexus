import { useEffect, useRef, useState } from "react";
import { useGroqTutor } from "./useGroqTutor";

interface TutorPanelProps {
  open: boolean;
  onClose: () => void;
  circuit: string;
  skillLevel: string;
  lessonContext: string;
}

export function TutorPanel({
  open,
  onClose,
  circuit,
  skillLevel,
  lessonContext,
}: TutorPanelProps) {
  const { messages, isThinking, streamText, ask } = useGroqTutor();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamText]);

  const send = (text: string) => {
    const q = text.trim();
    if (!q || isThinking) return;
    setInput("");
    ask(circuit, q, skillLevel, lessonContext);
  };

  return (
    <div className={`tutor-panel ${open ? "open" : ""}`}>
      <div className="tutor-header">
        <h3>Quantum Tutor</h3>
        <button className="tutor-close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className="tutor-messages">
        {messages.length === 0 && (
          <div className="tutor-msg assistant">
            Ask me anything about quantum computing!
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`tutor-msg ${msg.role}`}>
            {msg.streaming && streamText ? (
              <span className="stream-text">{streamText}</span>
            ) : (
              msg.content
            )}
          </div>
        ))}
        {isThinking && !streamText && (
          <div className="thinking">Quantum is thinking...</div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="tutor-quick">
        <button className="quick-btn" onClick={() => send("Why?")}>
          Why?
        </button>
        <button className="quick-btn" onClick={() => send("What next?")}>
          What next?
        </button>
        <button
          className="quick-btn"
          onClick={() => send("Explain simply")}
        >
          Explain simply
        </button>
      </div>

      <div className="tutor-input-row">
        <input
          className="tutor-input"
          placeholder="Ask Quantum..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
        />
        <button
          className="tutor-send"
          onClick={() => send(input)}
          disabled={isThinking || !input.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
}
