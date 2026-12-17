const header = document.querySelector('header');
const menu = document.querySelector('.menu');
const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
header.addEventListener('click', e => {
  if (e.target.closest('a')) setMenu(false);
});
document.addEventListener('focusin', e => {
  if (!header.contains(e.target) && header.classList.contains('open')) setMenu(false);
});
document.addEventListener('pointerdown', e => {
  if (!header.contains(e.target) && header.classList.contains('open')) setMenu(false);
});
window.matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));

function markSection() {
  header.classList.toggle('scrolled', window.scrollY > 24);
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= header.offsetHeight + 10);
  links.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, {passive:true});
window.addEventListener('resize', markSection);
markSection();

const slides = [...document.querySelectorAll('.scene')];
const hero = document.querySelector('.hero');
const viewer = document.querySelector('.gallery');
const credits = document.querySelector('.credits');
document.querySelector('.credits-link').addEventListener('click', () => credits.showModal());
const photo = viewer.querySelector('img');
let current = 0;

function showSlide(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === current);
    slide.setAttribute('aria-hidden', i !== current);
  });
  const selected = slides[current];
  document.querySelector('.current').textContent = String(current + 1).padStart(2, '0');
  document.querySelector('.track').style.setProperty('--offset', current * 100 + '%');
  document.querySelector('.status').textContent = selected.alt;
  if (viewer.open) {
    photo.src = selected.src;
    photo.alt = selected.alt;
    viewer.querySelector('span').textContent = 'La Traviata  ·  ' + (current + 1) + ' / ' + slides.length;
  }
}

function openGallery(index) {
  viewer.showModal();
  showSlide(index);
}
document.querySelector('.enlarge').addEventListener('click', () => openGallery(current));
document.querySelector('.photo-link').addEventListener('click', () => openGallery(2));
document.querySelector('.exit').addEventListener('click', () => viewer.close());
for (const area of [viewer, hero]) {
  area.querySelector('.prev').addEventListener('click', () => showSlide(current - 1));
  area.querySelector('.next').addEventListener('click', () => showSlide(current + 1));
  let start;
  area.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  area.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) showSlide(current + (dx > 0 ? -1 : 1));
    start = null;
  });
}
document.addEventListener('keydown', e => {
  if (header.classList.contains('open')) {
    if (e.key === 'Escape') {
      setMenu(false);
      menu.focus();
    }
    return;
  }
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (viewer.open || hero.getBoundingClientRect().bottom > innerHeight / 2) {
    if (e.key === 'ArrowLeft') showSlide(current - 1);
    if (e.key === 'ArrowRight') showSlide(current + 1);
  }
});
