import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Layers,
  Presentation,
  Terminal,
  Trophy,
  Wrench,
} from 'lucide-react';
import { SKILL_MILESTONES, SkillMilestone } from '../data/milestoneMapData';
import { SYLLABUS_WEEKS } from '../data/syllabusData';
import { BREAK_FIX_SCENARIOS } from '../data/breakFixData';
import { TOTAL_MODEL_PAPER_ITEMS } from '../data/modelPaperData';
import { LanguageBridgeToggle } from './LanguageBridgeToggle';
import { LanguageMode, StudentProgress } from '../types';

interface SkillMilestoneMapProps {
  progress: StudentProgress;
  languageMode: LanguageMode;
  onChangeLanguageMode: (mode: LanguageMode) => void;
  onOpenLab: (weekId: string) => void;
  onOpenBreakFix: (weekId: string) => void;
  onOpenVisuals: (weekId: string) => void;
  onOpenModelPapers: () => void;
}

interface ComputedMilestoneState {
  milestone: SkillMilestone;
  doneTasks: number;
  totalTasks: number;
  solvedIncidents: number;
  totalIncidents: number;
  pct: number;
  status: 'completed' | 'in-progress' | 'upcoming';
}

const CELEBRATED_STORAGE_KEY = 'linuxlab_25cs41i_celebrated_milestones_v1';
const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function loadCelebratedIds(): string[] {
  try {
    const raw = localStorage.getItem(CELEBRATED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function saveCelebratedIds(ids: string[]) {
  try {
    localStorage.setItem(CELEBRATED_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage access errors
  }
}

export const SkillMilestoneMap: React.FC<SkillMilestoneMapProps> = ({
  progress,
  languageMode,
  onChangeLanguageMode,
  onOpenLab,
  onOpenBreakFix,
  onOpenVisuals,
  onOpenModelPapers,
}) => {
  const showKannada = languageMode === 'en-kn';
  const prefersReducedMotion = useReducedMotion();
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [slideDirection, setSlideDirection] = useState<number>(1);
  const [freshlyCompletedIds, setFreshlyCompletedIds] = useState<string[]>([]);
  const celebratedRef = useRef<string[]>(loadCelebratedIds());

  // Compute live real student progress for each of the 6 milestones
  const milestoneStates = useMemo<ComputedMilestoneState[]>(() => {
    return SKILL_MILESTONES.map((ms) => {
      const matchingWeeks = SYLLABUS_WEEKS.filter((w) => ms.weekIds.includes(w.id));
      const allTasks = matchingWeeks.flatMap((w) => w.tasks);
      const doneTasks = allTasks.filter((t) =>
        progress.completedTaskIds.includes(t.id)
      ).length;

      const incidentIds = ms.weekIds
        .map((wkId) => BREAK_FIX_SCENARIOS[wkId]?.id)
        .filter((id): id is string => Boolean(id));
      const solvedIncidents = incidentIds.filter((id) =>
        progress.solvedTroubleshootIds.includes(id)
      ).length;

      const totalTasks = allTasks.length;
      const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

      let status: 'completed' | 'in-progress' | 'upcoming' = 'upcoming';
      if (totalTasks > 0 && doneTasks === totalTasks) {
        status = 'completed';
      } else if (doneTasks > 0 || solvedIncidents > 0) {
        status = 'in-progress';
      }

      return {
        milestone: ms,
        doneTasks,
        totalTasks,
        solvedIncidents,
        totalIncidents: incidentIds.length,
        pct,
        status,
      };
    });
  }, [progress.completedTaskIds, progress.solvedTroubleshootIds]);

  // Detect newly completed milestones for positive-reinforcement burst & glow animation
  useEffect(() => {
    const completedNow = milestoneStates
      .filter((m) => m.status === 'completed')
      .map((m) => m.milestone.id);

    const newlyUnlocked = completedNow.filter(
      (id) => !celebratedRef.current.includes(id)
    );

    if (newlyUnlocked.length > 0) {
      setFreshlyCompletedIds(newlyUnlocked);
      const merged = Array.from(new Set([...celebratedRef.current, ...newlyUnlocked]));
      celebratedRef.current = merged;
      saveCelebratedIds(merged);

      // Focus the newly completed milestone so the student sees their achievement right away
      const latestIdx = milestoneStates.findIndex(
        (m) => m.milestone.id === newlyUnlocked[newlyUnlocked.length - 1]
      );
      if (latestIdx !== -1) {
        setSelectedIndex(latestIdx);
      }
    }

    // If user reset progress, clear stored celebrations so future completions animate again
    if (completedNow.length === 0 && celebratedRef.current.length > 0) {
      celebratedRef.current = [];
      saveCelebratedIds([]);
      setFreshlyCompletedIds([]);
    }
  }, [milestoneStates]);

  // Default selected milestone: first incomplete milestone so returning students see what's next
  const defaultIndex = useMemo(() => {
    const inProgIdx = milestoneStates.findIndex((m) => m.status === 'in-progress');
    if (inProgIdx !== -1) return inProgIdx;
    const firstUpcoming = milestoneStates.findIndex((m) => m.status === 'upcoming');
    return firstUpcoming !== -1 ? firstUpcoming : 0;
  }, [milestoneStates]);

  const [selectedIndex, setSelectedIndex] = useState<number>(defaultIndex);

  const activeState = milestoneStates[selectedIndex] || milestoneStates[0];
  const activeMs = activeState.milestone;
  const isActiveFreshlyCompleted = freshlyCompletedIds.includes(activeMs.id);

  const completedMilestonesCount = useMemo(
    () => milestoneStates.filter((m) => m.status === 'completed').length,
    [milestoneStates]
  );

  // Smooth SVG trail progress ratio (0 to 1) for explored selection + earned completions
  const selectedTrailRatio = useMemo(() => {
    if (milestoneStates.length <= 1) return 1;
    return selectedIndex / (milestoneStates.length - 1);
  }, [selectedIndex, milestoneStates.length]);

  const completedTrailRatio = useMemo(() => {
    if (milestoneStates.length <= 1) return 0;
    let highestCompletedIdx = -1;
    milestoneStates.forEach((m, idx) => {
      if (m.status === 'completed') highestCompletedIdx = idx;
    });
    if (highestCompletedIdx <= 0) {
      return highestCompletedIdx === 0 ? 0.08 : 0;
    }
    return highestCompletedIdx / (milestoneStates.length - 1);
  }, [milestoneStates]);

  const handleSelectStation = (idx: number) => {
    setSlideDirection(idx >= selectedIndex ? 1 : -1);
    setSelectedIndex(idx);
  };

  const handlePrev = () => {
    setSlideDirection(-1);
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : milestoneStates.length - 1));
  };

  const handleNext = () => {
    setSlideDirection(1);
    setSelectedIndex((prev) => (prev < milestoneStates.length - 1 ? prev + 1 : 0));
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        aria-label="Linux Skilling Milestone Map"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: SMOOTH_EASE }}
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        {/* Top Map Header Strip */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700">
                <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Interactive Skill Roadmap
              </span>
              <span aria-hidden="true">·</span>
              <motion.span
                key={completedMilestonesCount}
                initial={{ scale: 0.9, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                className={`tabular-nums ${
                  completedMilestonesCount > 0 ? 'font-semibold text-emerald-700' : ''
                }`}
              >
                {completedMilestonesCount} of {SKILL_MILESTONES.length} milestones mastered
              </motion.span>
              <span aria-hidden="true">·</span>
              <span>Click any stage to preview what you will build</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Your Journey from First Command to Industry-Ready Linux Admin
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <LanguageBridgeToggle
              languageMode={languageMode}
              onChange={onChangeLanguageMode}
            />
            <div className="flex items-center gap-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={handlePrev}
                aria-label="Previous milestone"
                className="p-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </motion.button>
              <span className="px-2 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                {activeMs.stepNumber} / 06
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={handleNext}
                aria-label="Next milestone"
                className="p-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Interactive Winding Graphic Route Map */}
        <div className="px-4 sm:px-6 pt-6 pb-5 border-b border-slate-100 bg-gradient-to-b from-slate-50/50 to-white">
          <div className="relative">
            {/* Animated Connecting SVG Path (Desktop lg+) */}
            <div
              className="hidden lg:block absolute inset-x-10 top-[46px] h-10 pointer-events-none"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 1000 60"
                preserveAspectRatio="none"
                className="w-full h-full overflow-visible"
              >
                <defs>
                  <linearGradient id="milestoneRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0284C7" />
                    <stop offset="100%" stopColor="#0369A1" />
                  </linearGradient>
                  <linearGradient id="milestoneCompletedGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <filter id="emeraldPathGlow" x="-10%" y="-40%" width="120%" height="180%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Base dashed trail */}
                <path
                  d="M 0 30 C 100 4, 150 56, 200 30 C 280 4, 320 56, 400 30 C 480 4, 520 56, 600 30 C 680 4, 720 56, 800 30 C 880 4, 920 56, 1000 30"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />

                {/* Animated preview route path up to currently selected milestone */}
                <motion.path
                  d="M 0 30 C 100 4, 150 56, 200 30 C 280 4, 320 56, 400 30 C 480 4, 520 56, 600 30 C 680 4, 720 56, 800 30 C 880 4, 920 56, 1000 30"
                  fill="none"
                  stroke="url(#milestoneRouteGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: selectedTrailRatio }}
                  transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                />

                {/* Glowing emerald completed trail for mastered milestones */}
                {completedTrailRatio > 0 && (
                  <motion.path
                    d="M 0 30 C 100 4, 150 56, 200 30 C 280 4, 320 56, 400 30 C 480 4, 520 56, 600 30 C 680 4, 720 56, 800 30 C 880 4, 920 56, 1000 30"
                    fill="none"
                    stroke="url(#milestoneCompletedGrad)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    filter="url(#emeraldPathGlow)"
                    initial={{ pathLength: 0, opacity: 0.6 }}
                    animate={{ pathLength: completedTrailRatio, opacity: 1 }}
                    transition={{ duration: 0.85, ease: SMOOTH_EASE }}
                  />
                )}
              </svg>
            </div>

            {/* 6 Staggered Interactive Illustrated Station Cards */}
            <div
              role="tablist"
              aria-label="Select a skilling milestone"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 relative z-10"
            >
              {milestoneStates.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const isDone = item.status === 'completed';
                const isInProgress = item.status === 'in-progress';
                const isFreshlyDone = freshlyCompletedIds.includes(item.milestone.id);
                const ms = item.milestone;
                const hasImgError = Boolean(imgErrors[ms.id]);

                return (
                  <motion.button
                    key={ms.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectStation(idx)}
                    initial={{ opacity: 0, y: 14, scale: 0.97 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: isFreshlyDone && !prefersReducedMotion ? [1, 1.035, 1] : 1,
                      boxShadow: isDone
                        ? isSelected
                          ? '0 0 0 2px rgba(16, 185, 129, 0.35), 0 8px 24px -6px rgba(16, 185, 129, 0.38)'
                          : '0 0 0 1px rgba(16, 185, 129, 0.25), 0 6px 18px -6px rgba(16, 185, 129, 0.28)'
                        : isSelected
                          ? '0 8px 20px -8px rgba(2, 132, 199, 0.28)'
                          : '0 0 0 0 rgba(0, 0, 0, 0)',
                    }}
                    transition={{
                      opacity: { duration: 0.32, delay: idx * 0.055, ease: SMOOTH_EASE },
                      y: { duration: 0.36, delay: idx * 0.055, ease: SMOOTH_EASE },
                      scale: isFreshlyDone
                        ? { duration: 0.55, ease: SMOOTH_EASE }
                        : { duration: 0.32, delay: idx * 0.055, ease: SMOOTH_EASE },
                      boxShadow: { duration: 0.45, ease: SMOOTH_EASE },
                    }}
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    className={`group relative text-left rounded-xl p-2.5 border transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                      isDone
                        ? isSelected
                          ? 'bg-emerald-50/75 border-emerald-500'
                          : 'bg-emerald-50/35 border-emerald-300 hover:border-emerald-400'
                        : isSelected
                          ? 'bg-sky-50/70 border-sky-600'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    {/* Shared-layout animated focus frame gliding between selected milestones */}
                    {isSelected && (
                      <motion.span
                        layoutId="activeMilestoneRing"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className={`pointer-events-none absolute -inset-[1px] rounded-xl border-2 ${
                          isDone ? 'border-emerald-500' : 'border-sky-600'
                        }`}
                      />
                    )}

                    {/* Subtle ambient emerald radiance for completed milestones */}
                    {isDone && !prefersReducedMotion && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ opacity: 0.25 }}
                        animate={{ opacity: [0.22, 0.52, 0.22] }}
                        transition={{
                          duration: 2.8,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="pointer-events-none absolute -inset-0.5 rounded-xl bg-gradient-to-tr from-emerald-400/15 via-transparent to-emerald-300/20"
                      />
                    )}

                    {/* Illustrated Miniature Thumbnail */}
                    <div
                      className={`relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-slate-100 border mb-2.5 ${
                        isDone ? 'border-emerald-200' : 'border-slate-200/80'
                      }`}
                    >
                      {!hasImgError ? (
                        <img
                          src={ms.imageUrl}
                          alt={ms.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImgErrors((prev) => ({ ...prev, [ms.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-sky-50 text-sky-700">
                          <Layers className="w-6 h-6" aria-hidden="true" />
                        </div>
                      )}

                      {/* Corner step number */}
                      <motion.span
                        animate={{
                          scale: isDone && isFreshlyDone && !prefersReducedMotion ? [1, 1.15, 1] : 1,
                        }}
                        transition={{ duration: 0.45 }}
                        className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded font-mono text-[10px] font-bold tabular-nums ${
                          isDone
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-900/80 text-white'
                        }`}
                      >
                        {ms.stepNumber}
                      </motion.span>

                      {/* Animated completion check emblem + celebratory ring burst */}
                      <AnimatePresence>
                        {isDone && (
                          <motion.span
                            key={`done-${ms.id}`}
                            initial={{ scale: 0, rotate: -25, opacity: 0 }}
                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{
                              type: 'spring',
                              stiffness: 480,
                              damping: 22,
                            }}
                            className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm"
                            title="Milestone completed"
                          >
                            {isFreshlyDone && !prefersReducedMotion && (
                              <motion.span
                                aria-hidden="true"
                                initial={{ scale: 0.8, opacity: 0.85 }}
                                animate={{ scale: 2.1, opacity: 0 }}
                                transition={{ duration: 0.9, ease: SMOOTH_EASE }}
                                className="absolute inset-0 rounded-full border-2 border-emerald-400"
                              />
                            )}
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Station Text & Animated Progress Bar */}
                    <div className="relative space-y-1">
                      <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500">
                        <span className="font-mono truncate">{ms.weeksLabel}</span>
                        <span
                          className={`font-semibold shrink-0 tabular-nums ${
                            isDone
                              ? 'text-emerald-700'
                              : isInProgress
                                ? 'text-sky-700'
                                : 'text-slate-400'
                          }`}
                        >
                          {isDone ? 'Done' : isInProgress ? `${item.pct}%` : 'Next'}
                        </span>
                      </div>
                      <p
                        className={`text-xs font-bold leading-snug truncate ${
                          isDone
                            ? 'text-emerald-950'
                            : isSelected
                              ? 'text-sky-950'
                              : 'text-slate-900'
                        }`}
                      >
                        {ms.shortLabel}
                      </p>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: item.pct / 100 }}
                          transition={{
                            duration: 0.55,
                            delay: 0.12 + idx * 0.05,
                            ease: SMOOTH_EASE,
                          }}
                          style={{ transformOrigin: 'left center' }}
                          className={`h-full w-full rounded-full ${
                            isDone ? 'bg-emerald-600' : 'bg-sky-600'
                          }`}
                        />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Focal Milestone Spotlight Deck with Smooth Transitions */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeMs.id}
            initial={{ opacity: 0, x: slideDirection * 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: slideDirection * -16 }}
            transition={{ duration: 0.24, ease: SMOOTH_EASE }}
            className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"
          >
            {/* Left Zone: Full 4:3 Isometric Technical Graphic + Animated Progress Box */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-3">
              <motion.div
                initial={{ opacity: 0.85, scale: 0.985 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  boxShadow:
                    activeState.status === 'completed'
                      ? '0 0 0 2px rgba(16, 185, 129, 0.35), 0 12px 28px -10px rgba(16, 185, 129, 0.35)'
                      : '0 0 0 0 rgba(0,0,0,0)',
                }}
                transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                className={`relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100 border ${
                  activeState.status === 'completed'
                    ? 'border-emerald-400'
                    : 'border-slate-200'
                }`}
              >
                {!imgErrors[activeMs.id] ? (
                  <img
                    src={activeMs.imageUrl}
                    alt={activeMs.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgErrors((prev) => ({ ...prev, [activeMs.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 via-sky-50 to-slate-100 text-slate-600 p-6 text-center">
                    <Layers className="w-10 h-10 text-sky-700" aria-hidden="true" />
                    <p className="text-sm font-semibold text-slate-800">{activeMs.title}</p>
                  </div>
                )}
              </motion.div>

              <div
                className={`border rounded-lg px-4 py-3 space-y-2 transition-colors ${
                  activeState.status === 'completed'
                    ? 'bg-emerald-50/60 border-emerald-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-semibold ${
                      activeState.status === 'completed'
                        ? 'text-emerald-900'
                        : 'text-slate-700'
                    }`}
                  >
                    Milestone Progress
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {activeState.doneTasks}/{activeState.totalTasks} lab tasks ({activeState.pct}%)
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: activeState.pct / 100 }}
                    transition={{ duration: 0.55, ease: SMOOTH_EASE }}
                    style={{ transformOrigin: 'left center' }}
                    className={`h-full w-full rounded-full ${
                      activeState.status === 'completed' ? 'bg-emerald-600' : 'bg-sky-600'
                    }`}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-0.5">
                  <span>
                    Career path:{' '}
                    <strong className="font-medium text-slate-700">
                      {activeMs.careerRole}
                    </strong>
                  </span>
                  <span className="font-mono tabular-nums">
                    {activeMs.isCapstone
                      ? `${progress.practicedModelPaperIds.length}/${TOTAL_MODEL_PAPER_ITEMS} papers practiced`
                      : `${activeState.solvedIncidents}/${activeState.totalIncidents} break-fix`}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Zone: Curiosity Hook, Real-World Value, Skills Unlocked, and Launch Controls */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-sky-700">
                    Milestone {activeMs.stepNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeMs.weeksLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeMs.coLabel}</span>
                  {activeState.status === 'completed' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <motion.span
                        initial={{ scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        Completed
                      </motion.span>
                    </>
                  )}
                </div>

                {/* Positive Reinforcement Celebration Callout when newly completed */}
                <AnimatePresence>
                  {isActiveFreshlyCompleted && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                      className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 text-xs text-emerald-900"
                    >
                      <Trophy
                        className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="space-y-0.5">
                        <p className="font-semibold">
                          Milestone {activeMs.stepNumber} Mastered!
                        </p>
                        <p className="text-emerald-800">
                          Every lab task in {activeMs.weeksLabel} is verified. Keep your momentum going with the next stage or try its Break &amp; Fix challenge.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-slate-900 leading-snug">
                    {activeMs.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {activeMs.curiosityHook}
                  </p>
                  {showKannada && (
                    <p className="font-kannada text-sm text-slate-700 bg-sky-50/70 border border-sky-100 rounded-lg px-3.5 py-2.5 leading-relaxed">
                      {activeMs.curiosityHookKn}
                    </p>
                  )}
                </div>

                {/* Real-World Industry Context */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
                  <p className="text-xs font-semibold text-slate-800 mb-1">
                    Why this matters in real tech jobs
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {activeMs.realWorldContext}
                  </p>
                </div>

                {/* Concrete Skills You Will Master (staggered reveal) */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-800">
                    Skills you will unlock in this stage
                  </p>
                  <ul className="space-y-1.5">
                    {activeMs.skillsUnlocked.map((skill, sIdx) => (
                      <motion.li
                        key={skill}
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: 0.05 + sIdx * 0.045,
                          ease: SMOOTH_EASE,
                        }}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{skill}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* Key Commands Preview */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-1">
                  <span className="font-semibold text-slate-700">Commands you will master:</span>
                  <span className="font-mono text-slate-800">
                    {activeMs.keyCommands.join('  ·  ')}
                  </span>
                </div>
              </div>

              {/* Direct Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onOpenLab(activeMs.primaryWeekId)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  {activeMs.isCapstone ? (
                    <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Terminal className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  {activeMs.isCapstone
                    ? 'Launch CIE Practical Lab'
                    : `Start ${activeMs.weeksLabel.split('–')[0]} Lab`}
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onOpenVisuals(activeMs.primaryWeekId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Presentation className="w-4 h-4 shrink-0" aria-hidden="true" />
                  10m Visual Brief
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onOpenBreakFix(activeMs.primaryWeekId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Wrench className="w-4 h-4 shrink-0 text-amber-600" aria-hidden="true" />
                  Break &amp; Fix
                </motion.button>

                {activeMs.isCapstone && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={onOpenModelPapers}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 shrink-0 text-sky-700" aria-hidden="true" />
                    Model Papers
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.section>
    </MotionConfig>
  );
};
