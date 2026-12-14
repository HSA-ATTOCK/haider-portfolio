/** True when the request comes from a page of this same website. */
export function fromThisSite(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return Boolean(origin && host) && new URL(origin!).host === host;
  } catch {
    return false;
  }
}

/**
 * Allows each visitor `max` requests per `minutes`. The count lives in this
 * server's memory, so it slows abuse down rather than stopping it for certain.
 */
export function limiter(max: number, minutes: number) {
  const seen = new Map<string, number[]>();
  return (req: Request) => {
    const who = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const now = Date.now();
    const since = now - minutes * 60_000;
    if (seen.size > 5000) seen.clear();
    const recent = (seen.get(who) ?? []).filter((t) => t > since);
    const allowed = recent.length < max;
    if (allowed) recent.push(now);
    seen.set(who, recent);
    return allowed;
  };
}

export type ChatMessage = { type: "user" | "bot"; text: string };

/** The valid chat messages in `value`, or null when it isn't a list of them. */
export function readMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value) || value.length > 400) return null;
  const messages: ChatMessage[] = [];
  for (const m of value) {
    if ((m?.type !== "user" && m?.type !== "bot") || typeof m.text !== "string") return null;
    const text = m.text.trim().slice(0, 6000);
    if (text) messages.push({ type: m.type, text });
  }
  return messages;
}

/** One line of text, such as a name, safe to use in a subject or heading. */
export function oneLine(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}
