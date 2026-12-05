import { analyzeTerminalError } from '../../utils/errorCoach';

describe('Error Coach', () => {
  describe('Windows command mapping', () => {
    it('should detect "dir" and suggest "ls -la"', () => {
      const result = analyzeTerminalError('dir', 'dir: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('ls -la');
      expect(result.whyEn).toContain('Windows');
    });

    it('should detect "cls" and suggest "clear"', () => {
      const result = analyzeTerminalError('cls', 'cls: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('clear');
    });

    it('should detect "ipconfig" and suggest "ip a"', () => {
      const result = analyzeTerminalError('ipconfig', 'ipconfig: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('ip a');
    });

    it('should detect "del" and suggest "rm"', () => {
      const result = analyzeTerminalError('del file.txt', 'del: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('rm');
    });

    it('should detect "copy" and suggest "cp"', () => {
      const result = analyzeTerminalError('copy a.txt b.txt', 'copy: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('cp');
    });

    it('should detect "move" and suggest "mv"', () => {
      const result = analyzeTerminalError('move a.txt b.txt', 'move: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('mv');
    });

    it('should detect "type" and suggest "cat"', () => {
      const result = analyzeTerminalError('type file.txt', 'type: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('cat');
    });

    it('should detect "ren" and suggest "mv"', () => {
      const result = analyzeTerminalError('ren old.txt new.txt', 'ren: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('mv');
    });

    it('should detect "md" and suggest "mkdir"', () => {
      const result = analyzeTerminalError('md newdir', 'md: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('mkdir');
    });

    it('should detect "rd" and suggest "rmdir"', () => {
      const result = analyzeTerminalError('rd dir', 'rd: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('rmdir');
    });

    it('should detect "find" and suggest "grep"', () => {
      const result = analyzeTerminalError('find "text" file.txt', 'find: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Windows Command');
      expect(result.suggestedCommand).toBe('grep');
    });
  });

  describe('Typo detection', () => {
    it('should detect "sl" as typo for "ls"', () => {
      const result = analyzeTerminalError('sl', 'sl: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Typo Detection');
      expect(result.suggestedCommand).toBe('ls');
    });

    it('should detect "pdw" as typo for "pwd"', () => {
      const result = analyzeTerminalError('pdw', 'pdw: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Typo Detection');
      expect(result.suggestedCommand).toBe('pwd');
    });

    it('should detect "gerp" as typo for "grep"', () => {
      const result = analyzeTerminalError('gerp pattern file', 'gerp: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Typo Detection');
      expect(result.suggestedCommand).toBe('grep');
    });

    it('should detect "mkidr" as typo for "mkdir"', () => {
      const result = analyzeTerminalError('mkidr dir', 'mkidr: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Typo Detection');
      expect(result.suggestedCommand).toBe('mkdir');
    });

    it('should detect "chmdo" as typo for "chmod"', () => {
      const result = analyzeTerminalError('chmdo 755 file', 'chmdo: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Typo Detection');
      expect(result.suggestedCommand).toBe('chmod');
    });

    it('should detect "sudp" as typo for "sudo"', () => {
      const result = analyzeTerminalError('sudp apt update', 'sudp: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Typo Detection');
      expect(result.suggestedCommand).toBe('sudo');
    });
  });

  describe('Permission errors', () => {
    it('should detect "Permission denied" for chmod', () => {
      const result = analyzeTerminalError('chmod 755 /etc/passwd', 'chmod: changing permissions: Operation not permitted', '/home/student', {});
      expect(result.categoryLabel).toBe('Permission Denied');
      expect(result.whyEn).toContain('root');
    });

    it('should detect "Permission denied" for chown', () => {
      const result = analyzeTerminalError('chown root:root file.txt', 'chown: Operation not permitted', '/home/student', {});
      expect(result.categoryLabel).toBe('Permission Denied');
    });

    it('should detect "Permission denied" for systemctl', () => {
      const result = analyzeTerminalError('systemctl start nginx', 'systemctl: Operation not permitted', '/home/student', {});
      expect(result.categoryLabel).toBe('Permission Denied');
    });
  });

  describe('File not found errors', () => {
    it('should detect missing file for cat', () => {
      const result = analyzeTerminalError('cat missing.txt', 'cat: missing.txt: No such file or directory', '/home/student', {});
      expect(result.categoryLabel).toBe('File Not Found');
      expect(result.fixEn).toContain('ls -la');
    });

    it('should detect missing file for cp', () => {
      const result = analyzeTerminalError('cp missing.txt dest.txt', 'cp: cannot stat missing.txt', '/home/student', {});
      expect(result.categoryLabel).toBe('File Not Found');
    });

    it('should detect missing directory for cd', () => {
      const result = analyzeTerminalError('cd missing', 'bash: cd: missing: No such file or directory', '/home/student', {});
      expect(result.categoryLabel).toBe('File Not Found');
    });
  });

  describe('Command not found with suggestions', () => {
    it('should suggest "apt" for "apt-get"', () => {
      const result = analyzeTerminalError('apt-get install vim', 'apt-get: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Command Not Found');
      expect(result.suggestedCommand).toBe('apt');
    });

    it('should suggest "systemctl" for "service"', () => {
      const result = analyzeTerminalError('service nginx start', 'service: command not found', '/home/student', {});
      expect(result.categoryLabel).toBe('Command Not Found');
      expect(result.suggestedCommand).toBe('systemctl');
    });
  });

  describe('Missing parameter errors', () => {
    it('should detect missing operand for mkdir', () => {
      const result = analyzeTerminalError('mkdir', 'mkdir: missing operand', '/home/student', {});
      expect(result.categoryLabel).toBe('Missing Parameter');
      expect(result.suggestedCommand).toBe('mkdir <dirname>');
    });

    it('should detect missing operand for rm', () => {
      const result = analyzeTerminalError('rm', 'rm: missing operand', '/home/student', {});
      expect(result.categoryLabel).toBe('Missing Parameter');
    });

    it('should detect missing operand for cp', () => {
      const result = analyzeTerminalError('cp file.txt', 'cp: missing destination file operand', '/home/student', {});
      expect(result.categoryLabel).toBe('Missing Parameter');
    });

    it('should detect missing operand for mv', () => {
      const result = analyzeTerminalError('mv file.txt', 'mv: missing destination file operand', '/home/student', {});
      expect(result.categoryLabel).toBe('Missing Parameter');
    });

    it('should detect missing operand for chmod', () => {
      const result = analyzeTerminalError('chmod 755', 'chmod: missing operand', '/home/student', {});
      expect(result.categoryLabel).toBe('Missing Parameter');
    });

    it('should detect missing operand for chown', () => {
      const result = analyzeTerminalError('chown user', 'chown: missing operand', '/home/student', {});
      expect(result.categoryLabel).toBe('Missing Parameter');
    });
  });

  describe('Sudo required errors', () => {
    it('should detect when sudo is needed for systemctl', () => {
      const result = analyzeTerminalError('systemctl start nginx', 'systemctl: Operation not permitted (requires root)', '/home/student', {});
      expect(result.categoryLabel).toBe('Requires Root');
      expect(result.fixEn).toContain('sudo');
    });

    it('should detect when sudo is needed for apt', () => {
      const result = analyzeTerminalError('apt install vim', 'apt: Operation not permitted (requires root)', '/home/student', {});
      expect(result.categoryLabel).toBe('Requires Root');
    });

    it('should detect when sudo is needed for useradd', () => {
      const result = analyzeTerminalError('useradd alice', 'useradd: Permission denied (requires root)', '/home/student', {});
      expect(result.categoryLabel).toBe('Requires Root');
    });
  });

  describe('Is a directory errors', () => {
    it('should detect when cat is used on directory', () => {
      const result = analyzeTerminalError('cat /home', 'cat: /home: Is a directory', '/home/student', {});
      expect(result.categoryLabel).toBe('Is a Directory');
      expect(result.fixEn).toContain('ls');
    });

    it('should detect when cd is used on file', () => {
      const result = analyzeTerminalError('cd file.txt', 'bash: cd: file.txt: Not a directory', '/home/student', {});
      expect(result.categoryLabel).toBe('Not a Directory');
    });
  });

  describe('No such process errors', () => {
    it('should detect invalid PID for kill', () => {
      const result = analyzeTerminalError('kill 99999', 'bash: kill: (99999) - No such process', '/home/student', {});
      expect(result.categoryLabel).toBe('No Such Process');
      expect(result.fixEn).toContain('ps');
    });
  });

  describe('Disk space errors', () => {
    it('should detect no space left', () => {
      const result = analyzeTerminalError('cp large.file dest', 'cp: writing dest: No space left on device', '/home/student', {});
      expect(result.categoryLabel).toBe('Disk Full');
      expect(result.fixEn).toContain('df -h');
    });
  });

  describe('Network errors', () => {
    it('should detect connection refused', () => {
      const result = analyzeTerminalError('ssh user@host', 'ssh: connect to host host port 22: Connection refused', '/home/student', {});
      expect(result.categoryLabel).toBe('Connection Refused');
      expect(result.fixEn).toContain('systemctl status ssh');
    });

    it('should detect host unreachable', () => {
      const result = analyzeTerminalError('ping 192.168.1.100', 'ping: sendmsg: Host is unreachable', '/home/student', {});
      expect(result.categoryLabel).toBe('Host Unreachable');
    });
  });

  describe('Fallback for unknown errors', () => {
    it('should provide generic coaching for unknown errors', () => {
      const result = analyzeTerminalError('unknowncmd', 'some weird error', '/home/student', {});
      expect(result.categoryLabel).toBe('Debugging Clue');
      expect(result.suggestedCommand).toBe('ls -la');
      expect(result.whyEn).toContain('could not complete');
    });
  });

  describe('Kannada translations', () => {
    it('should include Kannada explanations', () => {
      const result = analyzeTerminalError('dir', 'dir: command not found', '/home/student', {});
      expect(result.whyKn).toBeTruthy();
      expect(result.fixKn).toBeTruthy();
      expect(result.whyKn).toContain('Windows');
    });

    it('should include Kannada for permission denied', () => {
      const result = analyzeTerminalError('chmod 755 /etc/passwd', 'chmod: Operation not permitted', '/home/student', {});
      expect(result.whyKn).toBeTruthy();
      expect(result.fixKn).toBeTruthy();
    });
  });
});
