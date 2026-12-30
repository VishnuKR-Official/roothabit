import type { AppErrorLog } from '../types/auth';

const ERROR_LOG_KEY = 'five_chrono_error_logs_v1';
const MAX_LOGS = 100;

export function loadErrorLogs(): AppErrorLog[] {
  try {
    const raw = window.localStorage.getItem(ERROR_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordErrorLog(
  level: AppErrorLog['level'],
  source: string,
  message: string
): AppErrorLog {
  const entry: AppErrorLog = {
    id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    level,
    source,
    message,
    timestamp: new Date().toISOString(),
  };
  try {
    const existing = loadErrorLogs();
    const updated = [entry, ...existing].slice(0, MAX_LOGS);
    window.localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage failures while logging
  }
  return entry;
}

export function clearErrorLogs(): void {
  try {
    window.localStorage.removeItem(ERROR_LOG_KEY);
  } catch {
    // Ignore
  }
}

// ------------------------------------------------------------------
// Browser Cookie Utilities (used for session token persistence)
// ------------------------------------------------------------------

export const SESSION_COOKIE_NAME = 'five_chrono_session';

export function setCookie(name: string, value: string, maxAgeSeconds: number): void {
  const encoded = encodeURIComponent(value);
  document.cookie = `${name}=${encoded}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax`;
}

export function getCookie(name: string): string | null {
  const target = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(target)) {
      return decodeURIComponent(trimmed.slice(target.length));
    }
  }
  return null;
}

export function deleteCookie(name: string): void {
  document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
}

// ------------------------------------------------------------------
// Lightweight In-Memory + localStorage Cache Manager
// ------------------------------------------------------------------

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

export const cacheManager = {
  get<T>(key: string): T | null {
    const entry = memoryCache.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      memoryCache.delete(key);
      return null;
    }
    return entry.value;
  },

  set<T>(key: string, value: T, ttlSeconds = 300): void {
    memoryCache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  },

  invalidate(prefix?: string): void {
    if (!prefix) {
      memoryCache.clear();
      return;
    }
    for (const key of memoryCache.keys()) {
      if (key.startsWith(prefix)) {
        memoryCache.delete(key);
      }
    }
  },

  stats(): { memoryEntries: number; localStorageBytes: number; localStorageKeys: number } {
    let bytes = 0;
    let keys = 0;
    try {
      keys = window.localStorage.length;
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (!k) continue;
        const v = window.localStorage.getItem(k) ?? '';
        bytes += (k.length + v.length) * 2;
      }
    } catch {
      // Ignore
    }
    return {
      memoryEntries: memoryCache.size,
      localStorageBytes: bytes,
      localStorageKeys: keys,
    };
  },
};
