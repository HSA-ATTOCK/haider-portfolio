"use client";

import {
  useState,
  useEffect,
  useRef,
  type FormEvent,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { MessageSquare, X, Send, Bot, Sparkles, ArrowRight } from "lucide-react";

import { OPEN_CHAT_EVENT } from "./Assistant";
import { addMessage, loadChat, onOtherTab, type Message } from "./chat/store";
import { useChatCopy } from "./chat/useChatCopy";
import MiniRocket from "./horizon/MiniRocket";
import { EMAIL } from "./profiles";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Convert **bold** within a string to <strong> elements
function parseBold(str: string, key: string): ReactNode[] {
  const parts = str.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) => (i % 2 === 1 ? <strong key={`${key}-b${i}`}>{part}</strong> : part));
}

// Render basic markdown: **bold**, * bullets, blank-line paragraphs
function renderMarkdown(text: string): ReactNode[] {
  const lines = text.split("\n");
  const output: ReactNode[] = [];
  let listItems: ReactNode[] = [];

  const flushList = (idx: string | number) => {
    if (listItems.length) {
      output.push(
        <ul key={`ul${idx}`} className="ml-4 list-disc space-y-1">
          {listItems}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (line.startsWith("* ") || line.startsWith("- ")) {
      listItems.push(<li key={`li${i}`}>{parseBold(line.slice(2), `li${i}`)}</li>);
    } else {
      flushList(i);
      if (line !== "") {
        output.push(
          <p key={`p${i}`} className="mb-1">
            {parseBold(line, `p${i}`)}
          </p>
        );
      }
    }
  });

  flushList("end");
  return output;
}

const welcome = (name: string): Message => ({
  id: "welcome",
  type: "bot",
  text: `Hi ${name}! I'm Haider's AI assistant. Ask me anything about his work, skills, or availability.`,
});

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const open = () => {
      setIsOpen(true);
      setHasUnread(false);
    };
    window.addEventListener(OPEN_CHAT_EVENT, open);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, open);
  }, []);

  const [step, setStep] = useState<"intro" | "chat">("intro");
  const [userName, setUserName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [introErrors, setIntroErrors] = useState<{ name?: string; email?: string }>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [problem, setProblem] = useState("");
  const [hasUnread, setHasUnread] = useState(false);

  const isOpenRef = useRef(false);
  isOpenRef.current = isOpen;
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  useChatCopy(messages, isOpen, inputValue, isLoading);

  // Pick up the chat from before a reload, and follow other open tabs
  useEffect(() => {
    setMessages(loadChat());
    return onOtherTab(setMessages);
  }, []);

  // Load stored user on mount
  useEffect(() => {
    const storedName = localStorage.getItem("cb_name");
    const storedEmail = localStorage.getItem("cb_email");
    if (storedName && storedEmail) {
      setUserName(storedName);
      setStep("chat");
    }
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, problem, isOpen]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && step === "chat") {
      setTimeout(() => chatInputRef.current?.focus(), 150);
      setHasUnread(false);
    }
  }, [isOpen, step]);

  // ---------- Intro form ----------
  const validateIntro = () => {
    const errs: { name?: string; email?: string } = {};
    if (!nameInput.trim()) errs.name = "Name is required.";
    if (!emailInput.trim()) errs.email = "Email is required.";
    else if (!EMAIL_REGEX.test(emailInput)) errs.email = "Enter a valid email.";
    return errs;
  };

  const handleIntroSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateIntro();
    if (Object.keys(errs).length) {
      setIntroErrors(errs);
      return;
    }
    const name = nameInput.trim();
    const email = emailInput.trim();
    localStorage.setItem("cb_name", name);
    localStorage.setItem("cb_email", email);
    setUserName(name);
    setStep("chat");
  };

  // ---------- Messaging ----------
  const ask = async (chat: Message[]) => {
    setIsLoading(true);
    setProblem("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userName,
          messages: chat.slice(-20).map(({ type, text }) => ({ type, text })),
        }),
        signal: AbortSignal.timeout(45_000),
      });
      if (res.status === 429) {
        setProblem("That's a lot of messages at once. Please wait a few minutes, then try again.");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const { reply } = await res.json();
      setMessages(addMessage("bot", reply));
      if (!isOpenRef.current) setHasUnread(true);
    } catch {
      setProblem(`I couldn't answer just now. Try again, or email Haider at ${EMAIL}.`);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = () => {
    const text = inputValue.trim();
    if (!text || isLoading) return;
    const chat = addMessage("user", text);
    setMessages(chat);
    setInputValue("");
    ask(chat);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const toggleChat = () => {
    setIsOpen((prev) => !prev);
    if (!isOpen) setHasUnread(false);
  };

  return (
    <>
      <MiniRocket hidden={isOpen} />
      <button
        onClick={toggleChat}
        aria-label="Toggle chat"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-cyan-neon to-violet-neon text-void shadow-glow-cyan transition-transform hover:scale-110"
      >
        {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
        {hasUnread && !isOpen && (
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-magenta-neon shadow-glow-magenta" />
        )}
        {!isOpen && (
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-cyan-neon/30" />
        )}
      </button>

      {isOpen && (
        <div
          data-lenis-prevent
          className="glass-panel fixed bottom-24 right-6 z-50 flex h-[30rem] w-[23rem] max-w-[90vw] flex-col overflow-hidden rounded-xl shadow-glow-violet"
        >
          <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-neon to-magenta-neon font-display text-sm font-bold text-void">
              H
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-white">Haider&apos;s Assistant</p>
              <p className="flex items-center gap-1 font-body text-[11px] text-cyan-neon">
                <Sparkles size={10} /> AI Powered · Online
              </p>
            </div>
          </div>

          {step === "intro" ? (
            <form
              onSubmit={handleIntroSubmit}
              noValidate
              className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan-neon/30 bg-cyan-neon/5 text-cyan-neon">
                <Bot size={26} />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-white">Before we chat</h3>
                <p className="mt-1 font-body text-sm text-gray-400">
                  Tell me who you are. We&apos;ll both get a copy of the chat by email
                  when it ends.
                </p>
              </div>

              <div className="flex w-full flex-col gap-1.5">
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={nameInput}
                  autoFocus
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    setIntroErrors((p) => ({ ...p, name: undefined }));
                  }}
                  className={`rounded-md border bg-white/[0.03] px-4 py-2.5 font-body text-sm text-white placeholder:text-gray-500 outline-none focus:border-cyan-neon/60 ${
                    introErrors.name ? "border-red-400/60" : "border-white/10"
                  }`}
                />
                {introErrors.name && (
                  <span className="text-left font-body text-xs text-red-400">{introErrors.name}</span>
                )}
              </div>

              <div className="flex w-full flex-col gap-1.5">
                <input
                  type="email"
                  placeholder="Your Email *"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    setIntroErrors((p) => ({ ...p, email: undefined }));
                  }}
                  className={`rounded-md border bg-white/[0.03] px-4 py-2.5 font-body text-sm text-white placeholder:text-gray-500 outline-none focus:border-cyan-neon/60 ${
                    introErrors.email ? "border-red-400/60" : "border-white/10"
                  }`}
                />
                {introErrors.email && (
                  <span className="text-left font-body text-xs text-red-400">{introErrors.email}</span>
                )}
              </div>

              <button type="submit" className="btn-neon w-full justify-center">
                Start Chatting <ArrowRight size={15} />
              </button>
            </form>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {[welcome(userName), ...messages].map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${msg.type === "user" ? "justify-end" : ""}`}
                  >
                    {msg.type === "bot" && (
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-neon to-magenta-neon font-display text-[10px] font-bold text-void">
                        H
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg px-3 py-2 font-body text-sm [overflow-wrap:anywhere] ${
                        msg.type === "bot"
                          ? "bg-white/[0.05] text-gray-200"
                          : "bg-cyan-neon/10 text-cyan-neon"
                      }`}
                    >
                      {msg.type === "bot" ? renderMarkdown(msg.text) : msg.text}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-end gap-2">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-neon to-magenta-neon font-display text-[10px] font-bold text-void">
                      H
                    </div>
                    <div className="flex items-center gap-1 rounded-lg bg-white/[0.05] px-3 py-2.5">
                      <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-cyan-neon" />
                      <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-cyan-neon [animation-delay:0.2s]" />
                      <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-cyan-neon [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}
                {problem && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-400/40 px-3 py-2 font-body text-sm text-gray-200"
                  >
                    <p>{problem}</p>
                    <button
                      type="button"
                      onClick={() => ask(messages)}
                      className="mt-1 py-1 font-semibold text-cyan-neon underline underline-offset-4"
                    >
                      Try again
                    </button>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="flex items-center gap-2 border-t border-white/10 p-3">
                <input
                  ref={chatInputRef}
                  type="text"
                  placeholder="Type a message..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={1000}
                  aria-label="Your message"
                  className="min-w-0 flex-1 rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 font-body text-sm text-white placeholder:text-gray-500 outline-none focus:border-cyan-neon/60"
                />
                <button
                  onClick={sendMessage}
                  disabled={isLoading || !inputValue.trim()}
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-cyan-neon text-void transition-transform hover:scale-105 disabled:opacity-40"
                >
                  <Send size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
