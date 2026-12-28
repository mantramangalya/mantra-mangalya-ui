/** Lets a visitor close the floating call back button. It returns on their next visit. */
const KEY = 'mm_hide_callback';
const callback = document.querySelector<HTMLElement>('[data-callback]');

if (callback) {
  let hidden = false;
  try {
    hidden = sessionStorage.getItem(KEY) === '1';
  } catch {
    // Storage can be blocked; the button then only stays closed on this page.
  }
  callback.toggleAttribute('data-ready', !hidden);
  callback.querySelector('[data-hide-callback]')!.addEventListener('click', () => {
    callback.removeAttribute('data-ready');
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      // See above.
    }
  });
}
