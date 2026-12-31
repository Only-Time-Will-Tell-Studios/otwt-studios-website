// Fills every element marked data-integreat-title with bopping letters.
// The attribute's value is the text; leave it empty for "INTEGREAT!".
(() => {
  const build = (el) => {
    const text = el.getAttribute('data-integreat-title') || 'INTEGREAT!';
    el.classList.add('integreat-title');
    // screen readers get the word once, not letter by letter
    el.setAttribute('aria-label', text);
    if (!el.hasAttribute('role') && !/^H[1-6]$/.test(el.tagName)) el.setAttribute('role', 'img');
    el.replaceChildren(
      ...[...text].map((c, i) => {
        const s = document.createElement('span');
        s.textContent = c === ' ' ? '\u00a0' : c;
        s.style.setProperty('--i', i);
        s.setAttribute('aria-hidden', 'true');
        return s;
      }),
    );
  };
  const run = () => document.querySelectorAll('[data-integreat-title]').forEach(build);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
