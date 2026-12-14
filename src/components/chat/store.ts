export type Message = { id: string; type: "user" | "bot"; text: string };

/**
 * The chat, kept in the visitor's browser so that it survives a reload.
 * `sent` is how many of its messages have already been emailed: each message
 * goes out in one email only.
 */
type Chat = { id: string; messages: Message[]; sent: number; at: number };

const KEY = "cb_chat";
const FORGET_AFTER = 12 * 60 * 60_000;
const SETTLED_AFTER = 2 * 60_000;
const BIG = 40_000; // browsers refuse to send more than 64 KB as a page closes

const makeId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

// Also used on its own when the browser blocks storage
let memory: Chat | null = null;

function read(): Chat {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved && Array.isArray(saved.messages)) return saved;
  } catch {
    // fall through to the copy in memory
  }
  return (memory ??= { id: makeId(), messages: [], sent: 0, at: Date.now() });
}

function write(chat: Chat) {
  memory = chat;
  try {
    localStorage.setItem(KEY, JSON.stringify(chat));
  } catch {
    // storage is full or blocked
  }
}

export function addMessage(type: Message["type"], text: string) {
  const chat = read();
  const messages = [...chat.messages, { id: makeId(), type, text }];
  write({ ...chat, messages, at: Date.now() });
  if (type === "bot" && JSON.stringify(messages.slice(chat.sent)).length > BIG) sendCopy();
  return messages;
}

/**
 * Emails the messages that haven't been emailed yet to the visitor and Haider.
 * They are marked as sent first, so nothing that happens at the same moment
 * (the page closing, another tab, a timer) can send them again.
 */
export function sendCopy(closing = false) {
  const chat = read();
  const userName = localStorage.getItem("cb_name");
  const userEmail = localStorage.getItem("cb_email");
  const messages = chat.messages.slice(chat.sent);
  if (!messages.length || !userName || !userEmail || !navigator.onLine) return;

  const upTo = chat.messages.length;
  write({ ...chat, sent: upTo });
  const putBack = () => {
    const current = read();
    if (current.id === chat.id && current.sent === upTo) write({ ...current, sent: chat.sent });
  };

  const body = JSON.stringify({
    chatId: chat.id,
    from: chat.sent,
    messages: messages.map(({ type, text }) => ({ type, text })),
    userName,
    userEmail,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  const url = "/api/send-chat-transcript";
  if (closing) {
    if (!navigator.sendBeacon(url, new Blob([body], { type: "application/json" }))) putBack();
    return;
  }
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  })
    // Only when the server says that nothing went out. A lost connection can
    // mean that the email did go, and it must not go twice.
    .then((res) => res.status >= 500 && putBack())
    .catch(() => {});
}

/** The chat so far. Sends what an earlier visit left behind. */
export function loadChat() {
  const chat = read();
  const age = Date.now() - chat.at;
  if (age > SETTLED_AFTER) sendCopy();
  if (age > FORGET_AFTER && chat.messages.length) {
    write({ id: makeId(), messages: [], sent: 0, at: Date.now() });
  }
  return read().messages;
}

/** Calls back when another tab of the site changes the chat. */
export function onOtherTab(update: (messages: Message[]) => void) {
  const changed = (e: StorageEvent) => e.key === KEY && update(read().messages);
  window.addEventListener("storage", changed);
  return () => window.removeEventListener("storage", changed);
}
