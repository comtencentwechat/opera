const header = document.querySelector('header');
const menu = document.querySelector('.menu');
const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));
const openMenuLabel = menu.getAttribute('aria-label');
const languageToggle = document.querySelector('.language-toggle');
const languageList = document.querySelector('#language-list');
const productions = [...document.querySelectorAll('#archive details')];

function openLinkedProduction() {
  const production = productions.find(item => '#' + item.id === location.hash);
  if (production) production.open = true;
}
openLinkedProduction();
window.addEventListener('hashchange', openLinkedProduction);

function setLanguages(open) {
  languageList.hidden = !open;
  languageToggle.setAttribute('aria-expanded', open);
  if (!open) return;
  setMenu(false);
  const top = header.offsetHeight;
  const middle = (top + innerHeight) / 2;
  const current = productions.find(item => {
    if (!item.open) return false;
    const rect = item.getBoundingClientRect();
    return rect.top <= middle && rect.bottom > top + 60;
  });
  const target = document.querySelector('nav a[aria-current]')?.hash ||
    sections.find(item => item.getBoundingClientRect().top <= middle && item.getBoundingClientRect().bottom > middle)?.id;
  for (const link of languageList.querySelectorAll('a')) {
    link.hash = current ? current.id : target || '';
  }
}
languageToggle.addEventListener('click', () => setLanguages(languageList.hidden));
languageList.addEventListener('click', () => setLanguages(false));
function dismissLanguages(event) {
  if (!languageList.hidden && !event.target.closest('.languages')) setLanguages(false);
}
document.addEventListener('focusin', dismissLanguages);
document.addEventListener('pointerdown', dismissLanguages);

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? menu.dataset.close : openMenuLabel);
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
window.matchMedia('(max-width: 1100px)').addEventListener('change', () => setMenu(false));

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
const albums = [...document.querySelectorAll('#archive details')].map(entry => ({
  id: entry.id,
  title: entry.querySelector('summary em').textContent,
  label: entry.querySelector('.album').getAttribute('aria-label'),
  links: [...entry.querySelectorAll('.album a')]
}));
const featured = albums.find(album => album.id === 'traviata');
let heroIndex = 0;
let album;
let photoIndex = 0;
let fromHero = false;

function showSlide(index) {
  heroIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === heroIndex);
    slide.setAttribute('aria-hidden', i !== heroIndex);
  });
  document.querySelector('.current').textContent = String(heroIndex + 1).padStart(2, '0');
  document.querySelector('.track').style.setProperty('--offset', heroIndex * 100 + '%');
  document.querySelector('.status').textContent = slides[heroIndex].alt;
}

function showPhoto(index) {
  const count = album.links.length;
  photoIndex = (index + count) % count;
  const item = album.links[photoIndex];
  photo.src = item.href;
  photo.alt = item.querySelector('img').alt;
  viewer.querySelector('span').textContent = album.title + '  ·  ' + (photoIndex + 1) + ' / ' + count;
  if (fromHero) showSlide(photoIndex);
}

function openGallery(collection, index, syncHero = false) {
  album = collection;
  fromHero = syncHero;
  viewer.setAttribute('aria-label', album.label);
  showPhoto(index);
  viewer.showModal();
}
document.querySelector('.enlarge').addEventListener('click', () => openGallery(featured, heroIndex, true));
document.querySelectorAll('.album a, .photo-link').forEach(link => {
  const collection = albums.find(group => group.links.some(item => item.href === link.href));
  if (!collection) return;
  const index = collection.links.findIndex(item => item.href === link.href);
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openGallery(collection, index);
  });
});
viewer.querySelector('.exit').addEventListener('click', () => viewer.close());

function step(direction) {
  if (viewer.open) showPhoto(photoIndex + direction);
  else showSlide(heroIndex + direction);
}
for (const area of [viewer, hero]) {
  area.querySelector('.prev').addEventListener('click', () => step(-1));
  area.querySelector('.next').addEventListener('click', () => step(1));
  let start;
  area.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  area.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) step(dx > 0 ? -1 : 1);
    start = null;
  });
}
document.addEventListener('keydown', e => {
  if (!languageList.hidden) {
    if (e.key === 'Escape') {
      setLanguages(false);
      languageToggle.focus();
    }
    return;
  }
  if (header.classList.contains('open')) {
    if (e.key === 'Escape') {
      setMenu(false);
      menu.focus();
    }
    return;
  }
  if (credits.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (viewer.open || hero.getBoundingClientRect().bottom > innerHeight / 2) {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  }
});
