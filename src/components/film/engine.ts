import { introOpened } from "../introSignal";
import { glideTo, stopGlide } from "../scrollControl";
import { THEME_EVENT, themeColor } from "../theme";

/** Length of the film. One unit is `unit` pixels of scrolling; film.css sets the height to match. */
const T = 24.4;
/** The portrait waits here, for this long, while the other titles take turns. */
const PAUSE_AT = 10;
const PAUSE = 6;
const PLAY_SPEED = 1.25; // units per second

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** How far `t` has come between `a` and `b`, from 0 to 1. */
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const inOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const out = (k: number) => 1 - (1 - k) ** 3;
const back = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const show = (el: HTMLElement, opacity: number) => {
  el.style.visibility = opacity > 0.002 ? "visible" : "hidden";
  el.style.opacity = String(opacity);
};

/** Runs the film inside `root` and returns a function that stops it. */
export function startFilm(root: HTMLElement) {
  const $ = <E extends Element = HTMLElement>(name: string) => root.querySelector<E>(`.f-${name}`)!;
  const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const html = document.documentElement;

  const reel = $("reel");
  const stage = $("stage");
  const hi = $("hi");
  const letters = all(".f-hi > b");
  const caret = $("caret");
  const links = $("links");
  const select = root.querySelector<HTMLElement>(".f-hi .f-select")!;
  const dot = $("dot");
  const rim = $("rim");
  const paper = $("paper");
  const figure = $("figure");
  const line = $<SVGPathElement>("line");
  const body = $<SVGPathElement>("body");
  const rise = $<SVGRectElement>("rise");
  const pen = $("pen");
  const im = $("im");
  const photo = $("photo");
  const nameEl = $("name");
  const nameLetters = all(".f-name i");
  const roleEl = $("role");
  const roleText = roleEl.firstElementChild as HTMLElement;
  const roleLetters = all(".f-role i");
  const roleDot = $("role-dot");
  const titleEls = all(".f-title");
  const [sides, typedTitle, framed] = titleEls;
  const sideLines = Array.from(sides.querySelectorAll<HTMLElement>(".f-title-line"));
  const typedLetters = Array.from(typedTitle.querySelectorAll<HTMLElement>("b"));
  const framedIn = framed.firstElementChild as HTMLElement;
  const frame = framed.querySelector<HTMLElement>(".f-select")!;
  const build = $("build");
  const flash = $("flash");
  const squiggle = $<SVGPathElement>("squiggle");
  const serviceWords = all(".f-services > div");
  const toggle = $("toggle");
  const switchEl = $("switch");
  const [sayOff, sayOn] = all(".f-say > p");
  const sky = $<HTMLCanvasElement>("sky");
  const sg = sky.getContext("2d")!;

  let W = 0;
  let H = 0;
  let unit = 1;
  let figureH = 0;
  let home = { x: 0, y: 0, r: 1, fs: 1 };
  let stars: { x: number; y: number; r: number; phase: number; tinted: boolean }[] = [];
  const lineLen = line.getTotalLength();
  line.style.strokeDasharray = String(lineLen);

  let at = 0; // place in the whole film
  let t = 0; // the same without the pause: what the scenes are timed by
  let turn = 0; // how far into the pause, from 0 to PAUSE
  let typed = still ? 9 : 0; // seconds since "Hello" started typing
  let opened = false;
  let flip: boolean | null = null; // the switch, once the visitor has used it
  let on = 0;

  const size = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    unit = (reel.offsetHeight - H) / T;
    figureH = Math.min(H * 0.86, W * 1.5);
    stage.style.setProperty("--fh", `${figureH}px`);

    const d = Math.min(devicePixelRatio, 1.6);
    sky.width = W * d;
    sky.height = H * d;
    sg.setTransform(d, 0, 0, d, 0, 0);
    stars = Array.from({ length: Math.floor((W * H) / 6500) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() ** 3 * 1.5 + 0.4,
      phase: Math.random() * 6.3,
      tinted: Math.random() < 0.22,
    }));

    const s = stage.getBoundingClientRect();
    const lastLetter = letters[letters.length - 1];
    const moved = lastLetter.style.transform;
    lastLetter.style.transform = "";
    const r = lastLetter.getBoundingClientRect();
    lastLetter.style.transform = moved;
    const fs = parseFloat(getComputedStyle(hi).fontSize);
    home = { x: r.right - s.left + fs * 0.11, y: r.top - s.top + fs * 0.8, r: fs * 0.095, fs };
  };

  const mouse = { x: 0, y: 0, fx: 0, fy: 0, on: false };

  let starColor = "";
  const readTheme = () => {
    starColor = themeColor("cyan");
  };

  const drawSky = (now: number) => {
    sg.clearRect(0, 0, W, H);
    const shift = at * unit * 0.04;
    for (const s of stars) {
      sg.globalAlpha = 0.35 + 0.35 * Math.sin(now / 900 + s.phase);
      sg.fillStyle = s.tinted ? starColor : "#dfe4ff";
      sg.beginPath();
      sg.arc(s.x, (((s.y - shift) % H) + H) % H, s.r, 0, 7);
      sg.fill();
    }
  };

  const hello = () => {
    const visible = t < 2.2;
    show($("hello"), visible ? 1 : 0);
    if (!visible) return;
    const count = Math.floor(clamp((typed - 0.5) / 0.14, 0, 5));
    letters.forEach((b, i) => {
      const gone = seg(t, 1 + (4 - i) * 0.13, 1.5 + (4 - i) * 0.13);
      b.style.opacity = String(i < count ? 1 - gone : 0);
      b.style.transform = `translateY(${gone * gone * 60}px) scaleY(${1 - gone * 0.35})`;
    });
    const before = letters[count - 1];
    caret.style.opacity = typed < 1.7 && t < 0.2 ? "1" : "0";
    caret.style.left = `${before ? before.offsetLeft + before.offsetWidth + 3 : 0}px`;
    select.style.opacity = String(Math.min(seg(typed, 2, 2.2), 1 - seg(t, 0.5, 0.9)));
    links.classList.toggle("is-in", typed > 2.5 && t < 0.6);
    show($("hint"), Math.min(seg(typed, 2.2, 2.8), 1 - seg(t, 0.15, 0.6)));
  };

  const hop = () => {
    const visible = typed > 1.55 && t <= 2.12;
    show(dot, visible ? 1 : 0);
    if (!visible) return;
    const go = seg(t, 1, 2.1);
    const pop = seg(typed, 1.55, 1.95);
    const x = mix(home.x, W / 2, inOut(go));
    const y =
      mix(home.y, H * 0.5, go) -
      Math.abs(Math.sin(go * Math.PI * 3)) * home.fs * 0.62 * (1 - go * 0.4);
    dot.style.transform = `translate(${x}px,${y}px) scale(${(home.r / 50) * Math.max(0.01, back(pop))})`;
  };

  const word = (el: HTMLElement, slots: HTMLElement[], from: number, to: number) => {
    show(el, t > from && t < to + 0.9 ? 1 - seg(t, 10.1, 10.5) : 0);
    slots.forEach((slot, i) => {
      const enter = out(seg(t, from + i * 0.06, from + 0.45 + i * 0.06));
      const leave = seg(t, to + i * 0.04, to + 0.4 + i * 0.04);
      slot.style.transform = `translateY(${(1 - enter) * 115 - leave * leave * 115}%)`;
    });
  };

  /** Each title has two units of the pause; the last one stays until the zoom. */
  const titles = () => {
    titleEls.forEach((el, i) => {
      const from = i * 2;
      const leave = i < 2 ? seg(turn, from + 1.8, from + 2.1) : seg(t, 10.1, 10.5);
      show(el, Math.min(seg(turn, from + 0.25, from + 0.4), 1 - leave));
    });
    const slide = out(seg(turn, 0.25, 0.85));
    const away = seg(turn, 1.75, 2.1) ** 2;
    sideLines.forEach((l, i) => {
      l.style.transform = `translateX(${(i ? 1 : -1) * ((1 - slide) * 70 - away * 70)}vw)`;
    });
    const count = Math.ceil(seg(turn, 2.3, 3.05) * typedLetters.length);
    typedLetters.forEach((b, i) => {
      b.style.opacity = i < count ? "1" : "0";
      b.classList.toggle("f-cursor", i === count - 1 && turn < 3.7);
    });
    const land = out(seg(turn, 4.25, 4.75));
    framedIn.style.transform = `scale(${mix(2.2, 1, land)})`;
    framedIn.style.filter = land < 1 ? `blur(${(1 - land) * 12}px)` : "none";
    frame.style.opacity = String(seg(turn, 4.75, 4.95));
  };

  const portrait = () => {
    const visible = t > 2.1 && t < 11.7 ? 1 - seg(t, 11.45, 11.7) : 0;
    show(rim, visible);
    if (!visible) return;

    const open = seg(t, 2.1, 3);
    const r = (inOut(open) * Math.hypot(W, H) * 1.05) / 2 + home.r;
    rim.style.clipPath = open < 1 ? `circle(${r}px at 50% 50%)` : "none";
    paper.style.clipPath = open < 1 ? `circle(${Math.max(0, r - 4)}px at 50% 50%)` : "none";

    const drawn = seg(t, 3, 4.6);
    line.style.strokeDashoffset = String(lineLen * (1 - drawn));
    line.style.opacity = String(1 - seg(t, 5.2, 5.6));
    const tip = line.getPointAtLength(lineLen * drawn);
    pen.style.left = `${tip.x / 7.3}%`;
    pen.style.top = `${tip.y / 11.26}%`;
    pen.style.opacity = drawn > 0 && drawn < 1 ? "1" : "0";

    rise.setAttribute("y", String(1126 * (1 - inOut(seg(t, 4.6, 5.3)))));
    body.style.opacity = String(1 - seg(t, 9.4, 9.8) + seg(t, 10.05, 10.2));
    figure.style.transform = `scale(${1 + seg(t, 10.1, 11.5) ** 3 * 16})`;
    show(im, Math.min(seg(t, 5.5, 5.7), 1 - seg(t, 6.6, 6.8)));
    im.style.transform = `scale(${mix(0.7, 1, back(seg(t, 5.5, 5.8)))})`;

    // The real photo: first only around the mouse, then all of it.
    const lit = inOut(seg(t, 8.5, 9.5));
    const f = figure.getBoundingClientRect();
    mouse.fx = mix(mouse.fx, mouse.x - f.left, 0.2);
    mouse.fy = mix(mouse.fy, mouse.y - f.top, 0.2);
    const cx = mix(mouse.on ? mouse.fx : f.width * 0.42, f.width * 0.42, lit);
    const cy = mix(mouse.on ? mouse.fy : f.height * 0.2, f.height * 0.2, lit);
    const light = lit * figureH * 1.5 + (mouse.on && t > 5.4 ? figureH * 0.17 : 0);
    show(photo, light ? 1 - seg(t, 10.15, 10.7) : 0);
    const mask =
      lit < 1
        ? `radial-gradient(circle at ${cx}px ${cy}px,#000 ${light * 0.45}px,transparent ${light + 1}px)`
        : "none";
    photo.style.setProperty("-webkit-mask-image", mask);
    photo.style.setProperty("mask-image", mask);

    word(nameEl, nameLetters, 6.6, 8);
    word(roleEl, roleLetters, 8.25, 99);
    const leaving = 1 - seg(turn, 0, 0.35);
    if (turn) show(roleEl, leaving);
    roleText.style.transform = `translateY(${(1 - leaving) * -40}%)`;
    titles();
    const w = roleText.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(roleEl).fontSize);
    show(roleDot, t > 9 ? leaving : 0);
    roleDot.style.fontSize = `${fs}px`;
    roleDot.style.transform = `translate(${w.right - s.left - fs * 0.01}px,${w.top - s.top + fs * 0.71}px) scale(${Math.max(0, back(seg(t, 9, 9.3)))})`;
  };

  const flashing = () => Math.min(seg(t, 12.9, 13), 1 - seg(t, 13.85, 14));

  const iBuild = () => {
    const visible = Math.min(seg(t, 11.5, 11.8), 1 - seg(t, 16.1, 16.4));
    show(build, visible);
    if (!visible) return;
    squiggle.style.strokeDashoffset = String(1 - seg(t, 11.9, 12.5));
    serviceWords.forEach((w, i) => {
      const enter = i ? out(seg(t, 11.9 + i, 12.2 + i)) : out(seg(t, 11.7, 12));
      const leave = i < 3 ? seg(t, 12.85 + i, 13.1 + i) : 0;
      const blur = (1 - enter + leave) * 7;
      w.style.opacity = String(enter * (1 - leave));
      w.style.transform = `translateY(${(1 - enter) * 70 - leave * 55}%)`;
      w.style.filter = blur > 0 && blur < 7 ? `blur(${blur}px)` : "none";
    });
    const f = flashing();
    flash.style.opacity = String(f);
    build.classList.toggle("f-inked", f > 0.5);
  };

  const demoSwitch = () => {
    const visible = seg(t, 16.3, 16.6); // stays, and scrolls away with the film
    show(toggle, visible);
    if (!visible) {
      flip = null;
      return;
    }
    on = flip === null ? inOut(seg(t, 17.2, 17.6)) : mix(on, flip ? 1 : 0, 0.22);
    switchEl.style.setProperty("--on", String(on));
    switchEl.setAttribute("aria-checked", String(on > 0.5));
    sayOff.style.opacity = String((1 - on) * 0.6);
    sayOff.style.transform = `translateY(${on * 14}px)`;
    sayOn.style.opacity = String(on);
    sayOn.style.transform = `translateY(${(on - 1) * 14}px)`;
  };

  // Play: scrolls at the film's own speed until the visitor takes over.
  let playing = false;
  const playButtons = Array.from(document.querySelectorAll<HTMLElement>("[data-film-play]"));
  const setPlaying = (v: boolean) => {
    playing = v;
    playButtons.forEach((b) => (b.textContent = v ? "Pause" : "Play film"));
  };
  const onPlay = () => {
    if (playing) {
      setPlaying(false);
      stopGlide();
      return;
    }
    const from = at >= T * 0.96 ? 0 : at;
    if (!from) window.scrollTo(0, 0);
    setPlaying(true);
    glideTo(T * unit, (T - from) / PLAY_SPEED, () => setPlaying(false));
  };
  const onTakeOver = (e: Event) => {
    if (!playing) return;
    if (e instanceof KeyboardEvent && (e.key === "Enter" || e.key === "Tab" || e.key === " ")) return;
    setPlaying(false);
    stopGlide();
  };
  const onLink = (e: Event) => {
    if (playing && (e.target as Element).closest("a")) setPlaying(false);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.on = true;
  };
  const onLeave = () => {
    mouse.on = false;
  };
  const onSwitch = () => {
    flip = on <= 0.5;
  };

  let request = 0;
  let last = 0;
  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.06);
    last = now;
    if (opened) typed += dt;
    if (at > 0.4) typed = Math.max(typed, 9);
    const goal = clamp(-reel.getBoundingClientRect().top / unit, 0, T);
    at = still || Math.abs(goal - at) > 6 ? goal : at + (goal - at) * (1 - Math.exp(-dt * 9));
    turn = clamp(at - PAUSE_AT, 0, PAUSE);
    t = at - turn;

    if (stage.getBoundingClientRect().bottom > 0) {
      drawSky(now);
      hello();
      hop();
      portrait();
      iBuild();
      demoSwitch();
    }
    request = requestAnimationFrame(loop);
  };

  // Nothing runs while the visitor is further down the page.
  const inView = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(request);
    if (e.isIntersecting) {
      last = performance.now();
      request = requestAnimationFrame(loop);
    }
  });

  let stopped = false;
  introOpened.then(() => (opened = true));
  document.fonts.ready.then(() => !stopped && size());
  const resized = new ResizeObserver(() => {
    const keep = at;
    const inside = window.scrollY < reel.offsetHeight - H;
    size();
    if (inside && keep > 0.1) window.scrollTo(0, keep * unit);
  });
  size();
  readTheme();
  window.addEventListener(THEME_EVENT, readTheme);
  resized.observe(stage);
  inView.observe(root);
  playButtons.forEach((b) => b.addEventListener("click", onPlay));
  switchEl.addEventListener("click", onSwitch);
  html.addEventListener("pointerleave", onLeave);
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("click", onLink);
  const takeOver = ["wheel", "touchstart", "keydown"] as const;
  takeOver.forEach((name) => window.addEventListener(name, onTakeOver, { passive: true }));

  return () => {
    stopped = true;
    cancelAnimationFrame(request);
    resized.disconnect();
    inView.disconnect();
    playButtons.forEach((b) => b.removeEventListener("click", onPlay));
    switchEl.removeEventListener("click", onSwitch);
    html.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("click", onLink);
    takeOver.forEach((name) => window.removeEventListener(name, onTakeOver));
    window.removeEventListener(THEME_EVENT, readTheme);
  };
}
