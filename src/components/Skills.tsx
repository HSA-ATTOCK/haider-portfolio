"use client";

import { useState } from "react";
import RevealOnScroll from "./RevealOnScroll";

const skillGroups: Record<string, string[]> = {
  "Front-end": ["HTML5", "CSS3", "JavaScript", "Tailwind CSS", "React", "Next.js"],
  "Back-end": ["Node.js", "Express", "MongoDB", "PostgreSQL", "Supabase", "JSON"],
  Design: ["UI/UX Design", "Figma"],
  Automation: ["n8n", "REST APIs", "AI Model Integration", "Webhooks"],
};

const tabs = Object.keys(skillGroups);

export default function Skills() {
  const [active, setActive] = useState(tabs[0]);

  return (
    <section id="skills" className="relative bg-void py-28">
      <div className="mx-auto max-w-5xl px-6 lg:px-10">
        <RevealOnScroll className="mb-14 text-center">
          <span className="font-body text-xs uppercase tracking-[0.4em] text-cyan-neon">
            Toolbox
          </span>
          <h2 className="mt-3 font-display text-4xl font-bold text-white sm:text-5xl">
            My <span className="text-gradient">Skills</span>
          </h2>
        </RevealOnScroll>

        <RevealOnScroll delay={0.1}>
          <div className="mb-10 flex flex-wrap justify-center gap-3">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActive(tab)}
                className={`rounded-full border px-5 py-2 font-body text-sm uppercase tracking-widest transition-all ${
                  active === tab
                    ? "border-cyan-neon bg-cyan-neon/10 text-cyan-neon shadow-glow-cyan"
                    : "border-white/10 text-gray-400 hover:border-white/30 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {skillGroups[active].map((skill, i) => (
              <div
                key={skill}
                style={{ animationDelay: `${i * 60}ms` }}
                className="animate-float rounded-lg border border-white/10 bg-panel/50 px-6 py-4 font-body text-sm text-gray-200 backdrop-blur-sm transition-all hover:-translate-y-1 hover:border-magenta-neon/50 hover:text-white hover:shadow-glow-magenta"
              >
                {skill}
              </div>
            ))}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
