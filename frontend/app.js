const state = { items: [], filter: 'all', search: '', token: localStorage.getItem('family-token') || '' };

const homeView = document.getElementById('homeView');
const newsView = document.getElementById('newsView');
const moviesView = document.getElementById('moviesView');
const gallery = document.getElementById('homeGallery');
const searchInput = document.getElementById('searchInput');
const yearFilters = document.getElementById('yearFilters');
const newsList = document.getElementById('newsList');
const moviesList = document.getElementById('moviesList');
const loginForm = document.getElementById('loginForm');
const adminPanel = document.getElementById('adminPanel');
const loginFormWrapper = document.getElementById('loginForm');
const itemFormSection = document.getElementById('itemFormSection');
const itemForm = document.getElementById('itemForm');
const logoutBtn = document.getElementById('logoutBtn');
const adminWelcome = document.getElementById('adminWelcome');
const navLinks = document.querySelectorAll('[data-link]');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxClose = document.getElementById('lightboxClose');

const routeMap = {
  '/': renderHome,
  '/news': renderNews,
  '/movies': renderMovies
};

function setActiveLink(path) {
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === path);
  });
}

function navigateTo(path) {
  history.pushState({}, '', path);
  handleRoute(path);
}

function handleRoute(path = window.location.pathname) {
  setActiveLink(path);
  homeView.classList.add('hidden');
  newsView.classList.add('hidden');
  moviesView.classList.add('hidden');
  const view = routeMap[path] || renderHome;
  view();
}

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    navigateTo(link.getAttribute('href'));
  });
});

window.addEventListener('popstate', () => handleRoute());

async function loadItems() {
  const res = await fetch('/api/items');
  const items = await res.json();
  state.items = items.filter((item) => {
    return item.title && item.location && item.date && item.image && item.image.trim();
  });
  renderFilters();
  renderGallery();
}

function renderFilters() {
  const years = ['all', ...new Set(state.items.map((item) => item.title))];
  yearFilters.innerHTML = '';
  years.forEach((year) => {
    const chip = document.createElement('button');
    chip.className = `chip ${state.filter === year ? 'active' : ''}`;
    chip.textContent = year === 'all' ? 'Barcha' : year;
    chip.addEventListener('click', () => {
      state.filter = year;
      renderFilters();
      renderGallery();
    });
    yearFilters.appendChild(chip);
  });
}

function renderGallery() {
  const filtered = state.items.filter((item) => {
    const matchesYear = state.filter === 'all' || item.title === state.filter;
    const matchesSearch = `${item.label} ${item.location} ${item.title}`.toLowerCase().includes(state.search.toLowerCase());
    return matchesYear && matchesSearch;
  });

  gallery.innerHTML = '';
  if (!filtered.length) {
    gallery.innerHTML = '<p class="home-empty">Hozircha to‘liq rasm va ma’lumotli elementlar mavjud emas.</p>';
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-image"><img src="${item.image}" alt="${item.label}" /></div>
      <div class="card__body">
        <div class="card__tag">${item.type === 'video' ? 'Video' : 'Foto'}</div>
        <h3>${item.title}</h3>
        <p class="card-label">${item.label}</p>
        <div class="card__meta">${item.location} • ${item.date}</div>
        <span class="badge">${item.viewed ? 'Ko‘rilgan' : 'Ko‘rilmagan'}</span>
        <div class="card__actions">
          ${state.token ? '<button class="delete-btn">O‘chirish</button>' : ''}
        </div>
      </div>
    `;

    const image = card.querySelector('img');
    image.addEventListener('click', () => openLightbox(item.image));
    image.addEventListener('mouseenter', async () => {
      if (item.viewed) return;
      await markViewed(item.id);
    });
    if (state.token) {
      card.querySelector('.delete-btn').addEventListener('click', async (e) => {
        e.stopPropagation();
        await deleteItem(item.id);
      });
    }
    gallery.appendChild(card);
  });
}

searchInput.addEventListener('input', (e) => {
  state.search = e.target.value;
  renderGallery();
});

function renderHome() {
  homeView.classList.remove('hidden');
  newsView.classList.add('hidden');
  moviesView.classList.add('hidden');
  loadItems();
}

async function renderNews() {
  homeView.classList.add('hidden');
  newsView.classList.remove('hidden');
  moviesView.classList.add('hidden');
  newsList.innerHTML = '<p class="loading">Yangiliklar yuklanmoqda...</p>';
  const res = await fetch('/api/news');
  const payload = await res.json();
  const news = Array.isArray(payload) ? payload : payload.items || [];
  const source = Array.isArray(payload) ? 'unknown' : payload.source || 'unknown';
  const newsSourceEl = document.getElementById('newsSource');
  if (newsSourceEl) {
    newsSourceEl.textContent = source === 'live' ? 'Live' : (source === 'fallback' ? 'Cached' : 'Unknown');
    newsSourceEl.classList.remove('live', 'cached');
    newsSourceEl.classList.add(source === 'live' ? 'live' : 'cached');
  }
  newsList.innerHTML = '';
  news.forEach((item) => {
    const article = document.createElement('article');
    article.className = 'info-card news-card';
    article.innerHTML = `
      <div class="info-card__genre">${item.category}</div>
      <h3>${item.title}</h3>
      <p>${item.summary}</p>
      <div class="info-card__meta">${item.source} • ${item.date}</div>
      <a href="${item.url}" target="_blank" rel="noreferrer">To‘liq o‘qish</a>
    `;
    newsList.appendChild(article);
  });
}

async function renderMovies() {
  homeView.classList.add('hidden');
  newsView.classList.add('hidden');
  moviesView.classList.remove('hidden');
  moviesList.innerHTML = '<p class="loading">Kinolar yuklanmoqda...</p>';
  const res = await fetch('/api/movies');
  const payload = await res.json();
  const movies = Array.isArray(payload) ? payload : payload.items || [];
  const source = Array.isArray(payload) ? 'unknown' : payload.source || 'unknown';
  const moviesSourceEl = document.getElementById('moviesSource');
  if (moviesSourceEl) {
    moviesSourceEl.textContent = source === 'live' ? 'Live' : (source === 'fallback' ? 'Cached' : 'Unknown');
    moviesSourceEl.classList.remove('live', 'cached');
    moviesSourceEl.classList.add(source === 'live' ? 'live' : 'cached');
  }
  moviesList.innerHTML = '';
  movies.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'movie-card';
    card.innerHTML = `
      <img src="${item.poster}" alt="${item.title}" />
      <div class="movie-card__body">
        <div class="movie-card__label">${item.genre.join(', ')}</div>
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <div class="movie-card__meta">${item.year} · ${item.duration} · ${item.rating}</div>
        <a href="${item.link}" target="_blank" rel="noreferrer">Kengroq</a>
      </div>
    `;
    moviesList.appendChild(card);
  });
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const result = await res.json();
  if (res.ok) {
    state.token = result.token;
    localStorage.setItem('family-token', result.token);
    adminWelcome.textContent = `Salom, ${username}!`;
    loginFormWrapper.classList.add('hidden');
    adminPanel.classList.remove('hidden');
    itemFormSection.classList.remove('hidden');
    renderGallery();
  } else {
    alert(result.message || 'Kirish muvaffaqiyatsiz');
  }
});

logoutBtn.addEventListener('click', () => {
  state.token = '';
  localStorage.removeItem('family-token');
  adminPanel.classList.add('hidden');
  loginFormWrapper.classList.remove('hidden');
  itemFormSection.classList.add('hidden');
  renderGallery();
});

itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById('itemTitle').value,
    label: document.getElementById('itemLabel').value,
    location: document.getElementById('itemLocation').value,
    date: document.getElementById('itemDate').value,
    image: document.getElementById('itemImage').value,
    type: document.getElementById('itemType').value
  };
  const res = await fetch('/api/items', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      Authorization: `Bearer ${state.token}`
    },
    body: JSON.stringify(payload)
  });
  const result = await res.json();
  if (res.ok) {
    itemForm.reset();
    await loadItems();
  } else {
    alert(result.message || 'Saqlash muvaffaqiyatsiz');
  }
});

async function markViewed(id) {
  const res = await fetch(`/api/items/${id}/view`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ viewer: 'Siz' })
  });
  if (res.ok) {
    await loadItems();
  }
}

async function deleteItem(id) {
  const res = await fetch(`/api/items/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${state.token}` }
  });
  if (res.ok) {
    await loadItems();
  }
}

function openLightbox(src) {
  lightboxImage.src = src;
  lightbox.classList.remove('hidden');
}

lightboxClose.addEventListener('click', () => lightbox.classList.add('hidden'));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.classList.add('hidden');
});

if (state.token) {
  loginFormWrapper.classList.add('hidden');
  adminPanel.classList.remove('hidden');
  adminWelcome.textContent = 'Salom, admin!';
}

handleRoute();
