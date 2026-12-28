/** "More" buttons: each press shows the next group of a list whose groups are marked data-later. */
document.querySelectorAll<HTMLButtonElement>('[data-show-more]').forEach((button) => {
  const list = document.getElementById(button.dataset.showMore!)!;
  button.addEventListener('click', () => {
    const waiting = [...list.querySelectorAll<HTMLElement>('[data-later]')];
    const next = waiting.filter((item) => item.dataset.later === waiting[0]?.dataset.later);
    next.forEach((item) => item.removeAttribute('data-later'));
    // Keyboard users continue at the first item that appeared.
    next[0]?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    if (next.length === waiting.length) button.hidden = true;
  });
});
