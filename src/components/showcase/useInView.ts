import { useEffect, useState, type RefObject } from "react";

/** True while at least `amount` of the element is on screen. */
export function useInView(ref: RefObject<HTMLElement>, amount: number) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) =>
        setInView(entries[entries.length - 1].intersectionRatio >= amount),
      { threshold: [0, amount] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, amount]);
  return inView;
}
