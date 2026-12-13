"use client";

import { useEffect, useRef } from "react";
import { themeColor } from "../theme";
import { mountStage, neon } from "./stage";

const words = ["AI Engineering", "Automation", "Web Development"];
const RINGS = 44;
const TRAVEL = 34; // how many rings the camera passes from start to end

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/** Scroll-driven flight between Skills and Projects. Scrolling moves the camera. */
export default function ScrollTunnel() {
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const sectionEl = section.current;
    if (!sectionEl || !host.current) return;

    const progress = () => {
      const r = sectionEl.getBoundingClientRect();
      const distance = r.height - window.innerHeight;
      return distance > 0 ? clamp(-r.top / distance, 0, 1) : 0.5;
    };

    return mountStage(host.current, ({ THREE, scene, camera, pointer }) => {
      const pathX = (q: number) => Math.sin(q * 0.22) * 2.5;
      const pathY = (q: number) => Math.cos(q * 0.17) * 1.6;

      const rings = Array.from({ length: RINGS }, (_, i) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(4, 0.035, 4, 6),
          new THREE.MeshBasicMaterial({ color: neon(THREE, i / (RINGS - 1)) })
        );
        ring.position.set(pathX(i), pathY(i), -i * 4);
        scene.add(ring);
        return ring;
      });
      scene.fog = new THREE.Fog(themeColor("void"), 8, 62);

      let q = progress() * TRAVEL;
      return (t) => {
        q += (progress() * TRAVEL - q) * 0.1;
        camera.position.set(pathX(q), pathY(q), -q * 4 + 3);
        camera.lookAt(pathX(q + 3), pathY(q + 3), -(q + 3) * 4);
        camera.rotateY(-clamp(pointer.x, -1, 1) * 0.12);
        camera.rotateX(-clamp(pointer.y, -1, 1) * 0.1);
        rings.forEach((ring, i) => {
          ring.rotation.z = i * 0.09 + t * 0.15;
        });

        // Each word flies from the far end of the tunnel past the viewer.
        labels.current.forEach((label, i) => {
          if (!label) return;
          const d = (q / TRAVEL) * words.length - (i + 0.5);
          label.style.opacity = String(clamp(1.3 - Math.abs(d) * 2.6, 0, 1));
          label.style.transform = `scale(${Math.exp(d * 1.6)})`;
        });
      };
    });
  }, []);

  return (
    <section
      ref={section}
      aria-hidden
      className="relative h-[260vh] bg-void motion-reduce:h-screen"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div ref={host} className="absolute inset-0" />
        {words.map((word, i) => (
          <div
            key={word}
            className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center"
          >
            <span
              ref={(el) => {
                labels.current[i] = el;
              }}
              className="font-display text-3xl font-bold text-white opacity-0 [text-shadow:0_0_30px_rgb(var(--c1)/0.7)] sm:text-5xl"
            >
              {word}
            </span>
          </div>
        ))}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-void to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-surface to-transparent" />
      </div>
    </section>
  );
}
