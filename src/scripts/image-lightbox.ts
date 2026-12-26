let transitionSequence = 0;

function fullImageSource(image: HTMLImageElement): string {
  if (image.dataset.fullSrc) return image.dataset.fullSrc;
  // The descriptor, rather than URL order, determines the largest candidate.
  const candidates = [...image.srcset.matchAll(/(\S+)\s+(\d+(?:\.\d+)?)(w|x)(?:\s*,|\s*$)/g)];
  candidates.sort((a, b) => Number(b[2]) - Number(a[2]));
  return candidates[0]?.[1] || image.currentSrc || image.src;
}

export function setupImageLightbox(): () => void {
  const article = document.querySelector<HTMLElement>('.article-shell');
  const dialog = document.querySelector<HTMLDialogElement>('.image-lightbox');
  const enlarged = dialog?.querySelector<HTMLImageElement>('.image-lightbox__image');
  const caption = dialog?.querySelector<HTMLElement>('.image-lightbox__caption');
  const closeButton = dialog?.querySelector<HTMLButtonElement>('.image-lightbox__close');
  if (!article || !dialog || !enlarged || !caption || !closeButton || !dialog.showModal) return () => {};

  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const { signal } = controller;
  const enhanced = new Map<HTMLImageElement, Array<string | null>>();
  let origin: HTMLImageElement | null = null;
  let previousFocus: HTMLElement | null = null;
  let disposed = false;
  let busy = false;
  let closeRequested = false;
  let transition: ViewTransition | null = null;
  let unlockScroll = () => {};
  let clearNames = () => {};
  const restoreImage = (image: HTMLImageElement) => {
    const attributes = enhanced.get(image);
    if (!attributes) return;
    delete image.dataset.imageZoom;
    ['tabindex', 'role', 'aria-label'].forEach((name, index) => {
      const value = attributes[index];
      if (value === null) image.removeAttribute(name);
      else image.setAttribute(name, value);
    });
    enhanced.delete(image);
  };

  const eligible = (image: HTMLImageElement) => article.contains(image) && image.complete && image.naturalWidth >= 240
    && !image.closest('a, button, [data-no-zoom]');
  const enhance = (image: HTMLImageElement) => {
    if (!eligible(image)) { restoreImage(image); return; }
    if (enhanced.has(image)) return;
    enhanced.set(image, ['tabindex', 'role', 'aria-label'].map((name) => image.getAttribute(name)));
    image.dataset.imageZoom = '';
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', `Enlarge image${image.alt ? `: ${image.alt}` : ''}`);
  };
  const scan = () => article.querySelectorAll<HTMLImageElement>('img').forEach(enhance);
  scan();
  const observer = new MutationObserver(scan);
  observer.observe(article, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset', 'data-no-zoom', 'href'] });
  article.addEventListener('load', (event) => { if (event.target instanceof HTMLImageElement) enhance(event.target); }, { capture: true, signal });
  article.addEventListener('error', (event) => { if (event.target instanceof HTMLImageElement) restoreImage(event.target); }, { capture: true, signal });

  const sizeImage = () => {
    if (!origin) return;
    const ratio = origin.naturalWidth / origin.naturalHeight;
    const maxHeight = Math.max(1, Math.min(innerHeight * 0.88, innerHeight - 100 - (caption.hidden ? 0 : caption.offsetHeight)));
    const width = Math.min(innerWidth * 0.92, maxHeight * ratio);
    enlarged.style.width = `${width}px`;
    enlarged.style.height = `${width / ratio}px`;
  };
  const lockScroll = () => {
    const oldOverflow = root.style.overflow;
    const oldGutter = root.style.scrollbarGutter;
    // Reserving the existing gutter also keeps fixed-position site chrome steady.
    if (innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';
    unlockScroll = () => { root.style.overflow = oldOverflow; root.style.scrollbarGutter = oldGutter; unlockScroll = () => {}; };
  };
  const finishClose = () => {
    dialog.close();
    unlockScroll();
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  };

  const animate = async (from: HTMLImageElement, to: HTMLImageElement, update: () => void) => {
    const rect = from.getBoundingClientRect();
    const tokens = getComputedStyle(root);
    const durationToken = tokens.getPropertyValue('--duration-slow').trim();
    const duration = parseFloat(durationToken) * (durationToken.endsWith('ms') ? 1 : 1000);
    const visible = rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
    if (!document.startViewTransition || reducedMotion.matches || !duration || !visible) { update(); return; }
    const name = `lightbox-image-${++transitionSequence}`;
    const animations: Animation[] = [];
    const fromName = from.style.viewTransitionName;
    const toName = to.style.viewTransitionName;
    clearNames = () => {
      from.style.viewTransitionName = fromName;
      to.style.viewTransitionName = toName;
      delete root.dataset.imageLightboxTransition;
      clearNames = () => {};
    };
    root.dataset.imageLightboxTransition = '';
    from.style.viewTransitionName = name;
    let applied = false;
    const apply = () => {
      if (applied || disposed) return;
      applied = true;
      from.style.viewTransitionName = fromName;
      update();
      to.style.viewTransitionName = name;
    };
    try {
      transition = document.startViewTransition(apply);
      // Handle rejection immediately, even when ready rejects first.
      const finished = transition.finished.catch(() => {});
      await transition.ready;
      if (disposed || reducedMotion.matches) transition.skipTransition();
      else {
        const target = to.getBoundingClientRect();
        const timing = { duration, easing: tokens.getPropertyValue('--ease-out-quint').trim(), fill: 'both' as FillMode };
        // Static destination dimensions; interpolate only transform and opacity.
        animations.push(root.animate([
          { transform: `translate(${rect.left}px, ${rect.top}px) scale(${rect.width / target.width}, ${rect.height / target.height})` },
          { transform: `translate(${target.left}px, ${target.top}px) scale(1)` },
        ], { ...timing, pseudoElement: `::view-transition-group(${name})` }));
        animations.push(root.animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, pseudoElement: `::view-transition-new(${name})` }));
        animations.push(root.animate([{ opacity: 1 }, { opacity: 0 }], { ...timing, pseudoElement: `::view-transition-old(${name})` }));
      }
      await finished;
    } catch {
      transition?.skipTransition();
      apply();
      await transition?.finished.catch(() => {});
    } finally { animations.forEach((animation) => animation.cancel()); transition = null; clearNames(); }
  };

  const close = async (instant = false) => {
    if (disposed) return;
    if (busy) { closeRequested = true; transition?.skipTransition(); return; }
    if (!dialog.open || !origin) return;
    busy = true;
    const bounds = origin.getBoundingClientRect();
    const offscreen = bounds.bottom <= 0 || bounds.top >= innerHeight || bounds.right <= 0 || bounds.left >= innerWidth || !origin.isConnected;
    if (instant || offscreen) finishClose();
    else await animate(enlarged, origin, finishClose);
    origin = null;
    busy = false;
    closeRequested = false;
  };
  const open = async (image: HTMLImageElement) => {
    if (busy || dialog.open || !eligible(image)) return;
    busy = true;
    origin = image;
    previousFocus = image;
    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt;
    caption.textContent = image.title || image.alt;
    caption.hidden = !caption.textContent;
    await animate(image, enlarged, () => {
      lockScroll();
      dialog.showModal();
      sizeImage();
      closeButton.focus({ preventScroll: true });
    });
    busy = false;
    if (disposed) return;
    // Load the larger source after the morph, retaining the stable aspect ratio.
    const fullSource = fullImageSource(image);
    const preload = new Image();
    preload.onload = () => { if (!disposed && dialog.open && origin === image) enlarged.src = fullSource; };
    preload.src = fullSource;
    if (closeRequested) void close(true);
  };

  article.addEventListener('click', (event) => {
    if (event.target instanceof HTMLImageElement && eligible(event.target)) void open(event.target);
  }, { signal });
  article.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target instanceof HTMLImageElement && eligible(event.target)) {
      event.preventDefault();
      void open(event.target);
    }
  }, { signal });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll<HTMLElement>(
      'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )].filter((element) => !element.hidden && element.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) {
      event.preventDefault();
      dialog.focus({ preventScroll: true });
    } else if ((event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement)))
      || (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement)))) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus({ preventScroll: true });
    }
  }, { signal });
  closeButton.addEventListener('click', () => void close(), { signal });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) void close(); }, { signal });
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); void close(); }, { signal });
  addEventListener('resize', sizeImage, { signal });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) transition?.skipTransition(); }, { signal });

  return () => {
    disposed = true;
    controller.abort();
    observer.disconnect();
    transition?.skipTransition();
    clearNames();
    if (dialog.open) dialog.close();
    unlockScroll();
    for (const image of enhanced.keys()) restoreImage(image);
  };
}
