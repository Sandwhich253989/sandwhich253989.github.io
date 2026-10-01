import { filterCards, type SearchableCard } from '../lib/search';

interface CardRecord {
  element: HTMLElement;
  card: SearchableCard;
}

interface InstalledIndex {
  records: WeakMap<HTMLElement, CardRecord[]>;
  dispose: () => void;
}

// Keeping the master nodes outside each binding preserves detached cards on a
// repeated page-load event, including their original Astro morph names.
const browser = window as Window & { __contentIndexMotion?: InstalledIndex };
const masterRecords = browser.__contentIndexMotion?.records ?? new WeakMap<HTMLElement, CardRecord[]>();
browser.__contentIndexMotion?.dispose();
let cleanups: Array<() => void> = [];

function cleanupPage() {
  cleanups.forEach((cleanup) => cleanup());
  cleanups = [];
}

function initializeIndexes() {
  cleanupPage();
  document.querySelectorAll<HTMLElement>('[data-content-index]').forEach((root) => {
    const controls = root.querySelector<HTMLElement>('[data-controls]');
    const grid = root.querySelector<HTMLElement>('.cards');
    if (!controls || !grid) return;

    const controller = new AbortController();
    const { signal } = controller;
    const input = root.querySelector<HTMLInputElement>('[data-search]')!;
    const tagButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-tag]')];
    const resultText = root.querySelector<HTMLElement>('[data-results]')!;
    const clearButton = root.querySelector<HTMLButtonElement>('[data-clear]')!;
    const noResults = root.querySelector<HTMLElement>('[data-no-results]')!;
    const itemName = root.dataset.itemName ?? 'item';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let records = masterRecords.get(root);
    if (!records) {
      records = [...grid.querySelectorAll<HTMLElement>('[data-index-item]')].map((element) => ({
        element,
        card: JSON.parse(element.dataset.card ?? '{}') as SearchableCard,
      }));
      masterRecords.set(root, records);
    }
    const originals = records;
    const animations = new Set<Animation>();
    const ghosts = new Set<HTMLElement>();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let selectedTag = '';
    let matching = new Set<SearchableCard>();

    const cancelPending = () => {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
    };

    const cancelMotion = () => {
      animations.forEach((animation) => animation.cancel());
      animations.clear();
      ghosts.forEach((ghost) => ghost.remove());
      ghosts.clear();
    };

    const animate = (element: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions, done?: () => void) => {
      const animation = element.animate(frames, options);
      animations.add(animation);
      animation.finished.then(() => {
        animations.delete(animation);
        animation.cancel();
        done?.();
      }).catch(() => {}); // Cancellation is the normal interruption/cleanup path.
    };

    const makeGhost = (element: HTMLElement, rect: DOMRect, origin: DOMRect, opacity: string) => {
      const ghost = element.cloneNode(true) as HTMLElement;
      ghost.hidden = false;
      ghost.inert = true;
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('data-filter-ghost', '');
      // Astro names can come from scoped CSS as well as inline styles. Override
      // every descendant and remove scope attributes and IDs before insertion.
      [ghost, ...ghost.querySelectorAll<HTMLElement>('*')].forEach((node) => {
        node.removeAttribute('id');
        node.removeAttribute('data-index-item');
        node.removeAttribute('data-card');
        [...node.attributes].forEach(({ name }) => {
          if (name.startsWith('data-astro-transition-')) node.removeAttribute(name);
        });
        node.style.setProperty('view-transition-name', 'none', 'important');
      });
      Object.assign(ghost.style, {
        position: 'absolute',
        left: `${rect.left - origin.left}px`,
        top: `${rect.top - origin.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        margin: '0',
        pointerEvents: 'none',
        opacity,
      });
      ghosts.add(ghost);
      grid.append(ghost);
      return ghost;
    };

    const renderGrid = (allowMotion: boolean) => {
      cancelPending();
      const styles = getComputedStyle(root);
      const durationToken = styles.getPropertyValue('--duration-base').trim();
      const duration = parseFloat(durationToken) * (durationToken.endsWith('ms') ? 1 : 1000);
      const easing = styles.getPropertyValue('--ease-out-quint').trim();
      const shouldAnimate = allowMotion && !reducedMotion.matches && originals.length <= 50
        && Number.isFinite(duration) && duration > 0 && Boolean(easing) && typeof grid.animate === 'function';
      const before = new Map<HTMLElement, { rect: DOMRect; opacity: string }>();
      if (shouldAnimate) {
        originals.forEach(({ element }) => {
          if (element.parentElement === grid && !element.hidden) {
            before.set(element, { rect: element.getBoundingClientRect(), opacity: getComputedStyle(element).opacity });
          }
        });
      }
      cancelMotion();

      // Reuse the same originals in master order. Removed cards live only in the
      // retained records; only inert, unnamed visual ghosts remain briefly.
      const next = originals.filter(({ card }) => matching.has(card));
      originals.forEach(({ element, card }) => { element.hidden = !matching.has(card); });
      grid.replaceChildren(...next.map(({ element }) => element));
      const emptyWasHidden = noResults.hidden;
      noResults.hidden = next.length > 0;
      if (!shouldAnimate) return;

      const options = { duration, easing, fill: 'both' as FillMode };
      const origin = grid.getBoundingClientRect();
      before.forEach(({ rect, opacity }, element) => {
        if (!next.some((record) => record.element === element)) {
          const ghost = makeGhost(element, rect, origin, opacity);
          animate(ghost, [{ opacity }, { opacity: 0 }], options, () => {
            ghost.remove();
            ghosts.delete(ghost);
          });
        }
      });
      next.forEach(({ element }) => {
        const previous = before.get(element);
        if (previous) {
          const after = element.getBoundingClientRect();
          const x = previous.rect.left - after.left;
          const y = previous.rect.top - after.top;
          if (x || y || previous.opacity !== '1') {
            animate(element, [
              { transform: `translate(${x}px, ${y}px)`, opacity: previous.opacity },
              { transform: 'translate(0, 0)', opacity: 1 },
            ], options);
          }
        } else {
          animate(element, [{ opacity: 0 }, { opacity: 1 }], options);
        }
      });
      if (next.length === 0 && emptyWasHidden) {
        animate(noResults, [{ opacity: 0 }, { opacity: 1 }], options);
      }
    };

    const computeResults = () => {
      matching = new Set(filterCards(originals.map(({ card }) => card), { query: input.value, tag: selectedTag }));
      tagButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.tag === selectedTag)));
      resultText.textContent = `${matching.size} of ${originals.length} ${itemName}${originals.length === 1 ? '' : 's'}`;
      clearButton.hidden = !input.value && !selectedTag;
    };

    const writeUrl = (replace: boolean) => {
      const url = new URL(window.location.href);
      if (input.value.trim()) url.searchParams.set('q', input.value.trim());
      else url.searchParams.delete('q');
      if (selectedTag) url.searchParams.set('tag', selectedTag);
      else url.searchParams.delete('tag');
      window.history[replace ? 'replaceState' : 'pushState'](null, '', url);
    };

    const restoreUrl = (allowMotion: boolean) => {
      cancelPending();
      const params = new URL(window.location.href).searchParams;
      input.value = params.get('q') ?? '';
      selectedTag = params.get('tag') ?? '';
      computeResults();
      renderGrid(allowMotion);
    };

    const clearFilters = () => {
      cancelPending();
      input.value = '';
      selectedTag = '';
      writeUrl(false);
      computeResults();
      renderGrid(true);
      input.focus();
    };

    controls.hidden = false;
    root.querySelector<HTMLElement>('[data-scope]')!.hidden = false;
    restoreUrl(false);
    input.addEventListener('input', () => {
      cancelPending();
      writeUrl(true);
      computeResults();
      if (reducedMotion.matches) renderGrid(false);
      else timer = setTimeout(() => renderGrid(true), 120);
    }, { signal });
    tagButtons.forEach((button) => button.addEventListener('click', () => {
      cancelPending();
      selectedTag = button.dataset.tag ?? '';
      writeUrl(false);
      computeResults();
      renderGrid(true);
    }, { signal }));
    clearButton.addEventListener('click', clearFilters, { signal });
    root.querySelector('[data-empty-clear]')?.addEventListener('click', clearFilters, { signal });
    window.addEventListener('popstate', () => restoreUrl(true), { signal });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) renderGrid(false);
    }, { signal });
    cleanups.push(() => {
      controller.abort();
      cancelPending();
      cancelMotion();
    });
  });
}

initializeIndexes();
document.addEventListener('astro:page-load', initializeIndexes);
document.addEventListener('astro:before-swap', cleanupPage);
browser.__contentIndexMotion = {
  records: masterRecords,
  dispose: () => {
    cleanupPage();
    document.removeEventListener('astro:page-load', initializeIndexes);
    document.removeEventListener('astro:before-swap', cleanupPage);
  },
};
