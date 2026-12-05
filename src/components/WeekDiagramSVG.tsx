import React from 'react';
import { WeekVisualBrief } from '../data/visualBriefData';

interface WeekDiagramSVGProps {
  type: WeekVisualBrief['diagramType'];
  activeStage: number; // 0 = What/Why, 1 = When/Where, 2 = How Workflow, 3 = Lab Launch
  activeStepIndex: number; // 0..3 highlighted step when in workflow stage
  onSelectStep?: (stepIdx: number) => void;
}

const NODE_BASE =
  'transition-all duration-300 cursor-pointer';

export const WeekDiagramSVG: React.FC<WeekDiagramSVGProps> = ({
  type,
  activeStage,
  activeStepIndex,
  onSelectStep,
}) => {
  const isHighlighted = (idx: number) => {
    if (activeStage === 2) return activeStepIndex === idx;
    if (activeStage === 0) return idx === 0 || idx === 1;
    if (activeStage === 1) return idx === 1 || idx === 2;
    return true;
  };

  const boxFill = (idx: number, accent = '#0284C7') =>
    isHighlighted(idx) ? '#0F172A' : '#1E293B';

  const boxStroke = (idx: number, accent = '#38BDF8') =>
    isHighlighted(idx) ? accent : '#334155';

  const strokeWidth = (idx: number) => (isHighlighted(idx) ? 2.2 : 1.2);

  const renderPipeline = (
    nodes: { label: string; sub: string; cmd: string; accent?: string }[],
    headerNote: string
  ) => {
    const startX = 28;
    const gap = 18;
    const width = 148;
    const y = 96;
    const height = 104;

    return (
      <svg
        viewBox="0 0 696 290"
        className="w-full h-auto select-none"
        role="img"
        aria-label={headerNote}
      >
        <defs>
          <marker
            id="arrow-sky"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
          </marker>
          <marker
            id="arrow-muted"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
          </marker>
        </defs>

        {/* Subtle technical grid */}
        <pattern id="grid-dots" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#1E293B" />
        </pattern>
        <rect width="696" height="290" rx="12" fill="#0B1220" />
        <rect width="696" height="290" rx="12" fill="url(#grid-dots)" />

        <text x="28" y="38" fill="#94A3B8" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600">
          {headerNote}
        </text>
        <text x="668" y="38" textAnchor="end" fill="#64748B" fontSize="11" fontFamily="JetBrains Mono, monospace">
          Click any stage to inspect
        </text>

        {nodes.map((node, i) => {
          const x = startX + i * (width + gap);
          const active = isHighlighted(i);
          const accent = node.accent || '#38BDF8';
          return (
            <g
              key={node.label}
              className={NODE_BASE}
              onClick={() => onSelectStep?.(i)}
            >
              {/* Connecting arrow to next node */}
              {i < nodes.length - 1 && (
                <line
                  x1={x + width + 2}
                  y1={y + height / 2}
                  x2={x + width + gap - 4}
                  y2={y + height / 2}
                  stroke={active ? '#38BDF8' : '#475569'}
                  strokeWidth={active ? 2 : 1.5}
                  markerEnd={active ? 'url(#arrow-sky)' : 'url(#arrow-muted)'}
                />
              )}

              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                rx="10"
                fill={boxFill(i)}
                stroke={boxStroke(i, accent)}
                strokeWidth={strokeWidth(i)}
              />

              {/* Step index */}
              <text
                x={x + 14}
                y={y + 24}
                fill={active ? accent : '#64748B'}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
              >
                0{i + 1}
              </text>

              {/* Node title */}
              <text
                x={x + 14}
                y={y + 48}
                fill={active ? '#F8FAFC' : '#CBD5E1'}
                fontSize="13.5"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="700"
              >
                {node.label}
              </text>

              {/* Node subtitle */}
              <text
                x={x + 14}
                y={y + 68}
                fill="#94A3B8"
                fontSize="11"
                fontFamily="DM Sans, sans-serif"
              >
                {node.sub}
              </text>

              {/* Command chip inside node */}
              <rect
                x={x + 12}
                y={y + 78}
                width={width - 24}
                height={18}
                rx="4"
                fill="#020617"
              />
              <text
                x={x + 18}
                y={y + 90}
                fill={active ? '#34D399' : '#64748B'}
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {node.cmd}
              </text>
            </g>
          );
        })}

        {/* Bottom flow summary track */}
        <line x1="28" y1="242" x2="668" y2="242" stroke="#1E293B" strokeWidth="1.5" />
        {nodes.map((node, i) => {
          const cx = startX + i * (width + gap) + width / 2;
          const active = isHighlighted(i);
          return (
            <g key={`dot-${node.label}`} onClick={() => onSelectStep?.(i)} className="cursor-pointer">
              <circle
                cx={cx}
                cy={242}
                r={active ? 6 : 4}
                fill={active ? '#38BDF8' : '#334155'}
              />
              <text
                x={cx}
                y={266}
                textAnchor="middle"
                fill={active ? '#E2E8F0' : '#64748B'}
                fontSize="10.5"
                fontFamily="DM Sans, sans-serif"
                fontWeight={active ? '600' : '400'}
              >
                Step {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  // Bespoke visual for Week 3: Permissions 4-2-1 Bit Architecture + Directory Tree
  if (type === 'filesystem-perms') {
    const groups = [
      { title: 'Owner (u)', octal: '7', bits: 'r w x', calc: '4 + 2 + 1', color: '#38BDF8' },
      { title: 'Group (g)', octal: '5', bits: 'r - x', calc: '4 + 0 + 1', color: '#34D399' },
      { title: 'Others (o)', octal: '0', bits: '- - -', calc: '0 + 0 + 0', color: '#F59E0B' },
    ];
    return (
      <svg viewBox="0 0 696 290" className="w-full h-auto select-none" role="img" aria-label="Linux file hierarchy and 750 permission diagram">
        <rect width="696" height="290" rx="12" fill="#0B1220" />
        <text x="28" y="34" fill="#94A3B8" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600">
          Linux Directory Tree (/) &amp; Permission Math (chmod 750 + ACL)
        </text>

        {/* Left: Mini Root Tree */}
        <g onClick={() => onSelectStep?.(0)} className="cursor-pointer">
          <rect
            x="28"
            y="54"
            width="206"
            height="208"
            rx="10"
            fill={boxFill(0)}
            stroke={boxStroke(0, '#38BDF8')}
            strokeWidth={strokeWidth(0)}
          />
          <text x="44" y="78" fill="#38BDF8" fontSize="13" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            / (root)
          </text>
          {[
            { p: '├── /etc', d: 'Configs' },
            { p: '├── /var/log', d: 'System logs' },
            { p: '├── /home', d: 'User files' },
            { p: '├── /bin', d: 'Core cmds' },
            { p: '└── /mnt/data', d: 'Mounts' },
          ].map((row, idx) => (
            <g key={row.p}>
              <text x="44" y={108 + idx * 28} fill="#E2E8F0" fontSize="11.5" fontFamily="JetBrains Mono, monospace">
                {row.p}
              </text>
              <text x="150" y={108 + idx * 28} fill="#64748B" fontSize="10.5" fontFamily="DM Sans, sans-serif">
                {row.d}
              </text>
            </g>
          ))}
        </g>

        {/* Right Top: Octal 7 5 0 breakdown */}
        <g onClick={() => onSelectStep?.(1)} className="cursor-pointer">
          <rect
            x="254"
            y="54"
            width="414"
            height="126"
            rx="10"
            fill={boxFill(1)}
            stroke={boxStroke(1, '#34D399')}
            strokeWidth={strokeWidth(1)}
          />
          <text x="272" y="78" fill="#F8FAFC" fontSize="12.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            chmod 750 file.txt — Octal Permission Breakdown
          </text>
          {groups.map((g, i) => {
            const gx = 272 + i * 130;
            return (
              <g key={g.title}>
                <rect x={gx} y="90" width="118" height="74" rx="8" fill="#020617" stroke="#1E293B" />
                <text x={gx + 10} y="108" fill="#94A3B8" fontSize="10.5" fontFamily="DM Sans, sans-serif">
                  {g.title}
                </text>
                <text x={gx + 10} y="134" fill={g.color} fontSize="20" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                  {g.octal}
                </text>
                <text x={gx + 36} y="132" fill="#E2E8F0" fontSize="12" fontFamily="JetBrains Mono, monospace">
                  {g.bits}
                </text>
                <text x={gx + 10} y="153" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  {g.calc}
                </text>
              </g>
            );
          })}
        </g>

        {/* Right Bottom: ACL + Mount cards */}
        <g onClick={() => onSelectStep?.(2)} className="cursor-pointer">
          <rect
            x="254"
            y="194"
            width="202"
            height="68"
            rx="10"
            fill={boxFill(2)}
            stroke={boxStroke(2, '#A78BFA')}
            strokeWidth={strokeWidth(2)}
          />
          <text x="270" y="217" fill="#E2E8F0" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            Fine-Grained ACL (+)
          </text>
          <text x="270" y="236" fill="#34D399" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
            setfacl -m u:user1:rwx
          </text>
          <text x="270" y="252" fill="#94A3B8" fontSize="10" fontFamily="DM Sans, sans-serif">
            Extra access for one user
          </text>
        </g>

        <g onClick={() => onSelectStep?.(3)} className="cursor-pointer">
          <rect
            x="468"
            y="194"
            width="200"
            height="68"
            rx="10"
            fill={boxFill(3)}
            stroke={boxStroke(3, '#38BDF8')}
            strokeWidth={strokeWidth(3)}
          />
          <text x="484" y="217" fill="#E2E8F0" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            Mount Disk Partition
          </text>
          <text x="484" y="236" fill="#38BDF8" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
            mount /dev/sdb1 /mnt/data
          </text>
          <text x="484" y="252" fill="#94A3B8" fontSize="10" fontFamily="DM Sans, sans-serif">
            Attach ext4/XFS/Btrfs drive
          </text>
        </g>
      </svg>
    );
  }

  // Bespoke visual for Week 2: Kernel vs User Space Layered Architecture
  if (type === 'kernel-shell') {
    return (
      <svg viewBox="0 0 696 290" className="w-full h-auto select-none" role="img" aria-label="Kernel space versus User space architecture">
        <rect width="696" height="290" rx="12" fill="#0B1220" />
        <text x="28" y="34" fill="#94A3B8" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600">
          Linux Architecture: User Space (Shell &amp; Scripts) ↔ Kernel Space (Modules &amp; Hardware)
        </text>

        {/* User Space Layer */}
        <g onClick={() => onSelectStep?.(2)} className="cursor-pointer">
          <rect x="28" y="52" width="640" height="72" rx="10" fill={boxFill(2)} stroke={boxStroke(2, '#34D399')} strokeWidth={strokeWidth(2)} />
          <text x="46" y="75" fill="#34D399" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            USER SPACE — Shell Interpreters &amp; Automation Scripts
          </text>
          <rect x="46" y="88" width="132" height="24" rx="5" fill="#020617" />
          <text x="56" y="104" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono, monospace">Bash / Zsh</text>
          <rect x="190" y="88" width="212" height="24" rx="5" fill="#020617" />
          <text x="200" y="104" fill="#34D399" fontSize="11" fontFamily="JetBrains Mono, monospace">chmod +x hello.sh &amp;&amp; ./hello.sh</text>
          <rect x="414" y="88" width="236" height="24" rx="5" fill="#020617" />
          <text x="424" y="104" fill="#38BDF8" fontSize="11" fontFamily="JetBrains Mono, monospace">uptime · disk_monitor.sh</text>
        </g>

        {/* System Call Boundary */}
        <line x1="28" y1="142" x2="668" y2="142" stroke="#475569" strokeDasharray="6 4" strokeWidth="1.5" />
        <rect x="252" y="131" width="192" height="22" rx="4" fill="#0F172A" stroke="#334155" />
        <text x="348" y="146" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
          System Call Interface (syscall)
        </text>

        {/* Kernel Space Layer */}
        <g onClick={() => onSelectStep?.(0)} className="cursor-pointer">
          <rect x="28" y="160" width="410" height="70" rx="10" fill={boxFill(0)} stroke={boxStroke(0, '#38BDF8')} strokeWidth={strokeWidth(0)} />
          <text x="46" y="183" fill="#38BDF8" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            KERNEL SPACE — Core Linux Monolithic Kernel
          </text>
          <text x="46" y="204" fill="#CBD5E1" fontSize="11" fontFamily="DM Sans, sans-serif">
            Process Scheduler · Memory Manager · Virtual File System · Network Stack
          </text>
          <text x="46" y="221" fill="#64748B" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
            Inspect active modules: lsmod
          </text>
        </g>

        {/* Plug-in Modules */}
        <g onClick={() => onSelectStep?.(1)} className="cursor-pointer">
          <rect x="452" y="160" width="216" height="70" rx="10" fill={boxFill(1)} stroke={boxStroke(1, '#F59E0B')} strokeWidth={strokeWidth(1)} />
          <text x="468" y="183" fill="#FBBF24" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            Loadable Modules
          </text>
          <text x="468" y="203" fill="#34D399" fontSize="11" fontFamily="JetBrains Mono, monospace">
            modprobe vfat
          </text>
          <text x="468" y="220" fill="#94A3B8" fontSize="10.5" fontFamily="DM Sans, sans-serif">
            Plug drivers in/out live
          </text>
        </g>

        {/* Hardware Base */}
        <rect x="28" y="244" width="640" height="30" rx="6" fill="#1E293B" />
        <text x="348" y="263" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">
          PHYSICAL / VIRTUAL HARDWARE — CPU · RAM · NVMe/SATA Storage · NIC
        </text>
      </svg>
    );
  }

  // Bespoke visual for Week 6: 5-Field Cron Clock + Named Pipe IPC
  if (type === 'cron-ipc') {
    const fields = [
      { sym: '0', label: 'Minute', range: '0–59' },
      { sym: '0', label: 'Hour', range: '0–23' },
      { sym: '*', label: 'Day', range: '1–31' },
      { sym: '*', label: 'Month', range: '1–12' },
      { sym: '*', label: 'Weekday', range: '0–6' },
    ];
    return (
      <svg viewBox="0 0 696 290" className="w-full h-auto select-none" role="img" aria-label="Cron 5-field syntax and named pipe IPC diagram">
        <rect width="696" height="290" rx="12" fill="#0B1220" />
        <text x="28" y="34" fill="#94A3B8" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600">
          Cron 5-Field Schedule Anatomy &amp; Interprocess Communication (Named Pipe)
        </text>

        {/* Top: Cron 5-field visualizer */}
        <g onClick={() => onSelectStep?.(1)} className="cursor-pointer">
          <rect x="28" y="50" width="640" height="122" rx="10" fill={boxFill(1)} stroke={boxStroke(1, '#38BDF8')} strokeWidth={strokeWidth(1)} />
          <text x="46" y="74" fill="#F8FAFC" fontSize="12.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            Example: 0 0 * * * /usr/local/bin/daily_report.sh  (Runs daily at midnight)
          </text>
          {fields.map((f, i) => {
            const fx = 46 + i * 122;
            return (
              <g key={f.label}>
                <rect x={fx} y="88" width="110" height="68" rx="8" fill="#020617" stroke="#1E293B" />
                <text x={fx + 55} y="116" textAnchor="middle" fill="#38BDF8" fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                  {f.sym}
                </text>
                <text x={fx + 55} y="135" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600">
                  {f.label}
                </text>
                <text x={fx + 55} y="149" textAnchor="middle" fill="#64748B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                  {f.range}
                </text>
              </g>
            );
          })}
        </g>

        {/* Bottom Left: One-time at */}
        <g onClick={() => onSelectStep?.(2)} className="cursor-pointer">
          <rect x="28" y="188" width="232" height="78" rx="10" fill={boxFill(2)} stroke={boxStroke(2, '#F59E0B')} strokeWidth={strokeWidth(2)} />
          <text x="44" y="212" fill="#FBBF24" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            One-Time Scheduler (at)
          </text>
          <text x="44" y="232" fill="#34D399" fontSize="11" fontFamily="JetBrains Mono, monospace">
            at now + 5 minutes
          </text>
          <text x="44" y="250" fill="#94A3B8" fontSize="10.5" fontFamily="DM Sans, sans-serif">
            Executes once, then clears
          </text>
        </g>

        {/* Bottom Right: Named Pipe IPC */}
        <g onClick={() => onSelectStep?.(3)} className="cursor-pointer">
          <rect x="276" y="188" width="392" height="78" rx="10" fill={boxFill(3)} stroke={boxStroke(3, '#34D399')} strokeWidth={strokeWidth(3)} />
          <text x="294" y="211" fill="#34D399" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            Named Pipe IPC (mkfifo mypipe)
          </text>
          <rect x="294" y="222" width="102" height="28" rx="6" fill="#020617" stroke="#334155" />
          <text x="345" y="240" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono, monospace">Writer Proc</text>
          <line x1="398" y1="236" x2="430" y2="236" stroke="#34D399" strokeWidth="2" />
          <rect x="432" y="222" width="84" height="28" rx="14" fill="#064E3B" stroke="#34D399" />
          <text x="474" y="240" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontFamily="JetBrains Mono, monospace">mypipe</text>
          <line x1="518" y1="236" x2="548" y2="236" stroke="#34D399" strokeWidth="2" />
          <rect x="550" y="222" width="102" height="28" rx="6" fill="#020617" stroke="#334155" />
          <text x="601" y="240" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono, monospace">Reader Proc</text>
        </g>
      </svg>
    );
  }

  // Tailored 4-stage interactive pipelines for all other weeks
  const pipelineMap: Record<string, { header: string; nodes: { label: string; sub: string; cmd: string; accent?: string }[] }> = {
    'boot-os': {
      header: 'Linux Boot Sequence & Initial Server Verification Flow',
      nodes: [
        { label: 'UEFI & Boot', sub: 'systemd-boot / GRUB', cmd: 'pwd && ls -la', accent: '#38BDF8' },
        { label: 'Workspace', sub: 'Create lab folders', cmd: 'mkdir labs', accent: '#34D399' },
        { label: 'Kernel & OS', sub: 'Verify distro build', cmd: 'uname -a', accent: '#A78BFA' },
        { label: 'Systemd Logs', sub: 'Troubleshoot boot', cmd: 'journalctl -xe', accent: '#F59E0B' },
      ],
    },
    'users-groups': {
      header: 'Multi-User Onboarding & Least-Privilege Access Pipeline',
      nodes: [
        { label: 'Create User', sub: 'Add to /etc/passwd', cmd: 'useradd ravi', accent: '#38BDF8' },
        { label: 'Set Password', sub: 'Hash in /etc/shadow', cmd: 'passwd ravi', accent: '#34D399' },
        { label: 'Team Group', sub: 'Append safely (-aG)', cmd: 'usermod -aG dev', accent: '#A78BFA' },
        { label: 'PAM & Aging', sub: '60-day rotation', cmd: 'chage -M 60 ravi', accent: '#F59E0B' },
      ],
    },
    'process-lifecycle': {
      header: 'High-CPU Troubleshooting: Inspect → Rank → Throttle → Terminate',
      nodes: [
        { label: 'Live Monitor', sub: 'Spot 84% CPU spike', cmd: 'top', accent: '#F59E0B' },
        { label: 'Memory Sort', sub: 'Rank top RAM tasks', cmd: 'ps aux --sort', accent: '#38BDF8' },
        { label: 'Lower Nice', sub: 'Throttle (+10 nice)', cmd: 'renice 10 -p', accent: '#A78BFA' },
        { label: 'Clean Stop', sub: 'Send SIGTERM', cmd: 'kill 1450', accent: '#34D399' },
      ],
    },
    'memory-swap': {
      header: 'Linux Memory Architecture: RAM Cache vs. Virtual Memory Swap',
      nodes: [
        { label: 'RAM Audit', sub: 'Check "available"', cmd: 'free -m', accent: '#38BDF8' },
        { label: 'Paging Check', sub: 'Inspect si/so rates', cmd: 'vmstat', accent: '#A78BFA' },
        { label: 'Swap Table', sub: 'Verify /swapfile', cmd: 'swapon -s', accent: '#F59E0B' },
        { label: 'Tune Swap', sub: 'Enable overflow', cmd: 'swapon /swapfile', accent: '#34D399' },
      ],
    },
    'lvm-raid': {
      header: 'Enterprise Storage Stack: Disk Check → LVM Pool → I/O Diagnostics',
      nodes: [
        { label: 'Space Audit', sub: 'Check full disks', cmd: 'df -h', accent: '#38BDF8' },
        { label: 'Physical Vol', sub: 'Prepare /dev/sdb', cmd: 'pvcreate /dev/sdb', accent: '#A78BFA' },
        { label: 'Volume Group', sub: 'Pool into vg_data', cmd: 'vgcreate vg_data', accent: '#34D399' },
        { label: 'Disk I/O Live', sub: 'Spot heavy writes', cmd: 'sudo iotop', accent: '#F59E0B' },
      ],
    },
    'packages-deps': {
      header: 'APT Package Lifecycle: Audit → Refresh → Install → Dependency Heal',
      nodes: [
        { label: 'Audit System', sub: 'List .deb packages', cmd: 'dpkg -l', accent: '#38BDF8' },
        { label: 'Sync Repos', sub: 'Pull fresh index', cmd: 'apt update', accent: '#A78BFA' },
        { label: 'Install Tool', sub: 'Auto-wire libraries', cmd: 'apt install py3.10', accent: '#34D399' },
        { label: 'Fix Broken', sub: 'Repair dep tree', cmd: 'apt --fix-broken', accent: '#F59E0B' },
      ],
    },
    'network-firewall': {
      header: 'Server Hardening Flow: Interface → Route Test → Allow SSH → Firewall On',
      nodes: [
        { label: 'Interface IP', sub: 'Verify eth0 & route', cmd: 'ip a', accent: '#38BDF8' },
        { label: 'Reachability', sub: 'Test ICMP packets', cmd: 'ping 8.8.8.8', accent: '#A78BFA' },
        { label: 'Open Safe Ports', sub: 'Allow 22 & 80 first', cmd: 'ufw allow ssh', accent: '#F59E0B' },
        { label: 'Lock Server', sub: 'Block all else', cmd: 'ufw enable', accent: '#34D399' },
      ],
    },
    'web-db-stack': {
      header: 'Production Web & Database Server Deployment Workflow',
      nodes: [
        { label: 'Install Nginx', sub: 'HTTP/HTTPS engine', cmd: 'apt install nginx', accent: '#38BDF8' },
        { label: 'Syntax Check', sub: 'Prevent bad reload', cmd: 'nginx -t', accent: '#F59E0B' },
        { label: 'Service Health', sub: 'Verify systemd', cmd: 'systemctl status', accent: '#34D399' },
        { label: 'DB Snapshot', sub: 'Consistent SQL dump', cmd: 'mysqldump appdb', accent: '#A78BFA' },
      ],
    },
    'ssh-backup': {
      header: 'Zero-Password SSH Keys & Encrypted Backup Pipeline',
      nodes: [
        { label: 'SSH Key Pair', sub: 'Ed25519 identity', cmd: 'ssh-keygen', accent: '#38BDF8' },
        { label: 'Tar Archive', sub: 'Gzip folder bundle', cmd: 'tar -czvf', accent: '#A78BFA' },
        { label: 'Secure Copy', sub: 'Encrypted transfer', cmd: 'scp backup.tar.gz', accent: '#F59E0B' },
        { label: 'Smart Sync', sub: 'Changed files only', cmd: 'rsync -avz', accent: '#34D399' },
      ],
    },
    'security-hardening': {
      header: 'Defense-in-Depth: Detect Attacks → Audit → Auto-Ban → Confine',
      nodes: [
        { label: 'Log Hunting', sub: 'Spot failed SSH', cmd: 'grep Failed auth', accent: '#F59E0B' },
        { label: 'Login Audit', sub: 'Verify sessions', cmd: 'last', accent: '#38BDF8' },
        { label: 'Auto-Ban Bot', sub: 'Fail2Ban SSH jail', cmd: 'fail2ban-client', accent: '#34D399' },
        { label: 'MAC Shield', sub: 'SELinux Enforcing', cmd: 'getenforce', accent: '#A78BFA' },
      ],
    },
    'cie-capstone': {
      header: 'Official 50-Mark CIE Practical Exam Blueprint (4-Stage Execution)',
      nodes: [
        { label: 'Team Setup', sub: 'devteam + alice', cmd: 'groupadd devteam', accent: '#38BDF8' },
        { label: 'Project Tree', sub: '/project/code', cmd: 'mkdir -p /project', accent: '#A78BFA' },
        { label: 'Lock 770', sub: 'Group ownership', cmd: 'chmod 770', accent: '#F59E0B' },
        { label: 'ACL & Cron', sub: 'alice rwx + alerts', cmd: 'setfacl & crontab', accent: '#34D399' },
      ],
    },
  };

  const config = pipelineMap[type] || pipelineMap['boot-os'];
  return renderPipeline(config.nodes, config.header);
};
