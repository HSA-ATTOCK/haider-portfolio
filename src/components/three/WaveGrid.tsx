"use client";

import { useEffect, useRef } from "react";
import { glowPoints, mountStage, neon } from "./stage";

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** Contact background: a dotted surface that rises under the mouse. */
export default function WaveGrid({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!host.current) return;
    return mountStage(host.current, ({ THREE, scene, camera, pointer, small }) => {
      const cols = small ? 50 : 110;
      const rows = small ? 44 : 60;
      const gap = 0.34;
      const n = cols * rows;
      const position = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
      const color = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", position);
      geometry.setAttribute("color", color);
      const dots = glowPoints(THREE, geometry, 0.2);
      dots.frustumCulled = false;
      scene.add(dots);

      camera.position.set(0, 4.2, 11);
      camera.lookAt(0, 0.8, -2);

      const palette = Array.from({ length: 64 }, (_, i) => neon(THREE, i / 63));
      const xyz = position.array as Float32Array;
      const rgb = color.array as Float32Array;
      let mx = 0;
      let mz = 0;

      return (t) => {
        mx += (clamp(pointer.x) * 7 * Math.max(1, camera.aspect) - mx) * 0.08;
        mz += (clamp(pointer.y) * 9 - 2 - mz) * 0.08;
        for (let i = 0; i < n; i++) {
          const x = ((i % cols) - cols / 2) * gap;
          const z = (Math.floor(i / cols) - rows / 2) * gap - 1;
          const d = (x - mx) * (x - mx) + (z - mz) * (z - mz);
          const y =
            Math.sin(x * 0.6 + t * 1.2) * 0.45 +
            Math.cos(z * 0.7 + t) * 0.45 +
            2.2 * Math.exp(-d / 5);
          xyz[i * 3] = x;
          xyz[i * 3 + 1] = y - 0.6;
          xyz[i * 3 + 2] = z;
          const shade = Math.floor(((y + 0.9) / 3) * 63);
          const c = palette[Math.max(0, Math.min(63, shade))];
          rgb[i * 3] = c.r;
          rgb[i * 3 + 1] = c.g;
          rgb[i * 3 + 2] = c.b;
        }
        position.needsUpdate = true;
        color.needsUpdate = true;
      };
    });
  }, []);

  return (
    <div
      ref={host}
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
    />
  );
}
