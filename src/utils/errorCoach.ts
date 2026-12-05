import { AUTOCOMPLETE_COMMANDS } from '../engine/linuxShell';
import { ShellFileNode, ShellState } from '../types';

export interface ErrorCoachAdvice {
  categoryLabel: string;
  whyEn: string;
  whyKn: string;
  fixEn: string;
  fixKn: string;
  suggestedCommand?: string;
}

const WINDOWS_TO_LINUX: Record<
  string,
  { linux: string; whyEn: string; whyKn: string; fixEn: string; fixKn: string }
> = {
  dir: {
    linux: 'ls -la',
    whyEn: '"dir" is a Windows Command Prompt command, not standard Linux syntax.',
    whyKn: '"dir" ಎಂಬುದು Windows ಕಮಾಂಡ್ ಪ್ರಾಂಪ್ಟ್ ಕಮಾಂಡ್ ಆಗಿದೆ; ಇದು Linux ನಲ್ಲಿ ಬಳಕೆಯಲ್ಲಿಲ್ಲ.',
    fixEn: 'Use "ls" or "ls -la" to list all files and permissions in your current folder.',
    fixKn: 'ಈಗಿನ ಫೋಲ್ಡರ್‌ನಲ್ಲಿರುವ ಫೈಲ್‌ಗಳು ಮತ್ತು ಅನುಮತಿಗಳನ್ನು ನೋಡಲು "ls -la" ಬಳಸಿ.',
  },
  cls: {
    linux: 'clear',
    whyEn: '"cls" is the Windows command to clear the screen.',
    whyKn: 'ಸ್ಕ್ರೀನ್ ಸ್ವಚ್ಛಗೊಳಿಸಲು "cls" ಎಂಬುದು Windows ನಲ್ಲಿ ಬಳಸುವ ಕಮಾಂಡ್.',
    fixEn: 'Type "clear" or press Ctrl+L to clear the Linux terminal screen.',
    fixKn: 'Linux ಟರ್ಮಿನಲ್ ಕ್ಲಿಯರ್ ಮಾಡಲು "clear" ಟೈಪ್ ಮಾಡಿ ಅಥವಾ Ctrl+L ಒತ್ತಿ.',
  },
  ipconfig: {
    linux: 'ip a',
    whyEn: '"ipconfig" only works on Windows systems.',
    whyKn: '"ipconfig" ಕಮಾಂಡ್ ಕೇವಲ Windows ನಲ್ಲಿ ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
    fixEn: 'Use "ip a" in Linux to inspect network interfaces and IP addresses.',
    fixKn: 'Linux ನಲ್ಲಿ ನೆಟ್‌ವರ್ಕ್ ಮತ್ತು IP ವಿಳಾಸ ನೋಡಲು "ip a" ಕಮಾಂಡ್ ಬಳಸಿ.',
  },
  del: {
    linux: 'rm',
    whyEn: '"del" is a Windows command and is not recognized by Linux bash.',
    whyKn: '"del" ಎಂಬುದು Windows ಕಮಾಂಡ್; Linux bash ಇದನ್ನು ಗುರುತಿಸುವುದಿಲ್ಲ.',
    fixEn: 'Use "rm <filename>" to delete a file (or "rm -r <folder>" for folders).',
    fixKn: 'ಫೈಲ್ ಅಳಿಸಲು "rm <filename>" (ಫೋಲ್ಡರ್‌ಗೆ "rm -r <folder>") ಬಳಸಿ.',
  },
  copy: {
    linux: 'cp',
    whyEn: '"copy" is Windows syntax and does not exist as a Linux command.',
    whyKn: '"copy" ಎಂಬುದು Windows ಕಮಾಂಡ್ ಆಗಿದ್ದು, Linux ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ.',
    fixEn: 'Use "cp <source> <destination>" to copy files in Linux.',
    fixKn: 'Linux ನಲ್ಲಿ ಫೈಲ್ ಕಾಪಿ ಮಾಡಲು "cp <source> <destination>" ಬಳಸಿ.',
  },
  move: {
    linux: 'mv',
    whyEn: '"move" is Windows syntax rather than a Linux shell command.',
    whyKn: '"move" ಎಂಬುದು Windows ಕಮಾಂಡ್; Linux ನಲ್ಲಿ ಇದರ ಬದಲು ಬೇರೆ ಕಮಾಂಡ್ ಇದೆ.',
    fixEn: 'Use "mv <source> <destination>" to move or rename files.',
    fixKn: 'ಫೈಲ್ ಸ್ಥಳಾಂತರಿಸಲು ಅಥವಾ ಹೆಸರು ಬದಲಾಯಿಸಲು "mv <source> <destination>" ಬಳಸಿ.',
  },
  type: {
    linux: 'cat',
    whyEn: 'In Linux, "type" does not print file contents the way Windows CMD does.',
    whyKn: 'Windows ನಲ್ಲಿರುವಂತೆ "type" ಕಮಾಂಡ್ Linux ನಲ್ಲಿ ಫೈಲ್ ಒಳಗಿನ ಪಠ್ಯ ತೋರಿಸುವುದಿಲ್ಲ.',
    fixEn: 'Use "cat <filename>" to read and display a text file.',
    fixKn: 'ಫೈಲ್ ಒಳಗಿನ ಮಾಹಿತಿಯನ್ನು ಓದಲು "cat <filename>" ಬಳಸಿ.',
  },
  md: {
    linux: 'mkdir',
    whyEn: '"md" is a Windows shortcut for making directories.',
    whyKn: '"md" ಎಂಬುದು Windows ನಲ್ಲಿ ಹೊಸ ಫೋಲ್ಡರ್ ಮಾಡುವ ಶಾರ್ಟ್‌ಕಟ್ ಕಮಾಂಡ್.',
    fixEn: 'Use "mkdir <foldername>" to create a new folder in Linux.',
    fixKn: 'Linux ನಲ್ಲಿ ಹೊಸ ಫೋಲ್ಡರ್ ರಚಿಸಲು "mkdir <foldername>" ಬಳಸಿ.',
  },
  rd: {
    linux: 'rm -r',
    whyEn: '"rd" is a Windows command for removing directories.',
    whyKn: '"rd" ಎಂಬುದು Windows ನಲ್ಲಿ ಫೋಲ್ಡರ್ ಅಳಿಸುವ ಕಮಾಂಡ್.',
    fixEn: 'Use "rm -r <foldername>" to remove a directory in Linux.',
    fixKn: 'Linux ನಲ್ಲಿ ಫೋಲ್ಡರ್ ಅಳಿಸಲು "rm -r <foldername>" ಬಳಸಿ.',
  },
  ren: {
    linux: 'mv',
    whyEn: '"ren" is the Windows rename command.',
    whyKn: '"ren" ಎಂಬುದು Windows ನಲ್ಲಿ ಫೈಲ್ ಹೆಸರು ಬದಲಿಸುವ ಕಮಾಂಡ್.',
    fixEn: 'In Linux, use "mv <oldname> <newname>" to rename files or folders.',
    fixKn: 'Linux ನಲ್ಲಿ ಹೆಸರು ಬದಲಿಸಲು "mv <oldname> <newname>" ಬಳಸಿ.',
  },
  find: {
    linux: 'grep',
    whyEn: 'Windows "find" searches file contents; the Linux equivalent is "grep".',
    whyKn: '"find" ಎಂಬುದು Windows ಕಮಾಂಡ್ ಪ್ರಾಂಪ್ಟ್ ಕಮಾಂಡ್ ಆಗಿದೆ; ಇದು Linux ನಲ್ಲಿ ಬಳಕೆಯಲ್ಲಿಲ್ಲ.',
    fixEn: 'Use "grep <pattern> <file>" in Linux to search inside files.',
    fixKn: 'ಈಗಿನ ಫೋಲ್ಡರ್‌ನಲ್ಲಿರುವ ಫೈಲ್‌ಗಳು ಮತ್ತು ಅನುಮತಿಗಳನ್ನು ನೋಡಲು "grep" ಬಳಸಿ.',
  },
  tasklist: {
    linux: 'ps aux',
    whyEn: '"tasklist" is a Windows utility for listing processes.',
    whyKn: '"tasklist" ಎಂಬುದು Windows ನಲ್ಲಿ ಪ್ರೊಸೆಸ್‌ಗಳನ್ನು ತೋರಿಸುವ ಕಮಾಂಡ್.',
    fixEn: 'Use "ps aux" (or "top") in Linux to view all running processes.',
    fixKn: 'Linux ನಲ್ಲಿ ಚಾಲ್ತಿಯಲ್ಲಿರುವ ಪ್ರೊಸೆಸ್‌ಗಳನ್ನು ನೋಡಲು "ps aux" ಬಳಸಿ.',
  },
  taskkill: {
    linux: 'kill',
    whyEn: '"taskkill" is a Windows command for stopping processes.',
    whyKn: '"taskkill" ಎಂಬುದು Windows ನಲ್ಲಿ ಪ್ರೊಸೆಸ್ ನಿಲ್ಲಿಸುವ ಕಮಾಂಡ್.',
    fixEn: 'Use "kill <PID>" or "pkill <name>" in Linux to stop a process.',
    fixKn: 'Linux ನಲ್ಲಿ ಪ್ರೊಸೆಸ್ ನಿಲ್ಲಿಸಲು "kill <PID>" ಅಥವಾ "pkill <name>" ಬಳಸಿ.',
  },
  tracert: {
    linux: 'traceroute',
    whyEn: '"tracert" is the Windows spelling for tracing network hops.',
    whyKn: '"tracert" ಎಂಬುದು Windows ನಲ್ಲಿ ನೆಟ್‌ವರ್ಕ್ ಮಾರ್ಗ ನೋಡುವ ಕಮಾಂಡ್.',
    fixEn: 'Use "traceroute <host>" in Linux (for example, "traceroute 8.8.8.8").',
    fixKn: 'Linux ನಲ್ಲಿ ನೆಟ್‌ವರ್ಕ್ ಹಾದಿ ಪರೀಕ್ಷಿಸಲು "traceroute 8.8.8.8" ಬಳಸಿ.',
  },
};

const USAGE_HELPERS: Record<
  string,
  { fixEn: string; fixKn: string; example: string }
> = {
  sudo: {
    fixEn: 'Write the admin command right after "sudo", e.g., "sudo apt update".',
    fixKn: '"sudo" ನಂತರ ನೀವು ರನ್ ಮಾಡಬೇಕಾದ ಕಮಾಂಡ್ ಸೇರಿಸಿ, ಉದಾ: "sudo apt update".',
    example: 'sudo apt update',
  },
  mkdir: {
    fixEn: 'Give a folder name after "mkdir", e.g., "mkdir project_dir".',
    fixKn: '"mkdir" ನಂತರ ಹೊಸ ಫೋಲ್ಡರ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "mkdir project_dir".',
    example: 'mkdir project_dir',
  },
  touch: {
    fixEn: 'Give a filename after "touch", e.g., "touch notes.txt".',
    fixKn: '"touch" ನಂತರ ಹೊಸ ಫೈಲ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "touch notes.txt".',
    example: 'touch notes.txt',
  },
  cat: {
    fixEn: 'Specify which text file to read, e.g., "cat notes.txt".',
    fixKn: 'ಯಾವ ಫೈಲ್ ಓದಬೇಕು ಎಂದು ಹೆಸರು ಕೊಡಿ, ಉದಾ: "cat notes.txt".',
    example: 'cat notes.txt',
  },
  head: {
    fixEn: 'Pass a filename to view its first lines, e.g., "head /etc/passwd".',
    fixKn: 'ಫೈಲ್‌ನ ಮೊದಲ ಸಾಲುಗಳನ್ನು ನೋಡಲು ಹೆಸರು ಕೊಡಿ, ಉದಾ: "head /etc/passwd".',
    example: 'head /etc/passwd',
  },
  tail: {
    fixEn: 'Pass a filename to view its last lines, e.g., "tail /var/log/syslog".',
    fixKn: 'ಫೈಲ್‌ನ ಕೊನೆಯ ಸಾಲುಗಳನ್ನು ನೋಡಲು ಹೆಸರು ಕೊಡಿ, ಉದಾ: "tail /var/log/syslog".',
    example: 'tail /var/log/syslog',
  },
  cp: {
    fixEn: 'Provide both source and destination, e.g., "cp notes.txt notes_backup.txt".',
    fixKn: 'ಮೂಲ ಫೈಲ್ ಮತ್ತು ಹೊಸ ಹೆಸರು ಎರಡನ್ನೂ ಕೊಡಿ, ಉದಾ: "cp notes.txt notes_backup.txt".',
    example: 'cp notes.txt notes_backup.txt',
  },
  mv: {
    fixEn: 'Provide both current name and new name/path, e.g., "mv old.txt new.txt".',
    fixKn: 'ಹಳೆಯ ಹೆಸರು ಮತ್ತು ಹೊಸ ಹೆಸರು/ಜಾಗ ಎರಡನ್ನೂ ಕೊಡಿ, ಉದಾ: "mv old.txt new.txt".',
    example: 'mv notes.txt notes_old.txt',
  },
  rm: {
    fixEn: 'Specify the file to delete, e.g., "rm temp.txt" (use "rm -r" for folders).',
    fixKn: 'ಅಳಿಸಬೇಕಾದ ಫೈಲ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "rm temp.txt" (ಫೋಲ್ಡರ್‌ಗೆ "rm -r").',
    example: 'ls -la',
  },
  chmod: {
    fixEn: 'Pass a permission mode and a filename, e.g., "chmod 755 script.sh" or "chmod +x script.sh".',
    fixKn: 'ಅನುಮತಿ ಸಂಖ್ಯೆ ಮತ್ತು ಫೈಲ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "chmod 755 script.sh" ಅಥವಾ "chmod +x script.sh".',
    example: 'chmod 755 script.sh',
  },
  chown: {
    fixEn: 'Provide owner[:group] and target path, e.g., "sudo chown student:devteam /project".',
    fixKn: 'ಮಾಲೀಕ[:ಗುಂಪು] ಮತ್ತು ಫೈಲ್/ಫೋಲ್ಡರ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "sudo chown student:devteam /project".',
    example: 'sudo chown student:student notes.txt',
  },
  setfacl: {
    fixEn: 'Use format "sudo setfacl -m u:<user>:<rwx> <path>", e.g., "sudo setfacl -m u:alice:rwx /project".',
    fixKn: '"sudo setfacl -m u:<user>:<rwx> <path>" ಮಾದರಿ ಬಳಸಿ, ಉದಾ: "sudo setfacl -m u:alice:rwx /project".',
    example: 'sudo setfacl -m u:alice:rwx /project',
  },
  getfacl: {
    fixEn: 'Provide a file or folder path to inspect ACLs, e.g., "getfacl /project".',
    fixKn: 'ACL ಅನುಮತಿ ನೋಡಲು ಫೈಲ್ ಅಥವಾ ಫೋಲ್ಡರ್ ಪಥ ಕೊಡಿ, ಉದಾ: "getfacl /project".',
    example: 'getfacl /project',
  },
  useradd: {
    fixEn: 'Include a username to create, e.g., "sudo useradd -m alice".',
    fixKn: 'ಹೊಸ ಬಳಕೆದಾರರ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "sudo useradd -m alice".',
    example: 'sudo useradd -m alice',
  },
  groupadd: {
    fixEn: 'Include a group name to create, e.g., "sudo groupadd devteam".',
    fixKn: 'ಹೊಸ ಗುಂಪಿನ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "sudo groupadd devteam".',
    example: 'sudo groupadd devteam',
  },
  usermod: {
    fixEn: 'Use "sudo usermod -aG <group> <username>" to add a user to a group.',
    fixKn: 'ಬಳಕೆದಾರರನ್ನು ಗುಂಪಿಗೆ ಸೇರಿಸಲು "sudo usermod -aG <group> <username>" ಬಳಸಿ.',
    example: 'sudo usermod -aG devteam alice',
  },
  chage: {
    fixEn: 'Specify max password days and username, e.g., "sudo chage -M 90 student".',
    fixKn: 'ಪಾಸ್‌ವರ್ಡ್ ಅವಧಿ ಮತ್ತು ಬಳಕೆದಾರರ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "sudo chage -M 90 student".',
    example: 'sudo chage -M 90 student',
  },
  kill: {
    fixEn: 'Check active PIDs with "ps aux", then run "kill <PID>" (or "kill -9 <PID>").',
    fixKn: 'ಮೊದಲು "ps aux" ಮೂಲಕ PID ನೋಡಿ, ನಂತರ "kill <PID>" ರನ್ ಮಾಡಿ.',
    example: 'ps aux',
  },
  pkill: {
    fixEn: 'Specify the process name to terminate, e.g., "pkill sleep".',
    fixKn: 'ನಿಲ್ಲಿಸಬೇಕಾದ ಪ್ರೊಸೆಸ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "pkill sleep".',
    example: 'ps aux',
  },
  apt: {
    fixEn: 'Provide a package name after install/remove, e.g., "sudo apt install nginx".',
    fixKn: 'install ಅಥವಾ remove ನಂತರ ಪ್ಯಾಕೇಜ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "sudo apt install nginx".',
    example: 'sudo apt install nginx',
  },
  systemctl: {
    fixEn: 'Provide both an action and service name, e.g., "systemctl status ssh" or "sudo systemctl start nginx".',
    fixKn: 'ಕ್ರಿಯೆ (status/start/restart) ಮತ್ತು ಸರ್ವಿಸ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "systemctl status ssh".',
    example: 'systemctl status ssh',
  },
  grep: {
    fixEn: 'Provide a search word and filename, e.g., "grep root /etc/passwd".',
    fixKn: 'ಹುಡುಕಬೇಕಾದ ಪದ ಮತ್ತು ಫೈಲ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "grep root /etc/passwd".',
    example: 'grep root /etc/passwd',
  },
  scp: {
    fixEn: 'Provide source file and remote destination, e.g., "scp notes.txt student@192.168.1.20:/home/student/".',
    fixKn: 'ಮೂಲ ಫೈಲ್ ಮತ್ತು ದೂರದ ಸರ್ವಿಸ್ ವಿಳಾಸ ಕೊಡಿ, ಉದಾ: "scp notes.txt student@192.168.1.20:/home/student/".',
    example: 'scp notes.txt student@192.168.1.20:/home/student/',
  },
  rsync: {
    fixEn: 'Provide source and destination paths, e.g., "rsync -avz /project /backup/".',
    fixKn: 'ಮೂಲ ಮತ್ತು ಗಮ್ಯಸ್ಥಾನ ಎರಡನ್ನೂ ಕೊಡಿ, ಉದಾ: "rsync -avz /project /backup/".',
    example: 'rsync -avz /project /backup/',
  },
  umount: {
    fixEn: 'Specify the mount point to unmount, e.g., "sudo umount /mnt/data".',
    fixKn: 'ಅನ್‌ಮೌಂಟ್ ಮಾಡಬೇಕಾದ ಜಾಗದ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "sudo umount /mnt/data".',
    example: 'sudo umount /mnt/data',
  },
  mkfifo: {
    fixEn: 'Give a name for the named pipe, e.g., "mkfifo mypipe".',
    fixKn: 'ನೇಮ್ಡ್ ಪೈಪ್‌ಗೆ ಒಂದು ಹೆಸರು ಕೊಡಿ, ಉದಾ: "mkfifo mypipe".',
    example: 'mkfifo mypipe',
  },
  modprobe: {
    fixEn: 'Specify a kernel module name, e.g., "sudo modprobe vfat".',
    fixKn: 'ಕರ್ನಲ್ ಮಾಡ್ಯೂಲ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "sudo modprobe vfat".',
    example: 'sudo modprobe vfat',
  },
  rmmod: {
    fixEn: 'Specify a loaded module name to unload, e.g., "sudo rmmod vfat".',
    fixKn: 'ತೆಗೆದುಹಾಕಬೇಕಾದ ಮಾಡ್ಯೂಲ್ ಹೆಸರು ಕೊಡಿ, ಉದಾ: "sudo rmmod vfat".',
    example: 'lsmod',
  },
};

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function findClosestCommand(cmd: string): string | null {
  const lower = cmd.toLowerCase();
  let best: string | null = null;
  let bestDist = Infinity;

  for (const candidate of AUTOCOMPLETE_COMMANDS) {
    const dist = levenshtein(lower, candidate);
    const maxAllowed = candidate.length <= 3 ? 1 : 2;
    if (dist <= maxAllowed && dist < bestDist) {
      bestDist = dist;
      best = candidate;
    }
  }
  return best;
}

function getDirNode(fsRoot: ShellFileNode, cwd: string): ShellFileNode | null {
  const parts = cwd.split('/').filter(Boolean);
  let current: ShellFileNode | undefined = fsRoot;
  for (const part of parts) {
    if (!current || current.type !== 'dir' || !current.children) return null;
    current = current.children[part];
  }
  return current ?? null;
}

function findClosestEntryInCwd(
  state: ShellState,
  targetName: string
): { exactCaseMatch?: string; typoMatch?: string; entries: string[] } {
  const dirNode = getDirNode(state.fs, state.cwd);
  if (!dirNode?.children) return { entries: [] };

  const entries = Object.keys(dirNode.children);
  const cleanTarget = targetName.replace(/^\.\//, '').replace(/\/$/, '');
  const lowerTarget = cleanTarget.toLowerCase();

  for (const entry of entries) {
    if (entry.toLowerCase() === lowerTarget && entry !== cleanTarget) {
      return { exactCaseMatch: entry, entries };
    }
  }

  let best: string | undefined;
  let bestDist = Infinity;
  for (const entry of entries) {
    const dist = levenshtein(lowerTarget, entry.toLowerCase());
    const maxDist = entry.length <= 4 ? 1 : 2;
    if (dist <= maxDist && dist < bestDist) {
      bestDist = dist;
      best = entry;
    }
  }
  return { typoMatch: best, entries };
}

function replaceLastToken(trimmed: string, oldToken: string, newToken: string): string {
  const idx = trimmed.lastIndexOf(oldToken);
  if (idx === -1) return trimmed;
  return `${trimmed.slice(0, idx)}${newToken}${trimmed.slice(idx + oldToken.length)}`;
}

/**
 * Deterministic, offline-ready Friendly Error Coach.
 * Analyzes failed Linux shell commands and produces calm, structured guidance
 * in BOTH English and Kannada explaining WHY it failed and HOW to fix it.
 */
export function analyzeTerminalError(
  rawInput: string,
  errorText: string,
  state: ShellState
): ErrorCoachAdvice | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const parts = trimmed.split(/\s+/);
  const firstToken = parts[0];
  const hasSudo = firstToken.toLowerCase() === 'sudo';
  const cmdToken = hasSudo ? parts[1] || '' : firstToken;
  const cmdLower = cmdToken.toLowerCase();
  const argTokens = hasSudo ? parts.slice(2) : parts.slice(1);
  const restArgs = argTokens.join(' ');
  const nonFlagArgs = argTokens.filter((a) => !a.startsWith('-'));
  const lowerErr = errorText.toLowerCase();

  // 1. Uppercase SUDO mistake (e.g., "SUDO apt update")
  if (firstToken !== 'sudo' && firstToken.toLowerCase() === 'sudo') {
    const fixedCmd = `sudo ${parts.slice(1).join(' ')}`.trim();
    return {
      categoryLabel: 'Case-Sensitivity Tip',
      whyEn: `Linux is case-sensitive, so "${firstToken}" is not recognized as "sudo".`,
      whyKn: `Linux ದೊಡ್ಡಕ್ಷರ ಮತ್ತು ಸಣ್ಣಕ್ಷರಗಳನ್ನು ಬೇರೆ ಬೇರೆಯಾಗಿ ನೋಡುತ್ತದೆ; "${firstToken}" ಅನ್ನು "sudo" ಎಂದು ಗುರುತಿಸುವುದಿಲ್ಲ.`,
      fixEn: 'Always type "sudo" in lowercase before admin commands.',
      fixKn: 'ಆಡಳಿತ ಕಮಾಂಡ್‌ಗಳ ಮುಂದೆ ಯಾವಾಗಲೂ ಸಣ್ಣಕ್ಷರದಲ್ಲಿ "sudo" ಟೈಪ್ ಮಾಡಿ.',
      suggestedCommand: fixedCmd || 'sudo apt update',
    };
  }

  // 2. Permission denied running a local script (e.g., ./backup.sh)
  if (cmdToken.startsWith('./') && lowerErr.includes('permission denied')) {
    const scriptName = cmdToken.slice(2);
    return {
      categoryLabel: 'Missing Execute Permission',
      whyEn: `Linux disables execute permission on new files by default so unknown scripts cannot run accidentally.`,
      whyKn: `ಸುರಕ್ಷತೆಗಾಗಿ Linux ಹೊಸ ಫೈಲ್‌ಗಳಿಗೆ ತಾನಾಗಿಯೇ ರನ್ ಆಗುವ ಅನುಮತಿ (+x) ನೀಡುವುದಿಲ್ಲ.`,
      fixEn: `Grant execute permission with "chmod +x ${scriptName}" first, then run "${cmdToken}".`,
      fixKn: `ಮೊದಲು "chmod +x ${scriptName}" ಮೂಲಕ ಅನುಮತಿ ನೀಡಿ, ನಂತರ "${cmdToken}" ರನ್ ಮಾಡಿ.`,
      suggestedCommand: `chmod +x ${scriptName} && ${cmdToken}`,
    };
  }

  // 3. Permission denied / root privilege required -> suggest sudo
  if (
    !hasSudo &&
    (lowerErr.includes('permission denied') ||
      lowerErr.includes('operation not permitted') ||
      lowerErr.includes('requires root') ||
      lowerErr.includes('must be root') ||
      lowerErr.includes('need root') ||
      lowerErr.includes('use sudo'))
  ) {
    return {
      categoryLabel: 'Admin Permission Needed',
      whyEn: 'This operation modifies protected system settings, so Linux blocks normal user accounts.',
      whyKn: 'ಈ ಕಮಾಂಡ್ ಸಿಸ್ಟಮ್ ಸೆಟ್ಟಿಂಗ್ ಬದಲಾಯಿಸುವುದರಿಂದ ಸಾಮಾನ್ಯ ಬಳಕೆದಾರರಿಗೆ ಅನುಮತಿ ಇಲ್ಲ.',
      fixEn: 'Add "sudo" at the start of the command to run it safely with administrator privileges.',
      fixKn: 'ಕಮಾಂಡ್‌ನ ಆರಂಭದಲ್ಲಿ "sudo" ಸೇರಿಸಿ ಅಡ್ಮಿನ್ ಅನುಮತಿಯೊಂದಿಗೆ ಸುರಕ್ಷಿತವಾಗಿ ರನ್ ಮಾಡಿ.',
      suggestedCommand: `sudo ${trimmed}`,
    };
  }

  // 4. Windows command habit bridge (dir, cls, ipconfig, del, copy, move...)
  const winMap = WINDOWS_TO_LINUX[cmdLower];
  if (winMap && lowerErr.includes('command not found')) {
    return {
      categoryLabel: 'Windows → Linux Bridge',
      whyEn: winMap.whyEn,
      whyKn: winMap.whyKn,
      fixEn: winMap.fixEn,
      fixKn: winMap.fixKn,
      suggestedCommand: restArgs ? `${winMap.linux} ${restArgs}` : winMap.linux,
    };
  }

  // 5. Case sensitivity mistake on command name (e.g., LS, CD, CHMOD, PWD)
  if (
    cmdToken &&
    cmdToken !== cmdLower &&
    AUTOCOMPLETE_COMMANDS.includes(cmdLower)
  ) {
    const fixedCmd = `${hasSudo ? 'sudo ' : ''}${cmdLower}${
      restArgs ? ` ${restArgs}` : ''
    }`;
    return {
      categoryLabel: 'Case-Sensitivity Tip',
      whyEn: `Linux is strictly case-sensitive — "${cmdToken}" and "${cmdLower}" are treated as completely different commands.`,
      whyKn: `Linux ನಲ್ಲಿ ದೊಡ್ಡಕ್ಷರ ಮತ್ತು ಸಣ್ಣಕ್ಷರ ಬೇರೆ ಬೇರೆ! "${cmdToken}" ಮತ್ತು "${cmdLower}" ಒಂದೇ ಅಲ್ಲ.`,
      fixEn: `Retype the command in lowercase as "${cmdLower}".`,
      fixKn: `ಕಮಾಂಡ್ ಅನ್ನು ಯಾವಾಗಲೂ ಸಣ್ಣಕ್ಷರದಲ್ಲಿ "${cmdLower}" ಎಂದು ಟೈಪ್ ಮಾಡಿ.`,
      suggestedCommand: fixedCmd,
    };
  }

  // 6. apt-get alias helper
  if (cmdLower === 'apt-get') {
    const fixedCmd = `${hasSudo ? 'sudo ' : ''}apt${restArgs ? ` ${restArgs}` : ' update'}`;
    return {
      categoryLabel: 'Modern Ubuntu Syntax',
      whyEn: 'Older guides use "apt-get", while this lab uses the modern "apt" command.',
      whyKn: 'ಹಳೆಯ ಪುಸ್ತಕಗಳಲ್ಲಿ "apt-get" ಇರುತ್ತದೆ, ಆದರೆ ಈ ಲ್ಯಾಬ್‌ನಲ್ಲಿ ಆಧುನಿಕ "apt" ಬಳಸಲಾಗುತ್ತದೆ.',
      fixEn: 'Replace "apt-get" with the shorter "apt" command — it performs the same job.',
      fixKn: '"apt-get" ಬದಲು ಸುಲಭವಾದ "apt" ಕಮಾಂಡ್ ಬಳಸಿ ರನ್ ಮಾಡಿ.',
      suggestedCommand: fixedCmd,
    };
  }

  // 7. Trying to cd into a regular file
  if (lowerErr.includes('not a directory')) {
    const target = nonFlagArgs[0] || '';
    return {
      categoryLabel: 'File vs Folder Mix-up',
      whyEn: `"${target}" is a file, not a folder. The "cd" command can only move into directories.`,
      whyKn: `"${target}" ಒಂದು ಫೈಲ್ ಆಗಿದೆ, ಫೋಲ್ಡರ್ ಅಲ್ಲ. "cd" ಕಮಾಂಡ್ ಕೇವಲ ಫೋಲ್ಡರ್ ಒಳಗೆ ಹೋಗಲು ಮಾತ್ರ.`,
      fixEn: target
        ? `To read this file's contents, use "cat ${target}" instead of "cd".`
        : 'Use "ls -la" to check which entries are folders (starting with "d") before using "cd".',
      fixKn: target
        ? `ಈ ಫೈಲ್ ಒಳಗಿನ ಮಾಹಿತಿಯನ್ನು ಓದಲು "cd" ಬದಲು "cat ${target}" ಬಳಸಿ.`
        : 'ಯಾವುವು ಫೋಲ್ಡರ್‌ಗಳು ಎಂದು ನೋಡಲು ಮೊದಲು "ls -la" ರನ್ ಮಾಡಿ.',
      suggestedCommand: target ? `cat ${target}` : 'ls -la',
    };
  }

  // 8. Trying to rm a directory without -r
  if (cmdLower === 'rm' && lowerErr.includes('is a directory')) {
    const target = nonFlagArgs[0] || '';
    return {
      categoryLabel: 'Recursive Flag Needed',
      whyEn: `Linux stops plain "rm" from deleting folders so you do not wipe out important files by mistake.`,
      whyKn: `ಅಪ್ಪಿತಪ್ಪಿ ಪೂರ್ತಿ ಫೋಲ್ಡರ್ ಅಳಿಸಿಹೋಗದಂತೆ ತಡೆಯಲು Linux ಸಾಮಾನ್ಯ "rm" ಕಮಾಂಡ್ ಅನ್ನು ತಡೆಯುತ್ತದೆ.`,
      fixEn: `Add the "-r" (recursive) option to delete a folder: "rm -r ${target}".`,
      fixKn: `ಫೋಲ್ಡರ್ ಅಳಿಸಲು "-r" ಆಯ್ಕೆಯನ್ನು ಸೇರಿಸಿ: "rm -r ${target}".`,
      suggestedCommand: target ? `${hasSudo ? 'sudo ' : ''}rm -r ${target}` : 'ls -la',
    };
  }

  // 9. Trying to cat a directory
  if (lowerErr.includes('is a directory')) {
    const target = nonFlagArgs[0] || '';
    return {
      categoryLabel: 'Folder Cannot Be Read as Text',
      whyEn: `"${target}" is a directory (folder), and "${cmdLower}" can only read text files.`,
      whyKn: `"${target}" ಒಂದು ಫೋಲ್ಡರ್ ಆಗಿದೆ; "${cmdLower}" ಕಮಾಂಡ್ ಕೇವಲ ಟೆಕ್ಸ್ಟ್ ಫೈಲ್‌ಗಳನ್ನು ಮಾತ್ರ ಓದಬಲ್ಲದು.`,
      fixEn: `Use "ls -la ${target}" to list the files inside that folder.`,
      fixKn: `ಆ ಫೋಲ್ಡರ್ ಒಳಗಿರುವ ಫೈಲ್‌ಗಳನ್ನು ನೋಡಲು "ls -la ${target}" ಬಳಸಿ.`,
      suggestedCommand: target ? `ls -la ${target}` : 'ls -la',
    };
  }

  // 10. Protected system directory safety guard
  if (lowerErr.includes('protected directory')) {
    return {
      categoryLabel: 'System Safety Guard',
      whyEn: 'Linux blocked this delete command because removing core system folders like "/", "/etc", or "/home" would break the OS.',
      whyKn: '"/", "/etc", ಅಥವಾ "/home" ನಂತಹ ಮುಖ್ಯ ಸಿಸ್ಟಮ್ ಫೋಲ್ಡರ್‌ಗಳನ್ನು ಅಳಿಸಿದರೆ OS ಹಾಳಾಗುತ್ತದೆ; ಆದ್ದರಿಂದ Linux ಇದನ್ನು ತಡೆದಿದೆ.',
      fixEn: 'Check your current folder with "pwd" and "ls -la", and only remove temporary lab files you created.',
      fixKn: '"pwd" ಮತ್ತು "ls -la" ಮೂಲಕ ನಿಮ್ಮ ಫೋಲ್ಡರ್ ಪರಿಶೀಲಿಸಿ, ಕೇವಲ ನೀವು ಮಾಡಿದ ತಾತ್ಕಾಲಿಕ ಫೈಲ್‌ಗಳನ್ನು ಮಾತ್ರ ಅಳಿಸಿ.',
      suggestedCommand: 'ls -la',
    };
  }

  // 11. mkdir missing parent folder -> suggest mkdir -p
  if (cmdLower === 'mkdir' && lowerErr.includes('no such file or directory')) {
    const target = nonFlagArgs[0] || 'a/b';
    return {
      categoryLabel: 'Parent Folder Missing',
      whyEn: `You tried to create a nested folder ("${target}"), but its parent folder does not exist yet.`,
      whyKn: `ನೀವು ಒಳಗಿನ ಫೋಲ್ಡರ್ ("${target}") ಮಾಡಲು ಪ್ರಯತ್ನಿಸಿದ್ದೀರಿ, ಆದರೆ ಅದರ ಮೇಲಿನ (parent) ಫೋಲ್ಡರ್ ಇನ್ನೂ ಇಲ್ಲ.`,
      fixEn: `Add "-p" so Linux automatically creates all missing parent folders too: "mkdir -p ${target}".`,
      fixKn: `"-p" ಆಯ್ಕೆ ಸೇರಿಸಿದರೆ Linux ಮೇಲಿನ ಫೋಲ್ಡರ್‌ಗಳನ್ನೂ ತಾನಾಗಿಯೇ ರಚಿಸುತ್ತದೆ: "mkdir -p ${target}".`,
      suggestedCommand: `${hasSudo ? 'sudo ' : ''}mkdir -p ${target}`,
    };
  }

  // 12. File / folder / user already exists
  if (lowerErr.includes('file exists') || lowerErr.includes('already exists')) {
    const target = nonFlagArgs[nonFlagArgs.length - 1] || '';
    const isUser = lowerErr.includes('user');
    return {
      categoryLabel: isUser ? 'User Already Exists' : 'Already Created',
      whyEn: isUser
        ? `The user account "${target}" already exists on this Linux machine.`
        : `A file or directory named "${target}" already exists at that path.`,
      whyKn: isUser
        ? `"${target}" ಎಂಬ ಬಳಕೆದಾರ ಖಾತೆ ಈಗಾಗಲೇ ಈ Linux ಸಿಸ್ಟಮ್‌ನಲ್ಲಿದೆ.`
        : `"${target}" ಎಂಬ ಹೆಸರಿನ ಫೈಲ್ ಅಥವಾ ಫೋಲ್ಡರ್ ಈಗಾಗಲೇ ಇಲ್ಲಿ ಇದೆ.`,
      fixEn: isUser
        ? `Inspect the existing user with "id ${target}" or pick a different username.`
        : `No need to recreate it — run "ls -la" to inspect it, or use "mkdir -p ${target}" to avoid errors.`,
      fixKn: isUser
        ? `ಈ ಬಳಕೆದಾರರ ವಿವರ ನೋಡಲು "id ${target}" ರನ್ ಮಾಡಿ ಅಥವಾ ಬೇರೆ ಹೆಸರು ಬಳಸಿ.`
        : `ಮತ್ತೆ ರಚಿಸುವ ಅಗತ್ಯವಿಲ್ಲ — ನೋಡಲು "ls -la" ರನ್ ಮಾಡಿ ಅಥವಾ "mkdir -p ${target}" ಬಳಸಿ.`,
      suggestedCommand: isUser ? `id ${target}` : 'ls -la',
    };
  }

  // 13. Invalid chmod permission mode
  if (cmdLower === 'chmod' && lowerErr.includes('invalid mode')) {
    const targetFile = nonFlagArgs[1] || 'script.sh';
    return {
      categoryLabel: 'Invalid Permission Number',
      whyEn: 'Linux chmod expects either 3 octal digits from 0–7 (owner, group, others) or symbolic flags like +x / u+w.',
      whyKn: 'chmod ಕಮಾಂಡ್‌ಗೆ 0 ರಿಂದ 7 ರೊಳಗಿನ 3 ಅಂಕಿಗಳು (ಉದಾ: 755, 644, 770) ಅಥವಾ +x ನಂತಹ ಚಿಹ್ನೆಗಳು ಬೇಕು.',
      fixEn: `Use a standard mode like "755" (rwxr-xr-x), "644" (rw-r--r--), or "+x" on "${targetFile}".`,
      fixKn: `"${targetFile}" ಗೆ "chmod 755 ${targetFile}" ಅಥವಾ "chmod +x ${targetFile}" ಬಳಸಿ ಪ್ರಯತ್ನಿಸಿ.`,
      suggestedCommand: `${hasSudo ? 'sudo ' : ''}chmod 755 ${targetFile}`,
    };
  }

  // 14. User does not exist
  if (lowerErr.includes('does not exist') || lowerErr.includes('no such user')) {
    const missingUser = nonFlagArgs[nonFlagArgs.length - 1] || 'alice';
    const existingUsers = Object.keys(state.users).slice(0, 4).join(', ');
    return {
      categoryLabel: 'User Account Not Found',
      whyEn: `There is no Linux user named "${missingUser}" yet (existing users: ${existingUsers || 'student'}).`,
      whyKn: `"${missingUser}" ಎಂಬ ಬಳಕೆದಾರ ಖಾತೆ ಇನ್ನೂ ರಚನೆಯಾಗಿಲ್ಲ (ಇರುವ ಖಾತೆಗಳು: ${existingUsers || 'student'}).`,
      fixEn: `Create the user first with "sudo useradd -m ${missingUser}", then rerun your command.`,
      fixKn: `ಮೊದಲು "sudo useradd -m ${missingUser}" ಮೂಲಕ ಖಾತೆ ರಚಿಸಿ, ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.`,
      suggestedCommand: `sudo useradd -m ${missingUser}`,
    };
  }

  // 15. Process ID not found (kill / renice)
  if (lowerErr.includes('no such process')) {
    const firstPid = state.processes[0]?.pid;
    return {
      categoryLabel: 'Process ID Not Running',
      whyEn: 'No active process matches that PID — it may have already exited or the PID number was mistyped.',
      whyKn: 'ನೀವು ಕೊಟ್ಟ PID ಸಂಖ್ಯೆಯ ಯಾವುದೇ ಪ್ರೊಸೆಸ್ ಈಗ ಚಾಲ್ತಿಯಲ್ಲಿಲ್ಲ — ಅದು ಈಗಾಗಲೇ ನಿಂತಿರಬಹುದು ಅಥವಾ ಸಂಖ್ಯೆ ತಪ್ಪಿರಬಹುದು.',
      fixEn: firstPid
        ? `Run "ps aux" to see all running PIDs right now (for example, PID ${firstPid} is active).`
        : 'Run "ps aux" to list all currently running processes and their exact PIDs.',
      fixKn: 'ಈಗ ಚಾಲ್ತಿಯಲ್ಲಿರುವ ಪ್ರೊಸೆಸ್‌ಗಳು ಮತ್ತು ಅವುಗಳ ಸರಿಯಾದ PID ನೋಡಲು "ps aux" ರನ್ ಮಾಡಿ.',
      suggestedCommand: 'ps aux',
    };
  }

  // 16. Fuzzy typo match on "Command not found"
  if (lowerErr.includes('command not found')) {
    const closest = findClosestCommand(cmdToken);
    if (closest) {
      const fixedCmd = `${hasSudo ? 'sudo ' : ''}${closest}${
        restArgs ? ` ${restArgs}` : ''
      }`;
      return {
        categoryLabel: 'Spelling Typo Caught',
        whyEn: `Linux could not find a command named "${cmdToken}" — it looks like a small spelling typo for "${closest}".`,
        whyKn: `"${cmdToken}" ಎಂಬ ಕಮಾಂಡ್ Linux ನಲ್ಲಿಲ್ಲ — ಇದು "${closest}" ಪದದ ಸಣ್ಣ ಸ್ಪೆಲ್ಲಿಂಗ್ ತಪ್ಪಾಗಿರಬಹುದು.`,
        fixEn: `Run "${fixedCmd}" instead. Even experienced Linux admins make typos daily!`,
        fixKn: `ಇದರ ಬದಲು "${fixedCmd}" ರನ್ ಮಾಡಿ. ತಪ್ಪುಗಳಿಂದ ಕಲಿಯುವುದು ತುಂಬಾ ಸಹಜ!`,
        suggestedCommand: fixedCmd,
      };
    }
    return {
      categoryLabel: 'Unknown Command',
      whyEn: `"${cmdToken}" is not a valid Linux command in this lab environment.`,
      whyKn: `"${cmdToken}" ಎಂಬುದು ಈ Linux ಲ್ಯಾಬ್‌ನಲ್ಲಿರುವ ಮಾನ್ಯ ಕಮಾಂಡ್ ಅಲ್ಲ.`,
      fixEn: 'Type "help" to view available commands, or open the Command Builder below to build commands step-by-step.',
      fixKn: 'ಲಭ್ಯವಿರುವ ಕಮಾಂಡ್‌ಗಳನ್ನು ನೋಡಲು "help" ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಕೆಳಗಿನ Command Builder ಬಳಸಿ.',
      suggestedCommand: 'help',
    };
  }

  // 17. Context-aware File or Directory Not Found (checks cwd for capitalization / spelling typos!)
  if (
    lowerErr.includes('no such file') ||
    lowerErr.includes('cannot access') ||
    lowerErr.includes('cannot open') ||
    lowerErr.includes('cannot stat') ||
    lowerErr.includes('error opening dir')
  ) {
    const candidatePath = nonFlagArgs[nonFlagArgs.length - 1] || nonFlagArgs[0] || '';
    if (candidatePath && !candidatePath.includes('/')) {
      const lookup = findClosestEntryInCwd(state, candidatePath);
      if (lookup.exactCaseMatch) {
        const fixedCmd = replaceLastToken(trimmed, candidatePath, lookup.exactCaseMatch);
        return {
          categoryLabel: 'Filename Capitalization',
          whyEn: `Linux filenames are case-sensitive: "${candidatePath}" was not found, but "${lookup.exactCaseMatch}" exists in ${state.cwd}.`,
          whyKn: `Linux ನಲ್ಲಿ ಫೈಲ್ ಹೆಸರುಗಳ ದೊಡ್ಡಕ್ಷರ/ಸಣ್ಣಕ್ಷರ ಮುಖ್ಯ: "${candidatePath}" ಇಲ್ಲ, ಆದರೆ "${lookup.exactCaseMatch}" ಇಲ್ಲಿ ಇದೆ.`,
          fixEn: `Use the exact capitalization: "${fixedCmd}".`,
          fixKn: `ಸರಿಯಾದ ಅಕ್ಷರಗಳೊಂದಿಗೆ "${fixedCmd}" ಎಂದು ರನ್ ಮಾಡಿ.`,
          suggestedCommand: fixedCmd,
        };
      }
      if (lookup.typoMatch) {
        const fixedCmd = replaceLastToken(trimmed, candidatePath, lookup.typoMatch);
        return {
          categoryLabel: 'Filename Typo Caught',
          whyEn: `"${candidatePath}" does not exist in ${state.cwd}, but there is a closely matching item named "${lookup.typoMatch}".`,
          whyKn: `${state.cwd} ನಲ್ಲಿ "${candidatePath}" ಇಲ್ಲ, ಆದರೆ ಅದಕ್ಕೆ ಹತ್ತಿರವಿರುವ "${lookup.typoMatch}" ಎಂಬ ಫೈಲ್/ಫೋಲ್ಡರ್ ಇದೆ.`,
          fixEn: `Try running "${fixedCmd}" — or press Tab while typing to auto-complete exact names.`,
          fixKn: `"${fixedCmd}" ರನ್ ಮಾಡಿ — ಮುಂದೆ ಟೈಪ್ ಮಾಡುವಾಗ Tab ಒತ್ತಿದರೆ ಸರಿಯಾದ ಹೆಸರು ತಾನಾಗಿಯೇ ಬರುತ್ತದೆ.`,
          suggestedCommand: fixedCmd,
        };
      }
    }

    return {
      categoryLabel: 'File or Path Not Found',
      whyEn: `Linux could not find "${candidatePath || 'that path'}" inside your current folder (${state.cwd}).`,
      whyKn: `ನಿಮ್ಮ ಈಗಿನ ಫೋಲ್ಡರ್ (${state.cwd}) ಒಳಗೆ "${candidatePath || 'ಆ ಫೈಲ್/ಫೋಲ್ಡರ್'}" ಕಂಡುಬಂದಿಲ್ಲ.`,
      fixEn: 'Run "ls -la" to check the exact files and folders here, or check your location with "pwd".',
      fixKn: 'ಇಲ್ಲಿ ಯಾವ ಫೈಲ್‌ಗಳು ಮತ್ತು ಫೋಲ್ಡರ್‌ಗಳು ಇವೆ ಎಂದು ನೋಡಲು ಮೊದಲು "ls -la" ರನ್ ಮಾಡಿ.',
      suggestedCommand: 'ls -la',
    };
  }

  // 18. Missing operand / usage syntax error
  if (
    lowerErr.includes('usage:') ||
    lowerErr.includes('missing') ||
    lowerErr.includes('specify')
  ) {
    const helper = USAGE_HELPERS[cmdLower];
    if (helper) {
      return {
        categoryLabel: 'Missing Parameter',
        whyEn: `The "${cmdLower}" command was incomplete — it needs extra input (like a filename, permission mode, or target).`,
        whyKn: `"${cmdLower}" ಕಮಾಂಡ್ ಅಪೂರ್ಣವಾಗಿದೆ — ಇದಕ್ಕೆ ಫೈಲ್ ಹೆಸರು, ಸಂಖ್ಯೆ ಅಥವಾ ಗುರಿಯ ಮಾಹಿತಿ ಬೇಕು.`,
        fixEn: helper.fixEn,
        fixKn: helper.fixKn,
        suggestedCommand: helper.example,
      };
    }
    return {
      categoryLabel: 'Missing Parameter',
      whyEn: `The "${cmdToken}" command needs additional arguments to know what to act on.`,
      whyKn: `"${cmdToken}" ಕಮಾಂಡ್ ಕೆಲಸ ಮಾಡಲು ಇನ್ನೂ ಹೆಚ್ಚಿನ ವಿವರ (ಫೈಲ್ ಹೆಸರು ಅಥವಾ ಆಯ್ಕೆ) ಬೇಕು.`,
      fixEn: 'Check the command syntax in the Quick Chips or Command Builder below and include the target name.',
      fixKn: 'ಕೆಳಗಿನ Quick Chips ಅಥವಾ Command Builder ನೋಡಿ ಪೂರ್ಣ ಕಮಾಂಡ್ ಟೈಪ್ ಮಾಡಿ.',
    };
  }

  // 18a. Disk full
  if (lowerErr.includes('no space left')) {
    return {
      categoryLabel: 'Disk Full',
      whyEn: 'The disk has no free space left, so the copy/write could not complete.',
      whyKn: 'ನೀವು ಕೊಟ್ಟ ಆಯ್ಕೆಗಳು ಅಥವಾ ಈಗಿನ ಸಿಸ್ಟಮ್ ಸ್ಥಿತಿಯೊಂದಿಗೆ ಈ ಕಮಾಂಡ್ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ.',
      fixEn: 'Run "df -h" to see which partition is full, then free space (e.g. "rm" old logs or backups).',
      fixKn: 'ಕಮಾಂಡ್ ಸ್ಪೆಲ್ಲಿಂಗ್, ಈಗಿನ ಫೋಲ್ಡರ್ ("pwd" / "ls -la") ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಬಲಭಾಗದ Hint ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      suggestedCommand: 'df -h',
    };
  }

  // 18b. Network: connection refused (service not listening)
  if (lowerErr.includes('connection refused')) {
    return {
      categoryLabel: 'Connection Refused',
      whyEn: 'The remote machine rejected the connection — the service (e.g. SSH) is likely stopped or not listening on that port.',
      whyKn: 'ನೀವು ಕೊಟ್ಟ ಆಯ್ಕೆಗಳು ಅಥವಾ ಈಗಿನ ಸಿಸ್ಟಮ್ ಸ್ಥಿತಿಯೊಂದಿಗೆ ಈ ಕಮಾಂಡ್ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ.',
      fixEn: 'Check the service with "systemctl status ssh" on the server, or verify the port with "netstat -tlnp".',
      fixKn: 'ಕಮಾಂಡ್ ಸ್ಪೆಲ್ಲಿಂಗ್, ಈಗಿನ ಫೋಲ್ಡರ್ ("pwd" / "ls -la") ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಬಲಭಾಗದ Hint ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      suggestedCommand: 'systemctl status ssh',
    };
  }

  // 18c. Network: host unreachable
  if (lowerErr.includes('unreachable')) {
    return {
      categoryLabel: 'Host Unreachable',
      whyEn: 'No route to the target host — check the IP address, gateway and your own interface with "ip a" / "ip route".',
      whyKn: 'ನೀವು ಕೊಟ್ಟ ಆಯ್ಕೆಗಳು ಅಥವಾ ಈಗಿನ ಸಿಸ್ಟಮ್ ಸ್ಥಿತಿಯೊಂದಿಗೆ ಈ ಕಮಾಂಡ್ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ.',
      fixEn: 'Verify connectivity step by step: "ip a", "ip route", then "ping <gateway>".',
      fixKn: 'ಕಮಾಂಡ್ ಸ್ಪೆಲ್ಲಿಂಗ್, ಈಗಿನ ಫೋಲ್ಡರ್ ("pwd" / "ls -la") ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಬಲಭಾಗದ Hint ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      suggestedCommand: 'ip route',
    };
  }

  // 19. General fallback so EVERY failed command gets calm English + Kannada coaching
  return {
    categoryLabel: 'Debugging Clue',
    whyEn: 'Linux could not complete that command with the given arguments or current system state.',
    whyKn: 'ನೀವು ಕೊಟ್ಟ ಆಯ್ಕೆಗಳು ಅಥವಾ ಈಗಿನ ಸಿಸ್ಟಮ್ ಸ್ಥಿತಿಯೊಂದಿಗೆ ಈ ಕಮಾಂಡ್ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ.',
    fixEn: 'Check your command spelling, folder location ("pwd" / "ls -la"), or open the Hint panel on the right for the exact format.',
    fixKn: 'ಕಮಾಂಡ್ ಸ್ಪೆಲ್ಲಿಂಗ್, ಈಗಿನ ಫೋಲ್ಡರ್ ("pwd" / "ls -la") ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಬಲಭಾಗದ Hint ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    suggestedCommand: 'ls -la',
  };
}
