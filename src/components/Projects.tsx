"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type TouchEvent,
} from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ExternalLink,
  Github,
  Bot,
  Phone,
  Wifi,
  MessageSquare,
  UserCheck,
  FileText,
  FileSearch,
  CloudSun,
  HeartHandshake,
  ScrollText,
  Sparkles,
  ListChecks,
  Figma,
  Mail,
  Video,
  Users,
  MessageCircle,
  AlignLeft,
  KeyRound,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import RevealOnScroll from "./RevealOnScroll";

type Category =
  | "Featured"
  | "AI & Automation"
  | "Web Apps"
  | "Realtime & Chat"
  | "Design"
  | "Utilities";

type Project = {
  title: string;
  subtitle?: string;
  desc: string;
  tags: string[];
  live?: string;
  code?: string;
  icon: LucideIcon;
  category: Exclude<Category, "Featured">;
  featured?: boolean;
};

const projects: Project[] = [
  {
    title: "AI Financial Risk Analyzer",
    desc: "An AI-powered financial analysis system that processes historical bank statements, extracts and analyzes key financial data, evaluates credit and financial risk, and generates structured assessments with recommended credit limits and actionable insights.",
    tags: [
      "AI Engineering",
      "Python",
      "Financial Analysis",
      "LLM",
      "Data Processing",
    ],
    icon: FileSearch,
    category: "AI & Automation",
    featured: true,
  },
  {
    title: "Web Automation Site",
    desc: "Platform providing web automation, custom site development, and productivity tools with React and Node.js.",
    tags: [
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "Vercel",
    ],
    live: "https://webautosolutions.co.uk/",
    icon: Bot,
    category: "AI & Automation",
    // featured: true,
  },
  {
    title: "Neura Dialer",
    subtitle: "International Calling Platform",
    desc: "International calling app with React frontend, Node/Express backend, and Twilio integration.",
    tags: ["React", "Node.js", "Express", "Twilio API", "MongoDB", "Vercel"],
    live: "https://dialer.haidersajjad.com",
    icon: Phone,
    category: "Web Apps",
    featured: true,
  },
  {
    title: "JK Networks",
    subtitle: "ISP Website",
    desc: "Next.js ISP site with TypeScript, Tailwind CSS, and server-side email handling.",
    tags: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Nodemailer",
      "Vercel",
    ],
    live: "https://jknetworks.haidersajjad.com/",
    icon: Wifi,
    category: "Web Apps",
    featured: true,
  },
  {
    title: "Neura AI",
    subtitle: "Chatbot Assistant",
    desc: "AI chatbot using Groq LLaMA3 with React frontend and Flask backend.",
    tags: ["React", "Flask", "Groq LLaMA3", "Hugging Face", "Vercel"],
    live: "https://neura-chatbot.haidersajjad.com/",
    code: "https://github.com/HSA-ATTOCK/Neura-Chatbot",
    icon: MessageSquare,
    category: "AI & Automation",
    featured: true,
  },
  {
    title: "Attendance Management System",
    desc: "React and Firebase attendance app with IP-based marking and admin controls.",
    tags: ["React", "Firebase", "Firebase Admin SDK", "Node.js", "Express.js"],
    live: "https://attendance.haidersajjad.com/",
    code: "https://github.com/HSA-ATTOCK/Attendance-Management-System",
    icon: UserCheck,
    category: "Web Apps",
    featured: true,
  },
  {
    title: "React Charity Website",
    subtitle: "Upwork Client Project",
    desc: "A responsive charity organization website built for an Upwork client.",
    tags: ["React", "CSS3", "Node.js", "Express"],
    live: "https://mustafacharity.vercel.app/",
    code: "https://github.com/HSA-ATTOCK/react-charity-website",
    icon: HeartHandshake,
    category: "Web Apps",
    featured: true,
  },
  {
    title: "Neura: PDF AI Assistant",
    desc: "An AI-powered PDF assistant that answers questions from uploaded PDFs using Google Gemini.",
    tags: ["React", "Flask", "Gemini AI", "Hugging Face", "Vercel"],
    icon: FileText,
    category: "AI & Automation",
  },
  {
    title: "Weather & News Dashboard",
    desc: "A dynamic dashboard that shows real-time weather and top news using public APIs.",
    tags: ["React", "CSS3", "REST API"],
    live: "https://hsaweathernews.vercel.app/",
    code: "https://github.com/HSA-ATTOCK/weather-news-app",
    icon: CloudSun,
    category: "Web Apps",
  },
  {
    title: "React Resume Builder",
    desc: "Interactive resume builder with real-time preview.",
    tags: ["React", "CSS3", "Node.js", "Express"],
    live: "https://hsaresumebuilder.vercel.app/",
    code: "https://github.com/HSA-ATTOCK/react-resume-builder",
    icon: ScrollText,
    category: "Web Apps",
  },
  {
    title: "Personal Portfolio",
    desc: "Responsive portfolio with project showcase and contact form.",
    tags: ["HTML5", "CSS3", "JavaScript", "Node.js", "Express"],
    live: "https://hsaportfolio.vercel.app/",
    code: "https://github.com/HSA-ATTOCK/personal-portfolio-hsa",
    icon: Sparkles,
    category: "Web Apps",
  },
  {
    title: "React Task Manager",
    desc: "Productivity app combining Pomodoro timer with task management.",
    tags: ["React", "CSS3", "Node.js", "Express"],
    live: "https://hsataskmanager.vercel.app/",
    code: "https://github.com/HSA-ATTOCK/react-pomodoro-task-manager",
    icon: ListChecks,
    category: "Web Apps",
  },
  {
    title: "Figma Portfolio Design",
    desc: "Modern portfolio website UI design created in Figma.",
    tags: ["Figma"],
    live: "https://www.figma.com/design/Fst2wbQoHDckGwE3DAEhm3/Portfolio-Website-Design?node-id=0-1&t=NusY3NkoD3bibIuc-1",
    code: "https://github.com/HSA-ATTOCK/figma-portfolio-website-design",
    icon: Figma,
    category: "Design",
  },
  {
    title: "Figma Email Design",
    desc: "Responsive email template designed in Figma.",
    tags: ["Figma"],
    live: "https://www.figma.com/design/cSfNHd4YVTlg9K0AMVJiAd/Email-Template-Well-Designed?node-id=0-1&t=xccrZoYYwE54hPrj-1",
    code: "https://github.com/HSA-ATTOCK/figma-email-template-design",
    icon: Mail,
    category: "Design",
  },
  {
    title: "WebRTC Video Chat",
    desc: "Minimal peer-to-peer video chat application.",
    tags: ["HTML5", "JavaScript", "Node.js", "WebRTC"],
    live: "https://video-chat-uf11.onrender.com/",
    code: "https://github.com/HSA-ATTOCK/Minimal-WebRTC-Video-Chat",
    icon: Video,
    category: "Realtime & Chat",
  },
  {
    title: "Private Group Chat App",
    desc: "Real-time group chat with login, emojis, and typing indicators.",
    tags: ["JavaScript", "Node.js", "Express", "Socket.io"],
    live: "https://private-group-chat-app.onrender.com/",
    code: "https://github.com/HSA-ATTOCK/private-group-chat-app",
    icon: Users,
    category: "Realtime & Chat",
  },
  {
    title: "Chat App",
    desc: "Real-time messaging application with Firebase.",
    tags: ["HTML5", "CSS3", "JavaScript", "Node.js", "Express", "Firebase"],
    live: "https://chat-app-f1hs.onrender.com/",
    code: "https://github.com/HSA-ATTOCK/chat-app",
    icon: MessageCircle,
    category: "Realtime & Chat",
  },
  {
    title: "Paragraph Analyzer",
    desc: "Text analysis tool for word and character counting.",
    tags: ["HTML5", "CSS3", "JavaScript"],
    live: "https://hsa-attock.github.io/paragraph-analyzer/",
    code: "https://github.com/HSA-ATTOCK/paragraph-analyzer",
    icon: AlignLeft,
    category: "Utilities",
  },
  {
    title: "Login Form",
    desc: "Form with real-time validation and error feedback.",
    tags: ["HTML5", "CSS3", "JavaScript"],
    live: "https://hsa-attock.github.io/login-form-validation/",
    code: "https://github.com/HSA-ATTOCK/login-form-validation",
    icon: KeyRound,
    category: "Utilities",
  },
];

const categories: Category[] = [
  "Featured",
  "AI & Automation",
  "Web Apps",
  "Realtime & Chat",
  "Design",
  "Utilities",
];

function ProjectCard({
  project,
  index,
  floating = true,
}: {
  project: Project;
  index: number;
  floating?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const Icon = project.icon;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / rect.height) * -8;
    const rotateY = ((x - rect.width / 2) / rect.width) * 8;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform =
      "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  };

  return (
    <RevealOnScroll delay={(index % 6) * 0.08} y={40} duration={0.7}>
      {/* Idle floating wrapper — keeps a continuous bob so the grid never feels static */}
      <div
        className={floating ? "animate-float h-full" : "h-full"}
        style={
          floating
            ? {
                animationDelay: `${(index % 6) * 0.35}s`,
                animationDuration: `${5.5 + (index % 3) * 0.6}s`,
              }
            : undefined
        }
      >
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-panel/50 backdrop-blur-sm transition-[border-color,box-shadow] duration-300 ease-out will-change-transform hover:border-cyan-neon/50 hover:shadow-glow-cyan"
        >
          {/* Shine sweep on hover */}
          <span className="pointer-events-none absolute inset-0 z-20 -translate-x-[120%] -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[120%]" />

          {/* Animated gradient accent bar */}
          <span className="absolute inset-x-0 top-0 z-20 h-[2px] scale-x-0 bg-gradient-to-r from-cyan-neon via-violet-neon to-magenta-neon transition-transform duration-500 group-hover:scale-x-100" />

          <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-white/[0.03] to-transparent">
            <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-30" />
            <div className="absolute -inset-10 bg-radial-fade" />
            <Icon
              size={48}
              className="relative animate-pulse-glow text-white/20 transition-all duration-500 group-hover:rotate-6 group-hover:scale-125 group-hover:text-cyan-neon/80"
            />
            <div className="absolute left-0 top-0 h-full w-full translate-y-full bg-gradient-to-t from-cyan-neon/10 to-transparent transition-transform duration-500 group-hover:translate-y-0" />
            <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 font-body text-[10px] uppercase tracking-widest text-gray-400">
              {project.category}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-6">
            <h3 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-cyan-neon">
              {project.title}
            </h3>
            {project.subtitle && (
              <p className="mt-1 font-body text-xs uppercase tracking-widest text-cyan-neon">
                {project.subtitle}
              </p>
            )}
            <p className="mt-3 font-body text-sm leading-relaxed text-gray-400">
              {project.desc}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {project.tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-body text-[11px] text-gray-400"
                >
                  {tag}
                </span>
              ))}
              {project.tags.length > 4 && (
                <span className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-body text-[11px] text-gray-500">
                  +{project.tags.length - 4}
                </span>
              )}
            </div>

            <div className="mt-auto flex items-center gap-4 pt-6">
              {project.live ? (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-body text-sm font-medium text-cyan-neon transition-colors hover:text-white"
                >
                  Live Demo <ExternalLink size={15} />
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 font-body text-sm text-gray-600">
                  Coming Soon
                </span>
              )}
              {project.code && (
                <a
                  href={project.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-body text-sm text-gray-500 transition-colors hover:text-white"
                >
                  <Github size={15} /> Code
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </RevealOnScroll>
  );
}

export default function Projects() {
  const [active, setActive] = useState<Category>("Featured");
  const [slide, setSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const visibleProjects =
    active === "Featured"
      ? projects.filter((p) => p.featured)
      : projects.filter((p) => p.category === active);

  useEffect(() => {
    setSlide(0);
    // Switching tabs changes this section's height (fewer/more cards),
    // which shifts everything below it (Contact, Footer). Refresh
    // ScrollTrigger so those sections' reveal animations still fire
    // at the right scroll position instead of staying stuck at opacity:0.
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const total = visibleProjects.length;
  const goPrev = () => setSlide((s) => (s - 1 + total) % total);
  const goNext = () => setSlide((s) => (s + 1) % total);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta > 50) goPrev();
    else if (delta < -50) goNext();
    touchStartX.current = null;
  };

  return (
    <section id="portfolio" className="relative bg-surface py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RevealOnScroll className="mb-12 text-center">
          <span className="font-body text-xs uppercase tracking-[0.4em] text-cyan-neon">
            My Work
          </span>
          <h2 className="mt-3 font-display text-4xl font-bold text-white sm:text-5xl">
            Latest <span className="text-gradient">Projects</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl font-body text-gray-400">
            {projects.length} projects spanning automation, AI tools, full-stack
            apps, and design work.
          </p>
        </RevealOnScroll>

        <RevealOnScroll
          delay={0.1}
          className="mb-12 flex flex-wrap justify-center gap-3"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`rounded-full border px-5 py-2 font-body text-sm uppercase tracking-widest transition-all ${
                active === cat
                  ? "border-cyan-neon bg-cyan-neon/10 text-cyan-neon shadow-glow-cyan"
                  : "border-white/10 text-gray-400 hover:border-white/30 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </RevealOnScroll>

        {/* Mobile: one-at-a-time slider */}
        <div key={active} className="md:hidden">
          <div
            className="relative z-10 overflow-x-hidden pb-2 pt-6"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${slide * 100}%)` }}
            >
              {visibleProjects.map((project, i) => (
                <div
                  key={project.title}
                  className="w-full flex-shrink-0 px-0.5"
                >
                  <ProjectCard project={project} index={i} />
                </div>
              ))}
            </div>
          </div>

          {total > 1 && (
            <div className="mt-8 flex items-center justify-center gap-6">
              <button
                onClick={goPrev}
                aria-label="Previous project"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-gray-400 transition-all hover:-translate-x-0.5 hover:border-cyan-neon/60 hover:text-cyan-neon hover:shadow-glow-cyan"
              >
                <ChevronLeft size={20} />
              </button>

              <div className="flex flex-col items-center gap-2.5">
                <span className="font-display text-xs uppercase tracking-[0.3em] text-cyan-neon">
                  {String(slide + 1).padStart(2, "0")} /{" "}
                  {String(total).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-1.5">
                  {visibleProjects.map((project, i) => (
                    <button
                      key={project.title}
                      onClick={() => setSlide(i)}
                      aria-label={`Go to project ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === slide
                          ? "w-6 bg-cyan-neon shadow-glow-cyan"
                          : "w-1.5 bg-white/20 hover:bg-white/40"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={goNext}
                aria-label="Next project"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-gray-400 transition-all hover:translate-x-0.5 hover:border-cyan-neon/60 hover:text-cyan-neon hover:shadow-glow-cyan"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>

        {/* Tablet/desktop: full grid */}
        <div
          key={`${active}-grid`}
          className="hidden gap-8 md:grid md:grid-cols-2 lg:grid-cols-3"
        >
          {visibleProjects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
