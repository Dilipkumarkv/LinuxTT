import { ShellFileNode, ShellState } from '../types';

export interface InspectionClue {
  label: string;
  en: string;
  kn: string;
  command: string;
}

export interface BreakFixScenario {
  id: string;
  weekId: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Exam Level';
  symptomEn: string;
  symptomKn: string;
  brokenStateSetup: (state: ShellState) => ShellState;
  inspectionClues: InspectionClue[];
  verifyFix: (command: string, state: ShellState) => boolean;
  fixCommand: string;
  resolutionEn: string;
  resolutionKn: string;
}

export interface CommandBuilderGroup {
  stepLabel: string;
  tokens: { value: string; hint: string }[];
}

function getChildDir(root: ShellFileNode, parts: string[]): ShellFileNode | null {
  let cursor: ShellFileNode = root;
  for (const part of parts) {
    if (!cursor.children || !cursor.children[part]) return null;
    cursor = cursor.children[part];
  }
  return cursor;
}

export const BREAK_FIX_SCENARIOS: Record<string, BreakFixScenario> = {
  'week-1': {
    id: 'bf-week-1',
    weekId: 'week-1',
    title: 'Server Misnamed & Unverified After Reboot',
    difficulty: 'Beginner',
    symptomEn:
      'A newly deployed college lab server rebooted with the wrong hostname ("broken-node"). Identify the issue and rename the host cleanly to "lab-pc01".',
    symptomKn:
      'ಹೊಸ ಕಾಲೇಜು ಲ್ಯಾಬ್ ಸರ್ವರ್ ರೀಬೂಟ್ ಆದ ನಂತರ ತಪ್ಪು hostname ("broken-node") ತೋರಿಸುತ್ತಿದೆ. ಪರಿಶೀಲಿಸಿ ಅದನ್ನು "lab-pc01" ಎಂದು ಸರಿಪಡಿಸಿ.',
    brokenStateSetup: (state) => {
      state.hostname = 'broken-node';
      if (state.fs.children?.etc?.children?.hostname) {
        state.fs.children.etc.children.hostname.content = 'broken-node\n';
      }
      return state;
    },
    inspectionClues: [
      {
        label: 'Check current hostname & OS details',
        en: 'Inspect the current host identity and kernel info.',
        kn: 'ಪ್ರಸ್ತುತ hostname ಮತ್ತು OS ವಿವರ ಪರಿಶೀಲಿಸಿ.',
        command: 'hostnamectl',
      },
      {
        label: 'Inspect recent boot & system logs',
        en: 'Look at systemd logs to confirm clean boot.',
        kn: 'ಸಿಸ್ಟಮ್ ಬೂಟ್ ಲಾಗ್‌ಗಳನ್ನು ನೋಡಿ.',
        command: 'journalctl -n 5',
      },
    ],
    verifyFix: (_cmd, state) => state.hostname === 'lab-pc01',
    fixCommand: 'sudo hostnamectl set-hostname lab-pc01',
    resolutionEn:
      'You updated the system hostname using hostnamectl. Real administrators always verify identity and logs right after provisioning.',
    resolutionKn:
      'ನೀವು hostnamectl ಮೂಲಕ ಸರ್ವರ್ ಹೆಸರನ್ನು ಸರಿಯಾಗಿ ಬದಲಾಯಿಸಿದ್ದೀರಿ. ಹೊಸ ಸರ್ವರ್ ಸೆಟ್ ಮಾಡಿದಾಗ ಇದು ಮೊದಲ ಹಂತ.',
  },
  'week-2': {
    id: 'bf-week-2',
    weekId: 'week-2',
    title: 'Backup Script Refuses to Run (Permission Denied)',
    difficulty: 'Beginner',
    symptomEn:
      'A student wrote "hello.sh" to automate lab greetings, but running "./hello.sh" fails with Permission denied. Diagnose why and fix it so it executes cleanly.',
    symptomKn:
      '"hello.sh" ಸ್ಕ್ರಿಪ್ಟ್ ರನ್ ಮಾಡಿದಾಗ Permission denied ದೋಷ ಬರುತ್ತಿದೆ. ಅದರ ಪರ್ಮಿಷನ್ ಪರಿಶೀಲಿಸಿ, ರನ್ ಆಗುವಂತೆ ಸರಿಪಡಿಸಿ.',
    brokenStateSetup: (state) => {
      const hello = getChildDir(state.fs, ['home', 'student', 'hello.sh']);
      if (hello) {
        hello.permissions = 'rw-r--r--';
        hello.octal = '644';
      }
      return state;
    },
    inspectionClues: [
      {
        label: 'Try running the script to see the real error',
        en: 'Reproduce the failure first like a real engineer.',
        kn: 'ಮೊದಲು ಸ್ಕ್ರಿಪ್ಟ್ ರನ್ ಮಾಡಿ ಏನು ದೋಷ ಬರುತ್ತದೆ ನೋಡಿ.',
        command: './hello.sh',
      },
      {
        label: 'Check if execute (x) bit is missing',
        en: 'List file permissions in long format.',
        kn: 'ಫೈಲ್‌ಗೆ execute (x) ಅನುಮತಿ ಇದೆಯೇ ಎಂದು ls -l ನಿಂದ ನೋಡಿ.',
        command: 'ls -l hello.sh',
      },
    ],
    verifyFix: (cmd, state) => {
      const hello = getChildDir(state.fs, ['home', 'student', 'hello.sh']);
      return Boolean(
        hello?.permissions.includes('x') &&
          (cmd.includes('./hello.sh') ||
            state.commandLog.some((c) => c.trim() === './hello.sh'))
      );
    },
    fixCommand: 'chmod +x hello.sh && ./hello.sh',
    resolutionEn:
      'Adding execute (+x) permission lets Linux launch the script through its #!/bin/bash shebang.',
    resolutionKn:
      'chmod +x ಕೊಟ್ಟ ನಂತರ ಫೈಲ್‌ಗೆ ರನ್ ಆಗುವ ಅನುಮತಿ ಸಿಕ್ಕಿತು ಮತ್ತು ./hello.sh ಯಶಸ್ವಿಯಾಗಿ ನಡೆಯಿತು.',
  },
  'week-3': {
    id: 'bf-week-3',
    weekId: 'week-3',
    title: 'Team Project Folder Accidentally Locked (000)',
    difficulty: 'Beginner',
    symptomEn:
      'Someone mistakenly locked "project_dir" with permissions 000! Restore secure owner+group full access (770) while keeping outsiders blocked.',
    symptomKn:
      'ಯಾರೋ ತಪ್ಪಾಗಿ "project_dir" ಫೋಲ್ಡರ್‌ಗೆ 000 ಪರ್ಮಿಷನ್ ಹಾಕಿ ಲಾಕ್ ಮಾಡಿದ್ದಾರೆ! ಮಾಲೀಕ ಮತ್ತು ಗುಂಪಿಗೆ ಪೂರ್ಣ ಪ್ರವೇಶ (770) ಮರುಸ್ಥಾಪಿಸಿ.',
    brokenStateSetup: (state) => {
      const proj = getChildDir(state.fs, ['home', 'student', 'project_dir']);
      if (proj) {
        proj.permissions = '---------';
        proj.octal = '000';
      }
      return state;
    },
    inspectionClues: [
      {
        label: 'Inspect current broken permissions',
        en: 'Check octal and symbolic permissions on project_dir.',
        kn: 'project_dir ನ ಪ್ರಸ್ತುತ ಪರ್ಮಿಷನ್ ನೋಡಿ.',
        command: 'ls -ld project_dir',
      },
      {
        label: 'Calculate 770 (rwxrwx---)',
        en: 'User=7 (rwx), Group=7 (rwx), Others=0 (---).',
        kn: 'User=7 (rwx), Group=7 (rwx), Others=0 (---) ಆಗುವಂತೆ chmod ಬಳಸಿ.',
        command: 'chmod 770 project_dir',
      },
    ],
    verifyFix: (_cmd, state) => {
      const proj = getChildDir(state.fs, ['home', 'student', 'project_dir']);
      return proj?.octal === '770';
    },
    fixCommand: 'chmod 770 project_dir',
    resolutionEn:
      'project_dir is now 770 (rwxrwx---): the team can collaborate freely while unauthorized users remain locked out.',
    resolutionKn:
      'ಈಗ project_dir ಪರ್ಮಿಷನ್ 770 (rwxrwx---) ಆಗಿದೆ — ತಂಡದ ಸದಸ್ಯರಿಗೆ ಪ್ರವೇಶ ಸಿಕ್ಕಿತು ಮತ್ತು ಹೊರಗಿನವರಿಗೆ ಸುರಕ್ಷಿತವಾಗಿ ನಿರ್ಬಂಧವಿದೆ.',
  },
  'week-4': {
    id: 'bf-week-4',
    weekId: 'week-4',
    title: 'New Intern "ravi" Cannot Access Dev Group Resources',
    difficulty: 'Intermediate',
    symptomEn:
      'User "ravi" exists on the server, and group "developers" exists, but Ravi was never added to the "developers" group! Verify his groups and add him properly without removing existing groups.',
    symptomKn:
      '"ravi" ಬಳಕೆದಾರ ಮತ್ತು "developers" ಗುಂಪು ಇವೆ, ಆದರೆ ravi ಅನ್ನು ಆ ಗುಂಪಿಗೆ ಸೇರಿಸಿಲ್ಲ! ಹಳೆಯ ಗುಂಪುಗಳು ಹೋಗದಂತೆ ravi ಅನ್ನು developers ಗುಂಪಿಗೆ ಸೇರಿಸಿ.',
    brokenStateSetup: (state) => {
      if (!state.groups.includes('developers')) {
        state.groups.push('developers');
      }
      state.users['ravi'] = { groups: ['ravi'], passwordSet: true, maxDays: 90 };
      return state;
    },
    inspectionClues: [
      {
        label: 'Inspect Ravi’s current group membership',
        en: 'Check which groups user ravi belongs to right now.',
        kn: 'ravi ಈಗ ಯಾವ ಗುಂಪುಗಳಲ್ಲಿದ್ದಾನೆ ಎಂದು id ravi ನಿಂದ ನೋಡಿ.',
        command: 'id ravi',
      },
      {
        label: 'Append supplementary group safely (-aG)',
        en: 'Always use -aG with usermod to append without wiping old groups.',
        kn: 'ಹಳೆಯ ಗುಂಪುಗಳನ್ನು ಉಳಿಸಿಕೊಂಡು ಹೊಸ ಗುಂಪು ಸೇರಿಸಲು usermod -aG ಬಳಸಿ.',
        command: 'sudo usermod -aG developers ravi',
      },
    ],
    verifyFix: (_cmd, state) =>
      Boolean(state.users['ravi']?.groups.includes('developers')),
    fixCommand: 'sudo usermod -aG developers ravi',
    resolutionEn:
      'Ravi is now a member of "developers" while retaining his primary group — confirmed cleanly via "id ravi".',
    resolutionKn:
      'ravi ಈಗ ಸುರಕ್ಷಿತವಾಗಿ "developers" ಗುಂಪಿಗೆ ಸೇರ್ಪಡೆಯಾಗಿದ್ದಾನೆ. id ravi ಮೂಲಕ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಬಹುದು.',
  },
  'week-5': {
    id: 'bf-week-5',
    weekId: 'week-5',
    title: 'Runaway Script Freezing the College Server (96% CPU)',
    difficulty: 'Beginner',
    symptomEn:
      'The server has slowed to a crawl! A rogue process (PID 1450: python3 heavy_job.py) is eating 96% CPU. Inspect running processes and terminate PID 1450.',
    symptomKn:
      'ಸರ್ವರ್ ತುಂಬಾ ನಿಧಾನವಾಗಿದೆ! ಒಂದು ಅನಿಯಂತ್ರಿತ ಪ್ರೋಗ್ರಾಂ (PID 1450) 96% CPU ತಿನ್ನುತ್ತಿದೆ. ಪ್ರಕ್ರಿಯೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ PID 1450 ಅನ್ನು ನಿಲ್ಲಿಸಿ.',
    brokenStateSetup: (state) => {
      const target = state.processes.find((p) => p.pid === 1450);
      if (target) {
        target.cpu = 96.4;
      } else {
        state.processes.push({
          pid: 1450,
          user: 'student',
          cpu: 96.4,
          mem: 14.2,
          nice: 0,
          stat: 'R',
          command: 'python3 heavy_job.py',
        });
      }
      return state;
    },
    inspectionClues: [
      {
        label: 'Find the process consuming high CPU',
        en: 'List running processes with CPU% and PID.',
        kn: 'ಯಾವ PID ಹೆಚ್ಚು CPU ಬಳಸುತ್ತಿದೆ ಎಂದು ps aux ನಿಂದ ಹುಡುಕಿ.',
        command: 'ps aux',
      },
      {
        label: 'Terminate the runaway process by PID',
        en: 'Send a termination signal to PID 1450.',
        kn: 'PID 1450 ಅನ್ನು kill ಕಮಾಂಡ್ ಮೂಲಕ ನಿಲ್ಲಿಸಿ.',
        command: 'kill 1450',
      },
    ],
    verifyFix: (_cmd, state) => !state.processes.some((p) => p.pid === 1450),
    fixCommand: 'kill 1450',
    resolutionEn:
      'PID 1450 has been stopped and CPU load is back to normal. Always identify the exact PID before running kill.',
    resolutionKn:
      'PID 1450 ನಿಂತಿದೆ ಮತ್ತು ಸರ್ವರ್ ವೇಗ ಸಹಜ ಸ್ಥಿತಿಗೆ ಮರಳಿದೆ.',
  },
  'week-6': {
    id: 'bf-week-6',
    weekId: 'week-6',
    title: 'Automated Nightly Disk Alert Cron Job Missing',
    difficulty: 'Intermediate',
    symptomEn:
      'The disk monitoring cron schedule was accidentally cleared! Inspect crontab and schedule a new cron job (using crontab -e) to restore automated monitoring.',
    symptomKn:
      'ಡಿಸ್ಕ್ ಮಾನಿಟರಿಂಗ್ cron ವೇಳಾಪಟ್ಟಿ ಅಳಿಸಿಹೋಗಿದೆ! crontab -l ನೋಡಿ, ನಂತರ crontab -e ಮೂಲಕ ಹೊಸ ಸ್ವಯಂಚಾಲಿತ ಕೆಲಸವನ್ನು ಸೇರಿಸಿ.',
    brokenStateSetup: (state) => {
      state.cronJobs = [];
      return state;
    },
    inspectionClues: [
      {
        label: 'Verify current crontab entries',
        en: 'Check if any scheduled cron jobs exist right now.',
        kn: 'ಈಗ ಯಾವುದಾದರೂ cron ಕೆಲಸ ಇದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.',
        command: 'crontab -l',
      },
      {
        label: 'Add a scheduled cron job',
        en: 'Open crontab editor to register a recurring task.',
        kn: 'crontab -e ರನ್ ಮಾಡಿ ನಿಗದಿತ ಕೆಲಸ ಸೇರಿಸಿ.',
        command: 'crontab -e',
      },
    ],
    verifyFix: (_cmd, state) => state.cronJobs.length > 0,
    fixCommand: 'crontab -e',
    resolutionEn:
      'Automated cron scheduling is restored! Now Linux runs the disk alert check automatically without manual effort.',
    resolutionKn:
      'Cron ವೇಳಾಪಟ್ಟಿ ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ — ಈಗ ಸಿಸ್ಟಮ್ ತಾನಾಗಿಯೇ ನಿಯಮಿತವಾಗಿ ಡಿಸ್ಕ್ ಪರಿಶೀಲಿಸುತ್ತದೆ.',
  },
  'week-7': {
    id: 'bf-week-7',
    weekId: 'week-7',
    title: 'Swap Memory Disabled — Out-of-Memory Risk',
    difficulty: 'Beginner',
    symptomEn:
      'Swap memory has been turned OFF on this server, risking sudden crashes when RAM fills up. Inspect memory with free -h and re-enable swap space.',
    symptomKn:
      'ಈ ಸರ್ವರ್‌ನಲ್ಲಿ Swap ಮೆಮೊರಿ ಆಫ್ ಆಗಿದೆ — RAM ತುಂಬಿದರೆ ಸಿಸ್ಟಮ್ ಕ್ರ್ಯಾಶ್ ಆಗಬಹುದು. free -h ನೋಡಿ Swap ಅನ್ನು ಮತ್ತೆ ಆನ್ ಮಾಡಿ.',
    brokenStateSetup: (state) => {
      state.swapEnabled = false;
      return state;
    },
    inspectionClues: [
      {
        label: 'Check current RAM and Swap status',
        en: 'Notice Swap shows 0B active.',
        kn: 'RAM ಮತ್ತು Swap ಸ್ಥಿತಿ ನೋಡಲು free -h ರನ್ ಮಾಡಿ.',
        command: 'free -h',
      },
      {
        label: 'Re-activate swap file',
        en: 'Enable swap space with swapon.',
        kn: 'Swap ಅನ್ನು ಆನ್ ಮಾಡಲು sudo swapon /swapfile ಬಳಸಿ.',
        command: 'sudo swapon /swapfile',
      },
    ],
    verifyFix: (_cmd, state) => state.swapEnabled === true,
    fixCommand: 'sudo swapon /swapfile',
    resolutionEn:
      'Swap is active again! Run free -h anytime to verify your emergency memory buffer is online.',
    resolutionKn:
      'Swap ಮೆಮೊರಿ ಮತ್ತೆ ಸಕ್ರಿಯವಾಗಿದೆ. ಈಗ RAM ತುಂಬಿದರೂ ಸರ್ವರ್ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ.',
  },
  'week-8': {
    id: 'bf-week-8',
    weekId: 'week-8',
    title: 'Backup Data Drive (/dev/sdb1) Is Unmounted',
    difficulty: 'Intermediate',
    symptomEn:
      'The backup partition /dev/sdb1 was disconnected after maintenance and is no longer mounted at /mnt/data. Check mounted drives and mount /dev/sdb1 onto /mnt/data.',
    symptomKn:
      'ಬ್ಯಾಕಪ್ ಡಿಸ್ಕ್ /dev/sdb1 ಅನ್‌ಮೌಂಟ್ ಆಗಿದೆ! ಪ್ರಸ್ತುತ ಡ್ರೈವ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, /dev/sdb1 ಅನ್ನು /mnt/data ಗೆ ಮೌಂಟ್ ಮಾಡಿ.',
    brokenStateSetup: (state) => {
      state.mountedDrives = state.mountedDrives.filter(
        (d) => d.mountPoint !== '/mnt/data'
      );
      return state;
    },
    inspectionClues: [
      {
        label: 'Check currently mounted filesystems',
        en: 'Notice /mnt/data is missing from df -h output.',
        kn: 'df -h ರನ್ ಮಾಡಿ /mnt/data ಕಾಣಿಸುತ್ತಿದೆಯೇ ಎಂದು ನೋಡಿ.',
        command: 'df -h',
      },
      {
        label: 'Mount /dev/sdb1 to /mnt/data',
        en: 'Attach the block device to the /mnt/data folder.',
        kn: 'sudo mount /dev/sdb1 /mnt/data ಮೂಲಕ ಡಿಸ್ಕ್ ಜೋಡಿಸಿ.',
        command: 'sudo mount /dev/sdb1 /mnt/data',
      },
    ],
    verifyFix: (_cmd, state) =>
      state.mountedDrives.some((d) => d.mountPoint === '/mnt/data'),
    fixCommand: 'sudo mount /dev/sdb1 /mnt/data',
    resolutionEn:
      '/dev/sdb1 is mounted cleanly at /mnt/data and ready for backups again.',
    resolutionKn:
      '/dev/sdb1 ಯಶಸ್ವಿಯಾಗಿ /mnt/data ಫೋಲ್ಡರ್‌ಗೆ ಜೋಡಣೆಯಾಗಿದೆ.',
  },
  'week-9': {
    id: 'bf-week-9',
    weekId: 'week-9',
    title: 'Missing "htop" Monitoring Tool on Lab Server',
    difficulty: 'Beginner',
    symptomEn:
      'An instructor needs the interactive process monitor "htop", but it is not installed on this machine. Update package lists and install htop using apt.',
    symptomKn:
      'ಈ ಲ್ಯಾಬ್ ಸರ್ವರ್‌ನಲ್ಲಿ "htop" ಪ್ಯಾಕೇಜ್ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿಲ್ಲ. apt ಬಳಸಿ htop ಅನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ.',
    brokenStateSetup: (state) => {
      state.installedPackages = state.installedPackages.filter(
        (pkg) => pkg !== 'htop'
      );
      return state;
    },
    inspectionClues: [
      {
        label: 'Refresh package repository index',
        en: 'Update the local apt cache first.',
        kn: 'ಮೊದಲು sudo apt update ಮೂಲಕ ಪ್ಯಾಕೇಜ್ ಪಟ್ಟಿ ತಾಜಾಗೊಳಿಸಿ.',
        command: 'sudo apt update',
      },
      {
        label: 'Install htop package',
        en: 'Fetch and install htop with dependencies.',
        kn: 'sudo apt install htop ರನ್ ಮಾಡಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ.',
        command: 'sudo apt install htop',
      },
    ],
    verifyFix: (_cmd, state) => state.installedPackages.includes('htop'),
    fixCommand: 'sudo apt install htop',
    resolutionEn:
      'htop is now installed and ready for real-time process monitoring.',
    resolutionKn:
      'htop ಪ್ಯಾಕೇಜ್ ಯಶಸ್ವಿಯಾಗಿ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿದೆ.',
  },
  'week-10': {
    id: 'bf-week-10',
    weekId: 'week-10',
    title: 'Firewall Disabled & Web Port 80 Blocked',
    difficulty: 'Intermediate',
    symptomEn:
      'The server firewall (UFW) is turned off and web traffic on port 80 is not configured. Allow port 80/tcp (or 80) and enable UFW to secure the server.',
    symptomKn:
      'ಸರ್ವರ್ Firewall (UFW) ಆಫ್ ಆಗಿದೆ ಮತ್ತು ವೆಬ್ ಪೋರ್ಟ್ 80 ಗೆ ನಿಯಮವಿಲ್ಲ. ಪೋರ್ಟ್ 80 ಗೆ ಅನುಮತಿ ನೀಡಿ UFW ಆನ್ ಮಾಡಿ.',
    brokenStateSetup: (state) => {
      state.ufwEnabled = false;
      state.ufwRules = [];
      return state;
    },
    inspectionClues: [
      {
        label: 'Check current firewall status',
        en: 'Verify whether UFW is inactive.',
        kn: 'UFW ಸಕ್ರಿಯವಾಗಿದೆಯೇ ಎಂದು ನೋಡಿ.',
        command: 'sudo ufw status',
      },
      {
        label: 'Allow web port 80 and turn on UFW',
        en: 'Add the allow rule for port 80, then enable the firewall.',
        kn: 'ಮೊದಲು ಪೋರ್ಟ್ 80 ಅನುಮತಿಸಿ, ನಂತರ ufw enable ಮಾಡಿ.',
        command: 'sudo ufw allow 80 && sudo ufw enable',
      },
    ],
    verifyFix: (_cmd, state) =>
      state.ufwEnabled &&
      state.ufwRules.some((r) => r.includes('80') || r.toLowerCase().includes('http')),
    fixCommand: 'sudo ufw allow 80 && sudo ufw enable',
    resolutionEn:
      'Firewall is active and port 80 is explicitly allowed — keeping the web server reachable and other ports protected.',
    resolutionKn:
      'UFW Firewall ಸಕ್ರಿಯವಾಗಿದೆ ಮತ್ತು ವೆಬ್ ಪೋರ್ಟ್ 80 ಗೆ ಸುರಕ್ಷಿತ ಅನುಮತಿ ನೀಡಲಾಗಿದೆ.',
  },
  'week-11': {
    id: 'bf-week-11',
    weekId: 'week-11',
    title: 'College Portal Down — Nginx Web Service Stopped',
    difficulty: 'Beginner',
    symptomEn:
      'Students report the college web portal is unreachable! Check the nginx service status with systemctl and bring nginx back online.',
    symptomKn:
      'ಕಾಲೇಜು ವೆಬ್ ಪೋರ್ಟಲ್ ಓಪನ್ ಆಗುತ್ತಿಲ್ಲ! systemctl ಬಳಸಿ nginx ಸೇವೆಯ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಸ್ಟಾರ್ಟ್ ಮಾಡಿ.',
    brokenStateSetup: (state) => {
      state.services = { ...state.services, nginx: 'inactive' };
      return state;
    },
    inspectionClues: [
      {
        label: 'Check if nginx is dead/inactive',
        en: 'Inspect service state with systemctl status.',
        kn: 'nginx ಸೇವೆ ನಿಂತಿದೆಯೇ ಎಂದು systemctl status nginx ನಿಂದ ನೋಡಿ.',
        command: 'systemctl status nginx',
      },
      {
        label: 'Start the nginx service',
        en: 'Bring the web server back up cleanly.',
        kn: 'sudo systemctl start nginx ಮೂಲಕ ವೆಬ್ ಸರ್ವರ್ ಸ್ಟಾರ್ಟ್ ಮಾಡಿ.',
        command: 'sudo systemctl start nginx',
      },
    ],
    verifyFix: (_cmd, state) => state.services['nginx'] === 'active',
    fixCommand: 'sudo systemctl start nginx',
    resolutionEn:
      'Nginx is active (running) again! Checking systemctl status before and after starting a service is standard server ops practice.',
    resolutionKn:
      'Nginx ವೆಬ್ ಸರ್ವರ್ ಮತ್ತೆ active (running) ಆಗಿದೆ — ವೆಬ್ ಪೋರ್ಟಲ್ ಈಗ ಕೆಲಸ ಮಾಡುತ್ತಿದೆ.',
  },
  'week-12': {
    id: 'bf-week-12',
    weekId: 'week-12',
    title: 'Passwordless SSH Login Failing — Missing SSH Key Pair',
    difficulty: 'Intermediate',
    symptomEn:
      'Automated remote backups over SSH keep asking for a password because no SSH key pair exists yet on this admin machine. Generate a fresh SSH key pair using ssh-keygen.',
    symptomKn:
      'ರಿಮೋಟ್ ಬ್ಯಾಕಪ್ ಮಾಡುವಾಗ ಪದೇ ಪದೇ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುತ್ತಿದೆ, ಏಕೆಂದರೆ SSH ಕೀ ಜೋಡಿ ಇನ್ನೂ ರಚಿಸಿಲ್ಲ. ssh-keygen ಮೂಲಕ ಕೀ ರಚಿಸಿ.',
    brokenStateSetup: (state) => {
      state.sshKeyGenerated = false;
      return state;
    },
    inspectionClues: [
      {
        label: 'Generate RSA SSH key pair',
        en: 'Create public and private keys inside ~/.ssh/.',
        kn: 'ssh-keygen -t rsa ರನ್ ಮಾಡಿ ಹೊಸ SSH ಕೀ ಜೋಡಿ ರಚಿಸಿ.',
        command: 'ssh-keygen -t rsa',
      },
    ],
    verifyFix: (_cmd, state) => state.sshKeyGenerated === true,
    fixCommand: 'ssh-keygen -t rsa',
    resolutionEn:
      'SSH key pair generated! You can now copy the public key to remote servers with ssh-copy-id for secure key-based login.',
    resolutionKn:
      'SSH ಕೀ ಜೋಡಿ ಸಿದ್ಧವಾಗಿದೆ. ಇನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಪಾಸ್‌ವರ್ಡ್ ರಹಿತ ರಿಮೋಟ್ ಲಾಗಿನ್ ಬಳಸಬಹುದು.',
  },
  'week-13': {
    id: 'bf-week-13',
    weekId: 'week-13',
    title: 'Brute-Force SSH Attacks Detected — Fail2ban Stopped',
    difficulty: 'Exam Level',
    symptomEn:
      '/var/log/auth.log shows repeated failed root logins from 192.168.1.99, and Fail2ban protection is currently inactive! Inspect auth.log and start the fail2ban service.',
    symptomKn:
      '/var/log/auth.log ನಲ್ಲಿ 192.168.1.99 ನಿಂದ ಅನೇಕ ತಪ್ಪು ಲಾಗಿನ್ ದಾಳಿಗಳು ಕಾಣಿಸುತ್ತಿವೆ ಮತ್ತು Fail2ban ನಿಂತಿದೆ! ಲಾಗ್ ಪರಿಶೀಲಿಸಿ fail2ban ಸ್ಟಾರ್ಟ್ ಮಾಡಿ.',
    brokenStateSetup: (state) => {
      state.fail2banEnabled = false;
      state.services = { ...state.services, fail2ban: 'inactive' };
      return state;
    },
    inspectionClues: [
      {
        label: 'Inspect failed login attempts in auth.log',
        en: 'Read /var/log/auth.log to see the attacker IP.',
        kn: 'ದಾಳಿಯ ವಿವರ ನೋಡಲು cat /var/log/auth.log ರನ್ ಮಾಡಿ.',
        command: 'cat /var/log/auth.log',
      },
      {
        label: 'Start fail2ban intrusion prevention',
        en: 'Enable fail2ban using systemctl.',
        kn: 'sudo systemctl start fail2ban ಮೂಲಕ ರಕ್ಷಣೆ ಸಕ್ರಿಯಗೊಳಿಸಿ.',
        command: 'sudo systemctl start fail2ban',
      },
    ],
    verifyFix: (_cmd, state) =>
      state.services['fail2ban'] === 'active' || state.fail2banEnabled,
    fixCommand: 'sudo systemctl start fail2ban',
    resolutionEn:
      'Fail2ban is now actively monitoring SSH logs and auto-banning repeated brute-force attempts.',
    resolutionKn:
      'Fail2ban ಈಗ ಸಕ್ರಿಯವಾಗಿದ್ದು ತಪ್ಪು ಲಾಗಿನ್ ಪ್ರಯತ್ನಿಸುವ ಹ್ಯಾಕರ್ IP ಗಳನ್ನು ತಾನೇ ಬ್ಲಾಕ್ ಮಾಡುತ್ತದೆ.',
  },
  capstone: {
    id: 'bf-capstone',
    weekId: 'capstone',
    title: 'CIE Exam Audit Recovery — Broken /project Access & Service',
    difficulty: 'Exam Level',
    symptomEn:
      'During the CIE practical audit, /project is missing secure group permissions (currently 777 — unsafe for everyone!) and user "alice" is not in "devteam". Fix BOTH: put alice in devteam and lock /project to 770.',
    symptomKn:
      'CIE ಪ್ರಾಯೋಗಿಕ ಪರಿಶೀಲನೆಯಲ್ಲಿ ಎರಡು ಸಮಸ್ಯೆಗಳಿವೆ: /project ಫೋಲ್ಡರ್ 777 (ಅಸುರಕ್ಷಿತ!) ಆಗಿದೆ ಮತ್ತು "alice" ಇನ್ನೂ "devteam" ಗುಂಪಿನಲ್ಲಿಲ್ಲ. ಎರಡನ್ನೂ ಸರಿಪಡಿಸಿ.',
    brokenStateSetup: (state) => {
      if (!state.groups.includes('devteam')) state.groups.push('devteam');
      state.users['alice'] = { groups: ['alice'], passwordSet: true, maxDays: 90 };
      if (!state.fs.children) state.fs.children = {};
      state.fs.children['project'] = {
        type: 'dir',
        name: 'project',
        permissions: 'rwxrwxrwx',
        octal: '777',
        owner: 'root',
        group: 'devteam',
        size: 4096,
        acls: [],
        children: {},
      };
      return state;
    },
    inspectionClues: [
      {
        label: 'Check /project permissions & alice groups',
        en: 'Inspect both the folder and user account.',
        kn: 'ಫೋಲ್ಡರ್ ಪರ್ಮಿಷನ್ ಮತ್ತು alice ಗುಂಪುಗಳನ್ನು ನೋಡಿ.',
        command: 'ls -ld /project && id alice',
      },
      {
        label: 'Add alice to devteam & secure /project to 770',
        en: 'Use usermod -aG and chmod 770.',
        kn: 'usermod -aG ಮತ್ತು chmod 770 ಬಳಸಿ ಎರಡನ್ನೂ ಸರಿಪಡಿಸಿ.',
        command: 'sudo usermod -aG devteam alice && sudo chmod 770 /project',
      },
    ],
    verifyFix: (_cmd, state) => {
      const proj = state.fs.children?.['project'];
      const aliceInDev = Boolean(state.users['alice']?.groups.includes('devteam'));
      return Boolean(proj?.octal === '770' && aliceInDev);
    },
    fixCommand: 'sudo usermod -aG devteam alice && sudo chmod 770 /project',
    resolutionEn:
      'Excellent troubleshooting! Alice belongs to devteam and /project is locked down to 770 (rwxrwx---) — ready for full CIE practical marks.',
    resolutionKn:
      'ಅದ್ಭುತ! ಈಗ alice "devteam" ಸದಸ್ಯೆಯಾಗಿದ್ದಾಳೆ ಮತ್ತು /project ಫೋಲ್ಡರ್ ಸುರಕ್ಷಿತವಾಗಿ 770 ಆಗಿದೆ.',
  },
};

export const WEEK_COMMAND_BUILDERS: Record<string, CommandBuilderGroup[]> = {
  'week-1': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'uname', hint: 'Kernel info' },
        { value: 'lsb_release', hint: 'Distro info' },
        { value: 'uptime', hint: 'Run time' },
        { value: 'journalctl', hint: 'System logs' },
        { value: 'sudo hostnamectl', hint: 'Host name' },
      ],
    },
    {
      stepLabel: '2. Option / Action',
      tokens: [
        { value: '-a', hint: 'All info' },
        { value: '-r', hint: 'Kernel release' },
        { value: '-n 5', hint: 'Last 5 lines' },
        { value: 'set-hostname', hint: 'Rename host' },
      ],
    },
    {
      stepLabel: '3. Target',
      tokens: [
        { value: 'lab-pc01', hint: 'New hostname' },
        { value: '/etc/hostname', hint: 'Hostname file' },
      ],
    },
  ],
  'week-2': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'lsmod', hint: 'List modules' },
        { value: 'sudo modprobe', hint: 'Load module' },
        { value: 'chmod', hint: 'Set permission' },
        { value: './hello.sh', hint: 'Run script' },
        { value: 'cat', hint: 'Read file' },
      ],
    },
    {
      stepLabel: '2. Option / Mode',
      tokens: [
        { value: '+x', hint: 'Make executable' },
        { value: '-l', hint: 'Long list' },
      ],
    },
    {
      stepLabel: '3. Target',
      tokens: [
        { value: 'hello.sh', hint: 'Bash script' },
        { value: 'vfat', hint: 'Kernel module' },
      ],
    },
  ],
  'week-3': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'ls', hint: 'List files' },
        { value: 'chmod', hint: 'Change mode' },
        { value: 'sudo chown', hint: 'Change owner' },
        { value: 'sudo setfacl', hint: 'Set ACL rule' },
        { value: 'getfacl', hint: 'View ACLs' },
      ],
    },
    {
      stepLabel: '2. Option / Mode',
      tokens: [
        { value: '-ld', hint: 'Inspect dir' },
        { value: '770', hint: 'rwxrwx---' },
        { value: '755', hint: 'rwxr-xr-x' },
        { value: '-m u:student:rwx', hint: 'ACL user rule' },
      ],
    },
    {
      stepLabel: '3. Target',
      tokens: [
        { value: 'project_dir', hint: 'Project folder' },
        { value: 'file.txt', hint: 'Sample file' },
        { value: 'notes', hint: 'Notes folder' },
      ],
    },
  ],
  'week-4': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'sudo groupadd', hint: 'New group' },
        { value: 'sudo useradd', hint: 'New user' },
        { value: 'sudo usermod', hint: 'Edit user' },
        { value: 'id', hint: 'Check groups' },
        { value: 'sudo chage', hint: 'Password age' },
      ],
    },
    {
      stepLabel: '2. Option',
      tokens: [
        { value: '-m', hint: 'Create home' },
        { value: '-aG', hint: 'Append group' },
        { value: '-M 90', hint: '90-day expiry' },
      ],
    },
    {
      stepLabel: '3. Target',
      tokens: [
        { value: 'developers', hint: 'Group name' },
        { value: 'ravi', hint: 'User ravi' },
        { value: 'alice', hint: 'User alice' },
      ],
    },
  ],
  'week-5': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'ps', hint: 'Process list' },
        { value: 'top', hint: 'Live monitor' },
        { value: 'renice', hint: 'Change priority' },
        { value: 'kill', hint: 'Stop process' },
      ],
    },
    {
      stepLabel: '2. Option',
      tokens: [
        { value: 'aux', hint: 'All processes' },
        { value: '+10 -p', hint: 'Lower priority' },
        { value: '-9', hint: 'Force kill' },
      ],
    },
    {
      stepLabel: '3. Target PID',
      tokens: [
        { value: '1450', hint: 'heavy_job.py' },
        { value: '| grep nginx', hint: 'Filter nginx' },
      ],
    },
  ],
  'week-6': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'crontab', hint: 'Schedule jobs' },
        { value: 'mkfifo', hint: 'Named pipe' },
        { value: 'at', hint: 'One-time job' },
        { value: 'cat', hint: 'Inspect script' },
      ],
    },
    {
      stepLabel: '2. Option',
      tokens: [
        { value: '-l', hint: 'List schedule' },
        { value: '-e', hint: 'Add/Edit job' },
      ],
    },
    {
      stepLabel: '3. Target',
      tokens: [
        { value: 'mypipe', hint: 'FIFO pipe' },
        { value: 'disk_monitor.sh', hint: 'Monitor script' },
        { value: 'now + 1 minute', hint: 'Run time' },
      ],
    },
  ],
  'week-7': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'free', hint: 'RAM & Swap' },
        { value: 'vmstat', hint: 'Memory stats' },
        { value: 'sudo swapon', hint: 'Enable swap' },
        { value: 'sudo swapoff', hint: 'Disable swap' },
      ],
    },
    {
      stepLabel: '2. Option / Target',
      tokens: [
        { value: '-h', hint: 'Human readable' },
        { value: '--show', hint: 'List active swap' },
        { value: '/swapfile', hint: 'Swap file path' },
      ],
    },
  ],
  'week-8': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'df', hint: 'Disk free space' },
        { value: 'du', hint: 'Folder size' },
        { value: 'sudo mount', hint: 'Attach drive' },
        { value: 'sudo pvcreate', hint: 'Init LVM PV' },
        { value: 'sudo vgcreate', hint: 'Create LVM VG' },
      ],
    },
    {
      stepLabel: '2. Option / Device',
      tokens: [
        { value: '-h', hint: 'Human units' },
        { value: '-sh', hint: 'Summary size' },
        { value: '/dev/sdb1', hint: 'Data partition' },
        { value: 'datavg /dev/sdb', hint: 'Volume group' },
      ],
    },
    {
      stepLabel: '3. Mount / Folder',
      tokens: [
        { value: '/mnt/data', hint: 'Mount folder' },
        { value: '/home/student', hint: 'Home folder' },
      ],
    },
  ],
  'week-9': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'sudo apt', hint: 'Package manager' },
        { value: 'dpkg', hint: 'Low-level .deb' },
      ],
    },
    {
      stepLabel: '2. Action',
      tokens: [
        { value: 'update', hint: 'Refresh index' },
        { value: 'install', hint: 'Install app' },
        { value: 'remove', hint: 'Uninstall app' },
        { value: '-l', hint: 'List installed' },
      ],
    },
    {
      stepLabel: '3. Package',
      tokens: [
        { value: 'htop', hint: 'Process viewer' },
        { value: 'curl', hint: 'HTTP tool' },
        { value: 'git', hint: 'Version control' },
      ],
    },
  ],
  'week-10': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'ip', hint: 'Network IPs' },
        { value: 'ping', hint: 'Test reachability' },
        { value: 'netstat', hint: 'Open ports' },
        { value: 'sudo ufw', hint: 'Firewall' },
      ],
    },
    {
      stepLabel: '2. Action / Flag',
      tokens: [
        { value: 'a', hint: 'Show addresses' },
        { value: '-c 3', hint: '3 pings' },
        { value: '-tulnp', hint: 'Listening ports' },
        { value: 'allow', hint: 'Open port' },
        { value: 'enable', hint: 'Turn ON UFW' },
        { value: 'status', hint: 'Check rules' },
      ],
    },
    {
      stepLabel: '3. Target',
      tokens: [
        { value: '80', hint: 'HTTP port' },
        { value: '22/tcp', hint: 'SSH port' },
        { value: '8.8.8.8', hint: 'DNS server' },
      ],
    },
  ],
  'week-11': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'sudo systemctl', hint: 'Service control' },
        { value: 'mysqldump', hint: 'DB backup' },
        { value: 'cat', hint: 'Read config' },
      ],
    },
    {
      stepLabel: '2. Action',
      tokens: [
        { value: 'status', hint: 'Check running' },
        { value: 'start', hint: 'Start service' },
        { value: 'restart', hint: 'Reload service' },
        { value: 'enable', hint: 'Start on boot' },
      ],
    },
    {
      stepLabel: '3. Service / File',
      tokens: [
        { value: 'nginx', hint: 'Web server' },
        { value: 'mysql', hint: 'Database' },
        { value: '/etc/nginx/nginx.conf', hint: 'Nginx config' },
      ],
    },
  ],
  'week-12': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'ssh-keygen', hint: 'Create SSH key' },
        { value: 'tar', hint: 'Archive files' },
        { value: 'rsync', hint: 'Sync backup' },
        { value: 'scp', hint: 'Remote copy' },
      ],
    },
    {
      stepLabel: '2. Flags',
      tokens: [
        { value: '-t rsa', hint: 'RSA key' },
        { value: '-czvf', hint: 'Create .tar.gz' },
        { value: '-av', hint: 'Archive + verbose' },
      ],
    },
    {
      stepLabel: '3. Target',
      tokens: [
        { value: 'backup.tar.gz notes', hint: 'Backup notes' },
        { value: '/home/student/notes /mnt/data', hint: 'Sync to /mnt/data' },
      ],
    },
  ],
  'week-13': [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'cat', hint: 'Read logs' },
        { value: 'sudo systemctl', hint: 'Control service' },
        { value: 'sudo fail2ban-client', hint: 'Check bans' },
        { value: 'getenforce', hint: 'SELinux status' },
      ],
    },
    {
      stepLabel: '2. Action / Target',
      tokens: [
        { value: '/var/log/auth.log', hint: 'Login log' },
        { value: 'start fail2ban', hint: 'Enable Fail2ban' },
        { value: 'status sshd', hint: 'SSH jail status' },
        { value: '/etc/ssh/sshd_config', hint: 'SSH config' },
      ],
    },
  ],
  capstone: [
    {
      stepLabel: '1. Command',
      tokens: [
        { value: 'sudo groupadd', hint: 'Create group' },
        { value: 'sudo useradd', hint: 'Create user' },
        { value: 'sudo usermod', hint: 'Add to group' },
        { value: 'sudo mkdir', hint: 'Create dir' },
        { value: 'sudo chmod', hint: 'Lock permissions' },
        { value: 'sudo setfacl', hint: 'Add ACL' },
      ],
    },
    {
      stepLabel: '2. Flags',
      tokens: [
        { value: '-m', hint: 'Home dir' },
        { value: '-aG devteam', hint: 'Append devteam' },
        { value: '770', hint: 'Team only' },
        { value: '-m u:alice:rwx', hint: 'Alice full ACL' },
      ],
    },
    {
      stepLabel: '3. Target',
      tokens: [
        { value: 'devteam', hint: 'Team group' },
        { value: 'alice', hint: 'User alice' },
        { value: '/project', hint: 'Project folder' },
        { value: '/project/code', hint: 'Code subfolder' },
      ],
    },
  ],
};
