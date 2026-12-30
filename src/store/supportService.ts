import type { SupportCategory, SupportMessage, SystemSettings } from '../types/auth';
import { recordErrorLog } from '../utils/browserStorage';

const MESSAGES_KEY = 'five_chrono_support_messages_v1';
const SETTINGS_KEY = 'five_chrono_system_settings_v1';

const DEFAULT_SETTINGS: SystemSettings = {
  contactSupportEnabled: true,
  disabledMessage: 'Contact / Support option is currently disabled by admin.',
  updatedAt: new Date().toISOString(),
};

export function loadSystemSettings(): SystemSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SystemSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      contactSupportEnabled:
        typeof parsed.contactSupportEnabled === 'boolean'
          ? parsed.contactSupportEnabled
          : DEFAULT_SETTINGS.contactSupportEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSystemSettings(settings: SystemSettings): SystemSettings {
  const next: SystemSettings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch (err) {
    recordErrorLog('error', 'supportService.saveSettings', String(err));
  }
  return next;
}

export function toggleContactSupport(
  enabled: boolean,
  disabledMessage?: string
): SystemSettings {
  const current = loadSystemSettings();
  return saveSystemSettings({
    ...current,
    contactSupportEnabled: enabled,
    disabledMessage: disabledMessage?.trim() || current.disabledMessage,
  });
}

export function loadSupportMessages(): SupportMessage[] {
  try {
    const raw = window.localStorage.getItem(MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSupportMessages(messages: SupportMessage[]): void {
  try {
    window.localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  } catch (err) {
    recordErrorLog('error', 'supportService.saveMessages', String(err));
  }
}

export function sendSupportMessage(input: {
  userId: string;
  userName: string;
  userEmail: string;
  category: SupportCategory;
  subject: string;
  body: string;
}): SupportMessage {
  const settings = loadSystemSettings();
  if (!settings.contactSupportEnabled) {
    throw new Error(settings.disabledMessage);
  }
  if (input.subject.trim().length < 2) {
    throw new Error('Please enter a short subject.');
  }
  if (input.body.trim().length < 5) {
    throw new Error('Please enter a message (at least 5 characters).');
  }

  const msg: SupportMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: input.userId,
    userName: input.userName,
    userEmail: input.userEmail,
    category: input.category,
    subject: input.subject.trim(),
    body: input.body.trim(),
    status: 'unread',
    createdAt: new Date().toISOString(),
  };

  const existing = loadSupportMessages();
  saveSupportMessages([msg, ...existing]);
  return msg;
}

export function replyToSupportMessage(
  messageId: string,
  replyText: string
): SupportMessage[] {
  const messages = loadSupportMessages();
  const updated = messages.map((m) =>
    m.id === messageId
      ? {
          ...m,
          adminReply: replyText.trim(),
          repliedAt: new Date().toISOString(),
          status: 'resolved' as const,
        }
      : m
  );
  saveSupportMessages(updated);
  return updated;
}

export function updateSupportMessageStatus(
  messageId: string,
  status: SupportMessage['status']
): SupportMessage[] {
  const messages = loadSupportMessages();
  const updated = messages.map((m) => (m.id === messageId ? { ...m, status } : m));
  saveSupportMessages(updated);
  return updated;
}

export function deleteSupportMessage(messageId: string): SupportMessage[] {
  const messages = loadSupportMessages();
  const updated = messages.filter((m) => m.id !== messageId);
  saveSupportMessages(updated);
  return updated;
}
