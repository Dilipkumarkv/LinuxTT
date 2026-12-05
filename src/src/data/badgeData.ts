import { SYLLABUS_WEEKS } from './syllabusData';
import { BREAK_FIX_SCENARIOS } from './breakFixData';
import { StudentProgress } from '../types';

export type BadgeCategory = 'weekly' | 'breakfix' | 'mastery';

export type BadgeIconKey =
  | 'cpu'
  | 'folder'
  | 'lock'
  | 'users'
  | 'activity'
  | 'clock'
  | 'memory'
  | 'harddrive'
  | 'layers'
  | 'package'
  | 'network'
  | 'shield'
  | 'key'
  | 'wrench'
  | 'flame'
  | 'award'
  | 'filetext'
  | 'trophy';

export interface BadgeDefinition {
  id: string;
  title: string;
  category: BadgeCategory;
  categoryLabel: string;
  criteriaText: string;
  icon: BadgeIconKey;
  actionLabel: string;
  actionType: 'lab' | 'breakfix' | 'model-paper';
  targetWeekId: string;
  evaluate: (progress: StudentProgress) => {
    earned: boolean;
    current: number;
    target: number;
  };
}

const WEEKLY_BADGE_META: Record<
  string,
  { title: string; icon: BadgeIconKey }
> = {
  'week-1': { title: 'Kernel Pioneer', icon: 'cpu' },
  'week-2': { title: 'Filesystem Navigator', icon: 'folder' },
  'week-3': { title: 'Permission Architect', icon: 'lock' },
  'week-4': { title: 'Identity Steward', icon: 'users' },
  'week-5': { title: 'Process Commander', icon: 'activity' },
  'week-6': { title: 'Automation Clocksmith', icon: 'clock' },
  'week-7': { title: 'Memory Balancer', icon: 'memory' },
  'week-8': { title: 'Disk Mount Specialist', icon: 'harddrive' },
  'week-9': { title: 'LVM & RAID Engineer', icon: 'layers' },
  'week-10': { title: 'Package Curator', icon: 'package' },
  'week-11': { title: 'Network Path Finder', icon: 'network' },
  'week-12': { title: 'Firewall & SSH Defender', icon: 'shield' },
  'week-13': { title: 'Security Hardening Guard', icon: 'key' },
};

const TOTAL_BREAKFIX = Object.keys(BREAK_FIX_SCENARIOS).length;

const WEEKLY_BADGES: BadgeDefinition[] = SYLLABUS_WEEKS.filter(
  (w) => w.weekNumber > 0
).map((week) => {
  const meta = WEEKLY_BADGE_META[week.id] || {
    title: `${week.label} Specialist`,
    icon: 'award' as BadgeIconKey,
  };
  return {
    id: `badge-${week.id}`,
    title: meta.title,
    category: 'weekly',
    categoryLabel: `${week.label} Mastery`,
    criteriaText: `Complete all ${week.tasks.length} CLI lab tasks in ${week.label}: ${week.title}.`,
    icon: meta.icon,
    actionLabel: `Open ${week.label} Lab`,
    actionType: 'lab',
    targetWeekId: week.id,
    evaluate: (progress) => {
      const done = week.tasks.filter((t) =>
        progress.completedTaskIds.includes(t.id)
      ).length;
      const target = week.tasks.length;
      return {
        earned: target > 0 && done >= target,
        current: done,
        target,
      };
    },
  };
});

const BREAKFIX_BADGES: BadgeDefinition[] = [
  {
    id: 'badge-bf-1',
    title: 'First Responder',
    category: 'breakfix',
    categoryLabel: 'Break & Fix · Tier 1',
    criteriaText: 'Diagnose and repair your first broken Linux server scenario.',
    icon: 'wrench',
    actionLabel: 'Solve Break & Fix',
    actionType: 'breakfix',
    targetWeekId: 'week-1',
    evaluate: (progress) => {
      const count = progress.solvedTroubleshootIds.length;
      return { earned: count >= 1, current: Math.min(count, 1), target: 1 };
    },
  },
  {
    id: 'badge-bf-3',
    title: 'Incident Triage Tech',
    category: 'breakfix',
    categoryLabel: 'Break & Fix · Tier 2',
    criteriaText: 'Resolve 3 different Break & Fix troubleshooting tickets.',
    icon: 'wrench',
    actionLabel: 'Continue Break & Fix',
    actionType: 'breakfix',
    targetWeekId: 'week-3',
    evaluate: (progress) => {
      const count = progress.solvedTroubleshootIds.length;
      return { earned: count >= 3, current: Math.min(count, 3), target: 3 };
    },
  },
  {
    id: 'badge-bf-7',
    title: 'Server Rescue Specialist',
    category: 'breakfix',
    categoryLabel: 'Break & Fix · Tier 3',
    criteriaText: 'Repair half the lab fleet — 7 Break & Fix scenarios solved.',
    icon: 'flame',
    actionLabel: 'Solve More Incidents',
    actionType: 'breakfix',
    targetWeekId: 'week-7',
    evaluate: (progress) => {
      const count = progress.solvedTroubleshootIds.length;
      return { earned: count >= 7, current: Math.min(count, 7), target: 7 };
    },
  },
  {
    id: 'badge-bf-all',
    title: 'Zero-Downtime Master',
    category: 'breakfix',
    categoryLabel: 'Break & Fix · Full Fleet',
    criteriaText: `Repair all ${TOTAL_BREAKFIX} Break & Fix broken-server scenarios across the syllabus.`,
    icon: 'trophy',
    actionLabel: 'Finish All Incidents',
    actionType: 'breakfix',
    targetWeekId: 'capstone',
    evaluate: (progress) => {
      const count = progress.solvedTroubleshootIds.length;
      return {
        earned: TOTAL_BREAKFIX > 0 && count >= TOTAL_BREAKFIX,
        current: Math.min(count, TOTAL_BREAKFIX),
        target: TOTAL_BREAKFIX,
      };
    },
  },
];

const capstoneWeek = SYLLABUS_WEEKS.find((w) => w.id === 'capstone');
const capstoneTotal = capstoneWeek?.tasks.length ?? 6;
const allLabTasksCount = SYLLABUS_WEEKS.reduce(
  (sum, w) => sum + w.tasks.length,
  0
);

const MASTERY_BADGES: BadgeDefinition[] = [
  {
    id: 'badge-cie-capstone',
    title: 'CIE 50-Mark Finisher',
    category: 'mastery',
    categoryLabel: 'Practical Exam Capstone',
    criteriaText: `Complete all ${capstoneTotal} verified tasks in the CIE 50-Mark Practical Lab.`,
    icon: 'award',
    actionLabel: 'Open CIE Lab',
    actionType: 'lab',
    targetWeekId: 'capstone',
    evaluate: (progress) => {
      const done = (capstoneWeek?.tasks ?? []).filter((t) =>
        progress.completedTaskIds.includes(t.id)
      ).length;
      return {
        earned: capstoneTotal > 0 && done >= capstoneTotal,
        current: done,
        target: capstoneTotal,
      };
    },
  },
  {
    id: 'badge-model-paper-ready',
    title: 'Model Paper Scholar',
    category: 'mastery',
    categoryLabel: 'CIE / SEE Model Papers',
    criteriaText: 'Practice and check off at least 13 weekly Model Paper questions across the syllabus.',
    icon: 'filetext',
    actionLabel: 'Open Model Papers',
    actionType: 'model-paper',
    targetWeekId: 'week-1',
    evaluate: (progress) => {
      const count = progress.practicedModelPaperIds.length;
      return { earned: count >= 13, current: Math.min(count, 13), target: 13 };
    },
  },
  {
    id: 'badge-linux-legend',
    title: '25CS41I Linux Legend',
    category: 'mastery',
    categoryLabel: 'Full Syllabus Honors',
    criteriaText: `Complete all ${allLabTasksCount} hands-on CLI tasks across Weeks 1–13 and the CIE Capstone.`,
    icon: 'trophy',
    actionLabel: 'Continue Syllabus',
    actionType: 'lab',
    targetWeekId: 'week-1',
    evaluate: (progress) => {
      const done = progress.completedTaskIds.length;
      return {
        earned: allLabTasksCount > 0 && done >= allLabTasksCount,
        current: Math.min(done, allLabTasksCount),
        target: allLabTasksCount,
      };
    },
  },
];

export const ALL_BADGES: BadgeDefinition[] = [
  ...BREAKFIX_BADGES,
  ...MASTERY_BADGES,
  ...WEEKLY_BADGES,
];
