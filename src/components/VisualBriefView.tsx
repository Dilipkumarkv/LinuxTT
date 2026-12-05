import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Terminal,
  Wrench,
} from 'lucide-react';
import { SYLLABUS_WEEKS } from '../data/syllabusData';
import { VISUAL_BRIEFS } from '../data/visualBriefData';
import { WEEK_KANNADA_BRIDGE } from '../data/kannadaBridgeData';
import { WeekDiagramSVG } from './WeekDiagramSVG';
import { LanguageBridgeToggle } from './LanguageBridgeToggle';
import { highlightCommand } from '../utils/terminalHighlighter';
import { LanguageMode } from '../types';

interface VisualBriefViewProps {
  activeWeekId: string;
  languageMode: LanguageMode;
  onChangeLanguageMode: (mode: LanguageMode) => void;
  onSelectWeek: (weekId: string) => void;
  onOpenLab: (weekId: string) => void;
  onOpenBreakFix?: (weekId: string) => void;
  onTryCommandInLab: (weekId: string, command: string) => void;
  onOpenQuiz: (weekId: string) => void;
}

const TEN_MINUTES_SEC = 600;

const STAGES = [
  { id: 0, short: '01. What & Why', duration: '2 min', range: '0:00 – 2:00' },
  { id: 1, short: '02. When & Where', duration: '2 min', range: '2:00 – 4:00' },
  { id: 2, short: '03. How (Workflow)', duration: '4 min', range: '4:00 – 8:00' },
  { id: 3, short: '04. Lab Launchpad', duration: '2 min', range: '8:00 – 10:00' },
];

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const VisualBriefView: React.FC<VisualBriefViewProps> = ({
  activeWeekId,
  languageMode,
  onChangeLanguageMode,
  onSelectWeek,
  onOpenLab,
  onOpenBreakFix,
  onTryCommandInLab,
  onOpenQuiz,
}) => {
  const week = useMemo(
    () => SYLLABUS_WEEKS.find((w) => w.id === activeWeekId) || SYLLABUS_WEEKS[0],
    [activeWeekId]
  );
  const brief = VISUAL_BRIEFS[week.id] || VISUAL_BRIEFS['week-1'];
  const knBridge = WEEK_KANNADA_BRIDGE[week.id] || WEEK_KANNADA_BRIDGE['week-1'];
  const showKannada = languageMode === 'en-kn';

  const weekIndex = SYLLABUS_WEEKS.findIndex((w) => w.id === week.id);
  const prevWeek = weekIndex > 0 ? SYLLABUS_WEEKS[weekIndex - 1] : null;
  const nextWeek = weekIndex < SYLLABUS_WEEKS.length - 1 ? SYLLABUS_WEEKS[weekIndex + 1] : null;

  const [activeStage, setActiveStage] = useState<number>(0);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [isAutoPlayingWorkflow, setIsAutoPlayingWorkflow] = useState<boolean>(false);
  const [projectorMode, setProjectorMode] = useState<boolean>(false);

  // 10-minute classroom pacing timer
  const [secondsLeft, setSecondsLeft] = useState<number>(TEN_MINUTES_SEC);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Reset stage & workflow step when switching weeks
  useEffect(() => {
    setActiveStage(0);
    setActiveStepIndex(0);
    setIsAutoPlayingWorkflow(false);
    setTimerRunning(false);
    setSecondsLeft(TEN_MINUTES_SEC);
  }, [week.id]);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  // Auto-play workflow animation in Stage 3
  useEffect(() => {
    if (!isAutoPlayingWorkflow || activeStage !== 2) return;
    const interval = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % brief.howSteps.length);
    }, 3200);
    return () => window.clearInterval(interval);
  }, [isAutoPlayingWorkflow, activeStage, brief.howSteps.length]);

  // Keyboard slide navigation (Left / Right arrows)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (activeStage === 2 && activeStepIndex < brief.howSteps.length - 1) {
          setActiveStepIndex((s) => s + 1);
        } else if (activeStage < STAGES.length - 1) {
          setActiveStage((st) => st + 1);
          setActiveStepIndex(0);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (activeStage === 2 && activeStepIndex > 0) {
          setActiveStepIndex((s) => s - 1);
        } else if (activeStage > 0) {
          setActiveStage((st) => st - 1);
          setActiveStepIndex(0);
        }
      } else if (e.key === 'Escape' && projectorMode) {
        setProjectorMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStage, activeStepIndex, brief.howSteps.length, projectorMode]);

  const activeWorkflowStep = brief.howSteps[activeStepIndex] || brief.howSteps[0];
  const isLowTime = secondsLeft > 0 && secondsLeft <= 120;
  const isTimeUp = secondsLeft === 0;

  const handleSelectDiagramStep = (idx: number) => {
    setActiveStage(2);
    setActiveStepIndex(Math.min(idx, brief.howSteps.length - 1));
    setIsAutoPlayingWorkflow(false);
  };

  return (
    <div
      className={
        projectorMode
          ? 'fixed inset-0 z-40 bg-slate-50 overflow-y-auto px-6 py-6'
          : 'max-w-[1360px] mx-auto px-4 sm:px-6 py-6 space-y-6'
      }
    >
      <div className={projectorMode ? 'max-w-[1440px] mx-auto space-y-6' : 'space-y-6'}>
        {/* Top Briefing Control Bar */}
        <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1 min-w-0">
            <p className="text-xs text-slate-500">
              10-Minute Visual Briefing · {week.label} · {week.cos.join(', ')}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              {week.title}
            </h1>
            <p className="text-sm text-slate-600">{brief.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <LanguageBridgeToggle
              languageMode={languageMode}
              onChange={onChangeLanguageMode}
            />

            {/* Week Picker */}
            <label htmlFor="visual-week-select" className="sr-only">
              Select week to present
            </label>
            <select
              id="visual-week-select"
              value={week.id}
              onChange={(e) => onSelectWeek(e.target.value)}
              className="px-3 py-2 text-sm font-medium bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600 cursor-pointer max-w-[240px]"
            >
              {SYLLABUS_WEEKS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.label}: {w.title}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
              <button
                type="button"
                disabled={!prevWeek}
                onClick={() => prevWeek && onSelectWeek(prevWeek.id)}
                aria-label="Previous week"
                className="p-2 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={!nextWeek}
                onClick={() => nextWeek && onSelectWeek(nextWeek.id)}
                aria-label="Next week"
                className="p-2 text-slate-700 hover:bg-slate-50 border-l border-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* 10:00 Instructor Pacing Timer */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-300 rounded-lg">
              <Clock
                className={`w-4 h-4 shrink-0 ${
                  isTimeUp
                    ? 'text-rose-600'
                    : isLowTime
                      ? 'text-amber-600'
                      : 'text-slate-500'
                }`}
                aria-hidden="true"
              />
              <span
                className={`font-mono text-sm font-semibold tabular-nums ${
                  isTimeUp
                    ? 'text-rose-700'
                    : isLowTime
                      ? 'text-amber-700'
                      : 'text-slate-900'
                }`}
                aria-label="10-minute presentation timer"
              >
                {formatClock(secondsLeft)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                aria-label={timerRunning ? 'Pause timer' : 'Start 10-minute timer'}
                className="p-1 text-slate-700 hover:text-sky-700 rounded cursor-pointer"
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(TEN_MINUTES_SEC);
                }}
                aria-label="Reset 10-minute timer"
                className="p-1 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setProjectorMode((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              {projectorMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Exit Projector
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Projector View
                </>
              )}
            </button>
          </div>
        </section>

        {/* 10-Minute Pacing Storyboard Tabs */}
        <nav
          aria-label="10-minute presentation stages"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 bg-slate-100 rounded-xl"
        >
          {STAGES.map((stage) => {
            const active = activeStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  setActiveStage(stage.id);
                  setIsAutoPlayingWorkflow(false);
                }}
                aria-current={active ? 'step' : undefined}
                className={`px-3.5 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold truncate">{stage.short}</span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                    {stage.duration}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                  {stage.range}
                </p>
              </button>
            );
          })}
        </nav>

        {/* Two-Zone Presentation Stage: Visual Architecture (Left) + Guided 5W+H Narrative (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Zone (7 cols): Interactive Visual Architecture & Live Workflow Strip */}
          <section className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-slate-400">
                  Interactive Architecture Visual · {STAGES[activeStage].short}
                </p>
                {activeStage === 2 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAutoPlayingWorkflow((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-md transition-colors cursor-pointer"
                    >
                      {isAutoPlayingWorkflow ? (
                        <>
                          <Pause className="w-3 h-3" aria-hidden="true" />
                          Pause Flow
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                          Animate Flow
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Bespoke SVG Visualizer */}
              <div className="rounded-xl overflow-hidden border border-slate-800">
                <WeekDiagramSVG
                  type={brief.diagramType}
                  activeStage={activeStage}
                  activeStepIndex={activeStepIndex}
                  onSelectStep={handleSelectDiagramStep}
                />
              </div>
            </div>

            {/* Interactive Active Command & Step Spotlight Bar */}
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-sky-400">
                  Step {activeStepIndex + 1} of {brief.howSteps.length} · {activeWorkflowStep.title}
                </span>
                <button
                  type="button"
                  onClick={() => onTryCommandInLab(week.id, activeWorkflowStep.command)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-950 bg-white hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  Run in Terminal Lab
                </button>
              </div>
              <div className="font-mono text-sm bg-slate-900 border border-slate-800 rounded-md px-3.5 py-2.5 overflow-x-auto">
                <span className="text-emerald-400 select-none mr-2">$</span>
                <span>{highlightCommand(activeWorkflowStep.command)}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-slate-100 font-semibold">Result:</strong> {activeWorkflowStep.outcome}
              </p>
            </div>
          </section>

          {/* Right Zone (5 cols): What / Why / When / Where / How Narrative Deck */}
          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              {activeStage === 0 && (
                <>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-sky-700">What it is (1 min)</p>
                    <h2 className="text-xl font-bold text-slate-900">Core Concept in Plain English</h2>
                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                      {brief.what}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-100 space-y-2">
                    <p className="text-xs font-semibold text-emerald-700">Why it matters (1 min)</p>
                    <h3 className="text-lg font-bold text-slate-900">Real-World Admin Impact</h3>
                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                      {brief.why}
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
                    <p className="text-xs font-semibold text-slate-700">
                      Everyday Analogy
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {knBridge.analogyEn}
                    </p>
                    {showKannada && (
                      <div className="pt-2.5 mt-2.5 border-t border-slate-200 space-y-1.5">
                        <p className="text-xs font-semibold text-sky-800">
                          ಕನ್ನಡ ಪರಿಕಲ್ಪನೆ (Kannada Bridge)
                        </p>
                        <p className="font-kannada text-sm text-slate-800">
                          {knBridge.summaryKn}
                        </p>
                        <p className="font-kannada text-xs text-slate-600">
                          {knBridge.analogyKn}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 text-xs text-slate-500">
                    Syllabus Scenario · <strong className="text-slate-800 font-semibold">{week.scenarioTitle}</strong>
                  </div>
                </>
              )}

              {activeStage === 1 && (
                <>
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-sky-700">When admins use this (1 min)</p>
                    <h2 className="text-xl font-bold text-slate-900">Real Situations on the Job</h2>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {brief.when.map((item, idx) => (
                        <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="font-mono text-xs font-semibold text-sky-700 mt-0.5 shrink-0">
                            0{idx + 1}.
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-5 border-t border-slate-100 space-y-3">
                    <p className="text-xs font-semibold text-emerald-700">Where it lives in Linux (1 min)</p>
                    <h3 className="text-lg font-bold text-slate-900">Key Paths, Layers &amp; Ports</h3>
                    <div className="divide-y divide-slate-100">
                      {brief.where.map((w) => (
                        <div key={w.location} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                          <code className="text-xs font-semibold text-slate-950">{w.location}</code>
                          <p className="text-xs text-slate-600">{w.role}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeStage === 2 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-sky-700">How to execute step-by-step (4 min)</p>
                    <h2 className="text-xl font-bold text-slate-900">Hands-On Lab Workflow</h2>
                    <p className="text-xs text-slate-500">
                      Click any step below (or on the diagram) to spotlight its command and result.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {brief.howSteps.map((step, idx) => {
                      const isCurrent = activeStepIndex === idx;
                      return (
                        <button
                          key={step.title}
                          type="button"
                          onClick={() => {
                            setActiveStepIndex(idx);
                            setIsAutoPlayingWorkflow(false);
                          }}
                          className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-sky-50/70 border-sky-500 text-slate-950'
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-bold">
                              {idx + 1}. {step.title}
                            </span>
                            <code className="text-[11px] text-sky-800 truncate max-w-[150px]">
                              {step.command.split(' ')[0]}
                            </code>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {step.action}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeStage === 3 && (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-emerald-700">Ready for hands-on practice (2 min)</p>
                    <h2 className="text-xl font-bold text-slate-900">Lab Launchpad &amp; Quick Check</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {week.scenarioDescription}
                    </p>
                  </div>

                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                      <span>Common Mistake to Warn Students About</span>
                    </div>
                    <p className="text-xs text-amber-950 leading-relaxed">
                      {brief.commonPitfall}
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                    <p className="text-xs font-bold text-slate-900">10-Minute Instructor Tip</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {brief.instructorTakeaway}
                    </p>
                    {showKannada && (
                      <p className="font-kannada text-xs text-sky-900 pt-2 border-t border-slate-200">
                        {knBridge.examTipKn}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProjectorMode(false);
                        onOpenLab(week.id);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Terminal className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Launch Terminal Lab
                    </button>
                    {onOpenBreakFix && (
                      <button
                        type="button"
                        onClick={() => {
                          setProjectorMode(false);
                          onOpenBreakFix(week.id);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Wrench className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
                        Break &amp; Fix
                      </button>
                    )}
                    {week.id !== 'capstone' && (
                      <button
                        type="button"
                        onClick={() => {
                          setProjectorMode(false);
                          onOpenQuiz(week.id);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                        Week Quiz
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Stage Stepper Controls */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={activeStage === 0}
                onClick={() => {
                  setActiveStage((s) => Math.max(0, s - 1));
                  setIsAutoPlayingWorkflow(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Previous
              </button>

              <span className="text-xs text-slate-400 font-mono tabular-nums">
                Slide {activeStage + 1} / {STAGES.length}
              </span>

              {activeStage < STAGES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveStage((s) => Math.min(STAGES.length - 1, s + 1));
                    setIsAutoPlayingWorkflow(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  Next Stage
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setProjectorMode(false);
                    onOpenLab(week.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer"
                >
                  Start Lab
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
