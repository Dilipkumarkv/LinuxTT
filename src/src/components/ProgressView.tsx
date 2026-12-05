import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  RotateCcw,
  Smartphone,
  Wrench,
} from 'lucide-react';
import {
  CIE_ASSESSMENTS,
  COURSE_INFO,
  COURSE_OUTCOMES,
  SYLLABUS_WEEKS,
} from '../data/syllabusData';
import { BREAK_FIX_SCENARIOS } from '../data/breakFixData';
import { TOTAL_MODEL_PAPER_ITEMS } from '../data/modelPaperData';
import { StudentProgress } from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import { BadgeSystem } from './BadgeSystem';

interface ProgressViewProps {
  progress: StudentProgress;
  onOpenLab: (weekId: string) => void;
  onOpenBreakFix?: (weekId: string) => void;
  onOpenQuiz: (weekId: string) => void;
  onOpenModelPapers?: (weekId?: string) => void;
  onResetProgress: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onOpenLab,
  onOpenBreakFix,
  onOpenQuiz,
  onOpenModelPapers,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalTasks = useMemo(
    () => SYLLABUS_WEEKS.reduce((sum, w) => sum + w.tasks.length, 0),
    []
  );
  const completedCount = progress.completedTaskIds.length;
  const overallPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const solvedBreakFixCount = progress.solvedTroubleshootIds.length;
  const totalBreakFix = Object.keys(BREAK_FIX_SCENARIOS).length;
  const practicedModelPapersCount = progress.practicedModelPaperIds.length;

  const coStats = useMemo(() => {
    return COURSE_OUTCOMES.map((co) => {
      const relevantWeeks = SYLLABUS_WEEKS.filter((w) => w.cos.includes(co.id));
      const allTasks = relevantWeeks.flatMap((w) => w.tasks);
      const done = allTasks.filter((t) => progress.completedTaskIds.includes(t.id)).length;
      const pct = allTasks.length > 0 ? Math.round((done / allTasks.length) * 100) : 0;
      return { co, done, total: allTasks.length, pct };
    });
  }, [progress.completedTaskIds]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header & Overall Mastery */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1">
          <p className="text-xs text-slate-500">
            Stored Offline on This Device · {COURSE_INFO.code} {COURSE_INFO.name}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Your Study Progress &amp; Exam Tracker
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600">Clear all saved scores?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4-Column Readiness Strip */}
      <section
        aria-label="Exam readiness summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Guided Lab Tasks</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {completedCount}
            <span className="text-sm font-normal text-slate-400"> / {totalTasks}</span>
          </p>
          <p className="text-xs text-slate-500 tabular-nums">{overallPct}% syllabus verified</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Break &amp; Fix Repaired</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {solvedBreakFixCount}
            <span className="text-sm font-normal text-slate-400"> / {totalBreakFix}</span>
          </p>
          {onOpenBreakFix ? (
            <button
              type="button"
              onClick={() => onOpenBreakFix(progress.lastActiveWeekId || 'week-1')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
            >
              <Wrench className="w-3 h-3 shrink-0" aria-hidden="true" />
              Open Troubleshooting Lab
            </button>
          ) : (
            <p className="text-xs text-slate-500">Broken server scenarios</p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Model Papers Practiced</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {practicedModelPapersCount}
            <span className="text-sm font-normal text-slate-400"> / {TOTAL_MODEL_PAPER_ITEMS}</span>
          </p>
          {onOpenModelPapers ? (
            <button
              type="button"
              onClick={() => onOpenModelPapers()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
            >
              <FileText className="w-3 h-3 shrink-0" aria-hidden="true" />
              Open Weekly Model Papers
            </button>
          ) : (
            <p className="text-xs text-slate-500">CIE Theory &amp; Practical sets</p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Commands Executed</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {progress.totalCommandsRun}
          </p>
          <p className="text-xs text-slate-500">Saved locally · Zero login</p>
        </div>
      </section>

      {/* Digital Achievement Badges System */}
      <BadgeSystem
        progress={progress}
        onOpenLab={onOpenLab}
        onOpenBreakFix={onOpenBreakFix}
        onOpenModelPapers={onOpenModelPapers}
      />

      {/* Course Outcome (CO-01 to CO-05) Mastery Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold text-slate-900">Course Outcome Mastery</h2>
            <span className="font-mono text-sm font-semibold text-slate-700 tabular-nums">
              {overallPct}% overall ({completedCount}/{totalTasks} lab tasks)
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {coStats.map(({ co, done, total, pct }) => (
              <div key={co.id} className="p-5 space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-sky-700 mr-2">
                      {co.id}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{co.shortTitle}</span>
                  </div>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {done}/{total} tasks ({pct}%)
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{co.description}</p>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pct === 100 ? 'bg-emerald-600' : 'bg-sky-600'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar: PWA Install + Uploaded Syllabus PDF + CIE Scheme */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Smartphone className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
              <span>Install for Offline Study</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              LinuxLab is a Progressive Web App. Install it to your phone or laptop so you can practice Linux commands, Break &amp; Fix labs, and weekly Model Question Papers even without Wi-Fi.
            </p>
            <div className="pt-1">
              <PWAInstallButton variant="card" />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FileText className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
              <span>Official 25CS41I Syllabus PDF</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {COURSE_INFO.department} · {COURSE_INFO.credits} Credits · {COURSE_INFO.hoursPerWeek} hrs/week.
            </p>
            <a
              href={COURSE_INFO.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 underline underline-offset-4"
            >
              Open uploaded syllabus PDF
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">CIE &amp; SEE Exam Scheme</h3>
            <div className="divide-y divide-slate-100 text-xs">
              {CIE_ASSESSMENTS.map((item) => (
                <div key={item.name} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-800">{item.name}</p>
                    <p className="text-slate-500">
                      {item.week} · {item.duration}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-slate-700 tabular-nums shrink-0">
                    {item.maxMarks} marks
                  </span>
                </div>
              ))}
              <div className="pt-2.5 flex items-center justify-between font-semibold text-slate-900">
                <span>SEE Theory Exam (3 hrs)</span>
                <span className="font-mono tabular-nums">100 → 50 marks</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Week-by-Week Progress Table */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Week-by-Week Checklist</h2>
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Topic</th>
                <th className="py-3 px-4">CLI Tasks</th>
                <th className="py-3 px-4">Break &amp; Fix</th>
                <th className="py-3 px-4">Best Quiz</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SYLLABUS_WEEKS.map((wk) => {
                const done = wk.tasks.filter((t) =>
                  progress.completedTaskIds.includes(t.id)
                ).length;
                const isComplete = done === wk.tasks.length;
                const quizRec = progress.quizRecords[wk.id];
                const scenarioId = BREAK_FIX_SCENARIOS[wk.id]?.id;
                const isBreakFixDone = scenarioId
                  ? progress.solvedTroubleshootIds.includes(scenarioId)
                  : false;

                return (
                  <tr key={wk.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {wk.label}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{wk.title}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                      {isComplete ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {done}/{wk.tasks.length} Done
                        </span>
                      ) : (
                        <span className="text-slate-600">
                          {done}/{wk.tasks.length}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                      {isBreakFixDone ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Fixed
                        </span>
                      ) : (
                        <span className="text-slate-500">Pending</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap text-slate-600">
                      {wk.id === 'capstone'
                        ? 'Practical Lab'
                        : quizRec
                          ? `${quizRec.bestScore}/${quizRec.total} (${Math.round(
                              (quizRec.bestScore / quizRec.total) * 100
                            )}%)`
                          : 'Not attempted'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => onOpenLab(wk.id)}
                        className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
                      >
                        Lab
                      </button>
                      {onOpenBreakFix && (
                        <>
                          <span className="text-slate-300">/</span>
                          <button
                            type="button"
                            onClick={() => onOpenBreakFix(wk.id)}
                            className="text-xs font-semibold text-amber-700 hover:text-amber-900 cursor-pointer"
                          >
                            Fix
                          </button>
                        </>
                      )}
                      {wk.id !== 'capstone' && (
                        <>
                          {onOpenModelPapers && (
                            <>
                              <span className="text-slate-300">/</span>
                              <button
                                type="button"
                                onClick={() => onOpenModelPapers(wk.id)}
                                className="text-xs font-semibold text-sky-700 hover:text-sky-950 cursor-pointer"
                              >
                                Paper
                              </button>
                            </>
                          )}
                          <span className="text-slate-300">/</span>
                          <button
                            type="button"
                            onClick={() => onOpenQuiz(wk.id)}
                            className="text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
                          >
                            Quiz
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
