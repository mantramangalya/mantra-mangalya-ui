/** Opens, sizes and minimises the wedding assistant. The chat itself is loaded on first use. */
const panel = document.querySelector<HTMLElement>('#assistant');
const openButton = document.querySelector<HTMLButtonElement>('[data-assistant-open]');
if (panel && openButton) setup(panel, openButton);

function setup(panel: HTMLElement, opener: HTMLButtonElement) {
  const SIZE = 'mm_assistant_full';
  const floating = document.querySelector<HTMLElement>('[data-floating]')!;
  const log = panel.querySelector<HTMLElement>('[data-log]')!;
  const sizeButton = panel.querySelector<HTMLButtonElement>('[data-size]')!;
  const loading = panel.querySelector<HTMLElement>('[data-loading]')!;
  const failed = panel.querySelector<HTMLElement>('[data-load-failed]')!;
  let started = false;

  const setFull = (full: boolean) => {
    panel.toggleAttribute('data-full', full);
    const label = full ? sizeButton.dataset.smaller! : sizeButton.dataset.maximise!;
    sizeButton.setAttribute('aria-label', label);
    sizeButton.title = label;
  };

  const start = async () => {
    if (started) return;
    started = true;
    loading.hidden = false;
    failed.hidden = true;
    try {
      const [{ startChat }, response] = await Promise.all([
        import('./assistant-chat.ts'),
        fetch(panel.dataset.source!),
      ]);
      if (!response.ok) throw new Error('not available');
      const data = await response.json();
      loading.remove();
      failed.remove();
      startChat(panel, data);
    } catch {
      started = false;
      loading.hidden = true;
      failed.hidden = false;
    }
  };

  const show = (open: boolean) => {
    panel.hidden = !open;
    floating.hidden = open;
    opener.setAttribute('aria-expanded', String(open));
    if (open) {
      log.focus({ preventScroll: true });
      void start();
    } else opener.focus({ preventScroll: true });
  };

  try {
    setFull(sessionStorage.getItem(SIZE) === '1');
  } catch {
    // Storage can be blocked; the window then opens at its normal size.
  }

  opener.addEventListener('click', () => show(true));
  panel.querySelector('[data-retry]')!.addEventListener('click', () => void start());
  panel.querySelector('[data-close]')!.addEventListener('click', () => show(false));
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') show(false);
  });
  sizeButton.addEventListener('click', () => {
    const full = !panel.hasAttribute('data-full');
    setFull(full);
    try {
      sessionStorage.setItem(SIZE, full ? '1' : '');
    } catch {
      // See above.
    }
  });
  // A link may lead to a part of the same page, which the window would cover.
  panel.addEventListener('click', (event) => {
    const link = (event.target as HTMLElement).closest('a');
    if (link && !link.target && !link.hasAttribute('download')) show(false);
  });
}
