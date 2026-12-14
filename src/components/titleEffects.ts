import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Parts = {
  title: HTMLElement;
  inner: HTMLElement;
  words: HTMLElement[];
  letters: HTMLElement[];
  mark: HTMLElement;
};

/** Follows the scrollbar, forwards and back. */
const followScroll = (trigger: HTMLElement, end = "top 50%") => ({
  trigger,
  start: "top 98%",
  end,
  scrub: 0.4,
  invalidateOnRefresh: true,
});

/** Plays once the title is on screen, and resets when it leaves again. */
const playOnce = (trigger: HTMLElement) => ({
  trigger,
  start: "top 82%",
  toggleActions: "play none none reverse",
});

/** One entrance for each section title, so no two arrive the same way. */
export const titleEffects = {
  /** The words slide in from opposite sides and meet. */
  meet({ title, words }: Parts) {
    gsap.fromTo(
      words,
      { x: (i) => window.innerWidth * (i ? 0.5 : -0.5), opacity: 0 },
      {
        x: 0,
        opacity: 1,
        ease: "power2.out",
        scrollTrigger: followScroll(title),
      },
    );
  },

  /** Letters turn round one by one, like pages. */
  flip({ title, letters }: Parts) {
    gsap.fromTo(
      letters,
      { rotateY: 180, opacity: 0, scale: 0.6, transformPerspective: 500 },
      {
        rotateY: 0,
        opacity: 1,
        scale: 1,
        stagger: 0.14,
        ease: "power1.out",
        scrollTrigger: followScroll(title),
      },
    );
  },

  /** Scattered letters fly together, like the particles below them. */
  gather({ title, letters }: Parts) {
    const reach = () => Math.min(window.innerWidth * 0.45, 480);
    gsap.fromTo(
      letters,
      {
        x: (i) => Math.cos(i * 2.4) * reach(),
        y: (i) => Math.sin(i * 2.4) * 150,
        rotate: (i) => (i % 2 ? 200 : -200),
        scale: (i) => (i % 3 ? 0.3 : 2.2),
        opacity: 0,
      },
      {
        x: 0,
        y: 0,
        rotate: 0,
        scale: 1,
        opacity: 1,
        ease: "power2.inOut",
        scrollTrigger: followScroll(title, "top 42%"),
      },
    );
  },

  /** A bar of light runs across and leaves the title behind it. */
  scan({ title, inner, mark }: Parts) {
    gsap
      .timeline({
        scrollTrigger: followScroll(title),
        defaults: { ease: "none" },
      })
      .fromTo(
        inner,
        { clipPath: "inset(-10% 100% -10% 0%)" },
        { clipPath: "inset(-10% 0% -10% 0%)", duration: 1 },
      )
      .fromTo(
        mark,
        { left: "0%", opacity: 1 },
        { left: "100%", duration: 1 },
        0,
      )
      .to(mark, { opacity: 0, duration: 0.15 });
  },

  /** Letters fall and bounce, like tools dropped in a box. */
  drop({ title, letters }: Parts) {
    gsap
      .timeline({ scrollTrigger: playOnce(title) })
      .fromTo(
        letters,
        { y: -190, rotate: (i) => (i % 2 ? 50 : -50) },
        { y: 0, rotate: 0, duration: 1.1, ease: "bounce.out", stagger: 0.08 },
      )
      .fromTo(
        letters,
        { opacity: 0 },
        { opacity: 1, duration: 0.2, stagger: 0.08 },
        0,
      );
  },

  /** Typed out behind a cursor, like a chat message. */
  type({ title, letters, mark }: Parts) {
    const typed = { count: 0 };
    const show = () => {
      const count = Math.round(typed.count);
      letters.forEach((l, i) => (l.style.opacity = i < count ? "1" : "0"));
      const last = letters[Math.max(0, count - 1)];
      const box = mark.parentElement!.getBoundingClientRect();
      const at = last.getBoundingClientRect();
      mark.style.left = `${(count ? at.right : at.left) - box.left + 3}px`;
      mark.style.top = `${at.top - box.top}px`;
      mark.style.height = `${at.height}px`;
    };
    show();
    gsap
      .timeline({ scrollTrigger: playOnce(title) })
      .set(mark, { opacity: 1 })
      .to(typed, {
        count: letters.length,
        duration: letters.length * 0.085,
        ease: "none",
        onUpdate: show,
      })
      .to(mark, {
        opacity: 0,
        duration: 0.2,
        repeat: 4,
        yoyo: true,
        repeatDelay: 0.2,
      });
  },

  /** Each word comes at the visitor and lands like a stamp. */
  stamp({ title, inner, words }: Parts) {
    const landing = gsap.timeline({ scrollTrigger: playOnce(title) });
    words.forEach((word, i) => {
      landing
        .fromTo(
          word,
          { scale: 4, opacity: 0, filter: "blur(14px)" },
          {
            scale: 1,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.5,
            ease: "power4.in",
          },
          i * 0.4,
        )
        .fromTo(
          inner,
          { y: 9 },
          {
            y: 0,
            duration: 0.5,
            ease: "elastic.out(1.4, 0.25)",
            immediateRender: false,
          },
          i * 0.4 + 0.5,
        );
    });
  },

  /** Words swing from a hinge, like the pass hanging beside them. */
  swing({ title, words }: Parts) {
    gsap
      .timeline({ scrollTrigger: playOnce(title) })
      .fromTo(
        words,
        {
          rotate: (i) => (i % 2 ? -85 : 85),
          transformOrigin: (i) => (i % 2 ? "100% 0%" : "0% 0%"),
        },
        {
          rotate: 0,
          duration: 2.2,
          ease: "elastic.out(1, 0.35)",
          stagger: 0.16,
        },
      )
      .fromTo(
        words,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, stagger: 0.16 },
        0,
      );
  },
};
