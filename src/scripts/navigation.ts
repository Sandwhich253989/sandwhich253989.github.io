document.addEventListener('astro:page-load', () => {
  const header = document.querySelector<HTMLElement>('.site-header')!;
  const nav = header.querySelector('nav')!;
  const trigger = nav.querySelector<HTMLButtonElement>('#library')!;
  const shelf = nav.querySelector<HTMLElement>('#shelf')!;
  const root = document.documentElement;
  const controller = new AbortController();
  const { signal } = controller;
  const sections = header.classList.contains('portfolio')
    ? ['about', 'certificates', 'work', 'featured'].map(id => document.getElementById(id))
    : [];
  const items = [...nav.querySelectorAll<HTMLElement>(':scope > a:not(.fallback)'), trigger];
  let current = nav.querySelector<HTMLElement>(':scope > [aria-current]');
  let turn = scrollY;

  function measure() {
    if (current) {
      nav.style.setProperty('--active-x', current.offsetLeft + 'px');
      nav.style.setProperty('--active-width', current.offsetWidth + 'px');
    }
    nav.style.setProperty('--extra', (shelf.inert ? 0 : shelf.offsetHeight) + 'px');
    if (sections[0]) root.style.setProperty('--nav-size', header.offsetHeight + 'px');
  }

  function disclose(open: boolean) {
    if (open !== shelf.inert) return;
    trigger.setAttribute('aria-expanded', String(open));
    shelf.inert = !open;
    nav.classList.toggle('is-open', open);
    measure();
  }

  trigger.addEventListener('click', () => disclose(shelf.inert), { signal });
  nav.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' && event.target === trigger) {
      event.preventDefault();
      disclose(true);
      shelf.querySelector('a')!.focus();
    } else if (event.key === 'Escape' && !shelf.inert) {
      disclose(false);
      trigger.focus();
    }
  }, { signal });
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target as Node)) disclose(false);
  }, { signal });
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget as Node)) disclose(false);
  }, { signal });
  nav.addEventListener('click', event => {
    if ((event.target as Element).closest('a')) disclose(false);
  }, { signal });

  function reveal() {
    header.classList.remove('away');
    turn = scrollY;
  }

  function update() {
    const y = Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight));
    header.classList.toggle('traveling', y > 80);
    if (y < Math.min(300, innerHeight * .42) || !shelf.inert || header.matches(':has(:focus-visible)')) {
      reveal();
    } else if (header.classList.contains('away')) {
      turn = Math.max(turn, y);
      if (turn - y >= 12) reveal();
    } else {
      turn = Math.min(turn, y);
      if (y - turn >= 40) {
        header.classList.add('away');
        turn = y;
      }
    }

    if (!sections[0]) return;
    let index = 0;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top < innerHeight * .38) index = i;
    });
    if (y + innerHeight >= root.scrollHeight - 5) index = items.length - 1;
    if (items[index] === current) return;
    current?.removeAttribute('aria-current');
    current = items[index];
    current.setAttribute('aria-current', 'location');
    measure();
  }

  if (!header.classList.contains('archive')) {
    header.addEventListener('focusin', reveal, { signal });
    window.addEventListener('scroll', update, { passive: true, signal });
    update();
  }
  const observer = new ResizeObserver(measure);
  observer.observe(header);
  observer.observe(nav);
  observer.observe(shelf);
  for (const item of items) observer.observe(item);
  measure();
  nav.classList.add('ready');
  document.addEventListener('astro:before-swap', () => {
    controller.abort();
    observer.disconnect();
  }, { once: true });
});
