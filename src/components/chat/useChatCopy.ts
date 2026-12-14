import { useEffect, useRef, useState } from "react";
import { sendCopy, type Message } from "./store";

const AFTER_LEAVING = 2 * 60_000; // the chat is closed, or another tab is in front
const AFTER_SILENCE = 10 * 60_000; // the chat is open but nobody is typing

/**
 * Decides when a chat is over and its copy can be emailed:
 * 2 minutes after the chat is closed, 10 minutes after the last activity if it
 * stays open, or right away when the website itself is closed.
 */
export function useChatCopy(
  messages: Message[],
  isOpen: boolean,
  draft: string,
  isLoading: boolean
) {
  const [isHidden, setIsHidden] = useState(false);
  const loading = useRef(isLoading);
  loading.current = isLoading;

  useEffect(() => {
    if (isLoading || !messages.length) return;
    // Phones stop a page soon after it is left, often for good
    if (isHidden && isPhone()) return sendCopy();
    const wait = isOpen && !isHidden ? AFTER_SILENCE : AFTER_LEAVING;
    const timer = setTimeout(() => sendCopy(), wait);
    return () => clearTimeout(timer);
  }, [messages, isOpen, draft, isLoading, isHidden]);

  useEffect(() => {
    const closing = () => sendCopy(true);
    const visibility = () => {
      setIsHidden(document.hidden);
      if (document.hidden && isPhone() && !loading.current) sendCopy();
    };
    window.addEventListener("pagehide", closing);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("pagehide", closing);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
}

const isPhone = () => window.matchMedia("(hover: none) and (pointer: coarse)").matches;
