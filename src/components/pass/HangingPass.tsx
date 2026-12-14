"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Button3D from "../Button3D";
import { profiles } from "../profiles";
import SectionTitle from "../SectionTitle";
import { hangPass } from "./swing";
import "./pass.css";

/** Haider's pass on a strap, with links to his profiles. It can be thrown around. */
export default function HangingPass() {
  const stage = useRef<HTMLElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const strap = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!stage.current || !text.current || !card.current || !strap.current)
      return;
    return hangPass(stage.current, text.current, card.current, strap.current);
  }, []);

  return (
    <section ref={stage} aria-label="Hire me" className="pass-stage">
      <div className="mx-auto h-full max-w-7xl px-6 lg:flex lg:items-center lg:px-10">
        <div ref={text} className="pass-text">
          <SectionTitle
            effect="swing"
            className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
          >
            {"Let's work *together*"}
          </SectionTitle>
          <p className="mx-auto mb-8 mt-5 max-w-md font-body text-lg leading-relaxed text-gray-300 lg:mx-0">
            Tell me what you want to build, or have a look at my profiles and CV
            first.
          </p>
          <Button3D href="#contact">Hire Me</Button3D>
        </div>
      </div>

      <svg ref={strap} aria-hidden className="pass-strap">
        <defs>
          <linearGradient
            id="pass-strap"
            gradientUnits="userSpaceOnUse"
            x1="0"
            x2="0"
          >
            <stop offset="0" className="pass-strap-top" />
            <stop offset="0.45" className="pass-strap-middle" />
            <stop offset="1" className="pass-strap-end" />
          </linearGradient>
        </defs>
        <path stroke="url(#pass-strap)" />
      </svg>

      <div ref={card} className="pass">
        <span className="pass-slot" />
        <div className="pass-photo">
          <Image
            src="/film-portrait.webp"
            alt="Haider Sajjad"
            width={730}
            height={1126}
            unoptimized
            draggable={false}
          />
        </div>
        <strong>HAIDER</strong>
        <p>AI Engineer &amp; Full-Stack Developer</p>
        <ul>
          {profiles.map(({ icon: Icon, label, href }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                draggable={false}
              >
                <Icon size={19} /> {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
