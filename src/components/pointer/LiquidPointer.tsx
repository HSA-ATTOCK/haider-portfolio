"use client";

import { useEffect, useRef } from "react";
import { THEME_EVENT, themeColor } from "../theme";
import { sense, type Frame, type Target } from "./sense";
import "./pointer.css";

const TAU = Math.PI * 2;
const FREE = 30; // the frame's size while it isn't around anything
const LOOK = 160; // ms between checks for things that move under a still mouse
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * The mouse pointer, as a drop of liquid. Its centre is always exactly where
 * the mouse is. It becomes a line on text and flows around whatever can be
 * pressed. Touch screens, reduced motion and high contrast keep the normal one.
 */
export default function LiquidPointer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(forced-colors: active)").matches) return;

    const root = document.documentElement;
    const mouse = { x: 0, y: 0, shown: false, down: false };
    let target: Target = { mode: "free", line: 24, frame: null };
    // How far each shape has come in, from 0 to 1
    const on = { text: 0, press: 0, big: 0, drag: 0, off: 0, down: 0, shown: 0 };
    const frame: Frame = { x: 0, y: 0, w: FREE, h: FREE, r: FREE / 2 };
    const push: Frame = { x: 0, y: 0, w: 0, h: 0, r: 0 };
    const tail = Array.from({ length: 14 }, () => ({ x: 0, y: 0 }));
    let splash: { x: number; y: number; vx: number; vy: number; r: number; k: number; c: string }[] =
      [];
    const was = { x: 0, y: 0 };
    let speed = 0;
    let angle = 0;
    let line = 24;
    let stale = false;
    let looked = 0;
    let running = 0;
    let last = 0;

    let colors: string[] = [];
    const readColors = () => {
      colors = (["cyan", "violet", "magenta", "void"] as const).map(themeColor);
      wake();
    };

    const dot = (x: number, y: number, r: number) => {
      g.beginPath();
      g.arc(x, y, Math.max(0, r), 0, TAU);
      g.fill();
    };
    /** A light line with a dark edge, so that it shows on any background. */
    const edged = (alpha: number, width: number, path: () => void) => {
      if (alpha < 0.02) return;
      g.globalAlpha = on.shown * alpha;
      g.beginPath();
      path();
      g.lineWidth = width + 3;
      g.strokeStyle = colors[3];
      g.stroke();
      g.lineWidth = width;
      g.strokeStyle = colors[0];
      g.stroke();
      g.globalAlpha = on.shown;
    };
    /** A point on the edge of the frame, with k from 0 to 1 around it. */
    const around = (k: number): [number, number] => {
      const { x, y, w, h } = frame;
      let d = k * 2 * (w + h);
      let px = x;
      let py = y;
      if (d < w) px = x + d;
      else if ((d -= w) < h) [px, py] = [x + w, y + d];
      else if ((d -= h) < w) [px, py] = [x + w - d, y + h];
      else py = y + h - (d - w);
      const r = clamp(frame.r, 0, Math.min(w, h) / 2);
      const cx = clamp(px, x + r, x + w - r);
      const cy = clamp(py, y + r, y + h - r);
      if (cx === px || cy === py) return [px, py];
      const far = Math.hypot(px - cx, py - cy);
      return [cx + ((px - cx) / far) * r, cy + ((py - cy) / far) * r];
    };

    const paint = (t: number) => {
      const { x, y } = mouse;
      const liquid = g.createLinearGradient(x - 14, y - 14, x + 16, y + 16);
      liquid.addColorStop(0, colors[0]);
      liquid.addColorStop(0.5, colors[1]);
      liquid.addColorStop(1, colors[2]);
      g.lineCap = "round";
      g.lineJoin = "round";

      const wrap = Math.max(on.press, on.big);
      if (wrap > 0.02) {
        const mx = frame.x + frame.w / 2;
        const my = frame.y + frame.h / 2;
        g.beginPath();
        for (let i = 0; i < 90; i++) {
          const [px, py] = around(i / 90);
          const far = Math.hypot(px - mx, py - my) || 1;
          const near = Math.max(0, 1 - Math.hypot(px - x, py - y) / 70) * on.press;
          const wave = Math.sin((i / 90) * TAU * 6 + t * 5) * 1.2 + near * 4 - on.down * 4;
          g.lineTo(px + ((px - mx) / far) * wave, py + ((py - my) / far) * wave);
        }
        g.closePath();
        g.globalAlpha = on.shown * wrap * 0.6;
        g.lineWidth = 5.5;
        g.strokeStyle = colors[3];
        g.stroke();
        g.globalAlpha = on.shown * wrap;
        g.lineWidth = 3;
        g.strokeStyle = liquid;
        g.stroke();
      }

      g.globalAlpha = on.shown;
      const size = (10 - on.press * 4 - on.down * 2) * (1 - on.text) * (1 - on.off);
      if (size > 0.3) {
        const stretch = clamp(speed / 70, 0, 0.35);
        for (const edge of [1.8, 0]) {
          g.strokeStyle = g.fillStyle = edge ? colors[3] : liquid;
          for (let i = tail.length - 1; i > 0; i--) {
            g.lineWidth =
              Math.max(0.5, (size * 2 - 2) * (1 - i / tail.length) ** 1.3) + edge * 2;
            g.beginPath();
            g.moveTo(tail[i].x, tail[i].y);
            g.lineTo(tail[i - 1].x, tail[i - 1].y);
            g.stroke();
          }
          g.beginPath();
          g.ellipse(x, y, size * (1 + stretch) + edge, size * (1 - stretch) + edge, angle, 0, TAU);
          g.fill();
        }
        g.fillStyle = "#ffffff";
        dot(x - size * 0.32, y - size * 0.36, size * 0.2);
      }

      const half = (line / 2) * on.text;
      edged(on.text, 2, () => {
        g.moveTo(x, y - half);
        g.lineTo(x, y + half);
      });
      edged(on.drag, 2.5, () => {
        for (const side of [-1, 1]) {
          const ax = x + side * (24 - on.down * 7);
          g.moveTo(ax - side * 5, y - 6);
          g.lineTo(ax + side * 2, y);
          g.lineTo(ax - side * 5, y + 6);
        }
      });
      edged(on.off, 2, () => {
        g.moveTo(x + 11, y);
        g.arc(x, y, 11, 0, TAU);
        g.moveTo(x - 7.5, y - 7.5);
        g.lineTo(x + 7.5, y + 7.5);
      });
    };

    const draw = (now: number) => {
      const dt = clamp((now - last) / 1000, 0.001, 0.04);
      const step = dt * 60;
      last = now;
      const ease = (v: number, to: number, k: number) => v + (to - v) * (1 - (1 - k) ** step);

      if (stale || now - looked > LOOK) {
        // Something being dragged keeps the pointer it was picked up with
        if (!(mouse.down && target.mode === "drag")) target = sense(mouse.x, mouse.y);
        stale = false;
        looked = now;
      }
      for (const mode of ["text", "press", "big", "drag", "off"] as const) {
        on[mode] = ease(on[mode], target.mode === mode ? 1 : 0, 0.26);
      }
      on.down = ease(on.down, mouse.down ? 1 : 0, 0.35);
      on.shown = ease(on.shown, mouse.shown ? 1 : 0, 0.3);
      if (target.mode === "text") line = on.text < 0.1 ? target.line : ease(line, target.line, 0.3);

      const dx = mouse.x - was.x;
      const dy = mouse.y - was.y;
      const v = Math.hypot(dx, dy) / step;
      if (v > 1) angle = Math.atan2(dy, dx);
      speed = ease(speed, v, 0.3);
      was.x = mouse.x;
      was.y = mouse.y;

      const size = target.mode === "big" ? 58 : FREE;
      const to = target.frame?.() ?? {
        x: mouse.x - size / 2,
        y: mouse.y - size / 2,
        w: size,
        h: size,
        r: size / 2,
      };
      for (const key of ["x", "y", "w", "h", "r"] as const) {
        push[key] = (push[key] + (to[key] - frame[key]) * 0.2 * step) * 0.62 ** step;
        frame[key] += push[key] * step;
      }
      tail[0].x = mouse.x;
      tail[0].y = mouse.y;
      for (let i = 1; i < tail.length; i++) {
        tail[i].x = ease(tail[i].x, tail[i - 1].x, 0.58);
        tail[i].y = ease(tail[i].y, tail[i - 1].y, 0.58);
      }

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, w, h);
      if (on.shown > 0.01) paint(now / 1000);

      splash = splash.filter((s) => (s.k += dt * 1.9) < 1);
      g.globalAlpha = 1;
      for (const s of splash) {
        s.vy += 320 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        g.fillStyle = s.c;
        dot(s.x, s.y, s.r * (1 - s.k));
      }

      // Rest once everything has settled. Only the wave around a button goes on.
      const end = tail[tail.length - 1];
      const settled =
        splash.length === 0 &&
        target.mode !== "press" &&
        target.mode !== "big" &&
        Math.max(on.press, on.big, on.down) < 0.01 &&
        Math.abs(on.shown - (mouse.shown ? 1 : 0)) < 0.01 &&
        (target.mode === "free" ? Math.max(on.text, on.drag, on.off) < 0.01 : on[target.mode] > 0.99) &&
        Math.hypot(end.x - mouse.x, end.y - mouse.y) < 0.3;
      running = settled ? 0 : requestAnimationFrame(draw);
    };

    const wake = () => {
      if (running) return;
      last = performance.now() - 16;
      running = requestAnimationFrame(draw);
    };

    // While it rests, look now and then whether something moved under the mouse
    const watch = window.setInterval(() => {
      if (running || !mouse.shown || document.hidden) return;
      if (sense(mouse.x, mouse.y).mode !== target.mode) wake();
    }, LOOK);

    const hide = () => {
      mouse.shown = false;
      mouse.down = false;
      root.classList.remove("has-pointer");
      wake();
    };
    const follow = (e: PointerEvent) => {
      // Fingers, pens and the page's scrollbar keep what the browser gives them
      if (e.pointerType !== "mouse" || e.clientX >= root.clientWidth) {
        if (mouse.shown) hide();
        return false;
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!mouse.shown) {
        mouse.shown = true;
        root.classList.add("has-pointer");
        for (const p of tail) Object.assign(p, { x: mouse.x, y: mouse.y });
        Object.assign(was, { x: mouse.x, y: mouse.y });
        Object.assign(frame, {
          x: mouse.x - FREE / 2,
          y: mouse.y - FREE / 2,
          w: FREE,
          h: FREE,
          r: FREE / 2,
        });
      }
      stale = true;
      wake();
      return true;
    };
    const onDown = (e: PointerEvent) => {
      if (!follow(e)) return;
      mouse.down = true;
      for (let i = 0; i < 11; i++) {
        const a = Math.random() * TAU;
        const v = 70 + Math.random() * 150;
        splash.push({
          x: mouse.x,
          y: mouse.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 70,
          r: 2 + Math.random() * 4,
          k: 0,
          c: colors[i % 3],
        });
      }
    };
    const onUp = () => {
      mouse.down = false;
      stale = true;
      wake();
    };
    const onScroll = () => {
      stale = true;
      if (mouse.shown) wake();
    };

    readColors();
    const stop = new AbortController();
    const listen = { signal: stop.signal, passive: true, capture: true };
    window.addEventListener("pointermove", follow, listen);
    window.addEventListener("pointerdown", onDown, listen);
    window.addEventListener("pointerup", onUp, listen);
    window.addEventListener("pointercancel", onUp, listen);
    window.addEventListener("scroll", onScroll, listen);
    window.addEventListener("resize", wake, listen);
    window.addEventListener("blur", onUp, listen);
    // The browser draws its own pointer while a picture or link is dragged
    window.addEventListener("dragstart", hide, listen);
    window.addEventListener(THEME_EVENT, readColors, listen);
    root.addEventListener("pointerleave", hide, { signal: stop.signal });
    return () => {
      stop.abort();
      window.clearInterval(watch);
      cancelAnimationFrame(running);
      root.classList.remove("has-pointer");
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer" />;
}
