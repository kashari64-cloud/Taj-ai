import type {
  CourseQuizResult,
  ItLearningProgress,
  LearningCourse,
} from '../types/it';

export const IT_LEARNING_STORAGE_KEY = 'taj-ai-it-learning-progress-v1';

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createEmptyProgress(): ItLearningProgress {
  return {
    version: 1,
    completedChapters: {},
    quizResults: {},
  };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function parseLearningProgress(raw: string | null): ItLearningProgress {
  if (!raw) return createEmptyProgress();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed) || parsed.version !== 1) {
      return createEmptyProgress();
    }

    const completedChapters: Record<string, string[]> = {};
    if (isPlainRecord(parsed.completedChapters)) {
      for (const [courseId, ids] of Object.entries(parsed.completedChapters)) {
        if (Array.isArray(ids)) {
          const valid = Array.from(
            new Set(ids.filter((item): item is string => typeof item === 'string' && item.length > 0))
          );
          if (valid.length > 0) {
            completedChapters[courseId] = valid;
          }
        }
      }
    }

    const quizResults: Record<string, CourseQuizResult> = {};
    if (isPlainRecord(parsed.quizResults)) {
      for (const [courseId, entry] of Object.entries(parsed.quizResults)) {
        if (!isPlainRecord(entry)) continue;
        const score = typeof entry.score === 'number' && Number.isFinite(entry.score) ? entry.score : 0;
        const total = typeof entry.total === 'number' && Number.isFinite(entry.total) ? entry.total : 0;
        const completedAt =
          typeof entry.completedAt === 'number' && Number.isFinite(entry.completedAt)
            ? entry.completedAt
            : 0;
        const answers: Record<string, number> = {};
        if (isPlainRecord(entry.answers)) {
          for (const [qId, choice] of Object.entries(entry.answers)) {
            if (typeof choice === 'number' && Number.isInteger(choice) && choice >= 0) {
              answers[qId] = choice;
            }
          }
        }
        if (total > 0) {
          quizResults[courseId] = {
            answers,
            score: Math.max(0, Math.min(score, total)),
            total,
            completedAt,
          };
        }
      }
    }

    return {
      version: 1,
      completedChapters,
      quizResults,
    };
  } catch {
    return createEmptyProgress();
  }
}

export function loadLearningProgress(storage: StorageLike | null = getDefaultStorage()): ItLearningProgress {
  if (!storage) return createEmptyProgress();
  try {
    return parseLearningProgress(storage.getItem(IT_LEARNING_STORAGE_KEY));
  } catch {
    return createEmptyProgress();
  }
}

export function saveLearningProgress(
  progress: ItLearningProgress,
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(IT_LEARNING_STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function resetLearningProgress(
  storage: StorageLike | null = getDefaultStorage()
): ItLearningProgress {
  if (storage) {
    try {
      storage.removeItem(IT_LEARNING_STORAGE_KEY);
    } catch {
      // Ignore storage quota/security errors and still clear in-memory state.
    }
  }
  return createEmptyProgress();
}

export function toggleChapterCompleted(
  progress: ItLearningProgress,
  courseId: string,
  chapterId: string
): ItLearningProgress {
  const existing = progress.completedChapters[courseId] ?? [];
  const nextIds = existing.includes(chapterId)
    ? existing.filter((id) => id !== chapterId)
    : [...existing, chapterId];

  const completedChapters = { ...progress.completedChapters };
  if (nextIds.length > 0) {
    completedChapters[courseId] = nextIds;
  } else {
    delete completedChapters[courseId];
  }

  return {
    ...progress,
    completedChapters,
  };
}

export function scoreCourseQuiz(
  course: LearningCourse,
  selectedAnswers: Record<string, number>,
  now = Date.now()
): CourseQuizResult {
  let score = 0;
  const cleanAnswers: Record<string, number> = {};

  for (const question of course.quiz) {
    const choice = selectedAnswers[question.id];
    if (typeof choice === 'number' && Number.isInteger(choice) && choice >= 0 && choice < question.options.length) {
      cleanAnswers[question.id] = choice;
      if (choice === question.correctIndex) {
        score += 1;
      }
    }
  }

  return {
    answers: cleanAnswers,
    score,
    total: course.quiz.length,
    completedAt: now,
  };
}

export function saveQuizResult(
  progress: ItLearningProgress,
  courseId: string,
  result: CourseQuizResult
): ItLearningProgress {
  return {
    ...progress,
    quizResults: {
      ...progress.quizResults,
      [courseId]: result,
    },
  };
}

export function computeCourseCompletion(
  course: LearningCourse,
  progress: ItLearningProgress
): {
  completedCount: number;
  totalChapters: number;
  percent: number;
  isComplete: boolean;
} {
  const validChapterIds = new Set(course.chapters.map((c) => c.id));
  const stored = progress.completedChapters[course.id] ?? [];
  const completedCount = stored.filter((id) => validChapterIds.has(id)).length;
  const totalChapters = course.chapters.length;
  const percent = totalChapters > 0 ? Math.round((completedCount / totalChapters) * 100) : 0;

  return {
    completedCount,
    totalChapters,
    percent,
    isComplete: totalChapters > 0 && completedCount === totalChapters,
  };
}

export function computeOverallLearningStats(
  courses: ReadonlyArray<LearningCourse>,
  progress: ItLearningProgress
): {
  completedChapters: number;
  totalChapters: number;
  completedCourses: number;
  totalCourses: number;
  quizzesTaken: number;
  totalCorrect: number;
  totalQuizQuestions: number;
  overallPercent: number;
} {
  let completedChapters = 0;
  let totalChapters = 0;
  let completedCourses = 0;
  let quizzesTaken = 0;
  let totalCorrect = 0;
  let totalQuizQuestions = 0;

  for (const course of courses) {
    const info = computeCourseCompletion(course, progress);
    completedChapters += info.completedCount;
    totalChapters += info.totalChapters;
    if (info.isComplete) completedCourses += 1;

    const quiz = progress.quizResults[course.id];
    if (quiz && quiz.total > 0) {
      quizzesTaken += 1;
      totalCorrect += quiz.score;
      totalQuizQuestions += quiz.total;
    }
  }

  return {
    completedChapters,
    totalChapters,
    completedCourses,
    totalCourses: courses.length,
    quizzesTaken,
    totalCorrect,
    totalQuizQuestions,
    overallPercent: totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0,
  };
}
