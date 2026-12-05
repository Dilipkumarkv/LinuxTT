import { 
  sanitizeContent, 
  makeFile, 
  makeDir, 
  resolvePath, 
  getNode, 
  getParentAndName, 
  octalToRwx, 
  applySymbolicChmod, 
  renderTree, 
  validatePath,
  cloneState 
} from '../modules/fileSystem';
import { ShellFileNode, ShellState } from '../../types';

describe('File System Utilities', () => {
  describe('sanitizeContent', () => {
    it('should remove script tags', () => {
      const malicious = '<script>alert("xss")</script>Hello';
      expect(sanitizeContent(malicious)).toBe('Hello');
    });

    it('should remove all HTML tags', () => {
      const html = '<div><span>test</span></div>';
      expect(sanitizeContent(html)).toBe('test');
    });

    it('should remove javascript: protocols', () => {
      const malicious = 'javascript:alert(1)';
      expect(sanitizeContent(malicious)).toBe('alert(1)');
    });

    it('should remove on* event handlers', () => {
      const malicious = 'onclick="alert(1)"';
      expect(sanitizeContent(malicious)).toBe('alert(1)"');
    });

    it('should remove data:text/html URIs', () => {
      const malicious = 'data:text/html,<script>alert(1)</script>';
      // Both the dangerous protocol and the script payload are stripped
      expect(sanitizeContent(malicious)).toBe(',');
      expect(sanitizeContent('data:text/html;base64,PHNjcmlwdD4=')).not.toContain('data:text/html');
    });

    it('should preserve normal text', () => {
      const normal = 'Hello World\nLine 2';
      expect(sanitizeContent(normal)).toBe('Hello World\nLine 2');
    });
  });

  describe('makeFile', () => {
    it('should create a file with sanitized content', () => {
      const file = makeFile('test.txt', '<script>alert(1)</script>Hello');
      expect(file.type).toBe('file');
      expect(file.name).toBe('test.txt');
      expect(file.content).toBe('Hello');
      expect(file.permissions).toBe('rw-r--r--');
      expect(file.octal).toBe('644');
      expect(file.owner).toBe('student');
      expect(file.group).toBe('student');
      expect(file.size).toBe(5); // "Hello".length
    });

    it('should allow custom permissions and ownership', () => {
      const file = makeFile('secret.txt', 'secret', 'rw-------', '600', 'root', 'root');
      expect(file.permissions).toBe('rw-------');
      expect(file.octal).toBe('600');
      expect(file.owner).toBe('root');
      expect(file.group).toBe('root');
    });
  });

  describe('makeDir', () => {
    it('should create a directory with default values', () => {
      const dir = makeDir('testdir');
      expect(dir.type).toBe('dir');
      expect(dir.name).toBe('testdir');
      expect(dir.permissions).toBe('rwxr-xr-x');
      expect(dir.octal).toBe('755');
      expect(dir.owner).toBe('root');
      expect(dir.group).toBe('root');
      expect(dir.size).toBe(4096);
      expect(dir.children).toEqual({});
    });

    it('should allow nested children', () => {
      const childFile = makeFile('child.txt', 'content');
      const dir = makeDir('parent', { 'child.txt': childFile });
      expect(dir.children?.['child.txt']).toBe(childFile);
    });
  });

  describe('validatePath', () => {
    it('should allow paths within allowed roots', () => {
      expect(validatePath('/home/student/file.txt')).toBe('/home/student/file.txt');
      expect(validatePath('/tmp/test')).toBe('/tmp/test');
      expect(validatePath('/mnt/data/file')).toBe('/mnt/data/file');
      expect(validatePath('/var/www/html/index.html')).toBe('/var/www/html/index.html');
    });

    it('should allow /etc paths', () => {
      expect(validatePath('/etc/passwd')).toBe('/etc/passwd');
      expect(validatePath('/etc/hostname')).toBe('/etc/hostname');
    });

    it('should allow /bin, /lib, /boot paths', () => {
      expect(validatePath('/bin/bash')).toBe('/bin/bash');
      expect(validatePath('/lib/x86_64-linux-gnu/libc.so.6')).toBe('/lib/x86_64-linux-gnu/libc.so.6');
      expect(validatePath('/boot/loader.conf')).toBe('/boot/loader.conf');
    });

    it('should block path traversal attempts', () => {
      expect(validatePath('/home/student/../../etc/passwd')).toBe('/home/student');
      expect(validatePath('/tmp/../../../etc/shadow')).toBe('/home/student');
      expect(validatePath('/mnt/data/../../../root/.ssh/id_rsa')).toBe('/home/student');
    });

    it('should normalize paths with . and ..', () => {
      expect(validatePath('/home/student/./notes/../file.txt')).toBe('/home/student/file.txt');
      expect(validatePath('/home/student/../student/file.txt')).toBe('/home/student/file.txt');
    });
  });

  describe('resolvePath', () => {
    it('should resolve relative paths', () => {
      expect(resolvePath('/home/student', 'file.txt')).toBe('/home/student/file.txt');
      expect(resolvePath('/home/student', 'dir/file.txt')).toBe('/home/student/dir/file.txt');
    });

    it('should handle absolute paths', () => {
      expect(resolvePath('/home/student', '/etc/passwd')).toBe('/etc/passwd');
    });

    it('should handle tilde expansion', () => {
      expect(resolvePath('/home/student', '~')).toBe('/home/student');
      expect(resolvePath('/home/student', '~/file.txt')).toBe('/home/student/file.txt');
    });

    it('should handle empty target', () => {
      expect(resolvePath('/home/student', '')).toBe('/home/student');
    });

    it('should block path traversal via resolvePath', () => {
      expect(resolvePath('/home/student', '../../etc/passwd')).toBe('/home/student');
    });
  });

  describe('getNode', () => {
    it('should return root fs for /', () => {
      const rootFs = makeDir('/', { home: makeDir('home') });
      expect(getNode(rootFs, '/')).toBe(rootFs);
    });

    it('should navigate nested paths', () => {
      const rootFs = makeDir('/', { 
        home: makeDir('home', { 
          student: makeDir('student', { 'file.txt': makeFile('file.txt', 'content') }) 
        }) 
      });
      const node = getNode(rootFs, '/home/student/file.txt');
      expect(node).not.toBeNull();
      expect(node?.name).toBe('file.txt');
      expect(node?.type).toBe('file');
      expect(node?.content).toBe('content');
    });

    it('should return null for non-existent paths', () => {
      const rootFs = makeDir('/', { home: makeDir('home') });
      expect(getNode(rootFs, '/home/nonexistent')).toBeNull();
      expect(getNode(rootFs, '/home/student/file.txt')).toBeNull();
    });

    it('should return null when traversing through a file', () => {
      const rootFs = makeDir('/', { 
        home: makeDir('home', { 
          'file.txt': makeFile('file.txt', 'content') 
        }) 
      });
      expect(getNode(rootFs, '/home/file.txt/inside')).toBeNull();
    });
  });

  describe('getParentAndName', () => {
    it('should return parent and name for nested paths', () => {
      const rootFs = makeDir('/', { 
        home: makeDir('home', { 
          student: makeDir('student') 
        }) 
      });
      const { parent, name } = getParentAndName(rootFs, '/home/student/file.txt');
      expect(parent?.name).toBe('student');
      expect(name).toBe('file.txt');
    });

    it('should handle root directory', () => {
      const rootFs = makeDir('/');
      const { parent, name } = getParentAndName(rootFs, '/');
      expect(parent).toBeNull();
      expect(name).toBe('/');
    });

    it('should handle top-level directories', () => {
      const rootFs = makeDir('/', { home: makeDir('home') });
      const { parent, name } = getParentAndName(rootFs, '/home');
      expect(parent?.name).toBe('/');
      expect(name).toBe('home');
    });
  });

  describe('octalToRwx', () => {
    it('should convert 3-digit octal', () => {
      expect(octalToRwx('755')).toBe('rwxr-xr-x');
      expect(octalToRwx('644')).toBe('rw-r--r--');
      expect(octalToRwx('600')).toBe('rw-------');
      expect(octalToRwx('700')).toBe('rwx------');
      expect(octalToRwx('000')).toBe('---------');
    });

    it('should convert 4-digit octal (stripping leading digit)', () => {
      expect(octalToRwx('0755')).toBe('rwxr-xr-x');
      expect(octalToRwx('0644')).toBe('rw-r--r--');
    });

    it('should return null for invalid octal', () => {
      expect(octalToRwx('999')).toBeNull();
      expect(octalToRwx('abc')).toBeNull();
      expect(octalToRwx('75')).toBeNull();
    });
  });

  describe('applySymbolicChmod', () => {
    it('should add permissions', () => {
      const result = applySymbolicChmod('rw-r--r--', 'u+x');
      expect(result).not.toBeNull();
      expect(result!.rwx).toBe('rwxr--r--');
      expect(result!.octal).toBe('744');
    });

    it('should remove permissions', () => {
      const result = applySymbolicChmod('rwxr-xr-x', 'o-r');
      expect(result).not.toBeNull();
      expect(result!.rwx).toBe('rwxr-x--x');
      expect(result!.octal).toBe('751');
    });

    it('should set permissions', () => {
      const result = applySymbolicChmod('rwxrwxrwx', 'u=rw');
      expect(result).not.toBeNull();
      expect(result!.rwx).toBe('rw-rwxrwx');
      expect(result!.octal).toBe('677');
    });

    it('should handle multiple targets (ugo)', () => {
      const result = applySymbolicChmod('---------', 'a+r');
      expect(result).not.toBeNull();
      expect(result!.rwx).toBe('r--r--r--');
      expect(result!.octal).toBe('444');
    });

    it('should handle comma-separated expressions', () => {
      const result = applySymbolicChmod('rw-r--r--', 'u+x,g+w');
      expect(result).not.toBeNull();
      expect(result!.rwx).toBe('rwxrw-r--');
      expect(result!.octal).toBe('764');
    });

    it('should return null for invalid expressions', () => {
      expect(applySymbolicChmod('rw-r--r--', 'invalid')).toBeNull();
      expect(applySymbolicChmod('rw-r--r--', 'u+')).toBeNull();
    });
  });

  describe('renderTree', () => {
    it('should render a simple directory tree', () => {
      const rootFs = makeDir('/', { 
        home: makeDir('home', { 
          student: makeDir('student', { 'file.txt': makeFile('file.txt', 'content') }) 
        }) 
      });
      const lines = renderTree(rootFs);
      expect(lines).toContain('/');
      expect(lines.some(l => l.includes('home/'))).toBe(true);
      expect(lines.some(l => l.includes('student/'))).toBe(true);
      expect(lines.some(l => l.includes('file.txt'))).toBe(true);
    });

    it('should respect depth limit', () => {
      const deep = makeDir('/', { 
        a: makeDir('a', { 
          b: makeDir('b', { 
            c: makeDir('c', { 
              d: makeDir('d', { 'file.txt': makeFile('file.txt', 'content') }) 
            }) 
          }) 
        }) 
      });
      const lines = renderTree(deep);
      // Should only go 3 levels deep (depth > 3 returns [])
      expect(lines.join('\n')).not.toContain('file.txt');
    });
  });

  describe('cloneState', () => {
    it('should create a deep copy of ShellState', () => {
      const state: ShellState = {
        cwd: '/home/student',
        user: 'student',
        effectiveUser: 'student',
        sudoTimeout: 0,
        hostname: 'linuxlab',
        shellName: 'bash',
        fs: makeDir('/'),
        users: { student: { groups: ['student'], passwordSet: true, maxDays: 90 } },
        groups: ['student'],
        processes: [],
        loadedModules: [],
        cronJobs: [],
        atJobs: [],
        ufwEnabled: false,
        ufwRules: [],
        mountedDrives: [],
        lvmPVs: [],
        lvmVGs: [],
        installedPackages: [],
        services: {},
        fail2banEnabled: false,
        sshKeyGenerated: false,
        swapEnabled: true,
        namedPipes: [],
        commandLog: ['ls', 'cd'],
      };

      const cloned = cloneState(state);
      expect(cloned).toEqual(state);
      expect(cloned).not.toBe(state);
      expect(cloned.fs).not.toBe(state.fs);
      expect(cloned.commandLog).not.toBe(state.commandLog);
    });
  });
});
