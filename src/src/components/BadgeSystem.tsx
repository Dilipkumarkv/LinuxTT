import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from 'motion/react';
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Flame,
  FolderTree,
  HardDrive,
  KeyRound,
  Layers,
  Lock,
  MemoryStick,
  Network,
  Package,
  ShieldCheck,
  Trophy,
  Users,
  Wrench,
} from 'lucide-react';
import {
  ALL_BADGES,
  BadgeCategory,
  BadgeDefinition,
  BadgeIconKey,
} from '../data/badgeData';
import { StudentProgress } from '../types';

interface BadgeSystemProps {
  progress: StudentProgress;
  onOpenLab: (weekId: string) => void;
  onOpenBreakFix?: (weekId: string) => void;
  onOpenModelPapers?: (weekId?: string) => void;
}

interface EvaluatedBadge {
  def: BadgeDefinition;
  earned: boolean;
  current: number;
  target: number;
  pct: number;
}

type CategoryFilter = 'all' | BadgeCategory;
type StatusFilter = 'all' | 'earned' | 'locked';

const SEEN_BADGES_STORAGE_KEY = 'linuxlab_25cs41i_seen_badges_v1';
const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function loadSeenBadges(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_BADGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function saveSeenBadges(ids: string[]) {
  try {
    localStorage.setItem(SEEN_BADGES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage access errors
  }
}

function renderBadgeIcon(icon: BadgeIconKey, className: string) {
  const props = { className, 'aria-hidden': true as const };
  switch (icon) {
    case 'cpu':
      return <Cpu {...props} />;
    case 'folder':
      return <FolderTree {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'memory':
      return <MemoryStick {...props} />;
    case 'harddrive':
      return <HardDrive {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'package':
      return <Package {...props} />;
    case 'network':
      return <Network {...props} />;
    case 'shield':
      return <ShieldCheck {...props} />;
    case 'key':
      return <KeyRound {...props} />;
    case 'wrench':
      return <Wrench {...props} />;
    case 'flame':
      return <Flame {...props} />;
    case 'filetext':
      return <FileText {...props} />;
    case 'trophy':
      return <Trophy {...props} />;
    case 'award':
    default:
      return <Award {...props} />;
  }
}

function getCategoryTheme(category: BadgeCategory) {
  switch (category) {
    case 'breakfix':
      return {
        gradientStart: '#F59E0B',
        gradientEnd: '#B45309',
        ringStroke: '#FCD34D',
        glowRgba: 'rgba(245, 158, 11, 0.30)',
        cardBg: 'bg-amber-50/45 border-amber-200',
        labelText: 'text-amber-800',
        progressFill: 'bg-amber-500',
      };
    case 'mastery':
      return {
        gradientStart: '#10B981',
        gradientEnd: '#047857',
        ringStroke: '#6EE7B7',
        glowRgba: 'rgba(16, 185, 129, 0.32)',
        cardBg: 'bg-emerald-50/45 border-emerald-200',
        labelText: 'text-emerald-800',
        progressFill: 'bg-emerald-600',
      };
    case 'weekly':
    default:
      return {
        gradientStart: '#0EA5E9',
        gradientEnd: '#0369A1',
        ringStroke: '#7DD3FC',
        glowRgba: 'rgba(14, 165, 233, 0.30)',
        cardBg: 'bg-sky-50/45 border-sky-200',
        labelText: 'text-sky-800',
        progressFill: 'bg-sky-600',
      };
  }
}

/**
 * Geometric hexagonal engineering medal crest SVG.
 */
const BadgeCrestEmblem: React.FC<{
  badgeId: string;
  category: BadgeCategory;
  icon: BadgeIconKey;
  earned: boolean;
  isCelebrating: boolean;
  prefersReducedMotion: boolean | null;
}> = ({ badgeId, category, icon, earned, isCelebrating, prefersReducedMotion }) => {
  const theme = getCategoryTheme(category);
  const gradId = `crest-grad-${badgeId}`;

  return (
    <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
      {/* Celebratory geometric ring burst when newly earned or replayed */}
      <AnimatePresence>
        {earned && isCelebrating && !prefersReducedMotion && (
          <>
            <motion.span
              key={`ring-a-${badgeId}`}
              aria-hidden="true"
              initial={{ scale: 0.75, opacity: 0.9 }}
              animate={{ scale: 1.55, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: SMOOTH_EASE }}
              className="absolute inset-1 rounded-full border-2"
              style={{ borderColor: theme.gradientStart }}
            />
            <motion.span
              key={`ring-b-${badgeId}`}
              aria-hidden="true"
              initial={{ scale: 0.7, opacity: 0.75 }}
              animate={{ scale: 1.85, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, delay: 0.12, ease: SMOOTH_EASE }}
              className="absolute inset-1 rounded-full border"
              style={{ borderColor: theme.ringStroke }}
            />
          </>
        )}
      </AnimatePresence>

      {/* Ambient glow halo behind unlocked crests */}
      {earned && !prefersReducedMotion && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.96, 1.04, 0.96] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-1.5 rounded-full blur-md"
          style={{ backgroundColor: theme.glowRgba }}
        />
      )}

      {/* Precision Hexagonal Shield Crest */}
      <motion.div
        animate={
          earned && isCelebrating && !prefersReducedMotion
            ? { scale: [0.82, 1.14, 1], rotate: [-10, 6, 0] }
            : { scale: 1, rotate: 0 }
        }
        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
        className="relative w-14 h-14 flex items-center justify-center"
      >
        <svg
          viewBox="0 0 64 64"
          className="w-14 h-14 drop-shadow-xs"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={theme.gradientStart} />
              <stop offset="100%" stopColor={theme.gradientEnd} />
            </linearGradient>
          </defs>
          {earned ? (
            <>
              <polygon
                points="32,4 56,17 56,47 32,60 8,47 8,17"
                fill={`url(#${gradId})`}
                stroke={theme.ringStroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <polygon
                points="32,10 51,20.5 51,43.5 32,54 13,43.5 13,20.5"
                fill="none"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              <polygon
                points="32,4 56,17 56,47 32,60 8,47 8,17"
                fill="#F8FAFC"
                stroke="#CBD5E1"
                strokeWidth="2"
                strokeDasharray="4 3"
                strokeLinejoin="round"
              />
              <polygon
                points="32,10 51,20.5 51,43.5 32,54 13,43.5 13,20.5"
                fill="#F1F5F9"
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          {renderBadgeIcon(
            icon,
            earned ? 'w-5 h-5 text-white' : 'w-5 h-5 text-slate-400'
          )}
        </div>
      </motion.div>
    </div>
  );
};

export const BadgeSystem: React.FC<BadgeSystemProps> = ({
  progress,
  onOpenLab,
  onOpenBreakFix,
  onOpenModelPapers,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [newlyEarnedIds, setNewlyEarnedIds] = useState<string[]>([]);
  const [replayingId, setReplayingId] = useState<string | null>(null);
  const seenBadgesRef = useRef<string[]>(loadSeenBadges());

  const evaluatedBadges = useMemo<EvaluatedBadge[]>(() => {
    return ALL_BADGES.map((def) => {
      const res = def.evaluate(progress);
      const pct = res.target > 0 ? Math.round((res.current / res.target) * 100) : 0;
      return {
        def,
        earned: res.earned,
        current: res.current,
        target: res.target,
        pct: Math.min(100, pct),
      };
    });
  }, [progress]);

  // Detect newly earned badges so we celebrate them with spring animations & banner
  useEffect(() => {
    const earnedNow = evaluatedBadges
      .filter((b) => b.earned)
      .map((b) => b.def.id);

    const fresh = earnedNow.filter((id) => !seenBadgesRef.current.includes(id));

    if (fresh.length > 0) {
      setNewlyEarnedIds(fresh);
      const updated = Array.from(new Set([...seenBadgesRef.current, ...fresh]));
      seenBadgesRef.current = updated;
      saveSeenBadges(updated);
    }

    // Clear seen cache if student resets progress
    if (earnedNow.length === 0 && seenBadgesRef.current.length > 0) {
      seenBadgesRef.current = [];
      saveSeenBadges([]);
      setNewlyEarnedIds([]);
    }
  }, [evaluatedBadges]);

  const earnedTotal = useMemo(
    () => evaluatedBadges.filter((b) => b.earned).length,
    [evaluatedBadges]
  );

  const countsByCategory = useMemo(() => {
    const init = {
      weekly: { earned: 0, total: 0 },
      breakfix: { earned: 0, total: 0 },
      mastery: { earned: 0, total: 0 },
    };
    for (const b of evaluatedBadges) {
      init[b.def.category].total += 1;
      if (b.earned) init[b.def.category].earned += 1;
    }
    return init;
  }, [evaluatedBadges]);

  const filteredBadges = useMemo(() => {
    return evaluatedBadges
      .filter((b) => categoryFilter === 'all' || b.def.category === categoryFilter)
      .filter((b) => {
        if (statusFilter === 'earned') return b.earned;
        if (statusFilter === 'locked') return !b.earned;
        return true;
      })
      .sort((a, b) => {
        // Earned badges rise to the top, followed by closest-to-unlocking badges
        if (a.earned !== b.earned) return a.earned ? -1 : 1;
        if (!a.earned && !b.earned && a.pct !== b.pct) return b.pct - a.pct;
        return 0;
      });
  }, [evaluatedBadges, categoryFilter, statusFilter]);

  const newlyEarnedDetails = useMemo(
    () => evaluatedBadges.filter((b) => newlyEarnedIds.includes(b.def.id)),
    [evaluatedBadges, newlyEarnedIds]
  );

  const handleTriggerAction = (badge: BadgeDefinition) => {
    if (badge.actionType === 'breakfix' && onOpenBreakFix) {
      onOpenBreakFix(badge.targetWeekId);
      return;
    }
    if (badge.actionType === 'model-paper' && onOpenModelPapers) {
      onOpenModelPapers(badge.targetWeekId);
      return;
    }
    onOpenLab(badge.targetWeekId);
  };

  const handleCelebrateReplay = (badgeId: string) => {
    setReplayingId(null);
    window.requestAnimationFrame(() => {
      setReplayingId(badgeId);
    });
    window.setTimeout(() => {
      setReplayingId((prev) => (prev === badgeId ? null : prev));
    }, 1150);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section aria-label="Digital Achievement Badges" className="space-y-5">
        {/* Section Header + Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-sky-700">Digital Achievements</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-700">
                {earnedTotal} / {ALL_BADGES.length} badges earned
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Skill Badges &amp; Troubleshooting Honors
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Complete any week’s full CLI lab or solve Break &amp; Fix server incidents to mint your offline achievement crests.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category Segmented Tabs */}
            <div
              role="tablist"
              aria-label="Filter badges by category"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {(
                [
                  { id: 'all', label: `All (${earnedTotal}/${ALL_BADGES.length})` },
                  {
                    id: 'weekly',
                    label: `Weekly (${countsByCategory.weekly.earned}/${countsByCategory.weekly.total})`,
                  },
                  {
                    id: 'breakfix',
                    label: `Break & Fix (${countsByCategory.breakfix.earned}/${countsByCategory.breakfix.total})`,
                  },
                  {
                    id: 'mastery',
                    label: `Exam & Papers (${countsByCategory.mastery.earned}/${countsByCategory.mastery.total})`,
                  },
                ] as { id: CategoryFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={categoryFilter === tab.id}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                    categoryFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Earned / Locked Filter */}
            <div
              role="tablist"
              aria-label="Filter badges by earned status"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'earned', label: 'Earned' },
                  { id: 'locked', label: 'In Progress' },
                ] as { id: StatusFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === tab.id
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

        {/* Newly Unlocked Celebration Banner */}
        <AnimatePresence>
          {newlyEarnedDetails.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: SMOOTH_EASE }}
              className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <motion.div
                  initial={{ scale: 0.7, rotate: -15 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 440, damping: 20 }}
                  className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0"
                >
                  <Trophy className="w-5 h-5" aria-hidden="true" />
                </motion.div>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-emerald-950">
                    {newlyEarnedDetails.length === 1
                      ? `New Badge Unlocked: ${newlyEarnedDetails[0].def.title}`
                      : `${newlyEarnedDetails.length} New Badges Unlocked!`}
                  </p>
                  <p className="text-xs text-emerald-800">
                    {newlyEarnedDetails.map((b) => b.def.title).join(' · ')} — saved permanently to your offline device profile.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setNewlyEarnedIds([])}
                className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-white border border-emerald-200 rounded-lg hover:bg-emerald-100/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Badges Grid */}
        {filteredBadges.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-900">
              {statusFilter === 'earned'
                ? 'No badges earned in this category yet'
                : 'You have earned every badge in this category!'}
            </p>
            <p className="text-xs text-slate-600">
              {statusFilter === 'earned'
                ? 'Complete a week’s CLI tasks or solve your first Break & Fix scenario to unlock your first crest.'
                : 'Switch to All or Earned to review your unlocked achievements.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setStatusFilter('all');
              }}
              className="mt-2 px-3.5 py-2 text-xs font-semibold text-sky-700 bg-sky-50 rounded-lg hover:bg-sky-100 cursor-pointer"
            >
              Show All Badges
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredBadges.map((item, idx) => {
              const { def, earned, current, target, pct } = item;
              const theme = getCategoryTheme(def.category);
              const isFresh = newlyEarnedIds.includes(def.id);
              const isCelebrating = isFresh || replayingId === def.id;

              return (
                <motion.article
                  key={def.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    boxShadow: earned
                      ? isCelebrating
                        ? `0 0 0 2px ${theme.gradientStart}55, 0 12px 24px -10px ${theme.glowRgba}`
                        : `0 6px 18px -10px ${theme.glowRgba}`
                      : '0 0 0 0 rgba(0,0,0,0)',
                  }}
                  transition={{
                    opacity: { duration: 0.28, delay: Math.min(idx * 0.03, 0.25), ease: SMOOTH_EASE },
                    y: { duration: 0.3, delay: Math.min(idx * 0.03, 0.25), ease: SMOOTH_EASE },
                    layout: { duration: 0.24, ease: SMOOTH_EASE },
                  }}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                    earned
                      ? theme.cardBg
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <BadgeCrestEmblem
                      badgeId={def.id}
                      category={def.category}
                      icon={def.icon}
                      earned={earned}
                      isCelebrating={isCelebrating}
                      prefersReducedMotion={prefersReducedMotion}
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span
                          className={`font-semibold truncate ${
                            earned ? theme.labelText : 'text-slate-500'
                          }`}
                        >
                          {def.categoryLabel}
                        </span>
                        {earned ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            Earned
                          </span>
                        ) : (
                          <span className="font-mono text-slate-500 tabular-nums shrink-0">
                            {current}/{target}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`text-sm font-bold leading-snug ${
                          earned ? 'text-slate-950' : 'text-slate-800'
                        }`}
                      >
                        {def.title}
                      </h3>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {def.criteriaText}
                      </p>
                    </div>
                  </div>

                  {/* Footer: Animated Progress Bar + Action / Celebrate Control */}
                  <div className="pt-2.5 border-t border-slate-200/70 space-y-2">
                    <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: pct / 100 }}
                        transition={{
                          duration: 0.5,
                          delay: Math.min(0.08 + idx * 0.025, 0.3),
                          ease: SMOOTH_EASE,
                        }}
                        style={{ transformOrigin: 'left center' }}
                        className={`h-full w-full rounded-full ${
                          earned ? theme.progressFill : 'bg-sky-600'
                        }`}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      {earned ? (
                        <>
                          <span className="text-slate-600 font-medium">
                            {isFresh ? 'Just unlocked!' : 'Verified offline'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCelebrateReplay(def.id)}
                            className={`inline-flex items-center gap-1 font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${theme.labelText}`}
                          >
                            Celebrate Crest
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-slate-500 tabular-nums">
                            {pct}% complete
                          </span>
                          <button
                            type="button"
                            onClick={() => handleTriggerAction(def)}
                            className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {def.actionLabel}
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </MotionConfig>
  );
};
