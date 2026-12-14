let jump = (el: HTMLElement) => el.scrollIntoView();

/** Lets the smooth scroller take over instant jumps. */
export const setJump = (fn: (el: HTMLElement) => void) => {
  jump = fn;
};

type Glide = { to: (y: number, seconds: number, done: () => void) => void; stop: () => void };
let glide: Glide | undefined;

/** Lets the smooth scroller run steady scrolls, such as playing the home film. */
export const setGlide = (g: Glide) => {
  glide = g;
};
export const glideTo: Glide["to"] = (y, seconds, done) => glide?.to(y, seconds, done);
export const stopGlide = () => glide?.stop();

/** Moves to a section at once, without scrolling through the page. */
export const jumpTo = (el: HTMLElement) => jump(el);
