import { ExternalLink } from "lucide-react";
import RevealOnScroll from "../RevealOnScroll";
import BabaStage from "./BabaStage";
import FitPhones from "./FitPhones";
import { abilities, babaSkills, fitSkills, tools } from "./babaData";
import "./showcase.css";

const fitPoints = [
  "Take a photo of a meal and AI estimates its calories and nutrients",
  "Film an exercise and AI checks your form",
  "684 illustrated exercises, with workout plans made by AI",
  "Installs on a phone and keeps working without internet",
];

function SiteLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="site-link"
    >
      {children} <ExternalLink size={18} />
    </a>
  );
}

function Skills({ items, center }: { items: string[]; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      <h4 className="font-body font-bold text-white">Engineering behind it</h4>
      <ul className={`skill-list ${center ? "justify-center" : ""}`}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Baba() {
  return (
    <div className="grid grid-cols-1 gap-14">
      <RevealOnScroll className="text-center">
        <h3 className="baba-title">Baba</h3>
        <p className="mx-auto mt-2 max-w-2xl font-display text-xl font-bold leading-snug text-white sm:text-3xl">
          A whole company of AI agents behind one conversation
        </p>
        <p className="mx-auto mt-5 max-w-2xl font-body text-lg leading-relaxed text-gray-300">
          Ask for something in plain words. Baba plans the job, gives it to
          the right agents in its team of 14 specialists, and brings back the
          finished work.
        </p>
        <div className="mt-7">
          <SiteLink href="https://baba.smartbaba.com">Open Baba</SiteLink>
        </div>
      </RevealOnScroll>

      <BabaStage />

      <div>
        <h4 className="text-center font-display text-xl font-bold text-white sm:text-2xl">
          Connects to the tools a business already uses
        </h4>
        <div className="tool-band">
          <div>
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-hidden={copy}>
                {tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <p className="mx-auto max-w-2xl text-center font-body text-sm text-gray-400">
          Google tools and databases are built in. Other services connect with
          an API key.
        </p>
      </div>

      <RevealOnScroll>
        <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {abilities.map(({ title, text }) => (
            <div key={title}>
              <dt className="font-display text-lg font-bold text-cyan-neon">
                {title}
              </dt>
              <dd className="mt-2 font-body leading-relaxed text-gray-300">
                {text}
              </dd>
            </div>
          ))}
        </dl>
      </RevealOnScroll>

      <Skills items={babaSkills} center />
    </div>
  );
}

function FitAI() {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <RevealOnScroll className="min-w-0 lg:order-2">
        <h3 className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
          FitAI Coach
        </h3>
        <p className="mt-4 max-w-lg font-body text-lg leading-relaxed text-gray-300">
          A fitness app with an AI coach. Log food, follow guided workouts and
          see your progress in one place.
        </p>
        <ul className="mb-7 mt-6 grid max-w-lg gap-3 font-body text-gray-300">
          {fitPoints.map((point) => (
            <li key={point} className="border-l-2 border-cyan-neon/60 pl-4">
              {point}
            </li>
          ))}
        </ul>
        <Skills items={fitSkills} />
        <div className="mt-8">
          <SiteLink href="https://fit.haidersajjad.com">
            Open FitAI Coach
          </SiteLink>
        </div>
      </RevealOnScroll>
      <RevealOnScroll delay={0.1} className="min-w-0">
        <FitPhones />
      </RevealOnScroll>
    </div>
  );
}

/** The two newest projects, shown large above the ring. */
export default function Showcase() {
  return (
    <div className="mb-28 mt-20 grid grid-cols-1 gap-28 lg:gap-40">
      <Baba />
      <FitAI />
    </div>
  );
}
