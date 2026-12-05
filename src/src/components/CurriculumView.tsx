import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileText,
  Presentation,
  Search,
  Terminal,
  Wrench,
} from 'lucide-react';
import { COURSE_INFO, COURSE_OUTCOMES, SYLLABUS_WEEKS } from '../data/syllabusData';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { BREAK_FIX_SCENARIOS } from '../data/breakFixData';
import { TOTAL_MODEL_PAPER_ITEMS } from '../data/modelPaperData';
import { WEEK_KANNADA_BRIDGE } from '../data/kannadaBridgeData';
import { LanguageBridgeToggle } from './LanguageBridgeToggle';
import { SkillMilestoneMap } from './SkillMilestoneMap';
import { CourseOutcomeId, LanguageMode, StudentProgress } from '../types';

interface CurriculumViewProps {
  progress: StudentProgress;
  languageMode: LanguageMode;
  onChangeLanguageMode: (mode: LanguageMode) => void;
  onOpenLab: (weekId: string) => void;
  onOpenBreakFix: (weekId: string) => void;
  onOpenQuiz: (weekId: string) => void;
  onOpenModelPapers: (weekId?: string) => void;
  onOpenVisuals: (weekId: string) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  progress,
  languageMode,
  onChangeLanguageMode,
  onOpenLab,
  onOpenBreakFix,
  onOpenQuiz,
  onOpenModelPapers,
  onOpenVisuals,
}) => {
  const [selectedCO, setSelectedCO] = useState<'ALL' | CourseOutcomeId>('ALL');
  const [query, setQuery] = useState('');

  const showKannada = languageMode === 'en-kn';

  const weeklyModules = useMemo(
    () => SYLLABUS_WEEKS.filter((w) => w.weekNumber > 0),
    []
  );
  const capstoneModule = useMemo(
    () => SYLLABUS_WEEKS.find((w) => w.id === 'capstone')!,
    []
  );

  const totalTasks = useMemo(
    () => SYLLABUS_WEEKS.reduce((acc, w) => acc + w.tasks.length, 0),
    []
  );
  const completedTasksCount = progress.completedTaskIds.length;
  const solvedBreakFixCount = progress.solvedTroubleshootIds.length;
  const practicedModelPapersCount = progress.practicedModelPaperIds.length;

  const passedQuizzesCount = useMemo(() => {
    return Object.entries(progress.quizRecords).filter(
      ([key, rec]) => key.startsWith('week-') && rec.total > 0 && rec.bestScore / rec.total >= 0.6
    ).length;
  }, [progress.quizRecords]);

  const totalBreakFixCount = useMemo(
    () => Object.keys(BREAK_FIX_SCENARIOS).length,
    []
  );

  const filteredWeeks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return weeklyModules.filter((week) => {
      const matchesCO = selectedCO === 'ALL' || week.cos.includes(selectedCO);
      if (!matchesCO) return false;
      if (!q) return true;
      const knBridge = WEEK_KANNADA_BRIDGE[week.id];
      return (
        week.title.toLowerCase().includes(q) ||
        week.summary.toLowerCase().includes(q) ||
        week.label.toLowerCase().includes(q) ||
        (knBridge && knBridge.summaryKn.toLowerCase().includes(q)) ||
        week.commands.some((c) => c.command.toLowerCase().includes(q) || c.meaning.toLowerCase().includes(q)) ||
        week.concepts.some((c) => c.title.toLowerCase().includes(q) || c.explanation.toLowerCase().includes(q))
      );
    });
  }, [weeklyModules, selectedCO, query]);

  const resumeWeek = useMemo(
    () => SYLLABUS_WEEKS.find((w) => w.id === progress.lastActiveWeekId) || SYLLABUS_WEEKS[0],
    [progress.lastActiveWeekId]
  );

  const capstoneCompleted = capstoneModule.tasks.filter((t) =>
    progress.completedTaskIds.includes(t.id)
  ).length;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-9">
      {/* Compact Welcome Orientation Strip */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            {COURSE_INFO.code} · {COURSE_INFO.semester} · {COURSE_INFO.program}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-[1.12] text-balance">
            Practice Linux Administration directly in the command line
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Explore the 6 hands-on skill milestones you will unlock across 13 weeks — with an offline Linux shell, Break &amp; Fix challenges, and optional English + Kannada bridges.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenLab(resumeWeek.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <Terminal className="w-4 h-4 shrink-0" aria-hidden="true" />
            {completedTasksCount > 0 ? `Continue ${resumeWeek.label}` : 'Start Week 1 Lab'}
          </button>
          <button
            type="button"
            onClick={() => onOpenBreakFix(resumeWeek.id)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
          >
            <Wrench className="w-4 h-4 shrink-0 text-amber-600" aria-hidden="true" />
            Break &amp; Fix
          </button>
          <button
            type="button"
            onClick={() => onOpenModelPapers()}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
          >
            <FileText className="w-4 h-4 shrink-0 text-sky-700" aria-hidden="true" />
            Model Papers
          </button>
        </div>
      </section>

      {/* Primary Visual Anchor: Illustrated 6-Stage Skill Milestone Map */}
      <SkillMilestoneMap
        progress={progress}
        languageMode={languageMode}
        onChangeLanguageMode={onChangeLanguageMode}
        onOpenLab={onOpenLab}
        onOpenBreakFix={onOpenBreakFix}
        onOpenVisuals={onOpenVisuals}
        onOpenModelPapers={() => onOpenModelPapers()}
      />

      {/* Full-width 4-Column Real Student Progress Summary Strip */}
      <section
        aria-label="Your study progress overview"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-slate-200 py-5"
      >
        <div>
          <p className="text-xs text-slate-500">Hands-on Tasks Done</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {completedTasksCount}
            <span className="text-sm font-normal text-slate-400"> / {totalTasks}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Break &amp; Fix Repaired</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {solvedBreakFixCount}
            <span className="text-sm font-normal text-slate-400"> / {totalBreakFixCount}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Model Papers Practiced</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {practicedModelPapersCount}
            <span className="text-sm font-normal text-slate-400"> / {TOTAL_MODEL_PAPER_ITEMS}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Weekly Quizzes Passed</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {passedQuizzesCount}
            <span className="text-sm font-normal text-slate-400"> / 13</span>
          </p>
        </div>
      </section>

      {/* CIE 50-Mark Practical Exam Spotlight Strip */}
      <section className="bg-slate-900 text-slate-100 rounded-xl p-5 sm:p-6 border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Official Exam Practice</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-sky-300">
              {capstoneCompleted}/{capstoneModule.tasks.length} steps done
            </span>
          </div>
          <h2 className="text-xl font-bold text-white leading-snug">
            CIE 50-Mark Practical Lab Scenario
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Rehearse the exact model practical paper: create <code className="text-sky-300">devteam</code>, add <code className="text-sky-300">alice</code>, lock <code className="text-sky-300">/project</code> to <code className="text-sky-300">770</code>, configure ACLs, and verify cron &amp; memory.
          </p>
        </div>

        <div className="lg:col-span-4 rounded-lg bg-slate-950/90 border border-slate-800 p-3.5 font-mono text-xs text-slate-300 space-y-1">
          <div>
            <span className="text-sky-400">student@linuxlab:~$</span> sudo groupadd devteam
          </div>
          <div>
            <span className="text-sky-400">student@linuxlab:~$</span> sudo chmod 770 /project
          </div>
          <div>
            <span className="text-sky-400">student@linuxlab:~$</span> sudo setfacl -m u:alice:rwx /project/code
          </div>
        </div>

        <div className="lg:col-span-2 flex flex-row lg:flex-col gap-2">
          <button
            type="button"
            onClick={() => onOpenLab('capstone')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Award className="w-4 h-4 shrink-0 text-sky-700" aria-hidden="true" />
            Open CIE Lab
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onOpenVisuals('capstone')}
            title="Open 10-minute visual brief for the CIE capstone"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Presentation className="w-4 h-4 shrink-0 text-sky-400" aria-hidden="true" />
            10m Brief
          </button>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">13-Week Interactive Syllabus</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Filter by Course Outcome or search any Linux command like <code className="text-slate-800">chmod</code>, <code className="text-slate-800">cron</code>, or <code className="text-slate-800">ufw</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <LanguageBridgeToggle
              languageMode={languageMode}
              onChange={onChangeLanguageMode}
            />
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search topic or command..."
                aria-label="Search syllabus topics or commands"
                className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
              />
            </div>
          </div>
        </div>

        {/* Functional Segmented Filter Buttons */}
        <div
          className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit max-w-full"
          role="tablist"
          aria-label="Filter weeks by Course Outcome"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCO === 'ALL'}
            onClick={() => setSelectedCO('ALL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCO === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All 13 Weeks
          </button>
          {COURSE_OUTCOMES.map((co) => (
            <button
              key={co.id}
              type="button"
              role="tab"
              aria-selected={selectedCO === co.id}
              onClick={() => setSelectedCO(co.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCO === co.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {co.id} · {co.shortTitle}
            </button>
          ))}
        </div>

        {/* 13-Week Structured Cards Grid */}
        {filteredWeeks.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
            <p className="text-base font-semibold text-slate-900">No matching weeks found</p>
            <p className="text-sm text-slate-600">
              Try clearing your search or switching back to All 13 Weeks.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCO('ALL');
              }}
              className="mt-2 px-4 py-2 text-xs font-semibold text-sky-700 bg-sky-50 rounded-lg hover:bg-sky-100 cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredWeeks.map((week) => {
              const doneInWeek = week.tasks.filter((t) =>
                progress.completedTaskIds.includes(t.id)
              ).length;
              const isWeekDone = doneInWeek === week.tasks.length;
              const pct = Math.round((doneInWeek / week.tasks.length) * 100);
              const weekQuizCount = QUIZ_QUESTIONS.filter((q) => q.weekId === week.id).length;
              const quizRec = progress.quizRecords[week.id];
              const scenarioId = BREAK_FIX_SCENARIOS[week.id]?.id;
              const isBreakFixDone = scenarioId
                ? progress.solvedTroubleshootIds.includes(scenarioId)
                : false;
              const knBridge = WEEK_KANNADA_BRIDGE[week.id];

              return (
                <article
                  key={week.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-3">
                    {/* Unboxed Clean Metadata Line */}
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        {week.label} · {week.cos.join(', ')}
                      </span>
                      {isWeekDone && (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Completed
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 leading-snug">
                      {week.title}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {week.summary}
                    </p>

                    {showKannada && knBridge && (
                      <p className="font-kannada text-xs text-slate-700 bg-sky-50/70 border border-sky-100 rounded-lg px-3 py-2 leading-relaxed">
                        {knBridge.summaryKn}
                      </p>
                    )}

                    {/* Key commands preview line */}
                    <div className="pt-1 font-mono text-xs text-slate-700 truncate">
                      {week.commands.slice(0, 4).map((c) => c.command.split(' ')[0]).join('  ·  ')}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                        <span>
                          Lab: <strong className="font-semibold text-slate-900">{doneInWeek}/{week.tasks.length}</strong>
                          {isBreakFixDone && (
                            <span className="text-emerald-700 font-semibold"> · Fixed</span>
                          )}
                        </span>
                        <span>
                          {quizRec
                            ? `Best quiz: ${quizRec.bestScore}/${quizRec.total}`
                            : `${weekQuizCount} quiz questions`}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isWeekDone ? 'bg-emerald-600' : 'bg-sky-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenLab(week.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Terminal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {doneInWeek > 0 && !isWeekDone ? 'Continue Lab' : 'Practice Lab'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenVisuals(week.id)}
                        title={`Open 10-minute visual brief for ${week.label}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Presentation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        Brief
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenModelPapers(week.id)}
                        title={`Open ${week.label} Model Question Paper`}
                        className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Paper
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenQuiz(week.id)}
                        className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Quiz
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
