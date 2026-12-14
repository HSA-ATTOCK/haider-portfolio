import type { ReactNode } from "react";

const PARTS = /(\*\*.+?\*\*|https?:\/\/[^\s()<>*]*[^\s()<>*.,;:!?]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

/**
 * An answer from the assistant: **bold**, "- " lists, web and email addresses.
 * With `arriving`, the words surface one after another.
 */
export default function ChatText({ text, arriving }: { text: string; arriving: boolean }) {
  const total = text.split(/\s+/).length;
  const step = Math.min(45, ARRIVAL / total);
  let count = 0;

  const words = (part: string): ReactNode =>
    arriving
      ? part.split(/(?<=\s)/).map((word, i) => (
          <span key={i} className="liquid-word" style={{ animationDelay: `${count++ * step}ms` }}>
            {word}
          </span>
        ))
      : part;

  const inline = (line: string): ReactNode[] =>
    line.split(PARTS).map((part, i) => {
      if (!part) return null;
      if (i % 2 === 0) return <span key={i}>{words(part)}</span>;
      if (part.startsWith("**")) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
      const isWeb = part.startsWith("http");
      return (
        <a
          key={i}
          href={isWeb ? part : `mailto:${part}`}
          {...(isWeb && { target: "_blank", rel: "noopener noreferrer" })}
        >
          {words(part)}
        </a>
      );
    });

  const blocks: ReactNode[] = [];
  let items: ReactNode[] = [];
  const endList = () => {
    if (items.length) blocks.push(<ul key={blocks.length}>{items}</ul>);
    items = [];
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (/^[*-] /.test(line)) {
      items.push(<li key={items.length}>{inline(line.slice(2))}</li>);
    } else if (line) {
      endList();
      blocks.push(<p key={blocks.length}>{inline(line)}</p>);
    }
  }
  endList();
  return <>{blocks}</>;
}

/** The longest an answer takes to arrive, in ms. */
export const ARRIVAL = 2400;
