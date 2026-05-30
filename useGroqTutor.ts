import { useCallback, useRef, useState } from "react";

export interface TutorMessage {
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

const API_URL = import.meta.env.VITE_API_URL || "";

export function useGroqTutor() {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [streamText, setStreamText] = useState("");
  const intervalRef = useRef<number | null>(null);

  const clearStreamInterval = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const typewriter = useCallback(
    (fullText: string) => {
      clearStreamInterval();
      setStreamText("");
      let idx = 0;

      intervalRef.current = window.setInterval(() => {
        idx += 1;
        setStreamText(fullText.slice(0, idx));
        if (idx >= fullText.length) {
          clearStreamInterval();
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last?.role === "assistant" && last.streaming) {
              updated[updated.length - 1] = {
                role: "assistant",
                content: fullText,
                streaming: false,
              };
            }
            return updated;
          });
          setStreamText("");
        }
      }, 12);
    },
    [clearStreamInterval]
  );

  const ask = useCallback(
    async (
      circuit: string,
      question: string,
      skillLevel: string,
      lessonContext: string
    ) => {
      const enrichedQuestion = circuit
        ? `[Circuit: ${circuit}]\n${question}`
        : question;

      setMessages((prev) => [
        ...prev,
        { role: "user", content: enrichedQuestion },
      ]);
      setIsThinking(true);

      try {
        const url = API_URL ? `${API_URL}/api/tutor/chat` : "/api/tutor/chat";
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: enrichedQuestion,
            skill_level: skillLevel,
            lesson_context: lessonContext,
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();
        const reply: string = data.reply ?? data.message ?? "";

        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "", streaming: true },
        ]);
        typewriter(reply);
      } catch {
        const fallback = "Quantum foam unstable...";
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: fallback },
        ]);
      } finally {
        setIsThinking(false);
      }
    },
    [typewriter]
  );

  return { messages, isThinking, streamText, ask };
}
