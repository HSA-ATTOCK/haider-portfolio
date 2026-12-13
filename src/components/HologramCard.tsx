"use client";

import { useRef, type PointerEvent } from "react";
import type { LucideIcon } from "lucide-react";

const faces = [
  "rotateY(0deg)",
  "rotateY(90deg)",
  "rotateY(180deg)",
  "rotateY(-90deg)",
  "rotateX(90deg)",
  "rotateX(-90deg)",
];

type Props = { icon: LucideIcon; title: string; desc: string };

/** Service card that tilts in 3D; its layers separate and the foil shifts. */
export default function HologramCard({ icon: Icon, title, desc }: Props) {
  const card = useRef<HTMLDivElement>(null);

  const tilt = (x: number, y: number) => {
    const style = card.current?.style;
    if (!style) return;
    style.setProperty("--rx", `${-y * 14}deg`);
    style.setProperty("--ry", `${x * 18}deg`);
    style.setProperty("--gx", `${50 + x * 50}%`);
    style.setProperty("--gy", `${50 + y * 50}%`);
    style.setProperty("--foil", `${110 + x * 50}deg`);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    tilt(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      ((e.clientY - r.top) / r.height) * 2 - 1
    );
  };

  return (
    <div
      className="h-full [perspective:1000px]"
      onPointerMove={onMove}
      onPointerLeave={() => tilt(0, 0)}
    >
      <div ref={card} className="holo-card">
        <div className="holo-foil" aria-hidden />
        <div className="holo-cube" aria-hidden>
          {faces.map((face) => (
            <span key={face} style={{ transform: `${face} translateZ(36px)` }}>
              <Icon size={28} />
            </span>
          ))}
        </div>
        <h3 className="mt-10 font-display text-xl font-semibold text-white [transform:translateZ(50px)]">
          {title}
        </h3>
        <p className="mt-4 font-body text-sm leading-relaxed text-gray-300 [transform:translateZ(25px)]">
          {desc}
        </p>
      </div>
    </div>
  );
}
