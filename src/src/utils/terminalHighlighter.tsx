import React from 'react';
import {
  DEFAULT_TERMINAL_THEME_ID,
  getTerminalTheme,
  TerminalSyntaxPalette,
} from '../data/terminalThemes';

const DEFAULT_PALETTE: TerminalSyntaxPalette = getTerminalTheme(
  DEFAULT_TERMINAL_THEME_ID
).syntax;

const OPERATORS = new Set(['&&', '|', '>', '>>', '&', ';']);

/**
 * Renders a user-entered Linux command with token-level syntax highlighting
 * adapted to the active terminal color scheme.
 */
export function highlightCommand(
  commandText: string,
  palette: TerminalSyntaxPalette = DEFAULT_PALETTE
): React.ReactNode[] {
  const tokenRegex = /("[^"]*"|'[^']*'|&&|>>|[|>&;]|\s+|[^\s|>&;]+)/g;
  const parts = commandText.match(tokenRegex) || [commandText];

  let expectCommand = true;

  return parts.map((part, idx) => {
    if (/^\s+$/.test(part)) {
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    }

    if (OPERATORS.has(part)) {
      expectCommand = part === '&&' || part === '|' || part === ';';
      return (
        <span key={idx} className={palette.operator}>
          {part}
        </span>
      );
    }

    if (
      (part.startsWith('"') && part.endsWith('"')) ||
      (part.startsWith("'") && part.endsWith("'"))
    ) {
      expectCommand = false;
      return (
        <span key={idx} className={palette.string}>
          {part}
        </span>
      );
    }

    if (expectCommand) {
      if (part === 'sudo') {
        return (
          <span key={idx} className={palette.sudo}>
            {part}
          </span>
        );
      }
      expectCommand = false;
      return (
        <span key={idx} className={palette.command}>
          {part}
        </span>
      );
    }

    // Flags, symbolic permissions (+x, u:user1:rwx), or 3-4 digit octal chmod modes
    if (
      /^-{1,2}[a-zA-Z0-9=%_-]+$/.test(part) ||
      /^[ugoa]*[+\-=][rwx]+$/.test(part) ||
      /^[0-7]{3,4}$/.test(part) ||
      /^[ug]:[^:\s]+:[rwx-]+$/.test(part)
    ) {
      return (
        <span key={idx} className={palette.flag}>
          {part}
        </span>
      );
    }

    // Paths, files, devices
    if (part.includes('/') || part.startsWith('./') || part.startsWith('~')) {
      return (
        <span key={idx} className={palette.path}>
          {part}
        </span>
      );
    }

    return (
      <span key={idx} className={palette.arg}>
        {part}
      </span>
    );
  });
}

/**
 * Renders Linux prompt (student@linuxlab:~$) with distinct user/host and path colors.
 */
export function renderHighlightedPrompt(
  prompt: string,
  palette: TerminalSyntaxPalette = DEFAULT_PALETTE
): React.ReactNode {
  const match = prompt.match(/^([^:]+):(.+)(\$|\#)$/);
  if (!match) {
    return <span className={palette.promptFallback}>{prompt}</span>;
  }
  const [, userHost, cwd, symbol] = match;
  return (
    <span className="font-medium select-none">
      <span className={palette.promptUserHost}>{userHost}</span>
      <span className={palette.promptColon}>:</span>
      <span className={palette.promptCwd}>{cwd}</span>
      <span className={palette.promptSymbol}>{symbol}</span>
    </span>
  );
}

const TABLE_HEADER_RE =
  /^(USER\s+PID|PID\s+USER|Filesystem\s+Size|Module\s+Size|Proto\s+Recv-Q|Device\s+Boot|Filename\s+Type|Desired=|To\s+Action|TID\s+USER|\s*total\s+used\s+free|procs\s+-+)/i;

/**
 * Highlights stdout lines from simulated Linux tools (permissions, directories,
 * paths, IP addresses, active/failed statuses, and table headers).
 */
export function highlightOutput(
  outputText: string,
  palette: TerminalSyntaxPalette = DEFAULT_PALETTE
): React.ReactNode {
  const lines = outputText.split('\n');

  return lines.map((line, lineIdx) => {
    const suffix = lineIdx < lines.length - 1 ? '\n' : '';

    if (TABLE_HEADER_RE.test(line.trim())) {
      return (
        <React.Fragment key={lineIdx}>
          <span className={palette.tableHeader}>{line}</span>
          {suffix}
        </React.Fragment>
      );
    }

    if (line.trim().startsWith('#')) {
      return (
        <React.Fragment key={lineIdx}>
          <span className={palette.comment}>{line}</span>
          {suffix}
        </React.Fragment>
      );
    }

    // Highlight key inline Linux patterns inside stdout
    const inlineRegex =
      /([d-][rwxst-]{9}\+?|\b(?:active \(running\)|Enforcing|successfully|ALLOW|Done|0% packet loss|ok|successful)\b|\b(?:Failed password|inactive \(dead\)|DENY|Banned IP|Warning|invalid user)\b|\b\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?\b|(?:\/[a-zA-Z0-9._-]+)+|[a-zA-Z0-9._-]+\/)/g;

    const segments: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let segIdx = 0;

    while ((match = inlineRegex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        segments.push(
          <React.Fragment key={`t-${segIdx++}`}>
            {line.slice(lastIndex, match.index)}
          </React.Fragment>
        );
      }

      const token = match[0];
      let className = palette.outputDefault;

      if (/^[d-][rwxst-]{9}\+?$/.test(token)) {
        className = token.startsWith('d') ? palette.permDir : palette.permFile;
      } else if (
        /^(active \(running\)|Enforcing|successfully|ALLOW|Done|0% packet loss|ok|successful)$/i.test(
          token
        )
      ) {
        className = palette.statusGood;
      } else if (
        /^(Failed password|inactive \(dead\)|DENY|Banned IP|Warning|invalid user)$/i.test(
          token
        )
      ) {
        className = palette.statusWarn;
      } else if (/^\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?$/.test(token)) {
        className = palette.ip;
      } else if (token.endsWith('/')) {
        className = palette.dirName;
      } else if (token.startsWith('/')) {
        className = palette.outputPath;
      }

      segments.push(
        <span key={`m-${segIdx++}`} className={className}>
          {token}
        </span>
      );

      lastIndex = match.index + token.length;
    }

    if (lastIndex < line.length) {
      segments.push(
        <React.Fragment key={`e-${segIdx++}`}>
          {line.slice(lastIndex)}
        </React.Fragment>
      );
    }

    return (
      <React.Fragment key={lineIdx}>
        {segments.length > 0 ? segments : line}
        {suffix}
      </React.Fragment>
    );
  });
}
