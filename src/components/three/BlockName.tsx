"use client";

import { useEffect, useRef } from "react";
import { mountStage, neon } from "./stage";

const COLS = 132;
const ROWS = 24;
const SPRING = 42;
const DRAG = 5;

/** The name in 3D blocks. They rise toward the mouse; a click blasts them. */
export default function BlockName({ name }: { name: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let hover = false;
    let blast = false;
    const onMove = (e: PointerEvent) => {
      hover = e.pointerType === "mouse";
    };
    const onLeave = () => {
      hover = false;
    };
    const onClick = () => {
      blast = true;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("click", onClick);
    const font = getComputedStyle(el).fontFamily;

    const unmount = mountStage(el, ({ THREE, scene, camera, pointer }) => {
      camera.fov = 50;
      camera.updateProjectionMatrix();
      const canvas = document.createElement("canvas");
      canvas.width = COLS;
      canvas.height = ROWS;
      const g = canvas.getContext("2d", { willReadFrequently: true })!;
      g.font = `700 25px ${font}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(name, COLS / 2, ROWS / 2 + 1);
      const { data } = g.getImageData(0, 0, COLS, ROWS);
      const blocks: { x: number; y: number; p: number[]; v: number[] }[] = [];
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (data[(y * COLS + x) * 4 + 3] < 125) continue;
          blocks.push({ x: x - COLS / 2, y: ROWS / 2 - y, p: [0, 0, 0], v: [0, 0, 0] });
        }
      }

      const mesh = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.9, 0.9, 3.2),
        new THREE.MeshStandardMaterial({ metalness: 0.3, roughness: 0.4 }),
        blocks.length
      );
      mesh.frustumCulled = false;
      blocks.forEach((b, i) => mesh.setColorAt(i, neon(THREE, (b.x + 58) / 116)));
      const lamp = new THREE.PointLight("#ffffff", 3.2, 0, 0);
      const sun = new THREE.DirectionalLight("#ffffff", 2.4);
      sun.position.set(-0.5, 1, 1);
      scene.add(mesh, new THREE.AmbientLight("#a9b8ff", 1.6), lamp, sun);

      const dummy = new THREE.Object3D();
      const v = new THREE.Vector3();
      let turn = 0;

      return (t, dt) => {
        camera.position.set(0, 0, Math.max(44, 172 / camera.aspect));
        camera.updateMatrixWorld();
        // With nobody here, a slow wave runs along the name.
        let mx = Math.sin(t * 0.8) * 62;
        let my = Math.sin(t * 1.7) * 4;
        if (hover || blast) {
          v.set(pointer.x, -pointer.y, 0.5).unproject(camera).sub(camera.position);
          v.multiplyScalar(-camera.position.z / v.z).add(camera.position);
          mx = v.x;
          my = v.y;
        }
        lamp.position.set(mx, my + 6, 26);
        turn += ((hover ? pointer.x * 0.22 : Math.sin(t * 0.4) * 0.18) - turn) * 0.05;
        mesh.rotation.set(-0.14, turn, 0);

        blocks.forEach((b, i) => {
          const dx = b.x - mx;
          const dy = b.y - my;
          if (blast) {
            const r = Math.hypot(dx, dy) + 3;
            const force = 190 / r;
            b.v[0] += (dx / r) * force * (1 + Math.random());
            b.v[1] += (dy / r) * force * (1 + Math.random()) + Math.random() * 20;
            b.v[2] += force * (1 + Math.random() * 2);
          }
          const rise = Math.exp(-(dx * dx + dy * dy) / 70) * 11;
          for (let k = 0; k < 3; k++) {
            const goal = k === 2 ? rise : 0;
            b.v[k] += ((goal - b.p[k]) * SPRING - b.v[k] * DRAG) * dt;
            b.p[k] += b.v[k] * dt;
          }
          dummy.position.set(b.x + b.p[0], b.y + b.p[1], b.p[2]);
          dummy.rotation.set(b.p[1] * 0.12, b.p[0] * 0.12, 0);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        });
        blast = false;
        mesh.instanceMatrix.needsUpdate = true;
      };
    });

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("click", onClick);
      unmount();
    };
  }, [name]);

  return (
    <div
      ref={host}
      aria-hidden
      className="relative h-[200px] w-full cursor-pointer font-display sm:h-[420px]"
    />
  );
}
