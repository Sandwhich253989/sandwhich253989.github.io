// Scrollspy adapted from Astro Starlight's `starlight-toc` implementation.
// Copyright (c) 2023-present Starlight contributors; used under the MIT License.
// https://github.com/withastro/starlight

function watchTable(table: HTMLTableElement, index: number) {
  const scroller = document.createElement('div');
  scroller.className = 'article-table-scroll';
  const hint = document.createElement('p');
  hint.className = 'article-table-hint';
  hint.textContent = 'Scroll sideways to see more columns';
  hint.id = `article-table-hint-${index}`;
  hint.hidden = true;
  table.before(hint, scroller);
  scroller.append(table);

  const update = () => {
    hint.hidden = scroller.scrollWidth <= scroller.clientWidth + 1;
    if (hint.hidden) {
      for (const key of ['tabindex', 'role', 'aria-label', 'aria-describedby']) scroller.removeAttribute(key);
    } else {
      scroller.tabIndex = 0;
      scroller.setAttribute('role', 'region');
      scroller.setAttribute('aria-label', 'Horizontally scrollable table');
      scroller.setAttribute('aria-describedby', hint.id);
    }
  };
  // Toggling the hint changes the article height. Apply it after resize delivery.
  let frame = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  });
  observer.observe(scroller);
  observer.observe(table);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}

export function setupArticleToc() {
  const article = document.querySelector<HTMLElement>('.article-prose');
  const rail = document.querySelector<HTMLElement>('.article-toc');
  const meter = document.querySelector<HTMLProgressElement>('.reading-progress');
  if (!article || !rail || !meter) return;

  const controller = new AbortController();
  const { signal } = controller;
  const menu = rail.querySelector<HTMLElement>('.contents');
  const jump = rail.querySelector<HTMLButtonElement>('.jump');
  const nav = rail.querySelector('nav');
  const sizes = rail.querySelector<HTMLElement>('.sizes')!;
  const [minus, reset, plus] = sizes.querySelectorAll('button');
  let active: HTMLAnchorElement | undefined;
  const entries = [...rail.querySelectorAll<HTMLAnchorElement>('a')].flatMap((link) => {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!heading || !article.contains(heading)) return [];
    heading.tabIndex = -1;
    // Leave URL changes and scroll restoration to Astro's same-page navigation.
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      heading.focus({ preventScroll: true });
    }, { signal });
    return [{ link, heading }];
  });

  const close = () => {
    if (jump?.getAttribute('aria-expanded') === 'true') jump.setAttribute('aria-expanded', 'false');
  };
  jump?.addEventListener('click', () => {
    jump.setAttribute('aria-expanded', String(jump.getAttribute('aria-expanded') !== 'true'));
    if (nav && active && nav.clientHeight) nav.scrollTop = active.offsetTop - nav.clientHeight / 2;
  }, { signal });
  menu?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && jump?.getAttribute('aria-expanded') === 'true') {
      close();
      jump.focus({ preventScroll: true });
    }
  }, { signal });
  for (const type of ['pointerdown', 'focusin']) {
    document.addEventListener(type, (event) => {
      if (event.target instanceof Node && !menu?.contains(event.target)) close();
    }, { signal });
  }

  const readingLine = () => jump?.offsetHeight ? 165 : 100;
  let scale = 100;
  const resizeText = (next: number) => {
    const marker = readingLine();
    const anchor = [...article.children].find((block) => block.getBoundingClientRect().bottom > marker);
    const before = anchor?.getBoundingClientRect().top ?? 0;
    scale = next;
    minus.disabled = scale === 90;
    plus.disabled = scale === 130;
    reset.textContent = `${scale}%`;
    article.style.setProperty('--scale', String(scale / 100));
    if (anchor && article.getBoundingClientRect().top < 0) {
      scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
    }
  };
  minus.addEventListener('click', () => resizeText(scale - 10), { signal });
  reset.addEventListener('click', () => resizeText(100), { signal });
  plus.addEventListener('click', () => resizeText(scale + 10), { signal });
  rail.dataset.ready = '';
  sizes.hidden = meter.hidden = false;

  let frame = 0;
  const update = () => {
    frame = 0;
    const end = article.getBoundingClientRect().bottom + scrollY - innerHeight;
    meter.value = scrollY >= end - 1 ? 100 : 100 * scrollY / end;
    if (!entries.length || !nav) return;

    const marker = readingLine();
    const current = scrollY >= end - 1 ? entries.at(-1)!
      : entries.findLast(({ heading }) => heading.getBoundingClientRect().top <= marker) ?? entries[0];
    if (current.link === active) return;
    active?.removeAttribute('aria-current');
    active = current.link;
    active.setAttribute('aria-current', 'location');

    const bounds = nav.getBoundingClientRect();
    const link = active.getBoundingClientRect();
    if (link.top < bounds.top) nav.scrollTop += link.top - bounds.top;
    else if (link.bottom > bounds.bottom) nav.scrollTop += link.bottom - bounds.bottom;
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  const tables = [...article.querySelectorAll('table')].map(watchTable);
  const observer = new ResizeObserver(schedule);
  observer.observe(article);
  observer.observe(document.querySelector('.article-shell')!);
  addEventListener('scroll', schedule, { passive: true, signal });
  addEventListener('resize', schedule, { signal });
  update();

  document.addEventListener('astro:before-swap', () => {
    controller.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    tables.forEach((disconnect) => disconnect());
  }, { once: true });
}
