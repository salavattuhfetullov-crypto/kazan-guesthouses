'use strict';

const houses = {
  river: {
    title: 'Дом на Волге',
    maxGuests: 8,
    listing: 'https://avito.ru/kazan/doma_dachi_kottedzhi/dom_100_m_1659635096',
    photos: [
      ['river-night-hd', 'Вечер у воды', 'Дом на Волге с вечерней подсветкой', 'river-night'],
      ['river-bank-original', 'Дом с воды', 'Дом на Волге со стороны причала'],
      ['river-living-original', 'Гостиная', 'Обеденный стол и гостиная в деревянном доме'],
      ['river-kitchen-original', 'Кухня', 'Кухня с деревянным потолком и белыми шкафами'],
      ['river-terrace-original', 'Терраса', 'Терраса с видом на Волгу'],
      ['river-sauna', 'Баня', 'Парная с деревянной отделкой'],
      ['river-room', 'Спальня', 'Спальня с деревянными стенами'],
    ],
  },
  aframe: {
    title: 'A‑frame у пруда',
    maxGuests: 4,
    listing: 'https://avito.ru/pestretsy/doma_dachi_kottedzhi/dom_40_m_7648264896',
    photos: [
      ['aframe-house-hd', 'Фасад', 'Треугольный дом с панорамными окнами', 'aframe-house'],
      ['aframe-fire-hd', 'Костровая зона', 'Деревянные кресла вокруг костровой чаши', 'aframe-fire'],
      ['aframe-room-hd', 'Спальное место', 'Кровать на втором уровне A‑frame', 'aframe-room'],
      ['aframe-bath-hd', 'Санузел', 'Душевая и раковина с круглым зеркалом', 'aframe-bath'],
      ['aframe-terrace', 'Терраса', 'Деревянная терраса и участок'],
    ],
  },
};

const gallery = document.querySelector('#gallery-images');
const filters = [...document.querySelectorAll('[data-gallery]')];
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('figcaption');
const originalToggle = lightbox.querySelector('.original-toggle');
let galleryHouse = 'river';
let lightboxHouse = 'river';
let photoIndex = 0;
let photoTrigger;
let showingOriginal = false;

function showGallery(house) {
  galleryHouse = house;
  for (const filter of filters) {
    filter.setAttribute('aria-pressed', String(filter.dataset.gallery === house));
  }
  // The first four photos form the preview. The full gallery is available in the viewer.
  const pictures = houses[house].photos.slice(0, 4).map(([id, caption, alt, original]) => {
    const figure = document.createElement('figure');
    const button = document.createElement('button');
    const image = document.createElement('img');
    const label = document.createElement('figcaption');
    button.className = 'photo';
    button.type = 'button';
    button.dataset.photo = id;
    button.setAttribute('aria-label', `Открыть фотографию — ${caption.toLowerCase()}`);
    image.loading = 'lazy';
    image.src = `media/${id}.webp`;
    image.alt = `${alt}${original ? ', ИИ-обработка' : ''}`;
    label.textContent = `${caption}${original ? ' · ИИ-обработка' : ''}`;
    button.append(image);
    figure.append(button, label);
    return figure;
  });
  gallery.replaceChildren(...pictures);
}

function showPhoto(index, original = false) {
  const photos = houses[lightboxHouse].photos;
  photoIndex = (index + photos.length) % photos.length;
  const [id, caption, alt, source] = photos[photoIndex];
  showingOriginal = Boolean(original && source);
  lightboxImage.src = `media/${showingOriginal ? source : id}.webp`;
  lightboxImage.alt = `${alt}${source && !showingOriginal ? ', ИИ-обработка' : ''}`;
  const version = source ? ` · ${showingOriginal ? 'исходник' : 'ИИ-обработка'}` : '';
  lightboxCaption.textContent = `${caption} · ${photoIndex + 1} из ${photos.length}${version}`;
  originalToggle.hidden = !source;
  originalToggle.textContent = showingOriginal ? 'Показать улучшенную версию' : 'Показать исходник';
}

for (const filter of filters) {
  filter.addEventListener('click', () => showGallery(filter.dataset.gallery));
}
gallery.addEventListener('click', (event) => {
  const button = event.target.closest('[data-photo]');
  if (!button) return;
  const index = houses[galleryHouse].photos.findIndex(([id]) => id === button.dataset.photo);
  lightboxHouse = galleryHouse;
  photoTrigger = button;
  showPhoto(index);
  lightbox.showModal();
});
lightbox.querySelector('.gallery-close').addEventListener('click', () => lightbox.close());
lightbox.querySelector('.gallery-previous').addEventListener('click', () => showPhoto(photoIndex - 1));
lightbox.querySelector('.gallery-next').addEventListener('click', () => showPhoto(photoIndex + 1));
originalToggle.addEventListener('click', () => showPhoto(photoIndex, !showingOriginal));
document.querySelector('[data-open-original]').addEventListener('click', (event) => {
  lightboxHouse = 'river';
  photoTrigger = event.currentTarget;
  showPhoto(0, true);
  lightbox.showModal();
});
document.querySelector('#view-all-photos').addEventListener('click', (event) => {
  photoTrigger = event.currentTarget;
  lightboxHouse = galleryHouse;
  showPhoto(0);
  lightbox.showModal();
});
lightbox.addEventListener('close', () => photoTrigger?.focus());
lightbox.addEventListener('click', (event) => {
  if (event.target !== lightbox) return;
  const bounds = lightbox.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) lightbox.close();
});
lightbox.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
});

const form = document.querySelector('#booking-form');
const houseField = form.elements.house;
const guestField = form.elements.guests;
const arrival = form.elements.arrival;
const departure = form.elements.departure;
const result = document.querySelector('#booking-result');
const requestText = document.querySelector('#booking-text');
const status = document.querySelector('#form-status');
const listing = document.querySelector('#listing-link');
const alternative = document.querySelector('#river-alternate');
const todayInKazan = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' });
const readableDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function updateDates() {
  arrival.min = todayInKazan.format(new Date());
  const nextDay = arrival.valueAsDate || new Date(`${arrival.min}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  departure.min = nextDay.toISOString().slice(0, 10);
  if (departure.value && departure.value < departure.min) departure.value = '';
}

function clearRequest() {
  result.hidden = true;
  status.textContent = '';
}

function updateHouse() {
  const house = houses[houseField.value];
  for (const option of guestField.options) {
    option.disabled = Number(option.value) > house.maxGuests;
    option.hidden = option.disabled;
  }
  if (Number(guestField.value) > house.maxGuests) guestField.value = String(house.maxGuests);
  listing.href = house.listing;
  alternative.hidden = houseField.value !== 'river';
  clearRequest();
  try {
    localStorage.setItem('dvu.house', houseField.value);
  } catch {
    // The selected house remains usable when browser storage is unavailable.
  }
}

houseField.addEventListener('change', updateHouse);
arrival.addEventListener('input', updateDates);
form.addEventListener('input', clearRequest);
document.addEventListener('click', (event) => {
  const link = event.target.closest('[data-book]');
  if (link) {
    houseField.value = link.dataset.book;
    updateHouse();
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateDates();
  if (!form.reportValidity()) return;
  const house = houses[houseField.value];
  const start = readableDate.format(arrival.valueAsDate);
  const end = readableDate.format(departure.valueAsDate);
  const guests = guestField.selectedOptions[0].textContent;
  requestText.value = `Здравствуйте! Подскажите, пожалуйста, свободен ли «${house.title}» с ${start} по ${end}? Нас ${guests}. Какая стоимость на эти даты?`;
  result.hidden = false;
  status.textContent = 'Запрос готов. Скопируйте текст и откройте объявление.';
});

document.querySelector('#copy-request').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(requestText.value);
    status.textContent = 'Текст скопирован.';
  } catch {
    requestText.focus();
    requestText.select();
    status.textContent = 'Текст выделен. Скопируйте его с клавиатуры или из меню телефона.';
  }
});

const experiences = {
  river: {
    image: 'river-terrace-original',
    alt: 'Терраса дома на Волге',
    caption: 'Дом на Волге · реальная фотография',
    title: 'Вечер с видом на Волгу',
    text: 'Терраса выходит к воде. На территории можно собраться в беседке и приготовить ужин на мангале.',
    items: ['Терраса у воды', 'Баня на территории', 'Беседка и мангальная зона'],
    note: 'Условия и стоимость бани уточняйте при бронировании.',
  },
  aframe: {
    image: 'aframe-fire-hd',
    alt: 'Костровая зона A‑frame, ИИ-обработка',
    caption: 'A‑frame у пруда · ИИ-обработка',
    title: 'Ужин на террасе, вечер у костра',
    text: 'На участке есть терраса, мангал и костровая зона с деревянными креслами. В объявлении также указана рыбалка на пруду.',
    items: ['Терраса и мангал', 'Костровая площадка', 'Рыбалка на пруду по условиям владельца'],
    note: 'Правила пользования прудом и костровой зоной согласуйте с владельцем. Шуметь на участке нельзя.',
  },
};
const experienceButtons = [...document.querySelectorAll('[data-experience]')];
const experienceImage = document.querySelector('#experience-image');
const experienceCaption = document.querySelector('#experience-caption');
const experienceCopy = document.querySelector('#experience-copy');
for (const button of experienceButtons) {
  button.addEventListener('click', () => {
    const key = button.dataset.experience;
    const content = experiences[key];
    for (const option of experienceButtons) option.setAttribute('aria-pressed', String(option === button));
    experienceImage.src = `media/${content.image}.webp`;
    experienceImage.alt = content.alt;
    experienceCaption.textContent = content.caption;
    experienceCopy.querySelector('h3').textContent = content.title;
    experienceCopy.querySelector('p').textContent = content.text;
    const items = content.items.map((text) => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    });
    experienceCopy.querySelector('ul').replaceChildren(...items);
    experienceCopy.querySelector('.small-copy').textContent = content.note;
    experienceCopy.querySelector('[data-book]').dataset.book = key;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      experienceImage.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 450 });
    }
  });
}
for (const link of document.querySelectorAll('[data-see-gallery]')) {
  link.addEventListener('click', () => showGallery(link.dataset.seeGallery));
}

const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');
function closeMenu() {
  mobileMenu.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
}
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  mobileMenu.hidden = expanded;
  menuToggle.setAttribute('aria-expanded', String(!expanded));
});
mobileMenu.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !mobileMenu.hidden) {
    closeMenu();
    menuToggle.focus();
  }
});
matchMedia('(min-width: 951px)').addEventListener('change', (event) => {
  if (event.matches) closeMenu();
});

const cookieNotice = document.querySelector('#cookie-notice');
const privacyDialog = document.querySelector('.privacy-dialog');
const cookiePath = new URL('.', location.href).pathname;
const cookieOptions = `Path=${cookiePath}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
cookieNotice.hidden = document.cookie.split('; ').includes('dvu_notice=accepted');
document.querySelector('#cookie-accept').addEventListener('click', () => {
  document.cookie = `dvu_notice=accepted; Max-Age=31536000; ${cookieOptions}`;
  cookieNotice.hidden = true;
});
for (const id of ['cookie-details', 'cookie-settings']) {
  document.getElementById(id).addEventListener('click', () => privacyDialog.showModal());
}
privacyDialog.querySelector('.dialog-close').addEventListener('click', () => privacyDialog.close());
document.querySelector('#reset-settings').addEventListener('click', () => {
  document.cookie = `dvu_notice=; Max-Age=0; ${cookieOptions}`;
  houseField.value = 'river';
  updateHouse();
  try {
    localStorage.removeItem('dvu.house');
  } catch {
    // A browser that blocks storage already has no saved house preference.
  }
  privacyDialog.close();
  cookieNotice.hidden = false;
});

try {
  const savedHouse = localStorage.getItem('dvu.house');
  if (Object.hasOwn(houses, savedHouse)) houseField.value = savedHouse;
} catch {
  // Default selections are retained when storage access is blocked.
}
updateDates();
updateHouse();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: .07, rootMargin: '0px 0px -30px 0px' });
  for (const element of document.querySelectorAll('.reveal')) observer.observe(element);
  document.documentElement.classList.add('motion');
}
