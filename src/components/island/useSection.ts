import { useEffect, useState } from "react";

/** Index of the section being read: the last one whose top has passed. */
export function useSection(ids: string[]) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    const read = () => {
      const line = window.innerHeight * 0.35;
      let index = 0;
      ids.forEach((id, i) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) index = i;
      });
      setNow(index);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [ids]);

  return now;
}
