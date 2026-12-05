import { useCallback, useEffect, useState } from 'react';
import { StudentProgress } from '../types';

const STORAGE_KEY = 'linuxlab_25cs41i_progress_v1';

const DEFAULT_PROGRESS: StudentProgress = {
  completedTaskIds: [],
  solvedTroubleshootIds: [],
  practicedModelPaperIds: [],
  quizRecords: {},
  totalCommandsRun: 0,
  lastActiveWeekId: 'week-1',
};

function loadProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    return {
      completedTaskIds: Array.isArray(parsed.completedTaskIds)
        ? parsed.completedTaskIds
        : [],
      solvedTroubleshootIds: Array.isArray(parsed.solvedTroubleshootIds)
        ? parsed.solvedTroubleshootIds
        : [],
      practicedModelPaperIds: Array.isArray(parsed.practicedModelPaperIds)
        ? parsed.practicedModelPaperIds
        : [],
      quizRecords:
        parsed.quizRecords && typeof parsed.quizRecords === 'object'
          ? parsed.quizRecords
          : {},
      totalCommandsRun:
        typeof parsed.totalCommandsRun === 'number'
          ? parsed.totalCommandsRun
          : 0,
      lastActiveWeekId:
        typeof parsed.lastActiveWeekId === 'string'
          ? parsed.lastActiveWeekId
          : 'week-1',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<StudentProgress>(() => loadProgress());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress]);

  const markTaskCompleted = useCallback((taskId: string) => {
    setProgress((prev) => {
      if (prev.completedTaskIds.includes(taskId)) return prev;
      return {
        ...prev,
        completedTaskIds: [...prev.completedTaskIds, taskId],
      };
    });
  }, []);

  const markTroubleshootSolved = useCallback((scenarioId: string) => {
    setProgress((prev) => {
      if (prev.solvedTroubleshootIds.includes(scenarioId)) return prev;
      return {
        ...prev,
        solvedTroubleshootIds: [...prev.solvedTroubleshootIds, scenarioId],
      };
    });
  }, []);

  const toggleModelPaperPracticed = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.practicedModelPaperIds.includes(questionId);
      return {
        ...prev,
        practicedModelPaperIds: exists
          ? prev.practicedModelPaperIds.filter((id) => id !== questionId)
          : [...prev.practicedModelPaperIds, questionId],
      };
    });
  }, []);

  const incrementCommandsRun = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      totalCommandsRun: prev.totalCommandsRun + 1,
    }));
  }, []);

  const setLastActiveWeek = useCallback((weekId: string) => {
    setProgress((prev) => ({
      ...prev,
      lastActiveWeekId: weekId,
    }));
  }, []);

  const recordQuizResult = useCallback(
    (quizKey: string, score: number, total: number) => {
      setProgress((prev) => {
        const existing = prev.quizRecords[quizKey];
        const bestScore = existing ? Math.max(existing.bestScore, score) : score;
        return {
          ...prev,
          quizRecords: {
            ...prev.quizRecords,
            [quizKey]: {
              bestScore,
              total,
              attempts: (existing?.attempts ?? 0) + 1,
              lastTaken: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    progress,
    markTaskCompleted,
    markTroubleshootSolved,
    toggleModelPaperPracticed,
    incrementCommandsRun,
    setLastActiveWeek,
    recordQuizResult,
    resetProgress,
  };
}
