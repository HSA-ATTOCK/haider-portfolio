export type Mode = "free" | "text" | "press" | "big" | "drag" | "off";
export type Frame = { x: number; y: number; w: number; h: number; r: number };

/** What is under the pointer. `frame` is read again as long as it is there. */
export type Target = { mode: Mode; line: number; frame: (() => Frame | null) | null };

const PRESS = "a[href], button, summary, select, [role='button'], .cursor-pointer";
const TYPE = "input, textarea, .power-node";
const DRAG = ".cursor-grab, .pass";

/** False for things that are there but still faded out, as in the film. */
const isVisible = (el: Element) =>
  (
    el as Element & { checkVisibility?: (options: Record<string, boolean>) => boolean }
  ).checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;

const inside = (b: DOMRect, x: number, y: number, slack: number) =>
  x >= b.left - slack && x <= b.right + slack && y >= b.top - slack && y <= b.bottom + slack;

/** The height of the text at this spot, or 0 when it isn't on any letters. */
function letters(el: Element, x: number, y: number) {
  let node: Node | null | undefined;
  let offset = 0;
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  };
  if (doc.caretPositionFromPoint) {
    const caret = doc.caretPositionFromPoint(x, y);
    node = caret?.offsetNode;
    offset = caret?.offset ?? 0;
  } else {
    const range = document.caretRangeFromPoint?.(x, y);
    node = range?.startContainer;
    offset = range?.startOffset ?? 0;
  }
  // Only its own words: not, for one, the hidden ones for screen readers
  if (!(node instanceof Text) || node.parentElement !== el) return 0;
  if (getComputedStyle(el).userSelect === "none") return 0;
  const range = document.createRange();
  range.setStart(node, Math.max(0, offset - 1));
  range.setEnd(node, Math.min(node.length, offset + 1));
  const box = Array.from(range.getClientRects()).find((b) => inside(b, x, y, 3));
  return box?.height ?? 0;
}

/** The boxes that cut `el` off, such as a list that scrolls. */
function cutters(el: Element) {
  const found: Element[] = [];
  for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
    if (getComputedStyle(up).overflowX !== "visible") found.push(up);
  }
  return found;
}

/** Follows the outline of `el`, wherever it moves. */
function outline(el: Element, x: number, y: number) {
  const parts = Array.from(el.getClientRects());
  // A link can run over two lines: take the one the pointer is on
  const part = Math.max(0, parts.findIndex((b) => inside(b, x, y, 1)));
  const inText = parts.length > 1 || getComputedStyle(el).display === "inline";
  const pad = inText ? 3 : 5;
  const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 6;
  const around = cutters(el);
  return (): Frame | null => {
    const box = el.isConnected ? el.getClientRects()[part] : undefined;
    if (!box) return null;
    let { left, top, right, bottom } = box;
    for (const cut of around) {
      const c = cut.getBoundingClientRect();
      left = Math.max(left, c.left);
      top = Math.max(top, c.top);
      right = Math.min(right, c.right);
      bottom = Math.min(bottom, c.bottom);
    }
    if (right - left < 4 || bottom - top < 4) return null;
    return {
      x: left - pad,
      y: top - pad,
      w: right - left + pad * 2,
      h: bottom - top + pad * 2,
      r: radius + pad,
    };
  };
}

let lastPress: Element | null = null;
let lastSpot = 0;
let lastTarget: Target | null = null;

export function sense(x: number, y: number): Target {
  const free: Target = { mode: "free", line: 24, frame: null };
  const el = document.elementFromPoint(x, y);
  if (!el || !isVisible(el)) return free;

  const press = el.closest(PRESS);
  if (press) {
    if (press.matches(":disabled")) return { ...free, mode: "off" };
    const box = press.getBoundingClientRect();
    if (box.width > 460 || box.height > 170) return { ...free, mode: "big" };
    const spot = press.getClientRects().length > 1 ? Math.round(y / 8) : 0;
    if (press !== lastPress || spot !== lastSpot || !lastTarget) {
      lastPress = press;
      lastSpot = spot;
      lastTarget = { mode: "press", line: 24, frame: outline(press, x, y) };
    }
    return lastTarget;
  }
  lastPress = null;
  if (el.closest(TYPE)) return { ...free, mode: "text" };
  if (el.closest(DRAG)) return { ...free, mode: "drag" };
  const height = letters(el, x, y);
  return height
    ? { ...free, mode: "text", line: Math.max(20, Math.min(90, height * 0.92)) }
    : free;
}
