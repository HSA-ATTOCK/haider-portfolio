"use client";

import { useEffect, useRef } from "react";
import type { Color } from "three";
import { glowPoints, mountStage, neon } from "./stage";

type Spot = [number, number, number];

/** Random points packed near the surface of a brain shape. */
function brainPoints(count: number): Spot[] {
  const random = () => Math.random() * 2 - 1;
  const points: Spot[] = [];
  while (points.length < count) {
    const [x, y, z] = [random(), random(), random()];
    const l = Math.hypot(x, y, z);
    if (l > 1 || l < 0.2) continue;
    const folds = 1 + 0.07 * Math.sin(y * 13 + z * 7) + 0.05 * Math.sin(z * 17 - x * 9);
    const r = (Math.pow(l, 0.35) / l) * folds;
    let py = y * r * 0.82;
    if (py < -0.35) py = -0.35 + (py + 0.35) * 0.35; // flatter underneath
    points.push([(Math.abs(x) * r * 0.72 + 0.06) * Math.sign(x), py, z * r * 1.15]);
  }
  for (let i = 0; i < count / 10; i++) {
    const k = Math.random();
    points.push([random() * 0.11, -0.4 - k * 0.75, -0.45 - k * 0.25 + random() * 0.1]);
  }
  return points;
}

/** A brain of points. Signals spread through it; `signal` changes send a wave. */
export default function ThinkingNetwork({ signal }: { signal: string }) {
  const host = useRef<HTMLDivElement>(null);
  const waves = useRef(0);
  const shown = useRef(signal);

  useEffect(() => {
    if (shown.current === signal) return;
    shown.current = signal;
    waves.current = 6;
  }, [signal]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let touched = false;
    const onMove = () => {
      touched = true;
    };
    el.addEventListener("pointermove", onMove);

    const unmount = mountStage(el, ({ THREE, scene, camera, pointer, small }) => {
      camera.fov = 50;
      camera.updateProjectionMatrix();
      const spots = brainPoints(small ? 420 : 620);
      const n = spots.length;
      const near: number[][] = spots.map(() => []);
      const links: [number, number][] = [];
      spots.forEach((a, i) => {
        spots
          .map((b, j) => ({ j, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }))
          .sort((p, q) => p.d - q.d)
          .slice(1, 5)
          .forEach(({ j, d }) => {
            if (d > 0.42 || near[i].includes(j)) return;
            near[i].push(j);
            near[j].push(i);
            links.push([i, j]);
          });
      });

      const base: Color[] = spots.map((p) =>
        neon(THREE, Math.max(0, Math.min(1, (p[2] + 1.2) / 2.4)))
      );
      const position = new THREE.Float32BufferAttribute(spots.flat(), 3);
      const color = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
      const dots = new THREE.BufferGeometry();
      dots.setAttribute("position", position);
      dots.setAttribute("color", color);
      const lines = new THREE.BufferGeometry();
      lines.setAttribute("position", position);
      lines.setAttribute("color", color);
      lines.setIndex(links.flat());

      const group = new THREE.Group();
      group.add(
        glowPoints(THREE, dots, 0.085),
        new THREE.LineSegments(
          lines,
          new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      );
      scene.add(group);

      const heat = new Float32Array(n);
      type Pulse = { at: number; delay: number; strength: number };
      let pulses: Pulse[] = [];
      let idle = 0;
      let cooldown = 0;
      const rgb = color.array as Float32Array;
      const v = new THREE.Vector3();
      const anywhere = () => Math.floor(Math.random() * n);
      const fire = (at: number) => pulses.push({ at, delay: 0, strength: 10 });

      return (t, dt) => {
        idle -= dt;
        cooldown -= dt;
        if (idle < 0) {
          idle = 0.8;
          fire(anywhere());
        }
        while (waves.current > 0) {
          waves.current -= 1;
          fire(anywhere());
        }
        if (touched && cooldown < 0) {
          touched = false;
          cooldown = 0.13;
          let best = 0;
          let bestDistance = Infinity;
          spots.forEach((p, i) => {
            v.set(...p).applyMatrix4(group.matrixWorld).project(camera);
            const d = Math.hypot(v.x - pointer.x, v.y + pointer.y) + v.z * 0.2;
            if (d < bestDistance) {
              bestDistance = d;
              best = i;
            }
          });
          fire(best);
        }

        const next: Pulse[] = [];
        for (const pulse of pulses) {
          pulse.delay -= dt;
          if (pulse.delay > 0) {
            next.push(pulse);
          } else if (heat[pulse.at] < 0.3) {
            heat[pulse.at] = pulse.strength / 8;
            if (pulse.strength <= 1) continue;
            near[pulse.at].forEach((at) => {
              if (heat[at] > 0.25 || Math.random() > 0.62) return;
              next.push({
                at,
                delay: 0.05 + Math.random() * 0.09,
                strength: pulse.strength - 1,
              });
            });
          }
        }
        pulses = next.slice(0, 900);

        const cool = Math.exp(-dt * 2.3);
        for (let i = 0; i < n; i++) {
          heat[i] *= cool;
          const k = 0.3 + heat[i] * 1.5;
          const white = heat[i] * 0.35;
          rgb[i * 3] = base[i].r * k + white;
          rgb[i * 3 + 1] = base[i].g * k + white;
          rgb[i * 3 + 2] = base[i].b * k + white;
        }
        color.needsUpdate = true;

        group.rotation.y = 0.7 + t * 0.28 + Math.max(-1, Math.min(1, pointer.x)) * 0.5;
        group.rotation.x = 0.12 + Math.max(-1, Math.min(1, pointer.y)) * 0.3;
        group.position.y = 0.12;
        camera.position.z = Math.max(3.3, 3.2 / camera.aspect);
      };
    });

    return () => {
      el.removeEventListener("pointermove", onMove);
      unmount();
    };
  }, []);

  return <div ref={host} aria-hidden className="relative h-[300px] w-full sm:h-[460px]" />;
}
