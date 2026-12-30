import type { AuthUser, SessionRecord, UserRole, UserStatus } from '../types/auth';
import {
  deleteCookie,
  getCookie,
  recordErrorLog,
  SESSION_COOKIE_NAME,
  setCookie,
} from '../utils/browserStorage';

const USERS_KEY = 'five_chrono_users_v1';
const SESSION_KEY = 'five_chrono_session_record_v1';

// Default admin credentials (stored as salted SHA-256 hash — no plaintext password in bundle)
export const DEMO_ADMIN_EMAIL = 'vkr70628!@gmail.com';
const DEFAULT_ADMIN_SALT = 'f63d8e0819f73eb46a9d3d38';
const DEFAULT_ADMIN_HASH =
  'f126238d1051f5110af81a103268fbfe1a2726a102847d8d392c26efc59d02c8';

function randomToken(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, '0')
    ).join('');
  }
  // Fallback deterministic hash for non-WebCrypto test runtimes
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return `fb-${Math.abs(hash).toString(16)}`;
}

export function loadUsers(): AuthUser[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    recordErrorLog('error', 'authService.loadUsers', String(err));
    return [];
  }
}

export function saveUsers(users: AuthUser[]): void {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (err) {
    recordErrorLog('error', 'authService.saveUsers', String(err));
  }
}

export async function ensureSeedUsers(): Promise<AuthUser[]> {
  const existing = loadUsers();
  if (existing.length > 0) {
    // Migrate legacy default admin email/password if still using the old demo record
    const legacyIdx = existing.findIndex(
      (u) => u.id === 'user-admin' && u.email.toLowerCase() === 'admin@5chrono.local'
    );
    if (legacyIdx !== -1) {
      const updated = existing.map((u, idx) =>
        idx === legacyIdx
          ? {
              ...u,
              email: DEMO_ADMIN_EMAIL,
              passwordHash: DEFAULT_ADMIN_HASH,
              salt: DEFAULT_ADMIN_SALT,
              role: 'admin' as const,
              status: 'active' as const,
            }
          : u
      );
      saveUsers(updated);
      return updated;
    }
    return existing;
  }

  const admin: AuthUser = {
    id: 'user-admin',
    name: 'Admin Owner',
    email: DEMO_ADMIN_EMAIL,
    passwordHash: DEFAULT_ADMIN_HASH,
    salt: DEFAULT_ADMIN_SALT,
    role: 'admin',
    status: 'active',
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };

  saveUsers([admin]);
  return [admin];
}

function saveSessionRecord(session: SessionRecord): void {
  const maxAgeSeconds = session.rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 4;
  setCookie(SESSION_COOKIE_NAME, session.token, maxAgeSeconds);
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (err) {
    recordErrorLog('error', 'authService.saveSession', String(err));
  }
}

export function getActiveSession(): SessionRecord | null {
  try {
    const cookieToken = getCookie(SESSION_COOKIE_NAME);
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as SessionRecord;

    if (!session.token || !session.userId) return null;
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      destroySession();
      recordErrorLog('info', 'authService.session', 'Session expired and was cleared.');
      return null;
    }

    // If cookie is present, ensure it matches stored session token
    if (cookieToken && cookieToken !== session.token) {
      destroySession();
      return null;
    }

    // Re-sync cookie if missing in an environment that blocks/cleared cookies
    if (!cookieToken) {
      const remaining = Math.max(
        60,
        Math.floor((new Date(session.expiresAt).getTime() - Date.now()) / 1000)
      );
      setCookie(SESSION_COOKIE_NAME, session.token, remaining);
    }

    return session;
  } catch {
    return null;
  }
}

export function destroySession(): void {
  deleteCookie(SESSION_COOKIE_NAME);
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

export async function loginUser(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<{ user: AuthUser; session: SessionRecord }> {
  const users = await ensureSeedUsers();
  const normalized = email.trim().toLowerCase();
  const user = users.find((u) => u.email.toLowerCase() === normalized);

  if (!user) {
    recordErrorLog('warning', 'authService.login', `Failed login for unknown email: ${normalized}`);
    throw new Error('No account found with that email.');
  }
  if (user.status === 'blocked') {
    recordErrorLog(
      'warning',
      'authService.login',
      `Blocked account login attempt: ${normalized}${user.blockReason ? ` (${user.blockReason})` : ''}`
    );
    const err = new Error(
      user.blockReason
        ? `ACCOUNT_BLOCKED::${user.blockReason}`
        : 'ACCOUNT_BLOCKED::Your account has been blocked by an administrator.'
    );
    throw err;
  }
  if (user.status === 'suspended') {
    recordErrorLog('warning', 'authService.login', `Suspended account login attempt: ${normalized}`);
    throw new Error('This account is suspended. Contact an administrator.');
  }

  const candidateHash = await hashPassword(password, user.salt);
  if (candidateHash !== user.passwordHash) {
    recordErrorLog('warning', 'authService.login', `Invalid password for: ${normalized}`);
    throw new Error('Incorrect password. Please try again.');
  }

  const updatedUser: AuthUser = {
    ...user,
    lastLoginAt: new Date().toISOString(),
  };
  saveUsers(users.map((u) => (u.id === user.id ? updatedUser : u)));

  const ttlMs = rememberMe ? 1000 * 60 * 60 * 24 * 7 : 1000 * 60 * 60 * 4;
  const session: SessionRecord = {
    token: randomToken(24),
    userId: user.id,
    role: user.role,
    rememberMe,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + ttlMs).toISOString(),
  };
  saveSessionRecord(session);
  return { user: updatedUser, session };
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
  role: UserRole = 'user'
): Promise<AuthUser> {
  const trimmedName = name.trim();
  const normalized = email.trim().toLowerCase();

  if (trimmedName.length < 2) {
    throw new Error('Please enter your name (at least 2 characters).');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error('Please enter a valid email address.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const users = await ensureSeedUsers();
  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('An account with this email already exists.');
  }

  const salt = randomToken(8);
  const passwordHash = await hashPassword(password, salt);
  const newUser: AuthUser = {
    id: `user-${Date.now()}-${randomToken(3)}`,
    name: trimmedName,
    email: normalized,
    passwordHash,
    salt,
    role,
    status: 'active',
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };

  saveUsers([...users, newUser]);
  return newUser;
}

export function updateUserRole(userId: string, role: UserRole): AuthUser[] {
  const users = loadUsers();
  const updated = users.map((u) => (u.id === userId ? { ...u, role } : u));
  saveUsers(updated);
  return updated;
}

export function updateUserStatus(userId: string, status: UserStatus): AuthUser[] {
  const users = loadUsers();
  const updated = users.map((u) => (u.id === userId ? { ...u, status } : u));
  saveUsers(updated);
  return updated;
}

export function blockUserAccount(userId: string, reason: string): AuthUser[] {
  const users = loadUsers();
  const cleanReason = reason.trim() || 'Blocked by administrator.';
  const updated = users.map((u) =>
    u.id === userId
      ? {
          ...u,
          status: 'blocked' as const,
          blockReason: cleanReason,
          blockedAt: new Date().toISOString(),
          unblockedNotice: false,
        }
      : u
  );
  saveUsers(updated);
  recordErrorLog('warning', 'admin.blockUser', `User ${userId} blocked: ${cleanReason}`);
  return updated;
}

export function unblockUserAccount(userId: string): AuthUser[] {
  const users = loadUsers();
  const updated = users.map((u) =>
    u.id === userId
      ? {
          ...u,
          status: 'active' as const,
          blockReason: undefined,
          blockedAt: null,
          unblockedNotice: true,
        }
      : u
  );
  saveUsers(updated);
  recordErrorLog('info', 'admin.unblockUser', `User ${userId} unblocked.`);
  return updated;
}

export function clearUnblockedNotice(userId: string): void {
  const users = loadUsers();
  const updated = users.map((u) =>
    u.id === userId ? { ...u, unblockedNotice: false } : u
  );
  saveUsers(updated);
}

export function deleteUserAccount(userId: string): AuthUser[] {
  const users = loadUsers();
  const updated = users.filter((u) => u.id !== userId);
  saveUsers(updated);
  try {
    window.localStorage.removeItem(`five_chrono_data_v2_${userId}`);
  } catch {
    // Ignore
  }
  return updated;
}
