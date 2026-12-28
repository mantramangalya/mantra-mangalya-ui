document.querySelectorAll<HTMLButtonElement>('button[data-copy]').forEach((button) => {
  const label = button.textContent;
  button.hidden = false;
  button.addEventListener('click', async () => {
    const url = button.dataset.copy!;
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = button.dataset.copied!;
      setTimeout(() => (button.textContent = label), 2500);
    } catch {
      window.prompt(label ?? '', url);
    }
  });
});
