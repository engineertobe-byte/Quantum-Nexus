import { useCallback, useEffect, useState } from "react";
import { lessons, type Lesson } from "./lessons";
import type { GateOp } from "./useQuantumSim";

const STORAGE_KEY = "quantum-nexus-progress";

interface ProgressState {
  unlockedLessons: string[];
  completedLessons: string[];
  currentLessonId: string;
}

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as ProgressState;
    }
  } catch {
    /* ignore */
  }
  return {
    unlockedLessons: ["lesson-1"],
    completedLessons: [],
    currentLessonId: "lesson-1",
  };
}

function saveProgress(state: ProgressState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function checkObjectives(lesson: Lesson, history: GateOp[]): boolean {
  const gateNames = history.map((h) => h.gate);

  switch (lesson.id) {
    case "lesson-1":
      return gateNames.includes("H") && gateNames.includes("Measure");
    case "lesson-2":
      return (
        gateNames.includes("H") &&
        gateNames.includes("X") &&
        gateNames.includes("Measure")
      );
    case "lesson-3":
      return (
        gateNames.includes("H") &&
        (gateNames.includes("S") || gateNames.includes("T"))
      );
    case "lesson-4":
      return gateNames.includes("H") && gateNames.includes("CNOT");
    default:
      return false;
  }
}

export function useProgress(history: GateOp[]) {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [justCompleted, setJustCompleted] = useState<string | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const currentLesson =
    lessons.find((l) => l.id === progress.currentLessonId) ?? lessons[0];

  const isLessonUnlocked = useCallback(
    (id: string) => progress.unlockedLessons.includes(id),
    [progress.unlockedLessons]
  );

  const isLessonCompleted = useCallback(
    (id: string) => progress.completedLessons.includes(id),
    [progress.completedLessons]
  );

  const selectLesson = useCallback(
    (id: string) => {
      if (!progress.unlockedLessons.includes(id)) return;
      setProgress((p) => ({ ...p, currentLessonId: id }));
    },
    [progress.unlockedLessons]
  );

  const evaluateCompletion = useCallback(() => {
    const lesson = lessons.find((l) => l.id === progress.currentLessonId);
    if (!lesson || progress.completedLessons.includes(lesson.id)) return;

    if (checkObjectives(lesson, history)) {
      setProgress((p) => {
        const completed = [...p.completedLessons, lesson.id];
        const lessonIdx = lessons.findIndex((l) => l.id === lesson.id);
        const nextLesson = lessons[lessonIdx + 1];
        const unlocked = nextLesson
          ? [...new Set([...p.unlockedLessons, nextLesson.id])]
          : p.unlockedLessons;

        return {
          ...p,
          completedLessons: completed,
          unlockedLessons: unlocked,
        };
      });
      setJustCompleted(lesson.id);
      setTimeout(() => setJustCompleted(null), 3000);
    }
  }, [history, progress.currentLessonId, progress.completedLessons]);

  useEffect(() => {
    evaluateCompletion();
  }, [history, evaluateCompletion]);

  const completionPercent =
    (progress.completedLessons.length / lessons.length) * 100;

  return {
    currentLesson,
    progress,
    isLessonUnlocked,
    isLessonCompleted,
    selectLesson,
    justCompleted,
    completionPercent,
  };
}
