"use client";

import Button3D from "./Button3D";
import RevealOnScroll from "./RevealOnScroll";
import LiquidOrb from "./three/LiquidOrb";

/** Fired to open the chat widget from anywhere on the page. */
export const OPEN_CHAT_EVENT = "open-chat";

export default function Assistant() {
  return (
    <section
      id="assistant"
      className="relative flex min-h-[720px] items-end overflow-hidden bg-void bg-[radial-gradient(circle_at_70%_50%,color-mix(in_srgb,rgb(var(--c2))_20%,rgb(var(--void))),rgb(var(--void))_60%)] pb-20 md:items-center md:pb-0"
    >
      <LiquidOrb />
      <div className="pointer-events-none relative mx-auto w-full max-w-7xl px-6 lg:px-10">
        <RevealOnScroll className="max-w-md text-center md:text-left">
          <h2 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
            Ask my <span className="text-gradient">AI assistant</span>
          </h2>
          <p className="mb-9 mt-5 font-body leading-relaxed text-gray-300">
            Have a question about my work or an idea for your own project? Start
            a chat and ask it here.
          </p>
          <Button3D
            className="pointer-events-auto"
            onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
          >
            Start a chat
          </Button3D>
        </RevealOnScroll>
      </div>
    </section>
  );
}
