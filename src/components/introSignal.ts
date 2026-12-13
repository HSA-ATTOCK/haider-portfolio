let open = () => {};

/** Resolves when the opening animation starts to reveal the page. */
export const introOpened = new Promise<void>((resolve) => {
  open = resolve;
});

export const openIntro = () => open();
