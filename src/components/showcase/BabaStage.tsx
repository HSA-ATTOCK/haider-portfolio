"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { agents, jobs } from "./babaData";
import { startOrbit, type AgentState } from "./orbit";
import { useInView } from "./useInView";

const STEP_MS = 1900;

/**
 * Baba's 14 agents circling its core. The visitor picks a job, the right
 * agents light up in turn, and then Baba waits for an approval. The children
 * introduce it, beside the stage on wide screens.
 */
export default function BabaStage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const states = useRef<AgentState[]>(agents.map(() => 0));
  const inView = useInView(stage, 0.6);
  const [pick, setPick] = useState(0);
  const [step, setStep] = useState(-1); // -1: the request was just made
  const [answer, setAnswer] = useState<"approved" | "rejected" | null>(null);

  const job = jobs[pick];
  const ready = step >= job.steps.length;
  const now = agents.map(({ name }): AgentState => {
    const turn = job.steps.findIndex((s) => s.agent === name);
    return turn < 0 || step < turn ? 0 : step === turn ? 1 : 2;
  });
  states.current = now;

  useEffect(() => {
    if (!stage.current || !canvas.current) return;
    return startOrbit(
      stage.current,
      canvas.current,
      items.current.filter((el): el is HTMLLIElement => el !== null),
      states
    );
  }, []);

  useEffect(() => {
    if (!inView || ready) return;
    const timer = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [inView, ready, step, pick]);

  const start = (i: number) => {
    setPick(i);
    setStep(-1);
    setAnswer(null);
  };

  const status = answer
    ? answer === "approved"
      ? job.done
      : "Rejected. Nothing happens without your approval."
    : ready
      ? job.approval
      : step < 0
        ? "Baba is choosing the team."
        : `${job.steps[step].agent} ${job.steps[step].doing}.`;

  return (
    <div role="group" aria-label="Baba demo" className="baba">
      <div className="baba-intro">{children}</div>

      <div className="baba-jobs">
        {jobs.map(({ label }, i) => (
          <button key={label} aria-pressed={i === pick} onClick={() => start(i)}>
            {label}
          </button>
        ))}
      </div>

      <div ref={stage} className="baba-stage">
        <canvas ref={canvas} aria-hidden />
        <strong className="baba-core">Baba</strong>
        <ul>
          {agents.map(({ name, icon: Icon }, i) => (
            <li
              key={name}
              ref={(el) => {
                items.current[i] = el;
              }}
              className={["", "is-working", "is-done"][now[i]]}
            >
              <span className="baba-icon">
                {now[i] === 2 ? <Check size={22} /> : <Icon size={22} />}
              </span>
              <span className="baba-name">{name}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={`baba-console ${ready && !answer ? "is-ready" : ""}`}>
        <div>
          <p className="baba-request">“{job.request}”</p>
          <p role="status" className="baba-status">
            {status}
          </p>
        </div>
        {!ready ? (
          <div aria-hidden className="baba-progress">
            {job.steps.map(({ agent }, i) => (
              <i key={agent} className={i <= step ? "is-on" : ""} />
            ))}
          </div>
        ) : (
          <div className="baba-buttons">
            {answer ? (
              <button onClick={() => start((pick + 1) % jobs.length)}>
                Try the next job
              </button>
            ) : (
              <>
                <button className="is-main" onClick={() => setAnswer("approved")}>
                  Approve
                </button>
                <button onClick={() => setAnswer("rejected")}>Reject</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
