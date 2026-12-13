"use client";

import { useEffect, useRef, useState } from "react";
import type { CubicBezierCurve3, Group, MeshBasicMaterial, Sprite } from "three";
import {
  leads,
  links,
  nodes,
  type LeadType,
  type NodeId,
  type WorkflowNode,
} from "../automation";
import { themeColor, type Tone } from "../theme";
import { mountStage } from "./stage";

export type Run = { id: number; type: LeadType };

type Props = {
  /** The newest run; a new id sends another lead through the workflow. */
  run: Run;
  onStep: (runId: number, step: number) => void;
};

const entries = Object.entries(nodes) as [NodeId, WorkflowNode][];
const TRAVEL = 0.85; // seconds along one link
const WORK = 0.5; // seconds spent at each node

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** 3D workflow: each lead travels its own path and lights up the nodes it uses. */
export default function PipelineScene({ run, onStep }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const icons = useRef<HTMLDivElement>(null);
  const queue = useRef<Run[]>([]);
  /** The newest run until it finishes. */
  const latest = useRef<Run | null>(null);
  const report = useRef(onStep);
  // Phones get the flow running top to bottom so the labels stay readable.
  const [vertical, setVertical] = useState<boolean | null>(null);

  useEffect(() => {
    report.current = onStep;
  }, [onStep]);

  useEffect(() => {
    if (run.id > 0) {
      queue.current.push(run);
      latest.current = run;
    }
  }, [run]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setVertical(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el || vertical === null) return;
    const font = getComputedStyle(el).fontFamily;

    return mountStage(el, ({ THREE, scene, camera, pointer }) => {
      camera.fov = vertical ? 40 : 50;
      camera.updateProjectionMatrix();
      const grid = new THREE.GridHelper(60, 60, "#1c3a55", "#101c30");
      grid.position.y = -0.6;
      scene.add(grid);
      scene.fog = new THREE.Fog(themeColor("void"), vertical ? 40 : 18, vertical ? 70 : 44);

      const place = ([along, side]: [number, number], y = 0) =>
        vertical
          ? new THREE.Vector3(-side * 0.92, y, along)
          : new THREE.Vector3(along, y, side);

      const mute = (tone: Tone) =>
        new THREE.Color(themeColor(tone)).lerp(new THREE.Color(themeColor("void")), 0.6);

      const texture = (canvas: HTMLCanvasElement) => {
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 4;
        return map;
      };

      const makeLabel = (text: string) => {
        const c = document.createElement("canvas");
        c.width = 512;
        c.height = 80;
        const g = c.getContext("2d")!;
        g.font = `700 46px ${font}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineWidth = 10;
        g.lineJoin = "round";
        g.strokeStyle = themeColor("void");
        g.strokeText(text, 256, 40);
        g.fillStyle = "#f2f6ff";
        g.fillText(text, 256, 40);
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: texture(c),
            transparent: true,
            depthTest: false,
            fog: false,
          })
        );
        const width = vertical ? 3.7 : 4;
        sprite.scale.set(width, (width * 80) / 512, 1);
        sprite.renderOrder = 2;
        return sprite;
      };

      const blocks = {} as Record<
        NodeId,
        { group: Group; glow: MeshBasicMaterial; lift: number; phase: number }
      >;
      entries.forEach(([id, node], i) => {
        const size = node.big ? 1.75 : 1.3;
        const height = node.big ? 0.9 : 0.6;
        const group = new THREE.Group();
        group.position.copy(place(node.at));
        const box = new THREE.BoxGeometry(size, height, size);
        group.add(
          new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: "#111a30" })),
          new THREE.LineSegments(
            new THREE.EdgesGeometry(box),
            new THREE.LineBasicMaterial({ color: themeColor(node.tone) })
          )
        );

        const plate = new THREE.PlaneGeometry(size * 0.8, size * 0.8);
        const glow = new THREE.MeshBasicMaterial({
          color: themeColor(node.tone),
          transparent: true,
          opacity: 0.2,
        });
        const top = new THREE.Mesh(plate, glow);
        top.rotation.x = -Math.PI / 2;
        top.position.y = height / 2 + 0.01;
        group.add(top);

        // The icon is drawn from the same SVG the rest of the site uses.
        const svg = icons.current?.children[i];
        if (svg) {
          const image = new Image();
          image.onload = () => {
            const c = document.createElement("canvas");
            c.width = c.height = 128;
            c.getContext("2d")!.drawImage(image, 24, 24, 80, 80);
            const face = new THREE.Mesh(
              plate,
              new THREE.MeshBasicMaterial({ map: texture(c), transparent: true })
            );
            face.rotation.x = -Math.PI / 2;
            face.position.y = height / 2 + 0.03;
            group.add(face);
          };
          image.src = `data:image/svg+xml;utf8,${encodeURIComponent(
            new XMLSerializer().serializeToString(svg)
          )}`;
        }

        const label = makeLabel(node.label);
        if (vertical) label.position.set(0, 0.5, size / 2 + 0.42);
        else label.position.y = height / 2 + 1.2;
        group.add(label);
        scene.add(group);
        blocks[id] = { group, glow, lift: 0, phase: i };
      });

      const curves = new Map<string, CubicBezierCurve3>();
      links.forEach(([from, to]) => {
        const a = nodes[from].at;
        const b = nodes[to].at;
        const back = b[0] < a[0];
        const sideways = a[0] === b[0];
        const mid = (a[0] + b[0]) / 2;
        // Forward links bend smoothly; the retry loop swings out to the side.
        const curve = back
          ? new THREE.CubicBezierCurve3(
              place(a, 0.05),
              place([a[0], a[1] + 2.1], 0.05),
              place([b[0], b[1] + 2.1], 0.05),
              place(b, 0.05)
            )
          : new THREE.CubicBezierCurve3(
              place(a, 0.05),
              place(sideways ? a : [mid, a[1]], 0.05),
              place(sideways ? b : [mid, b[1]], 0.05),
              place(b, 0.05)
            );
        curves.set(`${from}>${to}`, curve);
        scene.add(
          new THREE.Mesh(
            new THREE.TubeGeometry(curve, 40, 0.032, 5),
            new THREE.MeshBasicMaterial({ color: mute(back ? "magenta" : "cyan") })
          )
        );
      });

      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d")!;
      const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.25, "#ffffffcc");
      gradient.addColorStop(1, "#ffffff00");
      g.fillStyle = gradient;
      g.fillRect(0, 0, 64, 64);
      const dot = new THREE.CanvasTexture(c);
      const WHITE = new THREE.Color("#ffffff");

      const makeDot = (tone: Tone, size: number) => {
        const color = new THREE.Color(themeColor(tone)).lerp(WHITE, 0.3);
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: dot,
            color,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthTest: false,
            fog: false,
          })
        );
        sprite.scale.setScalar(size);
        sprite.renderOrder = 3;
        scene.add(sprite);
        return sprite;
      };

      type Trip = { run: Run; sprites: Sprite[]; step: number; clock: number };
      type Lookup = { sprite: Sprite; to: NodeId; clock: number };
      const trips: Trip[] = [];
      // The scene can be rebuilt halfway (new colours, freed memory): start over.
      if (latest.current) queue.current = [latest.current];
      const lookups: Lookup[] = [];
      const drop = (sprite: Sprite) => {
        scene.remove(sprite);
        sprite.material.dispose();
      };

      const arrive = (trip: Trip) => {
        const { node } = leads[trip.run.type].steps[trip.step];
        blocks[node].lift = 1;
        report.current(trip.run.id, trip.step);
        if (node === "ai") {
          // The AI step asks two other systems before it decides.
          (["knowledge", "company"] as const).forEach((to) =>
            lookups.push({ sprite: makeDot("violet", 0.6), to, clock: 0 })
          );
        }
      };

      return (t, dt) => {
        queue.current.forEach((next) => {
          const trip: Trip = {
            run: next,
            sprites: [0.95, 0.7, 0.5, 0.35].map((s) => makeDot(leads[next.type].tone, s)),
            step: 0,
            clock: 0,
          };
          trips.push(trip);
          arrive(trip);
        });
        queue.current = [];

        for (let i = trips.length - 1; i >= 0; i--) {
          const trip = trips[i];
          const { steps } = leads[trip.run.type];
          const here = steps[trip.step].node;
          const next = steps[trip.step + 1]?.node;
          const work = here === "ai" ? TRAVEL * 2 : WORK;
          trip.clock += dt;

          if (!next) {
            if (trip.clock > work) {
              if (latest.current === trip.run) latest.current = null;
              trip.sprites.forEach(drop);
              trips.splice(i, 1);
            }
            continue;
          }
          const curve = curves.get(`${here}>${next}`)!;
          const moving = trip.clock - work;
          trip.sprites.forEach((sprite, k) => {
            const u = Math.max(0, Math.min(1, (moving - k * 0.05) / TRAVEL));
            curve.getPoint(u * u * (3 - 2 * u), sprite.position);
            sprite.position.y = 0.55;
          });
          if (moving > TRAVEL) {
            trip.step += 1;
            trip.clock = 0;
            arrive(trip);
          }
        }

        for (let i = lookups.length - 1; i >= 0; i--) {
          const l = lookups[i];
          const before = l.clock;
          l.clock += dt;
          const u = l.clock / (TRAVEL * 0.95);
          if (before / (TRAVEL * 0.95) < 1 && u >= 1) blocks[l.to].lift = 1;
          if (u >= 2) {
            drop(l.sprite);
            lookups.splice(i, 1);
            continue;
          }
          curves.get(`ai>${l.to}`)!.getPoint(u < 1 ? u : 2 - u, l.sprite.position);
          l.sprite.position.y = 0.55;
        }

        entries.forEach(([id]) => {
          const b = blocks[id];
          b.lift *= Math.exp(-dt * 2.6);
          b.group.position.y = b.lift * 0.45 + Math.sin(t * 1.2 + b.phase) * 0.04;
          b.glow.opacity = 0.18 + b.lift * 0.8;
        });

        const px = clamp(pointer.x);
        if (vertical) {
          // Fit both the width and the length of the flow.
          const high = Math.max(35, 13.5 / camera.aspect);
          camera.position.set(px * 1.2, high, high * 0.22);
          camera.lookAt(0, 0, 0.5);
        } else {
          const distance = Math.max(14.5, 35 / camera.aspect);
          camera.position.set(px * 2.5, distance * 0.72, distance * 0.72);
          camera.lookAt(0, 0, 0.4);
        }
      };
    });
  }, [vertical]);

  return (
    <>
      <div ref={host} aria-hidden className="absolute inset-0 font-body" />
      <div ref={icons} aria-hidden className="hidden">
        {entries.map(([id, { icon: Icon }]) => (
          <Icon key={id} size={80} color="#ffffff" strokeWidth={2} />
        ))}
      </div>
    </>
  );
}
