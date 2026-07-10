/* =========================================================================
   STRS™ — Catálogo (index)
   Config en js/config.js · Datos en js/products.js
   ========================================================================= */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const euro = n => `${n}€`;
const refFor = (p, i) => (p.ref && p.ref.trim()) ? p.ref.trim() : `REF·${String(i + 1).padStart(3, '0')}`;
const STAR = '<svg class="star"><use href="#star"/></svg>';

/* --------------------------------------------------------------------- HERO */
function mountHero() {
  const media = $('[data-hero-media]');
  if (!media) return;

  if (HERO_CONFIG.mode === 'video' && !REDUCED) {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('poster', HERO_CONFIG.poster || '');
    const src = document.createElement('source');
    src.src = HERO_CONFIG.video; src.type = 'video/mp4';
    v.appendChild(src);
    v.addEventListener('error', () => { media.querySelector('video')?.remove(); mountHeroImage(media); });
    media.appendChild(v);
  } else {
    mountHeroImage(media);
  }
}
function mountHeroImage(media) {
  if (!HERO_CONFIG.image) return; // se queda el placeholder gráfico
  const img = new Image();
  img.alt = '';
  img.onerror = () => img.remove();
  img.src = HERO_CONFIG.image;
  media.appendChild(img);
}

/* -------------------------------------------------- CATÁLOGO (solo enlaces) */
function renderCatalog() {
  const grid = $('[data-grid]');
  const count = $('[data-catalog-count]');
  if (!grid) return;

  count.textContent = `${String(PRODUCTS.length).padStart(2, '0')} REFS`;

  grid.innerHTML = PRODUCTS.map((p, i) => {
    const ref = refFor(p, i);
    const cover = (p.images && p.images[0])
      ? `<img src="${p.images[0]}" alt="${p.name} · STRS Starstreets" loading="lazy" decoding="async" />`
      : `<span class="card__ph">SIN FOTO · ${ref}</span>`;
    const flag = p.soldOut ? `<span class="card__flag">Agotado</span>` : '';
    const sizes = p.sizes.map(s => `<span class="size">${s}</span>`).join('');

    return `
      <a class="card reveal${p.soldOut ? ' card--sold' : ''}"
         href="producto.html?p=${i}"
         aria-label="${p.name} — ver producto"
         style="transition-delay:${Math.min(i * 60, 300)}ms">
        <div class="card__media">
          <span class="card__ref">${ref}</span>
          ${flag}
          ${cover}
          <svg class="star card__star"><use href="#star"/></svg>
        </div>
        <div class="card__body">
          <h3 class="card__name">${p.name}</h3>
          <div class="card__meta">
            <span class="card__price">${euro(p.price)}</span>
            <span class="card__view">Ver <span aria-hidden="true">→</span></span>
          </div>
          <div class="card__sizes">${sizes}</div>
        </div>
      </a>`;
  }).join('');

  observeReveals();
}

/* ----------------------------------------------------------- MARQUEE ROBUSTO
   Bug clásico: si una copia del contenido es más estrecha que la pantalla,
   al desplazar aparece hueco en blanco. Solución: clonar el grupo hasta cubrir
   de sobra el ancho visible, y animar translateX EXACTAMENTE el ancho de UN
   grupo (medido en px), de modo que el bucle sea perfectamente continuo. */
function initMarquee() {
  const track = $('[data-marquee]');
  if (!track || REDUCED) return;

  const group = track.querySelector('.marquee__group');
  if (!group) return;

  const groupWidth = group.getBoundingClientRect().width;
  if (!groupWidth) return;

  // Nº de copias para cubrir la pantalla + 1 grupo extra de margen de bucle
  const needed = Math.ceil(window.innerWidth / groupWidth) + 1;
  for (let n = track.children.length; n < needed; n++) {
    track.appendChild(group.cloneNode(true));
  }

  // Desplazamiento = ancho de un grupo. Velocidad constante (~90px/s).
  track.style.setProperty('--marquee-w', `${groupWidth}px`);
  track.style.setProperty('--marquee-dur', `${(groupWidth / 90).toFixed(1)}s`);
  track.classList.add('is-running');
}
// Recalcula si cambia el ancho (rotar el móvil, redimensionar)
let marqueeRAF;
window.addEventListener('resize', () => {
  cancelAnimationFrame(marqueeRAF);
  marqueeRAF = requestAnimationFrame(() => {
    const track = $('[data-marquee]');
    if (!track) return;
    // Deja un solo grupo y vuelve a montar
    const first = track.querySelector('.marquee__group');
    track.querySelectorAll('.marquee__group').forEach((g, i) => { if (i > 0) g.remove(); });
    track.classList.remove('is-running');
    if (first) initMarquee();
  });
});

/* --------------------------------------------------- REVEAL AL HACER SCROLL */
let revealObserver;
function observeReveals() {
  if (REDUCED) { $$('.reveal').forEach(el => el.classList.add('is-in')); return; }
  revealObserver ||= new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); revealObserver.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal:not(.is-in)').forEach(el => revealObserver.observe(el));
}

/* --------------------------------------------------------------- ARRANQUE */
mountHero();
renderCatalog();
observeReveals();
// El marquee se mide tras cargar las fuentes (afectan al ancho del texto)
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(initMarquee);
} else {
  window.addEventListener('load', initMarquee);
}
