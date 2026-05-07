/* =============================================
   DIGITAL HAAT — CORE APPLICATION JS
   localStorage-first, PHP API optional
   ============================================= */

const API = 'api/';
const USE_API = false; // set true if running on XAMPP/WAMP

/* ---------- SEED DEMO DATA ---------- */
(function seedDemo(){
  if (localStorage.getItem('dh_seeded')) return;
  const shops = [
    { id:1, vendor_id:2, name:"Ramesh Flower Shop", description:"Fresh flowers for pooja, decoration & gifting", category:"Flowers", banner:"images/Flowershop.jfif", active:true },
    { id:2, vendor_id:3, name:"Gupta's Fruit Corner", description:"Farm-fresh fruits delivered daily", category:"Fruits", banner:"images/fruitshop.jfif", active:true },
    { id:3, vendor_id:4, name:"Shakes & Juice Center", description:"Street fresh, naturally best beverages", category:"Beverages", banner:"images/shakeandjuice.jfif", active:true },
    { id:4, vendor_id:5, name:"Sharma's Accessories", description:"Wear natural, look natural", category:"Accessories", banner:"images/Accessories.jfif", active:true }
  ];
  const products = [
    { id:1,  shop_id:1, name:"Red Roses",    price:50,  stock:100, image:"images/red_roses.jfif",  unit:"bunch", description:"Fresh red roses", active:true },
    { id:2,  shop_id:1, name:"Marigold",     price:40,  stock:200, image:"images/marigold.jfif",   unit:"bunch", description:"Bright marigolds", active:true },
    { id:3,  shop_id:1, name:"Jasmine",      price:60,  stock:80,  image:"images/jasmine.jfif",    unit:"bunch", description:"Fragrant jasmine", active:true },
    { id:4,  shop_id:2, name:"Fresh Apples", price:120, stock:50,  image:"images/apple.jfif",      unit:"kg",    description:"Crisp apples",    active:true },
    { id:5,  shop_id:2, name:"Bananas",      price:40,  stock:150, image:"images/bananas.jfif",    unit:"dozen", description:"Ripe bananas",    active:true },
    { id:6,  shop_id:2, name:"Mangoes",      price:80,  stock:60,  image:"images/mango.jfif",      unit:"kg",    description:"Sweet mangoes",   active:true },
    { id:7,  shop_id:2, name:"Oranges",      price:60,  stock:90,  image:"images/oranges.jfif",    unit:"kg",    description:"Juicy oranges",   active:true },
    { id:8,  shop_id:3, name:"Mango Shake",  price:80,  stock:30,  image:"images/shakeandjuice.jfif", unit:"glass", description:"Fresh mango shake", active:true },
    { id:9,  shop_id:3, name:"Fresh Juice",  price:60,  stock:30,  image:"images/shakeandjuice.jfif", unit:"glass", description:"Mixed fruit juice", active:true },
    { id:10, shop_id:4, name:"Bangles Set",  price:150, stock:40,  image:"images/Accessories.jfif",  unit:"set",   description:"Handcrafted bangles", active:true },
    { id:11, shop_id:4, name:"Hair Clips",   price:50,  stock:80,  image:"images/Accessories.jfif",  unit:"pack",  description:"Decorative clips", active:true }
  ];
  const users = [
    { id:1, name:"Admin",          email:"admin@dh.com",    password:"admin123",    role:"admin"    },
    { id:2, name:"Ramesh Kumar",   email:"ramesh@dh.com",   password:"vendor123",   role:"vendor"   },
    { id:3, name:"Gupta Ji",       email:"gupta@dh.com",    password:"vendor123",   role:"vendor"   },
    { id:4, name:"Shake Wala",     email:"shake@dh.com",    password:"vendor123",   role:"vendor"   },
    { id:5, name:"Sharma Ji",      email:"sharma@dh.com",   password:"vendor123",   role:"vendor"   },
    { id:6, name:"Test Customer",  email:"customer@dh.com", password:"customer123", role:"customer" }
  ];
  localStorage.setItem('dh_shops',    JSON.stringify(shops));
  localStorage.setItem('dh_products', JSON.stringify(products));
  localStorage.setItem('dh_users',    JSON.stringify(users));
  localStorage.setItem('dh_orders',   JSON.stringify([]));
  localStorage.setItem('dh_seeded',   '1');
})();

/* ---------- STATE HELPERS ---------- */
const Store = {
  get: k => JSON.parse(localStorage.getItem(k) || 'null'),
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  getUser:     () => Store.get('dh_currentUser'),
  getCart:     () => Store.get('dh_cart')     || [],
  getWishlist: () => Store.get('dh_wishlist') || [],
  getProducts: () => Store.get('dh_products') || [],
  getShops:    () => Store.get('dh_shops')    || [],
  getUsers:    () => Store.get('dh_users')    || [],
  getOrders:   () => Store.get('dh_orders')   || []
};

/* ---------- AUTH ---------- */
const Auth = {
  login(email, password) {
    const users = Store.getUsers();
    const u = users.find(x => x.email === email && x.password === password);
    if (!u) throw new Error('Invalid email or password');
    Store.set('dh_currentUser', u);
    return u;
  },
  register({ name, email, password, role, shopName, shopDesc, shopCategory }) {
    const users = Store.getUsers();
    if (users.find(x => x.email === email)) throw new Error('Email already registered');
    const id = Date.now();
    const u = { id, name, email, password, role: role || 'customer' };
    users.push(u);
    Store.set('dh_users', users);
    // auto-create shop for vendor
    if (role === 'vendor' && shopName) {
      const shops = Store.getShops();
      shops.push({ id: id + 1, vendor_id: id, name: shopName, description: shopDesc || '', category: shopCategory || 'General', banner: '', active: true });
      Store.set('dh_shops', shops);
    }
    Store.set('dh_currentUser', u);
    return u;
  },
  logout() { localStorage.removeItem('dh_currentUser'); },
  requireAuth(role) {
    const u = Store.getUser();
    if (!u) { location.href = 'auth.html'; return null; }
    if (role && u.role !== role) { Toast.error('Access denied'); location.href = 'index.html'; return null; }
    return u;
  }
};

/* ---------- CART ---------- */
const Cart = {
  add(product, qty = 1) {
    const cart = Store.getCart();
    const ex = cart.find(x => x.id === product.id);
    if (ex) { ex.qty += qty; } else { cart.push({ ...product, qty }); }
    Store.set('dh_cart', cart);
    Cart.updateBadge();
    Toast.success(`${product.name} added to cart`);
  },
  remove(id) {
    const cart = Store.getCart().filter(x => x.id !== id);
    Store.set('dh_cart', cart);
    Cart.updateBadge();
  },
  updateQty(id, qty) {
    const cart = Store.getCart();
    const item = cart.find(x => x.id === id);
    if (!item) return;
    item.qty = Math.max(1, qty);
    Store.set('dh_cart', cart);
    Cart.updateBadge();
  },
  clear() { Store.set('dh_cart', []); Cart.updateBadge(); },
  total() { return Store.getCart().reduce((s, x) => s + x.price * x.qty, 0); },
  count() { return Store.getCart().reduce((s, x) => s + x.qty, 0); },
  updateBadge() {
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = Cart.count();
      el.style.display = Cart.count() > 0 ? 'inline' : 'none';
    });
  }
};

/* ---------- WISHLIST ---------- */
const Wishlist = {
  add(product) {
    const wl = Store.getWishlist();
    if (wl.find(x => x.id === product.id)) { Toast.info('Already in wishlist'); return; }
    wl.push(product);
    Store.set('dh_wishlist', wl);
    Wishlist.updateBadge();
    Toast.success(`${product.name} saved to wishlist`);
  },
  remove(id) {
    const wl = Store.getWishlist().filter(x => x.id !== id);
    Store.set('dh_wishlist', wl);
    Wishlist.updateBadge();
  },
  has(id) { return !!Store.getWishlist().find(x => x.id === id); },
  updateBadge() {
    document.querySelectorAll('.wishlist-count').forEach(el => {
      el.textContent = Store.getWishlist().length;
    });
  }
};

/* ---------- PRODUCTS ---------- */
const Products = {
  getByShop: (shopId) => Store.getProducts().filter(p => p.shop_id === shopId && p.active),
  getAll:    ()       => Store.getProducts().filter(p => p.active),
  add(data) {
    const prods = Store.getProducts();
    const item = { ...data, id: Date.now(), active: true };
    prods.push(item);
    Store.set('dh_products', prods);
    return item;
  },
  update(id, data) {
    const prods = Store.getProducts().map(p => p.id === id ? { ...p, ...data } : p);
    Store.set('dh_products', prods);
  },
  delete(id) {
    const prods = Store.getProducts().map(p => p.id === id ? { ...p, active: false } : p);
    Store.set('dh_products', prods);
  }
};

/* ---------- SHOPS ---------- */
const Shops = {
  getByVendor: (vid) => Store.getShops().filter(s => s.vendor_id === vid && s.active),
  getAll:      ()    => Store.getShops().filter(s => s.active),
  add(data, vendorId) {
    const shops = Store.getShops();
    const shop = { ...data, id: Date.now(), vendor_id: vendorId, active: true };
    shops.push(shop);
    Store.set('dh_shops', shops);
    return shop;
  },
  update(id, data) {
    const shops = Store.getShops().map(s => s.id === id ? { ...s, ...data } : s);
    Store.set('dh_shops', shops);
  },
  delete(id) {
    const shops = Store.getShops().map(s => s.id === id ? { ...s, active: false } : s);
    Store.set('dh_shops', shops);
  }
};

/* ---------- ORDERS ---------- */
const Orders = {
  place(orderData) {
    const orders = Store.getOrders();
    const order = { ...orderData, id: Date.now(), status: 'confirmed', created_at: new Date().toISOString() };
    orders.unshift(order);
    Store.set('dh_orders', orders);
    Cart.clear();
    return order;
  },
  getByUser: (uid) => Store.getOrders().filter(o => o.customer_id === uid)
};

/* ---------- TOAST NOTIFICATIONS ---------- */
const Toast = {
  container: null,
  init() {
    if (document.getElementById('toast-container')) return;
    const c = document.createElement('div');
    c.id = 'toast-container';
    document.body.appendChild(c);
    Toast.container = c;
  },
  show(msg, type = 'success') {
    Toast.init();
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    const icons = { success:'✅', error:'❌', info:'ℹ️', warning:'⚠️' };
    t.innerHTML = `<span class="toast-icon">${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
    document.getElementById('toast-container').appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3000);
  },
  success: m => Toast.show(m, 'success'),
  error:   m => Toast.show(m, 'error'),
  info:    m => Toast.show(m, 'info'),
  warning: m => Toast.show(m, 'warning')
};

/* ---------- PRODUCT CARD BUILDER ---------- */
function buildProductCard(p, opts = {}) {
  const inWL = Wishlist.has(p.id);
  return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img-wrap">
        <img src="${p.image || 'images/placeholder.png'}" alt="${p.name}" onerror="this.src='https://placehold.co/300x220/1a1a2e/gold?text=🛍️'">
        <button class="btn-wishlist ${inWL?'active':''}" onclick="toggleWishlist(${p.id})" title="${inWL?'Remove from wishlist':'Save'}">
          ${inWL ? '❤️' : '🤍'}
        </button>
        ${p.stock < 10 ? `<span class="badge-low">Low Stock</span>` : ''}
      </div>
      <div class="product-info">
        <h4>${p.name}</h4>
        <p class="product-desc">${p.description || ''}</p>
        <div class="price-row">
          <span class="product-price" id="price-${p.id}">₹${p.price}</span>
          <span class="product-unit">/ ${p.unit}</span>
        </div>
        <div class="qty-control">
          <button class="qty-btn" onclick="changeQty(${p.id}, -1, ${p.price})">−</button>
          <span class="qty-display" id="qty-${p.id}">1</span>
          <button class="qty-btn" onclick="changeQty(${p.id}, 1, ${p.price})">+</button>
        </div>
        <div class="card-actions">
          <button class="btn-cart" onclick="addToCartFromCard(${p.id})">🛒 Add to Cart</button>
          ${opts.showShop ? `<a href="shop.html?id=${p.shop_id}" class="btn-secondary">View Shop</a>` : ''}
        </div>
      </div>
    </div>`;
}

/* ---------- QTY CONTROLS ---------- */
const qtyMap = {};
function changeQty(productId, delta, basePrice) {
  qtyMap[productId] = Math.max(1, (qtyMap[productId] || 1) + delta);
  const qEl = document.getElementById(`qty-${productId}`);
  const pEl = document.getElementById(`price-${productId}`);
  if (qEl) qEl.textContent = qtyMap[productId];
  if (pEl) pEl.textContent = `₹${basePrice * qtyMap[productId]}`;
}

function addToCartFromCard(productId) {
  const prods = Products.getAll();
  const p = prods.find(x => x.id === productId);
  if (!p) return;
  const qty = qtyMap[productId] || 1;
  Cart.add(p, qty);
}

function toggleWishlist(productId) {
  const p = Products.getAll().find(x => x.id === productId);
  if (!p) return;
  if (Wishlist.has(productId)) {
    Wishlist.remove(productId);
    Toast.info('Removed from wishlist');
  } else {
    Wishlist.add(p);
  }
  // refresh button
  const btn = document.querySelector(`.product-card[data-id="${productId}"] .btn-wishlist`);
  if (btn) { btn.textContent = Wishlist.has(productId) ? '❤️' : '🤍'; btn.classList.toggle('active', Wishlist.has(productId)); }
  Wishlist.updateBadge();
}

/* ---------- NAV AUTH STATE ---------- */
function updateNav() {
  const u = Store.getUser();
  const authBtns = document.getElementById('nav-auth');
  if (!authBtns) return;
  if (u) {
    authBtns.innerHTML = `
      <a href="${u.role === 'vendor' ? 'vendor-dashboard.html' : 'customer-dashboard.html'}" class="nav-user">
        <span class="nav-avatar">${u.name[0].toUpperCase()}</span> ${u.name}
      </a>
      <button class="btn-logout" onclick="Auth.logout(); location.href='index.html'">Logout</button>`;
  } else {
    authBtns.innerHTML = `<a href="auth.html" class="btn-login">Login / Register</a>`;
  }
  Cart.updateBadge();
  Wishlist.updateBadge();
}

/* ---------- SEARCH ---------- */
function initSearch(inputId, listId, data) {
  const input = document.getElementById(inputId);
  const list  = document.getElementById(listId);
  if (!input || !list) return;
  input.addEventListener('input', () => {
    const q = input.value.toLowerCase().trim();
    list.innerHTML = '';
    if (!q) { list.style.display = 'none'; return; }
    const results = data.filter(x => x.name.toLowerCase().includes(q)).slice(0, 8);
    if (!results.length) { list.style.display = 'none'; return; }
    results.forEach(r => {
      const d = document.createElement('div');
      d.innerHTML = `<img src="${r.image||''}" onerror="this.style.display='none'"> ${r.name} <span>₹${r.price}/${r.unit}</span>`;
      d.onclick = () => { addToCartFromCard(r.id); list.style.display = 'none'; input.value = ''; };
      list.appendChild(d);
    });
    list.style.display = 'block';
  });
  document.addEventListener('click', e => { if (!input.contains(e.target)) list.style.display = 'none'; });
}

/* ---------- LOADING ---------- */
const Loader = {
  show() {
    let el = document.getElementById('global-loader');
    if (!el) {
      el = document.createElement('div');
      el.id = 'global-loader';
      el.innerHTML = '<div class="spinner"></div>';
      document.body.appendChild(el);
    }
    el.style.display = 'flex';
  },
  hide() {
    const el = document.getElementById('global-loader');
    if (el) el.style.display = 'none';
  }
};

/* ---------- INIT ON LOAD ---------- */
document.addEventListener('DOMContentLoaded', () => {
  updateNav();
  document.getElementById('footerYear') && (document.getElementById('footerYear').textContent = new Date().getFullYear());
});
