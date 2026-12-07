// Bogdir's website: small touches. Sections fade in, songs play, pictures open big.
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

// fade sections in as you scroll to them
const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' }) : null;
for (const el of $$('.reveal')) io ? io.observe(el) : el.classList.add('in');

// highlight where you are in the nav
const links = $$('.nav ul a[href^="#"]');
const spy = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) for (const a of links) a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id);
}, { rootMargin: '-45% 0px -50% 0px' }) : null;
for (const a of links) { const s = document.querySelector(a.getAttribute('href')); if (s && spy) spy.observe(s); }

// songs: one plays at a time
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
let current = null;
for (const t of $$('.track')) {
  const audio = t.querySelector('audio'), btn = t.querySelector('.play');
  if (!audio || !btn) continue;
  btn.innerHTML = PLAY;
  btn.addEventListener('click', () => {
    if (current && current !== audio) current.pause();
    if (audio.paused) audio.play().catch(() => {}); else audio.pause();
  });
  audio.addEventListener('play', () => { current = audio; t.classList.add('playing'); btn.innerHTML = PAUSE; btn.setAttribute('aria-label', 'Pause'); });
  const stop = () => { t.classList.remove('playing'); btn.innerHTML = PLAY; btn.setAttribute('aria-label', 'Play'); };
  audio.addEventListener('pause', stop); audio.addEventListener('ended', stop);
  t.querySelector('.show')?.addEventListener('click', e => { const on = t.classList.toggle('show-code'); e.currentTarget.textContent = on ? 'Hide code' : 'Strudel code'; });
}

// pictures open big
const box = document.querySelector('dialog.lightbox');
if (box) {
  for (const f of $$('.gallery figure')) f.addEventListener('click', () => {
    box.querySelector('img').src = f.querySelector('img').src;
    box.querySelector('img').alt = f.querySelector('img').alt;
    box.querySelector('p').textContent = f.dataset.title || '';
    box.showModal?.();
  });
  box.addEventListener('click', () => box.close());
}
