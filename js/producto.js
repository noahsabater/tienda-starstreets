/* =========================================================================
   STRS™ — Página de producto (carrusel + reserva)
   Config en js/config.js · Datos en js/products.js
   ========================================================================= */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const euro = n => `${n}€`;
const refFor = (p, i) => (p.ref && p.ref.trim()) ? p.ref.trim() : `REF·${String(i + 1).padStart(3, '0')}`;
const STAR = '<svg class="star"><use href="#star"/></svg>';

/* --------------------------------------------------- RESOLVER EL PRODUCTO */
function resolveProduct() {
  const params = new URLSearchParams(location.search);
  const refParam = params.get('ref');
  const pParam = params.get('p');
  let idx = -1;
  if (refParam) idx = PRODUCTS.findIndex(p => (p.ref || '').trim() === refParam);
  if (idx < 0 && pParam !== null) idx = Number(pParam);
  if (Number.isNaN(idx) || idx < 0 || idx >= PRODUCTS.length) return { idx: -1, p: null };
  return { idx, p: PRODUCTS[idx] };
}

/* --------------------------------------------------------------------- SEO
   Google ejecuta JS, así que estos datos por producto sí los indexa.
   (Los scrapers de redes NO ejecutan JS y usan las etiquetas de producto.html.) */
function absUrl(path) {
  const base = (typeof SITE_URL !== 'undefined' && SITE_URL) ? SITE_URL.replace(/\/$/, '') : location.origin;
  if (/^https?:\/\//.test(path)) return path;
  return encodeURI(`${base}/${String(path).replace(/^\//, '')}`);
}
function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}
function setCanonical(url) {
  let l = document.head.querySelector('link[rel="canonical"]');
  if (!l) { l = document.createElement('link'); l.setAttribute('rel', 'canonical'); document.head.appendChild(l); }
  l.setAttribute('href', url);
}
function setJSONLD(obj) {
  document.getElementById('ld-product')?.remove();
  const s = document.createElement('script');
  s.type = 'application/ld+json'; s.id = 'ld-product';
  s.textContent = JSON.stringify(obj);
  document.head.appendChild(s);
}
function setProductSEO(p, ref, idx) {
  const base = (typeof SITE_URL !== 'undefined' && SITE_URL) ? SITE_URL.replace(/\/$/, '') : location.origin;
  const canonical = `${base}/producto.html?p=${idx}`;
  const title = `${p.name} — STRS™ Starstreets`;
  const desc = `${p.name}. ${p.description || ''} Reserva tu talla online — Starstreets STRS™.`
    .replace(/\s+/g, ' ').trim().slice(0, 160);
  const img = absUrl((p.images && p.images[0]) ? p.images[0] : 'img/Logo sin fondo.png');

  document.title = title;
  setMeta('name', 'description', desc);
  setMeta('name', 'robots', 'index, follow');
  setCanonical(canonical);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:image', img);
  setMeta('property', 'og:url', canonical);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', desc);
  setMeta('name', 'twitter:image', img);

  setJSONLD({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: (p.description || '').trim(),
    image: img,
    sku: ref,
    brand: { '@type': 'Brand', name: 'Starstreets', alternateName: 'STRS' },
    offers: {
      '@type': 'Offer',
      price: p.price,
      priceCurrency: 'EUR',
      availability: p.soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: canonical,
    },
  });
}

/* ------------------------------------------------------------------ RENDER */
function render() {
  const grid = $('[data-product-grid]');
  const { idx, p } = resolveProduct();

  if (!p) {
    document.title = 'Producto no encontrado — STRS™ Starstreets';
    setMeta('name', 'robots', 'noindex, follow'); // no indexar URLs inválidas
    grid.innerHTML = `
      <div class="product__notfound">
        <p class="product__eyebrow">Error 404</p>
        <h1 class="product__name">Producto no encontrado</h1>
        <p class="product__desc">Puede que ya no esté disponible o el enlace sea incorrecto.</p>
        <a class="btn btn--primary" href="index.html#catalogo">Ver catálogo ${STAR}</a>
      </div>`;
    return;
  }

  const ref = refFor(p, idx);
  setProductSEO(p, ref, idx);

  grid.innerHTML = galleryHTML(p, ref) + infoHTML(p, ref);

  initCarousel();
  if (!p.soldOut) bindForm(p, ref);
  observeReveals();
}

/* --------------------------------------------------------------- GALERÍA */
function galleryHTML(p, ref) {
  const imgs = (p.images && p.images.length) ? p.images : [];
  const slides = imgs.length
    ? imgs.map((src, i) => `
        <div class="carousel__slide">
          <img src="${src}" alt="${p.name} · STRS Starstreets — foto ${i + 1}" decoding="async" ${i === 0 ? '' : 'loading="lazy"'} />
        </div>`).join('')
    : `<div class="carousel__slide carousel__slide--ph"><span>SIN FOTO · ${ref}</span></div>`;

  const multi = imgs.length > 1;
  const dots = multi
    ? `<div class="carousel__dots" data-dots>${imgs.map((_, i) =>
        `<button class="carousel__dot${i === 0 ? ' is-active' : ''}" data-dot="${i}" aria-label="Ir a la foto ${i + 1}"></button>`).join('')}</div>`
    : '';
  const arrows = multi
    ? `<button class="carousel__nav carousel__nav--prev" data-prev aria-label="Foto anterior">‹</button>
       <button class="carousel__nav carousel__nav--next" data-next aria-label="Foto siguiente">›</button>`
    : '';

  return `
    <div class="product__gallery reveal">
      <div class="carousel" data-carousel tabindex="0" aria-roledescription="carrusel" aria-label="Fotos del producto">
        <div class="carousel__viewport" data-viewport>
          <div class="carousel__track" data-track>${slides}</div>
        </div>
        ${arrows}
        ${dots}
      </div>
    </div>`;
}

/* ------------------------------------------------------------------- INFO */
function infoHTML(p, ref) {
  const region = p.soldOut
    ? `<p class="reserve-panel__title">Agotado</p>
       <p class="product__sold">Agotado por ahora. Síguenos en Instagram para enterarte del próximo drop.</p>
       <a class="btn btn--block" href="https://www.instagram.com/starstreetsks/" target="_blank" rel="noopener">Instagram ↗</a>`
    : reservationFormHTML(p);

  return `
    <div class="product__info reveal">
      <p class="product__eyebrow">${ref}</p>
      <h1 class="product__name">${p.name}</h1>
      <p class="product__price">${euro(p.price)}</p>
      <p class="product__desc">${p.description || ''}</p>
      <div class="reserve-panel" data-reserve-region>${region}</div>
    </div>`;
}

/* ---------------------------------------------------------------- CARRUSEL */
function initCarousel() {
  const carousel = $('[data-carousel]');
  if (!carousel) return;
  const track = $('[data-track]', carousel);
  const slides = $$('.carousel__slide', track);
  if (slides.length <= 1) return;

  let index = 0;
  const dots = $$('[data-dot]', carousel);

  const go = (i) => {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(${-index * 100}%)`;
    dots.forEach((d, di) => d.classList.toggle('is-active', di === index));
  };

  $('[data-prev]', carousel)?.addEventListener('click', () => go(index - 1));
  $('[data-next]', carousel)?.addEventListener('click', () => go(index + 1));
  dots.forEach(d => d.addEventListener('click', () => go(Number(d.dataset.dot))));

  // Teclado (cuando el carrusel tiene el foco)
  carousel.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); go(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
  });

  // Swipe táctil
  let startX = 0, dragging = false;
  const vp = $('[data-viewport]', carousel);
  vp.addEventListener('touchstart', e => { startX = e.touches[0].clientX; dragging = true; }, { passive: true });
  vp.addEventListener('touchend', e => {
    if (!dragging) return;
    dragging = false;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

/* -------------------------------------------------------- FORM DE RESERVA */
function reservationFormHTML(p) {
  const sizes = p.sizes.map(s => `<button type="button" class="size-btn" data-size="${s}" aria-pressed="false">${s}</button>`).join('');
  return `
    <p class="reserve-panel__title">Reservar</p>
    <form class="form" novalidate data-form>
      <p class="form__alert" data-alert></p>

      <div class="field" data-wrap="nombre">
        <label class="field__label" for="nombre">Nombre</label>
        <input class="field__input" id="nombre" name="nombre" type="text" autocomplete="name" placeholder="Tu nombre" required />
        <span class="field__error">Escribe tu nombre.</span>
      </div>

      <div class="field" data-wrap="telefono">
        <label class="field__label" for="telefono">Teléfono</label>
        <input class="field__input" id="telefono" name="telefono" type="tel" inputmode="tel" autocomplete="tel" placeholder="600 000 000" required />
        <span class="field__error">Introduce un teléfono válido (9 dígitos).</span>
      </div>

      <div class="field" data-wrap="talla">
        <label class="field__label">Elige tu talla</label>
        <div class="sizes" role="group" aria-label="Elige talla">${sizes}</div>
        <input type="hidden" name="talla" id="talla" required />
        <span class="field__error">Elige una talla.</span>
      </div>

      <button class="btn btn--primary btn--block submit" type="submit">
        <span class="btn__label">Reservar ${STAR}</span>
        <span class="loader" aria-hidden="true">${STAR}${STAR}${STAR}</span>
      </button>

      <p class="form__note">
        Esto <b>no es una compra</b>. Es una reserva: te contactamos por
        teléfono para cerrar recogida o envío en la zona.
      </p>
    </form>`;
}

function bindForm(p, ref) {
  const region = $('[data-reserve-region]');
  const form = $('[data-form]', region);
  if (!form) return;
  const tallaInput = $('#talla', form);
  const alert = $('[data-alert]', form);

  $$('.size-btn', form).forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.size-btn', form).forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      tallaInput.value = btn.dataset.size;
      $('[data-wrap="talla"]', form)?.classList.remove('has-error');
    });
  });

  ['nombre', 'telefono'].forEach(id =>
    $('#' + id, form).addEventListener('input', e => e.target.closest('.field').classList.remove('has-error'))
  );

  form.addEventListener('submit', async e => {
    e.preventDefault();
    alert.classList.remove('is-visible');

    const nombre = $('#nombre', form).value.trim();
    const telefono = $('#telefono', form).value.trim();
    const talla = tallaInput.value;

    let ok = true;
    const fail = (name) => { $(`[data-wrap="${name}"]`, form).classList.add('has-error'); ok = false; };
    if (nombre.length < 2) fail('nombre');
    if (!isValidPhone(telefono)) fail('telefono');
    if (!talla) fail('talla');
    if (!ok) return;

    const submit = $('.submit', form);
    submit.classList.add('is-loading');
    submit.disabled = true;

    const codigo = reservationCode();
    const payload = {
      codigo_reserva: codigo,
      ref,
      producto: p.name,
      precio: p.price,
      talla, nombre, telefono,
      timestamp: new Date().toISOString(),
      origen: 'web-strs',
    };

    try {
      await sendReservation(payload);
      region.innerHTML = confirmationHTML(p, ref, talla, codigo);
      region.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
    } catch (err) {
      console.error(err);
      submit.classList.remove('is-loading');
      submit.disabled = false;
      alert.textContent = 'No se ha podido enviar la reserva. Revisa tu conexión e inténtalo de nuevo.';
      alert.classList.add('is-visible');
    }
  });
}

/* Teléfono España: 9 dígitos empezando por 6/7/8/9 (admite +34 y separadores) */
function isValidPhone(v) {
  const digits = v.replace(/[\s.\-()]/g, '').replace(/^(\+34|0034)/, '');
  return /^[6789]\d{8}$/.test(digits);
}
function reservationCode() {
  return 'RSV-' + Math.random().toString(36).slice(2, 6).toUpperCase();
}

async function sendReservation(payload) {
  if (!MAKE_WEBHOOK_URL) {
    console.warn('[STRS] MAKE_WEBHOOK_URL vacío — reserva NO enviada (modo demo).', payload);
    await new Promise(r => setTimeout(r, 900));
    return;
  }
  const res = await fetch(MAKE_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Webhook respondió ' + res.status);
}

function confirmationHTML(p, ref, talla, codigo) {
  return `
    <div class="hangtag">
      <span class="hangtag__hole"></span>
      <p class="hangtag__badge">${STAR} STRS ${STAR}</p>
      <p class="hangtag__ok">Reserva <span>OK</span></p>
      <hr class="hangtag__rule" />
      <div class="hangtag__row"><span>Referencia</span><b>${ref}</b></div>
      <div class="hangtag__row"><span>Prenda</span><b>${p.name}</b></div>
      <div class="hangtag__row"><span>Talla</span><b>${talla}</b></div>
      <div class="hangtag__row"><span>Precio</span><b>${euro(p.price)}</b></div>
      <div class="hangtag__code">${codigo}</div>
      <p class="hangtag__msg">
        Guarda este código. Te contactamos por teléfono para cerrar
        <b>recogida o envío en la zona</b>. ¡Gracias!
      </p>
      <hr class="hangtag__rule" />
      <a class="btn btn--block" href="index.html#catalogo">Seguir mirando</a>
    </div>`;
}

/* --------------------------------------------------- REVEAL AL HACER SCROLL */
let revealObserver;
function observeReveals() {
  if (REDUCED) { $$('.reveal').forEach(el => el.classList.add('is-in')); return; }
  revealObserver ||= new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); revealObserver.unobserve(en.target); } });
  }, { threshold: 0.08 });
  $$('.reveal:not(.is-in)').forEach(el => revealObserver.observe(el));
}

/* --------------------------------------------------------------- ARRANQUE */
render();
