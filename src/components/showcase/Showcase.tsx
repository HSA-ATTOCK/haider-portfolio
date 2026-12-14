import { ExternalLink } from "lucide-react";
import BabaStage from "./BabaStage";
import FitPhones from "./FitPhones";
import { More, Panel } from "./Panel";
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

function Skills({ items }: { items: string[] }) {
  return (
    <div className="text-center">
      <h4 className="font-body font-bold text-white">Engineering behind it</h4>
      <ul className="skill-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Baba() {
  return (
    <Panel entrance="rise">
      <BabaStage>
        <h3 className="project-title">Baba</h3>
        <p className="mt-3 font-display text-lg font-bold leading-snug text-cyan-neon sm:text-xl">
          A whole company of AI agents behind one conversation
        </p>
        <p className="mb-7 mt-4 max-w-2xl font-body text-lg leading-relaxed text-gray-300">
          Ask for something in plain words. Baba gives the job to the right
          agents in its team of 14, and brings back the finished work.
        </p>
        <SiteLink href="https://baba.smartbaba.com">Open Baba</SiteLink>
      </BabaStage>

      <More label="More about Baba">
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

        <h4 className="mt-14 text-center font-display text-xl font-bold text-white sm:text-2xl">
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
        <p className="mx-auto mb-12 max-w-2xl text-center font-body text-sm text-gray-400">
          Google tools and databases are built in. Other services connect with
          an API key.
        </p>

        <Skills items={babaSkills} />
      </More>
    </Panel>
  );
}

function FitAI() {
  return (
    <Panel entrance="swing">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0 lg:order-2">
          <h3 className="project-title">FitAI Coach</h3>
          <p className="mt-4 max-w-lg font-body text-lg leading-relaxed text-gray-300">
            A fitness app with an AI coach. Log food, follow guided workouts and
            see your progress in one place.
          </p>
          <ul className="mb-8 mt-6 grid max-w-lg gap-3 font-body text-gray-300">
            {fitPoints.map((point) => (
              <li key={point} className="border-l-2 border-cyan-neon/60 pl-4">
                {point}
              </li>
            ))}
          </ul>
          <SiteLink href="https://fit.haidersajjad.com">
            Open FitAI Coach
          </SiteLink>
        </div>
        <div className="min-w-0">
          <FitPhones />
        </div>
      </div>

      <More label="See how it’s built">
        <Skills items={fitSkills} />
      </More>
    </Panel>
  );
}

/** The two newest projects, each in its own panel above the ring. */
export default function Showcase() {
  return (
    <div className="mb-28 mt-16 grid grid-cols-1 gap-16 lg:mb-36 lg:gap-28">
      <Baba />
      <FitAI />
    </div>
  );
}
