/** Opens a[data-photo] links in the page's viewer. Without JavaScript the link opens the photo itself. */
const dialog = document.querySelector<HTMLDialogElement>('#photo-viewer');

if (dialog) {
  const image = dialog.querySelector('img')!;
  const download = dialog.querySelector<HTMLAnchorElement>('a[download]')!;

  document.querySelectorAll<HTMLAnchorElement>('a[data-photo]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img')?.alt ?? '';
      download.href = link.href;
      download.download = link.dataset.photo!;
      dialog.showModal();
    });
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => image.removeAttribute('src'));
}
