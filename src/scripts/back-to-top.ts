const button = document.querySelector<HTMLButtonElement>('[data-to-top]');

if (button) {
  const update = () => {
    button.hidden = window.scrollY < window.innerHeight * 0.75;
  };
  window.addEventListener('scroll', update, { passive: true });
  button.addEventListener('click', () => {
    window.scrollTo({ top: 0 });
    // Keyboard users continue from the top of the page too.
    document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true });
  });
  update();
}
