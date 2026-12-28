document.querySelectorAll<HTMLElement>('[data-more]').forEach((section) => {
  const button = section.querySelector<HTMLButtonElement>('button[aria-expanded]')!;
  button.addEventListener('click', () => {
    const open = section.toggleAttribute('data-open');
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? button.dataset.lessLabel! : button.dataset.moreLabel!;
    // Closing a long section would otherwise leave the reader somewhere further down the page.
    if (!open) section.scrollIntoView({ block: 'start' });
  });
});
