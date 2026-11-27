/**
 * Full-size viewer. Any `[data-zoom]` button opens the picture(s) inside it at full size; scripts
 * can call `openLightbox` too. The pictures are cloned with a viewport-wide `sizes`, so the browser
 * fetches a large rendition only now.
 */
const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
const body = dialog?.querySelector<HTMLElement>('[data-lightbox-body]');
const title = dialog?.querySelector<HTMLElement>('[data-lightbox-title]');

export function openLightbox(pictures: Element[], label: string) {
  if (!dialog || !body || !title) return;
  body.replaceChildren(
    ...pictures.map((picture) => {
      const copy = picture.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('source, img').forEach((el) => el.setAttribute('sizes', '96vw'));
      copy.querySelector('img')?.setAttribute('loading', 'eager');
      return copy;
    }),
  );
  title.textContent = label;
  dialog.showModal();
}

document.querySelectorAll<HTMLElement>('[data-zoom]').forEach((button) =>
  button.addEventListener('click', () => openLightbox([...button.querySelectorAll('picture')], button.dataset.zoom ?? '')),
);
dialog?.querySelector('[data-lightbox-close]')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
