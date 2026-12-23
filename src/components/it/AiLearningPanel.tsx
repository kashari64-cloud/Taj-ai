import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  GraduationCap,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { Language } from '../../types/chat';
import type { ItLearningProgress, LearningLevel } from '../../types/it';
import type { TranslationStrings } from '../../i18n/translations';
import { LEARNING_COURSES } from '../../data/itLearningData';
import {
  computeCourseCompletion,
  computeOverallLearningStats,
  loadLearningProgress,
  resetLearningProgress,
  saveLearningProgress,
  saveQuizResult,
  scoreCourseQuiz,
  toggleChapterCompleted,
} from '../../utils/itLearningProgress';
import { ConfirmModal } from '../ConfirmModal';

interface AiLearningPanelProps {
  language: Language;
  t: TranslationStrings;
  onAskAi: (prompt: string) => void;
}

export function AiLearningPanel({
  language,
  t,
  onAskAi,
}: AiLearningPanelProps) {
  const [progress, setProgress] = useState<ItLearningProgress>(() =>
    loadLearningProgress()
  );
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [courseTab, setCourseTab] = useState<'lessons' | 'quiz'>('lessons');
  const [draftAnswers, setDraftAnswers] = useState<Record<string, number>>({});
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Persist changes to localStorage automatically whenever progress changes.
  useEffect(() => {
    saveLearningProgress(progress);
  }, [progress]);

  const selectedCourse = useMemo(
    () => LEARNING_COURSES.find((c) => c.id === selectedCourseId) ?? null,
    [selectedCourseId]
  );

  const overallStats = useMemo(
    () => computeOverallLearningStats(LEARNING_COURSES, progress),
    [progress]
  );

  const levelLabel = (level: LearningLevel): string => {
    if (level === 'beginner') return t.itLearnLevelBeginner;
    if (level === 'intermediate') return t.itLearnLevelIntermediate;
    return t.itLearnLevelAdvanced;
  };

  const openCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    setCourseTab('lessons');
    const savedQuiz = progress.quizResults[courseId];
    setDraftAnswers(savedQuiz ? { ...savedQuiz.answers } : {});
  };

  const handleToggleChapter = (courseId: string, chapterId: string) => {
    setProgress((prev) => toggleChapterCompleted(prev, courseId, chapterId));
  };

  const handleSubmitQuiz = () => {
    if (!selectedCourse) return;
    const allAnswered = selectedCourse.quiz.every(
      (q) => typeof draftAnswers[q.id] === 'number'
    );
    if (!allAnswered) return;
    const result = scoreCourseQuiz(selectedCourse, draftAnswers);
    setProgress((prev) => saveQuizResult(prev, selectedCourse.id, result));
  };

  const handleRetakeQuiz = () => {
    if (!selectedCourse) return;
    setDraftAnswers({});
    setProgress((prev) => {
      const nextQuiz = { ...prev.quizResults };
      delete nextQuiz[selectedCourse.id];
      return { ...prev, quizResults: nextQuiz };
    });
  };

  const handleConfirmReset = () => {
    const empty = resetLearningProgress();
    setProgress(empty);
    setDraftAnswers({});
    setConfirmResetOpen(false);
  };

  if (selectedCourse) {
    const completion = computeCourseCompletion(selectedCourse, progress);
    const completedSet = new Set(progress.completedChapters[selectedCourse.id] ?? []);
    const savedQuiz = progress.quizResults[selectedCourse.id] ?? null;
    const allAnswered = selectedCourse.quiz.every(
      (q) => typeof draftAnswers[q.id] === 'number'
    );

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelectedCourseId(null)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-[13.5px] font-medium transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>{t.itLearnBackToCourses}</span>
        </button>

        <section
          className="rounded-2xl border p-4 sm:p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h2
                className="text-[17px] font-semibold leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                {selectedCourse.title[language]}
              </h2>
              <p
                className="mt-1 text-[13px] leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {selectedCourse.summary[language]}
              </p>
            </div>
            <span
              className="shrink-0 rounded-lg border px-2.5 py-1 text-[12px] font-medium"
              style={{
                backgroundColor: completion.isComplete
                  ? 'var(--accent-soft)'
                  : 'var(--bg-canvas)',
                borderColor: completion.isComplete
                  ? 'var(--accent)'
                  : 'var(--border-subtle)',
                color: completion.isComplete ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              {completion.percent}%
            </span>
          </div>

          <div
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--border-subtle)' }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-200"
              style={{
                width: `${completion.percent}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>

          {/* Lessons / Quiz tabs */}
          <div
            className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl p-1"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={courseTab === 'lessons'}
              onClick={() => setCourseTab('lessons')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium cursor-pointer touch-manipulation"
              style={{
                backgroundColor:
                  courseTab === 'lessons' ? 'var(--bg-surface-hover)' : 'transparent',
                color: courseTab === 'lessons' ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>
                {t.itLearnLessonsTab} ({completion.completedCount}/{completion.totalChapters})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={courseTab === 'quiz'}
              onClick={() => setCourseTab('quiz')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium cursor-pointer touch-manipulation"
              style={{
                backgroundColor:
                  courseTab === 'quiz' ? 'var(--bg-surface-hover)' : 'transparent',
                color: courseTab === 'quiz' ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              <HelpCircle className="h-4 w-4 shrink-0" />
              <span>
                {t.itLearnQuizTab}
                {savedQuiz ? ` (${savedQuiz.score}/${savedQuiz.total})` : ''}
              </span>
            </button>
          </div>

          {courseTab === 'lessons' ? (
            <div className="mt-4 space-y-3">
              {selectedCourse.chapters.map((chapter, idx) => {
                const isDone = completedSet.has(chapter.id);
                return (
                  <article
                    key={chapter.id}
                    className="rounded-xl border p-4"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: isDone ? 'var(--accent)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className="inline-block rounded-md border px-2 py-0.5 text-[10.5px] font-medium uppercase"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--accent)',
                          }}
                        >
                          {idx + 1}. {levelLabel(chapter.level)}
                        </span>
                        <h3
                          className="mt-1.5 text-[14.5px] font-semibold leading-snug"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {chapter.title[language]}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleChapter(selectedCourse.id, chapter.id)}
                        className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-medium cursor-pointer touch-manipulation"
                        style={{
                          backgroundColor: isDone ? 'var(--accent)' : 'transparent',
                          borderColor: isDone ? 'var(--accent)' : 'var(--border-subtle)',
                          color: isDone ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        }}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{isDone ? t.itLearnCompletedBadge : t.itLearnMarkComplete}</span>
                      </button>
                    </div>

                    <p
                      className="mt-2.5 text-[13.5px] leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {chapter.explanation[language]}
                    </p>

                    <div
                      className="mt-3 rounded-lg border px-3 py-2 text-[12.5px] leading-relaxed"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {t.itLearnExampleLabel}:{' '}
                      </span>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {chapter.example[language]}
                      </span>
                    </div>

                    <div
                      className="mt-2 text-[12.5px] leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                        {t.itLearnPracticeLabel}:{' '}
                      </span>
                      <span>{chapter.practice[language]}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-3.5">
              {savedQuiz && (
                <div
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                  }}
                >
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold">
                    <Trophy className="h-4 w-4 shrink-0" />
                    <span>{t.itLearnQuizResultBanner(savedQuiz.score, savedQuiz.total)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetakeQuiz}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-[12px] font-medium cursor-pointer touch-manipulation"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--accent)',
                      color: 'var(--accent)',
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.itLearnRetakeQuiz}</span>
                  </button>
                </div>
              )}

              {selectedCourse.quiz.map((q, qIdx) => {
                const chosen = savedQuiz ? savedQuiz.answers[q.id] : draftAnswers[q.id];
                const isRevealed = Boolean(savedQuiz);
                const isCorrect = isRevealed && chosen === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border p-4"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div
                      className="text-[14px] font-semibold leading-snug"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {qIdx + 1}. {q.question[language]}
                    </div>

                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isAnswer = optIdx === q.correctIndex;
                        let borderColor = 'var(--border-subtle)';
                        let bgColor = 'var(--bg-surface)';

                        if (isRevealed) {
                          if (isAnswer) {
                            borderColor = 'var(--accent)';
                            bgColor = 'var(--accent-soft)';
                          } else if (isSelected && !isAnswer) {
                            borderColor = 'var(--danger)';
                            bgColor = 'var(--danger-soft)';
                          }
                        } else if (isSelected) {
                          borderColor = 'var(--accent)';
                          bgColor = 'var(--accent-soft)';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={isRevealed}
                            onClick={() =>
                              setDraftAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13px] transition-colors cursor-pointer touch-manipulation disabled:cursor-default"
                            style={{
                              backgroundColor: bgColor,
                              borderColor,
                              color: 'var(--text-primary)',
                            }}
                          >
                            <span>{opt[language]}</span>
                            {isRevealed && isAnswer && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                            )}
                            {isRevealed && isSelected && !isAnswer && (
                              <XCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isRevealed && (
                      <div
                        className="mt-3 rounded-lg border px-3 py-2 text-[12.5px] leading-relaxed"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: isCorrect ? 'var(--accent)' : 'var(--danger)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span
                          className="font-semibold"
                          style={{ color: isCorrect ? 'var(--accent)' : 'var(--danger)' }}
                        >
                          {isCorrect ? t.itLearnCorrectLabel : t.itLearnIncorrectLabel} ·{' '}
                          {t.itLearnExplanationLabel}:{' '}
                        </span>
                        <span>{q.explanation[language]}</span>
                      </div>
                    )}
                  </div>
                );
              })}

              {!savedQuiz && (
                <div className="space-y-2">
                  {!allAnswered && (
                    <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      {t.itLearnAnswerAllHint}
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={!allAnswered}
                    onClick={handleSubmitQuiz}
                    className="min-h-[46px] w-full rounded-xl px-4 text-[13.5px] font-medium transition-opacity cursor-pointer touch-manipulation disabled:opacity-45"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-contrast)',
                    }}
                  >
                    {t.itLearnSubmitQuiz}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Ask TAJ AI */}
          <button
            type="button"
            onClick={() => onAskAi(selectedCourse.aiPrompt[language])}
            className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-4 text-[13px] font-medium transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--accent)',
            }}
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>{t.itAskAiButton}</span>
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Progress Dashboard */}
      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <h2
                className="text-[16px] font-semibold leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                {t.itLearnTitle}
              </h2>
              <p
                className="mt-0.5 text-[12.5px] leading-relaxed"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.itLearnSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-medium transition-colors cursor-pointer touch-manipulation hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.itLearnResetProgress}</span>
          </button>
        </div>

        <div
          className="mt-4 rounded-xl border p-3.5"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[13px] font-semibold">
            <span style={{ color: 'var(--text-primary)' }}>{t.itLearnOverallProgress}</span>
            <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {overallStats.overallPercent}%
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--border-subtle)' }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-200"
              style={{
                width: `${overallStats.overallPercent}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-1.5 text-[12px] sm:grid-cols-3" style={{ color: 'var(--text-secondary)' }}>
            <div>
              {t.itLearnCoursesCompleted(
                overallStats.completedCourses,
                overallStats.totalCourses
              )}
            </div>
            <div>
              {t.itLearnChaptersCompleted(
                overallStats.completedChapters,
                overallStats.totalChapters
              )}
            </div>
            <div>
              {overallStats.totalQuizQuestions > 0
                ? t.itLearnQuizScoreSummary(
                    overallStats.totalCorrect,
                    overallStats.totalQuizQuestions
                  )
                : t.itLearnNoQuizzesYet}
            </div>
          </div>
          <p className="mt-2 text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
            {t.itLearnSavedLocalNote}
          </p>
        </div>
      </section>

      {/* 10 Courses Grid */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {LEARNING_COURSES.map((course, idx) => {
          const info = computeCourseCompletion(course, progress);
          const quiz = progress.quizResults[course.id];
          return (
            <button
              key={course.id}
              type="button"
              onClick={() => openCourse(course.id)}
              className="flex min-h-[116px] flex-col items-start justify-between rounded-2xl border p-4 text-left transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: info.isComplete ? 'var(--accent)' : 'var(--border-subtle)',
              }}
            >
              <div className="w-full">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="text-[11px] font-medium"
                    style={{
                      color: 'var(--accent)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {info.isComplete ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  ) : (
                    <span
                      className="text-[11.5px]"
                      style={{
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {info.percent}%
                    </span>
                  )}
                </div>

                <h3
                  className="mt-1 text-[14.5px] font-semibold leading-snug"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {course.title[language]}
                </h3>
                <p
                  className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {course.summary[language]}
                </p>
              </div>

              <div className="mt-3 flex w-full items-center justify-between gap-2 text-[11.5px]">
                <span style={{ color: 'var(--text-secondary)' }}>
                  {info.completedCount}/{info.totalChapters} {t.itLearnLessonsTab}
                </span>
                {quiz ? (
                  <span style={{ color: 'var(--accent)', fontWeight: 500 }}>
                    {t.itLearnQuizTab}: {quiz.score}/{quiz.total}
                  </span>
                ) : (
                  <span style={{ color: 'var(--text-muted)' }}>
                    {t.itLearnOpenCourse} →
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Confirm Reset Modal (reuses existing TAJ AI ConfirmModal) */}
      <ConfirmModal
        open={confirmResetOpen}
        title={t.itLearnResetTitle}
        message={t.itLearnResetMessage}
        confirmLabel={t.itLearnResetConfirm}
        cancelLabel={t.cancel}
        destructive
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
