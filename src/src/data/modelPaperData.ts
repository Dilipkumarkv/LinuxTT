import { CourseOutcomeId } from '../types';

export type CognitiveLevel = 'L2' | 'L3' | 'L2/L3';

export type CieGroupId = 'cie-1' | 'cie-2' | 'cie-3' | 'cie-4';

export interface TheorySubQuestion {
  label: 'a' | 'b' | 'c';
  prompt: string;
  marks: number;
  cognitiveLevel: CognitiveLevel;
  co: CourseOutcomeId;
  answerOutline: string[];
  keyCommands?: string[];
}

export interface TheoryModelQuestion {
  id: string;
  weekId: string;
  weekNumber: number;
  weekLabel: string;
  optionLabel: 'Option A' | 'Option B';
  questionNumberLabel: string; // e.g. 'Q1' or 'Q2'
  totalMarks: number;
  cognitiveLevel: CognitiveLevel;
  cos: CourseOutcomeId[];
  cieGroup: CieGroupId;
  subQuestions: TheorySubQuestion[];
  kannadaCue: string;
  demoCommand: string;
}

export interface PracticeRubricItem {
  criterion: string;
  marks: number;
}

export interface PracticeModelQuestion {
  id: string;
  weekId: string;
  weekNumber: number;
  weekLabel: string;
  cieGroup: CieGroupId;
  title: string;
  scenario: string;
  totalMarks: number;
  durationLabel: string;
  cos: CourseOutcomeId[];
  tasks: { label: string; description: string }[];
  verificationCommands: string[];
  rubric: PracticeRubricItem[];
  kannadaCue: string;
  demoCommand: string;
}

export interface WeeklyModelPaper {
  weekId: string;
  weekNumber: number;
  weekLabel: string;
  topicTitle: string;
  cieGroup: CieGroupId;
  cieLabel: string;
  cos: CourseOutcomeId[];
  theoryQuestions: [TheoryModelQuestion, TheoryModelQuestion];
  practiceQuestion: PracticeModelQuestion;
}

export const CIE_GROUPS: { id: 'all' | CieGroupId; label: string; weeksRange: string }[] = [
  { id: 'all', label: 'All 13 Weeks', weeksRange: 'Weeks 1–13' },
  { id: 'cie-1', label: 'CIE-1 (Theory)', weeksRange: 'Weeks 1–4' },
  { id: 'cie-2', label: 'CIE-2 (Practice)', weeksRange: 'Weeks 5–7' },
  { id: 'cie-3', label: 'CIE-3 (Theory)', weeksRange: 'Weeks 8–10' },
  { id: 'cie-4', label: 'CIE-4 (Practice)', weeksRange: 'Weeks 11–13' },
];

export const WEEKLY_MODEL_PAPERS: WeeklyModelPaper[] = [
  // =========================================================================
  // WEEK 1: Introduction to Operating Systems
  // (Directly incorporates Section 7 official sample questions Q1 & Q2)
  // =========================================================================
  {
    weekId: 'week-1',
    weekNumber: 1,
    weekLabel: 'Week 1',
    topicTitle: 'Introduction to Operating Systems & Boot Process',
    cieGroup: 'cie-1',
    cieLabel: 'CIE-1 · Theory',
    cos: ['CO-01', 'CO-05'],
    theoryQuestions: [
      {
        id: 'mp-w1-t1',
        weekId: 'week-1',
        weekNumber: 1,
        weekLabel: 'Week 1',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-05'],
        cieGroup: 'cie-1',
        kannadaCue:
          'systemd ಬೂಟ್ ದೋಷ, OS ನ ಮುಖ್ಯ ಕಾರ್ಯಗಳು (CPU, Memory, I/O), ಹಾಗೂ ಬೂಟ್ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿ UEFI → Bootloader → systemd ಹಂತಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ವಿವರಿಸಿ.',
        demoCommand: 'journalctl -xe',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'A Linux server fails to boot because systemd cannot mount a file system. Identify possible causes and describe how you would troubleshoot this issue.',
            marks: 5,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'Common causes: invalid UUID or typo in /etc/fstab, corrupted ext4/XFS superblock, disconnected storage disk, or wrong mount point.',
              'Boot into emergency/rescue mode and inspect failure logs using journalctl -xb or journalctl -xe.',
              'Verify block device UUIDs with blkid / lsblk and compare against /etc/fstab.',
              'Run fsck on the unmounted partition if filesystem corruption is reported, then test with mount -a and reboot.',
            ],
            keyCommands: ['journalctl -xe', 'lsblk -f', 'cat /etc/fstab', 'fsck'],
          },
          {
            label: 'b',
            prompt:
              'Explain the core functions of an operating system with real-world examples and compare Linux with Windows and macOS for server administration.',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Core OS functions: Process Management (scheduling web/DB processes), Memory Management (RAM & virtual memory allocation), File System Management (hierarchical directories & permissions), Device/I/O Management (drivers), and Security/Access Control.',
              'Real-world examples: Nginx handling concurrent HTTP requests, database caching in RAM, isolated user accounts on multi-user lab servers.',
              'Linux vs Windows/macOS: Linux is open-source, lightweight (headless CLI), scriptable, cost-free licensing, and dominates cloud/web infrastructure; Windows Server relies heavily on GUI/AD with licensing cost; macOS is Apple-hardware tied.',
            ],
            keyCommands: ['uname -a', 'lsb_release -a'],
          },
          {
            label: 'c',
            prompt:
              'Explain the Linux system boot process from UEFI/BIOS through systemd-boot/GRUB to systemd initialization, and describe how misconfigured bootloader parameters are recovered.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-01',
            answerOutline: [
              'Stage 1 (UEFI/BIOS): Power-On Self Test (POST) initializes hardware and locates the EFI System Partition (ESP).',
              'Stage 2 (Bootloader — systemd-boot / GRUB): Loads the Linux kernel image (vmlinuz) and initramfs into memory with configured kernel parameters.',
              'Stage 3 (Kernel & systemd PID 1): Kernel mounts root filesystem and starts systemd, which brings up target units (network, sshd, multi-user.target).',
              'Recovery: Edit boot entry temporarily at boot menu (or chroot from Live USB), fix /boot/loader/entries/*.conf or /etc/default/grub, run update-grub, and verify with journalctl -b.',
            ],
            keyCommands: ['systemctl status', 'journalctl -b', 'uname -r'],
          },
        ],
      },
      {
        id: 'mp-w1-t2',
        weekId: 'week-1',
        weekNumber: 1,
        weekLabel: 'Week 1',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-05'],
        cieGroup: 'cie-1',
        kannadaCue:
          'Virtualization (Type 1 & Type 2 Hypervisor) ಮಹತ್ವ, ಸಿಸ್ಟಮ್ ಲಾಗ್ (/var/log/syslog, journalctl) ಬಳಸಿ ದೋಷ ಪತ್ತೆ ಮತ್ತು ಮೂಲಭೂತ CLI ಕಮಾಂಡ್‌ಗಳನ್ನು ಉದಾಹರಣೆ ಸಹಿತ ಬರೆಯಿರಿ.',
        demoCommand: 'uname -a',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Explain the purpose and syntax of basic Linux navigation and inspection commands (ls, cd, pwd, mv, mkdir, uname, lsb_release) used right after OS installation.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'pwd prints the current working directory; cd switches directories; ls -la lists all files including hidden entries and permissions.',
              'mkdir -p creates nested folders; mv renames or moves files across directories.',
              'uname -a reports kernel version and CPU architecture; lsb_release -a displays the installed Linux distribution and release number.',
            ],
            keyCommands: ['pwd', 'ls -la', 'mkdir -p', 'uname -a', 'lsb_release -a'],
          },
          {
            label: 'b',
            prompt:
              'Discuss the importance of virtualization in modern IT infrastructure. Explain Type 1 and Type 2 hypervisors, key benefits, and operational challenges.',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Virtualization abstracts physical CPU, RAM, storage, and networking so one physical server hosts multiple isolated virtual machines (VMs).',
              'Type 1 (Bare-metal — KVM, VMware ESXi, Hyper-V) runs directly on hardware for production data centers; Type 2 (Hosted — VirtualBox, VMware Workstation) runs on top of a host OS for labs and testing.',
              'Benefits: Hardware consolidation, lower power/cost, fast snapshots/cloning, fault isolation, and easy disaster recovery.',
              'Challenges: Hypervisor overhead, VM sprawl, host single point of failure, and strict RAM/CPU capacity planning.',
            ],
          },
          {
            label: 'c',
            prompt:
              'How do system logs assist in troubleshooting Linux systems? Explain different system log sources (journalctl, /var/log/syslog, /var/log/auth.log) with practical examples.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'System logs record chronological kernel, service, authentication, and application events essential for root-cause analysis.',
              'journalctl -xe queries the binary systemd journal for recent service failures and boot errors; journalctl -u nginx inspects a single unit.',
              '/var/log/syslog captures general system/daemon messages; /var/log/auth.log records SSH logins and sudo usage; dmesg shows kernel hardware ring-buffer messages.',
              'Example workflow: Check service failure in journalctl -xe -> identify missing config file or port conflict -> fix and restart service.',
            ],
            keyCommands: ['journalctl -xe', 'cat /var/log/syslog', 'dmesg'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w1-p1',
      weekId: 'week-1',
      weekNumber: 1,
      weekLabel: 'Week 1',
      cieGroup: 'cie-1',
      title: 'Company Linux VM Setup & Boot Diagnostics',
      scenario:
        'A company has deployed a new Linux virtual machine for its engineering team, and another staging server failed to boot after a bootloader configuration change. Prepare the VM environment and document the boot recovery verification.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-01', 'CO-05'],
      tasks: [
        { label: 'a', description: 'Verify the installed Linux distribution, kernel release, and hardware architecture using CLI tools.' },
        { label: 'b', description: 'Navigate the directory hierarchy and create an organized workspace (/home/student/server_ops/logs and configs).' },
        { label: 'c', description: 'Inspect systemd-boot / GRUB boot entries and verify default kernel boot parameters.' },
        { label: 'd', description: 'Analyze recent boot and system messages using journalctl -xe and /var/log/syslog to diagnose service startup warnings.' },
        { label: 'e', description: 'Document the step-by-step recovery procedure for a misconfigured bootloader entry and verify clean system readiness.' },
      ],
      verificationCommands: ['uname -a', 'lsb_release -a', 'pwd', 'mkdir -p', 'journalctl -xe'],
      rubric: [
        { criterion: 'OS Verification & Workspace Setup', marks: 10 },
        { criterion: 'CLI Navigation & File Operations', marks: 10 },
        { criterion: 'Bootloader Parameter Inspection & Config', marks: 10 },
        { criterion: 'System Log Analysis (journalctl / syslog)', marks: 10 },
        { criterion: 'Troubleshooting & Verification Report', marks: 10 },
      ],
      kannadaCue:
        'ಹೊಸ Linux VM ನ OS/Kernel ವಿವರ ಪರಿಶೀಲಿಸಿ, ಫೋಲ್ಡರ್ ರಚಿಸಿ, ಬೂಟ್‌ಲೋಡರ್ ಸೆಟ್ಟಿಂಗ್ ಹಾಗೂ journalctl ಲಾಗ್‌ಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ.',
      demoCommand: 'lsb_release -a',
    },
  },

  // =========================================================================
  // WEEK 2: Kernel and Shell & Introduction to Shell Scripting
  // (Incorporates Section 7 official sample Q1c & Q2a on kernel modules)
  // =========================================================================
  {
    weekId: 'week-2',
    weekNumber: 2,
    weekLabel: 'Week 2',
    topicTitle: 'Kernel, Shell & Introduction to Shell Scripting',
    cieGroup: 'cie-1',
    cieLabel: 'CIE-1 · Theory',
    cos: ['CO-01', 'CO-02', 'CO-05'],
    theoryQuestions: [
      {
        id: 'mp-w2-t1',
        weekId: 'week-2',
        weekNumber: 2,
        weekLabel: 'Week 2',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-02', 'CO-05'],
        cieGroup: 'cie-1',
        kannadaCue:
          'Kernel space vs User space, Monolithic/Microkernel/Hybrid ವ್ಯತ್ಯಾಸ, ಮತ್ತು lsmod/modprobe ಮೂಲಕ ಕರ್ನಲ್ ಮಾಡ್ಯೂಲ್ ನಿರ್ವಹಣೆಯನ್ನು ವಿವರಿಸಿ.',
        demoCommand: 'lsmod',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'A Linux server is missing an essential kernel module required for a hardware device. Outline the steps to check, load, and verify the module.',
            marks: 5,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'Check currently loaded modules using lsmod | grep <module_name> and check module metadata with modinfo <module_name>.',
              'Load the module along with its dependencies using sudo modprobe <module_name>.',
              'Verify successful loading via lsmod | grep <module_name> and inspect kernel messages with dmesg | tail.',
              'To persist across reboots, add the module name to /etc/modules-load.d/<name>.conf.',
            ],
            keyCommands: ['lsmod', 'sudo modprobe vfat', 'modinfo', 'dmesg'],
          },
          {
            label: 'b',
            prompt:
              'Explain the significance of kernel modules in Linux and how they impact system performance, hardware flexibility, and security.',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Loadable Kernel Modules (LKMs) allow drivers and filesystems to be loaded/unloaded dynamically at runtime without recompiling the kernel or rebooting.',
              'Performance impact: Keeps the base kernel memory footprint small by loading only needed drivers on demand.',
              'Security impact: Reduces attack surface when unused/legacy modules are unloaded (rmmod) or blacklisted in /etc/modprobe.d/; signed modules prevent unauthorized kernel rootkits.',
              'Operational commands: lsmod (list), modprobe (load with dependencies), rmmod / modprobe -r (remove).',
            ],
            keyCommands: ['lsmod', 'sudo modprobe', 'sudo rmmod'],
          },
          {
            label: 'c',
            prompt:
              'Write a Bash shell script that checks disk usage on the root filesystem ("/") and prints a critical alert if usage exceeds 80%. Explain the shebang line, variables, command substitution, and conditional syntax used.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-02',
            answerOutline: [
              'Start with #!/bin/bash (shebang) so Linux invokes the Bash interpreter; grant execution via chmod +x disk_alert.sh.',
              'Extract usage percentage using command substitution: USAGE=$(df / | awk \'NR==2 {print $5}\' | tr -d \'%\').',
              'Evaluate condition with numeric comparison: if [ "$USAGE" -gt 80 ]; then echo "ALERT: Disk usage at ${USAGE}%"; else echo "OK: Disk usage at ${USAGE}%"; fi.',
              'Explain variable quoting ("$USAGE"), exit codes, and how the script can be scheduled for automated server monitoring.',
            ],
            keyCommands: ['chmod +x disk_alert.sh', './disk_alert.sh', 'df -h'],
          },
        ],
      },
      {
        id: 'mp-w2-t2',
        weekId: 'week-2',
        weekNumber: 2,
        weekLabel: 'Week 2',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-02', 'CO-05'],
        cieGroup: 'cie-1',
        kannadaCue:
          'Kernel ವಿಧಗಳು (Monolithic, Microkernel, Hybrid), Shell ಪಾತ್ರ (Bash vs Zsh) ಮತ್ತು ಲೂಪ್ ಹಾಗೂ uptime ಅಲರ್ಟ್ ಸ್ಕ್ರಿಪ್ಟ್ ಬರೆಯಿರಿ.',
        demoCommand: 'echo $SHELL',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Differentiate between Kernel Space and User Space in Linux. Why must user applications communicate with hardware through system calls?',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Kernel Space executes in privileged CPU mode (Ring 0) with direct access to RAM, CPU registers, and hardware devices.',
              'User Space runs applications and shells in restricted mode (Ring 3) with isolated virtual memory.',
              'System calls (open, read, fork, exec) provide a controlled, secure boundary so a crashing or malicious app cannot corrupt the OS or other users’ data.',
            ],
          },
          {
            label: 'b',
            prompt:
              'Compare Monolithic, Microkernel, and Hybrid kernel architectures with examples, and explain the role of shells (Bash, Zsh, PowerShell) in Linux administration.',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Monolithic (Linux): All core services (scheduler, VFS, drivers, networking) run in kernel space for maximum speed; modular via LKMs.',
              'Microkernel (MINIX, QNX): Only minimal IPC and scheduling run in kernel space; drivers run in user space for higher fault isolation but extra IPC overhead.',
              'Hybrid (Windows NT, macOS XNU): Combines microkernel modularity with monolithic in-kernel performance.',
              'Role of Shell: Command interpreter translating user commands/scripts into system calls; Bash is the POSIX/Linux automation standard, Zsh offers interactive completion/themes, PowerShell uses object pipelines.',
            ],
            keyCommands: ['echo $SHELL', 'chsh -s /bin/zsh', 'uname -r'],
          },
          {
            label: 'c',
            prompt:
              'Design a Bash startup monitoring script that logs system uptime, iterates through a list of critical directories to back them up with timestamps, and triggers a warning if uptime exceeds 24 hours.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-02',
            answerOutline: [
              'Read uptime in seconds from /proc/uptime: UP_SEC=$(awk \'{print int($1)}\' /proc/uptime) and convert to hours: UP_HRS=$((UP_SEC / 3600)).',
              'Append timestamped uptime entry to /var/log/uptime_audit.log and trigger alert if [ "$UP_HRS" -gt 24 ].',
              'Use a for loop over directories (e.g., for DIR in /etc /var/www; do tar -czf "/backup/$(basename $DIR)_$(date +%F).tar.gz" "$DIR"; done).',
              'Verify syntax with bash -n script.sh and executable permission via chmod 755.',
            ],
            keyCommands: ['cat /proc/uptime', 'bash -n script.sh', 'chmod +x'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w2-p1',
      weekId: 'week-2',
      weekNumber: 2,
      weekLabel: 'Week 2',
      cieGroup: 'cie-1',
      title: 'Kernel Module Control & Automated Alert Shell Scripting',
      scenario:
        'A production Linux server requires kernel driver verification and an automated shell script suite that monitors uptime and disk usage so administrators receive early warnings before outages occur.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-01', 'CO-02', 'CO-05'],
      tasks: [
        { label: 'a', description: 'Identify the active kernel version, current shell ($SHELL), and list all currently loaded kernel modules.' },
        { label: 'b', description: 'Load a required kernel module (e.g., vfat or dummy) using modprobe and confirm it appears in lsmod.' },
        { label: 'c', description: 'Create an executable Bash script with #!/bin/bash that reads user input, loops through server checks, and logs output.' },
        { label: 'd', description: 'Write a conditional alert script checking disk utilization (> 80%) and system uptime status.' },
        { label: 'e', description: 'Verify script permissions (chmod +x), test execution, and validate clean module unloading without breaking active services.' },
      ],
      verificationCommands: ['uname -r', 'lsmod', 'sudo modprobe vfat', 'chmod +x alert.sh', './alert.sh'],
      rubric: [
        { criterion: 'Kernel & Shell Inspection', marks: 10 },
        { criterion: 'Dynamic Module Management (modprobe / rmmod)', marks: 10 },
        { criterion: 'Shell Script Structure, Variables & Loops', marks: 10 },
        { criterion: 'Conditional Threshold & Uptime Alert Logic', marks: 10 },
        { criterion: 'Troubleshooting & Execution Verification', marks: 10 },
      ],
      kannadaCue:
        'lsmod/modprobe ಬಳಸಿ ಕರ್ನಲ್ ಮಾಡ್ಯೂಲ್ ಪರೀಕ್ಷಿಸಿ ಮತ್ತು uptime ಹಾಗೂ ಡಿಸ್ಕ್ ಬಳಕೆ 80% ಮೀರಿದರೆ ಎಚ್ಚರಿಕೆ ನೀಡುವ Bash ಸ್ಕ್ರಿಪ್ಟ್ ರಚಿಸಿ.',
      demoCommand: 'sudo modprobe vfat',
    },
  },

  // =========================================================================
  // WEEK 3: Linux File System and Hierarchy
  // (Directly incorporates Section 7 official sample questions Q3 & Q4)
  // =========================================================================
  {
    weekId: 'week-3',
    weekNumber: 3,
    weekLabel: 'Week 3',
    topicTitle: 'Linux File System Hierarchy, Permissions & ACLs',
    cieGroup: 'cie-1',
    cieLabel: 'CIE-1 · Theory',
    cos: ['CO-01', 'CO-03'],
    theoryQuestions: [
      {
        id: 'mp-w3-t1',
        weekId: 'week-3',
        weekNumber: 3,
        weekLabel: 'Week 3',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-03'],
        cieGroup: 'cie-1',
        kannadaCue:
          '/etc, /var, /home, /bin ಫೋಲ್ಡರ್‌ಗಳ ಉದ್ದೇಶ, ಸಾಂಕೇತಿಕ ಹಾಗೂ ಸಂಖ್ಯಾತ್ಮಕ chmod (750/755) ಉದಾಹರಣೆಗಳು ಮತ್ತು /var/log ಸುರಕ್ಷತೆ ಬರೆಯಿರಿ.',
        demoCommand: 'chmod 750 project_dir',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Describe the Linux directory structure and explain the purpose of key directories such as /etc, /var, /home, and /bin.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Linux uses a single unified inverted tree starting at root (/) following the Filesystem Hierarchy Standard (FHS).',
              '/etc: System-wide configuration files (passwd, fstab, sshd_config, nginx.conf).',
              '/var: Variable runtime data that grows over time — logs (/var/log), spool queues, caches, and web roots.',
              '/home: Personal directories and user settings for standard users; /bin: Essential user command binaries (ls, cp, bash) needed in single-user mode.',
            ],
            keyCommands: ['ls /', 'tree -L 1 /'],
          },
          {
            label: 'b',
            prompt:
              'Explain how to change file ownership and permissions in Linux. Provide examples using both symbolic and numeric (octal) notation.',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-03',
            answerOutline: [
              'Ownership: chown user:group file changes owner and group; chgrp group file updates group only (-R for recursive).',
              'Permission classes: User (u), Group (g), Others (o) with bits Read (r=4), Write (w=2), Execute (x=1).',
              'Symbolic examples: chmod u+x script.sh (add execute for owner), chmod g+rw,o-rwx report.txt (group read/write, remove others).',
              'Numeric (octal) examples: chmod 755 deploy.sh (rwxr-xr-x), chmod 750 /project (rwxr-x---), chmod 640 /etc/app.conf (rw-r-----).',
            ],
            keyCommands: ['sudo chown alice:devteam report.txt', 'chmod 750 /project', 'chmod g+w report.txt'],
          },
          {
            label: 'c',
            prompt:
              'A system administrator needs to prevent accidental deletion of critical log files in /var/log/. How can Linux file permissions, ownership, and attributes be used to achieve this?',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Restrict ownership to root:adm or root:syslog (chown -R root:adm /var/log/) and deny write access to others (chmod 750 /var/log/ and 640 on log files).',
              'Apply the Sticky Bit (chmod +t /var/log/shared) where multiple daemons write so only file owners or root can delete files.',
              'Use append-only filesystem attribute (sudo chattr +a /var/log/audit.log) so logs can be written to continuously but cannot be truncated or deleted even accidentally.',
              'Combine with automated logrotate and off-server backup/rsync policies for audit resilience.',
            ],
            keyCommands: ['sudo chown root:adm /var/log/syslog', 'sudo chmod 640 /var/log/syslog', 'sudo chattr +a'],
          },
        ],
      },
      {
        id: 'mp-w3-t2',
        weekId: 'week-3',
        weekNumber: 3,
        weekLabel: 'Week 3',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-03'],
        cieGroup: 'cie-1',
        kannadaCue:
          'ext4, XFS, Btrfs ಹೋಲಿಕೆ, ಬರೆಯುವ ಅನುಮತಿ ಇದ್ದರೂ ಫೈಲ್ ಎಡಿಟ್ ಆಗದ ಸಮಸ್ಯೆಯ ತಪಾಸಣೆ, ಹಾಗೂ chown/chmod/setfacl ಮೂಲಕ ತಂಡದ ಫೋಲ್ಡರ್ ರಕ್ಷಣೆ.',
        demoCommand: 'setfacl -m u:alice:rwx /project',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Compare ext4, XFS, and Btrfs file systems in terms of features, scalability, journaling/snapshots, and best-fit use cases.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'ext4: Mature, reliable journaling filesystem; default on Ubuntu/Debian; great general-purpose stability for desktops and standard servers.',
              'XFS: High-performance 64-bit journaling filesystem excelling at parallel I/O and very large files/databases; default on RHEL/Rocky Linux (note: cannot be shrunk online).',
              'Btrfs: Copy-on-Write (CoW) filesystem supporting native snapshots, built-in RAID, transparent compression, and data checksums for self-healing storage.',
            ],
            keyCommands: ['mkfs.ext4', 'mount', 'df -T'],
          },
          {
            label: 'b',
            prompt:
              'A user is unable to modify a file even though they appear to have write permission. How would you diagnose and resolve this issue?',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Inspect full permissions and ownership with ls -la and verify group membership with id <username> (remember execute x is required on parent directories to traverse).',
              'Check extended ACLs with getfacl <file> — a restrictive ACL mask (e.g., mask::r--) can override group or user write permissions.',
              'Check immutable attribute with lsattr <file> (if "i" flag is set, remove with sudo chattr -i <file>).',
              'Verify mount options via mount | grep <mountpoint> (filesystem may be mounted read-only "ro" after disk error) and check SELinux/AppArmor denials.',
            ],
            keyCommands: ['ls -la', 'getfacl', 'lsattr', 'mount'],
          },
          {
            label: 'c',
            prompt:
              'A company wants to create a shared project folder accessible only to a specific team while blocking all others, plus grant custom access to one lead engineer. Explain how to configure this using chown, chmod, and setfacl.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Create directory and team group: sudo mkdir -p /project_dir && sudo groupadd project_team.',
              'Assign group ownership and restrict others completely: sudo chown root:project_team /project_dir && sudo chmod 750 /project_dir (or 2770 with SGID so new files inherit group).',
              'Grant fine-grained per-user access without weakening group/other permissions: sudo setfacl -m u:user1:rwx /project_dir.',
              'Set default ACL for future files (sudo setfacl -d -m g:project_team:rwx /project_dir) and verify with getfacl /project_dir and ls -ld /project_dir.',
            ],
            keyCommands: ['sudo chown :devteam /project', 'sudo chmod 750 /project', 'sudo setfacl -m u:user1:rwx /project', 'getfacl /project'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w3-p1',
      weekId: 'week-3',
      weekNumber: 3,
      weekLabel: 'Week 3',
      cieGroup: 'cie-1',
      title: 'Secure Shared Project Directory & Filesystem Mount Setup',
      scenario:
        'A software team needs a dedicated mounted storage directory for collaborative code where only authorized team members have access, an external auditor receives read-only ACL access, and critical log files are protected from deletion.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-01', 'CO-03'],
      tasks: [
        { label: 'a', description: 'Explore the Linux root hierarchy (/etc, /var, /home, /mnt) and create /mnt/project_share.' },
        { label: 'b', description: 'Format and mount a dedicated ext4 partition onto /mnt/project_share and verify with mount / df -T.' },
        { label: 'c', description: 'Configure ownership with chown and lock permissions to 750 so non-team users have zero access.' },
        { label: 'd', description: 'Apply fine-grained ACL rules using setfacl -m u:user1:rwx and verify effective permissions with getfacl.' },
        { label: 'e', description: 'Verify permission isolation and document how to protect /var/log files from accidental deletion.' },
      ],
      verificationCommands: ['tree -L 2', 'sudo mkfs.ext4 /dev/sdb1', 'sudo mount /dev/sdb1 /mnt/data', 'sudo chmod 750 /project', 'getfacl /project'],
      rubric: [
        { criterion: 'Directory Structure Exploration & Setup', marks: 10 },
        { criterion: 'Filesystem Formatting & Mounting', marks: 10 },
        { criterion: 'Ownership & Octal Permission Hardening', marks: 10 },
        { criterion: 'ACL Configuration & Verification (setfacl/getfacl)', marks: 10 },
        { criterion: 'Troubleshooting & Access Audit Verification', marks: 10 },
      ],
      kannadaCue:
        'ext4 ಮೌಂಟ್ ಮಾಡಿ, chmod 750 ಮತ್ತು chown ಮೂಲಕ ಫೋಲ್ಡರ್ ಸುರಕ್ಷಿತಗೊಳಿಸಿ ಹಾಗೂ setfacl/getfacl ಪರಿಶೀಲಿಸಿ.',
      demoCommand: 'getfacl /project',
    },
  },

  // =========================================================================
  // WEEK 4: User and Group Management
  // =========================================================================
  {
    weekId: 'week-4',
    weekNumber: 4,
    weekLabel: 'Week 4',
    topicTitle: 'User, Group, Sudo & PAM Access Management',
    cieGroup: 'cie-1',
    cieLabel: 'CIE-1 · Theory',
    cos: ['CO-01', 'CO-03'],
    theoryQuestions: [
      {
        id: 'mp-w4-t1',
        weekId: 'week-4',
        weekNumber: 4,
        weekLabel: 'Week 4',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-03'],
        cieGroup: 'cie-1',
        kannadaCue:
          '/etc/passwd vs /etc/shadow ರಚನೆ, useradd/usermod -aG/chage ಬಳಸಿ ಹೊಸ ಉದ್ಯೋಗಿ ಖಾತೆ ರಚನೆ, ಮತ್ತು PAM ದೃಢೀಕರಣ ನಿಯಮಗಳನ್ನು ಬರೆಯಿರಿ.',
        demoCommand: 'sudo usermod -aG devteam alice',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Explain the structure and security difference between /etc/passwd, /etc/shadow, and /etc/group in Linux.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              '/etc/passwd is world-readable (644) and stores 7 colon-separated fields: username, placeholder "x", UID, primary GID, GECOS comment, home directory, and login shell.',
              '/etc/shadow is restricted to root/shadow (640/000) and stores salted password hashes plus password aging metadata (min/max days, warning, expiry).',
              '/etc/group maps group names and GIDs to supplementary member lists.',
            ],
            keyCommands: ['cat /etc/passwd', 'cat /etc/group', 'id'],
          },
          {
            label: 'b',
            prompt:
              'Describe the complete workflow to onboard a new developer account: creating a user with home directory, assigning secondary groups safely, enforcing 90-day password expiry, and granting/revoking sudo privileges.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Create user and password: sudo useradd -m -s /bin/bash alice && sudo passwd alice.',
              'Create group and append user safely with -aG (avoiding overwriting existing groups): sudo groupadd webdevs && sudo usermod -aG webdevs alice.',
              'Enforce password aging policy: sudo chage -M 90 -W 7 alice (expires every 90 days, warns 7 days prior).',
              'Grant least-privilege sudo via visudo or sudo usermod -aG sudo alice; revoke immediately on offboarding with sudo gpasswd -d alice sudo and sudo usermod -L alice.',
            ],
            keyCommands: ['sudo useradd -m alice', 'sudo usermod -aG webdevs alice', 'sudo chage -M 90 alice', 'sudo visudo'],
          },
          {
            label: 'c',
            prompt:
              'What are Pluggable Authentication Modules (PAM) in Linux? Explain the four PAM module types and how PAM strengthens password complexity and brute-force lockout policies.',
            marks: 10,
            cognitiveLevel: 'L2/L3',
            co: 'CO-03',
            answerOutline: [
              'PAM decouples Linux applications (ssh, login, sudo, passwd) from underlying authentication mechanisms via modular configs in /etc/pam.d/.',
              'Four module management groups: auth (verify identity), account (check account/expiry validity), password (update/enforce complexity), and session (setup/teardown environment & limits).',
              'Control flags: required, requisite, sufficient, optional control how authentication chains succeed or fail.',
              'Security hardening: pam_pwquality enforces minimum length/character classes; pam_faillock locks accounts after repeated failed login attempts.',
            ],
          },
        ],
      },
      {
        id: 'mp-w4-t2',
        weekId: 'week-4',
        weekNumber: 4,
        weekLabel: 'Week 4',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-03'],
        cieGroup: 'cie-1',
        kannadaCue:
          'sudo vs root ಖಾತೆ ಸುರಕ್ಷತೆ, web developers ಗುಂಪಿಗೆ ಸೀಮಿತ ಅನುಮತಿ ನೀಡುವ ವಿಧಾನ, ಮತ್ತು auditd ಮೂಲಕ ಅನಧಿಕೃತ ಪ್ರವೇಶ ಪತ್ತೆ ವಿವರಿಸಿ.',
        demoCommand: 'sudo chage -l student',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Why is granting scoped sudo privileges preferred over sharing the root password among multiple administrators? Explain the role of visudo.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-03',
            answerOutline: [
              'Accountability: Every sudo command is logged to /var/log/auth.log with the individual user’s identity and timestamp.',
              'Least privilege: /etc/sudoers can restrict a user to specific commands (e.g., restarting nginx only) rather than full root shell.',
              'visudo locks /etc/sudoers and validates syntax before saving, preventing typos that could lock all admins out of sudo.',
            ],
            keyCommands: ['sudo visudo', 'sudo -l'],
          },
          {
            label: 'b',
            prompt:
              'A company wants a group named "webdevs" to manage files inside /var/www/html without modifying system configs in /etc or accessing other users’ files. Design and explain the exact commands.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Create group and users: sudo groupadd webdevs; add developers with sudo usermod -aG webdevs dev1.',
              'Transfer /var/www/html group ownership: sudo chown -R root:webdevs /var/www/html.',
              'Apply SGID + group write permissions: sudo chmod -R 2775 /var/www/html so newly created files automatically belong to webdevs.',
              'Do NOT add webdevs to the sudo/wheel group; optionally allow only nginx reload via sudoers entry: %webdevs ALL=(root) NOPASSWD: /usr/bin/systemctl reload nginx.',
            ],
            keyCommands: ['sudo groupadd webdevs', 'sudo chown -R root:webdevs /var/www/html', 'sudo chmod -R 2775 /var/www/html'],
          },
          {
            label: 'c',
            prompt:
              'Explain how to track unauthorized access attempts and sensitive file modifications using auditd, ausearch, and authentication logs.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'auditd is the Linux Audit daemon that records kernel-level security events to /var/log/audit/audit.log.',
              'Watch sensitive identity files with auditctl: sudo auditctl -w /etc/passwd -p wa -k identity_watch (monitors write and attribute changes).',
              'Query recorded events with sudo ausearch -k identity_watch and generate summary reports with aureport -au.',
              'Correlate with /var/log/auth.log and lastb to spot brute-force logins or privilege escalation attempts.',
            ],
            keyCommands: ['sudo auditctl -w /etc/passwd -p wa -k passwd_changes', 'sudo ausearch -k passwd_changes'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w4-p1',
      weekId: 'week-4',
      weekNumber: 4,
      weekLabel: 'Week 4',
      cieGroup: 'cie-1',
      title: 'Employee Onboarding, Sudo Scoping & Access Auditing',
      scenario:
        'Your organization hired two web developers who require isolated access to the web root directory, enforced password expiration, scoped administrative permissions, and active auditing of account changes.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-01', 'CO-03'],
      tasks: [
        { label: 'a', description: 'Create group webdevs and onboard users alice and bob with bash login shells and home directories.' },
        { label: 'b', description: 'Add both users to webdevs using usermod -aG and verify group membership with id.' },
        { label: 'c', description: 'Enforce 90-day password aging with chage and verify policy output.' },
        { label: 'd', description: 'Configure /var/www/app access for webdevs using chown/chmod and apply per-user ACL with setfacl.' },
        { label: 'e', description: 'Configure an audit rule (auditd) on /etc/passwd and verify unauthorized access tracking logs.' },
      ],
      verificationCommands: ['sudo groupadd webdevs', 'sudo useradd -m alice', 'sudo usermod -aG webdevs alice', 'sudo chage -M 90 alice', 'id alice'],
      rubric: [
        { criterion: 'User & Group Account Provisioning', marks: 10 },
        { criterion: 'Password Aging & Policy Enforcement', marks: 10 },
        { criterion: 'Sudo & Directory Access Control Scoping', marks: 10 },
        { criterion: 'ACL & Auditd Monitoring Setup', marks: 10 },
        { criterion: 'Troubleshooting & Security Verification', marks: 10 },
      ],
      kannadaCue:
        'webdevs ಗುಂಪು ಹಾಗೂ ಹೊಸ ಬಳಕೆದಾರರನ್ನು ರಚಿಸಿ, chage ಪಾಸ್‌ವರ್ಡ್ ಅವಧಿ, sudo ಮಿತಿ ಮತ್ತು auditd ನಿಗಾ ಅಳವಡಿಸಿ.',
      demoCommand: 'sudo useradd -m alice',
    },
  },

  // =========================================================================
  // WEEK 5: Process Management
  // =========================================================================
  {
    weekId: 'week-5',
    weekNumber: 5,
    weekLabel: 'Week 5',
    topicTitle: 'Process Lifecycle, PCB, Priorities & Signal Control',
    cieGroup: 'cie-2',
    cieLabel: 'CIE-2 · Practice',
    cos: ['CO-01', 'CO-05'],
    theoryQuestions: [
      {
        id: 'mp-w5-t1',
        weekId: 'week-5',
        weekNumber: 5,
        weekLabel: 'Week 5',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-05'],
        cieGroup: 'cie-2',
        kannadaCue:
          'Process vs Program, Process States (Running/Sleeping/Zombie), PCB ಅಂಗರಚನೆ, ಮತ್ತು ಸರ್ವರ್ ನಿಲ್ಲಿಸದೆ ಹೆಚ್ಚಿನ CPU ಬಳಸುವ ಪ್ರೊಸೆಸ್ ಸರಿಪಡಿಸುವ ವಿಧಾನ ಬರೆಯಿರಿ.',
        demoCommand: 'ps aux --sort=-%cpu',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Differentiate between a Program and a Process, and between a Process and a Thread in Linux.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Program is a passive executable binary stored on disk (e.g., /usr/bin/nginx); Process is an active running instance in RAM with a unique PID, open files, and execution state.',
              'Process owns an isolated virtual address space (heavier context switch); Threads within a process share code, heap, and file descriptors while maintaining separate stacks and registers (lightweight concurrency).',
            ],
          },
          {
            label: 'b',
            prompt:
              'Explain the Linux process lifecycle and state transitions (Running, Interruptible/Uninterruptible Sleep, Stopped, Zombie) along with the contents of a Process Control Block (PCB).',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Process States: R (Running/Runnable), S (Interruptible Sleep waiting for I/O or event), D (Uninterruptible Disk Sleep), T (Stopped via SIGSTOP/Ctrl+Z), Z (Zombie — exited but parent has not yet reaped exit status).',
              'Lifecycle transitions: Created via fork()/exec() -> Ready/Running -> Blocked (I/O wait) -> Ready -> Terminated (exit) -> Reaped by parent (wait).',
              'PCB (task_struct in Linux kernel) stores: PID & PPID, process state, CPU registers & program counter, scheduling priority (nice value), memory page table pointers, UID/GID, and open file descriptor table.',
            ],
            keyCommands: ['ps aux', 'top', 'pstree'],
          },
          {
            label: 'c',
            prompt:
              'A critical analytics job is consuming 95% CPU on a live production server, slowing down SSH and web traffic, and you cannot shut down the server. Diagnose the issue and optimize CPU allocation safely.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'Identify the offending PID, user, and CPU/RAM usage using top, htop, or ps aux --sort=-%cpu.',
              'Lower its scheduling priority without killing the critical job using renice: sudo renice +15 -p <PID> (higher nice value = lower CPU priority; range -20 to +19).',
              'If launching future batch runs, start them with nice -n 15 ./analytics.sh and nohup ... & so they yield CPU to interactive/web services.',
              'If a non-critical runaway process freezes the host, terminate gracefully first with kill -15 <PID> (SIGTERM), escalating to kill -9 <PID> (SIGKILL) only if unresponsive.',
            ],
            keyCommands: ['ps aux --sort=-%cpu', 'sudo renice +15 -p 1450', 'kill -15', 'nohup'],
          },
        ],
      },
      {
        id: 'mp-w5-t2',
        weekId: 'week-5',
        weekNumber: 5,
        weekLabel: 'Week 5',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-05'],
        cieGroup: 'cie-2',
        kannadaCue:
          'fork() ಮತ್ತು exec() ಮೂಲಕ ಪೇರೆಂಟ್-ಚೈಲ್ಡ್ ಪ್ರೊಸೆಸ್ ರಚನೆ, SIGTERM vs SIGKILL ವ್ಯತ್ಯಾಸ, ಮತ್ತು memory-hogging ಪ್ರೊಸೆಸ್ ತಪಾಸಣೆ ಬರೆಯಿರಿ.',
        demoCommand: 'ps aux --sort=-%mem',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Distinguish between System (Daemon) processes and User processes in Linux. Give two examples of each.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'System (Daemon) processes start at boot under systemd (PID 1), run detached from any terminal (TTY = ?), and provide core background services (e.g., sshd, cron, systemd-journald, nginx).',
              'User processes are launched interactively by logged-in users from a shell or GUI, run under the user’s UID, and attach to a terminal (e.g., bash, vim, python3 script.py).',
            ],
            keyCommands: ['ps -ef', 'systemctl list-units --type=service'],
          },
          {
            label: 'b',
            prompt:
              'Explain how Linux creates and terminates processes using fork(), exec(), and exit(). What causes Orphan and Zombie processes, and how does Linux handle them?',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'fork() duplicates the calling parent process to create a child process with a new PID using Copy-on-Write (CoW) memory.',
              'exec() replaces the child process’s memory image with a new executable program while retaining the same PID.',
              'Termination: exit() releases memory and open files, leaving a tiny PCB entry with the exit status until the parent calls wait().',
              'Orphan process (parent exits first): automatically reparented to PID 1 (systemd), which reaps it cleanly. Zombie process (child exits, parent ignores wait()): cannot be killed with SIGKILL directly; resolve by signaling or restarting the parent process.',
            ],
          },
          {
            label: 'c',
            prompt:
              'Explain how to inspect top memory-consuming processes, move a long-running task to the background so it survives terminal disconnect, and explain the difference between SIGTERM (15), SIGKILL (9), and SIGHUP (1).',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'Find top memory consumers: ps aux --sort=-%mem | head -n 10 or press Shift+M inside top.',
              'Background & disconnect resilience: launch with nohup ./backup.sh > backup.log 2>&1 & (ignores SIGHUP on logout); inspect with jobs, resume with fg / bg.',
              'Signals: SIGHUP (1) notifies hangup or tells daemons to reload configs; SIGTERM (15, default kill) asks the process to flush buffers and exit cleanly; SIGKILL (9) forces immediate kernel termination without cleanup (risk of corrupted files).',
            ],
            keyCommands: ['ps aux --sort=-%mem', 'nohup ./job.sh &', 'kill -15 <PID>', 'pkill -f'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w5-p1',
      weekId: 'week-5',
      weekNumber: 5,
      weekLabel: 'Week 5',
      cieGroup: 'cie-2',
      title: 'Live High-CPU & Memory Process Triage Without Downtime',
      scenario:
        'Users report severe lag on a shared Linux application server. You must locate the high-CPU and high-memory processes, adjust scheduling priority for a critical task without rebooting, run a background report job safely, and terminate a rogue stuck worker.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-01', 'CO-05'],
      tasks: [
        { label: 'a', description: 'List running processes sorted by CPU and by memory usage using ps aux --sort=-%cpu and ps aux --sort=-%mem.' },
        { label: 'b', description: 'Monitor real-time load and process states using top / htop and identify PIDs and nice values.' },
        { label: 'c', description: 'Launch a long-running background task using nohup and & and verify it persists in the process table.' },
        { label: 'd', description: 'Reprioritize a critical high-CPU process using renice +10 -p <PID> without stopping the service.' },
        { label: 'e', description: 'Gracefully terminate a runaway non-critical process with kill / pkill and verify CPU recovery.' },
      ],
      verificationCommands: ['ps aux --sort=-%mem', 'top', 'nohup sleep 300 &', 'sudo renice +10 -p 1450', 'kill -15 1450'],
      rubric: [
        { criterion: 'Process Inspection & Bottleneck Identification', marks: 10 },
        { criterion: 'Background & Disconnect-Safe Job Execution', marks: 10 },
        { criterion: 'Priority Tuning with nice / renice', marks: 10 },
        { criterion: 'Safe Signal Termination (SIGTERM vs SIGKILL)', marks: 10 },
        { criterion: 'Troubleshooting & Performance Verification', marks: 10 },
      ],
      kannadaCue:
        'ps aux ಮತ್ತು top ಮೂಲಕ ಹೆಚ್ಚು CPU/RAM ಬಳಸುವ PID ಗುರುತಿಸಿ, renice ಮಾಡಿ ಮತ್ತು ಅನಗತ್ಯ ಪ್ರೊಸೆಸ್ ಅನ್ನು kill ಮೂಲಕ ಸುರಕ್ಷಿತವಾಗಿ ನಿಲ್ಲಿಸಿ.',
      demoCommand: 'top',
    },
  },

  // =========================================================================
  // WEEK 6: Job Scheduling and Interprocess Communication
  // =========================================================================
  {
    weekId: 'week-6',
    weekNumber: 6,
    weekLabel: 'Week 6',
    topicTitle: 'Job Scheduling (cron / at) & Interprocess Communication',
    cieGroup: 'cie-2',
    cieLabel: 'CIE-2 · Practice',
    cos: ['CO-02', 'CO-05'],
    theoryQuestions: [
      {
        id: 'mp-w6-t1',
        weekId: 'week-6',
        weekNumber: 6,
        weekLabel: 'Week 6',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-02', 'CO-05'],
        cieGroup: 'cie-2',
        kannadaCue:
          'at (ಒಂದು ಬಾರಿ) vs cron (ಪುನರಾವರ್ತಿತ) ಶೆಡ್ಯೂಲಿಂಗ್, 5-ಕ್ಷೇತ್ರದ crontab ಸಿಂಟ್ಯಾಕ್ಸ್, ಮತ್ತು ವಿಫಲವಾದ cron ಬ್ಯಾಕಪ್ ಲಾಗ್ ತಪಾಸಣೆ ವಿವರಿಸಿ.',
        demoCommand: 'crontab -l',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Compare one-time job scheduling (at, batch) with recurring job scheduling (cron) in Linux. When would you choose each?',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-02',
            answerOutline: [
              'at schedules a single non-repeating command at a specified future date/time (e.g., at 02:00 tomorrow for a one-off maintenance reboot); batch runs a one-time job only when system load average drops below 1.5.',
              'cron executes recurring tasks on a fixed minute/hour/day schedule (e.g., nightly backups, weekly log cleanup) via the crond daemon.',
              'Inspect pending jobs with atq / crontab -l and remove with atrm / crontab -r.',
            ],
            keyCommands: ['at now + 5 minutes', 'atq', 'crontab -l'],
          },
          {
            label: 'b',
            prompt:
              'Explain the 5-field crontab time syntax with examples. Write crontab entries for: (i) cleaning /tmp every Sunday at 3:30 AM, (ii) running a health check every 15 minutes, and (iii) emailing a daily report at midnight.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-02',
            answerOutline: [
              'Crontab syntax: [Minute 0-59] [Hour 0-23] [Day-of-Month 1-31] [Month 1-12] [Day-of-Week 0-7] [Command].',
              '(i) Sunday 3:30 AM cleanup: 30 3 * * 0 /usr/bin/find /tmp -type f -mtime +7 -delete',
              '(ii) Every 15 minutes: */15 * * * * /usr/local/bin/health_check.sh >> /var/log/health.log 2>&1',
              '(iii) Daily midnight report: 0 0 * * * /usr/local/bin/daily_report.sh | mail -s "Daily Server Report" manager@company.com',
            ],
            keyCommands: ['crontab -e', 'crontab -l'],
          },
          {
            label: 'c',
            prompt:
              'A scheduled backup script works when run manually in your shell, but fails intermittently when executed by cron. Diagnose the most common causes and explain how to troubleshoot using cron logs.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'Check cron execution logs: grep CRON /var/log/syslog or journalctl -u cron to confirm the job triggered and note any error messages.',
              'Minimal PATH environment: Cron runs with a minimal PATH (/usr/bin:/bin), so commands must use absolute paths (e.g., /usr/bin/rsync) or declare PATH at the top of crontab.',
              'Missing permissions or relative paths: Ensure script has chmod +x, valid #!/bin/bash shebang, and absolute file paths instead of assuming $HOME.',
              'Capture stdout and stderr in crontab (>> /var/log/backup_cron.log 2>&1) and check unescaped "%" characters (cron interprets % as newline unless escaped as \\%).',
            ],
            keyCommands: ['grep CRON /var/log/syslog', 'journalctl -u cron', 'crontab -l'],
          },
        ],
      },
      {
        id: 'mp-w6-t2',
        weekId: 'week-6',
        weekNumber: 6,
        weekLabel: 'Week 6',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-02', 'CO-05'],
        cieGroup: 'cie-2',
        kannadaCue:
          'IPC (Pipes, Named Pipes mkfifo, Message Queues, Shared Memory, Semaphores) ವಿಧಗಳು ಮತ್ತು jobs/fg/bg ಹಿನ್ನೆಲೆ ಕೆಲಸಗಳ ನಿಯಂತ್ರಣ ವಿವರಿಸಿ.',
        demoCommand: 'mkfifo mypipe',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'What is Interprocess Communication (IPC) and why is synchronization essential when multiple processes share data?',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-02',
            answerOutline: [
              'Because Linux isolates each process in its own memory space, IPC provides kernel-managed mechanisms for processes to exchange data and coordinate work.',
              'Synchronization prevents race conditions, partial writes, and data corruption when two or more processes read/modify shared resources concurrently.',
            ],
          },
          {
            label: 'b',
            prompt:
              'Compare the major Linux IPC mechanisms: Anonymous Pipes, Named Pipes (FIFOs), Message Queues, Shared Memory, and Semaphores. Explain how to choose the right mechanism for a workload.',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-02',
            answerOutline: [
              'Anonymous Pipes (|): Unidirectional byte stream connecting related parent/child processes in shell pipelines (e.g., ps aux | grep nginx).',
              'Named Pipes / FIFOs (mkfifo): Filesystem-backed pipe enabling unrelated processes to stream data sequentially without creating temp disk files.',
              'Message Queues: Structured, discrete typed messages queued asynchronously in the kernel.',
              'Shared Memory: Fastest IPC (zero-copy RAM segment mapped into multiple processes) for high-volume data, paired with Semaphores (atomic counters/locks) to synchronize access.',
            ],
            keyCommands: ['mkfifo mypipe', 'ls -l mypipe', 'ipcs'],
          },
          {
            label: 'c',
            prompt:
              'Demonstrate how to create and use a Named Pipe (FIFO) for interprocess log passing between a producer and consumer, and explain how to manage background shell jobs using jobs, fg, and bg.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-02',
            answerOutline: [
              'Create FIFO: mkfifo /tmp/logpipe (ls -l shows leading "p" file type).',
              'Start consumer in background: cat /tmp/logpipe > /tmp/received.log & (blocks until a writer opens the pipe).',
              'Send message from producer: echo "Backup Completed $(date)" > /tmp/logpipe; verify with cat /tmp/received.log.',
              'Shell job control: suspend active command with Ctrl+Z, list with jobs, resume in background with bg %1, or bring back to foreground with fg %1.',
            ],
            keyCommands: ['mkfifo mypipe', 'jobs', 'bg %1', 'fg %1'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w6-p1',
      weekId: 'week-6',
      weekNumber: 6,
      weekLabel: 'Week 6',
      cieGroup: 'cie-2',
      title: 'Automated Log Cleanup Cron, Midnight Reports & FIFO IPC',
      scenario:
        'Operations wants automated nightly cleanup of temporary files, a scheduled midnight system status report, a named-pipe pipeline between two shell workers, and root-cause verification of a failing cron entry.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-02', 'CO-05'],
      tasks: [
        { label: 'a', description: 'Schedule a one-time maintenance check using at and verify it in the queue with atq.' },
        { label: 'b', description: 'Configure a recurring cron job via crontab to clean temporary files and generate a daily midnight report.' },
        { label: 'c', description: 'Create a Named Pipe (mkfifo mypipe) and demonstrate producer-to-consumer IPC data transfer.' },
        { label: 'd', description: 'Launch and control background jobs using &, jobs, bg, and fg.' },
        { label: 'e', description: 'Inspect cron logs to diagnose and fix a broken cron job caused by missing PATH or permissions.' },
      ],
      verificationCommands: ['crontab -l', 'mkfifo mypipe', 'jobs', 'atq', 'grep CRON /var/log/syslog'],
      rubric: [
        { criterion: 'One-Time Scheduling (at / batch)', marks: 10 },
        { criterion: 'Recurring Crontab Automation & Syntax', marks: 10 },
        { criterion: 'Named Pipe (FIFO) IPC Implementation', marks: 10 },
        { criterion: 'Background Job Control (jobs / fg / bg)', marks: 10 },
        { criterion: 'Cron Log Troubleshooting & Verification', marks: 10 },
      ],
      kannadaCue:
        'at ಮತ್ತು crontab ಮೂಲಕ ಸ್ವಯಂಚಾಲಿತ ಕೆಲಸಗಳನ್ನು ಶೆಡ್ಯೂಲ್ ಮಾಡಿ, mkfifo Named Pipe IPC ಪರೀಕ್ಷಿಸಿ ಮತ್ತು cron ಲಾಗ್ ದೋಷ ಸರಿಪಡಿಸಿ.',
      demoCommand: 'mkfifo mypipe',
    },
  },

  // =========================================================================
  // WEEK 7: Resource Management
  // =========================================================================
  {
    weekId: 'week-7',
    weekNumber: 7,
    weekLabel: 'Week 7',
    topicTitle: 'CPU Scheduling, Virtual Memory, Paging & Swap Tuning',
    cieGroup: 'cie-2',
    cieLabel: 'CIE-2 · Practice',
    cos: ['CO-01', 'CO-05'],
    theoryQuestions: [
      {
        id: 'mp-w7-t1',
        weekId: 'week-7',
        weekNumber: 7,
        weekLabel: 'Week 7',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-05'],
        cieGroup: 'cie-2',
        kannadaCue:
          'CPU Scheduling & Context Switching, Virtual Memory & Paging, ಮತ್ತು free -m / vmstat / swapon ಬಳಸಿ ಮೆಮೊರಿ ಲೀಕ್ ಪತ್ತೆ ಹಚ್ಚುವ ವಿಧಾನ ಬರೆಯಿರಿ.',
        demoCommand: 'free -m',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Explain the OS role in managing CPU, Memory, I/O, and Storage resources. What is Context Switching and why can excessive context switches degrade server performance?',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'The Linux kernel arbitrates finite hardware (CPU cores, RAM pages, disk/network I/O bandwidth) fairly among competing workloads.',
              'Context Switching saves the CPU registers, program counter, and state of the current process into its PCB and loads another process’s state.',
              'Excessive context switching wastes CPU cycles on overhead and flushes CPU caches/TLB, reducing real application throughput (visible via cs column in vmstat).',
            ],
            keyCommands: ['vmstat 1 5', 'top'],
          },
          {
            label: 'b',
            prompt:
              'Compare Contiguous vs Non-Contiguous Memory Allocation and explain how Virtual Memory, Paging, and Swap space work together in Linux.',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Contiguous allocation assigns one continuous RAM block per process, suffering from external fragmentation and limited growth.',
              'Non-contiguous allocation (Paging) splits process memory into fixed-size pages (typically 4 KB) mapped to scattered physical RAM frames via page tables and the MMU/TLB, eliminating external fragmentation.',
              'Virtual Memory gives each process a large isolated address space and uses demand paging so only active pages sit in RAM.',
              'Swap space on disk acts as overflow for inactive anonymous RAM pages, preventing immediate Out-Of-Memory (OOM) kills during short memory spikes.',
            ],
            keyCommands: ['free -m', 'swapon -s'],
          },
          {
            label: 'c',
            prompt:
              'A web application server becomes progressively slower over several hours and starts thrashing. Using free -m, vmstat, top, and swapon, explain how to detect a memory leak and optimize system memory.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'Inspect RAM & Swap with free -m (distinguish "available" memory from reclaimable page cache/buffers) and check active swap with swapon -s.',
              'Run vmstat 1 5 to watch si/so (swap-in / swap-out): continuous high si/so indicates memory thrashing.',
              'Identify the leaking service via ps aux --sort=-%mem or top (watch steadily rising RSS column over time).',
              'Mitigate immediately by adding emergency swap (fallocate, mkswap, swapon), restarting/patching the leaking app, tuning vm.swappiness, and setting memory limits (MemoryMax in systemd unit).',
            ],
            keyCommands: ['free -m', 'vmstat', 'swapon -s', 'ps aux --sort=-%mem'],
          },
        ],
      },
      {
        id: 'mp-w7-t2',
        weekId: 'week-7',
        weekNumber: 7,
        weekLabel: 'Week 7',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-05'],
        cieGroup: 'cie-2',
        kannadaCue:
          'free -m ಔಟ್‌ಪುಟ್ (buff/cache vs available), CPU scheduling ಆದ್ಯತೆ (nice/renice), ಹಾಗೂ swap ಫೈಲ್ ರಚಿಸುವ ಮತ್ತು ಸಕ್ರಿಯಗೊಳಿಸುವ ಹಂತಗಳನ್ನು ಬರೆಯಿರಿ.',
        demoCommand: 'vmstat',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Explain the key columns shown by free -m (total, used, free, buff/cache, available). Why is a low "free" value on Linux usually healthy?',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-05',
            answerOutline: [
              'Linux aggressively uses idle RAM as disk page cache and buffers (buff/cache) to speed up file reads and writes.',
              '"available" estimates how much RAM can be immediately given to new applications without swapping, because the kernel drops clean caches instantaneously when needed.',
              'Low "free" with high "available" indicates efficient caching; low "available" plus heavy swap usage signals genuine RAM pressure.',
            ],
            keyCommands: ['free -m', 'free -h'],
          },
          {
            label: 'b',
            prompt:
              'Explain Linux CPU scheduling goals (throughput, fairness, low latency) and how nice values (-20 to +19) influence the Completely Fair Scheduler (CFS).',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'CPU scheduling balances responsiveness for interactive tasks with high throughput for batch jobs while preventing starvation.',
              'Linux CFS tracks virtual runtime (vruntime) to give each runnable task a fair share of CPU time.',
              'Nice values range from -20 (highest priority, requires root/sudo) to +19 (lowest priority, default 0). Lower nice weight makes vruntime advance slower, granting more CPU slices.',
              'Practical controls: nice -n 10 ./compress.sh for new batch tasks; sudo renice -5 -p <PID> for priority production daemons.',
            ],
            keyCommands: ['nice -n 10', 'sudo renice +10 -p 1450', 'top'],
          },
          {
            label: 'c',
            prompt:
              'Write the complete step-by-step commands to create, secure, activate, and persist a 2 GB Linux swap file, and explain when to use swapoff during troubleshooting.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'Allocate file: sudo fallocate -l 2G /swapfile (or dd if=/dev/zero of=/swapfile bs=1M count=2048).',
              'Lock permissions strictly to root: sudo chmod 600 /swapfile.',
              'Format as swap and enable: sudo mkswap /swapfile && sudo swapon /swapfile; verify with swapon --show and free -m.',
              'Persist across reboots by appending "/swapfile none swap sw 0 0" to /etc/fstab. Use sudo swapoff /swapfile only when free RAM exceeds used swap to resize or retire swap safely.',
            ],
            keyCommands: ['sudo swapon -s', 'sudo mkswap /swapfile', 'sudo swapon /swapfile', 'sudo swapoff /swapfile'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w7-p1',
      weekId: 'week-7',
      weekNumber: 7,
      weekLabel: 'Week 7',
      cieGroup: 'cie-2',
      title: 'Slow Web Server Memory Leak Analysis & Swap Optimization',
      scenario:
        'A college web application server slows down heavily during peak student registrations. Diagnose CPU and RAM bottlenecks using monitoring utilities, inspect swap utilization, tune process priorities, and verify stabilized resource headroom.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-01', 'CO-05'],
      tasks: [
        { label: 'a', description: 'Audit physical RAM, page cache, available memory, and swap usage using free -m.' },
        { label: 'b', description: 'Capture CPU run queue, swap I/O (si/so), and context switch metrics using vmstat.' },
        { label: 'c', description: 'Identify the top memory-consuming and CPU-consuming processes using top / ps aux --sort=-%mem.' },
        { label: 'd', description: 'Verify swap status with swapon -s and toggle/enable swap configuration cleanly.' },
        { label: 'e', description: 'Adjust priorities with nice/renice for non-critical jobs and confirm recovered application responsiveness.' },
      ],
      verificationCommands: ['free -m', 'vmstat', 'swapon -s', 'top', 'sudo renice +10 -p 1450'],
      rubric: [
        { criterion: 'Memory & Cache Health Analysis (free -m)', marks: 10 },
        { criterion: 'Virtual Memory & CPU Telemetry (vmstat / top)', marks: 10 },
        { criterion: 'Swap Configuration & Verification (swapon / swapoff)', marks: 10 },
        { criterion: 'Process Priority Optimization (nice / renice)', marks: 10 },
        { criterion: 'Memory Leak Troubleshooting & Verification', marks: 10 },
      ],
      kannadaCue:
        'free -m, vmstat ಮತ್ತು swapon -s ಬಳಸಿ RAM/Swap ಒತ್ತಡ ಪರಿಶೀಲಿಸಿ, ಮೆಮೊರಿ ಲೀಕ್ ಪ್ರೊಸೆಸ್ ಪತ್ತೆ ಹಚ್ಚಿ ಮತ್ತು ಆದ್ಯತೆ ಹೊಂದಿಸಿ.',
      demoCommand: 'swapon -s',
    },
  },

  // =========================================================================
  // WEEK 8: Storage and Disk Management & I/O Device Management
  // =========================================================================
  {
    weekId: 'week-8',
    weekNumber: 8,
    weekLabel: 'Week 8',
    topicTitle: 'Storage, Partitions, LVM, RAID & I/O Management',
    cieGroup: 'cie-3',
    cieLabel: 'CIE-3 · Theory',
    cos: ['CO-01', 'CO-03', 'CO-04', 'CO-05'],
    theoryQuestions: [
      {
        id: 'mp-w8-t1',
        weekId: 'week-8',
        weekNumber: 8,
        weekLabel: 'Week 8',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-04', 'CO-05'],
        cieGroup: 'cie-3',
        kannadaCue:
          'LVM (PV → VG → LV) ರಚನೆ ಹಾಗೂ ವಿಸ್ತರಣೆ, RAID 0/1/5 ಹೋಲಿಕೆ, ಮತ್ತು ವಿಫಲವಾದ RAID 1 ಡಿಸ್ಕ್ ಬದಲಾಯಿಸಿ rebuild ಮಾಡುವ ಹಂತಗಳನ್ನು ಬರೆಯಿರಿ.',
        demoCommand: 'df -h',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Explain the difference between df -h and du -sh. How would you locate which directory is filling up a nearly full /var partition?',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-05',
            answerOutline: [
              'df -h reports filesystem-level total, used, and available space per mounted partition from superblock metadata.',
              'du -sh calculates actual disk usage recursively by summing file sizes inside a specified directory.',
              'Locate large folders with sudo du -sh /var/* | sort -hr | head -n 10, then drill down to clean stale logs or caches.',
            ],
            keyCommands: ['df -h', 'du -sh /var/*'],
          },
          {
            label: 'b',
            prompt:
              'Explain Logical Volume Manager (LVM) architecture (PV, VG, LV) and write the step-by-step commands to expand a database server’s storage volume online using a newly added disk /dev/sdb.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-04',
            answerOutline: [
              'LVM layers: Physical Volumes (PV — disks/partitions) pooled into a Volume Group (VG), carved into resizable Logical Volumes (LV) that hold filesystems.',
              'Step 1: Initialize new disk as PV: sudo pvcreate /dev/sdb.',
              'Step 2: Extend existing Volume Group: sudo vgextend db_vg /dev/sdb (or create with vgcreate db_vg /dev/sdb).',
              'Step 3: Extend Logical Volume & grow filesystem online: sudo lvextend -L +20G /dev/db_vg/db_lv && sudo resize2fs /dev/db_vg/db_lv (or xfs_growfs for XFS).',
            ],
            keyCommands: ['sudo pvcreate /dev/sdb', 'sudo vgcreate data_vg /dev/sdb', 'sudo lvextend -L +10G'],
          },
          {
            label: 'c',
            prompt:
              'Compare RAID 0, RAID 1, and RAID 5 in terms of fault tolerance, performance, and usable capacity. Describe how to replace and rebuild a failed disk in a Linux software RAID 1 array.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'RAID 0 (Striping): Maximum speed, 100% capacity, ZERO fault tolerance (1 disk failure loses all data).',
              'RAID 1 (Mirroring): 50% usable capacity, survives 1 disk failure, fast reads, ideal for OS and critical database metadata.',
              'RAID 5 (Striping + Distributed Parity): Min 3 disks, (N-1) capacity, survives 1 disk failure with balanced read speed.',
              'RAID 1 Rebuild: Check degraded array (mdadm --detail /dev/md0 & cat /proc/mdstat) -> mark & remove failed drive (mdadm /dev/md0 --fail /dev/sdc --remove /dev/sdc) -> insert replacement -> add back (mdadm /dev/md0 --add /dev/sdc) -> monitor resync in /proc/mdstat.',
            ],
            keyCommands: ['sudo mdadm --detail /dev/md0', 'cat /proc/mdstat', 'sudo mdadm /dev/md0 --add /dev/sdc'],
          },
        ],
      },
      {
        id: 'mp-w8-t2',
        weekId: 'week-8',
        weekNumber: 8,
        weekLabel: 'Week 8',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-04', 'CO-05'],
        cieGroup: 'cie-3',
        kannadaCue:
          'Buffering, Spooling, Caching ವ್ಯತ್ಯಾಸ, Device Drivers & Interrupts, Disk Scheduling ಮತ್ತು Resource Contention/Deadlock ತಡೆಯುವ ವಿಧಾನ ಬರೆಯಿರಿ.',
        demoCommand: 'sudo pvcreate /dev/sdb',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Differentiate between Buffering, Spooling, and Caching in Linux I/O device management with one real-world example of each.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Buffering: Temporary RAM holding area that smooths speed mismatches between producer and consumer devices (e.g., network socket receive buffer).',
              'Spooling (Simultaneous Peripheral Operations On-Line): Queues entire jobs on disk for slow sequential devices so apps don’t block (e.g., CUPS print queue in /var/spool).',
              'Caching: Keeps copies of frequently accessed data in faster memory (RAM page cache) to avoid repeated slow disk reads.',
            ],
          },
          {
            label: 'b',
            prompt:
              'Explain the role of Device Drivers, Interrupt Handling, and Disk Scheduling algorithms (FCFS, SSTF, SCAN/Elevator, Linux MQ-Deadline/BFQ) in I/O performance.',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Device Drivers translate generic kernel VFS/block calls into hardware-specific controller commands (exposed via /dev/sda, /dev/tty).',
              'Interrupts (IRQs) notify the CPU when an I/O transfer finishes so the CPU avoids wasteful polling; split into fast Top-Half ISRs and deferred Bottom-Half handlers.',
              'Disk Scheduling minimizes seek latency and prevents starvation: FCFS (fair but high seeks), SSTF (shortest seek first, risks starvation), SCAN/Elevator (sweeps back and forth predictably), and modern Linux multi-queue schedulers (mq-deadline, bfq, none for NVMe).',
            ],
            keyCommands: ['iotop', 'lsblk', 'fdisk -l'],
          },
          {
            label: 'c',
            prompt:
              'Explain Resource Contention and Deadlocks (four Coffman conditions) in Linux servers. Describe how administrators monitor I/O bottlenecks with iotop and apply performance tuning & load balancing.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'Resource Contention happens when multiple workloads saturate disk IOPS, locks, or CPU simultaneously, raising iowait.',
              'Four Deadlock conditions: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait — prevented via lock ordering, timeouts, or resource quotas.',
              'Monitor live per-process disk reads/writes with sudo iotop -o and inspect iowait in vmstat / iostat.',
              'Optimization: Separate database WAL/data across disks, tune I/O scheduler, add read replicas/load balancing, and schedule heavy backups off-peak with ionice.',
            ],
            keyCommands: ['sudo iotop', 'df -h', 'sudo fdisk -l'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w8-p1',
      weekId: 'week-8',
      weekNumber: 8,
      weekLabel: 'Week 8',
      cieGroup: 'cie-3',
      title: 'Database Server Storage Expansion with LVM & RAID 1 Redundancy',
      scenario:
        'A production database server is running critically low on disk space and requires redundant storage so a single hard-drive failure cannot take down customer records.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-01', 'CO-03', 'CO-04', 'CO-05'],
      tasks: [
        { label: 'a', description: 'Audit current filesystem utilization and largest directories using df -h and du -sh.' },
        { label: 'b', description: 'Partition a new storage disk with fdisk and format an ext4 filesystem with mkfs.ext4.' },
        { label: 'c', description: 'Initialize LVM Physical Volume and Volume Group using pvcreate and vgcreate.' },
        { label: 'd', description: 'Inspect software RAID 1 mirror health with mdadm --detail /dev/md0 and verify rebuild workflow.' },
        { label: 'e', description: 'Monitor real-time disk I/O consumers using iotop and verify balanced storage performance.' },
      ],
      verificationCommands: ['df -h', 'du -sh /var/*', 'sudo pvcreate /dev/sdb', 'sudo vgcreate data_vg /dev/sdb', 'sudo mdadm --detail /dev/md0'],
      rubric: [
        { criterion: 'Disk Space & Directory Usage Audit (df / du)', marks: 10 },
        { criterion: 'Partitioning & Filesystem Creation (fdisk / mkfs)', marks: 10 },
        { criterion: 'LVM Volume Provisioning (pvcreate / vgcreate)', marks: 10 },
        { criterion: 'RAID 1 Redundancy & Rebuild Verification', marks: 10 },
        { criterion: 'I/O Monitoring & Troubleshooting Verification', marks: 10 },
      ],
      kannadaCue:
        'df -h ಮತ್ತು du -sh ನಿಂದ ಡಿಸ್ಕ್ ಪರಿಶೀಲಿಸಿ, fdisk/mkfs.ext4, LVM (pvcreate/vgcreate) ಮತ್ತು RAID 1 ಡಿಸ್ಕ್ ಮಿರರಿಂಗ್ ಕಾನ್ಫಿಗರ್ ಮಾಡಿ.',
      demoCommand: 'sudo mdadm --detail /dev/md0',
    },
  },

  // =========================================================================
  // WEEK 9: Package Management
  // =========================================================================
  {
    weekId: 'week-9',
    weekNumber: 9,
    weekLabel: 'Week 9',
    topicTitle: 'Package Managers, Repositories & Dependency Resolution',
    cieGroup: 'cie-3',
    cieLabel: 'CIE-3 · Theory',
    cos: ['CO-01', 'CO-03'],
    theoryQuestions: [
      {
        id: 'mp-w9-t1',
        weekId: 'week-9',
        weekNumber: 9,
        weekLabel: 'Week 9',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-03'],
        cieGroup: 'cie-3',
        kannadaCue:
          'Binary vs Source ಪ್ಯಾಕೇಜ್ ವ್ಯತ್ಯಾಸ, APT/dpkg vs DNF/rpm, ಮತ್ತು ಮುರಿದ Dependency ಸಮಸ್ಯೆ ಸರಿಪಡಿಸುವ ಕಮಾಂಡ್‌ಗಳನ್ನು ಬರೆಯಿರಿ.',
        demoCommand: 'sudo apt update',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Differentiate between Binary packages (.deb, .rpm) and Source packages (.tar.gz). Mention two advantages and one trade-off of each.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Binary packages contain pre-compiled executables, config files, and dependency metadata: fast to install, cryptographically signed, and automatically patched via repositories, though bound to a specific architecture/distro version.',
              'Source packages contain raw source code compiled locally (./configure && make && make install): allows custom compiler flags and latest upstream features, but takes longer to build and requires manual dependency/security maintenance.',
            ],
          },
          {
            label: 'b',
            prompt:
              'Explain the role of Package Repositories and GPG signing in Linux security. Compare Debian/Ubuntu tools (dpkg, apt) with Red Hat/Fedora tools (rpm, dnf/yum).',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-03',
            answerOutline: [
              'Repositories are curated, mirrored servers indexed with metadata (configured in /etc/apt/sources.list or /etc/yum.repos.d/). GPG signatures verify package authenticity and prevent tampered software.',
              'Low-level tools: dpkg (-i, -l, -r) and rpm (-ivh, -qa, -e) install/query local package files directly without automatic remote dependency downloads.',
              'High-level resolvers: apt (update, upgrade, install, remove, autoremove) and dnf/yum resolve full dependency trees from remote repos automatically.',
              'Difference between apt update (refreshes local package index) and apt upgrade (installs newer package versions).',
            ],
            keyCommands: ['dpkg -l', 'rpm -qa', 'sudo apt update', 'sudo apt install nginx'],
          },
          {
            label: 'c',
            prompt:
              'An administrator installed a local .deb package that left the server with broken dependencies and held packages. Detail the exact commands to diagnose, repair broken dependencies, and safely install Python 3.10 without breaking system utilities.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Repair interrupted configurations: sudo dpkg --configure -a.',
              'Auto-resolve and install missing dependencies: sudo apt --fix-broken install (or sudo apt -f install).',
              'Audit conflicts with apt-cache policy <pkg> and clean stale cache with sudo apt autoremove && sudo apt clean.',
              'Install Python 3.10 safely alongside the system Python (never replace /usr/bin/python3 symlink used by apt): add trusted repo if needed (add-apt-repository), install python3.10 + python3.10-venv, and isolate app packages inside virtual environments.',
            ],
            keyCommands: ['sudo apt --fix-broken install', 'sudo dpkg --configure -a', 'sudo apt install python3.10'],
          },
        ],
      },
      {
        id: 'mp-w9-t2',
        weekId: 'week-9',
        weekNumber: 9,
        weekLabel: 'Week 9',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-01', 'CO-03'],
        cieGroup: 'cie-3',
        kannadaCue:
          'Dependency Hell ಎಂದರೇನು, ಸುರಕ್ಷಿತ ಸಿಸ್ಟಮ್ ಅಪ್‌ಗ್ರೇಡ್ ಪ್ರಕ್ರಿಯೆ ಮತ್ತು ಇಂಟರ್‌ನೆಟ್ ಇಲ್ಲದ ಲ್ಯಾಬ್‌ಗಾಗಿ Local Offline Package Repository ರಚಿಸುವ ವಿಧಾನ ಬರೆಯಿರಿ.',
        demoCommand: 'dpkg -l',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'What are software dependencies and "dependency conflicts"? How do modern Linux package managers prevent them?',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-01',
            answerOutline: [
              'Dependencies are shared libraries or helper packages (e.g., libssl, libc) required by an application to run.',
              'Conflicts arise when two packages require incompatible versions of the same library or claim the same file path.',
              'Package managers maintain a central installed database, evaluate dependency graphs before installation, and refuse unsafe transactions unless resolved cleanly.',
            ],
          },
          {
            label: 'b',
            prompt:
              'Explain the safe procedure for upgrading all packages on a production Linux server, including auditing installed packages, holding critical packages, and cleaning unused dependencies.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Step 1: Audit current versions (dpkg -l > pre_upgrade.txt) and take a VM snapshot or config backup.',
              'Step 2: Refresh index (sudo apt update) and preview pending upgrades (apt list --upgradable).',
              'Step 3: Pin/hold mission-critical database/kernel packages if downtime isn’t scheduled (sudo apt-mark hold postgresql).',
              'Step 4: Apply updates (sudo apt upgrade), remove orphaned libraries (sudo apt autoremove), and verify active services with systemctl.',
            ],
            keyCommands: ['sudo apt update', 'sudo apt upgrade', 'sudo apt-mark hold', 'sudo apt autoremove'],
          },
          {
            label: 'c',
            prompt:
              'A college lab network has no direct internet access. Explain how to configure a Local Offline Package Repository on Linux and point client machines to it.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-01',
            answerOutline: [
              'Collect required .deb packages (and dependencies) into a local folder such as /opt/local-repo using apt-get download or cached /var/cache/apt/archives.',
              'Generate the repository index metadata: cd /opt/local-repo && dpkg-scanpackages . /dev/null | gzip -9c > Packages.gz.',
              'Register the local source on clients in /etc/apt/sources.list.d/local.list: deb [trusted=yes] file:/opt/local-repo ./ (or serve over LAN via Nginx/HTTP).',
              'Run sudo apt update and test offline installation with sudo apt install <package>.',
            ],
            keyCommands: ['dpkg-scanpackages', 'sudo apt update', 'sudo apt install'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w9-p1',
      weekId: 'week-9',
      weekNumber: 9,
      weekLabel: 'Week 9',
      cieGroup: 'cie-3',
      title: 'Safe Package Upgrades, Dependency Repair & Local Repo Setup',
      scenario:
        'A development server requires a full security update, installation of Python 3.10 and Nginx, repair of a broken dependency chain, and verification of installed software inventory.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-01', 'CO-03'],
      tasks: [
        { label: 'a', description: 'List currently installed packages using dpkg -l (or rpm -qa) and verify repository sources.' },
        { label: 'b', description: 'Refresh local repository metadata with sudo apt update and apply safe upgrades.' },
        { label: 'c', description: 'Install required server packages (e.g., nginx / python3) and verify installed versions.' },
        { label: 'd', description: 'Run dependency repair commands (sudo apt --fix-broken install) and clean unused packages with autoremove.' },
        { label: 'e', description: 'Document repository configuration (apt-add-repository / local repo entry) and verify clean package health.' },
      ],
      verificationCommands: ['dpkg -l', 'sudo apt update', 'sudo apt install nginx', 'sudo apt --fix-broken install', 'sudo apt autoremove'],
      rubric: [
        { criterion: 'Installed Package Audit & Repository Check', marks: 10 },
        { criterion: 'Package Index Refresh & Safe Upgrade', marks: 10 },
        { criterion: 'Target Software Installation & Verification', marks: 10 },
        { criterion: 'Broken Dependency Repair & Cleanup', marks: 10 },
        { criterion: 'Troubleshooting & Offline Repo Documentation', marks: 10 },
      ],
      kannadaCue:
        'dpkg -l ಮೂಲಕ ಪ್ಯಾಕೇಜ್ ಪರಿಶೀಲಿಸಿ, apt update/install ನಡೆಸಿ ಮತ್ತು ಮುರಿದ dependencies ಅನ್ನು apt --fix-broken install ಮೂಲಕ ಸರಿಪಡಿಸಿ.',
      demoCommand: 'sudo apt install nginx',
    },
  },

  // =========================================================================
  // WEEK 10: Networking and Security
  // =========================================================================
  {
    weekId: 'week-10',
    weekNumber: 10,
    weekLabel: 'Week 10',
    topicTitle: 'Linux Networking, Firewalls (UFW/iptables), SSH & VPN',
    cieGroup: 'cie-3',
    cieLabel: 'CIE-3 · Theory',
    cos: ['CO-03', 'CO-05'],
    theoryQuestions: [
      {
        id: 'mp-w10-t1',
        weekId: 'week-10',
        weekNumber: 10,
        weekLabel: 'Week 10',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-03', 'CO-05'],
        cieGroup: 'cie-3',
        kannadaCue:
          'Static vs Dynamic IP, ping/traceroute/ip route/netstat ನೆಟ್‌ವರ್ಕ್ ತಪಾಸಣೆ, ಹಾಗೂ UFW ಫೈರ್‌ವಾಲ್ (SSH/HTTP/HTTPS ಮಾತ್ರ ಅನುಮತಿ) ಮತ್ತು SSH ಸುರಕ್ಷತೆ ಬರೆಯಿರಿ.',
        demoCommand: 'sudo ufw status',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Explain the roles of IP address, Subnet Mask, Default Gateway, and DNS in Linux networking, and compare Static vs Dynamic (DHCP) IP configuration.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-03',
            answerOutline: [
              'IP address uniquely identifies a host; Subnet Mask separates network and host portions; Default Gateway routes packets leaving the local LAN; DNS translates domain names to IP addresses (/etc/resolv.conf).',
              'Static IP is manually fixed (via Netplan /etc/netplan/*.yaml or nmcli) — essential for servers, firewalls, and DNS records. Dynamic IP (DHCP) auto-assigns addresses for client workstations.',
            ],
            keyCommands: ['ip a', 'ip route', 'cat /etc/resolv.conf'],
          },
          {
            label: 'b',
            prompt:
              'A Linux server can ping its gateway (192.168.1.1) and 8.8.8.8, but cannot reach google.com or accept web connections on port 80. Walk through systematic network troubleshooting using ip, ping, traceroute, and netstat/ss.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'Verify interface state & IP/route: ip a and ip route show default gateway reachability.',
              'Ping 8.8.8.8 succeeds -> IP routing works; failing google.com points to DNS resolution — inspect /etc/resolv.conf and test with dig / nslookup.',
              'Trace intermediate hops for packet drops using traceroute 8.8.8.8.',
              'Check listening sockets on port 80 with ss -tulnp or netstat -tulnp; verify web service status (systemctl status nginx) and confirm firewall isn’t dropping port 80 (sudo ufw status).',
            ],
            keyCommands: ['ip a', 'ping -c 4 8.8.8.8', 'traceroute 8.8.8.8', 'netstat -tulnp'],
          },
          {
            label: 'c',
            prompt:
              'Harden a public-facing Linux web server using UFW (or iptables) and SSH configuration: block all unsolicited inbound traffic except SSH, HTTP, and HTTPS, disable root SSH login, and restrict SSH access.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Default deny policy: sudo ufw default deny incoming && sudo ufw default allow outgoing.',
              'Allow required ports BEFORE enabling UFW (to avoid self-lockout): sudo ufw allow 22/tcp (or restrict by office IP: sudo ufw allow from 203.0.113.10 to any port 22), sudo ufw allow 80/tcp, sudo ufw allow 443/tcp, then sudo ufw enable.',
              'Harden /etc/ssh/sshd_config: set PermitRootLogin no, Port 2222 (update UFW accordingly), PasswordAuthentication no (use SSH keys), and AllowUsers admin.',
              'Validate SSH config syntax with sudo sshd -t before running sudo systemctl restart ssh.',
            ],
            keyCommands: ['sudo ufw default deny incoming', 'sudo ufw allow 80/tcp', 'sudo ufw allow 443/tcp', 'sudo ufw enable'],
          },
        ],
      },
      {
        id: 'mp-w10-t2',
        weekId: 'week-10',
        weekNumber: 10,
        weekLabel: 'Week 10',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-03', 'CO-05'],
        cieGroup: 'cie-3',
        kannadaCue:
          'iptables vs ufw vs firewalld ಹೋಲಿಕೆ, SSH/SCP/SFTP ಸುರಕ್ಷಿತ ಪ್ರವೇಶ, ಹಾಗೂ WireGuard/OpenVPN ಮೂಲಕ ಕಂಪನಿಯ ರಿಮೋಟ್ VPN ಸಂಪರ್ಕ ವಿವರಿಸಿ.',
        demoCommand: 'ip a',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Compare SSH, SCP, and SFTP. Why should administrators completely avoid Telnet and plain FTP on Linux servers?',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-03',
            answerOutline: [
              'SSH provides encrypted remote shell administration; SCP performs fast encrypted file copy over SSH; SFTP offers an interactive encrypted file transfer subsystem (ls, put, get, mkdir) over SSH port 22.',
              'Telnet and plain FTP transmit usernames, passwords, and data in cleartext, allowing trivial packet sniffing and credential theft.',
            ],
            keyCommands: ['ssh user@host', 'scp file.txt user@host:/tmp/', 'sftp user@host'],
          },
          {
            label: 'b',
            prompt:
              'Compare Linux firewall frameworks: iptables, UFW, and firewalld. Write equivalent iptables rules to accept established connections, allow SSH/HTTP/HTTPS, and drop all other incoming packets.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'iptables interacts directly with netfilter chains (INPUT, OUTPUT, FORWARD) offering granular rule control; UFW is Ubuntu’s clean frontend over iptables/nftables; firewalld (RHEL/CentOS) manages dynamic network zones (public, dmz, internal) without dropping active sessions.',
              'iptables rules: iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT; iptables -A INPUT -i lo -j ACCEPT.',
              'Allow services: iptables -A INPUT -p tcp -m multiport --dports 22,80,443 -j ACCEPT.',
              'Default policy: iptables -P INPUT DROP (save with netfilter-persistent save so rules survive reboot).',
            ],
            keyCommands: ['sudo iptables -L -n -v', 'sudo ufw status verbose'],
          },
          {
            label: 'c',
            prompt:
              'Explain how a Virtual Private Network (VPN) secures remote employees connecting to a company Linux network. Compare WireGuard and OpenVPN architecture and outline key deployment steps.',
            marks: 10,
            cognitiveLevel: 'L2/L3',
            co: 'CO-03',
            answerOutline: [
              'A VPN creates an encrypted tunnel over untrusted public internet links, placing remote clients inside the private corporate subnet.',
              'WireGuard: Modern kernel-level UDP VPN using lightweight cryptography (Noise protocol, Curve25519/ChaCha20), ~4,000 lines of code, fast roaming and simple public/private key pairs.',
              'OpenVPN: Mature TLS/SSL-based VPN supporting TCP/UDP, X.509 certificates, and broad legacy enterprise compatibility.',
              'WireGuard deployment: Generate server/client keys (wg genkey | tee privatekey | wg pubkey > publickey), configure /etc/wireguard/wg0.conf with AllowedIPs, open UDP port 51820 in UFW, enable IP forwarding, and start wg-quick up wg0.',
            ],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w10-p1',
      weekId: 'week-10',
      weekNumber: 10,
      weekLabel: 'Week 10',
      cieGroup: 'cie-3',
      title: 'Web Server Network Diagnostics, Firewall & SSH Hardening',
      scenario:
        'A company is exposing a Linux web server to the internet. You must verify IP and routing configuration, confirm open ports, configure a default-deny UFW firewall permitting only SSH/HTTP/HTTPS, and harden SSH remote access.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-03', 'CO-05'],
      tasks: [
        { label: 'a', description: 'Inspect network interfaces, IP address, and default routing table using ip a and ip route.' },
        { label: 'b', description: 'Test upstream connectivity and hop path using ping and traceroute.' },
        { label: 'c', description: 'Audit all listening TCP/UDP services and ports using netstat -tulnp / ss -tulnp.' },
        { label: 'd', description: 'Configure UFW to allow SSH (22), HTTP (80), and HTTPS (443), enable the firewall, and verify rules.' },
        { label: 'e', description: 'Review SSH hardening settings (PermitRootLogin no, non-default port or IP restriction) and verify connectivity.' },
      ],
      verificationCommands: ['ip a', 'ping -c 3 8.8.8.8', 'netstat -tulnp', 'sudo ufw allow 80/tcp', 'sudo ufw enable', 'sudo ufw status'],
      rubric: [
        { criterion: 'IP Interface & Routing Verification', marks: 10 },
        { criterion: 'Connectivity & Port Diagnostics (ping / netstat)', marks: 10 },
        { criterion: 'Firewall Policy & Port Filtering (UFW / iptables)', marks: 10 },
        { criterion: 'SSH Remote Access Hardening', marks: 10 },
        { criterion: 'Troubleshooting & Security Verification', marks: 10 },
      ],
      kannadaCue:
        'ip a, ping ಮತ್ತು netstat ಮೂಲಕ ನೆಟ್‌ವರ್ಕ್ ಪರಿಶೀಲಿಸಿ, UFW ನಲ್ಲಿ ಕೇವಲ SSH/HTTP/HTTPS ಪೋರ್ಟ್‌ಗಳನ್ನು ತೆರೆಯಿರಿ ಮತ್ತು SSH ಸುರಕ್ಷಿತಗೊಳಿಸಿ.',
      demoCommand: 'netstat -tulnp',
    },
  },

  // =========================================================================
  // WEEK 11: Linux Server Administration
  // =========================================================================
  {
    weekId: 'week-11',
    weekNumber: 11,
    weekLabel: 'Week 11',
    topicTitle: 'Web Servers (Nginx/Apache), SSL/TLS & Database Administration',
    cieGroup: 'cie-4',
    cieLabel: 'CIE-4 · Practice',
    cos: ['CO-03', 'CO-04'],
    theoryQuestions: [
      {
        id: 'mp-w11-t1',
        weekId: 'week-11',
        weekNumber: 11,
        weekLabel: 'Week 11',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-03', 'CO-04'],
        cieGroup: 'cie-4',
        kannadaCue:
          'Server OS vs Client OS, Apache vs Nginx ವೆಬ್ ಸರ್ವರ್ ಮತ್ತು Virtual Hosts + SSL/TLS (HTTPS), ಹಾಗೂ mysqldump/pg_dump ಬ್ಯಾಕಪ್ ವಿವರಿಸಿ.',
        demoCommand: 'sudo systemctl status nginx',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Differentiate between a Server OS and a Client/Desktop OS, and list four common Linux server infrastructure roles.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-04',
            answerOutline: [
              'Server OS runs headless (no GUI overhead), prioritizes uptime, concurrency, remote CLI/SSH administration, and strict firewall/service isolation; Client OS prioritizes GUI responsiveness and single-user desktop apps.',
              'Common Linux server roles: Web Server (Nginx/Apache), Database Server (MySQL/PostgreSQL), File/Storage Server (NFS/Samba), and Reverse Proxy / Load Balancer / DNS / Mail Server.',
            ],
          },
          {
            label: 'b',
            prompt:
              'Compare Apache HTTP Server and Nginx architectures. Explain how Virtual Hosts / Server Blocks allow one Linux server to host multiple websites securely with SSL/TLS.',
            marks: 10,
            cognitiveLevel: 'L2/L3',
            co: 'CO-04',
            answerOutline: [
              'Apache uses process/thread MPMs with rich .htaccess per-directory overrides; Nginx uses an asynchronous event-driven architecture handling tens of thousands of concurrent connections with minimal RAM, excelling at static assets and reverse proxying.',
              'Virtual Hosts (/etc/nginx/sites-available/ linked to sites-enabled/) route incoming HTTP Host headers to separate document roots (e.g., site1.edu -> /var/www/site1, site2.edu -> /var/www/site2).',
              'SSL/TLS (HTTPS on port 443) encrypts traffic in transit and authenticates server identity using CA-signed certificates (e.g., Let’s Encrypt via Certbot), redirecting port 80 to 443.',
            ],
            keyCommands: ['sudo nginx -t', 'sudo systemctl reload nginx', 'sudo ufw allow 443/tcp'],
          },
          {
            label: 'c',
            prompt:
              'Explain the workflow to install, harden, back up, and restore a MySQL or PostgreSQL database on Linux using mysqldump / pg_dump.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Install & enable service: sudo apt install mysql-server && sudo systemctl enable --now mysql.',
              'Harden installation: Run sudo mysql_secure_installation (remove anonymous users, disable remote root login, remove test DB), bind to 127.0.0.1 unless remote DB tier is required, and create least-privilege app users.',
              'Logical backup: mysqldump -u root -p --single-transaction app_db > app_db_backup.sql (or pg_dump -U postgres app_db > app_db.sql).',
              'Restore verification: mysql -u root -p app_db < app_db_backup.sql (or psql -U postgres app_db < app_db.sql) and validate table counts.',
            ],
            keyCommands: ['sudo systemctl status mysql', 'mysqldump -u root -p app_db > backup.sql', 'pg_dump app_db > backup.sql'],
          },
        ],
      },
      {
        id: 'mp-w11-t2',
        weekId: 'week-11',
        weekNumber: 11,
        weekLabel: 'Week 11',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-03', 'CO-04'],
        cieGroup: 'cie-4',
        kannadaCue:
          'Nginx Load Balancing (upstream), HTTPS SSL/TLS ಹ್ಯಾಂಡ್‌ಶೇಕ್ ಹಾಗೂ ಫೈರ್‌ವಾಲ್ ನಿಯಮಗಳು, ಮತ್ತು ವೆಬ್/ಡೇಟಾಬೇಸ್ ಸರ್ವಿಸ್ ದೋಷ ತಪಾಸಣೆ ಬರೆಯಿರಿ.',
        demoCommand: 'sudo systemctl restart nginx',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Explain the systemd service lifecycle commands (start, stop, restart, reload, enable, status) used when administering Linux web and database servers.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-04',
            answerOutline: [
              'start/stop control immediate runtime state; enable/disable control automatic startup at boot.',
              'reload gracefully applies config edits without dropping active client connections, whereas restart stops and starts the daemon fresh.',
              'status displays PID, memory usage, active state, and the latest journald log lines.',
            ],
            keyCommands: ['sudo systemctl enable nginx', 'sudo systemctl reload nginx', 'sudo systemctl status nginx'],
          },
          {
            label: 'b',
            prompt:
              'Design an Nginx Load Balancer configuration distributing incoming HTTP/HTTPS traffic across two backend web servers (192.168.1.11 and 192.168.1.12). Explain round-robin, least_conn, and health failover.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-04',
            answerOutline: [
              'Define an upstream block in /etc/nginx/conf.d/loadbalancer.conf: upstream web_pool { least_conn; server 192.168.1.11 max_fails=3 fail_timeout=30s; server 192.168.1.12 max_fails=3 fail_timeout=30s; }.',
              'Configure server block with location / { proxy_pass http://web_pool; proxy_set_header Host $host; proxy_set_header X-Real-IP $remote_addr; }.',
              'Round-robin sends requests sequentially (default); least_conn routes to the backend with fewest active connections; passive health checks temporarily remove failed backends.',
              'Validate with sudo nginx -t and apply with sudo systemctl reload nginx.',
            ],
            keyCommands: ['sudo nginx -t', 'sudo systemctl reload nginx'],
          },
          {
            label: 'c',
            prompt:
              'After deploying a new website with Nginx and MySQL, visitors receive a "502 Bad Gateway" or "Connection Refused" error. Describe a structured troubleshooting workflow covering config syntax, ports, firewall, and database connectivity.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-04',
            answerOutline: [
              'Validate web server config syntax (sudo nginx -t) and check daemon status (systemctl status nginx && systemctl status mysql).',
              'Inspect /var/log/nginx/error.log and journalctl -u nginx -n 50 for upstream socket or permission denials.',
              'Verify bound ports (ss -tulnp | grep -E "80|443|3306") to catch port conflicts (e.g., Apache already holding port 80).',
              'Verify firewall permits 80/443 (sudo ufw status) while keeping MySQL port 3306 closed to external public traffic.',
            ],
            keyCommands: ['sudo nginx -t', 'cat /var/log/nginx/error.log', 'sudo systemctl status mysql'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w11-p1',
      weekId: 'week-11',
      weekNumber: 11,
      weekLabel: 'Week 11',
      cieGroup: 'cie-4',
      title: 'Secure Nginx Website, MySQL Database & SSL/TLS Deployment',
      scenario:
        'A startup hired you to deploy its production web stack on Linux: configure an Nginx web server with a custom site, verify database service health and backups, secure traffic with SSL/TLS and firewall rules, and validate service resilience.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-03', 'CO-04'],
      tasks: [
        { label: 'a', description: 'Install and enable Nginx web server and verify active status with systemctl.' },
        { label: 'b', description: 'Deploy a custom virtual host index page and validate Nginx configuration syntax.' },
        { label: 'c', description: 'Verify MySQL/PostgreSQL service health and run a logical database backup with mysqldump / pg_dump.' },
        { label: 'd', description: 'Configure UFW rules permitting HTTP/HTTPS (80/443) while blocking direct external database access.' },
        { label: 'e', description: 'Verify SSL/TLS readiness, reload services cleanly, and test web server response.' },
      ],
      verificationCommands: ['sudo systemctl status nginx', 'sudo systemctl restart nginx', 'mysqldump -u root -p app_db > backup.sql', 'sudo ufw status'],
      rubric: [
        { criterion: 'Web Server Installation & Virtual Host Setup', marks: 10 },
        { criterion: 'Database Service & Backup Verification', marks: 10 },
        { criterion: 'SSL/TLS & Firewall Rule Configuration', marks: 10 },
        { criterion: 'Service Lifecycle & Load-Balance Readiness', marks: 10 },
        { criterion: 'Troubleshooting & Deployment Verification', marks: 10 },
      ],
      kannadaCue:
        'Nginx ವೆಬ್ ಸರ್ವರ್ ಹಾಗೂ MySQL/PostgreSQL ಸರ್ವಿಸ್ ಕಾನ್ಫಿಗರ್ ಮಾಡಿ, mysqldump ಬ್ಯಾಕಪ್ ಹಾಗೂ HTTPS/UFW ಸುರಕ್ಷತೆ ಪರಿಶೀಲಿಸಿ.',
      demoCommand: 'mysqldump -u root -p app_db > backup.sql',
    },
  },

  // =========================================================================
  // WEEK 12: Remote Server Access and Backup Strategies
  // =========================================================================
  {
    weekId: 'week-12',
    weekNumber: 12,
    weekLabel: 'Week 12',
    topicTitle: 'SSH Key Authentication, Quotas & Automated Backups (tar/rsync)',
    cieGroup: 'cie-4',
    cieLabel: 'CIE-4 · Practice',
    cos: ['CO-02', 'CO-03'],
    theoryQuestions: [
      {
        id: 'mp-w12-t1',
        weekId: 'week-12',
        weekNumber: 12,
        weekLabel: 'Week 12',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-02', 'CO-03'],
        cieGroup: 'cie-4',
        kannadaCue:
          'SSH Key-Based Authentication (ssh-keygen, authorized_keys), tar vs rsync ಬ್ಯಾಕಪ್ ತಂತ್ರಗಳು, ಮತ್ತು cron ಸ್ವಯಂಚಾಲಿತ ಬ್ಯಾಕಪ್ ವಿನ್ಯಾಸ ಬರೆಯಿರಿ.',
        demoCommand: 'ssh-keygen -t rsa',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Explain how SSH Key-Based Authentication works and list the exact permissions required on ~/.ssh and ~/.ssh/authorized_keys.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-03',
            answerOutline: [
              'Asymmetric cryptography uses a private key kept secret on the client and a public key copied to the server’s ~/.ssh/authorized_keys via ssh-copy-id.',
              'During login, the server issues a cryptographic challenge that only the matching private key can sign — eliminating brute-forceable passwords.',
              'Strict permissions enforced by OpenSSH: chmod 700 ~/.ssh, chmod 600 ~/.ssh/authorized_keys, and chmod 600 ~/.ssh/id_rsa (or id_ed25519).',
            ],
            keyCommands: ['ssh-keygen -t rsa', 'ssh-copy-id user@server', 'chmod 600 ~/.ssh/authorized_keys'],
          },
          {
            label: 'b',
            prompt:
              'Compare Full, Incremental, and Differential backup strategies and explain how tar, rsync, and scp are used for Linux backup and disaster recovery.',
            marks: 10,
            cognitiveLevel: 'L2',
            co: 'CO-02',
            answerOutline: [
              'Full Backup copies all data (fastest restore, largest storage); Incremental copies only files changed since the last backup of any type (smallest/fastest backup, longer restore chain); Differential copies changes since the last full backup.',
              'tar creates compressed archive snapshots (tar -czvf backup_$(date +%F).tar.gz /project) ideal for point-in-time archival and extraction (tar -xzvf).',
              'rsync performs delta-transfer synchronization (rsync -avz --delete /data/ user@backup:/backups/), transferring only modified file blocks over SSH for huge bandwidth savings.',
              'scp securely copies single files or directories across hosts over SSH (scp backup.tar.gz admin@192.168.1.20:/backups/).',
            ],
            keyCommands: ['tar -czvf backup.tar.gz /project', 'rsync -avz /project /backup/', 'scp backup.tar.gz user@host:/backups/'],
          },
          {
            label: 'c',
            prompt:
              'Design an end-to-end automated nightly backup pipeline using SSH keys, rsync over SSH, and cron, including the 3-2-1 disaster recovery rule and restore verification.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-02',
            answerOutline: [
              'Generate a dedicated automation SSH key pair and deploy the public key to the backup server for passwordless non-interactive transfers.',
              'Write /usr/local/bin/nightly_backup.sh: create compressed tar snapshot or run rsync -avz -e ssh /var/www/ backup@10.0.0.50:/srv/backups/www/ >> /var/log/backup.log 2>&1.',
              'Schedule in crontab: 0 2 * * * /usr/local/bin/nightly_backup.sh (runs daily at 2:00 AM).',
              'Apply 3-2-1 rule (3 copies, 2 media types, 1 offsite copy) and periodically test restores to a staging directory to prove backups are uncorrupted.',
            ],
            keyCommands: ['ssh-keygen -t ed25519', 'rsync -avz /project /mnt/data', 'crontab -e'],
          },
        ],
      },
      {
        id: 'mp-w12-t2',
        weekId: 'week-12',
        weekNumber: 12,
        weekLabel: 'Week 12',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-02', 'CO-03'],
        cieGroup: 'cie-4',
        kannadaCue:
          'SSH ಸುರಕ್ಷತಾ ಉತ್ತಮ ಅಭ್ಯಾಸಗಳು, edquota ಮೂಲಕ ಬಳಕೆದಾರರ ಡಿಸ್ಕ್ ಕೋಟಾ (Soft vs Hard limit), ಮತ್ತು ರಿಮೋಟ್ ಡೆವಲಪರ್‌ಗೆ ಸೀಮಿತ SCP/SFTP ಪ್ರವೇಶ ಬರೆಯಿರಿ.',
        demoCommand: 'rsync -av /home/student/notes /mnt/data',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'List five essential SSH security best practices for production Linux servers.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-03',
            answerOutline: [
              '1. Disable direct root login (PermitRootLogin no).',
              '2. Enforce SSH key-based authentication and disable password logins (PasswordAuthentication no).',
              '3. Restrict authorized users/groups (AllowUsers / AllowGroups) and idle timeout (ClientAliveInterval).',
              '4. Restrict SSH port access by firewall rules (UFW/iptables) and deploy Fail2Ban.',
              '5. Keep OpenSSH patched and audit /var/log/auth.log regularly.',
            ],
          },
          {
            label: 'b',
            prompt:
              'Explain Linux Disk Quotas (Soft Limit, Hard Limit, Grace Period, Block vs Inode quotas) and describe how to configure user quotas using edquota and repquota.',
            marks: 10,
            cognitiveLevel: 'L2/L3',
            co: 'CO-03',
            answerOutline: [
              'Disk quotas prevent a single user or runaway script from filling a shared filesystem and crashing services.',
              'Soft limit triggers a warning and starts a grace period (e.g., 7 days); Hard limit is an absolute ceiling that cannot be exceeded. Quotas track both disk blocks (space) and inodes (file count).',
              'Setup: Enable usrquota,grpquota in /etc/fstab -> remount filesystem -> run quotacheck -cug /home -> enable via quotaon /home.',
              'Assign per-user limits with sudo edquota -u alice and audit compliance across all users via sudo repquota -a.',
            ],
            keyCommands: ['sudo edquota -u alice', 'sudo repquota -a', 'sudo quotaon /home'],
          },
          {
            label: 'c',
            prompt:
              'A remote contractor needs SCP/SFTP access to upload build artifacts into /srv/uploads without obtaining interactive shell access or viewing other directories. Explain how to configure and verify this securely.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Create a dedicated account with no interactive shell: sudo useradd -m -s /usr/sbin/nologin contractor && sudo groupadd sftp_only && sudo usermod -aG sftp_only contractor.',
              'Configure Chroot jail in /etc/ssh/sshd_config: Match Group sftp_only -> ChrootDirectory /srv/sftp -> ForceCommand internal-sftp -> AllowTcpForwarding no -> X11Forwarding no.',
              'Ensure ChrootDirectory (/srv/sftp) is owned by root:root (chmod 755) and create writable subfolder /srv/sftp/uploads owned by contractor:sftp_only.',
              'Test ssh contractor@server (must be denied) and sftp contractor@server (succeeds strictly inside /uploads).',
            ],
            keyCommands: ['scp build.tar.gz contractor@server:/uploads/', 'sftp contractor@server'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w12-p1',
      weekId: 'week-12',
      weekNumber: 12,
      weekLabel: 'Week 12',
      cieGroup: 'cie-4',
      title: 'SSH Key Setup, Disk Quotas & Automated tar/rsync Backups',
      scenario:
        'A remote engineering team needs passwordless SSH key access, secure SCP/SFTP artifact transfers, user disk quota enforcement to prevent disk exhaustion, and automated cron-driven backups.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-02', 'CO-03'],
      tasks: [
        { label: 'a', description: 'Generate an SSH key pair using ssh-keygen and verify private/public key permissions.' },
        { label: 'b', description: 'Archive a project directory into a compressed tarball using tar -czvf and verify archive contents.' },
        { label: 'c', description: 'Synchronize files incrementally to a backup destination using rsync -av and test secure transfer via scp.' },
        { label: 'd', description: 'Configure or inspect user disk quota limits using edquota and verify storage bounds.' },
        { label: 'e', description: 'Schedule the backup job in crontab and test restoring a file from the backup archive.' },
      ],
      verificationCommands: ['ssh-keygen -t rsa', 'tar -czvf backup.tar.gz notes', 'rsync -av /home/student/notes /mnt/data', 'scp backup.tar.gz student@192.168.1.20:/backup/', 'crontab -l'],
      rubric: [
        { criterion: 'SSH Key-Based Authentication Setup', marks: 10 },
        { criterion: 'Archive & Incremental Backup (tar / rsync)', marks: 10 },
        { criterion: 'Secure Remote Transfer (SCP / SFTP)', marks: 10 },
        { criterion: 'Cron Automation & Quota Policy Setup', marks: 10 },
        { criterion: 'Restore Test & Troubleshooting Verification', marks: 10 },
      ],
      kannadaCue:
        'ssh-keygen ಕೀ ರಚಿಸಿ, tar ಮತ್ತು rsync ಮೂಲಕ ಬ್ಯಾಕಪ್ ತೆಗೆದು, scp/quota ಮತ್ತು cron ಸ್ವಯಂಚಾಲಿತ ಬ್ಯಾಕಪ್ ಪರಿಶೀಲಿಸಿ.',
      demoCommand: 'tar -czvf backup.tar.gz notes',
    },
  },

  // =========================================================================
  // WEEK 13: Server Monitoring, Performance Optimization & Security Hardening
  // =========================================================================
  {
    weekId: 'week-13',
    weekNumber: 13,
    weekLabel: 'Week 13',
    topicTitle: 'Monitoring, Performance Tuning, Fail2Ban & SELinux/AppArmor',
    cieGroup: 'cie-4',
    cieLabel: 'CIE-4 · Practice',
    cos: ['CO-03', 'CO-05'],
    theoryQuestions: [
      {
        id: 'mp-w13-t1',
        weekId: 'week-13',
        weekNumber: 13,
        weekLabel: 'Week 13',
        optionLabel: 'Option A',
        questionNumberLabel: 'Q1',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-03', 'CO-05'],
        cieGroup: 'cie-4',
        kannadaCue:
          'Fail2Ban brute-force ರಕ್ಷಣೆ, SELinux vs AppArmor (MAC), ಹಾಗೂ auditd/who/last/journalctl ಬಳಸಿ ಅನಧಿಕೃತ ಪ್ರವೇಶ ಪತ್ತೆ ಹಚ್ಚುವ ವಿಧಾನ ಬರೆಯಿರಿ.',
        demoCommand: 'sudo fail2ban-client status sshd',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Explain how who, last, lastb, and auditd help a Linux administrator detect unauthorized logins and suspicious user activity.',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-03',
            answerOutline: [
              'who shows currently logged-in users, terminals, login times, and remote IP addresses.',
              'last reads /var/log/wtmp to display historical successful logins and reboots; lastb reads /var/log/btmp to expose failed login attempts.',
              'auditd records kernel-level file watches, privilege escalations, and syscall trails into /var/log/audit/audit.log for forensic investigation.',
            ],
            keyCommands: ['who', 'last', 'sudo auditctl -l'],
          },
          {
            label: 'b',
            prompt:
              'A Linux server experiences hundreds of repeated failed SSH login attempts from unknown IP addresses. Explain how Fail2Ban detects and blocks brute-force attacks and describe key parameters in jail.local.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              'Fail2Ban continuously tails service logs (/var/log/auth.log or systemd journal) matching regex filters for repeated authentication failures.',
              'When an IP exceeds maxretry failures within findtime, Fail2Ban dynamically inserts a firewall ban rule (ufw/iptables/nftables) for bantime seconds.',
              'Configure overrides in /etc/fail2ban/jail.local (never edit jail.conf directly): [sshd] enabled = true, maxretry = 5, findtime = 10m, bantime = 1h.',
              'Verify active bans with sudo fail2ban-client status sshd and unban legitimate users if needed via sudo fail2ban-client set sshd unbanip <IP>.',
            ],
            keyCommands: ['sudo fail2ban-client status sshd', 'journalctl -u ssh', 'cat /var/log/auth.log'],
          },
          {
            label: 'c',
            prompt:
              'Compare Discretionary Access Control (DAC) with Mandatory Access Control (MAC). Explain how SELinux (modes: Enforcing, Permissive, Disabled) and AppArmor confine compromised server processes.',
            marks: 10,
            cognitiveLevel: 'L2/L3',
            co: 'CO-03',
            answerOutline: [
              'DAC (standard rwx/ACL) lets resource owners change permissions freely; MAC enforces kernel-level security policies that even a compromised root-owned service cannot bypass.',
              'SELinux (RHEL/Fedora) uses fine-grained security context labels (user:role:type:level) on every file and process; check mode with getenforce and switch temporarily with setenforce 0/1 (Enforcing blocks & logs, Permissive logs only for debugging).',
              'AppArmor (Ubuntu/Debian) uses readable file-path profiles in /etc/apparmor.d/ checked via aa-status.',
              'Real-world benefit: Even if an attacker exploits a bug in Nginx, MAC prevents Nginx from reading /etc/shadow or writing to /etc/cron.d.',
            ],
            keyCommands: ['getenforce', 'aa-status', 'ls -Z'],
          },
        ],
      },
      {
        id: 'mp-w13-t2',
        weekId: 'week-13',
        weekNumber: 13,
        weekLabel: 'Week 13',
        optionLabel: 'Option B',
        questionNumberLabel: 'Q2',
        totalMarks: 25,
        cognitiveLevel: 'L2/L3',
        cos: ['CO-03', 'CO-05'],
        cieGroup: 'cie-4',
        kannadaCue:
          'ಸರ್ವರ್ ಕಾರ್ಯಕ್ಷಮತೆ ಬಾಟಲ್‌ನೆಕ್ (CPU/RAM/Disk/Network) ವಿಶ್ಲೇಷಣೆ, logrotate ನಿರ್ವಹಣೆ, ಮತ್ತು ಸಮಗ್ರ Linux Server Hardening ಚೆಕ್‌ಲಿಸ್ಟ್ ಬರೆಯಿರಿ.',
        demoCommand: 'getenforce',
        subQuestions: [
          {
            label: 'a',
            prompt:
              'Why is centralized Log Management and Log Rotation (logrotate) critical for long-running Linux servers?',
            marks: 5,
            cognitiveLevel: 'L2',
            co: 'CO-05',
            answerOutline: [
              'Unbounded log files in /var/log can consume 100% of root disk space, causing databases and authentication daemons to crash.',
              'logrotate (/etc/logrotate.conf and /etc/logrotate.d/) automatically rotates, compresses, and prunes old logs on a daily/weekly or size threshold.',
              'Centralized forwarding (rsyslog/journald) preserves tamper-proof evidence even if an intruder compromises a single host.',
            ],
            keyCommands: ['journalctl --disk-usage', 'ls -lh /var/log'],
          },
          {
            label: 'b',
            prompt:
              'Describe a systematic methodology to identify and resolve CPU, Memory, Disk I/O, and Network performance bottlenecks on a sluggish Linux server.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-05',
            answerOutline: [
              'CPU bottleneck: Check load average vs core count in uptime/top and run queue (r) in vmstat; tune priorities with nice/renice or scale workers.',
              'Memory bottleneck: Inspect available RAM & swap activity (free -m, vmstat si/so); tune vm.swappiness, fix leaking services, or expand RAM/swap.',
              'Disk I/O bottleneck: Check iowait and per-process disk writes with iotop and df -h; optimize indexes, add caching, or move logs off DB disks.',
              'Network bottleneck: Check active sockets, drops, and errors with ss -s / ip -s link; verify DNS latency and firewall rate limits.',
            ],
            keyCommands: ['top', 'free -m', 'vmstat', 'sudo iotop', 'journalctl -xe'],
          },
          {
            label: 'c',
            prompt:
              'Present a comprehensive Linux Production Server Security Hardening plan combining firewall rules, Fail2Ban, MAC (SELinux/AppArmor), kernel/package patching, and continuous auditing.',
            marks: 10,
            cognitiveLevel: 'L3',
            co: 'CO-03',
            answerOutline: [
              '1. Minimal Attack Surface: Disable unused services/ports (systemctl disable) and keep packages patched (unattended-upgrades / apt upgrade).',
              '2. Network & Access Defense: Default-deny UFW/firewalld allowing only required ports, SSH key-only login with PermitRootLogin no, and Fail2Ban SSH jail.',
              '3. Kernel Confinement: Keep SELinux (Enforcing) or AppArmor active on internet-facing daemons (Nginx, MySQL, SSH).',
              '4. Visibility & Recovery: Enable auditd watches on /etc/passwd and /etc/sudoers, monitor journalctl/auth.log, and maintain tested offsite rsync/tar backups.',
            ],
            keyCommands: ['sudo ufw status', 'sudo fail2ban-client status sshd', 'getenforce', 'last'],
          },
        ],
      },
    ],
    practiceQuestion: {
      id: 'mp-w13-p1',
      weekId: 'week-13',
      weekNumber: 13,
      weekLabel: 'Week 13',
      cieGroup: 'cie-4',
      title: 'SSH Brute-Force Defense, Fail2Ban, MAC & Performance Hardening',
      scenario:
        'Security monitoring alerted repeated failed SSH logins alongside sluggish server response. Audit active sessions and logs, verify Fail2Ban intrusion blocking, enforce SELinux/AppArmor, and optimize swap and process priorities.',
      totalMarks: 50,
      durationLabel: '180 min (Model Practical)',
      cos: ['CO-03', 'CO-05'],
      tasks: [
        { label: 'a', description: 'Inspect system and authentication logs using journalctl -xe and /var/log/syslog to spot failed login patterns.' },
        { label: 'b', description: 'Audit current and historical user sessions using who, last, and auditd checks.' },
        { label: 'c', description: 'Verify Fail2Ban SSH jail protection using sudo fail2ban-client status sshd and confirm attacker IP banning.' },
        { label: 'd', description: 'Verify Mandatory Access Control enforcement using getenforce (or aa-status) and firewall posture.' },
        { label: 'e', description: 'Tune swap and process priorities (swapon / renice) to eliminate performance bottlenecks and confirm stability.' },
      ],
      verificationCommands: ['journalctl -xe', 'last', 'sudo fail2ban-client status sshd', 'getenforce', 'sudo ufw status'],
      rubric: [
        { criterion: 'Log & Intrusion Pattern Analysis (journalctl / syslog)', marks: 10 },
        { criterion: 'Session & Unauthorized Access Auditing (who / last / auditd)', marks: 10 },
        { criterion: 'Fail2Ban Brute-Force Defense & Firewall Integration', marks: 10 },
        { criterion: 'MAC Enforcement (SELinux / AppArmor) Verification', marks: 10 },
        { criterion: 'Performance Optimization & Hardening Verification', marks: 10 },
      ],
      kannadaCue:
        'journalctl, last, Fail2Ban (sshd jail), SELinux/AppArmor ಮತ್ತು ಕಾರ್ಯಕ್ಷಮತೆ ಟ್ಯೂನಿಂಗ್ ಮೂಲಕ ಸರ್ವರ್ ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತಗೊಳಿಸಿ.',
      demoCommand: 'last',
    },
  },
];

// Flat helpers for progress counters and badge evaluation
export const ALL_THEORY_MODEL_QUESTIONS: TheoryModelQuestion[] =
  WEEKLY_MODEL_PAPERS.flatMap((w) => w.theoryQuestions);

export const ALL_PRACTICE_MODEL_QUESTIONS: PracticeModelQuestion[] =
  WEEKLY_MODEL_PAPERS.map((w) => w.practiceQuestion);

export const TOTAL_MODEL_PAPER_ITEMS =
  ALL_THEORY_MODEL_QUESTIONS.length + ALL_PRACTICE_MODEL_QUESTIONS.length;
