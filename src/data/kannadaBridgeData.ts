export interface WeekKannadaBridge {
  weekId: string;
  summaryKn: string;
  analogyEn: string;
  analogyKn: string;
  keyTakeawayKn: string;
  examTipKn: string;
}

export type GlossaryCategoryId =
  | 'core'
  | 'files'
  | 'users'
  | 'processes'
  | 'storage'
  | 'network';

export interface JargonGlossaryItem {
  id: string;
  term: string;
  category: GlossaryCategoryId;
  categoryLabel: string;
  simpleEnglish: string;
  kannadaMeaning: string;
  analogy: string;
  exampleCommand: string;
  weekId: string;
}

export const GLOSSARY_CATEGORIES: { id: GlossaryCategoryId; label: string }[] = [
  { id: 'core', label: 'Core OS & Shell' },
  { id: 'files', label: 'Files & Permissions' },
  { id: 'users', label: 'Users & Security' },
  { id: 'processes', label: 'Processes & Memory' },
  { id: 'storage', label: 'Disks & Packages' },
  { id: 'network', label: 'Network & Servers' },
];

export const WEEK_KANNADA_BRIDGE: Record<string, WeekKannadaBridge> = {
  'week-1': {
    weekId: 'week-1',
    summaryKn:
      'Linux ಎನ್ನುವುದು ಕಂಪ್ಯೂಟರ್ ಮತ್ತು ಸರ್ವರ್‌ಗಳನ್ನು ನಡೆಸುವ ಓಪನ್-ಸೋರ್ಸ್ ಆಪರೇಟಿಂಗ್ ಸಿಸ್ಟಮ್. ಈ ವಾರ Linux ಸಿಸ್ಟಮ್ ಹೇಗೆ ಬೂಟ್ ಆಗುತ್ತದೆ, OS ವಿವರಗಳನ್ನು ಹೇಗೆ ಪರಿಶೀಲಿಸುವುದು ಮತ್ತು ಲಾಗ್‌ಗಳನ್ನು ನೋಡುವುದು ಹೇಗೆ ಎಂಬುದನ್ನು ಕಲಿಯುತ್ತೀರಿ.',
    analogyEn:
      'Think of Linux OS like a vehicle engine and dashboard: uname and uptime are your speedometer and odometer telling you the health of the machine.',
    analogyKn:
      'Linux OS ಅನ್ನು ವಾಹನದ ಎಂಜಿನ್ ಮತ್ತು ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಎಂದು ಭಾವಿಸಿ: uname, uptime ಮತ್ತು journalctl ಕಮಾಂಡ್‌ಗಳು ಸಿಸ್ಟಮ್ ಆರೋಗ್ಯ ತೋರಿಸುವ ಮೀಟರ್‌ಗಳಂತೆ ಕೆಲಸ ಮಾಡುತ್ತವೆ.',
    keyTakeawayKn:
      'ಸರ್ವರ್‌ನಲ್ಲಿ ಯಾವುದೇ ಕೆಲಸ ಶುರು ಮಾಡುವ ಮೊದಲು OS ಆವೃತ್ತಿ (lsb_release), ಕರ್ನಲ್ (uname -r) ಮತ್ತು ಸಿಸ್ಟಮ್ ಲಾಗ್ (journalctl) ಪರಿಶೀಲಿಸುವುದು ಉತ್ತಮ ಅಭ್ಯಾಸ.',
    examTipKn:
      'ಪರೀಕ್ಷೆಯಲ್ಲಿ "kernel version ನೋಡಲು ಯಾವ ಕಮಾಂಡ್?" ಎಂದು ಕೇಳಿದರೆ uname -r ಎಂದು ಸ್ಪಷ್ಟವಾಗಿ ಬರೆಯಿರಿ.',
  },
  'week-2': {
    weekId: 'week-2',
    summaryKn:
      'Kernel ಎಂಬುದು ಹಾರ್ಡ್‌ವೇರ್ ಅನ್ನು ನೇರವಾಗಿ ನಿಯಂತ್ರಿಸುವ Linux ಹೃದಯ. Shell (Bash/Zsh) ಎನ್ನುವುದು ನಾವು ಟೈಪ್ ಮಾಡುವ ಕಮಾಂಡ್‌ಗಳನ್ನು Kernel ಗೆ ಅರ್ಥವಾಗುವಂತೆ ತಲುಪಿಸುವ ದ್ವಾರ.',
    analogyEn:
      'The Kernel is the kitchen chef cooking the food (hardware work), while the Shell is the waiter taking your order (typed command) to the kitchen.',
    analogyKn:
      'Kernel ಅಡುಗೆಮನೆಯ ಶೆಫ್ ಇದ್ದಂತೆ (ಹಾರ್ಡ್‌ವೇರ್ ಕೆಲಸ ಮಾಡುತ್ತದೆ), Shell ನಿಮ್ಮ ಆರ್ಡರ್ (ಕಮಾಂಡ್) ಅನ್ನು ಶೆಫ್‌ಗೆ ತಲುಪಿಸುವ ವೇಟರ್ ಇದ್ದಂತೆ.',
    keyTakeawayKn:
      'lsmod ನಿಂದ ಲೋಡ್ ಆಗಿರುವ ಕರ್ನಲ್ ಮಾಡ್ಯೂಲ್‌ಗಳನ್ನು ನೋಡಬಹುದು, ಹಾಗೂ modprobe ಮೂಲಕ ಹೊಸ ಡ್ರೈವರ್ ಮಾಡ್ಯೂಲ್ ಲೋಡ್ ಮಾಡಬಹುದು.',
    examTipKn:
      'Shell script ನ ಮೊದಲ ಸಾಲಿನಲ್ಲಿ #!/bin/bash (Shebang) ಏಕೆ ಬರೆಯುತ್ತೇವೆ ಎಂದು CIE ಮಾಡೆಲ್ ಪ್ರಶ್ನೆಪತ್ರಿಕೆಯಲ್ಲಿ ಆಗಾಗ ಕೇಳುತ್ತಾರೆ.',
  },
  'week-3': {
    weekId: 'week-3',
    summaryKn:
      'Linux ನಲ್ಲಿ ಎಲ್ಲಾ ಫೈಲ್‌ಗಳು "/" (root) ಎಂಬ ಒಂದೇ ಮೂಲದಿಂದ ಮರದ ಕೊಂಬೆಗಳಂತೆ ಹರಡಿರುತ್ತವೆ. chmod, chown ಮತ್ತು ACL ಬಳಸಿ ಯಾರು ಯಾವ ಫೈಲ್ ಓದಬಹುದು, ಬರೆಯಬಹುದು ಅಥವಾ ರನ್ ಮಾಡಬಹುದು ಎಂಬುದನ್ನು ನಿಯಂತ್ರಿಸುತ್ತೇವೆ.',
    analogyEn:
      'Permissions (r=4, w=2, x=1) are like keys to a college lab room: Owner gets full keys, Group gets shared keys, and Others can be locked out (0).',
    analogyKn:
      'ಫೈಲ್ ಪರ್ಮಿಷನ್ (r=4, w=2, x=1) ಎಂದರೆ ಲ್ಯಾಬ್ ಕೊಠಡಿಯ ಬೀಗದ ಕೈ ಇದ್ದಂತೆ: ಮಾಲೀಕರಿಗೆ (User), ತಂಡಕ್ಕೆ (Group) ಮತ್ತು ಇತರರಿಗೆ (Others) ಬೇರೆ-ಬೇರೆ ಅನುಮತಿ ಕೊಡಬಹುದು.',
    keyTakeawayKn:
      '755 ಎಂದರೆ ಮಾಲೀಕರಿಗೆ rwx (7), ಗುಂಪು ಮತ್ತು ಇತರರಿಗೆ r-x (5). 770 ಎಂದರೆ ಮಾಲೀಕ ಮತ್ತು ಗುಂಪಿಗೆ ಮಾತ್ರ ಪ್ರವೇಶ, ಇತರರಿಗೆ ಸಂಪೂರ್ಣ ನಿರ್ಬಂಧ.',
    examTipKn:
      'r=4, w=2, x=1 ಮೌಲ್ಯಗಳನ್ನು ನೆನಪಿಟ್ಟುಕೊಳ್ಳಿ — ಈ ಮೂರು ಸಂಖ್ಯೆಗಳಿಂದಲೇ ಯಾವುದೇ chmod ನಂಬರ್ ಸುಲಭವಾಗಿ ಲೆಕ್ಕ ಹಾಕಬಹುದು.',
  },
  'week-4': {
    weekId: 'week-4',
    summaryKn:
      'ಒಂದೇ Linux ಸರ್ವರ್ ಅನ್ನು ಹಲವು ಬಳಕೆದಾರರು ಏಕಕಾಲದಲ್ಲಿ ಬಳಸುತ್ತಾರೆ. useradd, groupadd, usermod ಮತ್ತು chage ಕಮಾಂಡ್‌ಗಳ ಮೂಲಕ ಸುರಕ್ಷಿತವಾಗಿ ಖಾತೆಗಳನ್ನು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಿಯಮಗಳನ್ನು ನಿರ್ವಹಿಸಲಾಗುತ್ತದೆ.',
    analogyEn:
      'Think of /etc/passwd as the college attendance register, groups as department batches, and sudo as temporary principal authorization.',
    analogyKn:
      '/etc/passwd ಅನ್ನು ಕಾಲೇಜಿನ ಹಾಜರಾತಿ ಪುಸ್ತಕ ಎಂದು ಭಾವಿಸಿ; Groups ಎಂದರೆ ಬ್ಯಾಚ್‌ಗಳು ಮತ್ತು sudo ಎಂದರೆ ವಿಶೇಷ ಆಡ್ಮಿನ್ ಅನುಮತಿ.',
    keyTakeawayKn:
      'ಬಳಕೆದಾರನನ್ನು ಹೊಸ ಗುಂಪಿಗೆ ಸೇರಿಸುವಾಗ ಯಾವಾಗಲೂ usermod -aG ಬಳಸಿ (-a ಬಿಟ್ಟರೆ ಹಳೆಯ ಗುಂಪುಗಳು ಅಳಿಸಿಹೋಗುತ್ತವೆ).',
    examTipKn:
      'ಸಾಮಾನ್ಯ ಬಳಕೆದಾರರ ವಿವರಗಳು /etc/passwd ನಲ್ಲಿ, ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆದ ಪಾಸ್‌ವರ್ಡ್‌ಗಳು /etc/shadow ನಲ್ಲಿ ಸಂಗ್ರಹವಾಗುತ್ತವೆ.',
  },
  'week-5': {
    weekId: 'week-5',
    summaryKn:
      'ನೀವು ರನ್ ಮಾಡುವ ಪ್ರತಿಯೊಂದು ಪ್ರೋಗ್ರಾಂ ಒಂದು Process ಆಗಿರುತ್ತದೆ ಮತ್ತು ಅದಕ್ಕೆ ವಿಶಿಷ್ಟ PID ಸಂಖ್ಯೆ ಇರುತ್ತದೆ. ps, top, nice ಮತ್ತು kill ಬಳಸಿ CPU ಹೆಚ್ಚು ಬಳಸುವ ಪ್ರೋಗ್ರಾಂಗಳನ್ನು ನಿಯಂತ್ರಿಸಬಹುದು.',
    analogyEn:
      'Processes are like customers at a bank counter: PID is the token number, nice value is priority, and kill asks a stuck customer to leave the counter.',
    analogyKn:
      'Process ಎಂದರೆ ಬ್ಯಾಂಕ್ ಕೌಂಟರ್‌ನಲ್ಲಿರುವ ಗ್ರಾಹಕರಂತೆ: PID ಎಂದರೆ ಟೋಕನ್ ನಂಬರ್, nice ಎಂದರೆ ಆದ್ಯತೆ, ಮತ್ತು kill ಎಂದರೆ ಸಿಕ್ಕಿಹಾಕಿಕೊಂಡ ಪ್ರೋಗ್ರಾಂ ನಿಲ್ಲಿಸುವುದು.',
    keyTakeawayKn:
      'ಕಡಿಮೆ nice ಮೌಲ್ಯ (-20) ಎಂದರೆ ಹೆಚ್ಚಿನ ಆದ್ಯತೆ; ಹೆಚ್ಚು nice ಮೌಲ್ಯ (+19) ಎಂದರೆ ಕಡಿಮೆ ಆದ್ಯತೆ. ಸಾಮಾನ್ಯವಾಗಿ kill -15 (SIGTERM) ಮೊದಲು ಪ್ರಯತ್ನಿಸಿ.',
    examTipKn:
      'kill -9 (SIGKILL) ತಕ್ಷಣವೇ ಪ್ರೋಗ್ರಾಂ ನಿಲ್ಲಿಸುತ್ತದೆ, ಆದರೆ ಸೇವ್ ಆಗದ ಡೇಟಾ ನಷ್ಟವಾಗಬಹುದು ಎಂದು ವೈವಾದಲ್ಲಿ ಹೇಳಿ.',
  },
  'week-6': {
    weekId: 'week-6',
    summaryKn:
      'ಪ್ರತಿದಿನ ಅಥವಾ ಪ್ರತಿ ಗಂಟೆಗೆ ಒಂದೇ ಕೆಲಸವನ್ನು ಕೈಯಿಂದ ಮಾಡುವ ಬದಲು cron ಮತ್ತು at ಬಳಸಿ Linux ತಾನಾಗಿಯೇ ಬ್ಯಾಕಪ್ ಅಥವಾ ಮಾನಿಟರಿಂಗ್ ಕೆಲಸಗಳನ್ನು ನಿಗದಿತ ಸಮಯಕ್ಕೆ ಮಾಡುವಂತೆ ಸೆಟ್ ಮಾಡಬಹುದು.',
    analogyEn:
      'cron is like your daily repeating morning alarm, whereas "at" is a one-time reminder for a single event.',
    analogyKn:
      'cron ಎಂದರೆ ಪ್ರತಿದಿನ ಒಂದೇ ಸಮಯಕ್ಕೆ ಬಾರಿಸುವ ಅಲಾರಾಂ ಇದ್ದಂತೆ; at ಎಂದರೆ ಒಂದೇ ಬಾರಿ ಮಾತ್ರ ನೆನಪಿಸುವ ರಿಮೈಂಡರ್ ಇದ್ದಂತೆ.',
    keyTakeawayKn:
      'Crontab ನಲ್ಲಿ 5 ಸಮಯದ ಕ್ಷೇತ್ರಗಳಿವೆ: ನಿಮಿಷ, ಗಂಟೆ, ದಿನ, ತಿಂಗಳು, ವಾರದ ದಿನ (* ಎಂದರೆ ಪ್ರತಿ ಬಾರಿ). mkfifo ಮೂಲಕ ಪ್ರಕ್ರಿಯೆಗಳ ನಡುವೆ ಡೇಟಾ ಹಂಚಬಹುದು.',
    examTipKn:
      '0 2 * * * ಎಂದರೆ ಪ್ರತಿದಿನ ಬೆಳಗಿನ ಜಾವ 2:00 ಗಂಟೆಗೆ ಕೆಲಸ ರನ್ ಆಗುತ್ತದೆ — ಈ 5-ಫೀಲ್ಡ್ ಮಾದರಿಯನ್ನು ಚೆನ್ನಾಗಿ ಅಭ್ಯಾಸ ಮಾಡಿ.',
  },
  'week-7': {
    weekId: 'week-7',
    summaryKn:
      'ಕಂಪ್ಯೂಟರ್ ವೇಗವಾಗಿ ಕೆಲಸ ಮಾಡಲು RAM (ಮೆಮೊರಿ) ಮುಖ್ಯ. RAM ತುಂಬಿದಾಗ Linux ಡಿಸ್ಕ್‌ನ ಒಂದು ಭಾಗವನ್ನು Swap ಮೆಮೊರಿಯಾಗಿ ಬಳಸುತ್ತದೆ. free, vmstat ಮತ್ತು swapon ಮೂಲಕ ಮೆಮೊರಿ ಆರೋಗ್ಯ ನೋಡಬಹುದು.',
    analogyEn:
      'RAM is your study desk where active books stay open; Swap is the nearby bookshelf used when the desk gets full.',
    analogyKn:
      'RAM ಎಂದರೆ ನಿಮ್ಮ ಓದುವ ಟೇಬಲ್ ಇದ್ದಂತೆ (ವೇಗವಾಗಿ ಸಿಗುತ್ತದೆ); ಟೇಬಲ್ ತುಂಬಿದಾಗ ಪಕ್ಕದ ಶೆಲ್ಫ್ ಬಳಸುವುದೇ Swap ಮೆಮೊರಿ.',
    keyTakeawayKn:
      'free -h ಕಮಾಂಡ್ RAM ಮತ್ತು Swap ಬಳಕೆಯನ್ನು ಸುಲಭವಾಗಿ ಓದುವ GB/MB ರೂಪದಲ್ಲಿ ತೋರಿಸುತ್ತದೆ.',
    examTipKn:
      'Swap ಡಿಸ್ಕ್ ಮೇಲೆ ಇರುವುದರಿಂದ RAM ಗಿಂತ ನಿಧಾನ, ಆದರೆ ಮೆಮೊರಿ ತುಂಬಿದಾಗ ಸಿಸ್ಟಮ್ ಕ್ರ್ಯಾಶ್ ಆಗುವುದನ್ನು ತಡೆಯುತ್ತದೆ.',
  },
  'week-8': {
    weekId: 'week-8',
    summaryKn:
      'ಹೊಸ ಹಾರ್ಡ್ ಡಿಸ್ಕ್ ಜೋಡಿಸಿದಾಗ ಅದನ್ನು ವಿಭಾಗಿಸಿ (partition), ಫಾರ್ಮ್ಯಾಟ್ ಮಾಡಿ (ext4), ಒಂದು ಫೋಲ್ಡರ್‌ಗೆ ಜೋಡಿಸಬೇಕು (mount). LVM ಮತ್ತು RAID ದೊಡ್ಡ ಸರ್ವರ್‌ಗಳಲ್ಲಿ ಡಿಸ್ಕ್ ಸುರಕ್ಷತೆ ಮತ್ತು ವಿಸ್ತರಣೆ ನೀಡುತ್ತವೆ.',
    analogyEn:
      'Mounting a disk is like plugging a memory card into a folder doorway; LVM lets you combine multiple small water tanks into one expandable tank.',
    analogyKn:
      'ಡಿಸ್ಕ್ Mount ಮಾಡುವುದು ಎಂದರೆ ಹೊಸ ಕೊಠಡಿಗೆ ಬಾಗಿಲು ಜೋಡಿಸಿದಂತೆ; LVM ಎಂದರೆ ಹಲವು ಡಿಸ್ಕ್‌ಗಳನ್ನು ಒಂದೇ ದೊಡ್ಡ ಡಿಸ್ಕ್‌ನಂತೆ ಸೇರಿಸಿ ಬೇಕಾದಾಗ ವಿಸ್ತರಿಸುವ ತಂತ್ರ.',
    keyTakeawayKn:
      'df -h ಇಡೀ ಡಿಸ್ಕ್‌ನ ಖಾಲಿ ಜಾಗ ತೋರಿಸುತ್ತದೆ; du -sh ಒಂದು ನಿರ್ದಿಷ್ಟ ಫೋಲ್ಡರ್ ಎಷ್ಟು ಜಾಗ ತೆಗೆದುಕೊಂಡಿದೆ ಎಂದು ತೋರಿಸುತ್ತದೆ.',
    examTipKn:
      'LVM ನ ಕ್ರಮವನ್ನು ನೆನಪಿಡಿ: Physical Volume (pvcreate) → Volume Group (vgcreate) → Logical Volume (lvextend).',
  },
  'week-9': {
    weekId: 'week-9',
    summaryKn:
      'Linux ನಲ್ಲಿ ಸಾಫ್ಟ್‌ವೇರ್‌ಗಳನ್ನು ವೆಬ್‌ಸೈಟ್‌ನಿಂದ ಹುಡುಕಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡುವ ಬದಲು apt ಅಥವಾ dpkg ಪ್ಯಾಕೇಜ್ ಮ್ಯಾನೇಜರ್ ಮೂಲಕ ಸುರಕ್ಷಿತವಾಗಿ ಇನ್‌ಸ್ಟಾಲ್ ಮತ್ತು ಅಪ್‌ಡೇಟ್ ಮಾಡಲಾಗುತ್ತದೆ.',
    analogyEn:
      'apt is like the Google Play Store for Linux servers—it automatically fetches the app plus all required helper libraries (dependencies).',
    analogyKn:
      'apt ಎನ್ನುವುದು Linux ನ Google Play Store ಇದ್ದಂತೆ — ಇದು ಸಾಫ್ಟ್‌ವೇರ್ ಜೊತೆಗೆ ಅದಕ್ಕೆ ಬೇಕಾದ ಸಹಾಯಕ ಫೈಲ್‌ಗಳನ್ನು (dependencies) ತಾನಾಗಿಯೇ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುತ್ತದೆ.',
    keyTakeawayKn:
      'ಯಾವುದೇ ಹೊಸ ಪ್ಯಾಕೇಜ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುವ ಮೊದಲು sudo apt update ರನ್ ಮಾಡಿ ಪ್ಯಾಕೇಜ್ ಪಟ್ಟಿಯನ್ನು ತಾಜಾಗೊಳಿಸಿ.',
    examTipKn:
      'dpkg ಒಂದೇ .deb ಫೈಲ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುತ್ತದೆ (dependencies ತಾನಾಗಿಯೇ ತರುವುದಿಲ್ಲ); apt ಎಲ್ಲ dependencies ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನಿರ್ವಹಿಸುತ್ತದೆ.',
  },
  'week-10': {
    weekId: 'week-10',
    summaryKn:
      'ಸರ್ವರ್ ಇಂಟರ್ನೆಟ್ ಅಥವಾ ಕಚೇರಿ ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲಿ ಮಾತನಾಡಲು IP ವಿಳಾಸ, ಪೋರ್ಟ್‌ಗಳು ಮತ್ತು Firewall (UFW) ಬೇಕು. ip a, ping, netstat ಮತ್ತು ufw ಬಳಸಿ ನೆಟ್‌ವರ್ಕ್ ಸಮಸ್ಯೆಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಬಹುದು.',
    analogyEn:
      'IP address is your building address, Port number is the flat number (80 for web, 22 for SSH), and UFW Firewall is the security guard at the gate.',
    analogyKn:
      'IP ವಿಳಾಸ ಎಂದರೆ ಮನೆಯ ವಿಳಾಸ, ಪೋರ್ಟ್ ಎಂದರೆ ಫ್ಲಾಟ್ ನಂಬರ್ (22=SSH, 80=HTTP), ಮತ್ತು UFW Firewall ಎಂದರೆ ಗೇಟ್‌ನಲ್ಲಿರುವ ಸೆಕ್ಯುರಿಟಿ ಗಾರ್ಡ್.',
    keyTakeawayKn:
      'Firewall ಆನ್ ಮಾಡುವ ಮೊದಲು SSH (22/tcp) ಗೆ ಅನುಮತಿ ಕೊಡದಿದ್ದರೆ ರಿಮೋಟ್ ಸರ್ವರ್ ಸಂಪರ್ಕ ಕಡಿತಗೊಳ್ಳಬಹುದು.',
    examTipKn:
      'ಸಾಮಾನ್ಯ ಪೋರ್ಟ್ ಸಂಖ್ಯೆಗಳು: SSH = 22, HTTP = 80, HTTPS = 443, MySQL = 3306.',
  },
  'week-11': {
    weekId: 'week-11',
    summaryKn:
      'ವೆಬ್‌ಸೈಟ್‌ಗಳು ಮತ್ತು ಆ್ಯಪ್‌ಗಳು Linux ಸರ್ವರ್‌ನಲ್ಲಿ Nginx/Apache ವೆಬ್ ಸರ್ವರ್ ಮತ್ತು MySQL/PostgreSQL ಡೇಟಾಬೇಸ್ ಮೂಲಕ ನಡೆಯುತ್ತವೆ. systemctl ಬಳಸಿ ಈ ಸೇವೆಗಳನ್ನು ಸ್ಟಾರ್ಟ್, ರೀಸ್ಟಾರ್ಟ್ ಮತ್ತು ಪರಿಶೀಲಿಸಬಹುದು.',
    analogyEn:
      'Nginx is the front reception desk serving web pages to visitors, while MySQL is the back record room storing all user data safely.',
    analogyKn:
      'Nginx ವೆಬ್ ಪುಟಗಳನ್ನು ತೋರಿಸುವ ರಿಸೆಪ್ಷನ್ ಡೆಸ್ಕ್ ಇದ್ದಂತೆ; MySQL ಎಲ್ಲಾ ಡೇಟಾವನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಇಡುವ ರೆಕಾರ್ಡ್ ರೂಂ ಇದ್ದಂತೆ.',
    keyTakeawayKn:
      'ಸೇವೆ ನಿಂತಿದ್ದರೆ sudo systemctl start nginx ಮತ್ತು ಬೂಟ್ ಆದಾಗ ತಾನೇ ಶುರುವಾಗಲು sudo systemctl enable nginx ಬಳಸಿ.',
    examTipKn:
      'mysqldump ಬಳಸಿ ಡೇಟಾಬೇಸ್ ಅನ್ನು .sql ಫೈಲ್ ಆಗಿ ಸುಲಭವಾಗಿ ಬ್ಯಾಕಪ್ ತೆಗೆದುಕೊಳ್ಳಬಹುದು.',
  },
  'week-12': {
    weekId: 'week-12',
    summaryKn:
      'ದೂರದಲ್ಲಿರುವ ಸರ್ವರ್ ಅನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ನಿಯಂತ್ರಿಸಲು SSH ಬಳಸುತ್ತೇವೆ. ಪಾಸ್‌ವರ್ಡ್ ಬದಲು SSH Key ಬಳಸಿದರೆ ಹೆಚ್ಚು ಸುರಕ್ಷಿತ. tar ಮತ್ತು rsync ಬಳಸಿ ಡೇಟಾ ಬ್ಯಾಕಪ್ ಮಾಡಬಹುದು.',
    analogyEn:
      'SSH key login is like a unique padlock and key pair: the public key sits on the server door, and your private key stays safely on your device.',
    analogyKn:
      'SSH Key ಎಂದರೆ ವಿಶೇಷ ಬೀಗ ಮತ್ತು ಕೀ ಇದ್ದಂತೆ: Public key ಸರ್ವರ್‌ನಲ್ಲಿರುತ್ತದೆ, Private key ನಿಮ್ಮಲ್ಲಿ ಮಾತ್ರ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ.',
    keyTakeawayKn:
      'tar -czvf ಫೈಲ್‌ಗಳನ್ನು ಒಂದೇ ಕುಗ್ಗಿಸಿದ ಬ್ಯಾಕಪ್ ಫೈಲ್ ಮಾಡುತ್ತದೆ; rsync ಬದಲಾದ ಫೈಲ್‌ಗಳನ್ನು ಮಾತ್ರ ವೇಗವಾಗಿ ಸಿಂಕ್ ಮಾಡುತ್ತದೆ.',
    examTipKn:
      'Private key (~/.ssh/id_rsa) ಅನ್ನು ಯಾರಿಗೂ ಹಂಚಬಾರದು — ಅದರ ಪರ್ಮಿಷನ್ 600 ಇರಬೇಕು.',
  },
  'week-13': {
    weekId: 'week-13',
    summaryKn:
      'ಸರ್ವರ್ ಸುರಕ್ಷತೆಗಾಗಿ Fail2ban (ಪದೇ ಪದೇ ತಪ್ಪು ಪಾಸ್‌ವರ್ಡ್ ಹಾಕುವ ಹ್ಯಾಕರ್‌ಗಳನ್ನು ಬ್ಲಾಕ್ ಮಾಡುತ್ತದೆ), SELinux ಮತ್ತು Audit ಲಾಗ್‌ಗಳನ್ನು ಬಳಸಲಾಗುತ್ತದೆ. ಡಿಸ್ಕ್ ಕೋಟಾ ಬಳಕೆದಾರರ ಜಾಗವನ್ನು ಮಿತಿಗೊಳಿಸುತ್ತದೆ.',
    analogyEn:
      'Fail2ban is like an ATM that locks a card after 5 wrong PIN attempts, and audit logs are the CCTV footage of server activity.',
    analogyKn:
      'Fail2ban ಎಂದರೆ ತಪ್ಪು PIN ಹಾಕಿದಾಗ ಕಾರ್ಡ್ ಬ್ಲಾಕ್ ಮಾಡುವ ATM ಇದ್ದಂತೆ; Audit ಲಾಗ್‌ಗಳು ಸರ್ವರ್‌ನ CCTV ಕ್ಯಾಮೆರಾ ಇದ್ದಂತೆ.',
    keyTakeawayKn:
      'getenforce ಕಮಾಂಡ್ SELinux ಸಕ್ರಿಯವಾಗಿದೆಯೇ (Enforcing) ಎಂದು ತೋರಿಸುತ್ತದೆ; fail2ban-client status sshd ಬ್ಲಾಕ್ ಆದ IP ಗಳನ್ನು ತೋರಿಸುತ್ತದೆ.',
    examTipKn:
      'SSH ಸುರಕ್ಷತೆಗಾಗಿ /etc/ssh/sshd_config ನಲ್ಲಿ PermitRootLogin no ಮಾಡುವುದು ಮುಖ್ಯ hardening ಕ್ರಮ.',
  },
  capstone: {
    weekId: 'capstone',
    summaryKn:
      'CIE 50-ಅಂಕದ ಪ್ರಾಯೋಗಿಕ ಪರೀಕ್ಷೆಯಲ್ಲಿ ನೀವು ಕಲಿತ ಎಲ್ಲಾ ಕೌಶಲ್ಯಗಳನ್ನು ಒಟ್ಟಾಗಿ ಬಳಸುತ್ತೀರಿ: devteam ಗುಂಪು ರಚನೆ, alice ಬಳಕೆದಾರ ಸೇರ್ಪಡೆ, /project ಫೋಲ್ಡರ್‌ಗೆ 770 ಪರ್ಮಿಷನ್, ACL, cron ಮತ್ತು ಮೆಮೊರಿ ಪರಿಶೀಲನೆ.',
    analogyEn:
      'The Capstone is like setting up a real college project room from scratch: create the team badge, give keys only to members, add special access for the lead, and check daily maintenance.',
    analogyKn:
      'ಈ Capstone ಪರೀಕ್ಷೆಯು ನಿಜವಾದ ಕಂಪನಿ ಪ್ರಾಜೆಕ್ಟ್ ಫೋಲ್ಡರ್ ಸಿದ್ಧಪಡಿಸುವಂತೆ: ತಂಡ ರಚಿಸಿ, ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ ಬೀಗದ ಕೈ (770) ಕೊಟ್ಟು, ವಿಶೇಷ ACL ಮತ್ತು ಬ್ಯಾಕಪ್ ಪರಿಶೀಲಿಸುವುದು.',
    keyTakeawayKn:
      'ಪ್ರತಿ ಹಂತದ ನಂತರ ls -ld /project, id alice ಮತ್ತು getfacl ಬಳಸಿ ನಿಮ್ಮ ಕೆಲಸ ಸರಿಯಾಗಿದೆಯೇ ಎಂದು ನೀವೇ ಪರಿಶೀಲಿಸಿ.',
    examTipKn:
      'ಪ್ರಾಯೋಗಿಕ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಕಮಾಂಡ್ ರನ್ ಮಾಡಿದ ನಂತರ ಔಟ್‌ಪುಟ್ ತೋರಿಸಿ ಪರಿಶೀಲಿಸುವುದು (verify) ಪೂರ್ಣ ಅಂಕ ಗಳಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
  },
};

export const JARGON_GLOSSARY: JargonGlossaryItem[] = [
  {
    id: 'j-kernel',
    term: 'Kernel',
    category: 'core',
    categoryLabel: 'Core OS & Shell',
    simpleEnglish: 'The core brain of Linux that talks directly to CPU, RAM, and disks.',
    kannadaMeaning: 'ಹಾರ್ಡ್‌ವೇರ್ (CPU, RAM, ಡಿಸ್ಕ್) ಅನ್ನು ನೇರವಾಗಿ ನಿಯಂತ್ರಿಸುವ Linux ನ ಮುಖ್ಯ ಭಾಗ.',
    analogy: 'Like the engine inside a bike — hidden underneath, doing all real mechanical work.',
    exampleCommand: 'uname -r',
    weekId: 'week-2',
  },
  {
    id: 'j-shell',
    term: 'Shell (Bash / Zsh)',
    category: 'core',
    categoryLabel: 'Core OS & Shell',
    simpleEnglish: 'The command-line program that reads your typed text and asks the Kernel to run it.',
    kannadaMeaning: 'ನೀವು ಟೈಪ್ ಮಾಡುವ ಕಮಾಂಡ್‌ಗಳನ್ನು ಓದಿ Kernel ಗೆ ತಲುಪಿಸುವ ಇಂಟರ್‌ಫೇಸ್.',
    analogy: 'Like a translator between human commands and the computer hardware.',
    exampleCommand: 'echo $SHELL',
    weekId: 'week-2',
  },
  {
    id: 'j-sudo',
    term: 'sudo (Superuser Do)',
    category: 'core',
    categoryLabel: 'Core OS & Shell',
    simpleEnglish: 'Runs a single command with temporary administrator (root) powers.',
    kannadaMeaning: 'ಒಂದೇ ಕಮಾಂಡ್‌ಗೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ಆಡ್ಮಿನ್ (root) ಅಧಿಕಾರ ನೀಡುವ ಪದ.',
    analogy: 'Like borrowing the principal’s master key for one specific task instead of carrying it all day.',
    exampleCommand: 'sudo systemctl status nginx',
    weekId: 'week-4',
  },
  {
    id: 'j-root',
    term: 'Root ( / vs root user )',
    category: 'core',
    categoryLabel: 'Core OS & Shell',
    simpleEnglish: '"/" is the topmost folder of Linux; "root" is the all-powerful admin account.',
    kannadaMeaning: '"/" ಎಂದರೆ ಎಲ್ಲಾ ಫೋಲ್ಡರ್‌ಗಳ ಮೂಲ; "root" ಎಂದರೆ ಪೂರ್ಣ ಅಧಿಕಾರವಿರುವ ಮುಖ್ಯ ಆಡ್ಮಿನ್ ಖಾತೆ.',
    analogy: 'Like the trunk of a tree (/) and the owner of the orchard (root user).',
    exampleCommand: 'ls /',
    weekId: 'week-3',
  },
  {
    id: 'j-shebang',
    term: 'Shebang (#!/bin/bash)',
    category: 'core',
    categoryLabel: 'Core OS & Shell',
    simpleEnglish: 'The first line of a script telling Linux which shell should execute the file.',
    kannadaMeaning: 'ಸ್ಕ್ರಿಪ್ಟ್ ಫೈಲ್‌ನ ಮೊದಲ ಸಾಲಿನಲ್ಲಿ ಯಾವ Shell ಇದನ್ನು ರನ್ ಮಾಡಬೇಕು ಎಂದು ತಿಳಿಸುವ ಸಂಕೇತ.',
    analogy: 'Like writing "Read in English" at the top of an instruction sheet.',
    exampleCommand: 'cat hello.sh',
    weekId: 'week-2',
  },
  {
    id: 'j-module',
    term: 'Kernel Module',
    category: 'core',
    categoryLabel: 'Core OS & Shell',
    simpleEnglish: 'A plug-in driver you can load into Linux without rebooting the computer.',
    kannadaMeaning: 'ಕಂಪ್ಯೂಟರ್ ರೀಸ್ಟಾರ್ಟ್ ಮಾಡದೆಯೇ ಲೋಡ್ ಮಾಡಬಹುದಾದ ಕರ್ನಲ್ ಡ್ರೈವರ್ ಭಾಗ.',
    analogy: 'Like attaching a new plough or attachment to a tractor only when needed.',
    exampleCommand: 'lsmod',
    weekId: 'week-2',
  },
  {
    id: 'j-pipe',
    term: 'Pipe ( | )',
    category: 'core',
    categoryLabel: 'Core OS & Shell',
    simpleEnglish: 'Sends the output of one command directly as input into the next command.',
    kannadaMeaning: 'ಒಂದು ಕಮಾಂಡ್‌ನ ಫಲಿತಾಂಶವನ್ನು ನೇರವಾಗಿ ಮುಂದಿನ ಕಮಾಂಡ್‌ಗೆ ಕಳುಹಿಸುವ ಕೊಂಡಿ.',
    analogy: 'Like connecting two water pipes so water flows directly from filter A into tank B.',
    exampleCommand: 'ps aux | grep nginx',
    weekId: 'week-5',
  },
  {
    id: 'j-stdout-stderr',
    term: 'stdout & stderr',
    category: 'core',
    categoryLabel: 'Core OS & Shell',
    simpleEnglish: 'Normal command output goes to stdout; error messages go separately to stderr.',
    kannadaMeaning: 'ಸರಿಯಾದ ಫಲಿತಾಂಶ stdout ಗೆ, ತಪ್ಪು ಸಂದೇಶಗಳು stderr ಗೆ ಪ್ರತ್ಯೇಕವಾಗಿ ಹೋಗುತ್ತವೆ.',
    analogy: 'Like clean rice going into one basket and stones separated into another.',
    exampleCommand: 'ls -la',
    weekId: 'week-2',
  },
  {
    id: 'j-chmod',
    term: 'Octal Permissions (chmod)',
    category: 'files',
    categoryLabel: 'Files & Permissions',
    simpleEnglish: 'Three digits (User, Group, Others) built by adding Read=4, Write=2, Execute=1.',
    kannadaMeaning: 'Read=4, Write=2, Execute=1 ಕೂಡಿಸಿ ಬಳಕೆದಾರ, ಗುಂಪು ಮತ್ತು ಇತರರಿಗೆ ನೀಡುವ 3 ಅಂಕಿಯ ಅನುಮತಿ.',
    analogy: '7 (4+2+1) = full key, 5 (4+1) = view & run only, 0 = locked door.',
    exampleCommand: 'chmod 755 hello.sh',
    weekId: 'week-3',
  },
  {
    id: 'j-acl',
    term: 'ACL (Access Control List)',
    category: 'files',
    categoryLabel: 'Files & Permissions',
    simpleEnglish: 'Extra fine-grained permission rules for one specific user without changing the whole group.',
    kannadaMeaning: 'ಇಡೀ ಗುಂಪನ್ನು ಬದಲಾಯಿಸದೆ ಒಬ್ಬ ನಿರ್ದಿಷ್ಟ ವ್ಯಕ್ತಿಗೆ ಮಾತ್ರ ಕೊಡುವ ವಿಶೇಷ ಫೈಲ್ ಅನುಮತಿ.',
    analogy: 'Like giving a guest pass to one visiting student without adding them to the entire class.',
    exampleCommand: 'getfacl file.txt',
    weekId: 'week-3',
  },
  {
    id: 'j-cwd',
    term: 'Working Directory (pwd / ~)',
    category: 'files',
    categoryLabel: 'Files & Permissions',
    simpleEnglish: 'The exact folder your terminal is currently standing inside. "~" is your home folder.',
    kannadaMeaning: 'ನಿಮ್ಮ ಟರ್ಮಿನಲ್ ಈಗ ಇರುವ ಫೋಲ್ಡರ್. "~" ಎಂದರೆ ನಿಮ್ಮ ಸ್ವಂತ Home ಫೋಲ್ಡರ್.',
    analogy: 'Like knowing which room of the college building you are standing in right now.',
    exampleCommand: 'pwd',
    weekId: 'week-3',
  },
  {
    id: 'j-absolute-path',
    term: 'Absolute vs Relative Path',
    category: 'files',
    categoryLabel: 'Files & Permissions',
    simpleEnglish: 'Absolute starts from "/" (/etc/nginx); relative starts from where you are now (notes/week1.txt).',
    kannadaMeaning: '"/" ನಿಂದ ಶುರುವಾಗುವುದು ಪೂರ್ಣ ವಿಳಾಸ (Absolute); ಈಗಿರುವ ಫೋಲ್ಡರ್‌ನಿಂದ ಶುರುವಾಗುವುದು Relative.',
    analogy: 'Full postal address vs saying "second door on the left from here".',
    exampleCommand: 'cat /etc/hostname',
    weekId: 'week-3',
  },
  {
    id: 'j-etc',
    term: '/etc Directory',
    category: 'files',
    categoryLabel: 'Files & Permissions',
    simpleEnglish: 'The system settings folder where text config files for users, SSH, and Nginx live.',
    kannadaMeaning: 'Linux ನ ಎಲ್ಲಾ ಸೆಟ್ಟಿಂಗ್ ಮತ್ತು ಕಾನ್ಫಿಗರೇಶನ್ ಫೈಲ್‌ಗಳು ಇರುವ ಮುಖ್ಯ ಫೋಲ್ಡರ್.',
    analogy: 'Like the fuse box and settings panel of a building.',
    exampleCommand: 'ls /etc',
    weekId: 'week-3',
  },
  {
    id: 'j-var-log',
    term: '/var/log Directory',
    category: 'files',
    categoryLabel: 'Files & Permissions',
    simpleEnglish: 'The diary where Linux writes system events, login attempts, and error records.',
    kannadaMeaning: 'ಸಿಸ್ಟಮ್ ಘಟನೆಗಳು, ಲಾಗಿನ್ ಮತ್ತು ದೋಷಗಳ ದಾಖಲೆ ಬರೆಯುವ ಲಾಗ್ ಫೋಲ್ಡರ್.',
    analogy: 'Like the security register at a hostel gate noting who entered and when.',
    exampleCommand: 'cat /var/log/auth.log',
    weekId: 'week-1',
  },
  {
    id: 'j-passwd-file',
    term: '/etc/passwd & /etc/shadow',
    category: 'users',
    categoryLabel: 'Users & Security',
    simpleEnglish: 'passwd lists user accounts publicly; shadow stores encrypted passwords locked to root.',
    kannadaMeaning: 'passwd ನಲ್ಲಿ ಬಳಕೆದಾರರ ಪಟ್ಟಿ ಇರುತ್ತದೆ; shadow ನಲ್ಲಿ ರಹಸ್ಯ ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ.',
    analogy: 'Public student roll list vs sealed exam answer key locker.',
    exampleCommand: 'cat /etc/passwd',
    weekId: 'week-4',
  },
  {
    id: 'j-uid-gid',
    term: 'UID & GID',
    category: 'users',
    categoryLabel: 'Users & Security',
    simpleEnglish: 'Numeric IDs Linux uses internally for every user (UID) and group (GID). Root is always 0.',
    kannadaMeaning: 'ಪ್ರತಿ ಬಳಕೆದಾರ (UID) ಮತ್ತು ಗುಂಪಿಗೆ (GID) Linux ನೀಡುವ ಗುರುತಿನ ಸಂಖ್ಯೆ. root ಯಾವಾಗಲೂ 0.',
    analogy: 'Like your college USN register number and branch code.',
    exampleCommand: 'id',
    weekId: 'week-4',
  },
  {
    id: 'j-fail2ban',
    term: 'Fail2ban',
    category: 'users',
    categoryLabel: 'Users & Security',
    simpleEnglish: 'Security tool that watches login logs and automatically bans attacker IPs.',
    kannadaMeaning: 'ಪದೇ ಪದೇ ತಪ್ಪು ಪಾಸ್‌ವರ್ಡ್ ಪ್ರಯತ್ನಿಸುವ IP ಗಳನ್ನು ತಾನೇ ಬ್ಲಾಕ್ ಮಾಡುವ ಸುರಕ್ಷತಾ ಸಾಧನ.',
    analogy: 'Like a phone locking itself after 5 wrong PIN attempts.',
    exampleCommand: 'sudo fail2ban-client status sshd',
    weekId: 'week-13',
  },
  {
    id: 'j-selinux',
    term: 'SELinux',
    category: 'users',
    categoryLabel: 'Users & Security',
    simpleEnglish: 'Strict security layer that restricts what files each program is allowed to touch.',
    kannadaMeaning: 'ಪ್ರತಿ ಪ್ರೋಗ್ರಾಂ ಯಾವ ಫೈಲ್ ಮಾತ್ರ ಬಳಸಬಹುದು ಎಂದು ಕಟ್ಟುನಿಟ್ಟಾಗಿ ನಿಯಂತ್ರಿಸುವ ಸುರಕ್ಷತಾ ಪದರ.',
    analogy: 'Even if a library clerk has keys, they can only open the book room — never the accounts safe.',
    exampleCommand: 'getenforce',
    weekId: 'week-13',
  },
  {
    id: 'j-pid',
    term: 'PID (Process ID)',
    category: 'processes',
    categoryLabel: 'Processes & Memory',
    simpleEnglish: 'A unique number given to every running program so you can inspect or stop it.',
    kannadaMeaning: 'ರನ್ ಆಗುತ್ತಿರುವ ಪ್ರತಿಯೊಂದು ಪ್ರೋಗ್ರಾಂಗೆ ನೀಡುವ ವಿಶಿಷ್ಟ ಸಂಖ್ಯೆ.',
    analogy: 'Like a hospital or bank token number used to call one specific person.',
    exampleCommand: 'ps aux',
    weekId: 'week-5',
  },
  {
    id: 'j-daemon',
    term: 'Daemon (Background Service)',
    category: 'processes',
    categoryLabel: 'Processes & Memory',
    simpleEnglish: 'A program that runs quietly in the background waiting for work (often ends in "d", like sshd).',
    kannadaMeaning: 'ತೆರೆಯ ಹಿಂದೆ ಸದ್ದಿಲ್ಲದೆ ನಿರಂತರವಾಗಿ ಕೆಲಸ ಮಾಡುವ ಸರ್ವಿಸ್ ಪ್ರೋಗ್ರಾಂ (ಉದಾ: sshd, mysqld).',
    analogy: 'Like a 24-hour water pump controller that switches on automatically when needed.',
    exampleCommand: 'systemctl status nginx',
    weekId: 'week-11',
  },
  {
    id: 'j-nice',
    term: 'Nice Value (-20 to +19)',
    category: 'processes',
    categoryLabel: 'Processes & Memory',
    simpleEnglish: 'Sets CPU priority: lower number means higher priority; higher number means be "nicer" and wait.',
    kannadaMeaning: 'CPU ಆದ್ಯತೆ ನಿರ್ಧರಿಸುವ ಸಂಖ್ಯೆ: ಕಡಿಮೆ ಸಂಖ್ಯೆ (-20) = ಹೆಚ್ಚು ವೇಗ, ಹೆಚ್ಚು ಸಂಖ್ಯೆ (+19) = ಕಡಿಮೆ ಆದ್ಯತೆ.',
    analogy: 'Ambulance gets priority (-20) while a slow goods truck lets others pass (+19).',
    exampleCommand: 'renice +10 -p 1450',
    weekId: 'week-5',
  },
  {
    id: 'j-cron',
    term: 'Cron & Crontab',
    category: 'processes',
    categoryLabel: 'Processes & Memory',
    simpleEnglish: 'Linux scheduler that runs scripts automatically on a repeating minute/hour/day schedule.',
    kannadaMeaning: 'ನಿಗದಿತ ಸಮಯಕ್ಕೆ ಸ್ಕ್ರಿಪ್ಟ್‌ಗಳನ್ನು ತಾನಾಗಿಯೇ ಪದೇ ಪದೇ ರನ್ ಮಾಡುವ ವೇಳಾಪಟ್ಟಿ ವ್ಯವಸ್ಥೆ.',
    analogy: 'Like an automatic college bell system ringing at the exact period times daily.',
    exampleCommand: 'crontab -l',
    weekId: 'week-6',
  },
  {
    id: 'j-ipc-fifo',
    term: 'IPC & Named Pipe (FIFO)',
    category: 'processes',
    categoryLabel: 'Processes & Memory',
    simpleEnglish: 'Inter-Process Communication: lets two separate running programs pass messages safely.',
    kannadaMeaning: 'ಎರಡು ಬೇರೆ ಬೇರೆ ಪ್ರೋಗ್ರಾಂಗಳು ಪರಸ್ಪರ ಡೇಟಾ ವಿನಿಮಯ ಮಾಡಿಕೊಳ್ಳುವ ವಿಧಾನ.',
    analogy: 'Like a ticket window slot connecting the clerk inside to the queue outside.',
    exampleCommand: 'mkfifo mypipe',
    weekId: 'week-6',
  },
  {
    id: 'j-swap',
    term: 'Swap Space',
    category: 'processes',
    categoryLabel: 'Processes & Memory',
    simpleEnglish: 'Extra disk space used as overflow memory when physical RAM gets nearly full.',
    kannadaMeaning: 'RAM ತುಂಬಿದಾಗ ತಾತ್ಕಾಲಿಕ ಮೆಮೊರಿಯಾಗಿ ಬಳಸುವ ಹಾರ್ಡ್ ಡಿಸ್ಕ್ ಭಾಗ.',
    analogy: 'Overflow parking lot opened when the main college parking stand is full.',
    exampleCommand: 'free -h',
    weekId: 'week-7',
  },
  {
    id: 'j-mount',
    term: 'Mount Point',
    category: 'storage',
    categoryLabel: 'Disks & Packages',
    simpleEnglish: 'An empty folder where a storage disk or USB drive is attached so you can open its files.',
    kannadaMeaning: 'ಹೊಸ ಡಿಸ್ಕ್ ಅಥವಾ ಪೆನ್‌ಡ್ರೈವ್ ಫೈಲ್‌ಗಳನ್ನು ನೋಡಲು ಅದನ್ನು ಜೋಡಿಸುವ ಫೋಲ್ಡರ್.',
    analogy: 'Instead of C: and D: drives in Windows, Linux opens every drive through a folder doorway like /mnt/data.',
    exampleCommand: 'df -h',
    weekId: 'week-8',
  },
  {
    id: 'j-lvm',
    term: 'LVM (Logical Volume Manager)',
    category: 'storage',
    categoryLabel: 'Disks & Packages',
    simpleEnglish: 'Flexible storage layer that lets you pool disks and grow partitions without losing data.',
    kannadaMeaning: 'ಹಲವು ಡಿಸ್ಕ್‌ಗಳನ್ನು ಒಗ್ಗೂಡಿಸಿ ಬೇಕಾದಾಗ ಜಾಗ ವಿಸ್ತರಿಸಬಹುದಾದ ಸ್ಮಾರ್ಟ್ ಡಿಸ್ಕ್ ವ್ಯವಸ್ಥೆ.',
    analogy: 'Like removable partition walls in a hall that you can slide wider whenever the crowd grows.',
    exampleCommand: 'sudo pvcreate /dev/sdb',
    weekId: 'week-8',
  },
  {
    id: 'j-raid',
    term: 'RAID',
    category: 'storage',
    categoryLabel: 'Disks & Packages',
    simpleEnglish: 'Combines multiple disks for speed or backup copies so one broken disk does not lose data.',
    kannadaMeaning: 'ಒಂದು ಡಿಸ್ಕ್ ಹಾಳಾದರೂ ಡೇಟಾ ಉಳಿಯುವಂತೆ ಹಲವು ಡಿಸ್ಕ್‌ಗಳನ್ನು ಜೋಡಿಸುವ ತಂತ್ರಜ್ಞಾನ.',
    analogy: 'RAID 1 is like writing two carbon copies of important notes so losing one notebook is safe.',
    exampleCommand: 'sudo mdadm --detail /dev/md0',
    weekId: 'week-8',
  },
  {
    id: 'j-repository',
    term: 'Package Repository (apt)',
    category: 'storage',
    categoryLabel: 'Disks & Packages',
    simpleEnglish: 'A trusted online software warehouse from which Linux downloads verified programs.',
    kannadaMeaning: 'ಸುರಕ್ಷಿತ ಮತ್ತು ಪರಿಶೀಲಿಸಿದ Linux ಸಾಫ್ಟ್‌ವೇರ್‌ಗಳು ಸಿಗುವ ಅಧಿಕೃತ ಆನ್‌ಲೈನ್ ಸಂಗ್ರಹ.',
    analogy: 'Like buying medicines from a verified government pharmacy instead of unknown websites.',
    exampleCommand: 'sudo apt update',
    weekId: 'week-9',
  },
  {
    id: 'j-dependency',
    term: 'Dependency',
    category: 'storage',
    categoryLabel: 'Disks & Packages',
    simpleEnglish: 'A helper library or package that another program requires before it can run.',
    kannadaMeaning: 'ಒಂದು ಸಾಫ್ಟ್‌ವೇರ್ ಸರಿಯಾಗಿ ಕೆಲಸ ಮಾಡಲು ಅಗತ್ಯವಿರುವ ಇನ್ನೊಂದು ಸಹಾಯಕ ಪ್ಯಾಕೇಜ್.',
    analogy: 'A bike engine cannot run without spark plugs — apt installs both together for you.',
    exampleCommand: 'sudo apt install nginx',
    weekId: 'week-9',
  },
  {
    id: 'j-ip-subnet',
    term: 'IP Address & CIDR (/24)',
    category: 'network',
    categoryLabel: 'Network & Servers',
    simpleEnglish: 'Unique network address of a machine; /24 defines how many devices share that local network.',
    kannadaMeaning: 'ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲಿ ಕಂಪ್ಯೂಟರ್‌ನ ವಿಶಿಷ್ಟ ವಿಳಾಸ; /24 ಸ್ಥಳೀಯ ನೆಟ್‌ವರ್ಕ್ ಗಾತ್ರವನ್ನು ಸೂಚಿಸುತ್ತದೆ.',
    analogy: 'Street name (network part) + house number (host part).',
    exampleCommand: 'ip a',
    weekId: 'week-10',
  },
  {
    id: 'j-port',
    term: 'Network Port (22, 80, 443)',
    category: 'network',
    categoryLabel: 'Network & Servers',
    simpleEnglish: 'Numbered communication doorway so one server can run SSH, web, and database at the same time.',
    kannadaMeaning: 'ಒಂದೇ ಸರ್ವರ್‌ನಲ್ಲಿ ವೆಬ್, SSH, ಡೇಟಾಬೇಸ್ ಪ್ರತ್ಯೇಕವಾಗಿ ಸಂಪರ್ಕಿಸಲು ಬಳಸುವ ಸಂಖ್ಯೆಯ ದ್ವಾರ.',
    analogy: 'Different counters inside the same post office: counter 22 for SSH, counter 80 for web.',
    exampleCommand: 'netstat -tulnp',
    weekId: 'week-10',
  },
  {
    id: 'j-firewall',
    term: 'Firewall (UFW / iptables)',
    category: 'network',
    categoryLabel: 'Network & Servers',
    simpleEnglish: 'Traffic rule filter that allows safe ports and blocks unwanted network connections.',
    kannadaMeaning: 'ಸುರಕ್ಷಿತ ನೆಟ್‌ವರ್ಕ್ ಸಂಪರ್ಕಗಳಿಗೆ ಮಾತ್ರ ಅನುಮತಿ ನೀಡಿ ಅನಧಿಕೃತ ಪ್ರವೇಶ ತಡೆಯುವ ಗೋಡೆ.',
    analogy: 'College gate security checking ID cards before letting anyone enter.',
    exampleCommand: 'sudo ufw status',
    weekId: 'week-10',
  },
  {
    id: 'j-systemd',
    term: 'systemd & systemctl',
    category: 'network',
    categoryLabel: 'Network & Servers',
    simpleEnglish: 'The master service manager that starts, stops, restarts, and monitors Linux servers.',
    kannadaMeaning: 'Linux ನಲ್ಲಿ ಎಲ್ಲಾ ಸರ್ವಿಸ್‌ಗಳನ್ನು ಸ್ಟಾರ್ಟ್, ಸ್ಟಾಪ್ ಮತ್ತು ಪರಿಶೀಲಿಸುವ ಮುಖ್ಯ ನಿಯಂತ್ರಕ.',
    analogy: 'Like the station master controlling when each train starts and stops.',
    exampleCommand: 'sudo systemctl restart nginx',
    weekId: 'week-11',
  },
  {
    id: 'j-ssh',
    term: 'SSH (Secure Shell)',
    category: 'network',
    categoryLabel: 'Network & Servers',
    simpleEnglish: 'Encrypted remote terminal connection to manage another Linux server over a network.',
    kannadaMeaning: 'ದೂರದಲ್ಲಿರುವ Linux ಸರ್ವರ್ ಅನ್ನು ಸುರಕ್ಷಿತವಾಗಿ (encrypted) ಕಮಾಂಡ್ ಲೈನ್ ಮೂಲಕ ನಿಯಂತ್ರಿಸುವ ವಿಧಾನ.',
    analogy: 'Like a sealed, private telephone line directly to a server room in another city.',
    exampleCommand: 'ssh-keygen -t rsa',
    weekId: 'week-12',
  },
  {
    id: 'j-rsync',
    term: 'Incremental Backup (rsync)',
    category: 'network',
    categoryLabel: 'Network & Servers',
    simpleEnglish: 'Smart copy tool that transfers only changed files instead of copying everything again.',
    kannadaMeaning: 'ಎಲ್ಲಾ ಫೈಲ್‌ಗಳನ್ನು ಮತ್ತೆ ಕಾಪಿ ಮಾಡದೆ, ಬದಲಾದ ಫೈಲ್‌ಗಳನ್ನು ಮಾತ್ರ ವೇಗವಾಗಿ ಬ್ಯಾಕಪ್ ಮಾಡುವ ಸಾಧನ.',
    analogy: 'Updating only the new pages of a notebook instead of rewriting the whole book.',
    exampleCommand: 'rsync -av /home/student/notes /mnt/data',
    weekId: 'week-12',
  },
  {
    id: 'j-tar',
    term: 'Archive / Tarball (tar)',
    category: 'network',
    categoryLabel: 'Network & Servers',
    simpleEnglish: 'Bundles many files and folders into one compressed .tar.gz package for safe backup.',
    kannadaMeaning: 'ಅನೇಕ ಫೈಲ್ ಮತ್ತು ಫೋಲ್ಡರ್‌ಗಳನ್ನು ಒಂದೇ ಕುಗ್ಗಿಸಿದ (.tar.gz) ಬಂಡಲ್ ಆಗಿ ಪ್ಯಾಕ್ ಮಾಡುವ ಕಮಾಂಡ್.',
    analogy: 'Packing all clothes neatly into one zipped suitcase before traveling.',
    exampleCommand: 'tar -czvf backup.tar.gz notes',
    weekId: 'week-12',
  },
];
