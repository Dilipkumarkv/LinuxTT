import { 
  isRoot, 
  canSudo, 
  handleSudo, 
  checkSudoTimeout,
  createUser,
  createGroup,
  modifyUser,
  changePassword,
  changeAge,
  getUserInfo,
  getUserGroups
} from '../modules/userManager';
import { ShellState } from '../../types';
import { createInitialShellState } from '../linuxShell';

describe('User Manager', () => {
  let initialState: ShellState;

  beforeEach(() => {
    initialState = createInitialShellState();
  });

  describe('isRoot', () => {
    it('should return false for student user', () => {
      expect(isRoot(initialState)).toBe(false);
    });

    it('should return true when effectiveUser is root', () => {
      initialState.effectiveUser = 'root';
      expect(isRoot(initialState)).toBe(true);
    });
  });

  describe('canSudo', () => {
    it('should return true for student (in sudo group)', () => {
      expect(canSudo(initialState)).toBe(true);
    });

    it('should return false for user without sudo group', () => {
      const state = { ...initialState, user: 'testuser' };
      state.users = { ...state.users, testuser: { groups: ['testuser'], passwordSet: true, maxDays: 90 } };
      expect(canSudo(state)).toBe(false);
    });
  });

  describe('handleSudo', () => {
    it('should return usage error when no command provided', () => {
      const result = handleSudo([], initialState);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('usage: sudo <command>');
    });

    it('should deny sudo for user not in sudoers', () => {
      const state = { ...initialState, user: 'nonsudo' };
      state.users = { ...state.users, nonsudo: { groups: ['nonsudo'], passwordSet: true, maxDays: 90 } };
      const result = handleSudo(['whoami'], state);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('not in the sudoers file');
    });

    it('should elevate to root and run command', () => {
      const result = handleSudo(['whoami'], initialState);
      expect(result.state.effectiveUser).toBe('root');
      expect(result.state.sudoTimeout).toBeGreaterThan(Date.now());
      expect(result.output).toContain('root');
    });

    it('should elevate to root without command', () => {
      const result = handleSudo([], initialState);
      // This returns usage error, but let's test with just 'sudo'
      const result2 = handleSudo(['sudo'], initialState);
      expect(result2.state.effectiveUser).toBe('root');
      expect(result2.state.sudoTimeout).toBeGreaterThan(Date.now());
    });
  });

  describe('checkSudoTimeout', () => {
    it('should drop privileges when timeout expires', () => {
      const state = { ...initialState, effectiveUser: 'root', sudoTimeout: Date.now() - 1000 };
      checkSudoTimeout(state);
      expect(state.effectiveUser).toBe('student');
      expect(state.sudoTimeout).toBe(0);
    });

    it('should keep privileges when timeout not expired', () => {
      const state = { ...initialState, effectiveUser: 'root', sudoTimeout: Date.now() + 100000 };
      checkSudoTimeout(state);
      expect(state.effectiveUser).toBe('root');
      expect(state.sudoTimeout).toBeGreaterThan(Date.now());
    });
  });

  describe('createUser', () => {
    it('should fail without root', () => {
      const result = createUser('newuser', initialState, false);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('requires root');
    });

    it('should create user with root', () => {
      const result = createUser('newuser', initialState, true);
      expect(result.isError).toBeFalsy();
      expect(result.output).toContain('User');
      expect(result.output).toContain('created');
      expect(initialState.users.newuser).toBeDefined();
      expect(initialState.users.newuser.groups).toContain('newuser');
    });

    it('should fail if user already exists', () => {
      createUser('existing', initialState, true);
      const result = createUser('existing', initialState, true);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('already exists');
    });
  });

  describe('createGroup', () => {
    it('should fail without root', () => {
      const result = createGroup('newgroup', initialState, false);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('requires root');
    });

    it('should create group with root', () => {
      const result = createGroup('newgroup', initialState, true);
      expect(result.isError).toBeFalsy();
      expect(result.output).toContain('Group');
      expect(result.output).toContain('created');
      expect(initialState.groups).toContain('newgroup');
    });
  });

  describe('modifyUser', () => {
    it('should fail without root', () => {
      const result = modifyUser(0, ['usermod', '-aG', 'sudo', 'student'], initialState, false);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('requires root');
    });

    it('should add user to group with root', () => {
      initialState.groups.push('developers');
      const result = modifyUser(0, ['usermod', '-aG', 'developers', 'student'], initialState, true);
      expect(result.isError).toBeFalsy();
      expect(result.output).toContain('Added user');
      expect(initialState.users.student.groups).toContain('developers');
    });

    it('should fail with invalid syntax', () => {
      const result = modifyUser(-1, ['usermod', 'student'], initialState, true);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('usage: usermod');
    });
  });

  describe('changePassword', () => {
    it('should allow user to change own password', () => {
      const result = changePassword('student', initialState, false);
      expect(result.isError).toBeFalsy();
      expect(result.output).toContain('password updated');
      expect(initialState.users.student.passwordSet).toBe(true);
    });

    it('should require root to change other user password', () => {
      const result = changePassword('root', initialState, false);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('requires root');
    });

    it('should allow root to change any password', () => {
      const result = changePassword('root', initialState, true);
      expect(result.isError).toBeFalsy();
      expect(result.output).toContain('password updated');
    });
  });

  describe('changeAge', () => {
    it('should require root', () => {
      const result = changeAge('student', 60, initialState, false);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('requires root');
    });

    it('should set max days with root', () => {
      const result = changeAge('student', 60, initialState, true);
      expect(result.isError).toBeFalsy();
      expect(result.output).toContain('60 days');
      expect(initialState.users.student.maxDays).toBe(60);
    });
  });

  describe('getUserInfo', () => {
    it('should return user info', () => {
      const result = getUserInfo('student', initialState);
      expect(result.isError).toBeFalsy();
      expect(result.output).toContain('uid=1000(student)');
      expect(result.output).toContain('groups=student,sudo');
    });

    it('should return error for non-existent user', () => {
      const result = getUserInfo('nonexistent', initialState);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('no such user');
    });
  });

  describe('getUserGroups', () => {
    it('should return user groups', () => {
      const result = getUserGroups('student', initialState);
      expect(result.isError).toBeFalsy();
      expect(result.output).toBe('student : student sudo');
    });

    it('should return error for non-existent user', () => {
      const result = getUserGroups('nonexistent', initialState);
      expect(result.isError).toBe(true);
      expect(result.output).toContain('no such user');
    });
  });
});
