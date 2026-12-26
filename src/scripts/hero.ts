function drawScan(image: HTMLImageElement, canvas: HTMLCanvasElement, letters: string) {
  const ctx = canvas.getContext('2d');
  const width = image.clientWidth;
  const height = image.clientHeight;
  if (!ctx || !width || !height) return false;

  // Sample one pixel per glyph, following the artwork's 72% horizontal crop on phones.
  const step = Math.max(8, Math.round(width / 150));
  const cols = Math.ceil(width / step);
  const rows = Math.ceil(height / step);
  const { naturalWidth: w, naturalHeight: h } = image;
  const crop = innerWidth <= 680 ? Math.min(w, h * width / height) : w;
  canvas.width = cols;
  canvas.height = rows;
  ctx.drawImage(image, (w - crop) * .72, 0, crop, h, 0, 0, cols, rows);
  const pixels = ctx.getImageData(0, 0, cols, rows).data;

  const scale = Math.min(devicePixelRatio, 2, 4096 / Math.max(width, height));
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  ctx.fillStyle = '#040728';
  ctx.fillRect(0, 0, width, height);
  ctx.font = `600 ${step * 1.07}px monospace`;
  for (let i = 0; i < cols * rows; i++) {
    const offset = 4 * i;
    const red = Math.round(1.3 * pixels[offset] + 10);
    const green = Math.round(1.4 * pixels[offset + 1] + 8);
    ctx.fillStyle = `rgb(${red},${green},${pixels[offset + 2] + 8})`;
    ctx.fillText(letters[i % letters.length], (i % cols) * step, (Math.floor(i / cols) + 1) * step);
  }
  return true;
}

document.addEventListener('astro:page-load', () => {
  const hero = document.querySelector<HTMLElement>('section#about');
  if (!hero) return;
  const light = hero.querySelector<HTMLElement>('.light')!;
  const image = light.querySelector('img')!;
  const canvas = light.querySelector('canvas')!;
  const toggle = hero.querySelector<HTMLButtonElement>('.scan')!;
  const letters = hero.querySelector('h1')!.textContent!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  hero.onpointermove = (event) => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const rect = hero.getBoundingClientRect();
    light.style.setProperty('--mx', `${(.5 - (event.clientX - rect.x) / rect.width) * 8}%`);
    light.style.setProperty('--my', `${(.5 - (event.clientY - rect.y) / rect.height) * 8}%`);
  };

  if (image.naturalWidth) toggle.hidden = false;
  else image.onload = () => { toggle.hidden = false; };

  const observer = new ResizeObserver(() => {
    if (toggle.ariaPressed === 'true') drawScan(image, canvas, letters);
  });
  observer.observe(image);
  toggle.onclick = () => {
    const enable = toggle.ariaPressed !== 'true';
    if (enable && !drawScan(image, canvas, letters)) {
      toggle.hidden = true;
      return;
    }
    toggle.ariaPressed = String(enable);
  };
  document.addEventListener('astro:before-swap', () => {
    observer.disconnect();
    canvas.width = canvas.height = 0;
  }, { once: true });
});
