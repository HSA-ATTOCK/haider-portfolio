"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { leads, nodes, type LeadType } from "./automation";
import Button3D from "./Button3D";
import RevealOnScroll from "./RevealOnScroll";
import SectionTitle from "./SectionTitle";
import PipelineScene, { type Run } from "./three/PipelineScene";

const order: LeadType[] = ["warm", "hot", "cold"];
const buttons: { type: LeadType; tone: "magenta" | "violet" | "cyan" }[] = [
  { type: "hot", tone: "magenta" },
  { type: "warm", tone: "violet" },
  { type: "cold", tone: "cyan" },
];
const LEAD_COLORS: Record<LeadType, string> = {
  hot: "color-mix(in srgb, rgb(var(--c3)) 55%, white)",
  warm: "color-mix(in srgb, rgb(var(--c2)) 60%, white)",
  cold: "color-mix(in srgb, rgb(var(--c1)) 60%, white)",
};
const PAUSE_MS = 2500; // between automatic runs

export default function Pipeline() {
  const section = useRef<HTMLElement>(null);
  const [run, setRun] = useState<Run>({ id: 0, type: order[0] });
  const [step, setStep] = useState(-1);
  const [visible, setVisible] = useState(false);
  const latest = useRef(0);

  const start = useCallback((type: LeadType) => {
    latest.current += 1;
    setStep(-1);
    setRun({ id: latest.current, type });
  }, []);

  // The log follows the newest lead; older ones just finish their trip.
  const onStep = useCallback((runId: number, reached: number) => {
    if (runId === latest.current) setStep(reached);
  }, []);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[entries.length - 1].isIntersecting),
      { rootMargin: "-25% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { message, name, steps } = leads[run.type];
  const finished = step === steps.length - 1;

  // Runs by itself while on screen, trying a different path each time.
  useEffect(() => {
    if (!visible || (run.id > 0 && !finished)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next =
      run.id === 0
        ? order[0]
        : order[(order.indexOf(run.type) + 1) % order.length];
    const timer = setTimeout(() => start(next), run.id === 0 ? 600 : PAUSE_MS);
    return () => clearTimeout(timer);
  }, [visible, finished, run, start]);

  return (
    <section
      ref={section}
      id="automation"
      className="relative overflow-hidden bg-void pb-24 pt-28"
    >
      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        <SectionTitle effect="scan">Watch an *automation* run</SectionTitle>
        <RevealOnScroll>
          <p className="mx-auto mt-5 max-w-2xl font-body leading-relaxed text-gray-400">
            An example of the kind of workflow I build. It reads every new lead,
            decides what it is worth, checks its own replies and keeps the
            records up to date. Send one through and follow it.
          </p>
        </RevealOnScroll>
      </div>

      <div className="relative h-[820px] md:h-[600px]">
        <PipelineScene run={run} onStep={onStep} />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-6">
        <div className="flex flex-wrap justify-center gap-5">
          {buttons.map(({ type, tone }) => (
            <Button3D key={type} tone={tone} onClick={() => start(type)}>
              Send a {type} lead
            </Button3D>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-white/10 bg-panel/80 p-6">
          <p className="font-body text-white">
            <span
              className="font-bold"
              style={{ color: LEAD_COLORS[run.type] }}
            >
              {name}:
            </span>{" "}
            “{message}”
          </p>
          {/* Sized for the longest run, so the page never jumps. */}
          <ol className="mt-5 grid min-h-[480px] content-start gap-x-8 gap-y-2 md:min-h-[260px] md:grid-flow-col md:grid-cols-2 md:grid-rows-5">
            {steps.map(({ node, result }, i) => {
              const done = i <= step;
              return (
                <li
                  key={i}
                  className={`flex h-10 items-center gap-3 font-body text-sm transition-opacity duration-300 ${
                    done ? "opacity-100" : "opacity-35"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      done
                        ? "border-cyan-neon bg-cyan-neon text-void"
                        : "border-white/30"
                    }`}
                  >
                    {done && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span className="leading-tight text-gray-300">
                    <span className="font-bold text-white">
                      {nodes[node].label}
                    </span>
                    {done && (
                      <span className="block text-gray-400">{result}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 font-body text-sm text-gray-500">
            Example leads and scores, shown faster than real time.
          </p>
        </div>
      </div>
    </section>
  );
}
