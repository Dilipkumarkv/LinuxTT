import { ShellFileNode, ShellState } from '../../types';

/**
 * Sanitizes user-provided content to prevent XSS when rendered in the terminal.
 * Strips HTML tags, script content, and dangerous protocols.
 */
export function sanitizeContent(content: string): string {
  return content
    // Remove script tags and their content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Remove all HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove javascript: protocol handlers
    .replace(/javascript:/gi, '')
    // Remove on* event handlers (word-boundary so "onclick=" at string start is caught too)
    .replace(/\bon\w+\s*=\s*["']?/gi, '')
    // Remove data: URIs that could contain scripts
    .replace(/data:text\/html/gi, '');
}

export function makeFile(
  name: string,
  content: string,
  permissions = 'rw-r--r--',
  octal = '644',
  owner = 'student',
  group = 'student'
): ShellFileNode {
  const clean = sanitizeContent(content);
  return {
    type: 'file',
    name,
    permissions,
    octal,
    owner,
    group,
    size: clean.length,
    content: clean,
    acls: [],
  };
}

export function makeDir(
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

/**
 * Validates that a resolved path stays within allowed filesystem boundaries.
 * Prevents path traversal attacks by ensuring the path doesn't escape root.
 */
export function validatePath(path: string, allowedRoots: string[] = ['/home/student', '/tmp', '/mnt', '/var/www']): string {
  // Normalize the path (resolve . and ..). A ".." that climbs to (or above) the
  // filesystem root is a traversal escape — clamp the result to the home dir.
  const HOME = '/home/student';
  const parts = path.split('/').filter(Boolean);
  const stack: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      if (stack.length === 0) return HOME;
      stack.pop();
      if (stack.length === 0) return HOME;
    } else {
      stack.push(part);
    }
  }
  const normalized = '/' + stack.join('/');

  // Check if path is within allowed roots
  const isAllowed = allowedRoots.some(root => 
    normalized === root || normalized.startsWith(root + '/')
  );

  if (!isAllowed) {
    // Allow access to /etc for reading config files (common use case)
    if (normalized.startsWith('/etc/') || normalized === '/etc') {
      return normalized;
    }
    // Allow access to /boot, /bin, /lib for system commands
    if (normalized.startsWith('/boot/') || normalized.startsWith('/bin/') || normalized.startsWith('/lib/')) {
      return normalized;
    }
    // Default to home directory if the path is outside allowed roots
    return HOME;
  }
  return normalized;
}

export function resolvePath(cwd: string, target: string): string {
  if (!target || target === '~') return '/home/student';
  let path = target.startsWith('~/')
    ? '/home/student/' + target.slice(2)
    : target.startsWith('/')
      ? target
      : `${cwd}/${target}`;

  return validatePath(path);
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

export function getParentAndName(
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

export function octalToRwx(octal: string): string | null {
  const clean = octal.length === 4 ? octal.slice(1) : octal;
  if (!/^[0-7]{3}$/.test(clean)) return null;
  const map = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
  return clean
    .split('')
    .map((d) => map[Number(d)])
    .join('');
}

export function applySymbolicChmod(currentRwx: string, expr: string): { rwx: string; octal: string } | null {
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

export function renderTree(node: ShellFileNode, prefix = '', isLast = true, depth = 0): string[] {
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

export function cloneState(state: ShellState): ShellState {
  return JSON.parse(JSON.stringify(state)) as ShellState;
}

export function createInitialFileSystem(): ShellFileNode {
  return makeDir('/', {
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
}
