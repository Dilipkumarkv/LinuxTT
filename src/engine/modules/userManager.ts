import { ShellState } from '../../types';

/**
 * Checks if the current effective user has root privileges.
 */
export function isRoot(state: ShellState): boolean {
  return state.effectiveUser === 'root';
}

/**
 * Checks if the current user can use sudo (is in sudo group).
 */
export function canSudo(state: ShellState): boolean {
  const userInfo = state.users[state.user];
  return userInfo?.groups.includes('sudo') ?? false;
}

/**
 * Handles sudo command - elevates privileges for the next command or session.
 */
export function handleSudo(tokens: string[], state: ShellState): { output: string; isError?: boolean; state: ShellState } {
  if (tokens.length === 0) {
    return { output: 'usage: sudo <command>', isError: true, state };
  }

  if (!canSudo(state)) {
    return { output: `${state.user} is not in the sudoers file. This incident will be reported.`, isError: true, state };
  }

  // Check if sudo timeout is active (5 minutes)
  const now = Date.now();
  const sudoActive = state.sudoTimeout > now;

  // If sudo is already active or user explicitly runs sudo, elevate
  if (sudoActive || tokens[0] !== 'sudo') {
    state.effectiveUser = 'root';
    state.sudoTimeout = now + 5 * 60 * 1000; // 5 minutes
    
    // If the command is 'sudo', remove it and execute the rest
    const cmdTokens = tokens[0] === 'sudo' ? tokens.slice(1) : tokens;
    if (cmdTokens.length === 0) {
      return { output: '', state }; // Just elevated privileges
    }
    return { output: '', state, isError: false }; // Will be handled by caller
  }

  // First sudo use - prompt for password (simulated)
  state.sudoTimeout = now + 5 * 60 * 1000;
  state.effectiveUser = 'root';
  const cmdTokens = tokens[0] === 'sudo' ? tokens.slice(1) : tokens;
  if (cmdTokens.length === 0) {
    return { output: '[sudo] password for student: ********\n[sudo] privileges elevated for 5 minutes', state };
  }
  return { output: '', state, isError: false }; // Will be handled by caller
}

/**
 * Checks sudo timeout and drops privileges if expired.
 */
export function checkSudoTimeout(state: ShellState): void {
  if (state.effectiveUser === 'root' && state.sudoTimeout > 0 && Date.now() > state.sudoTimeout) {
    state.effectiveUser = state.user;
    state.sudoTimeout = 0;
  }
}

/**
 * Creates a new user account.
 */
export function createUser(username: string, state: ShellState, isRootUser: boolean = false): { output: string; isError?: boolean } {
  if (!isRootUser && !isRoot(state)) {
    return { output: 'useradd: Permission denied (requires root)', isError: true };
  }
  if (state.users[username]) {
    return { output: `useradd: user '${username}' already exists`, isError: true };
  }
  state.users[username] = { groups: [username], passwordSet: false, maxDays: 90 };
  if (!state.groups.includes(username)) state.groups.push(username);
  const passwdNode = state.fs.children?.etc?.children?.passwd;
  if (passwdNode?.content) {
    passwdNode.content += `${username}:x:${1001 + Object.keys(state.users).length}:1001::/home/${username}:/bin/bash\n`;
  }
  return { output: `User '${username}' created.` };
}

/**
 * Creates a new group.
 */
export function createGroup(groupName: string, state: ShellState, isRootUser: boolean = false): { output: string; isError?: boolean } {
  if (!isRootUser && !isRoot(state)) {
    return { output: 'groupadd: Permission denied (requires root)', isError: true };
  }
  if (!state.groups.includes(groupName)) {
    state.groups.push(groupName);
    const groupNode = state.fs.children?.etc?.children?.group;
    if (groupNode?.content) {
      groupNode.content += `${groupName}:x:${1010 + state.groups.length}:\n`;
    }
  }
  return { output: `Group '${groupName}' created.` };
}

/**
 * Modifies a user's group membership.
 */
export function modifyUser(agIdx: number, args: string[], state: ShellState, isRootUser: boolean = false): { output: string; isError?: boolean } {
  if (!isRootUser && !isRoot(state)) {
    return { output: 'usermod: Permission denied (requires root)', isError: true };
  }
  if (agIdx === -1 || args.length < agIdx + 3) {
    return { output: 'usage: usermod -aG <group> <username>', isError: true };
  }
  const group = args[agIdx + 1];
  const user = args[agIdx + 2];
  if (!state.users[user]) return { output: `usermod: user '${user}' does not exist`, isError: true };
  if (!state.groups.includes(group)) state.groups.push(group);
  if (!state.users[user].groups.includes(group)) {
    state.users[user].groups.push(group);
  }
  return { output: `Added user '${user}' to group '${group}'.` };
}

/**
 * Changes a user's password.
 */
export function changePassword(user: string, state: ShellState, isRootUser: boolean = false): { output: string; isError?: boolean } {
  if (!state.users[user]) return { output: `passwd: user '${user}' does not exist`, isError: true };
  if (!isRootUser && !isRoot(state) && user !== state.user) {
    return { output: "passwd: You may not change other users' passwords (requires root)", isError: true };
  }
  state.users[user].passwordSet = true;
  return { output: `passwd: password updated successfully for '${user}'.` };
}

/**
 * Changes password aging information.
 */
export function changeAge(user: string, maxDays: number, state: ShellState, isRootUser: boolean = false): { output: string; isError?: boolean } {
  if (!isRootUser && !isRoot(state)) {
    return { output: 'chage: Permission denied (requires root)', isError: true };
  }
  if (!user || !state.users[user]) return { output: 'usage: chage -M <days> <username>', isError: true };
  state.users[user].maxDays = maxDays || 90;
  return { output: `Password max age for '${user}' set to ${state.users[user].maxDays} days.` };
}

/**
 * Gets user ID information.
 */
export function getUserInfo(user: string, state: ShellState): { output: string; isError?: boolean } {
  const info = state.users[user];
  if (!info) return { output: `id: '${user}': no such user`, isError: true };
  return { output: `uid=1000(${user}) gid=1000(${info.groups[0]}) groups=${info.groups.join(',')}` };
}

/**
 * Gets user's group memberships.
 */
export function getUserGroups(user: string, state: ShellState): { output: string; isError?: boolean } {
  const info = state.users[user];
  if (!info) return { output: `groups: '${user}': no such user`, isError: true };
  return { output: `${user} : ${info.groups.join(' ')}` };
}
