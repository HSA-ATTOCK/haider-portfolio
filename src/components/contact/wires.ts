import { useCallback, useEffect, useState, type RefObject } from "react";

/**
 * Wire shapes from every `[data-node]` field to the `[data-core]` button,
 * measured from where the layout has put them. Side by side they curve
 * across; stacked on phones they run down the left edge.
 */
export function useWires(board: RefObject<HTMLElement>, key: unknown) {
  const [wires, setWires] = useState<Record<string, string>>({});

  const measure = useCallback(() => {
    const el = board.current;
    const core = el?.querySelector<HTMLElement>("[data-core]");
    if (!el || !core) return;
    const b = el.getBoundingClientRect();
    const c = core.getBoundingClientRect();
    // The button grows on hover, so its layout size is used, not its drawn one.
    const radius = core.offsetWidth / 2;
    const cx = c.left + c.width / 2 - b.left;
    const cy = c.top + c.height / 2 - b.top;
    const next: Record<string, string> = {};
    el.querySelectorAll<HTMLElement>("[data-node]").forEach((node) => {
      const r = node.getBoundingClientRect();
      const y = r.top + r.height / 2 - b.top;
      const start = r.right - b.left + 7;
      const end = cx - radius - 30;
      if (end > start) {
        const bend = (end - start) / 2;
        next[node.dataset.node!] =
          `M${start} ${y}C${start + bend} ${y} ${end - bend} ${cy} ${end} ${cy}`;
      } else {
        const top = cy - radius - 30;
        next[node.dataset.node!] =
          `M${r.left - b.left - 7} ${y}H14Q8 ${y} 8 ${y + 6}V${top - 30}` +
          `Q8 ${top - 12} 26 ${top - 12}H${cx - 12}Q${cx} ${top - 12} ${cx} ${top}`;
      }
    });
    setWires(next);
  }, [board]);

  useEffect(() => {
    if (!board.current) return;
    const sizes = new ResizeObserver(measure);
    sizes.observe(board.current);
    return () => sizes.disconnect();
  }, [board, measure]);

  useEffect(measure, [measure, key]);

  return wires;
}
