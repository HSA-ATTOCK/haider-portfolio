"use client";

import { useState } from "react";
import RevealOnScroll from "./RevealOnScroll";
import SectionTitle from "./SectionTitle";
import SkillGlobe from "./SkillGlobe";
import ThinkingNetwork from "./three/ThinkingNetwork";

const skillGroups: Record<string, string[]> = {
  "Front-end": [
    "HTML5",
    "CSS3",
    "JavaScript",
    "Tailwind CSS",
    "React",
    "Next.js",
  ],
  "Back-end": [
    "Node.js",
    "Express",
    "MongoDB",
    "PostgreSQL",
    "Supabase",
    "JSON",
  ],
  Design: ["UI/UX Design", "Figma"],
  Automation: ["n8n", "REST APIs", "AI Model Integration", "Webhooks"],
};

const ALL = "All";
const tabs = [ALL, ...Object.keys(skillGroups)];
const allSkills = Object.values(skillGroups).flat();

export default function Skills() {
  const [active, setActive] = useState(ALL);

  return (
    <section id="skills" className="relative bg-void py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-14 text-center">
          <span className="font-body text-xs uppercase tracking-[0.4em] text-cyan-neon">
            Toolbox
          </span>
          <SectionTitle
            className="mt-3 text-4xl font-bold leading-tight sm:text-5xl"
            effect="drop"
          >
            My *Skills*
          </SectionTitle>
        </div>

        <RevealOnScroll delay={0.1}>
          <div className="mb-6 flex flex-wrap justify-center gap-3">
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

          <div className="grid items-center lg:grid-cols-[0.85fr_1.15fr]">
            <ThinkingNetwork signal={active} />
            <SkillGlobe
              skills={allSkills}
              highlighted={active === ALL ? null : skillGroups[active]}
            />
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
