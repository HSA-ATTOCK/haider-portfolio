"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setGlide, setJump } from "./scrollControl";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    setJump((el) =>
      lenis.scrollTo(el, { offset: -60, immediate: true, force: true })
    );

    setGlide({
      to: (y, duration, onComplete) =>
        lenis.scrollTo(y, { duration, easing: (k) => k, onComplete }),
      stop: () => lenis.scrollTo(window.scrollY, { immediate: true }),
    });

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Smooth scroll for in-page anchor links
    const handleAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return; // the liquid jump has this one
      const target = (e.target as HTMLElement).closest('a[href^="#"]');
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href || href === "#") return;
      const el = document.querySelector(href);
      if (el) {
        e.preventDefault();
        lenis.scrollTo(el as HTMLElement, { offset: -60, duration: 1.4 });
      }
    };
    document.addEventListener("click", handleAnchorClick);

    // Layout can shift after mount (web fonts swapping in, category tabs
    // changing Projects' height, images finishing layout, etc.), which
    // leaves ScrollTrigger's cached trigger positions stale — sections
    // below the shift (Contact, Footer) can end up stuck hidden. Refresh
    // at the moments most likely to cause that.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    if (document.fonts && "ready" in document.fonts) {
      document.fonts.ready.then(refresh).catch(() => {});
    }
    const safetyTimeout = setTimeout(refresh, 800);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("load", refresh);
      clearTimeout(safetyTimeout);
      lenis.destroy();
      gsap.ticker.remove(raf);
    };
  }, []);

  return <>{children}</>;
}
