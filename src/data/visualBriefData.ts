export interface WorkflowStep {
  title: string;
  action: string;
  command: string;
  outcome: string;
}

export interface WeekVisualBrief {
  weekId: string;
  tagline: string;
  diagramType:
    | 'boot-os'
    | 'kernel-shell'
    | 'filesystem-perms'
    | 'users-groups'
    | 'process-lifecycle'
    | 'cron-ipc'
    | 'memory-swap'
    | 'lvm-raid'
    | 'packages-deps'
    | 'network-firewall'
    | 'web-db-stack'
    | 'ssh-backup'
    | 'security-hardening'
    | 'cie-capstone';
  what: string;
  why: string;
  when: string[];
  where: { location: string; role: string }[];
  howSteps: WorkflowStep[];
  commonPitfall: string;
  instructorTakeaway: string;
}

export const VISUAL_BRIEFS: Record<string, WeekVisualBrief> = {
  'week-1': {
    weekId: 'week-1',
    tagline: 'From power button to a running Linux command prompt',
    diagramType: 'boot-os',
    what: 'An Operating System connects hardware (CPU, RAM, disk) to apps. Linux boots in stages—UEFI firmware, Bootloader, Linux Kernel, and systemd—before handing you the Command Line Interface (CLI).',
    why: 'Over 90% of cloud servers run Linux without a graphical desktop. Knowing how Linux boots and how to navigate the CLI lets you fix broken servers fast.',
    when: [
      'Setting up a brand-new physical server or VirtualBox/VMware virtual machine',
      'Troubleshooting a server that freezes or drops to rescue mode during boot',
      'Checking OS version, kernel build, and startup logs on an unfamiliar server',
    ],
    where: [
      { location: '/boot/loader/', role: 'Bootloader configuration (systemd-boot / GRUB)' },
      { location: '/var/log/syslog', role: 'General system & startup log messages' },
      { location: '/home/student', role: 'Your default starting folder in the CLI' },
    ],
    howSteps: [
      {
        title: 'Orient yourself in the CLI',
        action: 'Check your current folder and list existing files.',
        command: 'pwd && ls -la',
        outcome: 'Confirms you are in /home/student and reveals hidden files.',
      },
      {
        title: 'Create your workspace',
        action: 'Build a clean folder for your scripts and configs.',
        command: 'mkdir labs',
        outcome: 'Creates /home/student/labs ready for practice files.',
      },
      {
        title: 'Verify kernel & OS release',
        action: 'Inspect kernel version, architecture, and distro details.',
        command: 'uname -a',
        outcome: 'Displays Linux kernel 6.8.0 and x86_64 architecture.',
      },
      {
        title: 'Read systemd boot logs',
        action: 'Check why a service or mount succeeded or failed at startup.',
        command: 'journalctl -xe',
        outcome: 'Shows latest systemd startup events and error hints.',
      },
    ],
    commonPitfall: 'Linux paths and commands are case-sensitive—typing "LS" or "Labs" when the folder is "labs" causes a command/file not found error.',
    instructorTakeaway: 'Demo the 4-stage boot chain first, then have students run pwd, mkdir labs, uname -a, and journalctl -xe in under 5 minutes.',
  },
  'week-2': {
    weekId: 'week-2',
    tagline: 'Inside the Linux Kernel, dynamic modules, and Bash automation',
    diagramType: 'kernel-shell',
    what: 'Linux separates privileged Kernel Space (hardware & drivers) from safe User Space (shells & apps). Kernel modules load drivers on demand, while Bash scripts automate repetitive admin commands.',
    why: 'Instead of rebooting to add hardware support or manually checking disk space every hour, admins load modules live and automate checks with 10-line shell scripts.',
    when: [
      'Loading a missing storage, USB, or network driver without rebooting a live server',
      'Switching shells (Bash vs. Zsh) or inspecting running kernel drivers',
      'Automating hourly backups, uptime alerts, or disk-usage warnings',
    ],
    where: [
      { location: '/lib/modules/', role: 'Kernel driver files loaded via modprobe' },
      { location: '/bin/bash & /bin/zsh', role: 'Command-line shell interpreters in User Space' },
      { location: '#!/bin/bash', role: 'Shebang at line 1 of every executable shell script' },
    ],
    howSteps: [
      {
        title: 'Inspect active kernel drivers',
        action: 'List every driver currently loaded in kernel memory.',
        command: 'lsmod',
        outcome: 'Shows loaded modules like ext4, overlay, and nf_tables.',
      },
      {
        title: 'Load a module dynamically',
        action: 'Insert the vfat filesystem driver without rebooting.',
        command: 'sudo modprobe vfat',
        outcome: 'Kernel loads vfat and resolves dependencies automatically.',
      },
      {
        title: 'Grant execute rights & run script',
        action: 'Make hello.sh executable and launch it from the current folder.',
        command: 'chmod +x hello.sh && ./hello.sh',
        outcome: 'Executes the Bash script cleanly in User Space.',
      },
      {
        title: 'Check uptime for monitoring scripts',
        action: 'Query how long the server has been running since last boot.',
        command: 'uptime',
        outcome: 'Outputs uptime and 1/5/15-minute CPU load averages.',
      },
    ],
    commonPitfall: 'Forgetting "chmod +x script.sh" or omitting "./" before the script name causes "Permission denied" or "command not found".',
    instructorTakeaway: 'Emphasize the Kernel vs. User boundary visually—then show how a 5-line Bash script eliminates manual repetitive checks.',
  },
  'week-3': {
    weekId: 'week-3',
    tagline: 'Mastering the directory tree, 4-2-1 permissions, ACLs, and mounts',
    diagramType: 'filesystem-perms',
    what: 'Linux organizes everything under one root tree (/) and protects every file using Owner, Group, and Others permissions (r=4, w=2, x=1) plus fine-grained Access Control Lists (ACLs).',
    why: 'One sloppy "chmod 777" lets anyone delete critical logs or read secrets. Proper permissions and ACLs keep shared team servers safe.',
    when: [
      'Setting up a shared project folder where only team members can write',
      'Granting one extra developer access via setfacl without changing group ownership',
      'Formatting and mounting a newly attached hard drive onto /mnt/data',
    ],
    where: [
      { location: '/etc, /var/log, /home, /bin', role: 'Core Linux directory hierarchy under root (/)' },
      { location: 'r=4, w=2, x=1', role: 'Octal permission math (e.g. 750 = rwxr-x---)' },
      { location: '/mnt/data', role: 'Standard mount point for attaching extra partitions' },
    ],
    howSteps: [
      {
        title: 'Map the folder tree',
        action: 'Visualize nested directories and files at a glance.',
        command: 'tree',
        outcome: 'Displays the clean folder hierarchy under your workspace.',
      },
      {
        title: 'Lock down file permissions (750)',
        action: 'Give Owner rwx (7), Group r-x (5), and block Others (0).',
        command: 'chmod 750 file.txt',
        outcome: 'Changes file.txt to -rwxr-x--- so outsiders have zero access.',
      },
      {
        title: 'Add fine-grained ACL access',
        action: 'Allow user1 full rwx access to project_dir without changing its group.',
        command: 'setfacl -m u:user1:rwx project_dir',
        outcome: 'Appends an ACL entry (shown as a "+" in ls -l).',
      },
      {
        title: 'Mount an extra drive',
        action: 'Attach partition /dev/sdb1 into the directory tree at /mnt/data.',
        command: 'sudo mount /dev/sdb1 /mnt/data',
        outcome: 'Files on /dev/sdb1 become immediately accessible under /mnt/data.',
      },
    ],
    commonPitfall: 'Never use "chmod 777" to fix permission errors—always calculate the exact minimum rights (like 750 or 640).',
    instructorTakeaway: 'Walk through the 4-2-1 math once on screen (7=4+2+1, 5=4+1, 0=none); students grasp chmod permanently once they see the three digits.',
  },
  'week-4': {
    weekId: 'week-4',
    tagline: 'Onboarding users, team groups, sudo privileges, and password policies',
    diagramType: 'users-groups',
    what: 'Multi-user Linux servers isolate every person into their own user account, bundle roles into groups, grant controlled admin rights via sudo, and enforce security rules through PAM and auditd.',
    why: 'Sharing the root password makes it impossible to know who broke a server. Separate accounts + groups + password expiry enforce accountability and least privilege.',
    when: [
      'Onboarding a new developer or intern onto a company server',
      'Creating a restricted group like "developers" or "devteam" for shared files',
      'Enforcing 60- or 90-day password expiration and auditing unauthorized logins',
    ],
    where: [
      { location: '/etc/passwd & /etc/shadow', role: 'User account list & encrypted password hashes' },
      { location: '/etc/group & /etc/sudoers', role: 'Team group memberships & admin privilege rules' },
      { location: '/etc/pam.d/ & auditd', role: 'Login policy enforcement & security audit trail' },
    ],
    howSteps: [
      {
        title: 'Create the user account',
        action: 'Register new employee "ravi" on the Linux system.',
        command: 'sudo useradd ravi',
        outcome: 'Adds ravi to /etc/passwd with a unique UID.',
      },
      {
        title: 'Activate with a password',
        action: 'Assign a login password so the account is unlocked.',
        command: 'sudo passwd ravi',
        outcome: 'Stores hashed password safely in /etc/shadow.',
      },
      {
        title: 'Assign team group safely (-aG)',
        action: 'Append ravi to the developers group without wiping existing groups.',
        command: 'sudo usermod -aG developers ravi',
        outcome: 'ravi inherits shared group access cleanly.',
      },
      {
        title: 'Enforce password aging',
        action: 'Require ravi to rotate their password every 60 days.',
        command: 'sudo chage -M 60 ravi',
        outcome: 'Updates maximum password age policy to 60 days.',
      },
    ],
    commonPitfall: 'Running "usermod -G" without "-a" (append) wipes out all of the user’s previous groups—including sudo access!',
    instructorTakeaway: 'Highlight the "-aG" flag strongly: it is one of the most tested Linux exam details and a classic real-world mistake.',
  },
  'week-5': {
    weekId: 'week-5',
    tagline: 'Tracking CPU/RAM hogs, tuning process priority, and stopping runaway tasks',
    diagramType: 'process-lifecycle',
    what: 'When you launch a program, Linux creates a Process with a PID and tracks its lifecycle (Ready → Running → Waiting → Terminated) inside a Process Control Block (PCB).',
    why: 'A single runaway script can peg CPU at 100% and freeze an entire production server. Admins diagnose, throttle with renice, or cleanly kill it without rebooting.',
    when: [
      'A server suddenly slows down and you need to identify the top CPU or RAM hog',
      'Lowering priority of a heavy batch job so web requests stay fast',
      'Stopping a frozen process safely with SIGTERM before resorting to SIGKILL (-9)',
    ],
    where: [
      { location: 'PID & PCB (Kernel RAM)', role: 'Unique process ID and state table managed by the kernel' },
      { location: 'Nice Scale (-20 to +19)', role: '-20 is highest priority; +19 is lowest ("nicest")' },
      { location: 'Signals: SIGTERM vs SIGKILL', role: 'kill <pid> asks politely; kill -9 forces instant exit' },
    ],
    howSteps: [
      {
        title: 'Spot the CPU hog live',
        action: 'Open the live process monitor to inspect CPU load.',
        command: 'top',
        outcome: 'Reveals PID 1450 (python3 heavy_job.py) consuming 84% CPU.',
      },
      {
        title: 'Rank processes by memory',
        action: 'Sort every active process from highest to lowest RAM usage.',
        command: 'ps aux --sort=-%mem',
        outcome: 'Places memory-heavy services like mysqld right at the top.',
      },
      {
        title: 'Throttle CPU priority',
        action: 'Raise PID 1450 nice value to +10 so critical apps go first.',
        command: 'renice 10 -p 1450',
        outcome: 'Drops heavy_job.py CPU greed without terminating it.',
      },
      {
        title: 'Terminate runaway process',
        action: 'Stop PID 1450 cleanly using its Process ID.',
        command: 'kill 1450',
        outcome: 'Sends SIGTERM and frees up server CPU immediately.',
      },
    ],
    commonPitfall: 'Confusing nice numbers: higher positive numbers (+10, +19) mean LOWER priority, while negative numbers (-10, -20) mean HIGHER priority.',
    instructorTakeaway: 'Remind students: always try renice or regular kill first—rebooting a production Linux server is the last resort.',
  },
  'week-6': {
    weekId: 'week-6',
    tagline: 'Hands-free recurring automation with cron, one-time jobs, and IPC pipes',
    diagramType: 'cron-ipc',
    what: 'Job schedulers run scripts automatically while you sleep—cron handles repeating schedules using 5 time fields, "at" runs one-time tasks, and IPC (named pipes) lets processes exchange live data.',
    why: 'Humans forget nightly backups and log cleanups; cron never forgets. Meanwhile, IPC mechanisms connect independent microservices and scripts cleanly.',
    when: [
      'Running hourly disk checks, midnight email reports, or weekly database backups',
      'Scheduling a one-time maintenance script at 2:00 AM tonight with "at"',
      'Streaming output from one running script straight into another via a named pipe (mkfifo)',
    ],
    where: [
      { location: '* * * * * (Min Hr Day Mon Wkd)', role: 'The 5-field cron timing syntax (e.g. 0 0 * * * = midnight)' },
      { location: '/var/spool/cron/', role: 'Where Linux stores per-user crontab schedules' },
      { location: 'Named Pipe (FIFO)', role: 'Special filesystem endpoint linking two running processes' },
    ],
    howSteps: [
      {
        title: 'Inspect scheduled cron jobs',
        action: 'List all recurring tasks currently registered for your user.',
        command: 'crontab -l',
        outcome: 'Shows the hourly disk_monitor.sh schedule (0 * * * *).',
      },
      {
        title: 'Add a midnight automation job',
        action: 'Open crontab editor to schedule the daily midnight report.',
        command: 'crontab -e',
        outcome: 'Registers "0 0 * * * /usr/local/bin/daily_report.sh".',
      },
      {
        title: 'Queue a one-time job',
        action: 'Schedule a task to execute once in 5 minutes using at.',
        command: 'at now + 5 minutes',
        outcome: 'Adds a single-run job that auto-clears after finishing.',
      },
      {
        title: 'Create a named pipe for IPC',
        action: 'Build a FIFO pipe so two processes can pass messages.',
        command: 'mkfifo mypipe',
        outcome: 'Creates mypipe for real-time inter-process streaming.',
      },
    ],
    commonPitfall: 'Cron runs with a minimal PATH—always write full absolute paths like /home/student/backup.sh inside crontab entries.',
    instructorTakeaway: 'Decode the 5 stars left-to-right (Minute → Hour → Day → Month → Weekday) with two quick examples: hourly (0 * * * *) vs midnight (0 0 * * *).',
  },
  'week-7': {
    weekId: 'week-7',
    tagline: 'Understanding RAM, Linux page cache, virtual memory, and swap tuning',
    diagramType: 'memory-swap',
    what: 'Linux manages physical RAM aggressively by caching frequent files in unused memory and overflowing inactive memory pages onto Swap space on disk when RAM fills up.',
    why: 'Misreading "free" RAM causes false alarms, while missing swap or heavy paging ("thrashing") makes web apps crawl to a halt.',
    when: [
      'A web app slows down and you need to check for memory leaks or OOM pressure',
      'Verifying whether Linux is actively swapping pages to disk (high si/so in vmstat)',
      'Checking, enabling, or resizing server swap files cleanly',
    ],
    where: [
      { location: 'Physical RAM (Active + Buff/Cache)', role: 'Fast memory; cache is instantly reclaimed when apps need it' },
      { location: '/swapfile or Swap Partition', role: 'Disk-backed overflow memory managed by swapon/swapoff' },
      { location: 'free -m & vmstat', role: 'Primary diagnostic probes for RAM & paging behavior' },
    ],
    howSteps: [
      {
        title: 'Check RAM in megabytes',
        action: 'Inspect total, used, cache, and available memory.',
        command: 'free -m',
        outcome: 'Reveals 4842 MiB available (always trust "available", not "free").',
      },
      {
        title: 'Check paging & CPU waits',
        action: 'Monitor swap-in (si), swap-out (so), and CPU idle time.',
        command: 'vmstat',
        outcome: 'Confirms si=0 and so=0—no memory thrashing occurring.',
      },
      {
        title: 'Audit active swap devices',
        action: 'Display configured swap files, sizes, and priorities.',
        command: 'swapon -s',
        outcome: 'Shows /swapfile (2 GB) active and ready for overflow.',
      },
      {
        title: 'Toggle or verify swap',
        action: 'Know how to activate or deactivate swap safely during tuning.',
        command: 'sudo swapon /swapfile',
        outcome: 'Ensures swap overflow protection is active.',
      },
    ],
    commonPitfall: 'Panicking when "free" RAM looks small! Linux intentionally puts unused RAM into disk cache—look at the "available" column instead.',
    instructorTakeaway: 'Point directly at the "available" column in free -m vs "buff/cache"—that single insight separates beginners from real Linux admins.',
  },
  'week-8': {
    weekId: 'week-8',
    tagline: 'Expanding live storage with LVM, protecting disks with RAID 1, and checking I/O',
    diagramType: 'lvm-raid',
    what: 'Logical Volume Manager (LVM) combines physical drives into flexible pools that grow without wiping data, while RAID 1 mirrors identical copies across two disks to survive drive failure.',
    why: 'Databases always grow and hard drives eventually fail. LVM lets you expand storage online, and RAID 1 keeps the server running even when a disk dies.',
    when: [
      'A database server hits 90% disk usage and needs online storage expansion',
      'Building disk redundancy (RAID 1) so one broken drive causes zero downtime',
      'Finding which folder or process is consuming all disk space or write I/O',
    ],
    where: [
      { location: '/dev/sda, /dev/sdb', role: 'Raw block storage devices in Linux' },
      { location: 'PV → VG → LV (LVM Layers)', role: 'Physical Volume → Volume Group → Logical Volume' },
      { location: 'RAID 1 (/dev/md0)', role: 'Mirrored disk array for automatic hardware redundancy' },
    ],
    howSteps: [
      {
        title: 'Check mounted disk usage',
        action: 'View free and used space in gigabytes across all partitions.',
        command: 'df -h',
        outcome: 'Shows / at 40% and /home at 42% capacity.',
      },
      {
        title: 'Initialize Physical Volume',
        action: 'Prepare spare drive /dev/sdb for LVM management.',
        command: 'sudo pvcreate /dev/sdb',
        outcome: 'Marks /dev/sdb as an LVM Physical Volume (Step 1).',
      },
      {
        title: 'Create Volume Group pool',
        action: 'Combine /dev/sdb into a storage pool named vg_data.',
        command: 'sudo vgcreate vg_data /dev/sdb',
        outcome: 'Creates vg_data ready to allocate or extend logical volumes.',
      },
      {
        title: 'Monitor real-time disk I/O',
        action: 'Identify which server daemon is saturating disk writes.',
        command: 'sudo iotop',
        outcome: 'Highlights mysqld writing 390 KB/s to storage.',
      },
    ],
    commonPitfall: 'Mixing up df and du: df checks whole mounted disks/partitions, while du calculates the size of a specific folder.',
    instructorTakeaway: 'Draw the 3-step LVM chain (pvcreate → vgcreate → lvcreate/lvextend) and contrast RAID 0 (speed, no safety) vs RAID 1 (mirror safety).',
  },
  'week-9': {
    weekId: 'week-9',
    tagline: 'Installing trusted software, resolving dependencies, and managing repositories',
    diagramType: 'packages-deps',
    what: 'Package managers (APT on Ubuntu/Debian, DNF/RPM on RHEL) fetch pre-compiled binary software from signed repositories and automatically wire up every shared library dependency.',
    why: 'Manually downloading installers off random websites breaks security and causes "dependency hell". Package managers keep entire fleets patched with one command.',
    when: [
      'Installing developer runtimes (like Python 3.10) or server software (Nginx, MySQL)',
      'Auditing every installed package version during a security review',
      'Repairing a half-finished install with broken dependencies',
    ],
    where: [
      { location: '/etc/apt/sources.list', role: 'Trusted software repository URLs for Ubuntu/Debian' },
      { location: 'dpkg (.deb) vs rpm (.rpm)', role: 'Low-level binary package tools on Debian vs RHEL' },
      { location: 'apt update → apt install', role: 'Two-step refresh and install workflow' },
    ],
    howSteps: [
      {
        title: 'Audit installed packages',
        action: 'List software currently installed on the server.',
        command: 'dpkg -l',
        outcome: 'Displays every installed package name and version.',
      },
      {
        title: 'Refresh repository catalog',
        action: 'Pull the newest package index and security update list.',
        command: 'sudo apt update',
        outcome: 'Syncs local package index with Ubuntu repositories.',
      },
      {
        title: 'Install Python 3.10 cleanly',
        action: 'Download and configure python3.10 plus required libraries.',
        command: 'sudo apt install python3.10',
        outcome: 'Installs python3.10 cleanly with zero dependency conflicts.',
      },
      {
        title: 'Repair broken dependencies',
        action: 'Run APT’s built-in dependency resolver check.',
        command: 'sudo apt --fix-broken install',
        outcome: 'Verifies and repairs any missing shared libraries.',
      },
    ],
    commonPitfall: 'Running "apt install" without running "apt update" first often fails with 404 errors or installs outdated versions.',
    instructorTakeaway: 'Clarify "apt update" (refreshes the menu) vs "apt upgrade" (actually installs newer versions)—students mix those two up constantly!',
  },
  'week-10': {
    weekId: 'week-10',
    tagline: 'IP routing, connectivity troubleshooting, and locking down ports with UFW',
    diagramType: 'network-firewall',
    what: 'Linux networking connects interfaces (IP, Subnet, Gateway, DNS) to the internet, while host firewalls (UFW / iptables / firewalld) act as a bouncer blocking every port except the ones you explicitly allow.',
    why: 'Any open database or admin port on a public IP gets scanned by bots within minutes. Clean firewall rules cut your attack surface down to only SSH, HTTP, and HTTPS.',
    when: [
      'Checking a server’s IP address and default gateway after network changes',
      'Diagnosing whether a connection drop is local, at the router, or remote',
      'Hardening a web server so only ports 22, 80, and 443 accept incoming traffic',
    ],
    where: [
      { location: 'eth0 (192.168.1.20/24)', role: 'Server network interface & default gateway route' },
      { location: 'Ports 22, 80, 443', role: 'SSH (22), HTTP (80), HTTPS (443)' },
      { location: 'UFW / iptables', role: 'Kernel packet filtering gatekeeper' },
    ],
    howSteps: [
      {
        title: 'Inspect IP & routing',
        action: 'Check active network interfaces and assigned IP addresses.',
        command: 'ip a',
        outcome: 'Confirms eth0 is UP with IP 192.168.1.20/24.',
      },
      {
        title: 'Verify connectivity',
        action: 'Send ICMP echo packets to test outbound routing.',
        command: 'ping 8.8.8.8',
        outcome: '0% packet loss proves gateway and internet access work.',
      },
      {
        title: 'Allow SSH & HTTP first',
        action: 'Permit remote SSH (22) and web HTTP (80) before activating the firewall.',
        command: 'sudo ufw allow ssh && sudo ufw allow 80',
        outcome: 'Registers explicit ALLOW rules for ports 22 and 80.',
      },
      {
        title: 'Activate UFW firewall',
        action: 'Enable UFW to drop all other unsolicited incoming ports.',
        command: 'sudo ufw enable',
        outcome: 'Firewall is active and persists automatically across reboots.',
      },
    ],
    commonPitfall: 'NEVER run "sudo ufw enable" before "sudo ufw allow ssh" on a remote cloud VM—you will immediately lock yourself out!',
    instructorTakeaway: 'Repeat the Golden Firewall Rule twice: "Allow SSH first, enable UFW second." Demo live ping + Ctrl+C interruption if time permits.',
  },
  'week-11': {
    weekId: 'week-11',
    tagline: 'Deploying Nginx web servers, managing services, and backing up databases',
    diagramType: 'web-db-stack',
    what: 'A production Linux web stack pairs a fast HTTP/HTTPS server (Nginx or Apache) managed by systemd with a relational database (MySQL or PostgreSQL) protected by SSL/TLS and logical SQL dumps.',
    why: 'Knowing how to validate configs before reloading and safely dump live databases prevents catastrophic site outages and corrupted backups.',
    when: [
      'Deploying a company website or reverse proxy/load balancer with Nginx',
      'Checking whether a web or database daemon crashed with systemctl',
      'Exporting a clean MySQL or PostgreSQL backup before an upgrade',
    ],
    where: [
      { location: '/etc/nginx/nginx.conf', role: 'Nginx virtual hosts, SSL & load-balancer config' },
      { location: '/var/www/html/', role: 'Default web root serving HTML/static files' },
      { location: 'Port 80/443 → Port 3306', role: 'Public web layer talking to private local MySQL' },
    ],
    howSteps: [
      {
        title: 'Install Nginx web server',
        action: 'Install Nginx via APT package manager.',
        command: 'sudo apt install nginx',
        outcome: 'Installs Nginx and activates its default web root.',
      },
      {
        title: 'Validate config syntax safely',
        action: 'Test nginx.conf for typos before reloading live traffic.',
        command: 'sudo nginx -t',
        outcome: 'Confirms configuration syntax is valid with zero downtime.',
      },
      {
        title: 'Verify systemd service health',
        action: 'Check that nginx.service is active and running.',
        command: 'sudo systemctl status nginx',
        outcome: 'Reports ● nginx.service — active (running).',
      },
      {
        title: 'Dump database cleanly',
        action: 'Export the MySQL database into a portable SQL backup file.',
        command: 'mysqldump -u root appdb > db.sql',
        outcome: 'Creates a consistent SQL snapshot without corrupting tables.',
      },
    ],
    commonPitfall: 'Restarting Nginx after editing a config without running "nginx -t" first can crash the entire website on a single missing semicolon.',
    instructorTakeaway: 'Contrast Apache (.htaccess flexibility) vs Nginx (event-driven concurrency & load balancing), and stress "test config before reload".',
  },
  'week-12': {
    weekId: 'week-12',
    tagline: 'Passwordless SSH keys, encrypted transfers, and fast incremental backups',
    diagramType: 'ssh-backup',
    what: 'SSH key pairs replace guessable passwords with cryptographic identity, while tar, scp, and rsync bundle, encrypt, and incrementally sync critical data off-server.',
    why: 'Servers crash, disks die, and ransomware hits—reliable off-server backups plus SSH key auth are your ultimate disaster recovery safety net.',
    when: [
      'Setting up secure remote login for developers without sharing passwords',
      'Packaging a project directory into a compressed .tar.gz snapshot',
      'Transferring backups securely over SSH (scp) or syncing only changed files (rsync)',
    ],
    where: [
      { location: '~/.ssh/id_ed25519 (.pub)', role: 'Private key (never share) & Public key (copy to server)' },
      { location: 'tar -czvf', role: 'Create + gzip compress + verbose + archive filename' },
      { location: 'scp & rsync -avz', role: 'Encrypted single transfer vs smart incremental sync' },
    ],
    howSteps: [
      {
        title: 'Generate SSH key pair',
        action: 'Create a modern ed25519 private/public key pair.',
        command: 'ssh-keygen',
        outcome: 'Saves private key locally and .pub key ready for ssh-copy-id.',
      },
      {
        title: 'Archive & compress folder',
        action: 'Bundle project_dir into a single compressed backup.tar.gz.',
        command: 'tar -czvf backup.tar.gz project_dir',
        outcome: 'Produces a compact portable archive ready for transfer.',
      },
      {
        title: 'Copy backup over SSH',
        action: 'Send the archive securely to a remote backup host.',
        command: 'scp backup.tar.gz student@192.168.1.50:/backups',
        outcome: 'Encrypts the file in transit over port 22.',
      },
      {
        title: 'Sync incrementally with rsync',
        action: 'Mirror project_dir while transferring only changed files.',
        command: 'rsync -avz project_dir /mnt/data',
        outcome: 'Saves bandwidth and time on recurring nightly backups.',
      },
    ],
    commonPitfall: 'NEVER copy or commit your private key (~/.ssh/id_ed25519)—only the .pub public key ever leaves your machine.',
    instructorTakeaway: 'Help students memorize tar -czvf as "Create, Zip, Verbose, File" and explain why rsync beats cp for nightly cron backups.',
  },
  'week-13': {
    weekId: 'week-13',
    tagline: 'Detecting intruders in logs, blocking brute-force with Fail2Ban, and SELinux',
    diagramType: 'security-hardening',
    what: 'Security hardening layers active log monitoring (auth.log, last, auditd), automated intrusion blocking (Fail2Ban), and kernel-level Mandatory Access Control (SELinux / AppArmor).',
    why: 'Security is never a single lock. Defense-in-depth detects attacks early, bans brute-force bots automatically, and contains any compromised service.',
    when: [
      'A server experiences hundreds of failed SSH password guesses from unknown IPs',
      'Investigating who logged in recently after suspicious activity',
      'Verifying that Fail2Ban jails and SELinux/AppArmor enforcement are active',
    ],
    where: [
      { location: '/var/log/auth.log', role: 'Records every successful and failed SSH/sudo login' },
      { location: '/etc/fail2ban/jail.local', role: 'Rules defining maxretry & automatic IP ban duration' },
      { location: 'SELinux / AppArmor', role: 'Kernel policy boundaries confining each daemon' },
    ],
    howSteps: [
      {
        title: 'Hunt failed login attempts',
        action: 'Filter authentication logs for repeated failed passwords.',
        command: 'grep Failed /var/log/auth.log',
        outcome: 'Exposes brute-force attempts from attacker IP 192.168.1.99.',
      },
      {
        title: 'Audit login history',
        action: 'Check recent successful sessions and server reboots.',
        command: 'last',
        outcome: 'Confirms no unauthorized user actually logged in.',
      },
      {
        title: 'Inspect Fail2Ban SSH jail',
        action: 'Check failed counts and banned attacker IPs in Fail2Ban.',
        command: 'sudo fail2ban-client status sshd',
        outcome: 'Confirms 192.168.1.99 is automatically banned.',
      },
      {
        title: 'Verify SELinux enforcement',
        action: 'Confirm kernel-level Mandatory Access Control is active.',
        command: 'getenforce',
        outcome: 'Returns "Enforcing" for full defense-in-depth.',
      },
    ],
    commonPitfall: 'Turning SELinux off completely to debug an app error removes your strongest kernel safety net—check audit logs instead.',
    instructorTakeaway: 'Walk through the attack-to-defense loop: Bot guesses passwords → auth.log records it → Fail2Ban bans the IP → SELinux guards the rest.',
  },
  capstone: {
    weekId: 'capstone',
    tagline: 'End-to-end 50-Mark CIE Practical Server Blueprint',
    diagramType: 'cie-capstone',
    what: 'The official 25CS41I CIE Practical Exam combines everything you learned—creating a team group and users, locking down /project with 770 + ACLs, verifying automated cron disk alerts, and auditing system resources.',
    why: 'Real sysadmin work is never one isolated command. This capstone rehearses the exact multi-step setup graded out of 50 marks (5 rubric areas × 10 marks each).',
    when: [
      'Preparing for the 180-minute CIE-2 or CIE-4 Practice Test',
      'Reviewing how Users, Permissions, ACLs, Scripting, Cron, and Memory fit together',
      'Practicing clean command sequencing under exam time pressure',
    ],
    where: [
      { location: 'devteam + alice', role: 'Group & developer user onboarding (10 marks)' },
      { location: '/project (770) & /project/code (ACL)', role: 'Group ownership + fine-grained ACL security (10 marks)' },
      { location: 'crontab -l & free -m', role: 'Hourly disk alert automation + resource tuning (20 marks)' },
    ],
    howSteps: [
      {
        title: 'Create devteam & user alice',
        action: 'Build the group first, create alice, and append alice to devteam.',
        command: 'sudo groupadd devteam && sudo useradd alice && sudo usermod -aG devteam alice',
        outcome: 'Team identity and membership ready.',
      },
      {
        title: 'Create /project/code hierarchy',
        action: 'Create both parent and child directories cleanly in one step.',
        command: 'sudo mkdir -p /project/code',
        outcome: 'Builds /project and /project/code.',
      },
      {
        title: 'Apply devteam ownership & 770',
        action: 'Assign group owner devteam and block non-members with 770.',
        command: 'sudo chown :devteam /project && sudo chmod 770 /project',
        outcome: 'Locks /project strictly to owner and devteam.',
      },
      {
        title: 'Grant alice ACL & verify cron/RAM',
        action: 'Give alice rwx ACL on /project/code and verify cron + memory.',
        command: 'sudo setfacl -m u:alice:rwx /project/code && crontab -l && free -m',
        outcome: 'Completes all core CIE Practical verification checks!',
      },
    ],
    commonPitfall: 'Trying to run chown :devteam before creating the devteam group, or forgetting "-p" when creating /project/code.',
    instructorTakeaway: 'Use this 10-minute walkthrough right before the CIE Practice Exam so students memorize the clean 4-stage execution sequence.',
  },
};
