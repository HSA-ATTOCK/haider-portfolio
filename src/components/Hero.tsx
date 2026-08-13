"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Github, Linkedin, Briefcase, FileText, ArrowDown } from "lucide-react";
import ParticleField from "./ParticleField";

const roles = [
  "AI Enigineer",
  "Full-Stack Web Developer",
  "Workflow Automation Architect",
  "React & Next.js Specialist",
];

const socials = [
  {
    icon: Linkedin,
    href: "https://www.linkedin.com/in/haidersajjadazmat/",
    label: "LinkedIn",
  },
  {
    icon: Briefcase,
    href: "https://www.upwork.com/freelancers/~011382bef96a02b3f6",
    label: "Upwork",
  },
  { icon: Github, href: "https://github.com/HSA-ATTOCK", label: "GitHub" },
  {
    icon: FileText,
    href: "https://docs.google.com/document/d/1EbMYiSdpon65gaUKmz0HZau-FlSlsi7H/view",
    label: "Resume",
  },
];

export default function Hero() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const orb1 = useRef<HTMLDivElement>(null);
  const orb2 = useRef<HTMLDivElement>(null);

  // Typewriter effect
  useEffect(() => {
    const current = roles[roleIndex];
    const speed = deleting ? 35 : 70;

    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplayText(current.slice(0, displayText.length + 1));
        if (displayText.length + 1 === current.length) {
          setTimeout(() => setDeleting(true), 1400);
        }
      } else {
        setDisplayText(current.slice(0, displayText.length - 1));
        if (displayText.length - 1 === 0) {
          setDeleting(false);
          setRoleIndex((i) => (i + 1) % roles.length);
        }
      }
    }, speed);

    return () => clearTimeout(timeout);
  }, [displayText, deleting, roleIndex]);

  // Intro animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-line", {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out",
        delay: 0.2,
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // Mouse parallax on orbs
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      gsap.to(orb1.current, {
        x: x * 30,
        y: y * 30,
        duration: 1.2,
        ease: "power2.out",
      });
      gsap.to(orb2.current, {
        x: x * -40,
        y: y * -40,
        duration: 1.2,
        ease: "power2.out",
      });
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-screen items-center overflow-hidden bg-void pt-20 lg:pt-28"
    >
      {/* Grid background */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_75%)]" />

      {/* Particle canvas */}
      <ParticleField />

      {/* Glow orbs */}
      <div
        ref={orb1}
        className="pointer-events-none absolute left-[8%] top-[20%] h-72 w-72 rounded-full bg-cyan-neon/20 blur-[100px]"
      />
      <div
        ref={orb2}
        className="pointer-events-none absolute bottom-[10%] right-[10%] h-96 w-96 rounded-full bg-magenta-neon/20 blur-[120px]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
        <div className="relative z-30 order-2 -mt-20 text-center lg:order-1 lg:mt-0 lg:text-left">
          <div className="hero-line mx-auto mb-4 hidden items-center gap-2 rounded-full border border-cyan-neon/30 bg-white/5 px-4 py-1.5 font-body text-xs uppercase tracking-[0.25em] text-cyan-neon lg:mx-0 lg:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-cyan-neon shadow-glow-cyan" />
            Available for work
          </div>

          <h1 className="hero-line font-display text-5xl font-bold leading-[1.05] text-white sm:text-6xl lg:text-8xl">
            Hi, I&apos;m
            <br />
            <span className="text-gradient">HAIDER</span>
          </h1>

          <div className="hero-line mt-3 h-10 font-display text-xl text-cyan-neon sm:text-2xl lg:mt-6">
            {displayText}
            <span className="animate-pulse-glow">_</span>
          </div>

          <p className="hero-line mx-auto mt-3 max-w-2xl font-body text-base leading-relaxed text-gray-400 sm:text-lg lg:mx-0 lg:mt-6">
            I build intelligent AI solutions, business automation systems, and
            modern full-stack web applications — solving complex business
            problems with AI and scalable automation that drives efficiency,
            growth, and real-world results.
          </p>

          <div className="hero-line mt-6 flex flex-wrap items-center justify-center gap-5 lg:mt-10 lg:justify-start">
            <a href="#contact" className="btn-neon">
              Hire Me
            </a>
            <a href="#portfolio" className="btn-outline">
              View Work
            </a>
          </div>

          <div className="hero-line mt-6 flex items-center justify-center gap-5 lg:mt-12 lg:justify-start">
            {socials.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-gray-400 transition-all hover:-translate-y-1 hover:border-cyan-neon/60 hover:text-cyan-neon hover:shadow-glow-cyan"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>

          <a
            href="#about"
            className="hero-line mt-8 flex flex-col items-center gap-2 text-gray-500 transition-colors hover:text-cyan-neon lg:hidden"
          >
            <span className="font-body text-[10px] uppercase tracking-[0.3em]">
              Scroll
            </span>
            <ArrowDown className="animate-bounce" size={18} />
          </a>
        </div>

        <div className="hero-line relative z-10 order-1 mx-auto mt-6 w-full max-w-lg lg:order-2 lg:mt-0">
          <div className="relative aspect-[4/5] w-full overflow-hidden">
            <Image
              src="/profile.png"
              alt="Portrait of Haider Sajjad"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-contain object-bottom"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 72%, rgba(0,0,0,0) 100%)",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 72%, rgba(0,0,0,0) 100%)",
              }}
            />
          </div>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-gray-500 transition-colors hover:text-cyan-neon lg:flex"
      >
        <span className="font-body text-[10px] uppercase tracking-[0.3em]">
          Scroll
        </span>
        <ArrowDown className="animate-bounce" size={18} />
      </a>
    </section>
  );
}
