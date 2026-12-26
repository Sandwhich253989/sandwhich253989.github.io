import { archiveResults, archiveUrl, normalize, readArchive, type ArchiveState, type SearchableCard } from '../lib/search';

function initializeArchive() {
  const root = document.querySelector<HTMLElement>('main.writing:not([data-ready])');
  if (!root) return;
  const input = root.querySelector('input');
  if (!input) return;

  const sort = root.querySelector('select')!;
  const views = root.querySelectorAll<HTMLButtonElement>('[data-view]');
  const filters = root.querySelectorAll<HTMLButtonElement>('.filters button');
  const status = root.querySelector<HTMLElement>('[role=status]')!;
  const feedback = root.querySelector<HTMLElement>('.feedback')!;
  const entries = root.querySelector<HTMLElement>('.entries')!;
  const detail = root.querySelector<HTMLElement>('#detail')!;
  const stories = detail.querySelectorAll<HTMLAnchorElement>('.story');
  const cards = [...entries.querySelectorAll('button')].map((button, i) => ({
    ...JSON.parse(button.dataset.card!) as SearchableCard & { href: string; displayTitle: string },
    button,
    link: stories[i],
  }));
  const state = readArchive(new URL(location.href), history.state?.writingSelection);
  input.value = state.query;
  sort.value = state.sort;
  root.dataset.ready = '';

  // Keep horizontally scrolling filters and titles in view without moving the page.
  function reveal(button: HTMLElement) {
    const strip = button.parentElement!;
    if (strip.scrollWidth <= strip.clientWidth) return;
    const left = button.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    if (left < 0 || left + button.offsetWidth > strip.clientWidth) {
      strip.scrollLeft += left - (strip.clientWidth - button.offsetWidth) / 2;
    }
  }

  function show(parent: HTMLElement, nodes: HTMLElement[]) {
    if (parent.children.length !== nodes.length || nodes.some((node, i) => node !== parent.children[i])) {
      parent.replaceChildren(...nodes);
    }
  }

  const render = (push = false) => {
    const { matches, selected } = archiveResults(cards, state);
    const index = state.view === 'index';
    state.selected = selected?.href;
    root.dataset.layout = state.view;
    for (const button of views) button.ariaPressed = String(button.dataset.view === state.view);
    for (const button of filters) {
      const active = state.os
        ? normalize(button.dataset.os ?? '') === normalize(state.os)
        : button.dataset.tag !== undefined && normalize(button.dataset.tag) === normalize(state.tag);
      button.ariaPressed = String(active);
      if (active) reveal(button);
    }

    const filtered = !!(state.query || state.tag || state.os);
    status.textContent = `${matches.length} of ${cards.length} ${root.dataset.kind === 'blog' ? 'blog posts' : 'writeups'}`;
    feedback.hidden = !filtered;
    feedback.querySelector('span')!.hidden = !!matches.length;
    detail.hidden = entries.hidden = !matches.length;
    for (const card of cards) {
      card.button.ariaPressed = String(card === selected);
      card.link.classList.toggle('preview', index && card === selected);
    }
    show(entries, matches.map(card => card.button));
    show(detail, index && selected ? [selected.link] : matches.map(card => card.link));
    if (index && selected) reveal(selected.button);

    const url = archiveUrl(new URL(location.href), state);
    for (const link of document.querySelectorAll<HTMLAnchorElement>('.collections a, #shelf a')) {
      const other = new URL(link.pathname, url);
      other.search = archiveUrl(url, { ...state, query: '', tag: '', os: '' }).search;
      link.href = link.hasAttribute('aria-current') ? url.href : other.href;
    }
    const data = { ...history.state, writingSelection: state.selected };
    history[push && url.href !== location.href ? 'pushState' : 'replaceState'](data, '', url);
  };

  input.addEventListener('input', () => {
    state.query = input.value;
    render();
  });
  sort.addEventListener('change', () => {
    state.sort = sort.value as ArchiveState['sort'];
    render(true);
  });
  for (const button of views) button.addEventListener('click', () => {
    state.view = button.dataset.view as ArchiveState['view'];
    render(true);
  });
  for (const button of filters) button.addEventListener('click', () => {
    state.os = button.dataset.os;
    state.tag = button.dataset.tag ?? '';
    render(true);
  });
  feedback.querySelector('button')!.addEventListener('click', () => {
    input.value = state.query = state.tag = state.os = '';
    render(true);
    input.focus();
  });
  for (const card of cards) {
    card.button.addEventListener('click', () => {
      state.selected = card.href;
      render();
    });
    card.link.addEventListener('click', () => {
      history.replaceState({ ...history.state, writingSelection: card.href }, '');
    });
  }

  const controller = new AbortController();
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.matches('input,textarea,select'))) return;
    event.preventDefault();
    input.focus();
    input.select();
  }, { signal: controller.signal });
  window.addEventListener('resize', () => {
    const selected = entries.querySelector<HTMLButtonElement>('[aria-pressed=true]');
    if (selected) reveal(selected);
  }, { signal: controller.signal });
  document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
  render();
}

// Astro handles history traversal. Restore the incoming selection before the transition snapshot.
document.addEventListener('astro:after-swap', initializeArchive);
initializeArchive();
