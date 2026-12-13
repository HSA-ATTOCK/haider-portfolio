"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { introOpened } from "../introSignal";
import { mountStage, prefersReducedMotion, themeUniforms } from "./stage";

const BUILD_SECONDS = 2.6;
const BURST_SECONDS = 2.2;
const LENS = 95; // radius around the mouse where sparks lift off the photo, px

const vertexShader = `
attribute vec3 color, seed;
uniform float time, build, burst, size, lens;
uniform vec2 screen, origin, photo, mouse;
uniform vec3 cyan, magenta;
varying vec4 vColor;

void main() {
  vec2 home = origin + position.xy * photo;

  // Fly in from everywhere, the left side of the photo first
  float k = clamp(build * 1.7 - (seed.x * .4 + position.x * .3), 0., 1.);
  k = 1. - pow(1. - k, 3.);
  vec2 away = screen * (seed.xy * 1.3 - .15) + 30. * vec2(sin(time + seed.z * 6.), cos(time + seed.x * 6.));
  vec2 p = mix(away, home, k);

  // Burst outward and return
  vec2 out_ = normalize(position.xy - vec2(.5, .45) + (seed.xy - .5) * .6 + .0001);
  p += out_ * burst * photo.y * (.12 + seed.z * .75);

  // Pushed aside by the mouse
  vec2 d = p - mouse;
  float near = exp(-dot(d, d) / (lens * lens * .22)) * step(1., lens);
  p += normalize(d + .0001) * near * lens * (.25 + seed.y * .35);

  float loose = max(1. - k, max(burst, near));
  vec3 spark = mix(cyan, magenta, seed.x);
  float depth = 1. + (seed.z - .3) * 1.6 * max(1. - k, burst);

  // Dots cover the whole photo while it forms; later a few lift off at the mouse
  float here = max(1. - smoothstep(.999, 1., build), step(.001, burst));
  float reach = step(1., lens) * (1. - smoothstep(lens * .5, lens, distance(home, mouse))) * smoothstep(.1, .6, near) * step(.55, seed.z);
  float fade = 1. - smoothstep(.72, 1., position.y) * k;
  vColor = vec4(mix(color, spark, loose * .75), max(here, reach) * fade * mix(.75, 1., k));

  gl_Position = vec4(p / screen * 2. - 1., 0., 1.);
  gl_Position.y *= -1.;
  gl_PointSize = size * depth * mix(1.45, 1.1, loose);
}`;

const fragmentShader = `
varying vec4 vColor;
void main() {
  vec2 q = gl_PointCoord - .5;
  if (vColor.a < .01 || dot(q, q) > .25) discard;
  gl_FragColor = vColor;
}`;

const FADE = "linear-gradient(to bottom, #000 72%, transparent 100%)";

/**
 * The hero photo builds itself from dots, then blends into the real photo at
 * full quality. Sparks lift off near the mouse; a click bursts it for a moment.
 */
export default function ParticlePortrait() {
  const frame = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = host.current;
    const box = frame.current;
    const img = photo.current;
    if (!el || !box || !img || prefersReducedMotion()) return;

    let opened = false;
    let failed = false;
    let drawing = false;
    let cancelled = false;
    let build = 0;
    let burst = BURST_SECONDS;
    const showPhoto = () => {
      failed = true;
      img.style.opacity = "1";
    };
    img.style.opacity = "0";

    // The dots fly in from the whole section, not only from the photo's box.
    const section = el.closest("section") ?? box;
    const cover = () => {
      const outer = section.getBoundingClientRect();
      const inner = box.getBoundingClientRect();
      el.style.left = `${outer.left - inner.left}px`;
      el.style.top = `${outer.top - inner.top}px`;
      el.style.width = `${outer.width}px`;
      el.style.height = `${outer.height}px`;
    };
    cover();
    const resizeObserver = new ResizeObserver(cover);
    resizeObserver.observe(section);

    let safety: ReturnType<typeof setTimeout>;
    introOpened.then(() => {
      opened = true;
      // Never leave visitors without the photo if 3D is slow to arrive.
      safety = setTimeout(() => !drawing && showPhoto(), 3000);
    });

    const onClick = () => {
      if (build >= 1 && burst >= BURST_SECONDS) burst = 0;
    };
    box.addEventListener("click", onClick);

    // Mouse position in the photo, and how recently it moved
    const mouse = { x: 0, y: 0, inside: false, at: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = box.getBoundingClientRect();
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.inside =
        e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
      mouse.at = performance.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let unmount = () => {};
    const ready = img.complete && img.naturalWidth ? Promise.resolve() : img.decode();
    ready
      .then(() => {
        if (cancelled) return;
        unmount = mountStage(
          el,
          ({ THREE, scene, small }) => {
            const cols = small ? 130 : 200;
            const ratio = img.naturalHeight / img.naturalWidth;
            const rows = Math.round(cols * ratio);
            const canvas = document.createElement("canvas");
            canvas.width = cols;
            canvas.height = rows;
            const g = canvas.getContext("2d")!;
            g.imageSmoothingQuality = "high";
            g.drawImage(img, 0, 0, cols, rows);
            const { data } = g.getImageData(0, 0, cols, rows);

            const position: number[] = [];
            const color: number[] = [];
            const seed: number[] = [];
            for (let y = 0; y < rows; y++) {
              for (let x = 0; x < cols; x++) {
                const i = (y * cols + x) * 4;
                if (data[i + 3] < 110) continue;
                position.push((x + 0.5) / cols, (y + 0.5) / rows, 0);
                color.push(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255);
                seed.push(Math.random(), Math.random(), Math.random());
              }
            }
            const geometry = new THREE.BufferGeometry();
            const attribute = (name: string, values: number[]) =>
              geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 3));
            attribute("position", position);
            attribute("color", color);
            attribute("seed", seed);

            const uniforms = {
              time: { value: 0 },
              build: { value: 0 },
              burst: { value: 0 },
              size: { value: 1 },
              lens: { value: 0 },
              screen: { value: new THREE.Vector2() },
              origin: { value: new THREE.Vector2() },
              photo: { value: new THREE.Vector2() },
              mouse: { value: new THREE.Vector2() },
              ...themeUniforms(THREE),
            };
            const dots = new THREE.Points(
              geometry,
              new THREE.ShaderMaterial({
                uniforms,
                vertexShader,
                fragmentShader,
                transparent: true,
                depthTest: false,
                depthWrite: false,
              })
            );
            dots.frustumCulled = false;
            scene.add(dots);
            const follow = uniforms.mouse.value;

            return (t, dt) => {
              if (failed) {
                dots.visible = false;
                return;
              }
              drawing = true;
              if (opened) build = Math.min(1, build + dt / BUILD_SECONDS);
              burst = Math.min(BURST_SECONDS, burst + dt);
              const bursting = burst < BURST_SECONDS;

              // The photo sits at the bottom centre of its box (object-contain).
              const stage = el.getBoundingClientRect();
              const r = box.getBoundingClientRect();
              const height = Math.min(r.height, r.width * ratio);
              const width = height / ratio;
              const left = r.left + (r.width - width) / 2;
              const top = r.bottom - height;
              uniforms.screen.value.set(stage.width, stage.height);
              uniforms.origin.value.set(left - stage.left, top - stage.top);
              uniforms.photo.value.set(width, height);

              const active =
                build === 1 && mouse.inside && performance.now() - mouse.at < 900;
              const lens = uniforms.lens.value;
              const next = lens + ((active ? LENS : 0) - lens) * (active ? 0.12 : 0.07);
              uniforms.lens.value = next < 1.5 && !active ? 0 : next;
              const mx = mouse.x - stage.left;
              const my = mouse.y - stage.top;
              if (lens < 2) follow.set(mx, my);
              else follow.set(follow.x + (mx - follow.x) * 0.25, follow.y + (my - follow.y) * 0.25);

              const buffer = el.querySelector("canvas");
              const scale = buffer ? buffer.width / stage.width : 1;
              uniforms.size.value = (width / cols) * scale;
              uniforms.time.value = t;
              uniforms.build.value = build;
              uniforms.burst.value = bursting
                ? Math.sin(Math.PI * Math.pow(burst / BURST_SECONDS, 0.6))
                : 0;
              dots.visible = build < 1 || bursting || uniforms.lens.value > 0;

              // Blend the real photo in as the last dots settle.
              const settle = (from: number, v: number) =>
                Math.max(0, Math.min(1, (v - from) / (1 - from)));
              img.style.opacity = String(
                bursting
                  ? Math.max(1 - burst / 0.12, settle(0.86, burst / BURST_SECONDS))
                  : settle(0.82, build)
              );
            };
          },
          { onFail: showPhoto }
        );
      })
      .catch(showPhoto);

    return () => {
      cancelled = true;
      clearTimeout(safety);
      resizeObserver.disconnect();
      box.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onMove);
      unmount();
      img.style.opacity = "1";
    };
  }, []);

  return (
    <div ref={frame} className="relative aspect-[4/5] w-full">
      <Image
        ref={photo}
        src="/profile.png"
        alt="Portrait of Haider Sajjad"
        fill
        priority
        quality={90}
        sizes="(max-width: 1024px) 100vw, 40vw"
        className="object-contain object-bottom"
        style={{ WebkitMaskImage: FADE, maskImage: FADE }}
      />
      <div ref={host} aria-hidden className="pointer-events-none absolute" />
    </div>
  );
}
