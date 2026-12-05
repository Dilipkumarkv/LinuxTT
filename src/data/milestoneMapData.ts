import osExplorerImg from '../assets/images/milestone_os_explorer_1795876891689.jpg';
import accessGuardianImg from '../assets/images/milestone_access_guardian_1795876900240.jpg';
import processAutomationImg from '../assets/images/milestone_process_automation_1795876895222.jpg';
import storageArchitectImg from '../assets/images/milestone_storage_architect_1795876895073.jpg';
import networkDefenderImg from '../assets/images/milestone_network_defender_1795876896283.jpg';
import industryAdminImg from '../assets/images/milestone_industry_admin_1795876900236.jpg';

export interface SkillMilestone {
  id: string;
  stepNumber: string;
  shortLabel: string;
  title: string;
  weeksLabel: string;
  coLabel: string;
  weekIds: string[];
  primaryWeekId: string;
  imageUrl: string;
  imageAlt: string;
  curiosityHook: string;
  curiosityHookKn: string;
  realWorldContext: string;
  skillsUnlocked: string[];
  keyCommands: string[];
  careerRole: string;
  isCapstone?: boolean;
}

export const SKILL_MILESTONES: SkillMilestone[] = [
  {
    id: 'ms-os-explorer',
    stepNumber: '01',
    shortLabel: 'OS & CLI Explorer',
    title: 'Master the Linux Kernel & Command Line',
    weeksLabel: 'Weeks 1–2',
    coLabel: 'CO-01',
    weekIds: ['week-1', 'week-2'],
    primaryWeekId: 'week-1',
    imageUrl: osExplorerImg,
    imageAlt: 'Isometric technical illustration of a Linux workstation connected to a branching 3D filesystem directory tree',
    curiosityHook:
      'Step behind the desktop screen and control any Linux machine at keyboard speed — zero mouse required.',
    curiosityHookKn:
      'ಮೌಸ್ ಇಲ್ಲದೆ ಕೇವಲ ಕೀಬೋರ್ಡ್ ಕಮಾಂಡ್‌ಗಳ ಮೂಲಕ Linux ಸಿಸ್ಟಮ್ ಮತ್ತು ಫೈಲ್ ರಚನೆಯನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ನಿಯಂತ್ರಿಸಿ.',
    realWorldContext:
      'Over 90% of cloud servers, web backends, and college lab servers run headless Linux with only a terminal prompt.',
    skillsUnlocked: [
      'Navigate the Linux root filesystem (/etc, /var, /home) with confidence',
      'Inspect hardware, OS release, and live kernel modules using lsmod & modprobe',
      'Create, copy, move, and inspect files rapidly from the bash shell',
    ],
    keyCommands: ['uname -a', 'ls -la', 'tree', 'lsmod', 'modprobe'],
    careerRole: 'Junior Linux Support & Lab Operations',
  },
  {
    id: 'ms-access-guardian',
    stepNumber: '02',
    shortLabel: 'Access Guardian',
    title: 'Lock Down Files, Users & Team Permissions',
    weeksLabel: 'Weeks 3–4',
    coLabel: 'CO-02',
    weekIds: ['week-3', 'week-4'],
    primaryWeekId: 'week-3',
    imageUrl: accessGuardianImg,
    imageAlt: 'Isometric technical illustration of a secure digital server vault with permission lock rings and identity keycards',
    curiosityHook:
      'Decide exactly who can read, edit, or execute every file on a shared multi-user server.',
    curiosityHookKn:
      'ಒಂದೇ ಸರ್ವರ್ ಬಳಸುವ ಹಲವು ಬಳಕೆದಾರರಿಗೆ ಯಾವ ಫೈಲ್ ಓದಲು, ಬರೆಯಲು ಅಥವಾ ರನ್ ಮಾಡಲು ಅನುಮತಿ ಇರಬೇಕು ಎಂದು ನಿಖರವಾಗಿ ನಿಯಂತ್ರಿಸಿ.',
    realWorldContext:
      'One wrong chmod permission can expose company secrets — mastering rwx octal math (770, 755, 644) and ACLs prevents real breaches.',
    skillsUnlocked: [
      'Calculate and apply numeric (770 / 755) and symbolic (+x) permissions',
      'Grant fine-grained per-user access with setfacl and getfacl',
      'Create team accounts, assign groups, and enforce password expiry rules',
    ],
    keyCommands: ['chmod 770', 'chown', 'setfacl', 'useradd -m', 'usermod -aG'],
    careerRole: 'System Administrator & Access Control Engineer',
  },
  {
    id: 'ms-process-automation',
    stepNumber: '03',
    shortLabel: 'Automation Engineer',
    title: 'Control Live Processes & Automated Schedules',
    weeksLabel: 'Weeks 5–6',
    coLabel: 'CO-03',
    weekIds: ['week-5', 'week-6'],
    primaryWeekId: 'week-5',
    imageUrl: processAutomationImg,
    imageAlt: 'Isometric technical illustration of a precision Linux task scheduler with CPU gears, process pipelines, and a chronometer dial',
    curiosityHook:
      'Rescue frozen servers by stopping runaway tasks and schedule Linux to run nightly jobs while you sleep.',
    curiosityHookKn:
      'ಹ್ಯಾಂಗ್ ಆದ ಪ್ರೊಸೆಸ್‌ಗಳನ್ನು ತಕ್ಷಣ ನಿಯಂತ್ರಿಸಿ ಮತ್ತು ರಾತ್ರಿ ವೇಳೆ ಬ್ಯಾಕಪ್ ಕೆಲಸಗಳು ತಾನಾಗಿಯೇ ನಡೆಯುವಂತೆ cron ಶೆಡ್ಯೂಲ್ ಮಾಡಿ.',
    realWorldContext:
      'Production engineers rely on ps, renice, and cron every day to keep databases responsive and backups running automatically.',
    skillsUnlocked: [
      'Spot high-CPU tasks using ps & top and safely terminate or reprioritize them',
      'Run background jobs seamlessly with &, nohup, jobs, fg, and bg',
      'Automate recurring backups and health checks using crontab and at',
    ],
    keyCommands: ['ps aux', 'renice', 'kill -9', 'crontab -e', 'mkfifo'],
    careerRole: 'Site Reliability & Automation Technician',
  },
  {
    id: 'ms-storage-architect',
    stepNumber: '04',
    shortLabel: 'Storage Architect',
    title: 'Manage Memory, Partitions, LVM & RAID',
    weeksLabel: 'Weeks 7–9',
    coLabel: 'CO-04',
    weekIds: ['week-7', 'week-8', 'week-9'],
    primaryWeekId: 'week-7',
    imageUrl: storageArchitectImg,
    imageAlt: 'Isometric technical illustration of enterprise RAID disk arrays, modular logical volume storage blocks, and RAM channels',
    curiosityHook:
      'Expand live storage volumes, tune swap memory, and protect critical data even when a hard drive fails.',
    curiosityHookKn:
      'ಸರ್ವರ್ ನಿಲ್ಲಿಸದೆಯೇ ಡಿಸ್ಕ್ ಜಾಗ ಹೆಚ್ಚಿಸುವುದು (LVM), RAM swap ಸರಿಪಡಿಸುವುದು ಮತ್ತು RAID ಮೂಲಕ ಡೇಟಾ ರಕ್ಷಿಸುವುದನ್ನು ಕಲಿಯಿರಿ.',
    realWorldContext:
      'When a production database runs out of disk space at 2 AM, admins use df, mount, LVM, and RAID to save the day without data loss.',
    skillsUnlocked: [
      'Monitor RAM & swap health with free -m, vmstat, and swapon',
      'Format, mount, and audit disk usage using mkfs.ext4, mount, df -h, and du',
      'Resize dynamic volumes with LVM and build fault-tolerant RAID arrays',
    ],
    keyCommands: ['free -m', 'df -h', 'mount', 'lvextend', 'mdadm'],
    careerRole: 'Infrastructure & Data Center Engineer',
  },
  {
    id: 'ms-network-defender',
    stepNumber: '05',
    shortLabel: 'Network Defender',
    title: 'Deploy Services, Trace Networks & Harden SSH',
    weeksLabel: 'Weeks 10–13',
    coLabel: 'CO-05',
    weekIds: ['week-10', 'week-11', 'week-12', 'week-13'],
    primaryWeekId: 'week-10',
    imageUrl: networkDefenderImg,
    imageAlt: 'Isometric technical illustration of a Linux cloud server protected by a geometric firewall shield and encrypted SSH data tunnel',
    curiosityHook:
      'Install real server software, diagnose broken internet routes, and block hackers with firewalls and SSH keys.',
    curiosityHookKn:
      'ಸರ್ವರ್ ಪ್ಯಾಕೇಜ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ, ನೆಟ್‌ವರ್ಕ್ ಸಮಸ್ಯೆ ಪತ್ತೆ ಹಚ್ಚಿ ಮತ್ತು UFW ಫೈರ್‌ವಾಲ್ ಹಾಗೂ SSH ಕೀ ಮೂಲಕ ಹ್ಯಾಕರ್‌ಗಳಿಂದ ರಕ್ಷಿಸಿ.',
    realWorldContext:
      'Every public Linux server faces automated login attacks within minutes — UFW, SSH keys, and Fail2Ban are your first line of defense.',
    skillsUnlocked: [
      'Manage software and system services cleanly with apt and systemctl',
      'Troubleshoot IP addresses, routes, and open ports with ip, ping, and netstat',
      'Lock down remote logins with ssh-keygen, UFW firewall rules, and fail2ban',
    ],
    keyCommands: ['apt install', 'systemctl', 'ip a', 'ufw enable', 'ssh-keygen'],
    careerRole: 'Cloud & Network Security Administrator',
  },
  {
    id: 'ms-industry-admin',
    stepNumber: '06',
    shortLabel: 'Exam & Job Ready',
    title: 'Ace the 50-Mark Practical, Break & Fix & Model Papers',
    weeksLabel: 'CIE Capstone + Papers',
    coLabel: 'CO-01 to CO-05',
    weekIds: ['capstone'],
    primaryWeekId: 'capstone',
    imageUrl: industryAdminImg,
    imageAlt: 'Isometric technical illustration of a systems administrator command desk with green verified topology monitors and achievement crest',
    curiosityHook:
      'Prove your skill under pressure: deploy the full CIE model practical, repair 14 broken servers, and master weekly 25-mark model papers.',
    curiosityHookKn:
      '50 ಅಂಕಗಳ CIE ಪ್ರಾಕ್ಟಿಕಲ್ ಪರೀಕ್ಷೆ, 14 ಬ್ರೇಕ್-ಅಂಡ್-ಫಿಕ್ಸ್ ಸವಾಲುಗಳು ಮತ್ತು 13 ವಾರಗಳ ಮಾಡೆಲ್ ಪ್ರಶ್ನೆಪತ್ರಿಕೆಗಳನ್ನು ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಎದುರಿಸಿ.',
    realWorldContext:
      'Employers and external examiners look for one thing above memorization: can you diagnose a broken Linux system calmly and apply clean solutions on paper and in the shell?',
    skillsUnlocked: [
      'Complete the official 50-mark CIE multi-step Linux server practical lab',
      'Diagnose and repair all 14 real-world Break & Fix troubleshooting tickets',
      'Master 25-mark CIE Theory & 50-mark Practical Model Paper questions for all 13 weeks',
    ],
    keyCommands: ['groupadd devteam', 'chmod 770 /project', 'setfacl', 'crontab -l', 'free -m'],
    careerRole: 'Exam-Ready Diploma Engineer & Junior DevOps Admin',
    isCapstone: true,
  },
];
