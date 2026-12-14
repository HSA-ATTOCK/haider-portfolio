"use client";

import { useState } from "react";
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
  Network,
  Dumbbell,
  type LucideIcon,
} from "lucide-react";
import AppLayers from "./AppLayers";
import ProjectRing from "./ProjectRing";
import RevealOnScroll from "./RevealOnScroll";
import SectionTitle from "./SectionTitle";
import Showcase from "./showcase/Showcase";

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
    title: "Baba",
    subtitle: "AI Agent Platform",
    desc: "A team of 14 AI specialists behind one conversation. Baba plans the job, builds websites, apps, reports and emails, connects to business tools and databases, and asks for approval before anything sensitive.",
    tags: [
      "Multi-agent orchestration",
      "Vector search",
      "Human-in-the-loop",
      "OAuth 2.0",
      "Infrastructure as code",
    ],
    live: "https://baba.smartbaba.com",
    icon: Network,
    category: "AI & Automation",
    featured: true,
  },
  {
    title: "FitAI Coach",
    subtitle: "AI Fitness App",
    desc: "A fitness app with an AI coach, guided workouts, meal logging from photos and progress charts. It installs on a phone and works offline.",
    tags: [
      "Multimodal AI",
      "Offline-first",
      "WebAssembly",
      "Service workers",
      "Web push",
    ],
    live: "https://fit.haidersajjad.com",
    icon: Dumbbell,
    category: "AI & Automation",
    featured: true,
  },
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

function ProjectCard({ project }: { project: Project }) {
  const Icon = project.icon;
  return (
    <>
      <Icon size={40} className="mb-auto text-cyan-neon/80" />
      <span className="font-display text-xl font-bold leading-tight text-white">
        {project.title}
      </span>
      <span className="mt-2 font-body text-[15px] text-gray-400">
        {project.tags.slice(0, 2).join(", ")}
      </span>
    </>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  return (
    <div className="text-center">
      <h3 className="font-display text-lg font-semibold text-white">
        {project.title}
      </h3>
      {project.subtitle && (
        <p className="mt-1 font-body text-sm text-cyan-neon">
          {project.subtitle}
        </p>
      )}
      <p className="mt-3 font-body text-sm leading-relaxed text-gray-400">
        {project.desc}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-body text-xs text-gray-400"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-center gap-6">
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
          <span className="font-body text-sm text-gray-500">Coming Soon</span>
        )}
        {project.code && (
          <a
            href={project.code}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-body text-sm text-gray-400 transition-colors hover:text-white"
          >
            <Github size={15} /> Code
          </a>
        )}
      </div>
    </div>
  );
}

export default function Projects() {
  const [active, setActive] = useState<Category>("Featured");
  const visibleProjects =
    active === "Featured"
      ? projects.filter((p) => p.featured)
      : projects.filter((p) => p.category === active);

  return (
    <section id="portfolio" className="relative overflow-clip bg-surface py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-12 text-center">
          <span className="font-body text-xs uppercase tracking-[0.4em] text-cyan-neon">
            My Work
          </span>
          <SectionTitle
            effect="meet"
            className="mt-4 text-[12.4vw] font-black leading-[1.08] sm:text-[min(7.4vw,104px)]"
          >
            Latest *Projects*
          </SectionTitle>
          <RevealOnScroll>
            <p className="mx-auto mt-5 max-w-2xl font-body text-lg text-gray-300 [text-wrap:balance]">
              Two of my newest, then all {projects.length}: automation, AI
              tools, full-stack apps and design work.
            </p>
          </RevealOnScroll>
        </div>

        <Showcase />

        <h3 className="mb-7 text-center font-display text-3xl font-bold text-white sm:text-4xl">
          All projects
        </h3>

        <RevealOnScroll
          delay={0.1}
          className="mb-6 flex flex-wrap justify-center gap-3"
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

        <ProjectRing
          key={active}
          items={visibleProjects}
          getKey={(project) => project.title}
          renderCard={(project) => <ProjectCard project={project} />}
          renderDetails={(project) => <ProjectDetails project={project} />}
        />

        <AppLayers />
      </div>
    </section>
  );
}
