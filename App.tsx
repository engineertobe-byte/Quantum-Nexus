import { useCallback, useEffect, useMemo, useState } from "react";
import { TutorPanel } from "./TutorPanel";
import { BlochSphere } from "./BlochSphere";
import { LessonPanel } from "./LessonPanel";
import { QubitState } from "./QubitState";
import { useProgress } from "./useProgress";
import { useQuantumSim, type GateName } from "./useQuantumSim";
import { lessons } from "./lessons";
import { probQubitZero } from "./quantumMath";

const ALL_GATES: { name: GateName; label: string; className?: string }[] = [
  { name: "H", label: "H" },
  { name: "X", label: "X" },
  { name: "Y", label: "Y" },
  { name: "Z", label: "Z" },
  { name: "S", label: "S" },
  { name: "T", label: "T" },
  { name: "CNOT", label: "CNOT" },
  { name: "Measure", label: "Measure", className: "measure" },
  { name: "Reset", label: "Reset", className: "reset" },
];

function getVisualState(prob0: number): "zero" | "one" | "super" {
  if (prob0 > 0.99) return "zero";
  if (prob0 < 0.01) return "one";
  return "super";
}

export default function App() {
  const [skillLevel, setSkillLevel] = useState("beginner");
  const [tutorOpen, setTutorOpen] = useState(false);

  const {
    state,
    history,
    numQubits,
    apply,
    reset,
    getBloch,
    setQubitCount,
  } = useQuantumSim(1);

  const {
    currentLesson,
    isLessonUnlocked,
    isLessonCompleted,
    selectLesson,
    justCompleted,
    completionPercent,
  } = useProgress(history);

  useEffect(() => {
    setQubitCount(currentLesson.numQubits);
  }, [currentLesson.id, currentLesson.numQubits, setQubitCount]);

  const unlockedGates = useMemo(
    () => new Set(currentLesson.gatesUnlocked),
    [currentLesson.gatesUnlocked]
  );

  const circuitString = history
    .map((h) => {
      if (h.gate === "CNOT") return `CNOT(${h.control},${h.target})`;
      if (h.gate === "Measure") return `M(q${h.qubit ?? 0})→${h.outcome}`;
      return `${h.gate}(q${h.qubit ?? 0})`;
    })
    .join(" → ");

  const handleGate = useCallback(
    (gate: GateName) => {
      if (gate === "Reset") {
        reset(currentLesson.numQubits);
        return;
      }
      if (gate === "CNOT") {
        apply("CNOT", 0, 1);
        return;
      }
      apply(gate, 0);
    },
    [apply, reset, currentLesson.numQubits]
  );

  const prob0 = probQubitZero(state, 0, numQubits);
  const visualState = getVisualState(prob0);
  const bloch = getBloch();

  const completedLesson = justCompleted
    ? lessons.find((l) => l.id === justCompleted) ?? null
    : null;

  return (
    <div className="void-container">
      <aside className="sidebar">
        <h1 className="sidebar-title glow-text">Quantum Nexus</h1>

        <LessonPanel
          currentLesson={currentLesson}
          isLessonUnlocked={isLessonUnlocked}
          isLessonCompleted={isLessonCompleted}
          onSelectLesson={selectLesson}
          completionPercent={completionPercent}
        />

        <label className="skill-label">Skill Level</label>
        <select
          className="skill-select"
          value={skillLevel}
          onChange={(e) => setSkillLevel(e.target.value)}
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>

        <QubitState state={state} numQubits={numQubits} />
      </aside>

      <main className="main-area">
        <div className="center-viz">
          {numQubits === 1 && (
            <BlochSphere coords={bloch} visualState={visualState} />
          )}
          {numQubits > 1 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                color: "#64748b",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              <span style={{ fontSize: "1.2rem", color: "#a855f7" }}>
                2-Qubit System
              </span>
              <span style={{ fontFamily: "monospace", fontSize: "0.85rem" }}>
                {circuitString || "Apply H → CNOT to entangle"}
              </span>
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div className="gate-history">
            {history.map((h, i) => (
              <span key={i} className="history-badge">
                {h.gate === "CNOT"
                  ? `CNOT(${h.control},${h.target})`
                  : h.gate === "Measure"
                    ? `M→${h.outcome}`
                    : h.gate}
              </span>
            ))}
          </div>
        )}

        <div className="gate-palette">
          {ALL_GATES.map(({ name, label, className }) => {
            const unlocked = unlockedGates.has(name);
            return (
              <button
                key={name}
                className={`gate-button ${className ?? ""}`}
                disabled={!unlocked}
                onClick={() => handleGate(name)}
              >
                {label}
              </button>
            );
          })}
        </div>
      </main>

      <button
        className="tutor-orb"
        onClick={() => setTutorOpen((o) => !o)}
        aria-label="Open Quantum Tutor"
      />

      <TutorPanel
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        circuit={circuitString}
        skillLevel={skillLevel}
        lessonContext={currentLesson.title}
      />

      {justCompleted && completedLesson && (
        <div className="celebration">
          <h2>Lesson Complete!</h2>
          <p>{completedLesson.title} — objectives achieved.</p>
        </div>
      )}
    </div>
  );
}
