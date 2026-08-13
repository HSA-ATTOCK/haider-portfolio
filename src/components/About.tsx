"use client";

import { Bot, Code2, Workflow, Sparkles } from "lucide-react";
import RevealOnScroll from "./RevealOnScroll";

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
        <RevealOnScroll className="mb-16 text-center">
          <span className="font-body text-xs uppercase tracking-[0.4em] text-cyan-neon">
            Get To Know Me
          </span>
          <h2 className="mt-3 font-display text-4xl font-bold text-white sm:text-5xl">
            About <span className="text-gradient">Me</span>
          </h2>
        </RevealOnScroll>

        <div className="grid min-w-0 items-center gap-16 lg:grid-cols-2">
          <RevealOnScroll
            y={40}
            className="relative mx-auto min-w-0 w-full max-w-md"
          >
            <div className="relative">
              {/* Ambient glow behind the terminal */}
              <div className="absolute inset-0 -z-10 rounded-full bg-radial-fade blur-2xl" />

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-panel/80 shadow-glow-cyan backdrop-blur-sm">
                <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-10" />

                {/* Terminal title bar */}
                <div className="relative flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
                  <span className="ml-3 font-body text-xs text-gray-500">
                    haider.ts
                  </span>
                </div>

                {/* Code body */}
                <div className="relative overflow-hidden">
                  <div className="scan-line bg-gradient-to-b from-transparent via-cyan-neon/10 to-transparent" />

                  <div className="relative overflow-x-auto px-6 py-6 font-mono text-[11px] leading-relaxed sm:text-[13px]">
                    <pre className="whitespace-pre">
                      <code>
                        <span className="text-violet-neon">const</span>{" "}
                        <span className="text-white">developer</span>{" "}
                        <span className="text-gray-500">=</span>{" "}
                        <span className="text-gray-500">{"{"}</span>
                        {"\n"}
                        {"  "}
                        <span className="text-cyan-neon">name</span>
                        <span className="text-gray-500">:</span>{" "}
                        <span className="text-magenta-neon">
                          &quot;Haider Sajjad Azmat&quot;
                        </span>
                        <span className="text-gray-500">,</span>
                        {"\n"}
                        {"  "}
                        <span className="text-cyan-neon">role</span>
                        <span className="text-gray-500">:</span>{" "}
                        <span className="text-magenta-neon">
                          &quot;AI & Automation Engineer | Full-Stack
                          Developer&quot;
                        </span>
                        <span className="text-gray-500">,</span>
                        {"\n"}
                        {"  "}
                        <span className="text-cyan-neon">stack</span>
                        <span className="text-gray-500">:</span>{" "}
                        <span className="text-gray-500">[</span>
                        <span className="text-magenta-neon">
                          &quot;React&quot;
                        </span>
                        <span className="text-gray-500">,</span>{" "}
                        <span className="text-magenta-neon">
                          &quot;Next.js&quot;
                        </span>
                        <span className="text-gray-500">,</span>{" "}
                        <span className="text-magenta-neon">
                          &quot;Node.js&quot;
                        </span>
                        <span className="text-gray-500">,</span>{" "}
                        <span className="text-magenta-neon">
                          &quot;AI&quot;
                        </span>
                        <span className="text-gray-500">],</span>
                        {"\n"}
                        {"  "}
                        <span className="text-cyan-neon">focus</span>
                        <span className="text-gray-500">:</span>{" "}
                        <span className="text-gray-500">[</span>
                        <span className="text-magenta-neon">
                          &quot;Automation&quot;
                        </span>
                        <span className="text-gray-500">,</span>{" "}
                        <span className="text-magenta-neon">
                          &quot;Artificial Intelligence&quot;
                        </span>
                        <span className="text-gray-500">],</span>
                        {"\n"}
                        {"  "}
                        <span className="text-cyan-neon">available</span>
                        <span className="text-gray-500">:</span>{" "}
                        <span className="text-violet-neon">true</span>
                        <span className="text-gray-500">,</span>
                        {"\n"}
                        <span className="text-gray-500">{"};"}</span>
                        {"\n"}
                        {"\n"}
                        <span className="text-gray-600">
                          {
                            "// crafting intelligent systems & scalable web applications"
                          }
                        </span>
                        {"\n"}
                        <span className="animate-pulse-glow text-cyan-neon">
                          ▍
                        </span>
                      </code>
                    </pre>
                  </div>
                </div>

                {/* Status footer */}
                <div className="relative flex items-center gap-2 border-t border-white/10 bg-white/[0.03] px-4 py-2.5">
                  <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]" />
                  <span className="font-body text-[11px] uppercase tracking-widest text-gray-400">
                    Status: Available for hire
                  </span>
                </div>
              </div>
            </div>
          </RevealOnScroll>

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
