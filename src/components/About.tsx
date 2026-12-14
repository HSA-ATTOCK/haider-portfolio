"use client";

import { Bot, Code2, Workflow, Sparkles } from "lucide-react";
import Laptop3D from "./Laptop3D";
import RevealOnScroll from "./RevealOnScroll";
import SectionTitle from "./SectionTitle";

const tags = [
  { icon: Bot, label: "AI Engineering" },
  { icon: Code2, label: "Full-Stack Development" },
  { icon: Workflow, label: "Automation Solutions" },
  { icon: Sparkles, label: "React & Next.js" },
];

export default function About() {
  return (
    <section id="about" className="relative bg-void py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-16 text-center">
          <span className="font-body text-xs uppercase tracking-[0.4em] text-cyan-neon">
            Get To Know Me
          </span>
          <SectionTitle
            className="mt-3 text-4xl font-bold leading-tight sm:text-5xl"
            effect="flip"
          >
            About *Me*
          </SectionTitle>
        </div>

        <div className="grid min-w-0 items-center gap-16 lg:grid-cols-2">
          <div className="min-w-0">
            <Laptop3D />
          </div>

          <RevealOnScroll y={40} delay={0.1} className="min-w-0">
            <h3 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              AI &amp; Automation Engineer | Full-Stack Developer
            </h3>
            <p className="mt-6 font-body leading-relaxed text-gray-400">
              I&apos;m Haider Sajjad, an AI Engineer, Automation Engineer, and
              Full-Stack Web Developer focused on solving real-world business
              problems with intelligent technology. I build AI-powered systems,
              scalable automation workflows, and modern, responsive web
              applications that help businesses improve efficiency, reduce
              manual work, and accelerate growth.
            </p>
            <p className="mt-4 font-body leading-relaxed text-gray-400">
              I specialize in AI integrations, business process automation, and
              end-to-end web development using technologies like React, Next.js,
              Node.js, and Express. I design and deploy intelligent workflows
              with tools like n8n, connecting AI models, APIs, databases, and
              business systems to automate repetitive processes, streamline
              operations, and create smarter digital experiences.
            </p>
            <p className="mt-4 font-body leading-relaxed text-gray-400">
              From AI-powered solutions and intelligent systems to automated
              business workflows and production-ready web applications, I focus
              on applying AI and automation where they can create the greatest
              business impact. My goal is to turn complex challenges into
              intelligent, scalable, and reliable solutions that save time,
              improve operations, and drive business growth.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              {tags.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.02] px-4 py-3 transition-colors hover:border-cyan-neon/40"
                >
                  <Icon size={18} className="shrink-0 text-cyan-neon" />
                  <span className="font-body text-sm text-gray-300">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
