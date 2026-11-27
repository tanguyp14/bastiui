/**
 * Texte déroulant seamless.
 * Nombre d'éléments = ceil(largeur écran / largeur élément) + 2,
 * l'animation translate d'exactement 1 élément puis boucle.
 */
class TextScroller extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('[data-track]');
    this.item = this.track?.querySelector('[data-item]');
    if (!this.track || !this.item) return;

    this.resizeObserver = new ResizeObserver(() => this.schedule());
    this.resizeObserver.observe(this);
    this.resizeObserver.observe(this.item);

    document.fonts?.ready.then(() => this.schedule());
    this.schedule();
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    cancelAnimationFrame(this.frame);
  }

  schedule() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.build());
  }

  build() {
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    const itemWidth = this.item.getBoundingClientRect().width;
    if (!itemWidth) return;

    const step = itemWidth + gap;
    const viewport = this.clientWidth || window.innerWidth;
    const count = Math.ceil(viewport / step) + 2;

    if (step !== this.step || count !== this.count) {
      this.track.querySelectorAll('[data-clone]').forEach((clone) => clone.remove());

      const fragment = document.createDocumentFragment();
      for (let i = 1; i < count; i++) {
        const clone = this.item.cloneNode(true);
        clone.removeAttribute('data-item');
        clone.setAttribute('data-clone', '');
        clone.setAttribute('aria-hidden', 'true');
        fragment.append(clone);
      }
      this.track.append(fragment);

      this.step = step;
      this.count = count;
    }

    const speed = parseFloat(this.dataset.speed) || 60;
    this.style.setProperty('--text-scroller-step', `${step}px`);
    this.style.setProperty('--text-scroller-duration', `${step / speed}s`);
    this.setAttribute('data-ready', '');
  }
}

if (!customElements.get('text-scroller')) {
  customElements.define('text-scroller', TextScroller);
}
