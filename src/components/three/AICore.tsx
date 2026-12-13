"use client";

import { useEffect, useRef } from "react";
import { glowPoints, mountStage, neon, spherePoint } from "./stage";
import { themeColor } from "../theme";

/** Hero background: a breathing neural sphere that turns toward the mouse. */
export default function AICore() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let pulse = 9; // seconds since the last click pulse
    const section = el.parentElement;
    const onClick = () => {
      pulse = 0;
    };
    section?.addEventListener("click", onClick);

    const unmount = mountStage(el, ({ THREE, scene, camera, pointer, small }) => {
      const n = small ? 380 : 620;
      const reach = small ? 0.215 : 0.17;
      const points = Array.from({ length: n }, (_, i) => spherePoint(i, n));
      const colors: number[] = [];
      points.forEach((p) => {
        const c = neon(THREE, Math.min(1, Math.max(0, (p[0] + p[1] + 1.5) / 3)));
        colors.push(c.r, c.g, c.b);
      });

      const links: number[] = [];
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = points[i];
          const b = points[j];
          if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < reach) {
            links.push(i, j);
          }
        }
      }

      // Dots and lines share one set of vertices, so each frame updates once.
      const position = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
      const color = new THREE.BufferAttribute(new Float32Array(colors), 3);
      const dots = new THREE.BufferGeometry();
      dots.setAttribute("position", position);
      dots.setAttribute("color", color);
      const lines = new THREE.BufferGeometry();
      lines.setAttribute("position", position);
      lines.setAttribute("color", color);
      lines.setIndex(links);

      const group = new THREE.Group();
      const cloud = glowPoints(THREE, dots, 0.08);
      const web = new THREE.LineSegments(
        lines,
        new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.32,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      cloud.frustumCulled = false;
      web.frustumCulled = false;
      group.add(cloud, web);

      const rings = [1.45, 1.7].map((r, i) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.005, 6, 160),
          new THREE.MeshBasicMaterial({
            color: themeColor(i ? "magenta" : "cyan"),
            transparent: true,
            opacity: 0.7,
          })
        );
        ring.rotation.x = 1.2 + i * 0.5;
        group.add(ring);
        return ring;
      });

      scene.add(group);
      camera.position.z = 4;
      const xyz = position.array as Float32Array;

      return (t, dt) => {
        pulse += dt;
        const wide = window.innerWidth >= 1024;
        const halfWidth = Math.tan(Math.PI / 6) * 4 * camera.aspect;
        group.position.set(wide ? halfWidth * 0.46 : 0, wide ? 0.1 : 0.85, 0);
        group.scale.setScalar(wide ? Math.min(1.3, halfWidth * 0.34) : Math.min(1, halfWidth / 1.75));

        for (let i = 0; i < n; i++) {
          const p = points[i];
          const wave = 1 - p[1] - pulse * 1.8;
          const r =
            1 +
            0.07 * Math.sin(p[0] * 4 + t * 1.3) +
            0.06 * Math.sin(p[1] * 5 - t) +
            0.4 * Math.exp(-(wave * wave) * 14);
          xyz[i * 3] = p[0] * r;
          xyz[i * 3 + 1] = p[1] * r;
          xyz[i * 3 + 2] = p[2] * r;
        }
        position.needsUpdate = true;

        group.rotation.y += (t * 0.18 + pointer.x * 0.9 - group.rotation.y) * 0.06;
        group.rotation.x += (pointer.y * 0.5 - group.rotation.x) * 0.06;
        rings[0].rotation.z = t * 0.4;
        rings[1].rotation.y = t * 0.3;
      };
    });

    return () => {
      section?.removeEventListener("click", onClick);
      unmount();
    };
  }, []);

  return (
    <div ref={host} aria-hidden className="pointer-events-none absolute inset-0" />
  );
}
