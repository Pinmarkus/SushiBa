/* ════════════════════════════════════════
   SushiBa — script.js
   ════════════════════════════════════════ */

// ── CONFIG ─────────────────────────────────────────────────────────────────
const ADMIN_PASSWORD = 'sushiba2024';
const STORAGE_KEY    = 'sushiba_products';

// ── DEFAULT PRODUCTS ────────────────────────────────────────────────────────
const DEFAULT_PRODUCTS = [
  {
    id: '1',
    title: 'Dragon Roll',
    description: 'Un roll spectaculos cu creveți tempura și avocado cremos',
    ingredients: 'Creveți tempura, avocado, castraveți, orez sushi, nori, sos unagi',
    price: '89',
    image: 'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=600&q=80',
    tag: 'Bestseller'
  },
  {
    id: '2',
    title: 'Salmon Nigiri',
    description: 'Somon proaspăt pe pernuțe de orez fin modelat',
    ingredients: 'Somon atlantic, orez sushi, wasabi, ghimbir murat',
    price: '65',
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=600&q=80',
    tag: 'Clasic'
  },
  {
    id: '3',
    title: 'Rainbow Roll',
    description: 'Culorile curcubeului într-un singur roll magnific',
    ingredients: 'Ton, somon, biban galben, avocado, castraveți, orez, nori',
    price: '98',
    image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=600&q=80',
    tag: 'Premium'
  },
  {
    id: '4',
    title: 'Miso Ramen Sushi',
    description: 'Fuziunea perfectă între tradițional și modern',
    ingredients: 'Porc chashu, ouă marinate, nori, ceapă verde, orez sushi',
    price: '110',
    image: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=600&q=80',
    tag: 'Chef Special'
  },
  {
    id: '5',
    title: 'Tuna Sashimi',
    description: 'Tonul cel mai fin, tăiat cu precizie chirurgicală',
    ingredients: 'Ton bluefin, ghimbir murat, wasabi, sos soia ponzu',
    price: '120',
    image: 'https://images.unsplash.com/photo-1534482421-64566f976cfa?w=600&q=80',
    tag: 'Exclusiv'
  },
  {
    id: '6',
    title: 'Tempura Uramaki',
    description: 'Crocant în exterior, delicat în interior',
    ingredients: 'Creveți tempura, cream cheese, avocado, icre tobiko portocalii',
    price: '85',
    image: 'https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=600&q=80',
    tag: 'Popular'
  }
];

// ── STATE ───────────────────────────────────────────────────────────────────
let products      = [];
let editingId     = null;
let deletingId    = null;
let adminLoggedIn = false;
let notifTimer    = null;

// ── STORAGE ─────────────────────────────────────────────────────────────────
function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) { products = JSON.parse(raw); return; }
  } catch (e) { /* ignore */ }
  products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
}

function saveProducts() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); } catch (e) { /* ignore */ }
}

// ── PAGE ROUTER ─────────────────────────────────────────────────────────────
function showPage(name) {
  ['home', 'login', 'admin'].forEach(p => {
    document.getElementById('page-' + p).style.display = (p === name) ? '' : 'none';
  });
  window.scrollTo(0, 0);
  if (name === 'home')  renderProducts();
  if (name === 'admin') renderAdmin();
}

// ── NAV ─────────────────────────────────────────────────────────────────────
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}
function closeMenu() {
  document.getElementById('navLinks').classList.remove('open');
}

window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50);
});

// ── HERO ─────────────────────────────────────────────────────────────────────
const heroImg = document.getElementById('heroImg');

function heroReady() {
  heroImg.classList.add('loaded');
  setTimeout(() => document.getElementById('heroContent').classList.add('visible'), 150);
}

heroImg.addEventListener('load', heroReady);
if (heroImg.complete) heroReady();

// ── SCROLL REVEAL ─────────────────────────────────────────────────────────────
function revealCards() {
  document.querySelectorAll('.product-card:not(.revealed)').forEach((card, i) => {
    if (card.getBoundingClientRect().top < window.innerHeight - 60) {
      setTimeout(() => card.classList.add('revealed'), i * 80);
    }
  });
}

window.addEventListener('scroll', revealCards);

// ── RENDER PRODUCTS ───────────────────────────────────────────────────────────
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  grid.innerHTML = products.map((p, i) => `
    <div class="product-card" style="transition-delay:${i * 0.06}s"
         onclick="openProductModal('${p.id}')">
      <div class="card-img-wrap">
        ${p.image
          ? `<img class="card-img" src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" />`
          : `<div class="card-no-img">🍱</div>`}
        <div class="card-overlay"></div>
        ${p.tag ? `<span class="card-tag">${esc(p.tag)}</span>` : ''}
      </div>
      <div class="card-body">
        <h3 class="card-title">${esc(p.title)}</h3>
        ${p.description  ? `<p class="card-desc">${esc(p.description)}</p>`  : ''}
        ${p.ingredients  ? `<p class="card-ingr">${esc(p.ingredients)}</p>`  : ''}
        <div class="card-footer">
          <div class="card-price">${esc(p.price)}<sub>lei</sub></div>
          <button class="card-btn"
            onclick="event.stopPropagation(); openProductModal('${p.id}')">
            Detalii
          </button>
        </div>
      </div>
    </div>
  `).join('');

  setTimeout(revealCards, 100);
}

// ── PRODUCT DETAIL MODAL ──────────────────────────────────────────────────────
function openProductModal(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;

  document.getElementById('productModalInner').innerHTML = `
    ${p.image
      ? `<img class="pm-img" src="${esc(p.image)}" alt="${esc(p.title)}" />`
      : `<div class="pm-no-img">🍱</div>`}
    <div class="pm-info">
      ${p.tag ? `<span class="pm-tag">${esc(p.tag)}</span>` : ''}
      <h2 class="pm-title">${esc(p.title)}</h2>
      ${p.description ? `<p class="pm-desc">${esc(p.description)}</p>` : ''}
      ${p.ingredients ? `
        <div class="pm-ingr-lbl">Ingrediente</div>
        <div class="pm-ingr">${esc(p.ingredients)}</div>` : ''}
      <div class="pm-price">${esc(p.price)}<sub>lei</sub></div>
      <button class="modal-close"
        style="margin-top:20px;width:auto;padding:10px 24px;border-radius:3px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;font-family:inherit"
        onclick="closeProductModal()">
        Închide
      </button>
    </div>
  `;

  document.getElementById('productModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeProductModal(e) {
  // allow click on backdrop to close
  if (e && e.target !== document.getElementById('productModal')) return;
  document.getElementById('productModal').style.display = 'none';
  document.body.style.overflow = '';
}

// ── AUTH ──────────────────────────────────────────────────────────────────────
function doLogin() {
  const pass = document.getElementById('loginPass').value;
  if (pass === ADMIN_PASSWORD) {
    adminLoggedIn = true;
    document.getElementById('loginPass').value = '';
    document.getElementById('loginError').classList.remove('show');
    showPage('admin');
  } else {
    document.getElementById('loginError').classList.add('show');
    document.getElementById('loginPass').select();
  }
}

function doLogout() {
  adminLoggedIn = false;
  showPage('home');
}

// ── ADMIN TABLE ───────────────────────────────────────────────────────────────
function renderAdmin() {
  if (!adminLoggedIn) { showPage('login'); return; }

  document.getElementById('adminCount').textContent = products.length + ' produse în meniu';
  const tbody = document.getElementById('adminTableBody');

  if (products.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="5">
        <div class="empty-state">Nu există produse. Adaugă primul produs! 🍣</div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = products.map(p => `
    <tr>
      <td>
        ${p.image
          ? `<img class="admin-thumb" src="${esc(p.image)}" alt="${esc(p.title)}" />`
          : `<div class="admin-thumb-ph">🍣</div>`}
      </td>
      <td>
        <div class="admin-name">${esc(p.title)}</div>
        <div class="admin-desc-cell">
          ${p.description ? esc(p.description).slice(0, 65) + (p.description.length > 65 ? '…' : '') : ''}
        </div>
      </td>
      <td>${p.tag ? `<span class="tag-chip">${esc(p.tag)}</span>` : ''}</td>
      <td><div class="admin-price">${esc(p.price)}<sub>lei</sub></div></td>
      <td>
        <button class="btn-edit" onclick="openEditForm('${p.id}')">Editează</button>
        <button class="btn-del"  onclick="openDeleteModal('${p.id}')">Șterge</button>
      </td>
    </tr>
  `).join('');
}

// ── FORM MODAL ────────────────────────────────────────────────────────────────
function openAddForm() {
  editingId = null;
  document.getElementById('formModalTitle').textContent = 'Adaugă Produs Nou';
  document.getElementById('fTitle').value = '';
  document.getElementById('fDesc').value  = '';
  document.getElementById('fIngr').value  = '';
  document.getElementById('fPrice').value = '';
  document.getElementById('fTag').value   = '';
  document.getElementById('fImg').value   = '';
  document.getElementById('imgPreview').style.display = 'none';
  document.getElementById('formModal').style.display  = 'flex';
  document.body.style.overflow = 'hidden';
}

function openEditForm(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  editingId = id;
  document.getElementById('formModalTitle').textContent = 'Editează Produs';
  document.getElementById('fTitle').value = p.title       || '';
  document.getElementById('fDesc').value  = p.description || '';
  document.getElementById('fIngr').value  = p.ingredients || '';
  document.getElementById('fPrice').value = p.price       || '';
  document.getElementById('fTag').value   = p.tag         || '';
  document.getElementById('fImg').value   = p.image       || '';
  previewImg();
  document.getElementById('formModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeFormModal() {
  document.getElementById('formModal').style.display = 'none';
  document.body.style.overflow = '';
}

function previewImg() {
  const url  = document.getElementById('fImg').value.trim();
  const wrap = document.getElementById('imgPreview');
  const el   = document.getElementById('imgPreviewEl');
  if (url) {
    el.src = url;
    wrap.style.display = 'block';
    el.onerror = () => { wrap.style.display = 'none'; };
  } else {
    wrap.style.display = 'none';
  }
}

function saveProduct() {
  const title = document.getElementById('fTitle').value.trim();
  const price = document.getElementById('fPrice').value.trim();
  if (!title || !price) { notify('Titlul și prețul sunt obligatorii!', 'error'); return; }

  const data = {
    title,
    description: document.getElementById('fDesc').value.trim(),
    ingredients: document.getElementById('fIngr').value.trim(),
    price,
    tag:   document.getElementById('fTag').value.trim(),
    image: document.getElementById('fImg').value.trim()
  };

  if (editingId) {
    const idx = products.findIndex(x => x.id === editingId);
    if (idx > -1) products[idx] = { ...data, id: editingId };
    notify('Produs actualizat cu succes!');
  } else {
    products.push({ ...data, id: Date.now().toString() });
    notify('Produs adăugat cu succes!');
  }

  saveProducts();
  closeFormModal();
  renderAdmin();
}

// ── DELETE ────────────────────────────────────────────────────────────────────
function openDeleteModal(id) {
  deletingId = id;
  document.getElementById('deleteModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeDeleteModal() {
  deletingId = null;
  document.getElementById('deleteModal').style.display = 'none';
  document.body.style.overflow = '';
}

function confirmDelete() {
  if (!deletingId) return;
  products = products.filter(x => x.id !== deletingId);
  saveProducts();
  closeDeleteModal();
  notify('Produs șters.');
  renderAdmin();
}

// ── NOTIFICATION ──────────────────────────────────────────────────────────────
function notify(msg, type = 'success') {
  const el = document.getElementById('notification');
  el.textContent = msg;
  el.className   = 'show ' + type;
  clearTimeout(notifTimer);
  notifTimer = setTimeout(() => { el.className = ''; }, 3200);
}

// ── UTILS ─────────────────────────────────────────────────────────────────────
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;');
}

// ── INIT ──────────────────────────────────────────────────────────────────────
loadProducts();
renderProducts();