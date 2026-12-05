import { ShellState, CommandResult } from '../../types';
import { isRoot, canSudo, handleSudo, checkSudoTimeout } from './userManager';
import { tokenize, finish, runSingleCommand, AUTOCOMPLETE_COMMANDS } from './commands';

/**
 * Registry of all available commands with their handlers.
 * This replaces the giant if/else chain in the original linuxShell.ts
 */

export interface CommandHandler {
  (args: string[], state: ShellState): CommandResult;
  requiresRoot?: boolean;
  description?: string;
}

export const commandRegistry: Map<string, CommandHandler> = new Map();

// Register commands (will be populated by the commands module)
export function registerCommand(name: string, handler: CommandHandler): void {
  commandRegistry.set(name, handler);
}

export function getCommand(name: string): CommandHandler | undefined {
  return commandRegistry.get(name);
}

export function hasCommand(name: string): boolean {
  return commandRegistry.has(name);
}

export function getAllCommands(): string[] {
  return Array.from(commandRegistry.keys()).sort();
}

/**
 * Executes a command by looking it up in the registry.
 */
export function executeCommandFromRegistry(cmd: string, args: string[], state: ShellState): CommandResult {
  const handler = commandRegistry.get(cmd);
  if (!handler) {
    return { 
      output: `Command not found: '${cmd}'. Type "help" to see supported commands.`, 
      isError: true, 
      state 
    };
  }

  // Check if command requires root
  if (handler.requiresRoot && !isRoot(state)) {
    return { 
      output: `${cmd}: Operation not permitted (requires root)`, 
      isError: true, 
      state 
    };
  }

  return handler(args, state);
}

/**
 * Main execute function that handles:
 * - Command chaining (&&)
 * - Pipes (|)
 * - Background jobs (&)
 * - Redirection (>, >>)
 * - Sudo elevation
 */
export function executeCommand(rawInput: string, prevState: ShellState): CommandResult {
  const trimmed = rawInput.trim();
  const nextState = cloneState(prevState);

  if (!trimmed) {
    return { output: '', state: nextState };
  }

  // Cap command log to prevent memory leak
  nextState.commandLog.push(trimmed);
  if (nextState.commandLog.length > 500) {
    nextState.commandLog = nextState.commandLog.slice(-500);
  }

  // Support simple chained commands with &&
  if (trimmed.includes('&&')) {
    const parts = trimmed.split('&&');
    let stateCursor = nextState;
    const outputs: string[] = [];
    for (const part of parts) {
      const res = executeCommand(part.trim(), stateCursor);
      stateCursor = res.state;
      if (res.output) outputs.push(res.output);
      if (res.isError) return { output: outputs.join('\n'), isError: true, state: stateCursor };
    }
    return { output: outputs.join('\n'), state: stateCursor };
  }

  // Support single pipe into grep / head / tail
  if (trimmed.includes('|')) {
    const [left, right] = trimmed.split('|').map((s) => s.trim());
    const leftRes = runSingleCommand(left, nextState);
    if (leftRes.isError) return leftRes;
    const rightTokens = tokenize(right);
    if (rightTokens[0] === 'grep' && rightTokens[1]) {
      const term = rightTokens.find((t, i) => i > 0 && !t.startsWith('-')) || '';
      const filtered = leftRes.output
        .split('\n')
        .filter((line) => line.toLowerCase().includes(term.toLowerCase()));
      return {
        output: filtered.join('\n') || `(no lines matched "${term}")`,
        state: leftRes.state,
      };
    }
    if (rightTokens[0] === 'head') {
      return { output: leftRes.output.split('\n').slice(0, 5).join('\n'), state: leftRes.state };
    }
    if (rightTokens[0] === 'tail') {
      return { output: leftRes.output.split('\n').slice(-5).join('\n'), state: leftRes.state };
    }
    return leftRes;
  }

  return runSingleCommand(trimmed, nextState);
}

function cloneState(state: ShellState): ShellState {
  return JSON.parse(JSON.stringify(state)) as ShellState;
}

// Re-export for backward compatibility
export { AUTOCOMPLETE_COMMANDS };
