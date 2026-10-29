// Scrollspy adapted from Astro Starlight's `starlight-toc` implementation.
// Copyright (c) 2023-present Starlight contributors; used under the MIT License.
// https://github.com/withastro/starlight

type TocEntry = {
  id: string;
  heading: HTMLElement;
  links: HTMLAnchorElement[];
  desktopLink?: HTMLAnchorElement;
};

const noop = () => {};

function getLinkId(link: HTMLAnchorElement): string {
  const rawId = link.hash.slice(1);
  try {
    return decodeURIComponent(rawId);
  } catch {
    return rawId;
  }
}

function isVisible(element: HTMLElement): boolean {
  const style = getComputedStyle(element);
  return style.display !== 'none' && style.visibility !== 'hidden';
}

function jumpToHeading(heading: HTMLElement): void {
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  try {
    heading.scrollIntoView({ behavior, block: 'start', inline: 'nearest' });
  } catch {
    heading.scrollIntoView({ block: 'start', inline: 'nearest' });
  }
}

function keepLinkVisible(link: HTMLAnchorElement, container: HTMLElement): void {
  const linkRect = link.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  const topOverflow = linkRect.top - containerRect.top;
  const bottomOverflow = linkRect.bottom - containerRect.bottom;

  if (topOverflow < 0) container.scrollTop += topOverflow;
  else if (bottomOverflow > 0) container.scrollTop += bottomOverflow;
}

export function setupArticleToc(): () => void {
  const article = document.querySelector<HTMLElement>('.article-prose');
  const desktopToc = document.querySelector<HTMLElement>('.article-toc');
  const mobileToc = document.querySelector<HTMLElement>('.article-toc-mobile');
  const containers = [desktopToc, mobileToc].filter((element): element is HTMLElement => element !== null);
  if (!article || !containers.length) return noop;

  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(
    '.article-toc a[href^="#"], .article-toc-mobile a[href^="#"]',
  ));
  const entriesById = new Map<string, TocEntry>();
  for (const link of links) {
    const id = getLinkId(link);
    const heading = document.getElementById(id);
    if (!id || !heading || !article.contains(heading)) continue;
    const entry = entriesById.get(id) ?? { id, heading, links: [] };
    entry.links.push(link);
    if (desktopToc?.contains(link)) entry.desktopLink = link;
    entriesById.set(id, entry);
  }
  const entries = [...entriesById.values()];
  if (!entries.length) return noop;

  const desktopNav = desktopToc?.querySelector<HTMLElement>('nav');
  const desktopList = desktopNav?.querySelector<HTMLOListElement>('ol');
  const header = document.querySelector<HTMLElement>('.site-header');
  const addedTabIndexes = new Set<HTMLElement>();
  let activeId = '';
  let frame = 0;
  let disposed = false;
  let intersectionObserver: IntersectionObserver | undefined;
  let resizeObserver: ResizeObserver | undefined;

  const hasVisibleToc = () => containers.some(isVisible);
  const markerOffset = () => (header?.getBoundingClientRect().height ?? 0) + 24;

  const setActive = (entry: TocEntry, keepVisible = true) => {
    if (entry.id !== activeId) {
      activeId = entry.id;
      for (const link of links) {
        if (getLinkId(link) === activeId) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }

    if (desktopToc && desktopNav && desktopList && isVisible(desktopToc) && entry.desktopLink) {
      if (keepVisible) keepLinkVisible(entry.desktopLink, desktopNav);
      const linkRect = entry.desktopLink.getBoundingClientRect();
      const listRect = desktopList.getBoundingClientRect();
      const linkHeight = Math.max(1, linkRect.height);
      desktopList.style.setProperty('--toc-indicator-y', `${linkRect.top - listRect.top}px`);
      desktopList.style.setProperty('--toc-indicator-scale', `${linkHeight}`);
      desktopList.style.setProperty('--toc-indicator-top', `${linkRect.top - listRect.top}px`);
      desktopList.style.setProperty('--toc-indicator-height', `${linkHeight}px`);
      desktopNav.dataset.active = '';
    } else {
      desktopNav?.removeAttribute('data-active');
    }
  };

  const update = () => {
    frame = 0;
    if (disposed || !hasVisibleToc()) return;

    const marker = markerOffset() + 16;
    let current = entries[0];
    for (const entry of entries) {
      if (entry.heading.getBoundingClientRect().top <= marker) current = entry;
      else break;
    }
    const scrollY = window.scrollY || window.pageYOffset;
    if (scrollY > 0 && window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      current = entries[entries.length - 1];
    } else if (document.documentElement.scrollHeight <= window.innerHeight + 2 && window.location.hash) {
      const rawHashId = window.location.hash.slice(1);
      let hashId = rawHashId;
      try {
        hashId = decodeURIComponent(rawHashId);
      } catch {
        // Keep the raw fragment when a URL contains malformed percent encoding.
      }
      const hashEntry = entries.find((entry) => entry.id === hashId);
      if (hashEntry) current = hashEntry;
    }
    setActive(current);
  };

  const schedule = () => {
    if (disposed || frame) return;
    frame = requestAnimationFrame(update);
  };

  const getRootMargin = () => {
    const top = markerOffset();
    const bottom = Math.max(0, window.innerHeight - top - 32);
    return `-${top}px 0px -${bottom}px 0px`;
  };

  const stopObservers = () => {
    intersectionObserver?.disconnect();
    resizeObserver?.disconnect();
    intersectionObserver = undefined;
    resizeObserver = undefined;
  };

  const startObservers = () => {
    if (!hasVisibleToc()) {
      stopObservers();
      return;
    }
    if (!intersectionObserver && 'IntersectionObserver' in window) {
      intersectionObserver = new IntersectionObserver(() => schedule(), { rootMargin: getRootMargin() });
      for (const entry of entries) intersectionObserver.observe(entry.heading);
    }
    if (!resizeObserver && 'ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => schedule());
      resizeObserver.observe(article);
      if (desktopNav) resizeObserver.observe(desktopNav);
      if (header) resizeObserver.observe(header);
    }
  };

  const refreshObservers = () => {
    if (hasVisibleToc()) startObservers();
    else stopObservers();
  };

  const handleResize = () => {
    intersectionObserver?.disconnect();
    intersectionObserver = undefined;
    refreshObservers();
    schedule();
  };

  const handleClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>('.article-toc a[href^="#"], .article-toc-mobile a[href^="#"]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const entry = entries.find((candidate) => candidate.links.includes(link));
    if (!entry) return;

    event.preventDefault();
    setActive(entry);
    if (!entry.heading.hasAttribute('tabindex')) {
      entry.heading.setAttribute('tabindex', '-1');
      addedTabIndexes.add(entry.heading);
    }
    jumpToHeading(entry.heading);
    entry.heading.focus({ preventScroll: true });
    if (window.location.hash !== link.hash) history.pushState(null, '', link.hash);
    schedule();
  };

  // Capture explicit TOC activation before ClientRouter's document click handler.
  document.addEventListener('click', handleClick, true);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', handleResize);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('popstate', schedule);
  document.fonts?.ready.then(schedule).catch(noop);
  refreshObservers();
  update();

  return () => {
    disposed = true;
    stopObservers();
    document.removeEventListener('click', handleClick, true);
    for (const heading of addedTabIndexes) {
      if (heading.getAttribute('tabindex') === '-1') heading.removeAttribute('tabindex');
    }
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('hashchange', schedule);
    window.removeEventListener('popstate', schedule);
    if (frame) cancelAnimationFrame(frame);
  };
}
