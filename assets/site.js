// Menú del encabezado en móvil (abrir / cerrar)
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!btn || !nav) return;

  function setOpen(open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
  }

  btn.addEventListener('click', function () {
    setOpen(btn.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); btn.focus(); }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 860) setOpen(false);
  });
})();


// Submenú del encabezado (botón con flecha; con el ratón también abre al pasar encima)
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('.site-nav__group'), function (g) {
    var b = g.querySelector('.site-nav__more');
    if (!b) return;
    function set(open) {
      g.classList.toggle('is-open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    g.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && g.classList.contains('is-open')) { e.stopPropagation(); set(false); b.focus(); }
    });
    g.addEventListener('focusout', function (e) { if (!g.contains(e.relatedTarget)) set(false); });
    document.addEventListener('click', function (e) { if (!g.contains(e.target)) set(false); });
  });
})();

// Revelado escalonado al hacer scroll (IntersectionObserver).
// Se omite si la página trae su propio sistema (clases *reveal*) o si el usuario pide menos movimiento.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.querySelector('[class*="reveal"]')) return;

  var root = document.querySelector('main') || document.body;
  var SKIP_CLASS = /sticky|fixed|bar|nav|modal|drawer|toast|slide|carousel|banner|swiper|tooltip|dial|chip|lightbox|tab/i;
  var SKIP_TAG = { SCRIPT: 1, STYLE: 1, LINK: 1, TEMPLATE: 1, NOSCRIPT: 1 };

  function ok(el) {
    if (SKIP_TAG[el.tagName]) return false;
    if (el.closest('header, footer, .site-header, [hidden], [aria-hidden="true"]')) return false;
    if (SKIP_CLASS.test(String(el.className))) return false;
    if (getComputedStyle(el).position === 'fixed') return false;
    return true;
  }

  var nodes = Array.prototype.filter.call(
    root.querySelectorAll('section > *, section > .container > *, section > .wrap > *, main > .container > *'),
    ok
  );
  var n = new Map();
  nodes.forEach(function (el) {
    var p = el.parentElement;
    var k = n.get(p) || 0;
    n.set(p, k + 1);
    el.classList.add('fx-reveal');
    if (k > 0) el.setAttribute('data-d', String(Math.min(k, 3)));
  });

  document.documentElement.classList.add('fx-ready');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  nodes.forEach(function (el) { io.observe(el); });
})();
