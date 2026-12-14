import { fromThisSite, limiter, oneLine, readMessages, type ChatMessage } from "../guard";
import { instructions } from "./about";

export const maxDuration = 45;

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const REMEMBER = 20; // how many earlier messages Gemini sees
const allowed = limiter(30, 10);

type GeminiReply = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
};

async function askGemini(key: string, name: string, messages: ChatMessage[]) {
  // A conversation has to open with the visitor
  let recent = messages.slice(-REMEMBER);
  recent = recent.slice(recent.findIndex((m) => m.type === "user"));

  const body = JSON.stringify({
    systemInstruction: {
      parts: [{ text: instructions(name, !messages.some((m) => m.type === "bot")) }],
    },
    contents: recent.map((m) => ({
      role: m.type === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    })),
    // The limit includes the model's thinking, so it is well above a reply's length
    generationConfig: { maxOutputTokens: 3000, thinkingConfig: { thinkingLevel: "LOW" } },
  });

  for (let attempt = 1; ; attempt++) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(18_000),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as GeminiReply;
      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .filter((part) => !part.thought)
        .map((part) => part.text ?? "")
        .join("")
        .trim();
      if (text) return text;
      throw new Error("Gemini sent an empty reply");
    }
    // Gemini is sometimes briefly overloaded: give it one more go
    if (res.status >= 500 && attempt === 1) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      continue;
    }
    throw new Error(`Gemini answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}

export async function POST(req: Request) {
  if (!fromThisSite(req)) return Response.json({ error: "Not allowed" }, { status: 403 });
  if (!allowed(req)) return Response.json({ error: "Too many messages" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const messages = readMessages(body?.messages);
  const last = messages?.[messages.length - 1];
  if (!messages || last?.type !== "user" || last.text.length > 1000) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error("Chat: GEMINI_API_KEY is not set");
    return Response.json({ error: "Chat is not set up" }, { status: 503 });
  }
  try {
    const reply = await askGemini(key, oneLine(body.name, 80), messages);
    return Response.json({ reply });
  } catch (err) {
    console.error("Chat:", err);
    return Response.json({ error: "No reply" }, { status: 502 });
  }
}
