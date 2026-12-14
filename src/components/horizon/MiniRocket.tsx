"use client";

import { useEffect, useState } from "react";
import Rocket from "./Rocket";

/**
 * Back to top from anywhere on the page. It waits until the first screen is
 * gone, and makes way for the big rocket in the footer.
 */
export default function MiniRocket({ hidden }: { hidden: boolean }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer.horizon");
    const read = () => {
      const screen = window.innerHeight;
      const inFooter = !!footer && footer.getBoundingClientRect().top < screen * 0.4;
      setShown(window.scrollY > screen && !inFooter);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  return <Rocket className={`rocket-mini ${shown && !hidden ? "is-shown" : ""}`} />;
}
