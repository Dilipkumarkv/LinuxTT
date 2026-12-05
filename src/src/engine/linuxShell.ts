import { ShellFileNode, ShellState } from '../types';
import { 
  executeCommand, 
  AUTOCOMPLETE_COMMANDS,
  createInitialFileSystem,
  sanitizeContent,
  makeFile,
  makeDir,
  resolvePath,
  getNode,
  getParentAndName,
  octalToRwx,
  applySymbolicChmod,
  renderTree,
  cloneState
} from './modules';

export interface CommandResult {
  output: string;
  isError?: boolean;
  clear?: boolean;
  state: ShellState;
}

// Re-export all utility functions for backward compatibility
export { 
  sanitizeContent,
  makeFile,
  makeDir,
  resolvePath,
  getNode,
  getParentAndName,
  octalToRwx,
  applySymbolicChmod,
  renderTree,
  cloneState,
  createInitialFileSystem,
  AUTOCOMPLETE_COMMANDS 
};

/**
 * Creates the initial shell state with a complete Linux filesystem simulation.
 */
export function createInitialShellState(): ShellState {
  const rootFs = createInitialFileSystem();

  return {
    cwd: '/home/student',
    user: 'student',
    effectiveUser: 'student', // Track effective user for sudo
    sudoTimeout: 0, // Timestamp when sudo expires (0 = not active)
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

// Re-export the main execute function
export { executeCommand };
