export type UserRole = 'admin' | 'user';
export type UserStatus = 'active' | 'suspended' | 'blocked';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: UserRole;
  status: UserStatus;
  blockReason?: string;
  blockedAt?: string | null;
  unblockedNotice?: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface SessionRecord {
  token: string;
  userId: string;
  role: UserRole;
  rememberMe: boolean;
  createdAt: string;
  expiresAt: string;
}

export type ErrorLevel = 'error' | 'warning' | 'info';

export interface AppErrorLog {
  id: string;
  level: ErrorLevel;
  source: string;
  message: string;
  timestamp: string;
}

export interface ToastMessage {
  id: string;
  level: 'success' | 'error' | 'warning' | 'info';
  text: string;
}

export type SupportCategory = 'General' | 'Bug' | 'Feature' | 'Account';

export interface SupportMessage {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  category: SupportCategory;
  subject: string;
  body: string;
  status: 'unread' | 'read' | 'resolved';
  adminReply?: string;
  repliedAt?: string | null;
  createdAt: string;
}

export interface SystemSettings {
  contactSupportEnabled: boolean;
  disabledMessage: string;
  updatedAt: string;
}
