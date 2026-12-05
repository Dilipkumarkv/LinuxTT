import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Info,
  Keyboard,
  LifeBuoy,
  Lightbulb,
  Palette,
  Play,
  Presentation,
  RotateCcw,
  Square,
  Terminal as TerminalIcon,
  Undo2,
  Wrench,
} from 'lucide-react';
import { SYLLABUS_WEEKS } from '../data/syllabusData';
import {
  DEFAULT_TERMINAL_THEME_ID,
  getTerminalTheme,
  TERMINAL_THEMES,
  TerminalThemeId,
} from '../data/terminalThemes';
import {
  BREAK_FIX_SCENARIOS,
  WEEK_COMMAND_BUILDERS,
} from '../data/breakFixData';
import { WEEK_KANNADA_BRIDGE } from '../data/kannadaBridgeData';
import {
  AUTOCOMPLETE_COMMANDS,
  createInitialShellState,
  executeCommand,
} from '../engine/linuxShell';
import { analyzeTerminalError, ErrorCoachAdvice } from '../utils/errorCoach';
import {
  highlightCommand,
  highlightOutput,
  renderHighlightedPrompt,
} from '../utils/terminalHighlighter';
import { LanguageBridgeToggle } from './LanguageBridgeToggle';
import { LabMode, LanguageMode, ShellState, StudentProgress } from '../types';

interface TerminalEntry {
  id: number;
  kind: 'command' | 'output' | 'error' | 'system' | 'success' | 'coach';
  prompt?: string;
  text: string;
  coach?: ErrorCoachAdvice;
}

interface TerminalLabViewProps {
  activeWeekId: string;
  initialLabMode?: LabMode;
  languageMode: LanguageMode;
  onChangeLanguageMode: (mode: LanguageMode) => void;
  progress: StudentProgress;
  prefillCommand?: string;
  onPrefillConsumed?: () => void;
  onSelectWeek: (weekId: string) => void;
  onCompleteTask: (taskId: string) => void;
  onSolveTroubleshoot: (scenarioId: string) => void;
  onCommandRun: () => void;
  onOpenQuiz: (weekId: string) => void;
  onOpenVisuals?: (weekId: string) => void;
}

type SideTab = 'tasks' | 'tutorial' | 'commands';

const HISTORY_STORAGE_KEY = 'linuxlab_25cs41i_cmd_history_v1';
const THEME_STORAGE_KEY = 'linuxlab_25cs41i_terminal_theme_v1';
const MAX_HISTORY_ITEMS = 100;

function loadCommandHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string').slice(0, MAX_HISTORY_ITEMS)
      : [];
  } catch {
    return [];
  }
}

function loadTerminalThemeId(): TerminalThemeId {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw && TERMINAL_THEMES.some((t) => t.id === raw)) {
      return raw as TerminalThemeId;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_TERMINAL_THEME_ID;
}

export const TerminalLabView: React.FC<TerminalLabViewProps> = ({
  activeWeekId,
  initialLabMode = 'guided',
  languageMode,
  onChangeLanguageMode,
  progress,
  prefillCommand,
  onPrefillConsumed,
  onSelectWeek,
  onCompleteTask,
  onSolveTroubleshoot,
  onCommandRun,
  onOpenQuiz,
  onOpenVisuals,
}) => {
  const week = useMemo(
    () => SYLLABUS_WEEKS.find((w) => w.id === activeWeekId) || SYLLABUS_WEEKS[0],
    [activeWeekId]
  );

  const weekIndex = SYLLABUS_WEEKS.findIndex((w) => w.id === week.id);
  const prevWeek = weekIndex > 0 ? SYLLABUS_WEEKS[weekIndex - 1] : null;
  const nextWeek = weekIndex < SYLLABUS_WEEKS.length - 1 ? SYLLABUS_WEEKS[weekIndex + 1] : null;

  const brokenScenario = BREAK_FIX_SCENARIOS[week.id] || BREAK_FIX_SCENARIOS['week-1'];
  const knBridge = WEEK_KANNADA_BRIDGE[week.id] || WEEK_KANNADA_BRIDGE['week-1'];
  const builderGroups = WEEK_COMMAND_BUILDERS[week.id] || WEEK_COMMAND_BUILDERS['week-1'];
  const showKannada = languageMode === 'en-kn';

  const [labMode, setLabMode] = useState<LabMode>(initialLabMode);
  const [sideTab, setSideTab] = useState<SideTab>('tasks');
  const [shellState, setShellState] = useState<ShellState>(() =>
    initialLabMode === 'breakfix'
      ? brokenScenario.brokenStateSetup(createInitialShellState())
      : createInitialShellState()
  );
  const [inputValue, setInputValue] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [cmdHistory, setCmdHistory] = useState<string[]>(() => loadCommandHistory());
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [showFixSolution, setShowFixSolution] = useState(false);
  const [showBuilder, setShowBuilder] = useState(false);
  const [sessionBreakFixSolved, setSessionBreakFixSolved] = useState(false);
  const [runningCommand, setRunningCommand] = useState<string | null>(null);
  const [themeId, setThemeId] = useState<TerminalThemeId>(() => loadTerminalThemeId());
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 1,
      kind: 'system',
      text: `LinuxLab Shell ready — ${week.label}: ${week.title}\nType a Linux command below (or type "help"). Complete the guided tasks on the right.`,
    },
  ]);

  const activeTheme = useMemo(() => getTerminalTheme(themeId), [themeId]);
  const ts = activeTheme.shell;

  const entryIdRef = useRef(2);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const terminalContainerRef = useRef<HTMLElement | null>(null);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const activeTimersRef = useRef<number[]>([]);
  const interruptNoteRef = useRef<string | null>(null);
  const draftInputRef = useRef<string>('');

  useEffect(() => {
    setLabMode(initialLabMode);
  }, [initialLabMode]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(cmdHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [cmdHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      // Ignore storage quota errors
    }
  }, [themeId]);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        themeMenuRef.current &&
        !themeMenuRef.current.contains(event.target as Node)
      ) {
        setThemeMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [themeMenuOpen]);

  const clearActiveTimers = useCallback(() => {
    for (const timerId of activeTimersRef.current) {
      window.clearTimeout(timerId);
    }
    activeTimersRef.current = [];
    interruptNoteRef.current = null;
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      clearActiveTimers();
    };
  }, [clearActiveTimers]);

  // Reset shell state cleanly when switching weeks or toggling Guided vs Break & Fix
  useEffect(() => {
    clearActiveTimers();
    setRunningCommand(null);
    const nextScenario = BREAK_FIX_SCENARIOS[week.id] || BREAK_FIX_SCENARIOS['week-1'];
    const freshState =
      labMode === 'breakfix'
        ? nextScenario.brokenStateSetup(createInitialShellState())
        : createInitialShellState();
    setShellState(freshState);
    setOpenHints({});
    setShowFixSolution(false);
    setSessionBreakFixSolved(false);
    if (labMode === 'breakfix') {
      setSideTab('tasks');
      setEntries([
        {
          id: entryIdRef.current++,
          kind: 'system',
          text: `Break & Fix Incident Loaded — ${nextScenario.title}\nSymptom: ${nextScenario.symptomEn}\nInspect the system and repair the fault right here in the terminal.`,
        },
      ]);
    } else {
      setEntries([
        {
          id: entryIdRef.current++,
          kind: 'system',
          text: `Switched to ${week.label}: ${week.title}\nScenario: ${week.scenarioTitle} — Type a command or open Tap-to-Build below.`,
        },
      ]);
    }
    setInputValue(prefillCommand || '');
    setHistoryIndex(-1);
  }, [week.id, week.label, week.title, week.scenarioTitle, labMode, clearActiveTimers]);

  useEffect(() => {
    if (prefillCommand) {
      setInputValue(prefillCommand);
      inputRef.current?.focus();
      onPrefillConsumed?.();
    }
  }, [prefillCommand, onPrefillConsumed]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const displayPath = shellState.cwd === '/home/student'
    ? '~'
    : shellState.cwd.startsWith('/home/student/')
      ? `~/${shellState.cwd.slice('/home/student/'.length)}`
      : shellState.cwd;

  const promptStr = `${shellState.user}@${shellState.hostname}:${displayPath}$`;

  const handleClearTerminal = useCallback(() => {
    setEntries([]);
    inputRef.current?.focus();
  }, []);

  const handleInterrupt = useCallback(() => {
    if (runningCommand) {
      const note = interruptNoteRef.current;
      clearActiveTimers();
      setRunningCommand(null);
      setEntries((prev) => [
        ...prev,
        { id: entryIdRef.current++, kind: 'output', text: '^C' },
        {
          id: entryIdRef.current++,
          kind: 'system',
          text: note
            ? `${note}\nProcess "${runningCommand}" interrupted (SIGINT).`
            : `Process "${runningCommand}" interrupted (SIGINT).`,
        },
      ]);
      window.setTimeout(() => inputRef.current?.focus(), 0);
      return;
    }

    // Standard Bash behavior when idle: echo current line with ^C and reset input
    setEntries((prev) => [
      ...prev,
      {
        id: entryIdRef.current++,
        kind: 'command',
        prompt: promptStr,
        text: `${inputValue}^C`,
      },
    ]);
    setInputValue('');
    setHistoryIndex(-1);
    draftInputRef.current = '';
    inputRef.current?.focus();
  }, [runningCommand, clearActiveTimers, promptStr, inputValue]);

  const runCommand = (rawCmd: string) => {
    let trimmed = rawCmd.trim();
    if (!trimmed || runningCommand) return;

    // Support Bash "!!" to repeat the most recent command
    if (trimmed === '!!') {
      if (cmdHistory.length === 0) {
        setEntries((prev) => [
          ...prev,
          { id: entryIdRef.current++, kind: 'command', prompt: promptStr, text: '!!' },
          { id: entryIdRef.current++, kind: 'error', text: 'bash: !!: event not found (command history is empty)' },
        ]);
        setInputValue('');
        return;
      }
      trimmed = cmdHistory[0];
    }

    // Built-in history command (history / history -c)
    if (/^history(\s+-c)?$/.test(trimmed)) {
      setHistoryIndex(-1);
      draftInputRef.current = '';
      setInputValue('');
      if (trimmed.includes('-c')) {
        setCmdHistory([]);
        setEntries((prev) => [
          ...prev,
          { id: entryIdRef.current++, kind: 'command', prompt: promptStr, text: trimmed },
          { id: entryIdRef.current++, kind: 'system', text: 'Command history cleared.' },
        ]);
      } else {
        const chronological = [...cmdHistory].reverse();
        const historyOutput = chronological.length
          ? chronological.map((cmd, idx) => `${String(idx + 1).padStart(4)}  ${cmd}`).join('\n')
          : '(no commands in history yet — type any command and press Up/Down arrows to recall it)';
        setEntries((prev) => [
          ...prev,
          { id: entryIdRef.current++, kind: 'command', prompt: promptStr, text: trimmed },
          { id: entryIdRef.current++, kind: 'output', text: historyOutput },
        ]);
      }
      return;
    }

    onCommandRun();
    setCmdHistory((prev) => {
      if (prev[0] === trimmed) return prev;
      return [trimmed, ...prev].slice(0, MAX_HISTORY_ITEMS);
    });
    setHistoryIndex(-1);
    draftInputRef.current = '';
    setInputValue('');

    // Interruptible streaming command: sleep <seconds>
    const sleepMatch = trimmed.match(/^(?:sudo\s+)?sleep\s+(\d+(?:\.\d+)?)$/);
    if (sleepMatch) {
      const seconds = Math.min(Math.max(Number(sleepMatch[1]) || 3, 1), 15);
      setRunningCommand(trimmed);
      interruptNoteRef.current = null;
      setEntries((prev) => [
        ...prev,
        { id: entryIdRef.current++, kind: 'command', prompt: promptStr, text: trimmed },
        {
          id: entryIdRef.current++,
          kind: 'system',
          text: `Sleeping for ${seconds}s... Press Ctrl+C to interrupt.`,
        },
      ]);
      const id = window.setTimeout(() => {
        activeTimersRef.current = [];
        setRunningCommand(null);
        setEntries((prev) => [
          ...prev,
          { id: entryIdRef.current++, kind: 'output', text: `Finished sleeping (${seconds}s).` },
        ]);
        inputRef.current?.focus();
      }, seconds * 1000);
      activeTimersRef.current = [id];
      return;
    }

    // Interruptible streaming command: tail -f <file>
    const tailFollowMatch = trimmed.match(/^(?:sudo\s+)?tail\s+-f\s+(\S+)$/);
    if (tailFollowMatch) {
      const file = tailFollowMatch[1];
      const baseRes = executeCommand(`tail ${file}`, shellState);
      setShellState(baseRes.state);
      if (baseRes.isError) {
        const tailCoach = analyzeTerminalError(trimmed, baseRes.output, baseRes.state);
        setEntries((prev) => {
          const next: TerminalEntry[] = [
            ...prev,
            { id: entryIdRef.current++, kind: 'command', prompt: promptStr, text: trimmed },
            { id: entryIdRef.current++, kind: 'error', text: baseRes.output },
          ];
          if (tailCoach) {
            next.push({
              id: entryIdRef.current++,
              kind: 'coach',
              text: tailCoach.whyEn,
              coach: tailCoach,
            });
          }
          return next;
        });
        return;
      }

      setRunningCommand(trimmed);
      interruptNoteRef.current = `Stopped following ${file}.`;
      setEntries((prev) => [
        ...prev,
        { id: entryIdRef.current++, kind: 'command', prompt: promptStr, text: trimmed },
        { id: entryIdRef.current++, kind: 'output', text: baseRes.output },
        {
          id: entryIdRef.current++,
          kind: 'system',
          text: `Following ${file} live... Press Ctrl+C to stop.`,
        },
      ]);

      const streamLines = [
        'Nov 28 05:22:04 linuxlab systemd[1]: Health check passed (OK).',
        'Nov 28 05:22:06 linuxlab sshd[2011]: Failed password for invalid user root from 192.168.1.99',
        'Nov 28 05:22:08 linuxlab CRON[2018]: (root) CMD (/home/student/disk_monitor.sh)',
      ];
      const timers: number[] = [];
      streamLines.forEach((line, idx) => {
        timers.push(
          window.setTimeout(() => {
            setEntries((prev) => [
              ...prev,
              { id: entryIdRef.current++, kind: 'output', text: line },
            ]);
          }, (idx + 1) * 1400)
        );
      });
      activeTimersRef.current = timers;
      return;
    }

    const result = executeCommand(trimmed, shellState);
    setShellState(result.state);

    if (result.clear) {
      setEntries([]);
      return;
    }

    const newlyCompleted: string[] = [];
    let resolvedIncidentNow = false;

    if (labMode === 'guided') {
      for (const task of week.tasks) {
        if (!progress.completedTaskIds.includes(task.id) && task.check(trimmed, result.state)) {
          onCompleteTask(task.id);
          newlyCompleted.push(task.title);
        }
      }
    } else if (!sessionBreakFixSolved && brokenScenario.verifyFix(trimmed, result.state)) {
      resolvedIncidentNow = true;
      setSessionBreakFixSolved(true);
      onSolveTroubleshoot(brokenScenario.id);
    }

    // Stream ping & traceroute line-by-line so students can practice Ctrl+C interruption
    const isPing = /^(?:sudo\s+)?ping\s+/.test(trimmed) && !trimmed.includes('&&') && !trimmed.includes('|');
    const isTraceroute = /^(?:sudo\s+)?traceroute\s+/.test(trimmed) && !trimmed.includes('&&') && !trimmed.includes('|');

    if ((isPing || isTraceroute) && !result.isError) {
      const host = trimmed.split(/\s+/).filter((t) => !t.startsWith('-') && t !== 'sudo' && t !== 'ping' && t !== 'traceroute')[0] || '8.8.8.8';
      const streamSteps = isPing
        ? [
            `PING ${host} (${host}) 56(84) bytes of data.`,
            `64 bytes from ${host}: icmp_seq=1 ttl=57 time=14.2 ms`,
            `64 bytes from ${host}: icmp_seq=2 ttl=57 time=13.9 ms`,
            `64 bytes from ${host}: icmp_seq=3 ttl=57 time=14.5 ms`,
            `64 bytes from ${host}: icmp_seq=4 ttl=57 time=13.8 ms`,
            `--- ${host} ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss`,
          ]
        : result.output.split('\n');

      setRunningCommand(trimmed);
      interruptNoteRef.current = isPing
        ? `--- ${host} ping statistics ---\nInterrupted by user before completion.`
        : null;

      setEntries((prev) => [
        ...prev,
        { id: entryIdRef.current++, kind: 'command', prompt: promptStr, text: trimmed },
        { id: entryIdRef.current++, kind: 'output', text: streamSteps[0] },
      ]);

      const timers: number[] = [];
      streamSteps.slice(1).forEach((stepLine, idx) => {
        const isLast = idx === streamSteps.length - 2;
        timers.push(
          window.setTimeout(() => {
            setEntries((prev) => {
              const next: TerminalEntry[] = [
                ...prev,
                { id: entryIdRef.current++, kind: 'output', text: stepLine },
              ];
              if (isLast) {
                for (const title of newlyCompleted) {
                  next.push({
                    id: entryIdRef.current++,
                    kind: 'success',
                    text: `Task completed: ${title}`,
                  });
                }
              }
              return next;
            });
            if (isLast) {
              activeTimersRef.current = [];
              interruptNoteRef.current = null;
              setRunningCommand(null);
              inputRef.current?.focus();
            }
          }, (idx + 1) * 550)
        );
      });
      activeTimersRef.current = timers;
      return;
    }

    const coachAdvice = result.isError
      ? analyzeTerminalError(trimmed, result.output, result.state)
      : null;

    setEntries((prev) => {
      const next: TerminalEntry[] = [
        ...prev,
        { id: entryIdRef.current++, kind: 'command', prompt: promptStr, text: trimmed },
      ];
      if (result.output) {
        next.push({
          id: entryIdRef.current++,
          kind: result.isError ? 'error' : 'output',
          text: result.output,
        });
      }
      if (coachAdvice) {
        next.push({
          id: entryIdRef.current++,
          kind: 'coach',
          text: coachAdvice.whyEn,
          coach: coachAdvice,
        });
      }
      for (const title of newlyCompleted) {
        next.push({
          id: entryIdRef.current++,
          kind: 'success',
          text: `Task completed: ${title}`,
        });
      }
      if (resolvedIncidentNow) {
        next.push({
          id: entryIdRef.current++,
          kind: 'success',
          text: `Incident Resolved: ${brokenScenario.title} — ${brokenScenario.resolutionEn}`,
        });
      }
      return next;
    });
  };

  // Global terminal-scoped Ctrl+C / Ctrl+L handler while a command is running or terminal pane is focused
  useEffect(() => {
    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();

      const activeEl = document.activeElement;
      const isInsideTerminal = Boolean(
        terminalContainerRef.current &&
          activeEl &&
          terminalContainerRef.current.contains(activeEl)
      );

      if (key === 'c' && runningCommand) {
        e.preventDefault();
        handleInterrupt();
        return;
      }

      if (!isInsideTerminal) return;

      if (key === 'l') {
        e.preventDefault();
        handleClearTerminal();
      } else if (key === 'c') {
        const selectedText = window.getSelection()?.toString();
        if (!selectedText) {
          e.preventDefault();
          handleInterrupt();
        }
      }
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => window.removeEventListener('keydown', handleWindowKeyDown);
  }, [runningCommand, handleInterrupt, handleClearTerminal]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Ctrl shortcuts for standard Linux Bash editing & control
    if (e.ctrlKey && !e.metaKey && !e.altKey) {
      const key = e.key.toLowerCase();
      if (key === 'l') {
        e.preventDefault();
        e.stopPropagation();
        handleClearTerminal();
        return;
      }
      if (key === 'c') {
        const hasInputSelection =
          e.currentTarget.selectionStart !== e.currentTarget.selectionEnd;
        if (runningCommand || !hasInputSelection) {
          e.preventDefault();
          e.stopPropagation();
          handleInterrupt();
          return;
        }
      }
      if (key === 'u') {
        e.preventDefault();
        const cursor = e.currentTarget.selectionStart ?? inputValue.length;
        setInputValue(inputValue.slice(cursor));
        return;
      }
      if (key === 'w') {
        e.preventDefault();
        const cursor = e.currentTarget.selectionStart ?? inputValue.length;
        const before = inputValue.slice(0, cursor).replace(/\S+\s*$/, '');
        const after = inputValue.slice(cursor);
        setInputValue(before + after);
        window.requestAnimationFrame(() => {
          inputRef.current?.setSelectionRange(before.length, before.length);
        });
        return;
      }
      if (key === 'a') {
        e.preventDefault();
        e.currentTarget.setSelectionRange(0, 0);
        return;
      }
      if (key === 'e') {
        e.preventDefault();
        const end = inputValue.length;
        e.currentTarget.setSelectionRange(end, end);
        return;
      }
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(inputValue);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      if (historyIndex === -1) {
        draftInputRef.current = inputValue;
      }
      const nextIdx = Math.min(historyIndex + 1, cmdHistory.length - 1);
      const recalled = cmdHistory[nextIdx];
      setHistoryIndex(nextIdx);
      setInputValue(recalled);
      window.requestAnimationFrame(() => {
        inputRef.current?.setSelectionRange(recalled.length, recalled.length);
      });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex === 0) {
        const draft = draftInputRef.current;
        setHistoryIndex(-1);
        setInputValue(draft);
        window.requestAnimationFrame(() => {
          inputRef.current?.setSelectionRange(draft.length, draft.length);
        });
      } else {
        const nextIdx = historyIndex - 1;
        const recalled = cmdHistory[nextIdx];
        setHistoryIndex(nextIdx);
        setInputValue(recalled);
        window.requestAnimationFrame(() => {
          inputRef.current?.setSelectionRange(recalled.length, recalled.length);
        });
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const parts = inputValue.split(' ');
      if (parts.length === 1 && parts[0]) {
        const match = AUTOCOMPLETE_COMMANDS.find((c) => c.startsWith(parts[0]));
        if (match) setInputValue(`${match} `);
      }
    }
  };

  const handleResetSandbox = () => {
    clearActiveTimers();
    setRunningCommand(null);
    if (labMode === 'breakfix') {
      setShellState(brokenScenario.brokenStateSetup(createInitialShellState()));
      setSessionBreakFixSolved(false);
      setEntries([
        {
          id: entryIdRef.current++,
          kind: 'system',
          text: `Broken system restored for "${brokenScenario.title}". Try diagnosing and repairing it again!`,
        },
      ]);
    } else {
      setShellState(createInitialShellState());
      setEntries([
        {
          id: entryIdRef.current++,
          kind: 'system',
          text: 'Sandbox filesystem and processes reset to clean state.',
        },
      ]);
    }
    inputRef.current?.focus();
  };

  const appendBuilderToken = (tokenValue: string) => {
    if (runningCommand) return;
    setInputValue((prev) => {
      const cleanPrev = prev.trimEnd();
      return cleanPrev ? `${cleanPrev} ${tokenValue}` : tokenValue;
    });
    inputRef.current?.focus();
  };

  const undoBuilderToken = () => {
    setInputValue((prev) => {
      const parts = prev.trim().split(/\s+/).filter(Boolean);
      parts.pop();
      return parts.join(' ');
    });
    inputRef.current?.focus();
  };

  const completedCount = week.tasks.filter((t) =>
    progress.completedTaskIds.includes(t.id)
  ).length;
  const allTasksDone = completedCount === week.tasks.length;
  const isIncidentSolved =
    sessionBreakFixSolved || progress.solvedTroubleshootIds.includes(brokenScenario.id);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Top Module Switcher, Mode Toggle & Language Bridge Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1 min-w-0">
          <p className="text-xs text-slate-500 tabular-nums">
            {week.label} · {week.cos.join(', ')} ·{' '}
            {labMode === 'breakfix'
              ? isIncidentSolved
                ? 'Break & Fix Resolved'
                : `Break & Fix (${brokenScenario.difficulty})`
              : `${completedCount}/${week.tasks.length} tasks done`}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight truncate">
            {week.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Guided Practice vs Break & Fix Mode Switcher */}
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg"
            role="tablist"
            aria-label="Terminal lab mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={labMode === 'guided'}
              onClick={() => setLabMode('guided')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                labMode === 'guided'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TerminalIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Guided Lab
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={labMode === 'breakfix'}
              onClick={() => setLabMode('breakfix')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                labMode === 'breakfix'
                  ? 'bg-white text-amber-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Break &amp; Fix
            </button>
          </div>

          <LanguageBridgeToggle
            languageMode={languageMode}
            onChange={onChangeLanguageMode}
            compact
          />

          <label htmlFor="week-select" className="sr-only">
            Select syllabus module
          </label>
          <select
            id="week-select"
            value={week.id}
            onChange={(e) => onSelectWeek(e.target.value)}
            className="px-3 py-2 text-sm font-medium bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600 cursor-pointer max-w-[230px]"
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
              className="p-2 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!nextWeek}
              onClick={() => nextWeek && onSelectWeek(nextWeek.id)}
              aria-label="Next week"
              className="p-2 text-slate-700 hover:bg-slate-50 border-l border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {onOpenVisuals && (
            <button
              type="button"
              onClick={() => onOpenVisuals(week.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Presentation className="w-4 h-4 shrink-0" aria-hidden="true" />
              10m Brief
            </button>
          )}

          {week.id !== 'capstone' && (
            <button
              type="button"
              onClick={() => onOpenQuiz(week.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              Take Week Quiz
            </button>
          )}
        </div>
      </div>

      {/* Two-Zone Interactive Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Stage: Interactive Linux Shell (7/12 columns ~ 60%) */}
        <section
          ref={terminalContainerRef}
          aria-label="Interactive Linux Terminal"
          className={`lg:col-span-7 flex flex-col rounded-xl border transition-colors duration-200 ${ts.container}`}
        >
          {/* Terminal Toolbar */}
          <div
            className={`px-3.5 sm:px-4 py-2.5 border-b rounded-t-xl flex items-center justify-between gap-2 sm:gap-3 transition-colors duration-200 ${ts.toolbar}`}
          >
            <div
              className={`flex items-center gap-2 text-xs font-mono min-w-0 ${ts.toolbarTitle}`}
            >
              <TerminalIcon
                className={`w-4 h-4 shrink-0 ${ts.toolbarIcon}`}
                aria-hidden="true"
              />
              <span className="truncate">
                {shellState.user}@{shellState.hostname} ({shellState.shellName}) — {shellState.cwd}
              </span>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* Terminal Color Scheme Switcher */}
              <div ref={themeMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setThemeMenuOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={themeMenuOpen}
                  aria-label={`Terminal color theme: ${activeTheme.name}`}
                  title="Switch terminal color scheme"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${ts.themeTrigger}`}
                >
                  <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{activeTheme.name}</span>
                  <span
                    className="inline-flex items-center gap-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    {activeTheme.swatches.slice(1).map((swatchClass, idx) => (
                      <span
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-[2px] ${swatchClass}`}
                      />
                    ))}
                  </span>
                  <ChevronDown
                    className={`w-3 h-3 shrink-0 transition-transform ${
                      themeMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {themeMenuOpen && (
                  <div
                    role="listbox"
                    aria-label="Choose terminal color scheme"
                    className={`absolute right-0 top-full mt-1.5 w-60 rounded-lg border shadow-xl p-1.5 z-30 space-y-0.5 ${ts.themeMenu}`}
                  >
                    <p
                      className={`px-2.5 py-1 text-[11px] font-semibold ${ts.themeMenuSubtext}`}
                    >
                      Terminal Color Scheme
                    </p>
                    {TERMINAL_THEMES.map((themeOption) => {
                      const isSelected = themeOption.id === activeTheme.id;
                      return (
                        <button
                          key={themeOption.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setThemeId(themeOption.id);
                            setThemeMenuOpen(false);
                            inputRef.current?.focus();
                          }}
                          className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-md text-left transition-colors cursor-pointer ${
                            isSelected
                              ? ts.themeMenuItemActive
                              : ts.themeMenuItem
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="grid grid-cols-2 gap-0.5 p-1 rounded border border-current/15 shrink-0"
                              aria-hidden="true"
                            >
                              {themeOption.swatches.map((bgCls, idx) => (
                                <span
                                  key={idx}
                                  className={`w-2 h-2 rounded-[2px] ${bgCls}`}
                                />
                              ))}
                            </span>
                            <div className="min-w-0">
                              <span className="block text-xs font-semibold leading-tight truncate">
                                {themeOption.name}
                              </span>
                              <span
                                className={`block text-[11px] leading-tight mt-0.5 truncate ${ts.themeMenuSubtext}`}
                              >
                                {themeOption.subtitle}
                              </span>
                            </div>
                          </div>
                          {isSelected && (
                            <Check
                              className="w-3.5 h-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => runCommand('help')}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${ts.toolbarButton}`}
              >
                Help
              </button>
              <button
                type="button"
                onClick={() => setEntries([])}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${ts.toolbarButton}`}
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleResetSandbox}
                className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${ts.toolbarButton}`}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          {/* Terminal Output Window */}
          <div
            ref={scrollRef}
            onClick={() => inputRef.current?.focus()}
            className={`terminal-scroll h-[380px] sm:h-[430px] overflow-y-auto p-4 font-mono text-[13px] leading-relaxed space-y-2.5 cursor-text transition-colors duration-200 ${ts.outputArea}`}
          >
            {entries.map((entry) => {
              if (entry.kind === 'command') {
                return (
                  <div key={entry.id} className="break-words pt-1">
                    {entry.prompt
                      ? renderHighlightedPrompt(entry.prompt, activeTheme.syntax)
                      : null}{' '}
                    <span>{highlightCommand(entry.text, activeTheme.syntax)}</span>
                  </div>
                );
              }
              if (entry.kind === 'error') {
                return (
                  <div
                    key={entry.id}
                    role="alert"
                    className={`flex items-start gap-2.5 border rounded-md px-3 py-2 ${ts.errorBox}`}
                  >
                    <AlertCircle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${ts.errorIcon}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <span
                        className={`block text-[11px] font-sans font-semibold ${ts.errorLabel}`}
                      >
                        Error output
                      </span>
                      <pre
                        className={`whitespace-pre-wrap break-words font-mono text-[13px] ${ts.errorText}`}
                      >
                        {entry.text}
                      </pre>
                    </div>
                  </div>
                );
              }
              if (entry.kind === 'success') {
                return (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-2 border rounded-md px-3 py-2 text-xs font-sans font-medium ${ts.successBox}`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${ts.successIcon}`}
                      aria-hidden="true"
                    />
                    <span>{entry.text}</span>
                  </div>
                );
              }
              if (entry.kind === 'system') {
                return (
                  <div
                    key={entry.id}
                    className={`flex items-start gap-2.5 border rounded-md px-3 py-2 ${ts.systemBox}`}
                  >
                    <Info
                      className={`w-4 h-4 shrink-0 mt-0.5 ${ts.systemIcon}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <span
                        className={`block text-[11px] font-sans font-semibold ${ts.systemLabel}`}
                      >
                        System notice
                      </span>
                      <pre
                        className={`whitespace-pre-wrap break-words font-mono text-xs ${ts.systemText}`}
                      >
                        {entry.text}
                      </pre>
                    </div>
                  </div>
                );
              }
              if (entry.kind === 'coach' && entry.coach) {
                const advice = entry.coach;
                return (
                  <div
                    key={entry.id}
                    className={`flex items-start gap-2.5 border rounded-md px-3.5 py-3 ${ts.coachBox}`}
                  >
                    <LifeBuoy
                      className={`w-4 h-4 shrink-0 mt-0.5 ${ts.coachIcon}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-sans font-semibold ${ts.coachLabel}`}
                        >
                          Friendly Error Coach · {advice.categoryLabel}
                        </span>
                        {advice.suggestedCommand && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setInputValue(advice.suggestedCommand!);
                                inputRef.current?.focus();
                              }}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-sans font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${ts.coachButton}`}
                            >
                              Insert Fix: <code className="font-mono">{advice.suggestedCommand}</code>
                            </button>
                            <button
                              type="button"
                              onClick={() => runCommand(advice.suggestedCommand!)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-sans font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${ts.coachButton}`}
                              title="Run the suggested fix immediately"
                            >
                              <Play className="w-3 h-3 shrink-0" aria-hidden="true" />
                              Run Fix
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-0.5">
                        <div className="space-y-1">
                          <p className={`text-[10px] font-sans font-bold uppercase tracking-wider opacity-80 ${ts.coachLabel}`}>
                            Why it failed · ಯಾಕೆ ವಿಫಲವಾಯಿತು
                          </p>
                          <p className={`text-xs font-sans leading-relaxed ${ts.coachText}`}>
                            {advice.whyEn}
                          </p>
                          <p className={`font-kannada text-xs opacity-95 ${ts.coachText}`}>
                            {advice.whyKn}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className={`text-[10px] font-sans font-bold uppercase tracking-wider opacity-80 ${ts.coachLabel}`}>
                            How to fix · ಸರಿಪಡಿಸುವ ವಿಧಾನ
                          </p>
                          <p className={`text-xs font-sans leading-relaxed ${ts.coachText}`}>
                            {advice.fixEn}
                          </p>
                          <p className={`font-kannada text-xs opacity-95 ${ts.coachText}`}>
                            {advice.fixKn}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <pre
                  key={entry.id}
                  className={`whitespace-pre-wrap break-words font-mono pl-1 ${ts.outputText}`}
                >
                  {highlightOutput(entry.text, activeTheme.syntax)}
                </pre>
              );
            })}
          </div>

          {/* Live Command Prompt Input */}
          <div
            className={`px-4 py-3 border-t flex items-center gap-2 font-mono text-sm transition-colors duration-200 ${ts.inputBar}`}
          >
            {runningCommand ? (
              <>
                <span
                  className={`text-xs font-sans font-medium flex-1 truncate ${ts.runningText}`}
                >
                  Running{' '}
                  <code className={`font-mono ${ts.runningCmd}`}>
                    {runningCommand}
                  </code>{' '}
                  — press Ctrl+C to interrupt
                </span>
                <button
                  type="button"
                  onClick={handleInterrupt}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-semibold rounded-md transition-colors shrink-0 cursor-pointer ${ts.stopButton}`}
                >
                  <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                  Stop (Ctrl+C)
                </button>
              </>
            ) : (
              <>
                <span className="shrink-0">
                  {renderHighlightedPrompt(promptStr, activeTheme.syntax)}
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a command and press Enter (Tab autocompletes)..."
                  aria-label="Linux command input"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className={`flex-1 min-w-0 bg-transparent focus:outline-none ${ts.inputField}`}
                />
                <button
                  type="button"
                  onClick={() => runCommand(inputValue)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-sans font-semibold rounded-md transition-colors shrink-0 cursor-pointer ${ts.runButton}`}
                >
                  <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  Run
                </button>
              </>
            )}
          </div>

          {/* Quick-Insert Command Helpers, Mobile Tap-to-Build Composer & Shortcuts */}
          <div
            className={`px-4 py-3 border-t rounded-b-xl space-y-3 transition-colors duration-200 ${ts.footer}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-[11px] font-medium ${ts.footerLabel}`}>
                Quick insert for {week.label}:
              </p>
              <button
                type="button"
                onClick={() => setShowBuilder((prev) => !prev)}
                aria-expanded={showBuilder}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${ts.themeTrigger}`}
              >
                <Keyboard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {showBuilder ? 'Hide Tap-to-Build' : 'Tap-to-Build Helper'}
              </button>
            </div>

            {showBuilder && (
              <div className={`rounded-lg border p-3 space-y-3 ${ts.systemBox}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={`text-xs font-semibold ${ts.systemLabel}`}>
                    Tap blocks in order to assemble a command (mobile-friendly)
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={!inputValue.trim()}
                      onClick={undoBuilderToken}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold border rounded disabled:opacity-40 cursor-pointer ${ts.quickChip}`}
                    >
                      <Undo2 className="w-3 h-3" aria-hidden="true" />
                      Undo
                    </button>
                    <button
                      type="button"
                      disabled={!inputValue.trim()}
                      onClick={() => setInputValue('')}
                      className={`px-2 py-1 text-[11px] font-semibold border rounded disabled:opacity-40 cursor-pointer ${ts.quickChip}`}
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {builderGroups.map((group) => (
                    <div key={group.stepLabel} className="space-y-1.5">
                      <p className={`text-[11px] font-semibold ${ts.footerLabel}`}>
                        {group.stepLabel}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {group.tokens.map((tok) => (
                          <button
                            key={`${group.stepLabel}-${tok.value}`}
                            type="button"
                            disabled={Boolean(runningCommand)}
                            onClick={() => appendBuilderToken(tok.value)}
                            className={`min-h-[40px] sm:min-h-[34px] px-2.5 py-1.5 text-left border rounded-md transition-colors cursor-pointer disabled:opacity-40 ${ts.quickChip}`}
                          >
                            <span className="block font-mono text-xs font-semibold leading-tight">
                              {tok.value}
                            </span>
                            <span className={`block text-[10px] leading-tight mt-0.5 ${ts.footerLabel}`}>
                              {tok.hint}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {week.quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={Boolean(runningCommand)}
                  onClick={() => {
                    setInputValue(chip);
                    inputRef.current?.focus();
                  }}
                  className={`px-2.5 py-1 text-xs font-mono disabled:opacity-40 border rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed ${ts.quickChip}`}
                >
                  {chip}
                </button>
              ))}
            </div>
            <p
              className={`pt-1 border-t text-[11px] flex flex-wrap items-center gap-x-2.5 gap-y-1 ${ts.shortcutsRow}`}
            >
              <span className={ts.shortcutsLead}>Shortcuts:</span>
              <span>
                <kbd className={`font-mono ${ts.kbd}`}>↑/↓</kbd> history
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <kbd className={`font-mono ${ts.kbd}`}>Ctrl+L</kbd> clear
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <kbd className={`font-mono ${ts.kbd}`}>Ctrl+C</kbd> interrupt / cancel
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <kbd className={`font-mono ${ts.kbd}`}>Ctrl+U</kbd> clear line
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <kbd className={`font-mono ${ts.kbd}`}>Ctrl+W</kbd> delete word
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <kbd className={`font-mono ${ts.kbd}`}>Tab</kbd> autocomplete
              </span>
            </p>
          </div>
        </section>

        {/* Right Deck: Guided Tasks, Plain-English Tutorial & Commands (5/12 columns ~ 40%) */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          {/* Segmented Control Tabs */}
          <div className="p-2 bg-slate-50 border-b border-slate-200 grid grid-cols-3 gap-1">
            {(
              [
                {
                  id: 'tasks',
                  label:
                    labMode === 'breakfix'
                      ? isIncidentSolved
                        ? 'Incident (Fixed)'
                        : 'Incident Ticket'
                      : `Tasks (${completedCount}/${week.tasks.length})`,
                },
                { id: 'tutorial', label: 'Simple Guide' },
                { id: 'commands', label: 'Commands' },
              ] as { id: SideTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSideTab(tab.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  sideTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5 space-y-5 max-h-[560px] overflow-y-auto">
            {sideTab === 'tasks' && labMode === 'breakfix' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-amber-800">
                      Break &amp; Fix Challenge · {brokenScenario.difficulty}
                    </span>
                    {isIncidentSolved ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        Resolved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                        <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        Needs Repair
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-slate-900 leading-snug">
                    {brokenScenario.title}
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {brokenScenario.symptomEn}
                  </p>
                  {showKannada && (
                    <div className="rounded-lg bg-sky-50/70 border border-sky-200/80 px-3.5 py-2.5 space-y-1">
                      <p className="text-[11px] font-semibold text-sky-800">
                        ಕನ್ನಡ ವಿವರಣೆ (Incident Bridge)
                      </p>
                      <p className="font-kannada text-sm text-slate-800">
                        {brokenScenario.symptomKn}
                      </p>
                    </div>
                  )}
                </div>

                {isIncidentSolved && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>System Repaired &amp; Verified</span>
                    </div>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      {brokenScenario.resolutionEn}
                    </p>
                    {showKannada && (
                      <p className="font-kannada text-xs text-emerald-950 pt-1 border-t border-emerald-200">
                        {brokenScenario.resolutionKn}
                      </p>
                    )}
                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetSandbox}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        Practice Again
                      </button>
                      {nextWeek && (
                        <button
                          type="button"
                          onClick={() => onSelectWeek(nextWeek.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 cursor-pointer"
                        >
                          Next Incident: {nextWeek.label}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-900">
                    Step-by-Step Inspection Clues
                  </p>
                  <div className="space-y-2.5">
                    {brokenScenario.inspectionClues.map((clue, idx) => (
                      <div
                        key={clue.label}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-slate-900">
                            {idx + 1}. {clue.label}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setInputValue(clue.command);
                              inputRef.current?.focus();
                            }}
                            className="px-2 py-1 text-[11px] font-semibold text-sky-800 bg-sky-50 border border-sky-200 rounded hover:bg-sky-100 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Insert
                          </button>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{clue.en}</p>
                        {showKannada && (
                          <p className="font-kannada text-xs text-slate-700">{clue.kn}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {!isIncidentSolved && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowFixSolution((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                        {showFixSolution ? 'Hide Repair Command' : 'Stuck? Reveal Repair'}
                      </button>
                      <button
                        type="button"
                        onClick={handleResetSandbox}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        Reset Fault
                      </button>
                    </div>
                    {showFixSolution && (
                      <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 space-y-2">
                        <p className="text-xs font-semibold text-amber-900">
                          Recommended Repair Command:
                        </p>
                        <code className="block font-mono text-xs text-slate-900 bg-white border border-amber-200 rounded px-2.5 py-1.5">
                          $ {brokenScenario.fixCommand}
                        </code>
                        <button
                          type="button"
                          onClick={() => runCommand(brokenScenario.fixCommand)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                          Run Fix
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {sideTab === 'tasks' && labMode === 'guided' && (
              <>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-sky-700">
                    Scenario · {week.scenarioTitle}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {week.scenarioDescription}
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  {week.tasks.map((task, idx) => {
                    const isDone = progress.completedTaskIds.includes(task.id);
                    const hintVisible = Boolean(openHints[task.id]);

                    return (
                      <div key={task.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-slate-900">
                              {idx + 1}. {task.title}
                            </p>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {task.instruction}
                            </p>
                          </div>
                          {isDone ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                              Completed
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-slate-400 whitespace-nowrap shrink-0">
                              To do
                            </span>
                          )}
                        </div>

                        {isDone ? (
                          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2 leading-relaxed">
                            {task.successNote}
                          </p>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenHints((prev) => ({ ...prev, [task.id]: !prev[task.id] }))
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                              >
                                <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                                {hintVisible ? 'Hide Hint' : 'Show Hint'}
                              </button>
                              <button
                                type="button"
                                onClick={() => runCommand(task.exampleCommand)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-md transition-colors cursor-pointer"
                              >
                                <Play className="w-3 h-3" aria-hidden="true" />
                                Run Example
                              </button>
                            </div>

                            {hintVisible && (
                              <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
                                <p>{task.hint}</p>
                                <p className="font-mono text-slate-900">
                                  Example: <code>{task.exampleCommand}</code>
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {allTasksDone && (
                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-emerald-800">
                      All {week.label} tasks completed!
                    </p>
                    {nextWeek ? (
                      <button
                        type="button"
                        onClick={() => onSelectWeek(nextWeek.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 whitespace-nowrap cursor-pointer"
                      >
                        Next: {nextWeek.label}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenQuiz('all-mock')}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 whitespace-nowrap cursor-pointer"
                      >
                        Take Mock Exam
                      </button>
                    )}
                  </div>
                )}
              </>
            )}

            {sideTab === 'tutorial' && (
              <div className="space-y-5">
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
                  <p className="text-xs font-semibold text-slate-800">
                    Real-World Analogy
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {knBridge.analogyEn}
                  </p>
                  {showKannada && (
                    <div className="pt-2 border-t border-slate-200 space-y-1.5">
                      <p className="text-[11px] font-semibold text-sky-800">
                        ಕನ್ನಡ ಸಾರಾಂಶ (Kannada Bridge)
                      </p>
                      <p className="font-kannada text-sm text-slate-800">
                        {knBridge.summaryKn}
                      </p>
                      <p className="font-kannada text-xs text-slate-600">
                        {knBridge.keyTakeawayKn}
                      </p>
                    </div>
                  )}
                </div>

                {week.concepts.map((concept, idx) => (
                  <div
                    key={concept.title}
                    className="space-y-1.5 pb-4 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    <h2 className="text-sm font-bold text-slate-900">
                      {idx + 1}. {concept.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {concept.explanation}
                    </p>
                    {concept.tip && (
                      <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 mt-2">
                        <strong className="font-semibold text-slate-900">Study tip:</strong> {concept.tip}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {sideTab === 'commands' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Click any command below to paste it straight into the terminal.
                </p>
                <div className="divide-y divide-slate-100">
                  {week.commands.map((item) => (
                    <div key={item.command} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <code className="block text-xs font-semibold text-slate-900 break-all">
                          {item.command}
                        </code>
                        <p className="text-xs text-slate-600">{item.meaning}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setInputValue(item.example);
                          inputRef.current?.focus();
                        }}
                        className="px-2.5 py-1 text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Try it
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
