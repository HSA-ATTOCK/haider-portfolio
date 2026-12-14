"use client";

import { useEffect, useRef, useState } from "react";
import { EMAIL, profiles } from "./profiles";
import Rocket from "./horizon/Rocket";
import { startSky } from "./horizon/sky";
import "./horizon/horizon.css";

/** The end of the page: a planet rises, with a rocket back to the top. */
export default function Footer() {
  const footer = useRef<HTMLElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (footer.current && sky.current) return startSky(footer.current, sky.current);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <footer ref={footer} className="horizon">
      <canvas ref={sky} aria-hidden />

      <div className="horizon-say">
        <p className="horizon-title">Your idea, ready for launch</p>
        <div className="horizon-mail">
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <button type="button" onClick={copy} className={copied ? "is-done" : ""}>
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      <Rocket className="horizon-rocket" />

      <div className="horizon-ground">
        <div className="horizon-links">
          {profiles.map(({ icon: Icon, label, href }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer">
              <Icon size={18} />
              {label}
            </a>
          ))}
        </div>
        <p>© {new Date().getFullYear()} Haider Sajjad Azmat. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
