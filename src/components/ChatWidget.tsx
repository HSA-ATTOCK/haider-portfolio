"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import { ArrowUp, X } from "lucide-react";

import { OPEN_CHAT_EVENT } from "./Assistant";
import Buddy from "./chat/Buddy";
import ChatText, { ARRIVAL } from "./chat/ChatText";
import { addMessage, loadChat, onOtherTab, type Message } from "./chat/store";
import { useChatCopy } from "./chat/useChatCopy";
import MiniRocket from "./horizon/MiniRocket";
import { EMAIL } from "./profiles";
import "./chat/liquid.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Ready-made questions. Each one goes away once it has been asked. */
const QUESTIONS = [
  "What does Haider do?",
  "Show me his best projects",
  "Is he available for work?",
  "How can I contact him?",
];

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
  // Messages from this visit are animated, the ones from before a reload aren't
  const [fresh, setFresh] = useState<string[]>([]);
  const [isTalking, setIsTalking] = useState(false);

  const isOpenRef = useRef(false);
  isOpenRef.current = isOpen;
  const logRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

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

  // Show the newest message, from its first line when it is a long answer
  useEffect(() => {
    const log = logRef.current;
    if (!log || !isOpen) return;
    const last = log.querySelector<HTMLElement>(".liquid-msg:last-of-type");
    const bottom = log.scrollHeight - log.clientHeight;
    const top = !isLoading && !problem && last ? Math.min(bottom, last.offsetTop - 12) : bottom;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    log.scrollTo({ top, behavior: still ? "auto" : "smooth" });
  }, [messages, isLoading, problem, isOpen, step]);

  // Put the cursor in the first field when the chat opens
  useEffect(() => {
    if (!isOpen) return;
    setHasUnread(false);
    const timer = setTimeout(() => {
      (step === "chat" ? chatInputRef : nameRef).current?.focus({ preventScroll: true });
    }, 350);
    return () => clearTimeout(timer);
  }, [isOpen, step]);

  useEffect(() => {
    if (!isTalking) return;
    const timer = setTimeout(() => setIsTalking(false), ARRIVAL);
    return () => clearTimeout(timer);
  }, [isTalking]);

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
  const add = (type: Message["type"], text: string) => {
    const chat = addMessage(type, text);
    setFresh((ids) => [...ids, chat[chat.length - 1].id]);
    setMessages(chat);
    return chat;
  };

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
      add("bot", reply);
      setIsTalking(true);
      if (!isOpenRef.current) setHasUnread(true);
    } catch {
      setProblem(`I couldn't answer just now. Try again, or email Haider at ${EMAIL}.`);
    } finally {
      setIsLoading(false);
    }
  };

  const send = (text: string) => {
    if (text && !isLoading) ask(add("user", text));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    send(inputValue.trim());
    setInputValue("");
  };

  const close = () => {
    setIsOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  };

  const questions = QUESTIONS.filter((q) => !messages.some((m) => m.text === q));
  const isBusy = isLoading || isTalking;

  return (
    <div
      className={`liquid ${isOpen ? "is-open" : ""}`}
      onKeyDown={(e) => e.key === "Escape" && isOpen && close()}
    >
      <svg width="0" height="0" aria-hidden className="absolute">
        <filter id="liquid-goo">
          <feGaussianBlur stdDeviation="11" />
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" />
        </filter>
        <filter id="liquid-goo-small">
          <feGaussianBlur stdDeviation="4" />
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8" />
        </filter>
      </svg>
      <MiniRocket hidden={isOpen} />
      <div className="liquid-pour" aria-hidden>
        <i />
        <i />
      </div>

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={hasUnread && !isOpen ? "Toggle chat, new answer" : "Toggle chat"}
        aria-expanded={isOpen}
        className={`liquid-button ${hasUnread && !isOpen ? "has-news" : ""}`}
      >
        <Buddy busy={isBusy} />
      </button>

      <section className="liquid-panel" aria-label="Chat with Haider's assistant" data-lenis-prevent>
        <div className="liquid-head">
          <Buddy busy={isBusy} active={isOpen} />
          <div>
            <strong>Haider&apos;s assistant</strong>
            <span>{isLoading ? "Thinking" : isTalking ? "Answering" : "Ask me anything about him"}</span>
          </div>
          <button type="button" onClick={close} aria-label="Close chat" className="liquid-close">
            <X size={20} />
          </button>
        </div>

        {step === "intro" ? (
          <form onSubmit={handleIntroSubmit} noValidate className="liquid-hello">
            <h3>Hi! Who am I talking to?</h3>
            <p>We&apos;ll both get a copy of the chat by email when it ends.</p>
            <div>
              <label>
                Your name
                <input
                  ref={nameRef}
                  type="text"
                  autoComplete="name"
                  value={nameInput}
                  aria-invalid={!!introErrors.name}
                  aria-describedby="chat-name-error"
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    setIntroErrors((p) => ({ ...p, name: undefined }));
                  }}
                />
              </label>
              <small id="chat-name-error" role="alert">
                {introErrors.name}
              </small>
            </div>
            <div>
              <label>
                Your email
                <input
                  type="email"
                  autoComplete="email"
                  value={emailInput}
                  aria-invalid={!!introErrors.email}
                  aria-describedby="chat-email-error"
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    setIntroErrors((p) => ({ ...p, email: undefined }));
                  }}
                />
              </label>
              <small id="chat-email-error" role="alert">
                {introErrors.email}
              </small>
            </div>
            <button type="submit" className="liquid-start">
              Start chatting
            </button>
          </form>
        ) : (
          <>
            <div ref={logRef} role="log" className="liquid-log">
              {[welcome(userName), ...messages].map((msg) => {
                const isNew = fresh.includes(msg.id);
                return (
                  <div
                    key={msg.id}
                    className={`liquid-msg is-${msg.type} ${isNew ? "is-new" : ""}`}
                  >
                    {msg.type === "bot" ? (
                      <ChatText text={msg.text} arriving={isNew} />
                    ) : (
                      msg.text
                    )}
                  </div>
                );
              })}
              {isLoading && (
                <section className="liquid-think" aria-hidden>
                  <i />
                  <i />
                  <i />
                </section>
              )}
              {problem && (
                <section role="alert" className="liquid-problem">
                  <p>{problem}</p>
                  <button type="button" onClick={() => ask(messages)}>
                    Try again
                  </button>
                </section>
              )}
            </div>
            {questions.length > 0 && (
              <div className="liquid-chips">
                {questions.map((q) => (
                  <button key={q} type="button" onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={handleSubmit} className="liquid-ask">
              <input
                ref={chatInputRef}
                type="text"
                placeholder="Type a message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                maxLength={1000}
                autoComplete="off"
                aria-label="Your message"
              />
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                aria-label="Send message"
              >
                <ArrowUp size={20} strokeWidth={2.6} />
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
