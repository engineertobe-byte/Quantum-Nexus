import { lessons } from "./lessons";
import type { Lesson } from "./lessons";

interface LessonPanelProps {
  currentLesson: Lesson;
  isLessonUnlocked: (id: string) => boolean;
  isLessonCompleted: (id: string) => boolean;
  onSelectLesson: (id: string) => void;
  completionPercent: number;
}

export function LessonPanel({
  currentLesson,
  isLessonUnlocked,
  isLessonCompleted,
  onSelectLesson,
  completionPercent,
}: LessonPanelProps) {
  return (
    <div className="lesson-panel">
      <div className="skill-label">Lessons</div>
      {lessons.map((lesson) => {
        const unlocked = isLessonUnlocked(lesson.id);
        const completed = isLessonCompleted(lesson.id);
        const active = lesson.id === currentLesson.id;

        return (
          <div
            key={lesson.id}
            className={`lesson-item ${active ? "active" : ""} ${!unlocked ? "locked" : ""}`}
            onClick={() => unlocked && onSelectLesson(lesson.id)}
          >
            <span className="lesson-icon">
              {!unlocked ? "🔒" : completed ? "✓" : "◈"}
            </span>
            <div className="lesson-info">
              <h4>{lesson.title}</h4>
              <p>{lesson.description}</p>
            </div>
          </div>
        );
      })}

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${completionPercent}%` }}
        />
      </div>
    </div>
  );
}
