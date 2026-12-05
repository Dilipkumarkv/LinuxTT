import { ShellFileNode, ShellState } from '../types';

export interface CommandResult {
  output: string;
  isError?: boolean;
  clear?: boolean;
  state: ShellState;
}

function makeFile(
  name: string,
  content: string,
  permissions = 'rw-r--r--',
  octal = '644',
  owner = 'student',
  group = 'student'
): ShellFileNode {
  return {
    type: 'file',
    name,
    permissions,
    octal,
    owner,
    group,
    size: content.length,
    content,
    acls: [],
  };
}

function makeDir(
  name: string,
  children: Record<string, ShellFileNode> = {},
  permissions = 'rwxr-xr-x',
  octal = '755',
  owner = 'root',
  group = 'root'
): ShellFileNode {
  return {
    type: 'dir',
    name,
    permissions,
    octal,
    owner,
    group,
    size: 4096,
    children,
    acls: [],
  };
}

export function createInitialShellState(): ShellState {
  const rootFs = makeDir('/', {
    home: makeDir('home', {
      student: makeDir(
        'student',
        {
          'readme.txt': makeFile(
            'readme.txt',
            'Welcome to LinuxLab 25CS41I!\nType "help" to see supported commands.\nFollow the guided tasks on the right panel to practice.',
            'rw-r--r--',
            '644'
          ),
          'file.txt': makeFile(
            'file.txt',
            'Team notes for Week 3 permissions practice.\nConfidential: internal team only.',
            'rw-r--r--',
            '644'
          ),
          'hello.sh': makeFile(
            'hello.sh',
            '#!/bin/bash\necho "Hello from Linux Administration 25CS41I!"',
            'rw-r--r--',
            '644'
          ),
          'disk_monitor.sh': makeFile(
            'disk_monitor.sh',
            '#!/bin/bash\nUSAGE=$(df /home | tail -1 | awk \'{print $5}\' | tr -d "%")\nif [ "$USAGE" -gt 80 ]; then\n  echo "Warning: Disk usage above 80% ($USAGE%)" >> /var/log/disk_alert.log\nfi',
            'rwxr-xr-x',
            '755'
          ),
          project_dir: makeDir(
            'project_dir',
            {
              'app.conf': makeFile('app.conf', 'PORT=8080\nENV=production\n', 'rw-r-----', '640'),
            },
            'rwxr-x---',
            '750',
            'student',
            'student'
          ),
          notes: makeDir(
            'notes',
            {
              'week1.txt': makeFile('week1.txt', 'Linux uses a tree-like directory hierarchy starting at /.', 'rw-r--r--', '644'),
            },
            'rwxr-xr-x',
            '755',
            'student',
            'student'
          ),
        },
        'rwxr-xr-x',
        '755',
        'student',
        'student'
      ),
    }),
    etc: makeDir('etc', {
      hostname: makeFile('hostname', 'linuxlab-server\n', 'rw-r--r--', '644', 'root', 'root'),
      passwd: makeFile(
        'passwd',
        'root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:Student User:/home/student:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\n',
        'rw-r--r--',
        '644',
        'root',
        'root'
      ),
      group: makeFile(
        'group',
        'root:x:0:\nsudo:x:27:student\nstudent:x:1000:\nwww-data:x:33:\n',
        'rw-r--r--',
        '644',
        'root',
        'root'
      ),
      ssh: makeDir('ssh', {
        'sshd_config': makeFile(
          'sshd_config',
          'Port 22\nPermitRootLogin yes\nPasswordAuthentication yes\nAllowUsers student\n',
          'rw-r--r--',
          '644',
          'root',
          'root'
        ),
      }),
      nginx: makeDir('nginx', {
        'nginx.conf': makeFile(
          'nginx.conf',
          'worker_processes auto;\nevents { worker_connections 1024; }\nhttp {\n  upstream backend { server 127.0.0.1:8081; server 127.0.0.1:8082; }\n  server { listen 80; server_name linuxlab.local; root /var/www/html; }\n}\n',
          'rw-r--r--',
          '644',
          'root',
          'root'
        ),
      }),
      fail2ban: makeDir('fail2ban', {
        'jail.local': makeFile(
          'jail.local',
          '[sshd]\nenabled = true\nport = ssh\nmaxretry = 5\nbantime = 10m\n',
          'rw-r--r--',
          '644',
          'root',
          'root'
        ),
      }),
    }),
    var: makeDir('var', {
      log: makeDir('log', {
        syslog: makeFile(
          'syslog',
          'Nov 27 06:01:12 linuxlab systemd[1]: Started OpenBSD Secure Shell server.\nNov 27 06:02:44 linuxlab CRON[1422]: (root) CMD (/usr/local/bin/backup.sh)\nNov 27 06:04:19 linuxlab sshd[1892]: Failed password for invalid user admin from 192.168.1.99 port 51204 ssh2\nNov 27 06:05:01 linuxlab kernel: [  240.112] EXT4-fs (sda1): mounted filesystem\n',
          'rw-r-----',
          '640',
          'root',
          'adm'
        ),
        'auth.log': makeFile(
          'auth.log',
          'Nov 27 06:04:19 linuxlab sshd[1892]: Failed password for root from 192.168.1.99\nNov 27 06:04:22 linuxlab sshd[1895]: Failed password for root from 192.168.1.99\nNov 27 06:04:25 linuxlab sshd[1899]: Accepted publickey for student from 10.0.2.15\n',
          'rw-r-----',
          '640',
          'root',
          'adm'
        ),
        'disk_alert.log': makeFile(
          'disk_alert.log',
          'Nov 27 05:00:01 OK: /home disk usage is 42%\n',
          'rw-r--r--',
          '644',
          'root',
          'root'
        ),
      }),
      www: makeDir('www', {
        html: makeDir('html', {
          'index.html': makeFile(
            'index.html',
            '<h1>LinuxLab Server Running</h1>\n',
            'rw-r--r--',
            '644',
            'www-data',
            'www-data'
          ),
        }),
      }),
    }),
    bin: makeDir('bin', {
      bash: makeFile('bash', '[binary executable]', 'rwxr-xr-x', '755', 'root', 'root'),
      ls: makeFile('ls', '[binary executable]', 'rwxr-xr-x', '755', 'root', 'root'),
      zsh: makeFile('zsh', '[binary executable]', 'rwxr-xr-x', '755', 'root', 'root'),
    }),
    mnt: makeDir('mnt', {
      data: makeDir('data', {}, 'rwxr-xr-x', '755', 'root', 'root'),
    }),
    tmp: makeDir(
      'tmp',
      {
        'cache.tmp': makeFile('cache.tmp', 'temporary cache file', 'rw-r--r--', '644'),
      },
      'rwxrwxrwt',
      '1777',
      'root',
      'root'
    ),
    boot: makeDir('boot', {
      loader: makeDir('loader', {
        'loader.conf': makeFile('loader.conf', 'default ubuntu.conf\ntimeout 3\n', 'rw-r--r--', '644', 'root', 'root'),
      }),
    }),
  });

  return {
    cwd: '/home/student',
    user: 'student',
    effectiveUser: 'student',
    sudoTimeout: 0,
    hostname: 'linuxlab',
    shellName: 'bash',
    fs: rootFs,
    users: {
      root: { groups: ['root'], passwordSet: true, maxDays: 99999 },
      student: { groups: ['student', 'sudo'], passwordSet: true, maxDays: 90 },
    },
    groups: ['root', 'sudo', 'student', 'adm', 'www-data'],
    processes: [
      { pid: 1, user: 'root', cpu: 0.1, mem: 0.4, nice: 0, stat: 'Ss', command: '/sbin/init' },
      { pid: 412, user: 'root', cpu: 0.2, mem: 1.1, nice: 0, stat: 'Ss', command: '/usr/sbin/sshd -D' },
      { pid: 882, user: 'www-data', cpu: 1.4, mem: 2.8, nice: 0, stat: 'S', command: 'nginx: worker process' },
      { pid: 1024, user: 'mysql', cpu: 3.5, mem: 18.6, nice: 0, stat: 'Ssl', command: '/usr/sbin/mysqld' },
      { pid: 1450, user: 'student', cpu: 84.2, mem: 12.4, nice: 0, stat: 'R', command: 'python3 heavy_job.py' },
      { pid: 1510, user: 'student', cpu: 0.0, mem: 0.3, nice: 0, stat: 'Ss', command: '-bash' },
    ],
    loadedModules: ['ext4', 'xfs', 'btrfs', 'overlay', 'e1000', 'nf_tables', 'loop'],
    cronJobs: ['0 * * * * /home/student/disk_monitor.sh'],
    atJobs: [],
    ufwEnabled: false,
    ufwRules: [],
    mountedDrives: [
      { device: '/dev/sda1', mountPoint: '/', fsType: 'ext4' },
      { device: '/dev/sda2', mountPoint: '/home', fsType: 'ext4' },
    ],
    lvmPVs: [],
    lvmVGs: [],
    installedPackages: ['bash', 'coreutils', 'openssh-server', 'ufw', 'cron', 'acl', 'tar', 'rsync', 'curl', 'vim'],
    services: {
      ssh: 'active',
      cron: 'active',
      nginx: 'inactive',
      apache2: 'inactive',
      mysql: 'inactive',
      fail2ban: 'inactive',
      auditd: 'active',
    },
    fail2banEnabled: false,
    sshKeyGenerated: false,
    swapEnabled: true,
    namedPipes: [],
    commandLog: [],
  };
}

function cloneState(state: ShellState): ShellState {
  return JSON.parse(JSON.stringify(state)) as ShellState;
}

export function resolvePath(cwd: string, target: string): string {
  if (!target || target === '~') return '/home/student';
  let path = target.startsWith('~/')
    ? '/home/student/' + target.slice(2)
    : target.startsWith('/')
      ? target
      : `${cwd}/${target}`;

  const parts = path.split('/').filter(Boolean);
  const stack: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return '/' + stack.join('/');
}

export function getNode(fs: ShellFileNode, absPath: string): ShellFileNode | null {
  if (absPath === '/') return fs;
  const parts = absPath.split('/').filter(Boolean);
  let curr: ShellFileNode = fs;
  for (const part of parts) {
    if (curr.type !== 'dir' || !curr.children || !curr.children[part]) {
      return null;
    }
    curr = curr.children[part];
  }
  return curr;
}

function getParentAndName(
  fs: ShellFileNode,
  absPath: string
): { parent: ShellFileNode | null; name: string } {
  const parts = absPath.split('/').filter(Boolean);
  if (parts.length === 0) return { parent: null, name: '/' };
  const name = parts.pop()!;
  const parentPath = '/' + parts.join('/');
  const parent = getNode(fs, parentPath);
  return { parent, name };
}

function octalToRwx(octal: string): string | null {
  const clean = octal.length === 4 ? octal.slice(1) : octal;
  if (!/^[0-7]{3}$/.test(clean)) return null;
  const map = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
  return clean
    .split('')
    .map((d) => map[Number(d)])
    .join('');
}

function applySymbolicChmod(currentRwx: string, expr: string): { rwx: string; octal: string } | null {
  const chars = currentRwx.split('');
  const parts = expr.split(',');
  for (const part of parts) {
    const match = part.match(/^([ugoa]*)([+\-=])([rwx]+)$/);
    if (!match) return null;
    const who = match[1] || 'a';
    const op = match[2];
    const perms = match[3];
    const targets: number[] = [];
    if (who.includes('a') || who.includes('u')) targets.push(0);
    if (who.includes('a') || who.includes('g')) targets.push(3);
    if (who.includes('a') || who.includes('o')) targets.push(6);

    for (const offset of targets) {
      if (op === '=') {
        chars[offset] = perms.includes('r') ? 'r' : '-';
        chars[offset + 1] = perms.includes('w') ? 'w' : '-';
        chars[offset + 2] = perms.includes('x') ? 'x' : '-';
      } else {
        const enable = op === '+';
        if (perms.includes('r')) chars[offset] = enable ? 'r' : '-';
        if (perms.includes('w')) chars[offset + 1] = enable ? 'w' : '-';
        if (perms.includes('x')) chars[offset + 2] = enable ? 'x' : '-';
      }
    }
  }
  const rwx = chars.join('');
  const toDigit = (s: string) =>
    (s[0] === 'r' ? 4 : 0) + (s[1] === 'w' ? 2 : 0) + (s[2] === 'x' ? 1 : 0);
  const octal = `${toDigit(rwx.slice(0, 3))}${toDigit(rwx.slice(3, 6))}${toDigit(rwx.slice(6, 9))}`;
  return { rwx, octal };
}

function tokenize(input: string): string[] {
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

function renderTree(node: ShellFileNode, prefix = '', isLast = true, depth = 0): string[] {
  if (depth > 3) return [];
  const lines: string[] = [];
  if (depth === 0) {
    lines.push(node.name);
  } else {
    lines.push(`${prefix}${isLast ? '└── ' : '├── '}${node.name}${node.type === 'dir' ? '/' : ''}`);
  }
  if (node.type === 'dir' && node.children) {
    const entries = Object.values(node.children).sort((a, b) => a.name.localeCompare(b.name));
    entries.forEach((child, idx) => {
      const nextPrefix = depth === 0 ? '' : `${prefix}${isLast ? '    ' : '│   '}`;
      lines.push(...renderTree(child, nextPrefix, idx === entries.length - 1, depth + 1));
    });
  }
  return lines;
}

function runSingleCommand(rawSegment: string, state: ShellState): CommandResult {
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

  // Expire sudo elevation once the timeout lapses
  if (state.effectiveUser === 'root' && state.sudoTimeout > 0 && Date.now() > state.sudoTimeout) {
    state.effectiveUser = state.user;
    state.sudoTimeout = 0;
  }

  // Handle sudo prefix: elevate to root for this command (and for 5 minutes after)
  if (tokens[0] === 'sudo') {
    const userInfo = state.users[state.user];
    if (!userInfo?.groups.includes('sudo')) {
      return { output: `${state.user} is not in the sudoers file. This incident will be reported.`, isError: true, state };
    }
    state.effectiveUser = 'root';
    state.sudoTimeout = Date.now() + 5 * 60 * 1000;
    tokens = tokens.slice(1);
    if (tokens.length === 0) {
      return { output: '[sudo] password for student: ********\nPrivileges elevated to root for 5 minutes.', state };
    }
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);
  let output = '';
  let isError = false;

  const finish = (out: string, err = false): CommandResult => {
    if (redirectFile && !err) {
      const targetPath = resolvePath(state.cwd, redirectFile);
      const { parent, name } = getParentAndName(state.fs, targetPath);
      if (parent && parent.type === 'dir' && parent.children) {
        const existing = parent.children[name];
        const newText =
          redirectAppend && existing?.type === 'file'
            ? `${existing.content ?? ''}\n${out}`.trim()
            : out;
        parent.children[name] = makeFile(name, newText);
        return { output: '', state };
      }
      return { output: `bash: ${redirectFile}: No such file or directory`, isError: true, state };
    }
    return { output: out, isError: err, state };
  };

  if (isBackground && cmd !== 'jobs') {
    const newPid = Math.max(...state.processes.map((p) => p.pid), 1500) + 12;
    state.processes.push({
      pid: newPid,
      user: state.user,
      cpu: 0.2,
      mem: 0.5,
      nice: 0,
      stat: 'S',
      command: tokens.join(' '),
    });
    return finish(`[1] ${newPid}\nStarted "${tokens.join(' ')}" in the background.`);
  }

  switch (cmd) {
    case 'clear':
      return { output: '', clear: true, state };

    case 'exit':
    case 'logout':
      return finish('This is a simulated lab shell — use the "Reset Sandbox" button to start a fresh session.');

    case 'help':
      return finish(
        [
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
          'Shell Utilities    : clear, help',
        ].join('\n')
      );

    case 'pwd':
      return finish(state.cwd);

    case 'whoami':
      return finish(state.effectiveUser);

    case 'hostname':
      return finish(state.hostname);

    case 'hostnamectl':
      if (args[0] === 'set-hostname' && args[1]) {
        state.hostname = args[1];
        return finish(`Hostname updated to "${args[1]}".`);
      }
      return finish(
        ` Static hostname: ${state.hostname}\nOperating System: Ubuntu 24.04.1 LTS\n          Kernel: Linux 6.8.0-45-generic\n    Architecture: x86-64`
      );

    case 'echo':
      return finish(args.join(' '));

    case 'ls': {
      const flags = args.filter((a) => a.startsWith('-')).join('');
      const pathArgs = args.filter((a) => !a.startsWith('-'));
      const targetPath = resolvePath(state.cwd, pathArgs[0] || state.cwd);
      const node = getNode(state.fs, targetPath);
      if (!node) return finish(`ls: cannot access '${pathArgs[0]}': No such file or directory`, true);
      const showLong = flags.includes('l');
      const showAll = flags.includes('a');

      if (node.type === 'file') {
        if (showLong) {
          const aclMark = node.acls && node.acls.length > 0 ? '+' : '';
          return finish(`-${node.permissions}${aclMark} 1 ${node.owner} ${node.group} ${String(node.size).padStart(5)} Nov 27 06:10 ${node.name}`);
        }
        return finish(node.name);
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
        return finish(lines.join('\n'));
      }

      const names = entries.map((e) => (e.type === 'dir' ? `${e.name}/` : e.name));
      if (showAll) names.unshift('.', '..');
      return finish(names.join('  ') || '(empty directory)');
    }

    case 'cd': {
      const target = args[0] || '~';
      const resolved = resolvePath(state.cwd, target);
      const node = getNode(state.fs, resolved);
      if (!node) return finish(`bash: cd: ${target}: No such file or directory`, true);
      if (node.type !== 'dir') return finish(`bash: cd: ${target}: Not a directory`, true);
      state.cwd = resolved;
      return finish('');
    }

    case 'mkdir': {
      const paths = args.filter((a) => !a.startsWith('-'));
      const parentsFlag = args.some((a) => a.includes('p'));
      if (paths.length === 0) return finish('mkdir: missing operand', true);
      for (const p of paths) {
        const abs = resolvePath(state.cwd, p);
        if (parentsFlag) {
          const segments = abs.split('/').filter(Boolean);
          let curr = state.fs;
          for (const seg of segments) {
            curr.children = curr.children || {};
            if (!curr.children[seg]) {
              curr.children[seg] = makeDir(seg, {}, 'rwxr-xr-x', '755', state.user, state.user);
            }
            curr = curr.children[seg];
          }
        } else {
          const { parent, name } = getParentAndName(state.fs, abs);
          if (!parent || parent.type !== 'dir') {
            return finish(`mkdir: cannot create directory '${p}': No such file or directory`, true);
          }
          parent.children = parent.children || {};
          if (parent.children[name]) {
            return finish(`mkdir: cannot create directory '${p}': File exists`, true);
          }
          parent.children[name] = makeDir(name, {}, 'rwxr-xr-x', '755', state.user, state.user);
        }
      }
      return finish('');
    }

    case 'touch': {
      if (args.length === 0) return finish('touch: missing file operand', true);
      for (const p of args) {
        const abs = resolvePath(state.cwd, p);
        const { parent, name } = getParentAndName(state.fs, abs);
        if (!parent || parent.type !== 'dir') {
          return finish(`touch: cannot touch '${p}': No such file or directory`, true);
        }
        parent.children = parent.children || {};
        if (!parent.children[name]) {
          parent.children[name] = makeFile(name, '', 'rw-r--r--', '644', state.user, state.user);
        }
      }
      return finish('');
    }

    case 'cat': {
      if (args.length === 0) return finish('cat: missing file operand', true);
      const outputs: string[] = [];
      for (const p of args) {
        const abs = resolvePath(state.cwd, p);
        const node = getNode(state.fs, abs);
        if (!node) return finish(`cat: ${p}: No such file or directory`, true);
        if (node.type === 'dir') return finish(`cat: ${p}: Is a directory`, true);
        outputs.push(node.content || '');
      }
      return finish(outputs.join('\n'));
    }

    case 'head':
    case 'tail': {
      const fileArg = args.find((a) => !a.startsWith('-'));
      if (!fileArg) return finish(`${cmd}: missing file operand`, true);
      const node = getNode(state.fs, resolvePath(state.cwd, fileArg));
      if (!node || node.type !== 'file') return finish(`${cmd}: cannot open '${fileArg}'`, true);
      const lines = (node.content || '').split('\n');
      return finish(cmd === 'head' ? lines.slice(0, 5).join('\n') : lines.slice(-5).join('\n'));
    }

    case 'cp': {
      const paths = args.filter((a) => !a.startsWith('-'));
      if (paths.length < 2) return finish('cp: missing destination file operand', true);
      const srcNode = getNode(state.fs, resolvePath(state.cwd, paths[0]));
      if (!srcNode) return finish(`cp: cannot stat '${paths[0]}': No such file or directory`, true);
      const destAbs = resolvePath(state.cwd, paths[1]);
      const destNode = getNode(state.fs, destAbs);
      const copy = JSON.parse(JSON.stringify(srcNode)) as ShellFileNode;
      if (destNode && destNode.type === 'dir') {
        destNode.children = destNode.children || {};
        destNode.children[srcNode.name] = copy;
      } else {
        const { parent, name } = getParentAndName(state.fs, destAbs);
        if (!parent || parent.type !== 'dir') return finish(`cp: cannot create '${paths[1]}'`, true);
        copy.name = name;
        parent.children = parent.children || {};
        parent.children[name] = copy;
      }
      return finish('');
    }

    case 'mv': {
      const paths = args.filter((a) => !a.startsWith('-'));
      if (paths.length < 2) return finish('mv: missing destination file operand', true);
      const srcAbs = resolvePath(state.cwd, paths[0]);
      const srcInfo = getParentAndName(state.fs, srcAbs);
      if (!srcInfo.parent?.children?.[srcInfo.name]) {
        return finish(`mv: cannot stat '${paths[0]}': No such file or directory`, true);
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
          return finish(`mv: cannot move to '${paths[1]}'`, true);
        }
        nodeToMove.name = destInfo.name;
        destInfo.parent.children = destInfo.parent.children || {};
        destInfo.parent.children[destInfo.name] = nodeToMove;
      }
      delete srcInfo.parent.children[srcInfo.name];
      return finish('');
    }

    case 'rm': {
      const paths = args.filter((a) => !a.startsWith('-'));
      const recursive = args.some((a) => a.includes('r') || a.includes('R'));
      if (paths.length === 0) return finish('rm: missing operand', true);
      for (const p of paths) {
        const abs = resolvePath(state.cwd, p);
        if (abs === '/' || abs === '/home' || abs === '/home/student') {
          return finish(`rm: refusing to remove protected directory '${abs}'`, true);
        }
        const { parent, name } = getParentAndName(state.fs, abs);
        const target = parent?.children?.[name];
        if (!target) return finish(`rm: cannot remove '${p}': No such file or directory`, true);
        if (target.type === 'dir' && !recursive) {
          return finish(`rm: cannot remove '${p}': Is a directory (use rm -r)`, true);
        }
        delete parent!.children![name];
      }
      return finish('');
    }

    case 'tree': {
      const targetPath = args[0] ? resolvePath(state.cwd, args[0]) : '/';
      const node = getNode(state.fs, targetPath);
      if (!node) return finish(`${args[0]} [error opening dir]`, true);
      return finish(renderTree(node).join('\n'));
    }

    case 'chmod': {
      const cleanArgs = args.filter((a) => a !== '-R' && a !== '-v');
      if (cleanArgs.length < 2) return finish('chmod: usage: chmod <mode> <file>', true);
      const mode = cleanArgs[0];
      const target = cleanArgs[1];
      const node = getNode(state.fs, resolvePath(state.cwd, target));
      if (!node) return finish(`chmod: cannot access '${target}': No such file or directory`, true);

      const octalResult = octalToRwx(mode);
      if (octalResult) {
        node.permissions = octalResult;
        node.octal = mode;
        return finish(`Permissions of '${target}' changed to ${mode} (${octalResult}).`);
      }
      const symResult = applySymbolicChmod(node.permissions, mode);
      if (symResult) {
        node.permissions = symResult.rwx;
        node.octal = symResult.octal;
        return finish(`Permissions of '${target}' changed to ${symResult.octal} (${symResult.rwx}).`);
      }
      return finish(`chmod: invalid mode: '${mode}'`, true);
    }

    case 'chown': {
      const cleanArgs = args.filter((a) => a !== '-R');
      if (cleanArgs.length < 2) return finish('chown: usage: chown user[:group] <file>', true);
      const ownerSpec = cleanArgs[0];
      const target = cleanArgs[1];
      const node = getNode(state.fs, resolvePath(state.cwd, target));
      if (!node) return finish(`chown: cannot access '${target}': No such file or directory`, true);
      if (state.effectiveUser !== 'root') return finish('chown: Operation not permitted (requires root)', true);
      const [newOwner, newGroup] = ownerSpec.split(':');
      if (newOwner) node.owner = newOwner;
      if (newGroup) node.group = newGroup;
      return finish(`Ownership of '${target}' changed to ${node.owner}:${node.group}.`);
    }

    case 'setfacl': {
      const mIdx = args.indexOf('-m');
      if (mIdx === -1 || args.length < mIdx + 3) {
        return finish('usage: setfacl -m u:<user>:<perms> <path>', true);
      }
      const rule = args[mIdx + 1];
      const target = args[mIdx + 2];
      const node = getNode(state.fs, resolvePath(state.cwd, target));
      if (!node) return finish(`setfacl: ${target}: No such file or directory`, true);
      if (state.effectiveUser !== 'root') return finish('setfacl: Operation not permitted (requires root)', true);
      node.acls = node.acls || [];
      node.acls.push(rule);
      return finish(`ACL rule "${rule}" applied to ${target}.`);
    }

    case 'getfacl': {
      const target = args[0];
      if (!target) return finish('usage: getfacl <path>', true);
      const node = getNode(state.fs, resolvePath(state.cwd, target));
      if (!node) return finish(`getfacl: ${target}: No such file or directory`, true);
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
        ].join('\n')
      );
    }

    case 'uname':
      if (args.includes('-r')) return finish('6.8.0-45-generic');
      if (args.includes('-a')) {
        return finish('Linux linuxlab 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux');
      }
      return finish('Linux');

    case 'lsb_release':
      return finish(
        'Distributor ID:\tUbuntu\nDescription:\tUbuntu 24.04.1 LTS\nRelease:\t24.04\nCodename:\tnoble'
      );

    case 'uptime':
      return finish(' 06:15:22 up 3 days,  4:12,  1 user,  load average: 0.24, 0.18, 0.15');

    case 'journalctl':
      return finish(
        [
          'Nov 27 06:01:12 linuxlab systemd[1]: Reached target Multi-User System.',
          'Nov 27 06:01:12 linuxlab systemd[1]: Started OpenBSD Secure Shell server.',
          'Nov 27 06:04:19 linuxlab sshd[1892]: Failed password for invalid user admin from 192.168.1.99',
          'Nov 27 06:05:01 linuxlab kernel: EXT4-fs (sda1): mounted filesystem with ordered data mode.',
        ].join('\n')
      );

    case 'lsmod':
      return finish(
        [
          'Module                  Size  Used by',
          ...state.loadedModules.map((m) => `${m.padEnd(22)} 45056  1`),
        ].join('\n')
      );

    case 'modprobe': {
      const removeFlag = args.includes('-r');
      const modName = args.find((a) => !a.startsWith('-'));
      if (!modName) return finish('usage: modprobe [-r] <module_name>', true);
      if (removeFlag) {
        state.loadedModules = state.loadedModules.filter((m) => m !== modName);
        return finish(`Kernel module '${modName}' unloaded.`);
      }
      if (!state.loadedModules.includes(modName)) {
        state.loadedModules.push(modName);
      }
      return finish(`Kernel module '${modName}' loaded into the kernel.`);
    }

    case 'rmmod': {
      const modName = args[0];
      if (!modName) return finish('usage: rmmod <module_name>', true);
      state.loadedModules = state.loadedModules.filter((m) => m !== modName);
      return finish(`Kernel module '${modName}' removed.`);
    }

    case 'bash':
    case 'zsh':
    case 'sh': {
      if (args.length > 0 && args[0].endsWith('.sh')) {
        const node = getNode(state.fs, resolvePath(state.cwd, args[0]));
        if (!node) return finish(`${cmd}: ${args[0]}: No such file or directory`, true);
        if (args[0].includes('hello')) return finish('Hello from Linux Administration 25CS41I!');
        if (args[0].includes('disk')) return finish('Checked /home usage: 42% (within safe 80% threshold).');
        return finish(`Executed script ${args[0]} successfully.`);
      }
      state.shellName = cmd;
      return finish(`Switched active command shell to /bin/${cmd}.`);
    }

    case 'useradd':
    case 'adduser': {
      const username = args.filter((a) => !a.startsWith('-')).pop();
      if (!username) return finish(`${cmd}: missing username`, true);
      if (state.effectiveUser !== 'root') return finish(`${cmd}: Permission denied (requires root)`, true);
      if (state.users[username]) return finish(`${cmd}: user '${username}' already exists`, true);
      state.users[username] = { groups: [username], passwordSet: false, maxDays: 90 };
      if (!state.groups.includes(username)) state.groups.push(username);
      const passwdNode = getNode(state.fs, '/etc/passwd');
      if (passwdNode?.content) {
        passwdNode.content += `${username}:x:${1001 + Object.keys(state.users).length}:1001::/home/${username}:/bin/bash\n`;
      }
      return finish(`User '${username}' created.`);
    }

    case 'groupadd': {
      const groupName = args.filter((a) => !a.startsWith('-')).pop();
      if (!groupName) return finish('groupadd: missing group name', true);
      if (state.effectiveUser !== 'root') return finish('groupadd: Permission denied (requires root)', true);
      if (!state.groups.includes(groupName)) {
        state.groups.push(groupName);
        const groupNode = getNode(state.fs, '/etc/group');
        if (groupNode?.content) {
          groupNode.content += `${groupName}:x:${1010 + state.groups.length}:\n`;
        }
      }
      return finish(`Group '${groupName}' created.`);
    }

    case 'usermod': {
      const agIdx = args.findIndex((a) => a === '-aG' || a === '-G');
      if (agIdx === -1 || args.length < agIdx + 3) {
        return finish('usage: usermod -aG <group> <username>', true);
      }
      const group = args[agIdx + 1];
      const user = args[agIdx + 2];
      if (!state.users[user]) return finish(`usermod: user '${user}' does not exist`, true);
      if (!state.groups.includes(group)) state.groups.push(group);
      if (!state.users[user].groups.includes(group)) {
        state.users[user].groups.push(group);
      }
      return finish(`Added user '${user}' to group '${group}'.`);
    }

    case 'passwd': {
      const user = args[0] || state.user;
      if (!state.users[user]) return finish(`passwd: user '${user}' does not exist`, true);
      state.users[user].passwordSet = true;
      return finish(`passwd: password updated successfully for '${user}'.`);
    }

    case 'chage': {
      const user = args[args.length - 1];
      if (!user || !state.users[user]) return finish('usage: chage -M <days> <username>', true);
      const mIdx = args.indexOf('-M');
      if (mIdx !== -1 && args[mIdx + 1]) {
        state.users[user].maxDays = Number(args[mIdx + 1]) || 90;
        return finish(`Password max age for '${user}' set to ${state.users[user].maxDays} days.`);
      }
      return finish(
        `Last password change\t\t\t\t: Nov 27, 2026\nMaximum number of days between password change\t: ${state.users[user].maxDays}`
      );
    }

    case 'id': {
      const user = args[0] || state.user;
      const info = state.users[user];
      if (!info) return finish(`id: '${user}': no such user`, true);
      return finish(`uid=1000(${user}) gid=1000(${info.groups[0]}) groups=${info.groups.join(',')}`);
    }

    case 'groups': {
      const user = args[0] || state.user;
      const info = state.users[user];
      if (!info) return finish(`groups: '${user}': no such user`, true);
      return finish(`${user} : ${info.groups.join(' ')}`);
    }

    case 'who':
      return finish('student  pts/0        2026-11-27 06:02 (10.0.2.15)');

    case 'last':
      return finish(
        [
          'student  pts/0        10.0.2.15        Fri Nov 27 06:02   still logged in',
          'reboot   system boot  6.8.0-45-generic Fri Nov 27 06:00   still running',
          'student  pts/0        10.0.2.15        Thu Nov 26 18:14 - 20:05  (01:51)',
        ].join('\n')
      );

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
      return finish([header, ...rows].join('\n'));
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
        ].join('\n')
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
        user: state.user,
        cpu: 4.5,
        mem: 1.2,
        nice: Number.isFinite(val) ? val : 10,
        stat: 'SN',
        command: label,
      });
      return finish(`Started "${label}" (PID ${newPid}) with nice value ${Number.isFinite(val) ? val : 10}.`);
    }

    case 'renice': {
      const nums = args.filter((a) => /^-?\d+$/.test(a));
      const pIdx = args.indexOf('-p');
      const newNice = Number(nums[0] ?? 10);
      const pid = pIdx !== -1 ? Number(args[pIdx + 1]) : Number(nums[1] ?? 1450);
      const proc = state.processes.find((p) => p.pid === pid);
      if (!proc) return finish(`renice: failed to set priority for ${pid}: No such process`, true);
      const oldNice = proc.nice;
      proc.nice = newNice;
      if (newNice > 0) proc.cpu = Math.max(12.4, Number((proc.cpu * 0.45).toFixed(1)));
      return finish(`${pid} (process ID) old priority ${oldNice}, new priority ${newNice}`);
    }

    case 'kill': {
      const pidArg = args.find((a) => /^\d+$/.test(a));
      if (!pidArg) return finish('kill: usage: kill [-9] <pid>', true);
      const pid = Number(pidArg);
      const idx = state.processes.findIndex((p) => p.pid === pid);
      if (idx === -1) return finish(`bash: kill: (${pid}) - No such process`, true);
      if (state.processes[idx].user !== state.effectiveUser && state.effectiveUser !== 'root') {
        return finish(`bash: kill: (${pid}) - Operation not permitted`, true);
      }
      const killed = state.processes.splice(idx, 1)[0];
      return finish(`Terminated process ${killed.pid} (${killed.command}).`);
    }

    case 'pkill': {
      const pattern = args.find((a) => !a.startsWith('-'));
      if (!pattern) return finish('pkill: missing process name', true);
      const before = state.processes.length;
      state.processes = state.processes.filter((p) => !p.command.toLowerCase().includes(pattern.toLowerCase()));
      const removed = before - state.processes.length;
      return finish(
        removed > 0
          ? `Stopped ${removed} process(es) matching "${pattern}".`
          : `No running process matched "${pattern}".`
      );
    }

    case 'nohup': {
      const label = args.join(' ') || 'backup.sh';
      const newPid = Math.max(...state.processes.map((p) => p.pid), 1500) + 18;
      state.processes.push({
        pid: newPid,
        user: state.user,
        cpu: 0.5,
        mem: 0.4,
        nice: 0,
        stat: 'S',
        command: label,
      });
      return finish(`nohup: ignoring input and appending output to 'nohup.out'\nRunning "${label}" safely in background (PID ${newPid}).`);
    }

    case 'jobs':
      return finish('[1]+  Running                 sleep 120 &');

    case 'fg':
      return finish('Brought background job [1] to the foreground.');

    case 'bg':
      return finish('[1]+ sleep 120 & (resumed in background)');

    case 'crontab': {
      if (args.includes('-l')) {
        return finish(state.cronJobs.length ? state.cronJobs.join('\n') : 'no crontab for student');
      }
      if (args.includes('-r')) {
        state.cronJobs = [];
        return finish('Removed all scheduled cron jobs for student.');
      }
      if (args.includes('-e')) {
        const defaultEntry = '0 0 * * * /usr/local/bin/daily_report.sh';
        if (!state.cronJobs.includes(defaultEntry)) {
          state.cronJobs.push(defaultEntry);
        }
        return finish(
          `Crontab updated! Current schedule:\n${state.cronJobs.join('\n')}\n(Tip: format is "minute hour day month weekday command")`
        );
      }
      return finish('usage: crontab -l (list) | crontab -e (edit) | crontab -r (remove)');
    }

    case 'at': {
      const timeSpec = args.join(' ') || 'now + 5 minutes';
      state.atJobs.push(`Job ${state.atJobs.length + 1} scheduled for ${timeSpec}`);
      return finish(`Scheduled one-time job #${state.atJobs.length} for "${timeSpec}".`);
    }

    case 'mkfifo': {
      const pipeName = args[0];
      if (!pipeName) return finish('mkfifo: missing operand', true);
      state.namedPipes.push(pipeName);
      const abs = resolvePath(state.cwd, pipeName);
      const { parent, name } = getParentAndName(state.fs, abs);
      if (parent && parent.type === 'dir') {
        parent.children = parent.children || {};
        parent.children[name] = makeFile(name, '[named pipe IPC]', 'rw-r--r--', '644');
      }
      return finish(`Created named pipe (FIFO) '${pipeName}' for inter-process communication.`);
    }

    case 'free':
      return finish(
        [
          '               total        used        free      shared  buff/cache   available',
          'Mem:            7942        2810        4218         112         913        4842',
          `Swap:           ${state.swapEnabled ? '2048         124        1924' : '   0           0           0'}`,
        ].join('\n')
      );

    case 'vmstat':
      return finish(
        [
          'procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----',
          ' r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st',
          ' 2  0 126976 4319232 142312 793216   0    0    12    24  214  418 18  3 78  1  0',
        ].join('\n')
      );

    case 'swapon':
      state.swapEnabled = true;
      if (args.includes('-s') || args.includes('--show')) {
        return finish(
          'Filename\t\tType\t\tSize\t\tUsed\tPriority\n/swapfile\t\tfile\t\t2097148\t\t126976\t-2'
        );
      }
      return finish(`Swap space enabled (${args[0] || '/swapfile'}).`);

    case 'swapoff':
      state.swapEnabled = false;
      return finish(`Swap space disabled (${args[0] || '/swapfile'}).`);

    case 'df':
      return finish(
        [
          'Filesystem      Size  Used Avail Use% Mounted on',
          '/dev/sda1        40G   15G   23G  40% /',
          '/dev/sda2        60G   25G   32G  42% /home',
          ...state.mountedDrives
            .filter((d) => d.mountPoint !== '/' && d.mountPoint !== '/home')
            .map((d) => `${d.device.padEnd(15)}  20G  1.2G   18G   6% ${d.mountPoint}`),
        ].join('\n')
      );

    case 'du':
      return finish(`1.8G\t${args.find((a) => !a.startsWith('-')) || state.cwd}`);

    case 'fdisk':
      return finish(
        [
          'Disk /dev/sda: 100 GiB, 107374182400 bytes',
          'Device     Boot   Start       End   Sectors Size Id Type',
          '/dev/sda1  *       2048  83888127  83886080  40G 83 Linux',
          '/dev/sda2      83888128 209715199 125827072  60G 83 Linux',
          'Disk /dev/sdb: 20 GiB (available for partitioning / LVM / RAID)',
        ].join('\n')
      );

    case 'mkfs.ext4': {
      const dev = args[0] || '/dev/sdb1';
      return finish(`mke2fs 1.47.0\nCreating filesystem with ext4 journal on ${dev}...\ndone`);
    }

    case 'mount': {
      if (args.length < 2) {
        return finish(
          state.mountedDrives.map((d) => `${d.device} on ${d.mountPoint} type ${d.fsType} (rw)`).join('\n')
        );
      }
      const [dev, mp] = args;
      if (!state.mountedDrives.some((d) => d.mountPoint === mp)) {
        state.mountedDrives.push({ device: dev, mountPoint: mp, fsType: 'ext4' });
      }
      return finish(`Mounted ${dev} at ${mp}.`);
    }

    case 'umount': {
      const target = args[0];
      if (!target) return finish('umount: missing mount point', true);
      state.mountedDrives = state.mountedDrives.filter(
        (d) => d.mountPoint !== target && d.device !== target
      );
      return finish(`Unmounted ${target}.`);
    }

    case 'pvcreate': {
      const dev = args[0] || '/dev/sdb';
      if (!state.lvmPVs.includes(dev)) state.lvmPVs.push(dev);
      return finish(`Physical volume "${dev}" successfully created.`);
    }

    case 'vgcreate': {
      const vgName = args[0] || 'vg_data';
      const dev = args[1] || '/dev/sdb';
      if (!state.lvmVGs.includes(vgName)) state.lvmVGs.push(vgName);
      return finish(`Volume group "${vgName}" successfully created using ${dev}.`);
    }

    case 'lvextend':
      return finish('Logical volume successfully resized and extended.');

    case 'mdadm':
      return finish('mdadm: array /dev/md0 configured with RAID 1 mirroring (2 active devices).');

    case 'iotop':
      return finish(
        [
          'Total DISK READ: 12.40 K/s | Total DISK WRITE: 418.20 K/s',
          '  TID  USER      DISK READ  DISK WRITE  COMMAND',
          ' 1024  mysql        8.10 K/s  390.50 K/s  /usr/sbin/mysqld',
          '  882  www-data     4.30 K/s   27.70 K/s  nginx: worker process',
        ].join('\n')
      );

    case 'dpkg':
      if (args.includes('-l')) {
        return finish(
          [
            'Desired=Unknown/Install/Remove/Purge/Hold',
            '||/ Name              Version       Description',
            ...state.installedPackages.map((p) => `ii  ${p.padEnd(17)} 1.0-ubuntu    Installed system package (${p})`),
          ].join('\n')
        );
      }
      return finish('Use "dpkg -l" to list installed Debian/Ubuntu packages.');

    case 'rpm':
      if (args.includes('-qa')) {
        return finish(state.installedPackages.map((p) => `${p}-1.0-1.el9.x86_64`).join('\n'));
      }
      return finish('Use "rpm -qa" to list installed RPM packages.');

    case 'apt':
    case 'apt-get': {
      const sub = args[0];
      if (sub === 'update') {
        return finish('Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nReading package lists... Done\nAll package repositories are up to date.');
      }
      if (sub === 'upgrade') {
        return finish('Calculating upgrade... Done\n0 broken packages. System packages upgraded cleanly.');
      }
      if (sub === 'install') {
        const pkg = args.filter((a) => !a.startsWith('-'))[1];
        if (args.includes('--fix-broken') || args.includes('-f')) {
          return finish('Correcting dependencies... Done\nBroken package dependencies fixed.');
        }
        if (!pkg) return finish('apt: please specify a package name to install', true);
        if (!state.installedPackages.includes(pkg)) state.installedPackages.push(pkg);
        if (pkg === 'nginx' || pkg === 'apache2' || pkg === 'mysql-server' || pkg === 'fail2ban') {
          const svcKey = pkg === 'mysql-server' ? 'mysql' : pkg;
          state.services[svcKey] = 'active';
        }
        return finish(`Setting up ${pkg}...\nPackage '${pkg}' installed successfully.`);
      }
      if (sub === 'remove' || sub === 'purge') {
        const pkg = args.filter((a) => !a.startsWith('-'))[1];
        if (!pkg) return finish('apt: please specify a package name to remove', true);
        state.installedPackages = state.installedPackages.filter((p) => p !== pkg);
        return finish(`Removing ${pkg}...\nPackage '${pkg}' removed.`);
      }
      if (args.includes('--fix-broken') || args.includes('-f')) {
        return finish('Correcting dependencies... Done\nBroken dependencies resolved.');
      }
      return finish('usage: apt update | apt install <pkg> | apt remove <pkg> | apt --fix-broken install');
    }

    case 'apt-add-repository':
    case 'add-apt-repository': {
      const repo = args[0] || 'ppa:deadsnakes/ppa';
      return finish(`Repository "${repo}" added. Run "sudo apt update" to refresh package lists.`);
    }

    case 'ip': {
      if (args[0] === 'route' || args[0] === 'r') {
        return finish('default via 192.168.1.1 dev eth0 proto static\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20');
      }
      return finish(
        [
          '1: lo: <LOOPBACK,UP> mtu 65536 inet 127.0.0.1/8 scope host lo',
          '2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500 inet 192.168.1.20/24 brd 192.168.1.255 scope global eth0',
        ].join('\n')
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
        ].join('\n')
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
        ].join('\n')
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
        ].join('\n')
      );

    case 'ufw': {
      const sub = args[0];
      if (sub === 'enable') {
        state.ufwEnabled = true;
        return finish('Firewall is active and enabled on system startup.');
      }
      if (sub === 'disable') {
        state.ufwEnabled = false;
        return finish('Firewall stopped and disabled on system startup.');
      }
      if (sub === 'allow' || sub === 'deny') {
        const rule = `${sub.toUpperCase()} ${args.slice(1).join(' ')}`;
        if (!state.ufwRules.includes(rule)) state.ufwRules.push(rule);
        return finish(`Rule added: ${rule}`);
      }
      if (sub === 'status') {
        if (!state.ufwEnabled && state.ufwRules.length === 0) return finish('Status: inactive');
        return finish(
          [
            `Status: ${state.ufwEnabled ? 'active' : 'inactive'}`,
            'To                         Action',
            '--                         ------',
            ...(state.ufwRules.length ? state.ufwRules : ['(no custom rules yet)']),
          ].join('\n')
        );
      }
      return finish('usage: ufw enable | ufw allow <port/service> | ufw deny <port> | ufw status');
    }

    case 'iptables': {
      const rule = args.join(' ');
      if (args.includes('-L')) {
        return finish('Chain INPUT (policy ACCEPT)\ntarget     prot opt source               destination\nACCEPT     tcp  --  anywhere             anywhere             tcp dpt:ssh');
      }
      state.ufwRules.push(`iptables ${rule}`);
      return finish(`Applied iptables rule: iptables ${rule}`);
    }

    case 'systemctl': {
      const action = args[0];
      const service = (args[1] || '').replace('.service', '');
      if (!action || !service) return finish('usage: systemctl status|start|stop|restart|enable <service>', true);
      if (action === 'start' || action === 'restart' || action === 'enable') {
        state.services[service] = 'active';
        if (service === 'fail2ban') state.fail2banEnabled = true;
        return finish(`● ${service}.service — active (running)`);
      }
      if (action === 'stop') {
        state.services[service] = 'inactive';
        return finish(`○ ${service}.service — inactive (dead)`);
      }
      const st = state.services[service] || 'inactive';
      return finish(`● ${service}.service — ${st === 'active' ? 'active (running)' : 'inactive (dead)'}`);
    }

    case 'nginx':
      if (args.includes('-t')) {
        return finish('nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful');
      }
      state.services.nginx = 'active';
      return finish('Nginx web server is running on port 80.');

    case 'apache2':
      state.services.apache2 = 'active';
      return finish('Apache HTTP Server is active.');

    case 'mysqldump': {
      const db = args.filter((a) => !a.startsWith('-')).pop() || 'appdb';
      return finish(`-- MySQL dump completed for database '${db}'\n-- Backup written safely.`);
    }

    case 'pg_dump': {
      const db = args.filter((a) => !a.startsWith('-')).pop() || 'appdb';
      return finish(`-- PostgreSQL database dump completed for '${db}'.`);
    }

    case 'ssh-keygen':
      state.sshKeyGenerated = true;
      return finish(
        [
          'Generating public/private ed25519 key pair.',
          'Your identification has been saved in /home/student/.ssh/id_ed25519',
          'Your public key has been saved in /home/student/.ssh/id_ed25519.pub',
        ].join('\n')
      );

    case 'ssh-copy-id':
      return finish(`Number of key(s) added: 1\nYou can now log in using key-based authentication to ${args[args.length - 1] || 'remote-server'}.`);

    case 'ssh':
      return finish(`Connected securely to ${args[args.length - 1] || 'student@192.168.1.20'} over SSH (port 22).`);

    case 'scp':
      if (args.length < 2) return finish('usage: scp <source> <user@host:destination>', true);
      return finish(`${args[0]}                                 100%   4.2KB   1.8MB/s   00:00\nSecure file transfer complete.`);

    case 'tar': {
      const archive = args.find((a) => a.endsWith('.tar') || a.endsWith('.tar.gz') || a.endsWith('.tgz'));
      if (archive && args.some((a) => a.includes('c'))) {
        const abs = resolvePath(state.cwd, archive);
        const { parent, name } = getParentAndName(state.fs, abs);
        if (parent && parent.type === 'dir') {
          parent.children = parent.children || {};
          parent.children[name] = makeFile(name, '[tar gzip backup archive]', 'rw-r--r--', '644');
        }
        return finish(`Created compressed archive '${archive}'.`);
      }
      return finish('Extracted / processed tar archive successfully.');
    }

    case 'rsync':
      if (args.length < 2) return finish('usage: rsync -avz <source> <destination>', true);
      return finish(
        `sending incremental file list\nsent 1,420 bytes  received 48 bytes\nSynchronized ${args[args.length - 2]} -> ${args[args.length - 1]}.`
      );

    case 'edquota':
      return finish(`Disk quota limits updated for user '${args[args.length - 1] || 'student'}' (soft: 500MB, hard: 600MB).`);

    case 'fail2ban-client':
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
        ].join('\n')
      );

    case 'auditctl':
      return finish('Audit rule added / active: monitoring /etc/passwd and unauthorized access events.');

    case 'getenforce':
      return finish('Enforcing (SELinux active)');

    case 'aa-status':
      return finish('apparmor module is loaded.\n28 profiles are in enforce mode.');

    case 'grep': {
      const pattern = args.find((a) => !a.startsWith('-'));
      const fileArg = args.filter((a) => !a.startsWith('-'))[1];
      if (!pattern) return finish('usage: grep <pattern> [file]', true);
      if (!fileArg) return finish(`(searching input for "${pattern}")`);
      const node = getNode(state.fs, resolvePath(state.cwd, fileArg));
      if (!node || node.type !== 'file') return finish(`grep: ${fileArg}: No such file or directory`, true);
      const matched = (node.content || '')
        .split('\n')
        .filter((line) => line.toLowerCase().includes(pattern.toLowerCase()));
      return finish(matched.join('\n') || `(no matches for "${pattern}")`);
    }

    default:
      if (cmd.startsWith('./') && cmd.endsWith('.sh')) {
        const scriptName = cmd.slice(2);
        const node = getNode(state.fs, resolvePath(state.cwd, scriptName));
        if (!node) return finish(`bash: ${cmd}: No such file or directory`, true);
        if (!node.permissions.includes('x')) {
          return finish(`bash: ${cmd}: Permission denied (Tip: run "chmod +x ${scriptName}" first!)`, true);
        }
        if (scriptName.includes('hello')) return finish('Hello from Linux Administration 25CS41I!');
        if (scriptName.includes('disk')) return finish('Checked /home usage: 42% (healthy, below 80% threshold).');
        return finish(`Executed ${cmd} successfully.`);
      }
      return finish(
        `Command not found: '${cmd}'. Type "help" to see supported commands or click a Hint on the right.`,
        true
      );
  }
}

export function executeCommand(rawInput: string, prevState: ShellState): CommandResult {
  const trimmed = rawInput.trim();
  const nextState = cloneState(prevState);

  if (!trimmed) {
    return { output: '', state: nextState };
  }

  nextState.commandLog.push(trimmed);
  // Cap the log so long lab sessions cannot grow memory without bound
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
      // Columnar `ls` output is space-separated on one line — split it so grep filters per entry
      const lines = leftRes.output
        .split('\n')
        .flatMap((line) => (line.includes('  ') ? line.split(/\s{2,}/).filter(Boolean) : [line]));
      const filtered = lines.filter((line) => line.toLowerCase().includes(term.toLowerCase()));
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
  'edquota', 'fail2ban-client', 'auditctl', 'getenforce', 'sleep', 'head', 'tail', 'history', 'clear', 'help', 'sudo', 'exit',
  'logout', 'aa-status',
];
