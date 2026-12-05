export type CourseOutcomeId = 'CO-01' | 'CO-02' | 'CO-03' | 'CO-04' | 'CO-05';

export type NavTab = 'syllabus' | 'visuals' | 'lab' | 'cheatsheet' | 'quiz' | 'progress';

export type LanguageMode = 'en' | 'en-kn';

export type LabMode = 'guided' | 'breakfix';

export interface CourseOutcome {
  id: CourseOutcomeId;
  shortTitle: string;
  description: string;
}

export interface CommandRef {
  command: string;
  meaning: string;
  example: string;
}

export interface ConceptNote {
  title: string;
  explanation: string;
  tip?: string;
}

export interface ShellFileNode {
  type: 'file' | 'dir';
  name: string;
  permissions: string; // e.g., 'rwxr-xr-x'
  octal: string; // e.g., '755'
  owner: string;
  group: string;
  size: number;
  content?: string;
  acls?: string[];
  children?: Record<string, ShellFileNode>;
}

export interface SimulatedProcess {
  pid: number;
  user: string;
  cpu: number;
  mem: number;
  nice: number;
  stat: string;
  command: string;
}

export interface CommandResult {
  output: string;
  isError?: boolean;
  clear?: boolean;
  state: ShellState;
}

export interface ShellState {
  cwd: string;
  user: string;
  /** Effective user after sudo elevation ('student' until sudo is used). */
  effectiveUser: string;
  /** Timestamp (ms) when sudo privileges expire; 0 = not elevated. */
  sudoTimeout: number;
  hostname: string;
  shellName: string;
  fs: ShellFileNode;
  users: Record<string, { groups: string[]; passwordSet: boolean; maxDays: number }>;
  groups: string[];
  processes: SimulatedProcess[];
  loadedModules: string[];
  cronJobs: string[];
  atJobs: string[];
  ufwEnabled: boolean;
  ufwRules: string[];
  mountedDrives: { device: string; mountPoint: string; fsType: string }[];
  lvmPVs: string[];
  lvmVGs: string[];
  installedPackages: string[];
  services: Record<string, 'active' | 'inactive'>;
  fail2banEnabled: boolean;
  sshKeyGenerated: boolean;
  swapEnabled: boolean;
  namedPipes: string[];
  commandLog: string[];
}

export interface LabTask {
  id: string;
  title: string;
  instruction: string;
  hint: string;
  exampleCommand: string;
  successNote: string;
  check: (command: string, state: ShellState) => boolean;
}

export interface WeekModule {
  id: string; // 'week-1' .. 'week-13' or 'capstone'
  weekNumber: number; // 1..13, 0 for CIE Capstone
  label: string; // 'Week 1' or 'CIE Practical'
  title: string;
  summary: string;
  cos: CourseOutcomeId[];
  scenarioTitle: string;
  scenarioDescription: string;
  concepts: ConceptNote[];
  commands: CommandRef[];
  quickChips: string[];
  tasks: LabTask[];
}

export interface QuizQuestion {
  id: string;
  weekId: string;
  weekLabel: string;
  co: CourseOutcomeId;
  type: 'mcq' | 'command';
  prompt: string;
  options?: string[];
  correctIndex?: number;
  acceptedPatterns?: string[]; // regex strings for command questions
  sampleAnswer?: string;
  explanation: string;
}

export interface QuizAttemptRecord {
  bestScore: number;
  total: number;
  attempts: number;
  lastTaken: string;
}

export interface StudentProgress {
  completedTaskIds: string[];
  solvedTroubleshootIds: string[];
  practicedModelPaperIds: string[];
  quizRecords: Record<string, QuizAttemptRecord>;
  totalCommandsRun: number;
  lastActiveWeekId: string;
}
