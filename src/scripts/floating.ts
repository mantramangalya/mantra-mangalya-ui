/** Lets a visitor shrink each corner button to a small circle, and bring it back. */
document.querySelectorAll<HTMLElement>('[data-float]').forEach((action) => {
  const key = `mm_small_${action.dataset.float}`;
  const minimise = action.querySelector<HTMLButtonElement>('[data-minimise]')!;
  const restore = action.querySelector<HTMLButtonElement>('[data-restore]')!;

  const apply = (small: boolean) => action.toggleAttribute('data-small', small);
  const choose = (small: boolean) => {
    apply(small);
    (small ? restore : minimise).focus({ preventScroll: true });
    try {
      sessionStorage.setItem(key, small ? '1' : '');
    } catch {
      // Storage can be blocked; the choice then lasts only on this page.
    }
  };

  minimise.addEventListener('click', () => choose(true));
  restore.addEventListener('click', () => choose(false));
  try {
    apply(sessionStorage.getItem(key) === '1');
  } catch {
    // See above.
  }
  action.toggleAttribute('data-ready', true);
});
