import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  blockUserAccount,
  DEMO_ADMIN_EMAIL,
  destroySession,
  ensureSeedUsers,
  getActiveSession,
  loadUsers,
  loginUser,
  registerUser,
  unblockUserAccount,
  updateUserStatus,
} from '../store/authService';
import {
  loadSupportMessages,
  replyToSupportMessage,
  sendSupportMessage,
  toggleContactSupport,
} from '../store/supportService';
import {
  cacheManager,
  clearErrorLogs,
  loadErrorLogs,
  recordErrorLog,
} from '../utils/browserStorage';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('Auth, Session, Cache & Error Management', () => {
  beforeAll(() => {
    Object.defineProperty(window, 'localStorage', {
      value: createMemoryStorage(),
      configurable: true,
    });
  });

  beforeEach(() => {
    window.localStorage.clear();
    document.cookie = 'five_chrono_session=; Max-Age=0; Path=/';
    cacheManager.invalidate();
    clearErrorLogs();
  });

  it('seeds default admin and supports login + cookie session persistence', async () => {
    const seeded = await ensureSeedUsers();
    expect(seeded.some((u) => u.email === DEMO_ADMIN_EMAIL && u.role === 'admin')).toBe(true);

    const registered = await registerUser('Session Tester', 'session@5chrono.local', 'TestPass123', 'admin');
    const { user, session } = await loginUser(
      registered.email,
      'TestPass123',
      true
    );
    expect(user.role).toBe('admin');
    expect(session.rememberMe).toBe(true);
    expect(document.cookie).toContain('five_chrono_session=');

    const active = getActiveSession();
    expect(active?.userId).toBe(user.id);

    destroySession();
    expect(getActiveSession()).toBeNull();
  });

  it('blocks suspended users from logging in and logs warning', async () => {
    const newUser = await registerUser('Test User', 'test@5chrono.local', 'Secret123');
    updateUserStatus(newUser.id, 'suspended');

    await expect(
      loginUser('test@5chrono.local', 'Secret123', false)
    ).rejects.toThrow(/suspended/i);

    const logs = loadErrorLogs();
    expect(logs.length).toBeGreaterThan(0);
    expect(logs[0].level).toBe('warning');
  });

  it('manages in-memory cache invalidation and error log clearing', () => {
    cacheManager.set('user-1:state', { ok: true }, 60);
    expect(cacheManager.get<{ ok: boolean }>('user-1:state')?.ok).toBe(true);

    cacheManager.invalidate('user-1');
    expect(cacheManager.get('user-1:state')).toBeNull();

    recordErrorLog('error', 'unitTest', 'Sample error');
    expect(loadErrorLogs().length).toBe(1);
    clearErrorLogs();
    expect(loadErrorLogs().length).toBe(0);
  });

  it('supports blocking with reason, unblocking notice, and support inbox lock', async () => {
    const user = await registerUser('Alex', 'alex@5chrono.local', 'Pass@123');
    blockUserAccount(user.id, 'Repeated misuse');

    await expect(loginUser('alex@5chrono.local', 'Pass@123', false)).rejects.toThrow(
      /ACCOUNT_BLOCKED::Repeated misuse/
    );

    unblockUserAccount(user.id);
    const updated = loadUsers().find((u) => u.id === user.id);
    expect(updated?.status).toBe('active');
    expect(updated?.unblockedNotice).toBe(true);

    const msg = sendSupportMessage({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      category: 'Account',
      subject: 'Question',
      body: 'Thanks for unblocking my account!',
    });
    expect(loadSupportMessages().length).toBe(1);

    replyToSupportMessage(msg.id, 'You are welcome!');
    expect(loadSupportMessages()[0].status).toBe('resolved');

    toggleContactSupport(false);
    expect(() =>
      sendSupportMessage({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        category: 'General',
        subject: 'Locked test',
        body: 'Should fail when disabled',
      })
    ).toThrow(/disabled by admin/i);
  });
});
