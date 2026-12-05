import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileText,
  FlaskConical,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { COURSE_INFO, COURSE_OUTCOMES, SYLLABUS_WEEKS } from '../data/syllabusData';
import { QUIZ_QUESTIONS } from '../data/quizData';
import {
  CIE_GROUPS,
  CieGroupId,
  PracticeModelQuestion,
  TheoryModelQuestion,
  TOTAL_MODEL_PAPER_ITEMS,
  WEEKLY_MODEL_PAPERS,
} from '../data/modelPaperData';
import { LanguageBridgeToggle } from './LanguageBridgeToggle';
import {
  CourseOutcomeId,
  LanguageMode,
  QuizQuestion,
  StudentProgress,
} from '../types';

export type QuizSubView = 'model-paper' | 'quiz';

type PaperFormatFilter = 'all' | 'theory' | 'practice';
type PaperStatusFilter = 'all' | 'todo' | 'practiced';

interface QuizViewProps {
  initialQuizKey: string;
  initialSubView?: QuizSubView;
  languageMode: LanguageMode;
  onChangeLanguageMode: (mode: LanguageMode) => void;
  progress: StudentProgress;
  onRecordResult: (quizKey: string, score: number, total: number) => void;
  onToggleModelPaperPracticed: (questionId: string) => void;
  onOpenLab: (weekId: string) => void;
  onTryCommandInLab?: (weekId: string, command: string) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  initialQuizKey,
  initialSubView = 'model-paper',
  languageMode,
  onChangeLanguageMode,
  progress,
  onRecordResult,
  onToggleModelPaperPracticed,
  onOpenLab,
  onTryCommandInLab,
}) => {
  const [subView, setSubView] = useState<QuizSubView>(initialSubView);
  const [selectedKey, setSelectedKey] = useState<string>(initialQuizKey || 'all-mock');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [commandAnswer, setCommandAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Model Question Paper Bank state
  const [paperWeekFilter, setPaperWeekFilter] = useState<string>(
    initialQuizKey && initialQuizKey.startsWith('week-') ? initialQuizKey : 'all'
  );
  const [paperCieFilter, setPaperCieFilter] = useState<'all' | CieGroupId>('all');
  const [paperFormatFilter, setPaperFormatFilter] = useState<PaperFormatFilter>('all');
  const [paperStatusFilter, setPaperStatusFilter] = useState<PaperStatusFilter>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const showKannada = languageMode === 'en-kn';

  const weeklyModules = useMemo(
    () => SYLLABUS_WEEKS.filter((w) => w.weekNumber > 0),
    []
  );

  const activeQuestions: QuizQuestion[] = useMemo(() => {
    if (selectedKey === 'all-mock') {
      const picks: QuizQuestion[] = [];
      for (const week of weeklyModules) {
        const weekQs = QUIZ_QUESTIONS.filter((q) => q.weekId === week.id);
        if (weekQs[0]) picks.push(weekQs[0]);
      }
      const extraCommandQs = QUIZ_QUESTIONS.filter(
        (q) => q.type === 'command' && !picks.some((p) => p.id === q.id)
      ).slice(0, 2);
      return [...picks, ...extraCommandQs];
    }

    if (selectedKey.startsWith('CO-')) {
      return QUIZ_QUESTIONS.filter((q) => q.co === (selectedKey as CourseOutcomeId));
    }

    return QUIZ_QUESTIONS.filter((q) => q.weekId === selectedKey);
  }, [selectedKey, weeklyModules]);

  const currentQuestion = activeQuestions[currentIndex];

  const resetSession = (newKey?: string) => {
    if (newKey) setSelectedKey(newKey);
    setCurrentIndex(0);
    setSelectedOption(null);
    setCommandAnswer('');
    setSubmitted(false);
    setIsCorrect(false);
    setScore(0);
    setFinished(false);
  };

  const handleCheckAnswer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentQuestion || submitted) return;

    let passed = false;
    if (currentQuestion.type === 'mcq') {
      if (selectedOption === null) return;
      passed = selectedOption === currentQuestion.correctIndex;
    } else {
      const normalized = commandAnswer.trim().replace(/\s+/g, ' ');
      if (!normalized) return;
      passed = (currentQuestion.acceptedPatterns || []).some((pattern) =>
        new RegExp(pattern, 'i').test(normalized)
      );
    }

    setSubmitted(true);
    setIsCorrect(passed);
    if (passed) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    const finalScore = score;
    if (currentIndex + 1 >= activeQuestions.length) {
      setFinished(true);
      onRecordResult(selectedKey, finalScore, activeQuestions.length);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setCommandAnswer('');
      setSubmitted(false);
      setIsCorrect(false);
    }
  };

  const quizTitle = useMemo(() => {
    if (selectedKey === 'all-mock') return 'Mock CIE Full Syllabus Quiz (15 Questions)';
    if (selectedKey.startsWith('CO-')) {
      const co = COURSE_OUTCOMES.find((c) => c.id === selectedKey);
      return co ? `${co.id}: ${co.shortTitle}` : selectedKey;
    }
    const wk = weeklyModules.find((w) => w.id === selectedKey);
    return wk ? `${wk.label}: ${wk.title}` : 'Linux Quiz';
  }, [selectedKey, weeklyModules]);

  const previousRecord = progress.quizRecords[selectedKey];

  const practicedSet = useMemo(
    () => new Set(progress.practicedModelPaperIds),
    [progress.practicedModelPaperIds]
  );
  const practicedTotal = progress.practicedModelPaperIds.length;
  const practicedPct = Math.round((practicedTotal / TOTAL_MODEL_PAPER_ITEMS) * 100);

  const filteredWeeklyPapers = useMemo(() => {
    return WEEKLY_MODEL_PAPERS.filter((wk) => {
      if (paperWeekFilter !== 'all' && wk.weekId !== paperWeekFilter) return false;
      if (paperCieFilter !== 'all' && wk.cieGroup !== paperCieFilter) return false;
      return true;
    })
      .map((wk) => {
        const matchesStatus = (id: string) => {
          const isPracticed = practicedSet.has(id);
          if (paperStatusFilter === 'practiced') return isPracticed;
          if (paperStatusFilter === 'todo') return !isPracticed;
          return true;
        };

        const theory =
          paperFormatFilter === 'practice'
            ? []
            : wk.theoryQuestions.filter((q) => matchesStatus(q.id));
        const practice =
          paperFormatFilter === 'theory'
            ? null
            : matchesStatus(wk.practiceQuestion.id)
              ? wk.practiceQuestion
              : null;

        return {
          ...wk,
          visibleTheory: theory,
          visiblePractice: practice,
        };
      })
      .filter((wk) => wk.visibleTheory.length > 0 || wk.visiblePractice !== null);
  }, [paperWeekFilter, paperCieFilter, paperFormatFilter, paperStatusFilter, practicedSet]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderTheoryCard = (q: TheoryModelQuestion) => {
    const isPracticed = practicedSet.has(q.id);
    const isRevealed = Boolean(revealedIds[q.id]);

    return (
      <article
        key={q.id}
        className={`bg-white border rounded-xl p-5 flex flex-col justify-between space-y-4 transition-colors ${
          isPracticed ? 'border-emerald-300' : 'border-slate-200'
        }`}
      >
        <div className="space-y-4">
          {/* Clean Zero-Pill Header Metadata Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 tabular-nums">
              <span className="font-mono font-bold text-slate-900">
                {q.questionNumberLabel} ({q.optionLabel})
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-sky-700">
                {q.totalMarks} Marks
              </span>
              <span aria-hidden="true">·</span>
              <span>Level {q.cognitiveLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{q.cos.join(', ')}</span>
            </div>
            {isPracticed && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Practiced
              </span>
            )}
          </div>

          {/* Sub-questions a, b, c */}
          <ol className="space-y-4">
            {q.subQuestions.map((sub) => (
              <li key={sub.label} className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-slate-900 leading-relaxed">
                    <span className="font-mono font-bold text-slate-700 mr-2">
                      {sub.label}.
                    </span>
                    {sub.prompt}
                  </p>
                  <span className="font-mono text-xs font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums pt-0.5">
                    {sub.marks}M · {sub.cognitiveLevel} · {sub.co}
                  </span>
                </div>

                {isRevealed && (
                  <div className="ml-5 rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                    <p className="text-[11px] font-semibold text-sky-800">
                      Model Answer Key &amp; Marking Points ({sub.marks} Marks)
                    </p>
                    <ul className="space-y-1.5 list-disc list-inside text-xs text-slate-700 leading-relaxed">
                      {sub.answerOutline.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    {sub.keyCommands && sub.keyCommands.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-medium text-slate-500 mr-1">
                          Key commands:
                        </span>
                        {sub.keyCommands.map((cmd) =>
                          onTryCommandInLab ? (
                            <button
                              key={cmd}
                              type="button"
                              onClick={() => onTryCommandInLab(q.weekId, cmd)}
                              title={`Try "${cmd}" in ${q.weekLabel} Terminal Lab`}
                              className="font-mono text-[11px] px-2 py-0.5 bg-white border border-slate-200 hover:border-sky-400 hover:text-sky-800 rounded text-slate-800 transition-colors cursor-pointer"
                            >
                              {cmd}
                            </button>
                          ) : (
                            <code
                              key={cmd}
                              className="font-mono text-[11px] px-2 py-0.5 bg-white border border-slate-200 rounded text-slate-800"
                            >
                              {cmd}
                            </code>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>

          {showKannada && (
            <div className="rounded-lg bg-sky-50/70 border border-sky-200/80 px-3.5 py-2.5 space-y-1">
              <p className="text-[11px] font-semibold text-sky-800">
                ಕನ್ನಡ ಪರೀಕ್ಷಾ ಸುಳಿವು (Exam Focus Cue)
              </p>
              <p className="font-kannada text-xs sm:text-sm text-slate-800 leading-relaxed">
                {q.kannadaCue}
              </p>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => toggleReveal(q.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {isRevealed ? (
              <>
                <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Hide Model Answers
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Reveal Model Answers
              </>
            )}
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {onTryCommandInLab && (
              <button
                type="button"
                onClick={() => onTryCommandInLab(q.weekId, q.demoCommand)}
                title={`Run ${q.demoCommand} in ${q.weekLabel} Terminal Lab`}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Try Command
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleModelPaperPracticed(q.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isPracticed
                  ? 'text-emerald-800 bg-emerald-50 border border-emerald-300 hover:bg-emerald-100'
                  : 'text-white bg-sky-600 hover:bg-sky-700'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {isPracticed ? 'Practiced' : 'Mark Practiced'}
            </button>
          </div>
        </div>
      </article>
    );
  };

  const renderPracticeCard = (p: PracticeModelQuestion) => {
    const isPracticed = practicedSet.has(p.id);
    const isRevealed = Boolean(revealedIds[p.id]);

    return (
      <article
        key={p.id}
        className={`bg-white border rounded-xl p-5 space-y-4 transition-colors ${
          isPracticed ? 'border-emerald-300' : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800">
              <FlaskConical className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              CIE Practical Model Paper
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-slate-900">
              {p.totalMarks} Marks
            </span>
            <span aria-hidden="true">·</span>
            <span>{p.durationLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{p.cos.join(', ')}</span>
          </div>
          {isPracticed && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Practiced
            </span>
          )}
        </div>

        <div className="space-y-2">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {p.title}
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">{p.scenario}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Tasks a–e */}
          <div className="lg:col-span-7 space-y-2">
            <p className="text-xs font-semibold text-slate-800">
              Perform the following tasks:
            </p>
            <ol className="space-y-2">
              {p.tasks.map((task) => (
                <li
                  key={task.label}
                  className="text-sm text-slate-700 leading-relaxed flex items-start gap-2"
                >
                  <span className="font-mono font-bold text-slate-900 shrink-0">
                    {task.label}.
                  </span>
                  <span>{task.description}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* 50-Mark Evaluation Scheme */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2.5 self-start">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">
                50-Mark Evaluation Scheme
              </span>
              <span className="font-mono font-bold text-slate-700 tabular-nums">
                Total: {p.totalMarks}M
              </span>
            </div>
            <div className="divide-y divide-slate-200/80 text-xs">
              {p.rubric.map((row) => (
                <div
                  key={row.criterion}
                  className="py-1.5 flex items-center justify-between gap-3"
                >
                  <span className="text-slate-700">{row.criterion}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                    {row.marks}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {showKannada && (
          <div className="rounded-lg bg-sky-50/70 border border-sky-200/80 px-3.5 py-2.5 space-y-1">
            <p className="text-[11px] font-semibold text-sky-800">
              ಕನ್ನಡ ಪ್ರಾಕ್ಟಿಕಲ್ ಮಾರ್ಗದರ್ಶಿ (Practical Cue)
            </p>
            <p className="font-kannada text-xs sm:text-sm text-slate-800 leading-relaxed">
              {p.kannadaCue}
            </p>
          </div>
        )}

        {isRevealed && (
          <div className="rounded-lg bg-slate-900 text-slate-100 border border-slate-800 p-4 space-y-2.5">
            <p className="text-xs font-semibold text-sky-300">
              Verification Commands Checklist (Click any command to run in Terminal Lab)
            </p>
            <div className="flex flex-wrap gap-2">
              {p.verificationCommands.map((cmd) =>
                onTryCommandInLab ? (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => onTryCommandInLab(p.weekId, cmd)}
                    className="font-mono text-xs px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-sky-200 transition-colors cursor-pointer"
                  >
                    $ {cmd}
                  </button>
                ) : (
                  <code
                    key={cmd}
                    className="font-mono text-xs px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded text-sky-200"
                  >
                    $ {cmd}
                  </code>
                )
              )}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => toggleReveal(p.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {isRevealed ? (
              <>
                <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Hide Verification Commands
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Show Verification Commands
              </>
            )}
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenLab(p.weekId)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 shrink-0 text-sky-700" aria-hidden="true" />
              Practice in {p.weekLabel} Lab
            </button>
            <button
              type="button"
              onClick={() => onToggleModelPaperPracticed(p.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isPracticed
                  ? 'text-emerald-800 bg-emerald-50 border border-emerald-300 hover:bg-emerald-100'
                  : 'text-white bg-sky-600 hover:bg-sky-700'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {isPracticed ? 'Practiced' : 'Mark Practiced'}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-7">
      {/* Header & Top Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1">
          <p className="text-xs text-slate-500">
            {subView === 'model-paper'
              ? `${COURSE_INFO.code} ${COURSE_INFO.name} · Official CIE Theory (25M × 2) & Practical (50M) Pattern · Weeks 1–13`
              : 'Interactive Quick Check · Multiple Choice & Live Command Recall'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {subView === 'model-paper'
              ? 'Weekly Model Question Papers (Weeks 1–13)'
              : 'Linux Administration Written Quiz'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <LanguageBridgeToggle
            languageMode={languageMode}
            onChange={onChangeLanguageMode}
          />
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg"
            role="tablist"
            aria-label="Exam preparation mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subView === 'model-paper'}
              onClick={() => setSubView('model-paper')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                subView === 'model-paper'
                  ? 'bg-white text-sky-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Model Papers ({practicedTotal}/{TOTAL_MODEL_PAPER_ITEMS})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subView === 'quiz'}
              onClick={() => setSubView('quiz')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subView === 'quiz'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Quick Quiz
            </button>
          </div>
        </div>
      </div>

      {subView === 'model-paper' ? (
        <section className="space-y-6">
          {/* Paper Readiness + CIE Group & Week Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2 flex-1 max-w-2xl">
                <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                  <span className="font-semibold text-slate-900">
                    25CS41I Model Question Paper Progress
                  </span>
                  <span>
                    <strong className="font-mono text-slate-900">
                      {practicedTotal}/{TOTAL_MODEL_PAPER_ITEMS}
                    </strong>{' '}
                    sets practiced ({practicedPct}%)
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                    style={{ width: `${practicedPct}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Each week follows the Karnataka DTE 25CS41I model paper pattern: two optional 25-mark Theory questions (Q1 OR Q2 with a/b/c subdivisions, L2/L3 &amp; COs) plus one 50-mark Practical scenario with verification rubric.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <label htmlFor="paper-week-select" className="sr-only">
                  Filter model papers by week
                </label>
                <select
                  id="paper-week-select"
                  value={paperWeekFilter}
                  onChange={(e) => {
                    setPaperWeekFilter(e.target.value);
                    if (e.target.value !== 'all') setPaperCieFilter('all');
                  }}
                  className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600 cursor-pointer max-w-[240px]"
                >
                  <option value="all">All 13 Weeks</option>
                  {WEEKLY_MODEL_PAPERS.map((w) => (
                    <option key={w.weekId} value={w.weekId}>
                      {w.weekLabel}: {w.topicTitle}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Secondary Filter Row: CIE Exam Group, Paper Format, Completion Status */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              {/* CIE Exam Group Filter */}
              <div
                className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
                role="tablist"
                aria-label="Filter by CIE exam block"
              >
                {CIE_GROUPS.map((grp) => (
                  <button
                    key={grp.id}
                    type="button"
                    role="tab"
                    aria-selected={paperCieFilter === grp.id}
                    onClick={() => {
                      setPaperCieFilter(grp.id);
                      setPaperWeekFilter('all');
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      paperCieFilter === grp.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {grp.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Format Filter */}
                <div
                  className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
                  role="tablist"
                  aria-label="Filter by paper format"
                >
                  {(
                    [
                      { id: 'all', label: 'Theory + Practical' },
                      { id: 'theory', label: 'Theory (25M)' },
                      { id: 'practice', label: 'Practical (50M)' },
                    ] as { id: PaperFormatFilter; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={paperFormatFilter === tab.id}
                      onClick={() => setPaperFormatFilter(tab.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        paperFormatFilter === tab.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Status Filter */}
                <div
                  className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
                  role="tablist"
                  aria-label="Filter by practice status"
                >
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'todo', label: 'To Practice' },
                      { id: 'practiced', label: 'Practiced' },
                    ] as { id: PaperStatusFilter; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={paperStatusFilter === tab.id}
                      onClick={() => setPaperStatusFilter(tab.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        paperStatusFilter === tab.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Model Paper Blocks */}
          {filteredWeeklyPapers.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <p className="text-base font-semibold text-slate-900">
                No model paper questions match these filters
              </p>
              <p className="text-sm text-slate-600">
                Reset filters to view all 13 weeks of Theory (25-mark) and Practical (50-mark) model questions.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPaperWeekFilter('all');
                  setPaperCieFilter('all');
                  setPaperFormatFilter('all');
                  setPaperStatusFilter('all');
                }}
                className="mt-2 px-4 py-2 text-xs font-semibold text-sky-700 bg-sky-50 rounded-lg hover:bg-sky-100 cursor-pointer"
              >
                Show All 13 Weeks
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {filteredWeeklyPapers.map((weekPaper) => {
                const weekDoneCount = [
                  ...weekPaper.theoryQuestions.map((t) => t.id),
                  weekPaper.practiceQuestion.id,
                ].filter((id) => practicedSet.has(id)).length;

                return (
                  <section
                    key={weekPaper.weekId}
                    aria-label={`${weekPaper.weekLabel} Model Question Paper`}
                    className="space-y-4"
                  >
                    {/* Week Exam Section Heading */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-slate-200">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-bold text-sky-700">
                            {weekPaper.weekLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{weekPaper.cieLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{weekPaper.cos.join(', ')}</span>
                        </div>
                        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                          {weekPaper.topicTitle}
                        </h2>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums shrink-0">
                        <span>
                          <strong className="font-mono text-slate-900">
                            {weekDoneCount}/3
                          </strong>{' '}
                          sets practiced
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenLab(weekPaper.weekId)}
                          className="font-semibold text-sky-700 hover:text-sky-900 underline underline-offset-4 cursor-pointer"
                        >
                          Open {weekPaper.weekLabel} Lab
                        </button>
                      </div>
                    </div>

                    {/* Theory Model Questions (Option A OR Option B — 25 Marks Each) */}
                    {weekPaper.visibleTheory.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                            <BookOpenCheck
                              className="w-3.5 h-3.5 text-sky-700 shrink-0"
                              aria-hidden="true"
                            />
                            CIE Theory Model Section · Answer any ONE full question (Q1 OR Q2 · 25 Marks)
                          </span>
                          <span className="text-slate-500">
                            Equal weightage, cognitive level &amp; COs
                          </span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {weekPaper.visibleTheory.map((tq) => renderTheoryCard(tq))}
                        </div>
                      </div>
                    )}

                    {/* Practical Model Question (50 Marks · No Viva) */}
                    {weekPaper.visiblePractice &&
                      renderPracticeCard(weekPaper.visiblePractice)}
                  </section>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        /* Interactive MCQ & Command Recall Quiz Sub-View */
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 font-medium">{quizTitle}</p>
            <div className="flex items-center gap-2">
              <label htmlFor="quiz-mode-select" className="text-xs font-medium text-slate-600">
                Select Quiz:
              </label>
              <select
                id="quiz-mode-select"
                value={selectedKey}
                onChange={(e) => resetSession(e.target.value)}
                className="px-3 py-2 text-sm font-medium bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600 cursor-pointer max-w-[300px]"
              >
                <option value="all-mock">Mock CIE Exam (15 Mixed Questions)</option>
                <optgroup label="By Course Outcome">
                  {COURSE_OUTCOMES.map((co) => (
                    <option key={co.id} value={co.id}>
                      {co.id} — {co.shortTitle}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="By Syllabus Week">
                  {weeklyModules.map((wk) => (
                    <option key={wk.id} value={wk.id}>
                      {wk.label}: {wk.title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          {finished ? (
            <section className="bg-white border border-slate-200 rounded-xl p-8 space-y-6 max-w-2xl mx-auto">
              <div className="space-y-2">
                <p className="text-xs text-slate-500">{quizTitle}</p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {score / activeQuestions.length >= 0.7
                    ? 'Strong work — you passed this check!'
                    : 'Quiz finished — review weak commands and retry'}
                </h2>
                <p className="text-sm text-slate-600">
                  Your score has been saved locally to your Progress dashboard.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Score</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {score}/{activeQuestions.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Accuracy</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-sky-700 tabular-nums">
                    {Math.round((score / activeQuestions.length) * 100)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Best Recorded</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                    {Math.max(score, previousRecord?.bestScore ?? 0)}/{activeQuestions.length}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => resetSession()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Retake Quiz
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedKey.startsWith('week-')) setPaperWeekFilter(selectedKey);
                    setSubView('model-paper');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Practice Model Paper Questions
                </button>
                {selectedKey.startsWith('week-') && (
                  <button
                    type="button"
                    onClick={() => onOpenLab(selectedKey)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    <Terminal className="w-4 h-4" aria-hidden="true" />
                    Practice in Terminal Lab
                  </button>
                )}
              </div>
            </section>
          ) : currentQuestion ? (
            <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6 max-w-3xl mx-auto">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                  <span>
                    Question {currentIndex + 1} of {activeQuestions.length} · {currentQuestion.weekLabel} · {currentQuestion.co}
                  </span>
                  <span>
                    Score so far: <strong className="font-semibold text-slate-900">{score}</strong>
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-600 rounded-full transition-all duration-300"
                    style={{
                      width: `${((currentIndex + (submitted ? 1 : 0)) / activeQuestions.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-sky-700">
                  {currentQuestion.type === 'command'
                    ? 'Command Recall Challenge'
                    : 'Concept Check'}
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                  {currentQuestion.prompt}
                </h2>
              </div>

              {currentQuestion.type === 'mcq' && currentQuestion.options ? (
                <div className="space-y-2.5" role="radiogroup" aria-label="Answer choices">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isRightOption = idx === currentQuestion.correctIndex;

                    let borderStyle =
                      'border-slate-200 bg-white hover:border-slate-300 text-slate-800';
                    if (submitted) {
                      if (isRightOption) {
                        borderStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      } else if (isSelected && !isRightOption) {
                        borderStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                      } else {
                        borderStyle = 'border-slate-200 bg-slate-50/60 text-slate-500';
                      }
                    } else if (isSelected) {
                      borderStyle = 'border-sky-600 bg-sky-50/60 text-slate-950';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => setSelectedOption(idx)}
                        className={`w-full text-left px-4 py-3.5 rounded-lg border text-sm font-medium transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${borderStyle}`}
                      >
                        <span>
                          <span className="font-mono text-xs text-slate-400 mr-2.5">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </span>
                        {submitted && isRightOption && (
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-700 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {submitted && isSelected && !isRightOption && (
                          <AlertCircle
                            className="w-4 h-4 text-rose-700 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <form onSubmit={handleCheckAnswer} className="space-y-3">
                  <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 font-mono text-sm">
                    <span className="text-sky-400 select-none shrink-0">$</span>
                    <input
                      type="text"
                      value={commandAnswer}
                      disabled={submitted}
                      onChange={(e) => setCommandAnswer(e.target.value)}
                      placeholder="Type the exact Linux command..."
                      aria-label="Type Linux command answer"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      className="flex-1 bg-transparent text-white placeholder:text-slate-500 focus:outline-none disabled:opacity-75"
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    Tip: Both with and without <code className="text-slate-700">sudo</code> are accepted where appropriate.
                  </p>
                </form>
              )}

              {submitted && (
                <div
                  className={`rounded-lg p-4 border space-y-1.5 ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {isCorrect ? (
                      <>
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-700 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle
                          className="w-4 h-4 text-rose-700 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Not quite right</span>
                      </>
                    )}
                  </div>
                  {currentQuestion.type === 'command' &&
                    currentQuestion.sampleAnswer &&
                    !isCorrect && (
                      <p className="text-xs font-mono pt-0.5">
                        Expected command:{' '}
                        <strong className="font-semibold">
                          {currentQuestion.sampleAnswer}
                        </strong>
                      </p>
                    )}
                  <p className="text-sm leading-relaxed">{currentQuestion.explanation}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => onOpenLab(currentQuestion.weekId)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
                >
                  Review {currentQuestion.weekLabel} Lab
                </button>

                {!submitted ? (
                  <button
                    type="button"
                    disabled={
                      currentQuestion.type === 'mcq'
                        ? selectedOption === null
                        : commandAnswer.trim().length === 0
                    }
                    onClick={() => handleCheckAnswer()}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Check Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {currentIndex + 1 >= activeQuestions.length
                      ? 'See Results'
                      : 'Next Question'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
};
