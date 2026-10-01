const spotlightKey = Symbol.for('portfolio.cardSpotlight.listener');
const runtime = window as unknown as Record<symbol, boolean>;

if (!runtime[spotlightKey]) {
  runtime[spotlightKey] = true;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pendingFrame = 0;
  let latestCard: HTMLElement | null = null;
  let latestX = 0;
  let latestY = 0;

  document.addEventListener('pointermove', (event) => {
    if (!finePointer.matches || reducedMotion.matches || !(event.target instanceof Element)) return;

    const card = event.target.closest<HTMLElement>('[data-spotlight]');
    if (!card) return;

    latestCard = card;
    latestX = event.clientX;
    latestY = event.clientY;
    if (pendingFrame) return;

    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      if (!latestCard?.isConnected) return;
      const bounds = latestCard.getBoundingClientRect();
      latestCard.style.setProperty('--mx', `${latestX - bounds.left}px`);
      latestCard.style.setProperty('--my', `${latestY - bounds.top}px`);
    });
  }, { passive: true });
}
