"use client";

import { BrainCircuit, Code2, Workflow } from "lucide-react";
import HologramCard from "./HologramCard";
import RevealOnScroll from "./RevealOnScroll";

const services = [
  {
    icon: BrainCircuit,
    title: "AI Engineering",
    desc: "Designing and building practical AI solutions tailored to real business needs, from intelligent systems and AI-powered applications to custom models and data-driven solutions that solve complex problems and create measurable business value.",
  },
  {
    icon: Workflow,
    title: "Automation Engineering",
    desc: "Engineering intelligent business automation with tools like n8n, APIs, AI models, and custom workflows to eliminate repetitive work, streamline operations, reduce costs, and help businesses scale efficiently.",
  },
  {
    icon: Code2,
    title: "Web Development",
    desc: "Building modern, scalable web applications from frontend to backend using React, Next.js, Node.js, and databases, with a focus on performance, security, responsive experiences, and real-world business requirements.",
  },
];

export default function Services() {
  return (
    <section id="services" className="relative bg-surface py-28">
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <RevealOnScroll className="mb-16 text-center">
          <span className="font-body text-xs uppercase tracking-[0.4em] text-cyan-neon">
            What I Do
          </span>
          <h2 className="mt-3 font-display text-4xl font-bold text-white sm:text-5xl">
            My <span className="text-gradient">Services</span>
          </h2>
        </RevealOnScroll>

        <div className="grid gap-8 md:grid-cols-3">
          {services.map(({ icon, title, desc }, i) => (
            <RevealOnScroll key={title} delay={i * 0.12} y={50} className="h-full">
              <HologramCard icon={icon} title={title} desc={desc} />
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
