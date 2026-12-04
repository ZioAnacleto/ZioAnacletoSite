/**
 * Demo video player: a poster button ([data-demo-open]) opens the shared
 * <dialog data-demo-dialog>, which plays the desktop or the phone recording.
 * Videos load only when asked for (preload="none"), never on page load.
 */
type View = 'desktop' | 'mobile';

export function initDemoPlayer(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-demo-dialog]');
  const video = dialog?.querySelector<HTMLVideoElement>('[data-demo-video]');
  const stage = video?.parentElement;
  const title = dialog?.querySelector<HTMLElement>('[data-demo-title]');
  if (!dialog || !video || !stage || !title) return;

  const viewButtons = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-demo-view]'));
  let current: HTMLElement | null = null;
  let opener: HTMLElement | null = null;

  const show = (view: View, autoplay: boolean) => {
    if (!current) return;
    const src = current.dataset[view];
    const poster = current.dataset[`${view}Poster`];
    if (!src) return;
    stage.dataset.view = view;
    viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.demoView === view)));
    if (video.getAttribute('src') !== src) {
      video.poster = poster ?? '';
      video.src = src;
    }
    if (autoplay) video.play().catch(() => {}); // the controls stay there if autoplay is refused
  };

  document.querySelectorAll<HTMLElement>('[data-demo-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      current = btn;
      opener = btn;
      title.textContent = btn.dataset.title ?? '';
      dialog.showModal();
      const phone = window.matchMedia('(max-width: 720px)').matches;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      show(phone ? 'mobile' : 'desktop', !reduce);
    });
  });

  viewButtons.forEach((b) =>
    b.addEventListener('click', () => show(b.dataset.demoView as View, true)),
  );

  dialog.querySelector('[data-demo-close]')?.addEventListener('click', () => dialog.close());

  // Clicking the backdrop (outside the dialog box) closes it too.
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    const inside =
      e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) dialog.close();
  });

  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load(); // stop downloading the rest of the file
    opener?.focus();
  });
}
