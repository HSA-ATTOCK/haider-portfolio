"use client";

import BlockName from "./three/BlockName";
import { Github, Linkedin, Briefcase, ArrowUp } from "lucide-react";

const socials = [
  { icon: Linkedin, href: "https://www.linkedin.com/in/haidersajjadazmat/" },
  {
    icon: Briefcase,
    href: "https://www.upwork.com/freelancers/~011382bef96a02b3f6",
  },
  { icon: Github, href: "https://github.com/HSA-ATTOCK" },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-void pb-10 pt-6">
      <BlockName name="HAIDER" />
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 sm:flex-row lg:px-10">
        <p className="font-body text-sm text-gray-500">
          © {new Date().getFullYear()} Haider Sajjad Azmat. All Rights Reserved.
        </p>

        <div className="flex items-center gap-4">
          {socials.map(({ icon: Icon, href }, i) => (
            <a
              key={i}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-gray-500 transition-all hover:border-cyan-neon/50 hover:text-cyan-neon"
            >
              <Icon size={15} />
            </a>
          ))}
        </div>

        <a
          href="#home"
          className="flex items-center gap-2 font-body text-xs uppercase tracking-widest text-gray-500 transition-colors hover:text-cyan-neon"
        >
          Back to top <ArrowUp size={14} />
        </a>
      </div>
    </footer>
  );
}
