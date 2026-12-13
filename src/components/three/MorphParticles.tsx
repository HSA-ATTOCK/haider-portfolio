"use client";

import { useEffect, useRef } from "react";
import { glowPoints, mountStage, neon } from "./stage";

type Point = [number, number, number];

const jitter = (size: number) => (Math.random() - 0.5) * size;

const sphere = (): Point => {
  const z = Math.random() * 2 - 1;
  const a = Math.random() * Math.PI * 2;
  const r = Math.sqrt(1 - z * z);
  return [Math.cos(a) * r * 1.5, z * 1.5, Math.sin(a) * r * 1.5];
};

const helix = (): Point => {
  const pick = Math.random();
  if (pick < 0.3) {
    const h = Math.round((Math.random() * 2 - 1) * 11) / 11;
    const e = Math.random() * 2 - 1;
    return [Math.cos(h * 6) * 0.75 * e, h * 1.7, Math.sin(h * 6) * 0.75 * e];
  }
  const h = Math.random() * 2 - 1;
  const a = h * 6 + (pick < 0.65 ? 0 : Math.PI);
  return [
    Math.cos(a) * 0.75 + jitter(0.09),
    h * 1.7 + jitter(0.09),
    Math.sin(a) * 0.75 + jitter(0.09),
  ];
};

const cube = (): Point => {
  const p = [0, 1, 2].map(() => Math.random() * 2 - 1);
  const i = Math.floor(Math.random() * 3);
  p[i] = Math.sign(p[i]);
  if (Math.random() < 0.6) p[(i + 1) % 3] = Math.sign(p[(i + 1) % 3]);
  return [p[0] * 1.05, p[1] * 1.05, p[2] * 1.05];
};

const knot = (): Point => {
  const a = Math.random() * Math.PI * 2;
  const r = 0.9 + 0.38 * Math.cos(3 * a);
  return [
    Math.cos(2 * a) * r * 1.15 + jitter(0.24),
    Math.sin(2 * a) * r * 1.15 + jitter(0.24),
    0.5 * Math.sin(3 * a) + jitter(0.24),
  ];
};

/** Returns a sampler for points inside the letters of `word`. */
const letters = (word: string, font: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = 300;
  canvas.height = 150;
  const g = canvas.getContext("2d")!;
  g.font = `700 110px ${font}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(word, 150, 78);
  const { data } = g.getImageData(0, 0, 300, 150);
  const inside: [number, number][] = [];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 120) continue;
    const pixel = i >> 2;
    inside.push([((pixel % 300) - 150) / 62, (75 - Math.floor(pixel / 300)) / 62]);
  }
  return (): Point => {
    const p = inside[Math.floor(Math.random() * inside.length)];
    return [p[0], p[1], jitter(0.45)];
  };
};

const SECONDS_PER_SHAPE = 4.2;
// Which shape stands for each service card: AI, automation, web development.
const SERVICE_SHAPES = [1, 5, 3];

/**
 * Thousands of dots that rebuild into new shapes. Cycles by itself (click for
 * the next one); `service` holds the shape of the card being pointed at.
 */
export default function MorphParticles({ service }: { service: number | null }) {
  const host = useRef<HTMLDivElement>(null);
  const wanted = useRef(service);

  useEffect(() => {
    wanted.current = service;
  }, [service]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let skip = false;
    const onClick = () => {
      skip = true;
    };
    el.addEventListener("click", onClick);

    const unmount = mountStage(el, ({ THREE, scene, camera, pointer, small }) => {
      camera.fov = 50;
      camera.position.z = 3.9;
      camera.updateProjectionMatrix();

      const n = small ? 2200 : 3600;
      const font = getComputedStyle(el).fontFamily;
      const build = (sample: () => Point, spins: boolean) => ({
        points: Array.from({ length: n }, sample),
        spins,
      });
      const shapes = [
        build(sphere, true),
        build(letters("AI", font), false),
        build(helix, true),
        build(letters("</>", font), false),
        build(cube, true),
        build(knot, true),
      ];

      const position = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
      const color = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
      const xyz = position.array as Float32Array;
      const rgb = color.array as Float32Array;
      shapes[0].points.forEach((p, i) => xyz.set(p, i * 3));
      const speed = Array.from({ length: n }, () => 0.03 + Math.random() * 0.06);
      const palette = Array.from({ length: 64 }, (_, i) => neon(THREE, i / 63));

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", position);
      geometry.setAttribute("color", color);
      const cloud = glowPoints(THREE, geometry, 0.055);
      cloud.frustumCulled = false;
      scene.add(cloud);

      let index = 0;
      let clock = 0;
      let shown = 0;
      let angle = 0;
      return (t, dt) => {
        clock += t - shown; // stands still with reduced motion
        shown = t;
        if (wanted.current !== null) {
          index = SERVICE_SHAPES[wanted.current];
          clock = 0;
        } else if (skip || clock > SECONDS_PER_SHAPE) {
          index = (index + 1) % shapes.length;
          clock = 0;
        }
        skip = false;

        const { points, spins } = shapes[index];
        for (let i = 0; i < n; i++) {
          const p = points[i];
          for (let k = 0; k < 3; k++) {
            xyz[i * 3 + k] += (p[k] - xyz[i * 3 + k]) * speed[i];
          }
          const shade = ((xyz[i * 3] + xyz[i * 3 + 1] + 2.4) / 4.8) * 63;
          const c = palette[Math.max(0, Math.min(63, Math.floor(shade)))];
          rgb[i * 3] = c.r;
          rgb[i * 3 + 1] = c.g;
          rgb[i * 3 + 2] = c.b;
        }
        position.needsUpdate = true;
        color.needsUpdate = true;

        // Letters turn back to face the visitor so they stay readable.
        const turn = Math.PI * 2;
        if (spins) angle += dt * 0.5;
        else angle += (Math.round(angle / turn) * turn - angle) * 0.06;
        cloud.rotation.y = angle + Math.max(-1, Math.min(1, pointer.x)) * 0.5;
        cloud.rotation.x = Math.max(-1, Math.min(1, pointer.y)) * 0.35;
      };
    });

    return () => {
      el.removeEventListener("click", onClick);
      unmount();
    };
  }, []);

  return (
    <div
      ref={host}
      aria-hidden
      className="relative mx-auto h-[270px] w-full max-w-2xl cursor-pointer font-display sm:h-[320px]"
    />
  );
}
