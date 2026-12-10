'use strict';

const houses = {
  river: {
    title: 'Дом на Волге',
    maxGuests: 8,
    listing: 'https://avito.ru/kazan/doma_dachi_kottedzhi/dom_100_m_1659635096',
    photos: [
      ['river-bank', 'Дом с воды', 'Дом на Волге со стороны причала'],
      ['river-terrace', 'Терраса', 'Терраса с видом на Волгу'],
      ['river-room', 'Спальня', 'Спальня с деревянными стенами'],
      ['river-sauna', 'Баня', 'Парная с деревянной отделкой'],
      ['river-kitchen', 'Кухня', 'Кухня с деревянным потолком и белыми шкафами'],
      ['river-barrel', 'Купель', 'Деревянная купель на берегу'],
    ],
  },
  aframe: {
    title: 'A‑frame у пруда',
    maxGuests: 4,
    listing: 'https://avito.ru/pestretsy/doma_dachi_kottedzhi/dom_40_m_7648264896',
    photos: [
      ['aframe-house', 'Фасад', 'Треугольный дом с панорамными окнами'],
      ['aframe-fire', 'Костровая зона', 'Деревянные кресла вокруг костровой чаши'],
      ['aframe-room', 'Спальное место', 'Кровать на втором уровне A‑frame'],
      ['aframe-bath', 'Санузел', 'Душевая и раковина с круглым зеркалом'],
      ['aframe-terrace', 'Терраса', 'Деревянная терраса и участок'],
    ],
  },
};

const gallery = document.querySelector('#gallery-images');
const filters = [...document.querySelectorAll('[data-gallery]')];
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('figcaption');
let galleryHouse = 'river';
let photoIndex = 0;
let photoTrigger;

function showGallery(house) {
  galleryHouse = house;
  for (const filter of filters) {
    filter.setAttribute('aria-pressed', String(filter.dataset.gallery === house));
  }
  // The first four photos form the preview. The full gallery is available in the viewer.
  const pictures = houses[house].photos.slice(0, 4).map(([id, caption, alt]) => {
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
    image.alt = alt;
    label.textContent = caption;
    button.append(image);
    figure.append(button, label);
    return figure;
  });
  gallery.replaceChildren(...pictures);
}

function showPhoto(index) {
  const photos = houses[galleryHouse].photos;
  photoIndex = (index + photos.length) % photos.length;
  const [id, caption, alt] = photos[photoIndex];
  lightboxImage.src = `media/${id}.webp`;
  lightboxImage.alt = alt;
  lightboxCaption.textContent = `${caption} · ${photoIndex + 1} из ${photos.length}`;
}

for (const filter of filters) {
  filter.addEventListener('click', () => showGallery(filter.dataset.gallery));
}
gallery.addEventListener('click', (event) => {
  const button = event.target.closest('[data-photo]');
  if (!button) return;
  const index = houses[galleryHouse].photos.findIndex(([id]) => id === button.dataset.photo);
  photoTrigger = button;
  showPhoto(index);
  lightbox.showModal();
});
lightbox.querySelector('.gallery-close').addEventListener('click', () => lightbox.close());
lightbox.querySelector('.gallery-previous').addEventListener('click', () => showPhoto(photoIndex - 1));
lightbox.querySelector('.gallery-next').addEventListener('click', () => showPhoto(photoIndex + 1));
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
}

houseField.addEventListener('change', updateHouse);
arrival.addEventListener('input', updateDates);
form.addEventListener('input', clearRequest);
for (const link of document.querySelectorAll('[data-book]')) {
  link.addEventListener('click', () => {
    houseField.value = link.dataset.book;
    updateHouse();
  });
}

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

updateDates();
updateHouse();
