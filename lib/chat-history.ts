/**
 * lib/chat-history.ts
 *
 * Device-level Chat History storage and management for Patil Group Chatbot.
 * - Stores chat conversations persistently in localStorage (per device).
 * - Enables users across all devices (mobile, tablet, desktop) to view their history of entered questions and responses.
 * - Supports searching past queries, loading previous conversations, starting new chats, and clearing history.
 * - Safe for Next.js SSR (graceful fallbacks when window/localStorage is unavailable).
 */

export interface Source {
  title: string;
  source: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  showApplyForm?: boolean;
  prefilledPosition?: string;
}

export interface ChatSession {
  id: string;
  title: string;           // Derived from the first question the user entered
  firstUserPrompt: string; // Exact text of what the user first asked
  createdAt: number;       // Timestamp in ms
  updatedAt: number;       // Timestamp in ms
  messages: ChatMessage[];
}

const STORAGE_KEY_SESSIONS = "patilgroup_chat_sessions_v1";
const STORAGE_KEY_ACTIVE = "patilgroup_chat_active_id_v1";
const MAX_SESSIONS = 50;

/**
 * Check if localStorage is available safely (handles SSR, private browsing, quota limits)
 */
function isStorageAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const testKey = "__patil_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Clean up title text to be a neat single-line summary of what the user entered
 */
export function deriveSessionTitle(firstPrompt: string): string {
  if (!firstPrompt) return "New Conversation";
  const cleaned = firstPrompt.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 48) return cleaned;
  return cleaned.substring(0, 48) + "…";
}

/**
 * Retrieve all saved chat sessions from localStorage
 */
export function getStoredSessions(): ChatSession[] {
  if (!isStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SESSIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Ensure all items are valid ChatSession structures and sorted newest first
    return parsed
      .filter((s): s is ChatSession => Boolean(s && s.id && Array.isArray(s.messages)))
      .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
  } catch (err) {
    console.warn("Failed to load chat sessions from localStorage:", err);
    return [];
  }
}

/**
 * Retrieve the active session ID from localStorage
 */
export function getStoredActiveSessionId(): string | null {
  if (!isStorageAvailable()) return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY_ACTIVE);
  } catch {
    return null;
  }
}

/**
 * Persist the active session ID to localStorage
 */
export function saveActiveSessionId(id: string): void {
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY_ACTIVE, id);
  } catch (err) {
    console.warn("Failed to save active chat ID:", err);
  }
}

/**
 * Save or update a session in localStorage
 */
export function saveSession(session: ChatSession): void {
  if (!isStorageAvailable()) return;
  try {
    const sessions = getStoredSessions();
    const existingIndex = sessions.findIndex((s) => s.id === session.id);

    // Only save sessions that have at least one user message
    const hasUserMessage = session.messages.some((m) => m.role === "user" && m.content.trim());
    if (!hasUserMessage && existingIndex === -1) {
      // Don't save empty initial greetings until the user actually enters something
      return;
    }

    const updatedSession: ChatSession = {
      ...session,
      updatedAt: Date.now(),
    };

    if (existingIndex >= 0) {
      sessions[existingIndex] = updatedSession;
    } else {
      sessions.unshift(updatedSession);
    }

    // Keep only the most recent sessions
    const trimmed = sessions.slice(0, MAX_SESSIONS);
    window.localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(trimmed));
    saveActiveSessionId(session.id);
  } catch (err) {
    console.warn("Failed to save chat session to localStorage:", err);
  }
}

/**
 * Delete a specific chat session by ID
 */
export function deleteSession(sessionId: string): ChatSession[] {
  if (!isStorageAvailable()) return [];
  try {
    const sessions = getStoredSessions().filter((s) => s.id !== sessionId);
    window.localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));

    const activeId = getStoredActiveSessionId();
    if (activeId === sessionId) {
      window.localStorage.removeItem(STORAGE_KEY_ACTIVE);
    }
    return sessions;
  } catch (err) {
    console.warn("Failed to delete chat session:", err);
    return [];
  }
}

/**
 * Clear all chat history from the device
 */
export function clearAllStoredSessions(): void {
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY_SESSIONS);
    window.localStorage.removeItem(STORAGE_KEY_ACTIVE);
  } catch (err) {
    console.warn("Failed to clear chat sessions:", err);
  }
}

/**
 * Human-friendly date/time formatter for chat history cards
 */
export function formatHistoryTimestamp(timestamp: number): string {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const timeStr = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true });

  if (isToday) {
    return `Today at ${timeStr}`;
  }
  if (isYesterday) {
    return `Yesterday at ${timeStr}`;
  }

  const dateStr = date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });

  return `${dateStr}, ${timeStr}`;
}
