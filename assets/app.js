import { createButterfly } from './butterfly.js';

const PRESENTATION = {
  presenter: 'David Esteban Martínez Costa',
};
document.querySelectorAll('[data-presenter]').forEach(node => {
  node.textContent = PRESENTATION.presenter;
});

const butterfly = createButterfly(document.getElementById('butterfly'));

/* Each future .scene is a full-screen scene. Each [data-reveal] within it is
 * exposed in order before navigation proceeds to the following scene. */
class PresentationDeck {
  constructor() {
    this.scenes = [...document.querySelectorAll('.scene')];
    this.index = Math.max(0, this.scenes.findIndex(scene => scene.classList.contains('is-active')));
    this.counter = document.getElementById('slide-counter');
    this.total = document.getElementById('slide-total');
    this.progress = document.getElementById('pagination-fill');
    this.update();
  }
  update() {
    this.scenes.forEach((scene, i) => {
      const active = i === this.index;
      scene.classList.toggle('is-active', active);
      scene.setAttribute('aria-hidden', String(!active));
      if (active && location.hash !== `#${scene.id}`) history.replaceState(null, '', `#${scene.id}`);
    });
    this.counter.textContent = String(this.index + 1).padStart(2, '0');
    this.total.textContent = String(this.scenes.length).padStart(2, '0');
    this.progress.style.transform = `scaleX(${(this.index + 1) / this.scenes.length})`;
  }
  next() {
    const scene = this.scenes[this.index];
    const reveal = [...scene.querySelectorAll('[data-reveal]')].find(el => !el.classList.contains('is-revealed'));
    if (reveal) { reveal.classList.add('is-revealed'); return; }
    if (this.index < this.scenes.length - 1) { this.index += 1; this.update(); }
  }
  previous() {
    const scene = this.scenes[this.index];
    const reveals = [...scene.querySelectorAll('[data-reveal].is-revealed')];
    if (reveals.length) { reveals.at(-1).classList.remove('is-revealed'); return; }
    if (this.index > 0) { this.index -= 1; this.update(); }
  }
}
const deck = new PresentationDeck();

// Presenter shortcuts remain available without adding visual interface clutter.
document.addEventListener('keydown', event => {
  const target = event.target;
  if (target instanceof HTMLElement && (target.matches('input,textarea,select') || target.isContentEditable)) return;
  if (['ArrowRight', 'PageDown', ' '].includes(event.key)) {
    event.preventDefault(); deck.next();
  } else if (['ArrowLeft', 'PageUp'].includes(event.key)) {
    event.preventDefault(); deck.previous();
  } else if (event.key.toLowerCase() === 'f' && !event.ctrlKey && !event.metaKey) {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.();
  } else if (event.key.toLowerCase() === 'b' && !event.ctrlKey && !event.metaKey) {
    butterfly.toggleMotion();
  }
});
window.addEventListener('hashchange', () => {
  const next = deck.scenes.findIndex(scene => `#${scene.id}` === location.hash);
  if (next >= 0 && next !== deck.index) { deck.index = next; deck.update(); }
});
window.CooleyTukeyLecture = {
  next: () => deck.next(),
  previous: () => deck.previous(),
  chooseStage: stage => butterfly.setStage(stage - 1),
  toggleMotion: () => butterfly.toggleMotion(),
};
