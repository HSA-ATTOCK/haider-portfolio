"use client";

import { useEffect, useRef } from "react";
import { themeColor } from "../theme";
import { glowPoints, mountStage, neon, prefersReducedMotion } from "./stage";

const FLIGHT = 2.7; // seconds
const TRAIL = 260;

type Props = {
  /** The form the paper plane takes off from. */
  from: HTMLElement | null;
  onDone: () => void;
};

/** A sent message folds into a paper plane, loops once and flies away. */
export default function MessageLaunch({ from, onDone }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      done.current();
      return;
    }
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      done.current();
    };
    // Whatever happens to the animation, the confirmation still appears.
    const safety = setTimeout(finish, 6000);
    let time = 0;

    const unmount = mountStage(
      el,
      ({ THREE, scene, camera }) => {
        camera.fov = 50;
        camera.position.z = 6;
        camera.updateProjectionMatrix();

        const nose = [0, 0, -1.3];
        const left = [-0.9, 0.12, 0.8];
        const right = [0.9, 0.12, 0.8];
        const foldL = [-0.12, 0.06, 0.8];
        const foldR = [0.12, 0.06, 0.8];
        const keel = [0, -0.36, 0.8];
        const faces = [
          [nose, left, foldL],
          [nose, foldR, right],
          [nose, foldL, keel],
          [nose, keel, foldR],
        ];
        const tones = [
          "#ffffff",
          themeColor("cyan"),
          themeColor("violet"),
          themeColor("magenta"),
        ];
        const colors = tones.flatMap((tone) => {
          const c = new THREE.Color(tone).lerp(new THREE.Color("#ffffff"), 0.15);
          return [1, 1, 1, c.r, c.g, c.b, c.r, c.g, c.b];
        });
        const paper = new THREE.BufferGeometry();
        paper.setAttribute("position", new THREE.Float32BufferAttribute(faces.flat(2), 3));
        paper.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
        const plane = new THREE.Mesh(
          paper,
          new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
        );
        plane.visible = false;
        scene.add(plane);

        const position = new THREE.BufferAttribute(new Float32Array(TRAIL * 3).fill(99), 3);
        const color = new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3);
        for (let i = 0; i < TRAIL; i++) {
          const c = neon(THREE, Math.random());
          color.setXYZ(i, c.r, c.g, c.b);
        }
        const dust = new THREE.BufferGeometry();
        dust.setAttribute("position", position);
        dust.setAttribute("color", color);
        const trail = glowPoints(THREE, dust, 0.13);
        trail.frustumCulled = false;
        scene.add(trail);
        const life = new Float32Array(TRAIL);
        let slot = 0;

        // Start in the middle of the form, wherever the layout has put it. The
        // layer covers the screen, so the plane keeps its size on tall pages.
        const r = el.getBoundingClientRect();
        const f = (from ?? el).getBoundingClientRect();
        const unit = (2 * 6 * Math.tan((25 * Math.PI) / 180)) / r.height;
        const start = new THREE.Vector3(
          (f.left + f.width / 2 - r.left - r.width / 2) * unit,
          -(f.top + f.height / 2 - r.top - r.height / 2) * unit,
          0
        );
        // Narrow screens need a narrower loop.
        const wide = Math.min(1, camera.aspect);
        const path = new THREE.CatmullRomCurve3(
          [
            [0, 0, 0],
            [0.4, 0.1, 0.6],
            [1.1, 0.9, 0.2],
            [0.5, 1.7, -1.5],
            [-1.5, 1.1, -1],
            [-1.6, -0.5, 1],
            [0.1, -0.7, 0.6],
            [1.4, 0.7, -7],
            [4, 5.5, -26],
          ].map(([x, y, z]) => new THREE.Vector3(x * wide, y, z).add(start))
        );
        const look = new THREE.Vector3();
        const near = () => (Math.random() - 0.5) * 0.12;

        return (_, dt) => {
          time += dt;
          const flown = Math.max(0, time - 0.55) / FLIGHT;
          plane.visible = time > 0.35 && flown < 1;
          for (let i = 0; i < TRAIL; i++) {
            life[i] -= dt;
            if (life[i] < 0) position.setX(i, 99);
          }
          if (plane.visible) {
            const at = Math.min(0.999, flown * flown * (1.6 - 0.6 * flown));
            path.getPoint(at, plane.position);
            const ahead = path.getTangent(at);
            plane.up.set(-ahead.x * 0.5, 1, 0);
            plane.lookAt(look.copy(plane.position).add(ahead));
            plane.rotateY(Math.PI); // the nose points along -z
            plane.scale.setScalar(Math.min(1, (time - 0.35) * 4) * 0.7 * (0.5 + wide / 2));
            for (let j = 0; flown > 0 && j < 3; j++) {
              const i = slot++ % TRAIL;
              position.setXYZ(
                i,
                plane.position.x + near(),
                plane.position.y + near(),
                plane.position.z
              );
              life[i] = 0.8 + Math.random() * 0.5;
            }
          }
          position.needsUpdate = true;
          if (flown >= 1) finish();
        };
      },
      { onFail: finish }
    );
    return () => {
      clearTimeout(safety);
      unmount();
    };
  }, [from]);

  return (
    <div ref={host} aria-hidden className="pointer-events-none fixed inset-0 z-[80]" />
  );
}
