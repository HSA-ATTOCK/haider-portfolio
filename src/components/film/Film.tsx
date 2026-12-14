"use client";

import { useEffect, useRef } from "react";
import { startFilm } from "./engine";
import { OUTLINE } from "./outline";
import { profiles } from "../profiles";
import "./film.css";

/** A word split into letters that can slide in and out of their own slots. */
const Letters = ({ text }: { text: string }) => (
  <>
    {Array.from(text, (c, i) => (
      <span key={i} className="f-letter">
        <i>{c === " " ? " " : c}</i>
      </span>
    ))}
  </>
);

const services = ["AI agents", "Automations", "Web apps", "Websites"];
// Titles that follow "AI engineer". On phones the two parts go under each other.
const titles = [
  { look: "sides", lines: ["FULL-STACK", "WEB DEVELOPER"] },
  { look: "typed", lines: ["WORKFLOW AUTOMATION", "ARCHITECT"] },
  { look: "framed", lines: ["REACT & NEXT.JS", "SPECIALIST"] },
];
const HANDLES = [[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]];

const Handles = () => (
  <>
    {HANDLES.map(([x, y]) => (
      <i key={`${x}-${y}`} style={{ left: `${x}%`, top: `${y}%` }} />
    ))}
  </>
);

/** Home section: a short film that plays as the visitor scrolls. */
export default function Film() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => (root.current ? startFilm(root.current) : undefined), []);

  return (
    <section id="home" ref={root} className="film">
      <h1 className="sr-only">
        Haider Sajjad: AI engineer, full-stack web developer, workflow automation architect, React
        and Next.js specialist
      </h1>

      <div className="f-reel">
        <div className="f-stage">
          <canvas className="f-sky" aria-hidden />

          <div className="f-scene f-hello">
            <div className="f-big f-hi" aria-hidden>
              <span className="f-caret" />
              <span className="f-select">
                <span>Hello</span>
                <Handles />
              </span>
              {Array.from("Hello", (c, i) => (
                <b key={i}>{c}</b>
              ))}
            </div>
            <div className="f-hint">
              <button type="button" data-film-play className="f-button">
                Play film
              </button>
              <br />
              or scroll at your own pace
            </div>
            <ul className="f-links">
              {profiles.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    {label === "CV" ? <b aria-hidden>CV</b> : <Icon size={20} />}
                    <span aria-hidden>{label === "CV" ? "Open my CV" : label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="f-scene f-rim">
            <div className="f-paper">
              <div className="f-figure">
                <svg viewBox="0 0 730 1126" aria-hidden>
                  <defs>
                    <clipPath id="film-rise">
                      <rect className="f-rise" width="730" height="1126" y="1126" />
                    </clipPath>
                  </defs>
                  <path className="f-body" d={`${OUTLINE}Z`} clipPath="url(#film-rise)" />
                  <path className="f-line" d={OUTLINE} />
                </svg>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="f-photo"
                  src="/film-portrait.webp"
                  width={730}
                  height={1126}
                  alt="Portrait of Haider Sajjad"
                />
                <div className="f-big f-im" aria-hidden>
                  I’m
                </div>
                <span className="f-pen" />
              </div>
              <div className="f-big f-word f-name" aria-hidden>
                <span>
                  <Letters text="HAIDER" />
                </span>
              </div>
              <div className="f-big f-word f-role" aria-hidden>
                <span>
                  <Letters text="AI ENGINEER" />
                </span>
              </div>
              <span className="f-role-dot" />
              {titles.map(({ look, lines }) => (
                <div key={look} className={`f-big f-word f-title f-${look}`} aria-hidden>
                  <div className="f-title-in">
                    {look === "framed" && (
                      <span className="f-select">
                        <Handles />
                      </span>
                    )}
                    {lines.map((text) => (
                      <div key={text} className="f-title-line">
                        {Array.from(text, (c, i) => (
                          <b key={i}>{c === " " ? "\u00a0" : c}</b>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="f-scene f-build">
            <div className="f-flash" />
            <div className="f-center">
              <p className="f-italic">I build</p>
              <svg viewBox="0 0 190 14" aria-hidden>
                <path
                  className="f-squiggle"
                  d="M2 7C30 2 48 12 78 7S128 3 188 8"
                  pathLength={1}
                  strokeDasharray="1"
                />
              </svg>
              <div className="f-services">
                {services.map((s) => (
                  <div key={s} className="f-big">
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="f-scene f-toggle">
            <div className="f-center">
              <button
                type="button"
                role="switch"
                aria-checked={false}
                aria-label="Does the work, not just a demo"
                className="f-switch"
              >
                <i />
              </button>
              <div className="f-say">
                <p>Looks good in a demo.</p>
                <p>
                  Looks good <em>+</em> does the work.
                </p>
              </div>
            </div>
          </div>

          <div className="f-dot" aria-hidden />
        </div>
      </div>
    </section>
  );
}
