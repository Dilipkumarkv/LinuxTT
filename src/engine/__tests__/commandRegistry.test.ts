import { 
  executeCommand, 
  createInitialShellState,
  AUTOCOMPLETE_COMMANDS 
} from '../linuxShell';
import { ShellState } from '../../types';

describe('Shell Engine Integration', () => {
  let initialState: ShellState;

  beforeEach(() => {
    initialState = createInitialShellState();
  });

  describe('Basic commands', () => {
    it('should return help text for "help"', () => {
      const result = executeCommand('help', initialState);
      expect(result.output).toContain('LinuxLab Interactive Shell');
      expect(result.output).toContain('Navigation & Files');
    });

    it('should return current directory for "pwd"', () => {
      const result = executeCommand('pwd', initialState);
      expect(result.output).toBe('/home/student');
    });

    it('should return effective user for "whoami"', () => {
      const result = executeCommand('whoami', initialState);
      expect(result.output).toBe('student');
    });

    it('should return hostname for "hostname"', () => {
      const result = executeCommand('hostname', initialState);
      expect(result.output).toBe('linuxlab');
    });

    it('should echo arguments', () => {
      const result = executeCommand('echo hello world', initialState);
      expect(result.output).toBe('hello world');
    });

    it('should clear screen for "clear"', () => {
      const result = executeCommand('clear', initialState);
      expect(result.clear).toBe(true);
    });
  });

  describe('File system navigation', () => {
    it('should list files with "ls"', () => {
      const result = executeCommand('ls', initialState);
      expect(result.output).toContain('readme.txt');
      expect(result.output).toContain('file.txt');
      expect(result.output).toContain('hello.sh');
    });

    it('should show long format with "ls -l"', () => {
      const result = executeCommand('ls -l', initialState);
      expect(result.output).toContain('rw-r--r--');
      expect(result.output).toContain('student');
    });

    it('should show hidden files with "ls -a"', () => {
      const result = executeCommand('ls -a', initialState);
      expect(result.output).toContain('.');
      expect(result.output).toContain('..');
    });

    it('should change directory with "cd"', () => {
      const result = executeCommand('cd notes', initialState);
      expect(result.state.cwd).toBe('/home/student/notes');
      expect(result.output).toBe('');
    });

    it('should go home with "cd ~"', () => {
      executeCommand('cd notes', initialState);
      const result = executeCommand('cd ~', initialState);
      expect(result.state.cwd).toBe('/home/student');
    });

    it('should handle cd to non-existent directory', () => {
      const result = executeCommand('cd nonexistent', initialState);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('No such file or directory');
    });

    it('should create directory with "mkdir"', () => {
      const result = executeCommand('mkdir newdir', initialState);
      expect(result.output).toBe('');
      // Verify directory was created
      const lsResult = executeCommand('ls', result.state);
      expect(lsResult.output).toContain('newdir/');
    });

    it('should create nested directories with "mkdir -p"', () => {
      const result = executeCommand('mkdir -p a/b/c', initialState);
      expect(result.output).toBe('');
      const lsResult = executeCommand('ls -R a', result.state);
      expect(lsResult.output).toContain('b/');
    });

    it('should create file with "touch"', () => {
      const result = executeCommand('touch newfile.txt', initialState);
      expect(result.output).toBe('');
      const lsResult = executeCommand('ls', result.state);
      expect(lsResult.output).toContain('newfile.txt');
    });
  });

  describe('File operations', () => {
    it('should copy file with "cp"', () => {
      const result = executeCommand('cp readme.txt copy.txt', initialState);
      expect(result.output).toBe('');
      const lsResult = executeCommand('ls', result.state);
      expect(lsResult.output).toContain('copy.txt');
    });

    it('should move/rename file with "mv"', () => {
      const result = executeCommand('mv readme.txt renamed.txt', initialState);
      expect(result.output).toBe('');
      const lsResult = executeCommand('ls', result.state);
      expect(lsResult.output).toContain('renamed.txt');
      expect(lsResult.output).not.toContain('readme.txt');
    });

    it('should remove file with "rm"', () => {
      const result = executeCommand('rm readme.txt', initialState);
      expect(result.output).toBe('');
      const lsResult = executeCommand('ls', result.state);
      expect(lsResult.output).not.toContain('readme.txt');
    });

    it('should remove directory with "rm -r"', () => {
      const mkdirResult = executeCommand('mkdir testdir', initialState);
      const result = executeCommand('rm -r testdir', mkdirResult.state);
      expect(result.output).toBe('');
      const lsResult = executeCommand('ls', result.state);
      expect(lsResult.output).not.toContain('testdir/');
    });

    it('should display file content with "cat"', () => {
      const result = executeCommand('cat readme.txt', initialState);
      expect(result.output).toContain('Welcome to LinuxLab');
    });

    it('should show first lines with "head"', () => {
      const result = executeCommand('head readme.txt', initialState);
      expect(result.output).toContain('Welcome to LinuxLab');
    });

    it('should show last lines with "tail"', () => {
      const result = executeCommand('tail readme.txt', initialState);
      expect(result.output).toContain('guided tasks');
    });

    it('should display tree with "tree"', () => {
      const result = executeCommand('tree', initialState);
      expect(result.output).toContain('/');
      expect(result.output).toContain('home/');
    });
  });

  describe('Permissions', () => {
    it('should change permissions with "chmod" numeric', () => {
      const result = executeCommand('chmod 755 hello.sh', initialState);
      expect(result.output).toContain('755');
      expect(result.output).toContain('rwxr-xr-x');
    });

    it('should change permissions with "chmod" symbolic', () => {
      const result = executeCommand('chmod u+x hello.sh', initialState);
      expect(result.output).toContain('rwx');
    });

    it('should change ownership with "chown" (requires root)', () => {
      const result = executeCommand('chown root:root hello.sh', initialState);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('requires root');
    });

    it('should set ACL with "setfacl" (requires root)', () => {
      const result = executeCommand('setfacl -m u:alice:rwx hello.sh', initialState);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('requires root');
    });

    it('should get ACL with "getfacl"', () => {
      const result = executeCommand('getfacl hello.sh', initialState);
      expect(result.output).toContain('# file: hello.sh');
    });
  });

  describe('System info', () => {
    it('should show kernel version with "uname -r"', () => {
      const result = executeCommand('uname -r', initialState);
      expect(result.output).toBe('6.8.0-45-generic');
    });

    it('should show full info with "uname -a"', () => {
      const result = executeCommand('uname -a', initialState);
      expect(result.output).toContain('Linux linuxlab');
      expect(result.output).toContain('x86_64');
    });

    it('should show distro info with "lsb_release"', () => {
      const result = executeCommand('lsb_release', initialState);
      expect(result.output).toContain('Ubuntu');
      expect(result.output).toContain('24.04');
    });

    it('should show uptime', () => {
      const result = executeCommand('uptime', initialState);
      expect(result.output).toContain('up');
      expect(result.output).toContain('load average');
    });
  });

  describe('User management (requires root)', () => {
    it('should fail useradd without root', () => {
      const result = executeCommand('useradd testuser', initialState);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('requires root');
    });

    it('should fail groupadd without root', () => {
      const result = executeCommand('groupadd testgroup', initialState);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('requires root');
    });

    it('should change password for self', () => {
      const result = executeCommand('passwd', initialState);
      expect(result.output).toContain('password updated');
    });
  });

  describe('Process management', () => {
    it('should list processes with "ps"', () => {
      const result = executeCommand('ps', initialState);
      expect(result.output).toContain('PID');
      expect(result.output).toContain('COMMAND');
    });

    it('should kill process (requires ownership or root)', () => {
      const result = executeCommand('kill 1450', initialState); // student's own process
      expect(result.output).toContain('Terminated process 1450');
    });

    it('should fail kill of other user process without root', () => {
      const result = executeCommand('kill 412', initialState); // root's sshd process
      expect(result.isError).toBe(true);
      expect(result.output).toContain('Operation not permitted');
    });
  });

  describe('Sudo privilege escalation', () => {
    it('should elevate to root with sudo', () => {
      const result = executeCommand('sudo whoami', initialState);
      expect(result.state.effectiveUser).toBe('root');
      expect(result.output).toContain('root');
    });

    it('should run command as root after sudo', () => {
      const result = executeCommand('sudo whoami', initialState);
      expect(result.state.effectiveUser).toBe('root');
      expect(result.output).toContain('root');
    });

    it('should allow root commands after sudo elevation', () => {
      const sudoResult = executeCommand('sudo whoami', initialState);
      const result = executeCommand('whoami', sudoResult.state);
      expect(result.state.effectiveUser).toBe('root');
      expect(result.output).toBe('root');
    });

    it('should allow systemctl after sudo', () => {
      const result = executeCommand('sudo systemctl status ssh', initialState);
      expect(result.output).toContain('active (running)');
    });

    it('should allow apt after sudo', () => {
      const result = executeCommand('sudo apt update', initialState);
      expect(result.output).toContain('package repositories are up to date');
    });

    it('should allow useradd after sudo', () => {
      const result = executeCommand('sudo useradd testuser', initialState);
      expect(result.output).toContain('User');
      expect(result.output).toContain('created');
    });
  });

  describe('Command chaining with &&', () => {
    it('should execute multiple commands with &&', () => {
      const result = executeCommand('echo first && echo second', initialState);
      expect(result.output).toContain('first');
      expect(result.output).toContain('second');
    });

    it('should stop on error with &&', () => {
      const result = executeCommand('ls /nonexistent && echo should not run', initialState);
      expect(result.isError).toBe(true);
      expect(result.output).not.toContain('should not run');
    });
  });

  describe('Pipes', () => {
    it('should pipe to grep', () => {
      const result = executeCommand('ls | grep readme', initialState);
      expect(result.output).toContain('readme.txt');
      expect(result.output).not.toContain('file.txt');
    });

    it('should pipe to head', () => {
      const result = executeCommand('ls | head', initialState);
      const lines = result.output.split('\n');
      expect(lines.length).toBeLessThanOrEqual(5);
    });

    it('should pipe to tail', () => {
      const result = executeCommand('ls | tail', initialState);
      const lines = result.output.split('\n');
      expect(lines.length).toBeLessThanOrEqual(5);
    });
  });

  describe('Redirection', () => {
    it('should redirect output with >', () => {
      const result = executeCommand('echo hello > output.txt', initialState);
      expect(result.output).toBe('');
      const catResult = executeCommand('cat output.txt', result.state);
      expect(catResult.output).toBe('hello');
    });

    it('should append output with >>', () => {
      const first = executeCommand('echo first > output.txt', initialState);
      const result = executeCommand('echo second >> output.txt', first.state);
      expect(result.output).toBe('');
      const catResult = executeCommand('cat output.txt', result.state);
      expect(catResult.output).toBe('first\nsecond');
    });
  });

  describe('Background jobs', () => {
    it('should run command in background with &', () => {
      const result = executeCommand('sleep 10 &', initialState);
      expect(result.output).toContain('Started');
      expect(result.output).toContain('background');
      expect(result.state.processes.some(p => p.command === 'sleep 10')).toBe(true);
    });
  });

  describe('Auto-complete commands list', () => {
    it('should include common commands', () => {
      expect(AUTOCOMPLETE_COMMANDS).toContain('ls');
      expect(AUTOCOMPLETE_COMMANDS).toContain('cd');
      expect(AUTOCOMPLETE_COMMANDS).toContain('sudo');
      expect(AUTOCOMPLETE_COMMANDS).toContain('chmod');
      expect(AUTOCOMPLETE_COMMANDS).toContain('systemctl');
      expect(AUTOCOMPLETE_COMMANDS).toContain('apt');
      expect(AUTOCOMPLETE_COMMANDS).toContain('ssh');
    });

    it('should include new commands like exit', () => {
      expect(AUTOCOMPLETE_COMMANDS).toContain('exit');
      expect(AUTOCOMPLETE_COMMANDS).toContain('aa-status');
    });
  });

  describe('Command log capping', () => {
    it('should cap command log at 500 entries', () => {
      let state = initialState;
      for (let i = 0; i < 600; i++) {
        state = executeCommand(`echo test${i}`, state).state;
      }
      expect(state.commandLog.length).toBe(500);
      expect(state.commandLog[0]).toBe('echo test100'); // First 100 removed
      expect(state.commandLog[499]).toBe('echo test599'); // Last entry
    });
  });
});
