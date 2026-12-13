let jump = (el: HTMLElement) => el.scrollIntoView();

/** Lets the smooth scroller take over instant jumps. */
export const setJump = (fn: (el: HTMLElement) => void) => {
  jump = fn;
};

/** Moves to a section at once, without scrolling through the page. */
export const jumpTo = (el: HTMLElement) => jump(el);
