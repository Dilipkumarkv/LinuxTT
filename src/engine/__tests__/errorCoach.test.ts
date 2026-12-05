import { analyzeTerminalError, ErrorCoachAdvice } from '../../utils/errorCoach';
import { createInitialShellState } from '../linuxShell';

const shellState = createInitialShellState();

/** Calls the real 3-arg signature and fails loudly when no advice is produced. */
const coach = (input: string, errorText: string): ErrorCoachAdvice => {
  const result = analyzeTerminalError(input, errorText, shellState);
  if (!result) throw new Error(`expected coaching advice for input: ${input}`);
  return result;
};

describe('Error Coach', () => {
  describe('Windows command mapping', () => {
    it('should detect "dir" and suggest "ls -la"', () => {
      const result = coach('dir', 'dir: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('ls -la');
      expect(result.whyEn).toContain('Windows');
    });

    it('should detect "cls" and suggest "clear"', () => {
      const result = coach('cls', 'cls: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('clear');
    });

    it('should detect "ipconfig" and suggest "ip a"', () => {
      const result = coach('ipconfig', 'ipconfig: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('ip a');
    });

    it('should detect "del" and suggest "rm <file>"', () => {
      const result = coach('del file.txt', 'del: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('rm file.txt');
    });

    it('should detect "copy" and suggest "cp <src> <dest>"', () => {
      const result = coach('copy a.txt b.txt', 'copy: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('cp a.txt b.txt');
    });

    it('should detect "move" and suggest "mv <src> <dest>"', () => {
      const result = coach('move a.txt b.txt', 'move: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('mv a.txt b.txt');
    });

    it('should detect "type" and suggest "cat <file>"', () => {
      const result = coach('type file.txt', 'type: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('cat file.txt');
    });

    it('should detect "ren" and suggest "mv <old> <new>"', () => {
      const result = coach('ren old.txt new.txt', 'ren: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('mv old.txt new.txt');
    });

    it('should detect "md" and suggest "mkdir <dir>"', () => {
      const result = coach('md newdir', 'md: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('mkdir newdir');
    });

    it('should detect "rd" and suggest "rm -r <dir>"', () => {
      const result = coach('rd dir', 'rd: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('rm -r dir');
    });

    it('should detect "find" and suggest "grep <pattern> <file>"', () => {
      const result = coach('find "text" file.txt', 'find: command not found');
      expect(result.categoryLabel).toBe('Windows → Linux Bridge');
      expect(result.suggestedCommand).toBe('grep "text" file.txt');
    });
  });

  describe('Typo detection', () => {
    it('should detect "gerp" as typo for "grep"', () => {
      const result = coach('gerp pattern file', 'gerp: command not found');
      expect(result.categoryLabel).toBe('Spelling Typo Caught');
      expect(result.suggestedCommand).toBe('grep pattern file');
    });

    it('should detect "mkidr" as typo for "mkdir"', () => {
      const result = coach('mkidr dir', 'mkidr: command not found');
      expect(result.categoryLabel).toBe('Spelling Typo Caught');
      expect(result.suggestedCommand).toBe('mkdir dir');
    });

    it('should detect "chmdo" as typo for "chmod"', () => {
      const result = coach('chmdo 755 file', 'chmdo: command not found');
      expect(result.categoryLabel).toBe('Spelling Typo Caught');
      expect(result.suggestedCommand).toBe('chmod 755 file');
    });

    it('should detect "sudp" as typo for "sudo"', () => {
      const result = coach('sudp apt update', 'sudp: command not found');
      expect(result.categoryLabel).toBe('Spelling Typo Caught');
      expect(result.suggestedCommand).toBe('sudo apt update');
    });

    it('should fall back to "Unknown Command" when no close match exists', () => {
      const result = coach('sl', 'sl: command not found');
      expect(result.categoryLabel).toBe('Unknown Command');
      expect(result.suggestedCommand).toBe('help');
    });
  });

  describe('Permission errors', () => {
    it('should detect "Operation not permitted" for chmod and suggest sudo', () => {
      const result = coach('chmod 755 /etc/passwd', 'chmod: changing permissions: Operation not permitted');
      expect(result.categoryLabel).toBe('Admin Permission Needed');
      expect(result.fixEn).toContain('sudo');
      expect(result.suggestedCommand).toBe('sudo chmod 755 /etc/passwd');
    });

    it('should detect "Operation not permitted" for chown', () => {
      const result = coach('chown root:root file.txt', 'chown: Operation not permitted');
      expect(result.categoryLabel).toBe('Admin Permission Needed');
      expect(result.suggestedCommand).toBe('sudo chown root:root file.txt');
    });

    it('should detect "Operation not permitted" for systemctl', () => {
      const result = coach('systemctl start nginx', 'systemctl: Operation not permitted');
      expect(result.categoryLabel).toBe('Admin Permission Needed');
    });
  });

  describe('File not found errors', () => {
    it('should detect missing file for cat', () => {
      const result = coach('cat missing.txt', 'cat: missing.txt: No such file or directory');
      expect(result.categoryLabel).toBe('File or Path Not Found');
      expect(result.fixEn).toContain('ls -la');
    });

    it('should detect missing file for cp', () => {
      const result = coach('cp missing.txt dest.txt', 'cp: cannot stat missing.txt');
      expect(result.categoryLabel).toBe('File or Path Not Found');
    });

    it('should detect missing directory for cd', () => {
      const result = coach('cd missing', 'bash: cd: missing: No such file or directory');
      expect(result.categoryLabel).toBe('File or Path Not Found');
    });
  });

  describe('Command not found with suggestions', () => {
    it('should suggest "apt" for "apt-get"', () => {
      const result = coach('apt-get install vim', 'apt-get: command not found');
      expect(result.categoryLabel).toBe('Modern Ubuntu Syntax');
      expect(result.suggestedCommand).toBe('apt install vim');
    });

    it('should treat "service" as unknown in this lab', () => {
      const result = coach('service nginx start', 'service: command not found');
      expect(result.categoryLabel).toBe('Unknown Command');
      expect(result.suggestedCommand).toBe('help');
    });
  });

  describe('Missing parameter errors', () => {
    it('should detect missing operand for mkdir', () => {
      const result = coach('mkdir', 'mkdir: missing operand');
      expect(result.categoryLabel).toBe('Missing Parameter');
      expect(result.suggestedCommand).toBe('mkdir project_dir');
    });

    it('should detect missing operand for rm', () => {
      const result = coach('rm', 'rm: missing operand');
      expect(result.categoryLabel).toBe('Missing Parameter');
    });

    it('should detect missing operand for cp', () => {
      const result = coach('cp file.txt', 'cp: missing destination file operand');
      expect(result.categoryLabel).toBe('Missing Parameter');
    });

    it('should detect missing operand for mv', () => {
      const result = coach('mv file.txt', 'mv: missing destination file operand');
      expect(result.categoryLabel).toBe('Missing Parameter');
    });

    it('should detect missing operand for chmod', () => {
      const result = coach('chmod 755', 'chmod: missing operand');
      expect(result.categoryLabel).toBe('Missing Parameter');
    });

    it('should detect missing operand for chown', () => {
      const result = coach('chown user', 'chown: missing operand');
      expect(result.categoryLabel).toBe('Missing Parameter');
    });
  });

  describe('Sudo required errors', () => {
    it('should detect when sudo is needed for systemctl', () => {
      const result = coach('systemctl start nginx', 'systemctl: Operation not permitted (requires root)');
      expect(result.categoryLabel).toBe('Admin Permission Needed');
      expect(result.fixEn).toContain('sudo');
    });

    it('should detect when sudo is needed for apt', () => {
      const result = coach('apt install vim', 'apt: Operation not permitted (requires root)');
      expect(result.categoryLabel).toBe('Admin Permission Needed');
    });

    it('should detect when sudo is needed for useradd', () => {
      const result = coach('useradd alice', 'useradd: Permission denied (requires root)');
      expect(result.categoryLabel).toBe('Admin Permission Needed');
      expect(result.suggestedCommand).toBe('sudo useradd alice');
    });
  });

  describe('Is a directory errors', () => {
    it('should detect when cat is used on a directory', () => {
      const result = coach('cat /home', 'cat: /home: Is a directory');
      expect(result.categoryLabel).toBe('Folder Cannot Be Read as Text');
      expect(result.fixEn).toContain('ls');
    });

    it('should detect when cd is used on a file', () => {
      const result = coach('cd file.txt', 'bash: cd: file.txt: Not a directory');
      expect(result.categoryLabel).toBe('File vs Folder Mix-up');
    });
  });

  describe('No such process errors', () => {
    it('should detect invalid PID for kill', () => {
      const result = coach('kill 99999', 'bash: kill: (99999) - No such process');
      expect(result.categoryLabel).toBe('Process ID Not Running');
      expect(result.fixEn).toContain('ps');
    });
  });

  describe('Disk space errors', () => {
    it('should detect no space left', () => {
      const result = coach('cp large.file dest', 'cp: writing dest: No space left on device');
      expect(result.categoryLabel).toBe('Disk Full');
      expect(result.fixEn).toContain('df -h');
      expect(result.suggestedCommand).toBe('df -h');
    });
  });

  describe('Network errors', () => {
    it('should detect connection refused', () => {
      const result = coach('ssh user@host', 'ssh: connect to host host port 22: Connection refused');
      expect(result.categoryLabel).toBe('Connection Refused');
      expect(result.fixEn).toContain('systemctl status ssh');
    });

    it('should detect host unreachable', () => {
      const result = coach('ping 192.168.1.100', 'ping: sendmsg: Host is unreachable');
      expect(result.categoryLabel).toBe('Host Unreachable');
    });
  });

  describe('Fallback for unknown errors', () => {
    it('should provide generic coaching for unknown errors', () => {
      const result = coach('unknowncmd', 'some weird error');
      expect(result.categoryLabel).toBe('Debugging Clue');
      expect(result.suggestedCommand).toBe('ls -la');
      expect(result.whyEn).toContain('could not complete');
    });
  });

  describe('Kannada translations', () => {
    it('should include Kannada explanations', () => {
      const result = coach('dir', 'dir: command not found');
      expect(result.whyKn).toBeTruthy();
      expect(result.fixKn).toBeTruthy();
      expect(result.whyKn).toContain('Windows');
    });

    it('should include Kannada for permission denied', () => {
      const result = coach('chmod 755 /etc/passwd', 'chmod: Operation not permitted');
      expect(result.whyKn).toBeTruthy();
      expect(result.fixKn).toBeTruthy();
    });
  });
});
