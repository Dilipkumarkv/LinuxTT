import { ShellState, CommandResult, ShellFileNode } from '../../types';
import { 
  makeFile, makeDir, resolvePath, getNode, getParentAndName, 
  octalToRwx, applySymbolicChmod, renderTree, cloneState,
  sanitizeContent
} from './fileSystem';
import { isRoot, canSudo, handleSudo, checkSudoTimeout, createUser, createGroup, modifyUser, changePassword, changeAge, getUserInfo, getUserGroups } from './userManager';

/**
 * Tokenizes a command string, respecting quoted strings.
 */
export function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      continue;
    }
    if (/\s/.test(ch) && !inSingle && !inDouble) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

/**
 * Creates a CommandResult with optional redirection handling.
 */
export function finish(output: string, isError = false, state: ShellState, redirectFile?: string, redirectAppend?: boolean): CommandResult {
  if (redirectFile && !isError) {
    const targetPath = resolvePath(state.cwd, redirectFile);
    const { parent, name } = getParentAndName(state.fs, targetPath);
    if (parent && parent.type === 'dir' && parent.children) {
      const existing = parent.children[name];
      const newText =
        redirectAppend && existing?.type === 'file'
          ? `${existing.content ?? ''}\n${output}`.trim()
          : output;
      parent.children[name] = makeFile(name, newText);
      return { output: '', state };
    }
    return { output: `bash: ${redirectFile}: No such file or directory`, isError: true, state };
  }
  return { output, isError, state };
}

/**
 * Main command dispatcher - runs a single command (no &&, |, > handling).
 * This is the core of the shell engine.
 */
export function runSingleCommand(rawSegment: string, state: ShellState): CommandResult {
  const trimmed = rawSegment.trim();
  if (!trimmed) return { output: '', state };

  // Handle simple output redirection (> or >>)
  let redirectFile: string | null = null;
  let redirectAppend = false;
  let commandPart = trimmed;

  const appendMatch = trimmed.match(/^(.*?)\s*>>\s*(\S+)\s*$/);
  const overwriteMatch = !appendMatch ? trimmed.match(/^(.*?)\s*>\s*(\S+)\s*$/) : null;

  if (appendMatch) {
    commandPart = appendMatch[1].trim();
    redirectFile = appendMatch[2].trim();
    redirectAppend = true;
  } else if (overwriteMatch) {
    commandPart = overwriteMatch[1].trim();
    redirectFile = overwriteMatch[2].trim();
    redirectAppend = false;
  }

  let tokens = tokenize(commandPart);
  if (tokens.length === 0) return { output: '', state };

  // Background operator &
  let isBackground = false;
  if (tokens[tokens.length - 1] === '&') {
    isBackground = true;
    tokens = tokens.slice(0, -1);
  } else if (tokens[tokens.length - 1].endsWith('&') && tokens[tokens.length - 1].length > 1) {
    isBackground = true;
    tokens[tokens.length - 1] = tokens[tokens.length - 1].slice(0, -1);
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);
  let output = '';
  let isError = false;

  // Check sudo timeout and drop privileges if expired
  checkSudoTimeout(state);

  // Handle background jobs
  if (isBackground && cmd !== 'jobs') {
    const newPid = Math.max(...state.processes.map((p) => p.pid), 1500) + 12;
    state.processes.push({
      pid: newPid,
      user: state.effectiveUser,
      cpu: 0.2,
      mem: 0.5,
      nice: 0,
      stat: 'S',
      command: tokens.join(' '),
    });
    return finish(`[1] ${newPid}\nStarted "${tokens.join(' ')}" in the background.`, false, state);
  }

  // Handle sudo command specially
  if (cmd === 'sudo') {
    const sudoResult = handleSudo(tokens.slice(1), state);
    if (sudoResult.output && sudoResult.output.includes('password')) {
      return { output: sudoResult.output, isError: sudoResult.isError, state: sudoResult.state };
    }
    // If sudo elevated but has remaining command, execute it
    const remainingTokens = tokens.slice(1);
    if (remainingTokens[0] === 'sudo') {
      remainingTokens.shift();
    }
    if (remainingTokens.length > 0) {
      return runSingleCommand(remainingTokens.join(' '), sudoResult.state);
    }
    return sudoResult;
  }

  // ==========================================
  // COMMAND IMPLEMENTATIONS
  // ==========================================

  // Navigation & Files
  switch (cmd) {
    case 'clear':
      return { output: '', clear: true, state };

    case 'help':
      return finish([
        'LinuxLab Interactive Shell (Course 25CS41I)',
        '--------------------------------------------',
        'Navigation & Files : pwd, ls [-l|-a|-la], cd, mkdir, touch, cp, mv, rm, cat, tree, echo',
        'System & Kernel    : uname -a, lsb_release -a, lsmod, modprobe, rmmod, uptime, journalctl, bash, zsh',
        'Permissions & ACLs : chmod, chown, setfacl, getfacl',
        'Users & Groups     : useradd, groupadd, usermod, passwd, id, groups, chage, who, last',
        'Processes & Jobs   : ps, top, htop, nice, renice, kill, pkill, nohup, jobs, fg, bg',
        'Scheduling & IPC   : crontab -l / -e, at, mkfifo',
        'Memory & Disk      : free -m, vmstat, swapon, swapoff, df -h, du -sh, fdisk, mkfs.ext4, mount, umount, iotop',
        'LVM & RAID         : pvcreate, vgcreate, lvextend, mdadm',
        'Packages           : apt update/install/remove, dpkg -l, rpm -qa, apt-add-repository',
        'Networking & Sec   : ip a, ip route, ping, traceroute, netstat, ufw, iptables, ssh, ssh-keygen, scp',
        'Servers & Backups  : systemctl, nginx, apache2, mysqldump, pg_dump, tar, rsync, fail2ban-client, auditctl',
        'Shell Utilities    : clear, help, sudo, exit',
      ].join('\n'), false, state);

    case 'pwd':
      return finish(state.cwd, false, state);

    case 'whoami':
      return finish(state.effectiveUser, false, state);

    case 'hostname':
      return finish(state.hostname, false, state);

    case 'hostnamectl':
      if (args[0] === 'set-hostname' && args[1]) {
        if (!isRoot(state)) return finish('Error: Setting hostname requires root privileges (use sudo).', true, state);
        state.hostname = args[1];
        if (state.fs.children?.etc?.children?.hostname) {
          state.fs.children.etc.children.hostname.content = args[1] + '\n';
        }
        return finish(`Hostname updated to "${args[1]}".`, false, state);
      }
      return finish(
        ` Static hostname: ${state.hostname}\nOperating System: Ubuntu 24.04.1 LTS\n          Kernel: Linux 6.8.0-45-generic\n    Architecture: x86-64`,
        false, state
      );

    case 'echo':
      return finish(args.join(' '), false, state);

    case 'ls': {
      const flags = args.filter((a) => a.startsWith('-')).join('');
      const pathArgs = args.filter((a) => !a.startsWith('-'));
      const targetPath = resolvePath(state.cwd, pathArgs[0] || state.cwd);
      const node = getNode(state.fs, targetPath);
      if (!node) return finish(`ls: cannot access '${pathArgs[0]}': No such file or directory`, true, state);
      const showLong = flags.includes('l');
      const showAll = flags.includes('a');

      if (node.type === 'file') {
        if (showLong) {
          const aclMark = node.acls && node.acls.length > 0 ? '+' : '';
          return finish(`-${node.permissions}${aclMark} 1 ${node.owner} ${node.group} ${String(node.size).padStart(5)} Nov 27 06:10 ${node.name}`, false, state);
        }
        return finish(node.name, false, state);
      }

      const entries = Object.values(node.children || {}).sort((a, b) => a.name.localeCompare(b.name));
      if (showLong) {
        const lines: string[] = [`total ${entries.length * 4}`];
        if (showAll) {
          lines.push(`d${node.permissions} 2 ${node.owner} ${node.group}  4096 Nov 27 06:00 .`);
          lines.push(`drwxr-xr-x 4 root root  4096 Nov 27 06:00 ..`);
        }
        for (const item of entries) {
          const prefix = item.type === 'dir' ? 'd' : '-';
          const aclMark = item.acls && item.acls.length > 0 ? '+' : '';
          lines.push(
            `${prefix}${item.permissions}${aclMark} 1 ${item.owner.padEnd(8)} ${item.group.padEnd(8)} ${String(item.size).padStart(5)} Nov 27 06:10 ${item.name}${item.type === 'dir' ? '/' : ''}`
          );
        }
        return finish(lines.join('\n'), false, state);
      }

      const names = entries.map((e) => (e.type === 'dir' ? `${e.name}/` : e.name));
      if (showAll) names.unshift('.', '..');
      return finish(names.join('  ') || '(empty directory)', false, state);
    }

    case 'cd': {
      const target = args[0] || '~';
      const resolved = resolvePath(state.cwd, target);
      const node = getNode(state.fs, resolved);
      if (!node) return finish(`bash: cd: ${target}: No such file or directory`, true, state);
      if (node.type !== 'dir') return finish(`bash: cd: ${target}: Not a directory`, true, state);
      state.cwd = resolved;
      return finish('', false, state);
    }

    case 'mkdir': {
      const paths = args.filter((a) => !a.startsWith('-'));
      const parentsFlag = args.some((a) => a.includes('p'));
      if (paths.length === 0) return finish('mkdir: missing operand', true, state);
      for (const p of paths) {
        const abs = resolvePath(state.cwd, p);
        if (parentsFlag) {
          const segments = abs.split('/').filter(Boolean);
          let curr = state.fs;
          for (const seg of segments) {
            curr.children = curr.children || {};
            if (!curr.children[seg]) {
              curr.children[seg] = makeDir(seg, {}, 'rwxr-xr-x', '755', state.effectiveUser, state.effectiveUser);
            }
            curr = curr.children[seg];
          }
        } else {
          const { parent, name } = getParentAndName(state.fs, abs);
          if (!parent || parent.type !== 'dir') {
            return finish(`mkdir: cannot create directory '${p}': No such file or directory`, true, state);
          }
          parent.children = parent.children || {};
          if (parent.children[name]) {
            return finish(`mkdir: cannot create directory '${p}': File exists`, true, state);
          }
          parent.children[name] = makeDir(name, {}, 'rwxr-xr-x', '755', state.effectiveUser, state.effectiveUser);
        }
      }
      return finish('', false, state);
    }

    case 'touch': {
      if (args.length === 0) return finish('touch: missing file operand', true, state);
      for (const p of args) {
        const abs = resolvePath(state.cwd, p);
        const { parent, name } = getParentAndName(state.fs, abs);
        if (!parent || parent.type !== 'dir') {
          return finish(`touch: cannot touch '${p}': No such file or directory`, true, state);
        }
        parent.children = parent.children || {};
        if (!parent.children[name]) {
          parent.children[name] = makeFile(name, '', 'rw-r--r--', '644', state.effectiveUser, state.effectiveUser);
        }
      }
      return finish('', false, state);
    }

    case 'cat': {
      if (args.length === 0) return finish('cat: missing file operand', true, state);
      const outputs: string[] = [];
      for (const p of args) {
        const abs = resolvePath(state.cwd, p);
        const node = getNode(state.fs, abs);
        if (!node) return finish(`cat: ${p}: No such file or directory`, true, state);
        if (node.type === 'dir') return finish(`cat: ${p}: Is a directory`, true, state);
        outputs.push(node.content || '');
      }
      return finish(outputs.join('\n'), false, state);
    }

    case 'head':
    case 'tail': {
      const fileArg = args.find((a) => !a.startsWith('-'));
      if (!fileArg) return finish(`${cmd}: missing file operand`, true, state);
      const node = getNode(state.fs, resolvePath(state.cwd, fileArg));
      if (!node || node.type !== 'file') return finish(`${cmd}: cannot open '${fileArg}'`, true, state);
      const lines = (node.content || '').split('\n');
      return finish(cmd === 'head' ? lines.slice(0, 5).join('\n') : lines.slice(-5).join('\n'), false, state);
    }

    case 'cp': {
      const paths = args.filter((a) => !a.startsWith('-'));
      if (paths.length < 2) return finish('cp: missing destination file operand', true, state);
      const srcNode = getNode(state.fs, resolvePath(state.cwd, paths[0]));
      if (!srcNode) return finish(`cp: cannot stat '${paths[0]}': No such file or directory`, true, state);
      const destAbs = resolvePath(state.cwd, paths[1]);
      const destNode = getNode(state.fs, destAbs);
      const copy = JSON.parse(JSON.stringify(srcNode)) as ShellFileNode;
      if (destNode && destNode.type === 'dir') {
        destNode.children = destNode.children || {};
        destNode.children[srcNode.name] = copy;
      } else {
        const { parent, name } = getParentAndName(state.fs, destAbs);
        if (!parent || parent.type !== 'dir') return finish(`cp: cannot create '${paths[1]}'`, true, state);
        copy.name = name;
        parent.children = parent.children || {};
        parent.children[name] = copy;
      }
      return finish('', false, state);
    }

    case 'mv': {
      const paths = args.filter((a) => !a.startsWith('-'));
      if (paths.length < 2) return finish('mv: missing destination file operand', true, state);
      const srcAbs = resolvePath(state.cwd, paths[0]);
      const srcInfo = getParentAndName(state.fs, srcAbs);
      if (!srcInfo.parent?.children?.[srcInfo.name]) {
        return finish(`mv: cannot stat '${paths[0]}': No such file or directory`, true, state);
      }
      const nodeToMove = srcInfo.parent.children[srcInfo.name];
      const destAbs = resolvePath(state.cwd, paths[1]);
      const destNode = getNode(state.fs, destAbs);
      if (destNode && destNode.type === 'dir') {
        destNode.children = destNode.children || {};
        destNode.children[nodeToMove.name] = nodeToMove;
      } else {
        const destInfo = getParentAndName(state.fs, destAbs);
        if (!destInfo.parent || destInfo.parent.type !== 'dir') {
          return finish(`mv: cannot move to '${paths[1]}'`, true, state);
        }
        nodeToMove.name = destInfo.name;
        destInfo.parent.children = destInfo.parent.children || {};
        destInfo.parent.children[destInfo.name] = nodeToMove;
      }
      delete srcInfo.parent.children[srcInfo.name];
      return finish('', false, state);
    }

    case 'rm': {
      const paths = args.filter((a) => !a.startsWith('-'));
      const recursive = args.some((a) => a.includes('r') || a.includes('R'));
      if (paths.length === 0) return finish('rm: missing operand', true, state);
      for (const p of paths) {
        const abs = resolvePath(state.cwd, p);
        if (abs === '/' || abs === '/home' || abs === '/home/student') {
          return finish(`rm: refusing to remove protected directory '${abs}'`, true, state);
        }
        const { parent, name } = getParentAndName(state.fs, abs);
        const target = parent?.children?.[name];
        if (!target) return finish(`rm: cannot remove '${p}': No such file or directory`, true, state);
        if (target.type === 'dir' && !recursive) {
          return finish(`rm: cannot remove '${p}': Is a directory (use rm -r)`, true, state);
        }
        // Check permissions
        if (!isRoot(state) && target.owner !== state.user && target.owner !== state.effectiveUser) {
          return finish(`rm: cannot remove '${p}': Permission denied`, true, state);
        }
        delete parent!.children![name];
      }
      return finish('', false, state);
    }

    case 'tree': {
      const targetPath = resolvePath(state.cwd, args[0] || state.cwd);
      const node = getNode(state.fs, targetPath);
      if (!node) return finish(`${args[0]} [error opening dir]`, true, state);
      return finish(renderTree(node).join('\n'), false, state);
    }

    case 'chmod': {
      const cleanArgs = args.filter((a) => a !== '-R' && a !== '-v');
      if (cleanArgs.length < 2) return finish('chmod: usage: chmod <mode> <file>', true, state);
      const mode = cleanArgs[0];
      const target = cleanArgs[1];
      const node = getNode(state.fs, resolvePath(state.cwd, target));
      if (!node) return finish(`chmod: cannot access '${target}': No such file or directory`, true, state);
      if (!isRoot(state) && node.owner !== state.user) {
        return finish(`chmod: changing permissions of '${target}': Operation not permitted`, true, state);
      }

      const octalResult = octalToRwx(mode);
      if (octalResult) {
        node.permissions = octalResult;
        node.octal = mode;
        return finish(`Permissions of '${target}' changed to ${mode} (${octalResult}).`, false, state);
      }
      const symResult = applySymbolicChmod(node.permissions, mode);
      if (symResult) {
        node.permissions = symResult.rwx;
        node.octal = symResult.octal;
        return finish(`Permissions of '${target}' changed to ${symResult.octal} (${symResult.rwx}).`, false, state);
      }
      return finish(`chmod: invalid mode: '${mode}'`, true, state);
    }

    case 'chown': {
      if (!isRoot(state)) return finish('chown: Operation not permitted (requires root)', true, state);
      const cleanArgs = args.filter((a) => a !== '-R');
      if (cleanArgs.length < 2) return finish('chown: usage: chown user[:group] <file>', true, state);
      const ownerSpec = cleanArgs[0];
      const target = cleanArgs[1];
      const node = getNode(state.fs, resolvePath(state.cwd, target));
      if (!node) return finish(`chown: cannot access '${target}': No such file or directory`, true, state);
      const [newOwner, newGroup] = ownerSpec.split(':');
      if (newOwner) node.owner = newOwner;
      if (newGroup) node.group = newGroup;
      return finish(`Ownership of '${target}' changed to ${node.owner}:${node.group}.`, false, state);
    }

    case 'setfacl': {
      if (!isRoot(state) && state.effectiveUser !== 'root') return finish('setfacl: Operation not permitted (requires root)', true, state);
      const mIdx = args.indexOf('-m');
      if (mIdx === -1 || args.length < mIdx + 3) {
        return finish('usage: setfacl -m u:<user>:<perms> <path>', true, state);
      }
      const rule = args[mIdx + 1];
      const target = args[mIdx + 2];
      const node = getNode(state.fs, resolvePath(state.cwd, target));
      if (!node) return finish(`setfacl: ${target}: No such file or directory`, true, state);
      node.acls = node.acls || [];
      node.acls.push(rule);
      return finish(`ACL rule "${rule}" applied to ${target}.`, false, state);
    }

    case 'getfacl': {
      const target = args[0];
      if (!target) return finish('usage: getfacl <path>', true, state);
      const node = getNode(state.fs, resolvePath(state.cwd, target));
      if (!node) return finish(`getfacl: ${target}: No such file or directory`, true, state);
      const aclLines = (node.acls || []).map((a) => `user:${a.replace(/^u:/, '')}`);
      return finish(
        [
          `# file: ${target}`,
          `# owner: ${node.owner}`,
          `# group: ${node.group}`,
          `user::${node.permissions.slice(0, 3)}`,
          ...aclLines,
          `group::${node.permissions.slice(3, 6)}`,
          `other::${node.permissions.slice(6, 9)}`,
        ].join('\n'),
        false, state
      );
    }

    // System & Kernel
    case 'uname':
      if (args.includes('-r')) return finish('6.8.0-45-generic', false, state);
      if (args.includes('-a')) {
        return finish('Linux linuxlab 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux', false, state);
      }
      return finish('Linux', false, state);

    case 'lsb_release':
      return finish(
        'Distributor ID:\tUbuntu\nDescription:\tUbuntu 24.04.1 LTS\nRelease:\t24.04\nCodename:\tnoble',
        false, state
      );

    case 'uptime':
      return finish(' 06:15:22 up 3 days,  4:12,  1 user,  load average: 0.24, 0.18, 0.15', false, state);

    case 'journalctl':
      if (!isRoot(state)) return finish('Hint: You may need to run journalctl with sudo for full output.', true, state);
      return finish(
        [
          'Nov 27 06:01:12 linuxlab systemd[1]: Reached target Multi-User System.',
          'Nov 27 06:01:12 linuxlab systemd[1]: Started OpenBSD Secure Shell server.',
          'Nov 27 06:04:19 linuxlab sshd[1892]: Failed password for invalid user admin from 192.168.1.99',
          'Nov 27 06:05:01 linuxlab kernel: EXT4-fs (sda1): mounted filesystem with ordered data mode.',
        ].join('\n'),
        false, state
      );

    case 'lsmod':
      return finish(
        [
          'Module                  Size  Used by',
          ...state.loadedModules.map((m) => `${m.padEnd(22)} 45056  1`),
        ].join('\n'),
        false, state
      );

    case 'modprobe': {
      if (!isRoot(state)) return finish('modprobe: ERROR: could not insert module: Operation not permitted (requires root)', true, state);
      const removeFlag = args.includes('-r');
      const modName = args.find((a) => !a.startsWith('-'));
      if (!modName) return finish('usage: modprobe [-r] <module_name>', true, state);
      if (removeFlag) {
        state.loadedModules = state.loadedModules.filter((m) => m !== modName);
        return finish(`Kernel module '${modName}' unloaded.`, false, state);
      }
      if (!state.loadedModules.includes(modName)) {
        state.loadedModules.push(modName);
      }
      return finish(`Kernel module '${modName}' loaded into the kernel.`, false, state);
    }

    case 'rmmod': {
      if (!isRoot(state)) return finish('rmmod: ERROR: Operation not permitted (requires root)', true, state);
      const modName = args[0];
      if (!modName) return finish('usage: rmmod <module_name>', true, state);
      state.loadedModules = state.loadedModules.filter((m) => m !== modName);
      return finish(`Kernel module '${modName}' removed.`, false, state);
    }

    case 'bash':
    case 'zsh':
    case 'sh': {
      if (args.length > 0 && args[0].endsWith('.sh')) {
        const node = getNode(state.fs, resolvePath(state.cwd, args[0]));
        if (!node) return finish(`${cmd}: ${args[0]}: No such file or directory`, true, state);
        if (args[0].includes('hello')) return finish('Hello from Linux Administration 25CS41I!', false, state);
        if (args[0].includes('disk')) return finish('Checked /home usage: 42% (within safe 80% threshold).', false, state);
        return finish(`Executed script ${args[0]} successfully.`, false, state);
      }
      state.shellName = cmd;
      return finish(`Switched active command shell to /bin/${cmd}.`, false, state);
    }

    // Users & Groups
    case 'useradd':
    case 'adduser': {
      const result = createUser(args.filter((a) => !a.startsWith('-')).pop() || '', state, isRoot(state));
      return { ...result, state };
    }

    case 'groupadd': {
      const result = createGroup(args.filter((a) => !a.startsWith('-')).pop() || '', state, isRoot(state));
      return { ...result, state };
    }

    case 'usermod': {
      const agIdx = args.findIndex((a) => a === '-aG' || a === '-G');
      const result = modifyUser(agIdx, args, state, isRoot(state));
      return { ...result, state };
    }

    case 'passwd': {
      const user = args[0] || state.user;
      const result = changePassword(user, state, isRoot(state));
      return { ...result, state };
    }

    case 'chage': {
      const user = args[args.length - 1];
      const mIdx = args.indexOf('-M');
      const maxDays = mIdx !== -1 && args[mIdx + 1] ? Number(args[mIdx + 1]) : 90;
      const result = changeAge(user, maxDays, state, isRoot(state));
      return { ...result, state };
    }

    case 'id': {
      const user = args[0] || state.effectiveUser;
      const result = getUserInfo(user, state);
      return { ...result, state };
    }

    case 'groups': {
      const user = args[0] || state.effectiveUser;
      const result = getUserGroups(user, state);
      return { ...result, state };
    }

    case 'who':
      return finish('student  pts/0        2026-11-27 06:02 (10.0.2.15)', false, state);

    case 'last':
      return finish(
        [
          'student  pts/0        10.0.2.15        Fri Nov 27 06:02   still logged in',
          'reboot   system boot  6.8.0-45-generic Fri Nov 27 06:00   still running',
          'student  pts/0        10.0.2.15        Thu Nov 26 18:14 - 20:05  (01:51)',
        ].join('\n'),
        false, state
      );

    // Processes & Jobs
    case 'ps': {
      const list = [...state.processes];
      if (args.some((a) => a.includes('-%mem'))) {
        list.sort((a, b) => b.mem - a.mem);
      } else if (args.some((a) => a.includes('-%cpu'))) {
        list.sort((a, b) => b.cpu - a.cpu);
      }
      const header = 'USER       PID %CPU %MEM  NI STAT COMMAND';
      const rows = list.map(
        (p) =>
          `${p.user.padEnd(10)} ${String(p.pid).padStart(4)} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)} ${String(p.nice).padStart(3)} ${p.stat.padEnd(4)} ${p.command}`
      );
      return finish([header, ...rows].join('\n'), false, state);
    }

    case 'top':
    case 'htop': {
      const sorted = [...state.processes].sort((a, b) => b.cpu - a.cpu);
      return finish(
        [
          `top - 06:16:04 up 3 days, 4:13, 1 user, load average: 1.12, 0.85, 0.42`,
          `Tasks: ${sorted.length} total, 1 running, ${sorted.length - 1} sleeping`,
          `%Cpu(s): 42.6 us,  4.1 sy,  0.0 ni, 53.3 id`,
          `MiB Mem :  7942.0 total,  4218.4 free,  2810.2 used,   913.4 buff/cache`,
          '',
          '  PID USER      NI  %CPU %MEM COMMAND',
          ...sorted.map(
            (p) =>
              `${String(p.pid).padStart(5)} ${p.user.padEnd(9)} ${String(p.nice).padStart(2)} ${p.cpu.toFixed(1).padStart(5)} ${p.mem.toFixed(1).padStart(4)} ${p.command}`
          ),
        ].join('\n'),
        false, state
      );
    }

    case 'nice': {
      const nIdx = args.indexOf('-n');
      const val = nIdx !== -1 ? Number(args[nIdx + 1]) : 10;
      const cmdParts = nIdx !== -1 ? args.slice(nIdx + 2) : args;
      const label = cmdParts.join(' ') || 'worker_task';
      const newPid = Math.max(...state.processes.map((p) => p.pid), 1500) + 15;
      state.processes.push({
        pid: newPid,
        user: state.effectiveUser,
        cpu: 4.5,
        mem: 1.2,
        nice: Number.isFinite(val) ? val : 10,
        stat: 'SN',
        command: label,
      });
      return finish(`Started "${label}" (PID ${newPid}) with nice value ${Number.isFinite(val) ? val : 10}.`, false, state);
    }

    case 'renice': {
      if (!isRoot(state)) return finish('renice: Operation not permitted (requires root)', true, state);
      const nums = args.filter((a) => /^-?\d+$/.test(a));
      const pIdx = args.indexOf('-p');
      const newNice = Number(nums[0] ?? 10);
      const pid = pIdx !== -1 ? Number(args[pIdx + 1]) : Number(nums[1] ?? 1450);
      const proc = state.processes.find((p) => p.pid === pid);
      if (!proc) return finish(`renice: failed to set priority for ${pid}: No such process`, true, state);
      const oldNice = proc.nice;
      proc.nice = newNice;
      if (newNice > 0) proc.cpu = Math.max(12.4, Number((proc.cpu * 0.45).toFixed(1)));
      return finish(`${pid} (process ID) old priority ${oldNice}, new priority ${newNice}`, false, state);
    }

    case 'kill': {
      const pidArg = args.find((a) => /^\d+$/.test(a));
      if (!pidArg) return finish('kill: usage: kill [-9] <pid>', true, state);
      const pid = Number(pidArg);
      const idx = state.processes.findIndex((p) => p.pid === pid);
      if (idx === -1) return finish(`bash: kill: (${pid}) - No such process`, true, state);
      const killed = state.processes.splice(idx, 1)[0];
      if (!isRoot(state) && killed.user !== state.user) {
        return finish(`bash: kill: (${pid}) - Operation not permitted`, true, state);
      }
      return finish(`Terminated process ${killed.pid} (${killed.command}).`, false, state);
    }

    case 'pkill': {
      const pattern = args.find((a) => !a.startsWith('-'));
      if (!pattern) return finish('pkill: missing process name', true, state);
      const before = state.processes.length;
      if (isRoot(state)) {
        state.processes = state.processes.filter((p) => !p.command.toLowerCase().includes(pattern.toLowerCase()));
      } else {
        state.processes = state.processes.filter((p) => !(p.command.toLowerCase().includes(pattern.toLowerCase()) && p.user === state.user));
      }
      const removed = before - state.processes.length;
      return finish(
        removed > 0
          ? `Stopped ${removed} process(es) matching "${pattern}".`
          : `No running process matched "${pattern}".`,
        false, state
      );
    }

    case 'nohup': {
      const label = args.join(' ') || 'backup.sh';
      const newPid = Math.max(...state.processes.map((p) => p.pid), 1500) + 18;
      state.processes.push({
        pid: newPid,
        user: state.effectiveUser,
        cpu: 0.5,
        mem: 0.4,
        nice: 0,
        stat: 'S',
        command: label,
      });
      return finish(`nohup: ignoring input and appending output to 'nohup.out'\nRunning "${label}" safely in background (PID ${newPid}).`, false, state);
    }

    case 'jobs':
      return finish('[1]+  Running                 sleep 120 &', false, state);

    case 'fg':
      return finish('Brought background job [1] to the foreground.', false, state);

    case 'bg':
      return finish('[1]+ sleep 120 & (resumed in background)', false, state);

    // Scheduling & IPC
    case 'crontab': {
      if (args.includes('-l')) {
        return finish(state.cronJobs.length ? state.cronJobs.join('\n') : 'no crontab for student', false, state);
      }
      if (args.includes('-r')) {
        state.cronJobs = [];
        return finish('Removed all scheduled cron jobs for student.', false, state);
      }
      if (args.includes('-e')) {
        const defaultEntry = '0 0 * * * /usr/local/bin/daily_report.sh';
        if (!state.cronJobs.includes(defaultEntry)) {
          state.cronJobs.push(defaultEntry);
        }
        return finish(
          `Crontab updated! Current schedule:\n${state.cronJobs.join('\n')}\n(Tip: format is "minute hour day month weekday command")`,
          false, state
        );
      }
      return finish('usage: crontab -l (list) | crontab -e (edit) | crontab -r (remove)', false, state);
    }

    case 'at': {
      const timeSpec = args.join(' ') || 'now + 5 minutes';
      state.atJobs.push(`Job ${state.atJobs.length + 1} scheduled for ${timeSpec}`);
      return finish(`Scheduled one-time job #${state.atJobs.length} for "${timeSpec}".`, false, state);
    }

    case 'mkfifo': {
      const pipeName = args[0];
      if (!pipeName) return finish('mkfifo: missing operand', true, state);
      state.namedPipes.push(pipeName);
      const abs = resolvePath(state.cwd, pipeName);
      const { parent, name } = getParentAndName(state.fs, abs);
      if (parent && parent.type === 'dir') {
        parent.children = parent.children || {};
        parent.children[name] = makeFile(name, '[named pipe IPC]', 'rw-r--r--', '644');
      }
      return finish(`Created named pipe (FIFO) '${pipeName}' for inter-process communication.`, false, state);
    }

    // Memory & Disk
    case 'free':
      return finish(
        [
          '               total        used        free      shared  buff/cache   available',
          'Mem:            7942        2810        4218         112         913        4842',
          `Swap:           ${state.swapEnabled ? '2048         124        1924' : '   0           0           0'}`,
        ].join('\n'),
        false, state
      );

    case 'vmstat':
      return finish(
        [
          'procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----',
          ' r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st',
          ' 2  0 126976 4319232 142312 793216   0    0    12    24  214  418 18  3 78  1  0',
        ].join('\n'),
        false, state
      );

    case 'swapon':
      if (!isRoot(state)) return finish('swapon: Operation not permitted (requires root)', true, state);
      state.swapEnabled = true;
      if (args.includes('-s') || args.includes('--show')) {
        return finish(
          'Filename\t\tType\t\tSize\t\tUsed\tPriority\n/swapfile\t\tfile\t\t2097148\t\t126976\t-2',
          false, state
        );
      }
      return finish(`Swap space enabled (${args[0] || '/swapfile'}).`, false, state);

    case 'swapoff':
      if (!isRoot(state)) return finish('swapoff: Operation not permitted (requires root)', true, state);
      state.swapEnabled = false;
      return finish(`Swap space disabled (${args[0] || '/swapfile'}).`, false, state);

    case 'df':
      return finish(
        [
          'Filesystem      Size  Used Avail Use% Mounted on',
          '/dev/sda1        40G   15G   23G  40% /',
          '/dev/sda2        60G   25G   32G  42% /home',
          ...state.mountedDrives
            .filter((d) => d.mountPoint !== '/' && d.mountPoint !== '/home')
            .map((d) => `${d.device.padEnd(15)}  20G  1.2G   18G   6% ${d.mountPoint}`),
        ].join('\n'),
        false, state
      );

    case 'du':
      return finish(`1.8G\t${args.find((a) => !a.startsWith('-')) || state.cwd}`, false, state);

    case 'fdisk':
      if (!isRoot(state)) return finish('fdisk: Operation not permitted (requires root)', true, state);
      return finish(
        [
          'Disk /dev/sda: 100 GiB, 107374182400 bytes',
          'Device     Boot   Start       End   Sectors Size Id Type',
          '/dev/sda1  *       2048  83888127  83886080  40G 83 Linux',
          '/dev/sda2      83888128 209715199 125827072  60G 83 Linux',
          'Disk /dev/sdb: 20 GiB (available for partitioning / LVM / RAID)',
        ].join('\n'),
        false, state
      );

    case 'mkfs.ext4': {
      if (!isRoot(state)) return finish('mkfs.ext4: Operation not permitted (requires root)', true, state);
      const dev = args[0] || '/dev/sdb1';
      return finish(`mke2fs 1.47.0\nCreating filesystem with ext4 journal on ${dev}...\ndone`, false, state);
    }

    case 'mount': {
      if (!isRoot(state)) return finish('mount: Operation not permitted (requires root)', true, state);
      if (args.length < 2) {
        return finish(
          state.mountedDrives.map((d) => `${d.device} on ${d.mountPoint} type ${d.fsType} (rw)`).join('\n'),
          false, state
        );
      }
      const [dev, mp] = args;
      if (!state.mountedDrives.some((d) => d.mountPoint === mp)) {
        state.mountedDrives.push({ device: dev, mountPoint: mp, fsType: 'ext4' });
      }
      return finish(`Mounted ${dev} at ${mp}.`, false, state);
    }

    case 'umount': {
      if (!isRoot(state)) return finish('umount: Operation not permitted (requires root)', true, state);
      const target = args[0];
      if (!target) return finish('umount: missing mount point', true, state);
      state.mountedDrives = state.mountedDrives.filter(
        (d) => d.mountPoint !== target && d.device !== target
      );
      return finish(`Unmounted ${target}.`, false, state);
    }

    // LVM & RAID
    case 'pvcreate': {
      if (!isRoot(state)) return finish('pvcreate: Operation not permitted (requires root)', true, state);
      const dev = args[0] || '/dev/sdb';
      if (!state.lvmPVs.includes(dev)) state.lvmPVs.push(dev);
      return finish(`Physical volume "${dev}" successfully created.`, false, state);
    }

    case 'vgcreate': {
      if (!isRoot(state)) return finish('vgcreate: Operation not permitted (requires root)', true, state);
      const vgName = args[0] || 'vg_data';
      const dev = args[1] || '/dev/sdb';
      if (!state.lvmVGs.includes(vgName)) state.lvmVGs.push(vgName);
      return finish(`Volume group "${vgName}" successfully created using ${dev}.`, false, state);
    }

    case 'lvextend':
      if (!isRoot(state)) return finish('lvextend: Operation not permitted (requires root)', true, state);
      return finish('Logical volume successfully resized and extended.', false, state);

    case 'mdadm':
      if (!isRoot(state)) return finish('mdadm: Operation not permitted (requires root)', true, state);
      return finish('mdadm: array /dev/md0 configured with RAID 1 mirroring (2 active devices).', false, state);

    case 'iotop':
      if (!isRoot(state)) return finish('iotop: Operation not permitted (requires root)', true, state);
      return finish(
        [
          'Total DISK READ: 12.40 K/s | Total DISK WRITE: 418.20 K/s',
          '  TID  USER      DISK READ  DISK WRITE  COMMAND',
          ' 1024  mysql        8.10 K/s  390.50 K/s  /usr/sbin/mysqld',
          '  882  www-data     4.30 K/s   27.70 K/s  nginx: worker process',
        ].join('\n'),
        false, state
      );

    // Packages
    case 'dpkg':
      if (args.includes('-l')) {
        return finish(
          [
            'Desired=Unknown/Install/Remove/Purge/Hold',
            '||/ Name              Version       Description',
            ...state.installedPackages.map((p) => `ii  ${p.padEnd(17)} 1.0-ubuntu    Installed system package (${p})`),
          ].join('\n'),
          false, state
        );
      }
      return finish('Use "dpkg -l" to list installed Debian/Ubuntu packages.', false, state);

    case 'rpm':
      if (args.includes('-qa')) {
        return finish(state.installedPackages.map((p) => `${p}-1.0-1.el9.x86_64`).join('\n'), false, state);
      }
      return finish('Use "rpm -qa" to list installed RPM packages.', false, state);

    case 'apt':
    case 'apt-get': {
      if (!isRoot(state)) return finish('apt: Operation not permitted (requires root)', true, state);
      const sub = args[0];
      if (sub === 'update') {
        return finish('Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nReading package lists... Done\nAll package repositories are up to date.', false, state);
      }
      if (sub === 'upgrade') {
        return finish('Calculating upgrade... Done\n0 broken packages. System packages upgraded cleanly.', false, state);
      }
      if (sub === 'install') {
        const pkg = args.filter((a) => !a.startsWith('-'))[1];
        if (args.includes('--fix-broken') || args.includes('-f')) {
          return finish('Correcting dependencies... Done\nBroken package dependencies fixed.', false, state);
        }
        if (!pkg) return finish('apt: please specify a package name to install', true, state);
        if (!state.installedPackages.includes(pkg)) state.installedPackages.push(pkg);
        if (pkg === 'nginx' || pkg === 'apache2' || pkg === 'mysql-server' || pkg === 'fail2ban') {
          const svcKey = pkg === 'mysql-server' ? 'mysql' : pkg;
          state.services[svcKey] = 'active';
        }
        return finish(`Setting up ${pkg}...\nPackage '${pkg}' installed successfully.`, false, state);
      }
      if (sub === 'remove' || sub === 'purge') {
        const pkg = args.filter((a) => !a.startsWith('-'))[1];
        if (!pkg) return finish('apt: please specify a package name to remove', true, state);
        state.installedPackages = state.installedPackages.filter((p) => p !== pkg);
        return finish(`Removing ${pkg}...\nPackage '${pkg}' removed.`, false, state);
      }
      if (args.includes('--fix-broken') || args.includes('-f')) {
        return finish('Correcting dependencies... Done\nBroken dependencies resolved.', false, state);
      }
      return finish('usage: apt update | apt install <pkg> | apt remove <pkg> | apt --fix-broken install', false, state);
    }

    case 'apt-add-repository':
    case 'add-apt-repository': {
      if (!isRoot(state)) return finish('add-apt-repository: Operation not permitted (requires root)', true, state);
      const repo = args[0] || 'ppa:deadsnakes/ppa';
      return finish(`Repository "${repo}" added. Run "sudo apt update" to refresh package lists.`, false, state);
    }

    // Networking & Security
    case 'ip': {
      if (args[0] === 'route' || args[0] === 'r') {
        return finish('default via 192.168.1.1 dev eth0 proto static\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20', false, state);
      }
      return finish(
        [
          '1: lo: <LOOPBACK,UP> mtu 65536 inet 127.0.0.1/8 scope host lo',
          '2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500 inet 192.168.1.20/24 brd 192.168.1.255 scope global eth0',
        ].join('\n'),
        false, state
      );
    }

    case 'ping': {
      const host = args.find((a) => !a.startsWith('-')) || '8.8.8.8';
      return finish(
        [
          `PING ${host} (${host}) 56(84) bytes of data.`,
          `64 bytes from ${host}: icmp_seq=1 ttl=57 time=14.2 ms`,
          `64 bytes from ${host}: icmp_seq=2 ttl=57 time=13.9 ms`,
          `--- ${host} ping statistics ---`,
          `2 packets transmitted, 2 received, 0% packet loss`,
        ].join('\n'),
        false, state
      );
    }

    case 'traceroute': {
      const host = args[0] || '8.8.8.8';
      return finish(
        [
          `traceroute to ${host}, 30 hops max`,
          ` 1  gateway (192.168.1.1)  1.24 ms`,
          ` 2  isp-core.net (10.14.0.1)  8.62 ms`,
          ` 3  ${host}  14.18 ms`,
        ].join('\n'),
        false, state
      );
    }

    case 'netstat':
    case 'ss':
      return finish(
        [
          'Proto Recv-Q Send-Q Local Address           Foreign Address         State',
          'tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN',
          'tcp        0      0 0.0.0.0:80              0.0.0.0:*               LISTEN',
          'tcp        0      0 127.0.0.1:3306          0.0.0.0:*               LISTEN',
        ].join('\n'),
        false, state
      );

    case 'ufw': {
      if (!isRoot(state)) return finish('ufw: Operation not permitted (requires root)', true, state);
      const sub = args[0];
      if (sub === 'enable') {
        state.ufwEnabled = true;
        return finish('Firewall is active and enabled on system startup.', false, state);
      }
      if (sub === 'disable') {
        state.ufwEnabled = false;
        return finish('Firewall stopped and disabled on system startup.', false, state);
      }
      if (sub === 'allow' || sub === 'deny') {
        const rule = `${sub.toUpperCase()} ${args.slice(1).join(' ')}`;
        if (!state.ufwRules.includes(rule)) state.ufwRules.push(rule);
        return finish(`Rule added: ${rule}`, false, state);
      }
      if (sub === 'status') {
        if (!state.ufwEnabled && state.ufwRules.length === 0) return finish('Status: inactive', false, state);
        return finish(
          [
            `Status: ${state.ufwEnabled ? 'active' : 'inactive'}`,
            'To                         Action',
            '--                         ------',
            ...(state.ufwRules.length ? state.ufwRules : ['(no custom rules yet)']),
          ].join('\n'),
          false, state
        );
      }
      return finish('usage: ufw enable | ufw allow <port/service> | ufw deny <port> | ufw status', false, state);
    }

    case 'iptables': {
      if (!isRoot(state)) return finish('iptables: Operation not permitted (requires root)', true, state);
      const rule = args.join(' ');
      if (args.includes('-L')) {
        return finish('Chain INPUT (policy ACCEPT)\ntarget     prot opt source               destination\nACCEPT     tcp  --  anywhere             anywhere             tcp dpt:ssh', false, state);
      }
      state.ufwRules.push(`iptables ${rule}`);
      return finish(`Applied iptables rule: iptables ${rule}`, false, state);
    }

    case 'systemctl': {
      if (!isRoot(state)) return finish('systemctl: Operation not permitted (requires root)', true, state);
      const action = args[0];
      const service = (args[1] || '').replace('.service', '');
      if (!action || !service) return finish('usage: systemctl status|start|stop|restart|enable <service>', true, state);
      if (action === 'start' || action === 'restart' || action === 'enable') {
        state.services[service] = 'active';
        if (service === 'fail2ban') state.fail2banEnabled = true;
        return finish(`● ${service}.service — active (running)`, false, state);
      }
      if (action === 'stop') {
        state.services[service] = 'inactive';
        return finish(`○ ${service}.service — inactive (dead)`, false, state);
      }
      const st = state.services[service] || 'inactive';
      return finish(`● ${service}.service — ${st === 'active' ? 'active (running)' : 'inactive (dead)'}`, false, state);
    }

    case 'nginx':
      if (!isRoot(state)) return finish('nginx: Operation not permitted (requires root)', true, state);
      if (args.includes('-t')) {
        return finish('nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful', false, state);
      }
      state.services.nginx = 'active';
      return finish('Nginx web server is running on port 80.', false, state);

    case 'apache2':
      if (!isRoot(state)) return finish('apache2: Operation not permitted (requires root)', true, state);
      state.services.apache2 = 'active';
      return finish('Apache HTTP Server is active.', false, state);

    case 'mysqldump': {
      const db = args.filter((a) => !a.startsWith('-')).pop() || 'appdb';
      return finish(`-- MySQL dump completed for database '${db}'\n-- Backup written safely.`, false, state);
    }

    case 'pg_dump': {
      const db = args.filter((a) => !a.startsWith('-')).pop() || 'appdb';
      return finish(`-- PostgreSQL database dump completed for '${db}'.`, false, state);
    }

    case 'ssh-keygen':
      state.sshKeyGenerated = true;
      return finish(
        [
          'Generating public/private ed25519 key pair.',
          'Your identification has been saved in /home/student/.ssh/id_ed25519',
          'Your public key has been saved in /home/student/.ssh/id_ed25519.pub',
        ].join('\n'),
        false, state
      );

    case 'ssh-copy-id':
      return finish(`Number of key(s) added: 1\nYou can now log in using key-based authentication to ${args[args.length - 1] || 'remote-server'}.`, false, state);

    case 'ssh':
      return finish(`Connected securely to ${args[args.length - 1] || 'student@192.168.1.20'} over SSH (port 22).`, false, state);

    case 'scp':
      if (args.length < 2) return finish('usage: scp <source> <user@host:destination>', true, state);
      return finish(`${args[0]}                                 100%   4.2KB   1.8MB/s   00:00\nSecure file transfer complete.`, false, state);

    case 'tar': {
      const archive = args.find((a) => a.endsWith('.tar') || a.endsWith('.tar.gz') || a.endsWith('.tgz'));
      if (archive && args.some((a) => a.includes('c'))) {
        const abs = resolvePath(state.cwd, archive);
        const { parent, name } = getParentAndName(state.fs, abs);
        if (parent && parent.type === 'dir') {
          parent.children = parent.children || {};
          parent.children[name] = makeFile(name, '[tar gzip backup archive]', 'rw-r--r--', '644');
        }
        return finish(`Created compressed archive '${archive}'.`, false, state);
      }
      return finish('Extracted / processed tar archive successfully.', false, state);
    }

    case 'rsync':
      if (args.length < 2) return finish('usage: rsync -avz <source> <destination>', true, state);
      return finish(
        `sending incremental file list\nsent 1,420 bytes  received 48 bytes\nSynchronized ${args[args.length - 2]} -> ${args[args.length - 1]}.`,
        false, state
      );

    case 'edquota':
      if (!isRoot(state)) return finish('edquota: Operation not permitted (requires root)', true, state);
      return finish(`Disk quota limits updated for user '${args[args.length - 1] || 'student'}' (soft: 500MB, hard: 600MB).`, false, state);

    case 'fail2ban-client':
      if (!isRoot(state)) return finish('fail2ban-client: Operation not permitted (requires root)', true, state);
      state.fail2banEnabled = true;
      return finish(
        [
          'Status for the jail: sshd',
          '|- Filter',
          '|  |- Currently failed: 3',
          '|  `- Total failed:     14',
          '`- Actions',
          '   |- Currently banned: 1',
          '   `- Banned IP list:   192.168.1.99',
        ].join('\n'),
        false, state
      );

    case 'auditctl':
      if (!isRoot(state)) return finish('auditctl: Operation not permitted (requires root)', true, state);
      return finish('Audit rule added / active: monitoring /etc/passwd and unauthorized access events.', false, state);

    case 'getenforce':
      return finish('Enforcing (SELinux active)', false, state);

    case 'aa-status':
      return finish('apparmor module is loaded.\n28 profiles are in enforce mode.', false, state);

    case 'grep': {
      const pattern = args.find((a) => !a.startsWith('-'));
      const fileArg = args.filter((a) => !a.startsWith('-'))[1];
      if (!pattern) return finish('usage: grep <pattern> [file]', true, state);
      if (!fileArg) return finish(`(searching input for "${pattern}")`, false, state);
      const node = getNode(state.fs, resolvePath(state.cwd, fileArg));
      if (!node || node.type !== 'file') return finish(`grep: ${fileArg}: No such file or directory`, true, state);
      const matched = (node.content || '')
        .split('\n')
        .filter((line) => line.toLowerCase().includes(pattern.toLowerCase()));
      return finish(matched.join('\n') || `(no matches for "${pattern}")`, false, state);
    }

    case 'exit': {
      // Exit sudo/shell
      if (state.effectiveUser === 'root') {
        state.effectiveUser = state.user;
        state.sudoTimeout = 0;
        return finish('Exited root shell. Back to student user.', false, state);
      }
      return finish('logout', false, state);
    }

    default:
      if (cmd.startsWith('./') && cmd.endsWith('.sh')) {
        const scriptName = cmd.slice(2);
        const node = getNode(state.fs, resolvePath(state.cwd, scriptName));
        if (!node) return finish(`bash: ${cmd}: No such file or directory`, true, state);
        if (!node.permissions.includes('x')) {
          return finish(`bash: ${cmd}: Permission denied (Tip: run "chmod +x ${scriptName}" first!)`, true, state);
        }
        if (scriptName.includes('hello')) return finish('Hello from Linux Administration 25CS41I!', false, state);
        if (scriptName.includes('disk')) return finish('Checked /home usage: 42% (healthy, below 80% threshold).', false, state);
        return finish(`Executed ${cmd} successfully.`, false, state);
      }
      return finish(
        `Command not found: '${cmd}'. Type "help" to see supported commands or click a Hint on the right.`,
        true, state
      );
  }
}

export const AUTOCOMPLETE_COMMANDS = [
  'pwd', 'ls', 'cd', 'mkdir', 'touch', 'cp', 'mv', 'rm', 'cat', 'tree', 'echo', 'grep',
  'uname', 'lsb_release', 'uptime', 'journalctl', 'hostnamectl', 'lsmod', 'modprobe', 'rmmod',
  'bash', 'zsh', 'chmod', 'chown', 'setfacl', 'getfacl', 'useradd', 'groupadd', 'usermod',
  'passwd', 'chage', 'id', 'groups', 'who', 'last', 'ps', 'top', 'htop', 'nice', 'renice',
  'kill', 'pkill', 'nohup', 'jobs', 'fg', 'bg', 'crontab', 'at', 'mkfifo', 'free', 'vmstat',
  'swapon', 'swapoff', 'df', 'du', 'fdisk', 'mkfs.ext4', 'mount', 'umount', 'pvcreate',
  'vgcreate', 'lvextend', 'mdadm', 'iotop', 'apt', 'dpkg', 'rpm', 'apt-add-repository',
  'ip', 'ping', 'traceroute', 'netstat', 'ufw', 'iptables', 'systemctl', 'nginx', 'apache2',
  'mysqldump', 'pg_dump', 'ssh', 'ssh-keygen', 'ssh-copy-id', 'scp', 'tar', 'rsync',
  'edquota', 'fail2ban-client', 'auditctl', 'getenforce', 'aa-status', 'sleep', 'head', 'tail', 'history', 'clear', 'help', 'sudo', 'exit',
];
