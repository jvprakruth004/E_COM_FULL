/* Ecommerce SPA client (no HTML/CSS regeneration). */

const API_BASE = '';

const el = (id) => document.getElementById(id);

const state = {
  token: null,
  user: null,
  cart: { items: [] },
};

function qs(selector, root = document) {
  return root.querySelector(selector);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}

function resolveImageUrl(image) {
  if (!image) return '';
  if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('data:')) {
    return image;
  }
  if (image.startsWith('/')) {
    return image;
  }
  return '/' + image;
}

function toast(message, type = 'info') {
  const host = el('toastHost');
  if (!host) return;
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.textContent = message;
  host.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateY(6px)';
    setTimeout(() => t.remove(), 250);
  }, 2400);
}

function setSpinner(visible) {
  const s = el('spinner');
  if (!s) return;
  s.style.display = visible ? 'block' : 'none';
}

function getAuthHeaders() {
  const token = state.token;
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

async function apiFetch(path, { method = 'GET', headers = {}, body = null, signal } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(body != null ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body != null ? JSON.stringify(body) : undefined,
    signal,
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  let data = null;
  if (isJson) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  } else {
    try {
      data = await res.text();
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    // Prefer validation issues array if present
    const msg =
      (data && (data.message || data.error)) ||
      (Array.isArray(data?.issues) ? data.issues.join(', ') : null) ||
      `Request failed (${res.status})`;

    const err = new Error(msg);
    err.status = res.status;
    err.data = data;

    // Handle common status messages more precisely for UI
    if (res.status === 400) err.displayTitle = 'Bad Request';
    if (res.status === 401) err.displayTitle = 'Unauthorized';
    if (res.status === 403) err.displayTitle = 'Forbidden';
    if (res.status === 404) err.displayTitle = 'Not Found';
    if (res.status >= 500) err.displayTitle = 'Server Error';

    throw err;
  }

  return data;
}

function loadAuthFromStorage() {
  try {
    state.token = localStorage.getItem('token');
    state.user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    state.token = null;
    state.user = null;
  }
}

function persistAuth() {
  if (state.token) localStorage.setItem('token', state.token);
  else localStorage.removeItem('token');

  if (state.user) localStorage.setItem('user', JSON.stringify(state.user));
  else localStorage.removeItem('user');
}

function setAuthUI() {
  const authBtn = el('authBtn');
  const logoutBtn = el('logoutBtn');
  if (!authBtn || !logoutBtn) return;

  const isAuthed = Boolean(state.token);
  authBtn.style.display = isAuthed ? 'none' : 'inline-flex';
  logoutBtn.style.display = isAuthed ? 'inline-flex' : 'none';

  // Some templates show role in dashboard; keep minimal.
}

// -------- Router --------
function normalizePath(p) {
  if (!p) return '/';
  const clean = p.split('#')[0].split('?')[0];
  return clean.startsWith('/') ? clean : `/${clean}`;
}

function parseQuery(search) {
  const sp = new URLSearchParams(search || '');
  const out = {};
  for (const [k, v] of sp.entries()) out[k] = v;
  return out;
}

function routeToView(pathname) {
  const view = el('view');
  if (!view) return;

  const routes = [
    { pattern: /^\/$/, render: renderHome },
    { pattern: /^\/products$/, render: renderProducts },
    { pattern: /^\/products\/([^/]+)$/, render: renderProductDetails },
    { pattern: /^\/login$/, render: renderLogin },
    { pattern: /^\/register$/, render: renderRegister },
    { pattern: /^\/cart$/, render: renderCart },
    { pattern: /^\/checkout$/, render: renderCheckout },
    { pattern: /^\/dashboard$/, render: renderDashboard },
  ];

  let matched = false;
  for (const r of routes) {
    const m = pathname.match(r.pattern);
    if (m) {
      matched = true;
      const args = m.slice(1);
      Promise.resolve(r.render(...args)).catch((e) => {
        console.error(e);
        toast(e.message || 'Failed to render', 'error');
        view.innerHTML = `<div class="card"><h2>Something went wrong</h2><p>${escapeHtml(e.message || 'Failed')}</p></div>`;
      });
      break;
    }
  }

  if (!matched) {
    view.innerHTML = `<div class="card"><h2>Page not found</h2><p>Route ${escapeHtml(pathname)} does not exist.</p></div>`;
  }
}

function navigate(path) {
  window.location.hash = `#${path}`;
}

function currentRoute() {
  const raw = window.location.hash.replace(/^#/, '');
  const path = normalizePath(raw);
  const url = new URL(window.location.href);
  // Use hash for query too if needed; fallback empty.
  const hashPart = window.location.hash || '';
  const queryIndex = hashPart.indexOf('?');
  const search = queryIndex >= 0 ? hashPart.slice(queryIndex) : '';
  return { pathname: path, query: parseQuery(search) };
}

function initRouter() {
  // Hash links via data-route buttons
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest && e.target.closest('[data-route]');
    if (!btn) return;
    const route = btn.getAttribute('data-route');
    if (!route) return;
    // Map buttons to routes
    if (route === 'home') return navigate('/');
    if (route === 'products') return navigate('/products');
    if (route === 'cart') return navigate('/cart');
    if (route === 'dashboard') return navigate('/dashboard');
    if (route === 'login') return navigate('/login');
  });

  window.addEventListener('hashchange', () => {
    const { pathname } = currentRoute();
    routeToView(pathname);
    updateActiveNav();
  });

  // First load
  const { pathname } = currentRoute();
  if (!window.location.hash) navigate('/');
  else routeToView(pathname);
  updateActiveNav();
}

function updateActiveNav() {
  const nav = qs('.nav-links');
  if (!nav) return;
  const { pathname } = currentRoute();
  const links = Array.from(nav.querySelectorAll('[data-route]'));

  const active = (() => {
    if (pathname === '/') return 'home';
    if (pathname === '/products') return 'products';
    if (pathname === '/cart') return 'cart';
    if (pathname === '/dashboard') return 'dashboard';
    return null;
  })();

  for (const b of links) {
    b.classList.toggle('active', b.getAttribute('data-route') === active);
  }

  // also auth button route state handled by setAuthUI
}

// -------- View helpers --------
function card(title, bodyHtml) {
  return `<div class="card">
    <h2>${escapeHtml(title)}</h2>
    ${bodyHtml}
  </div>`;
}

function renderView(html) {
  const view = el('view');
  view.innerHTML = html;
}

async function requireAuthOrRedirect() {
  if (!state.token) {
    toast('Please login to continue', 'info');
    navigate('/login');
    return false;
  }
  return true;
}

// -------- Pages --------
async function renderHome() {
  state.user = state.user || null;
  setAuthUI();

  const products = await apiFetch('/api/products').catch(() => null);
  const list = (products && products.products) || (products && products.data) || [];

  renderView(
    `<section class="hero">
      <div class="hero-inner">
        <div>
          <h1>Shop. Checkout. Track Orders.</h1>
          <p class="muted">JWT protected cart & orders • Admin dashboard</p>
          <div class="row" style="gap:10px; margin-top:14px;">
            <button class="btn" data-route="products">Browse Products</button>
            <button class="btn btn-secondary" data-route="cart">Go to Cart</button>
          </div>
        </div>
      </div>
    </section>
    ${card('Featured Products', list.length ? `<div class="grid">${list
      .slice(0, 6)
      .map(
        (p) => `
        <div class="item-card">
          <img alt="${escapeHtml(p.title)}" src="${resolveImageUrl(p.image || '')}" class="product-img" onerror="this.style.display='none'"/>
          <div class="item-body">
            <div class="item-title">${escapeHtml(p.title)}</div>
            <div class="item-meta muted">${escapeHtml(p.category || '')}</div>
            <div class="item-price">$${escapeHtml(p.price)}</div>
            <div class="row" style="justify-content:space-between; margin-top:10px;">
              <button class="btn btn-ghost" data-product-id="${escapeHtml(p._id || p.id)}">Details</button>
              <button class="btn" data-add-to-cart="${escapeHtml(p._id || p.id)}">Add</button>
            </div>
          </div>
        </div>`
      )
      .join('')}</div>` : `<p class="muted">No products available.</p>` )}
    <div style="margin-top:14px;" class="muted">${state.token ? `Logged in as <b>${escapeHtml(state.user?.name || state.user?.email || '')}</b>` : 'Login to manage cart & orders.'}</div>`
  );

  // Bind buttons
  bindProductActions();
}

async function renderProducts() {
  setAuthUI();

  setSpinner(true);
  try {
    const data = await apiFetch('/api/products');
    console.log('[Products] API response:', data);

    const products = data?.products || [];
    if (!qs('view')) {
      // In case markup changes; avoid silent failures.
      console.warn('[Products] #view not found');
    }

    renderView(
      `${card(
        'Products',
        products.length
          ? `<div class="row" style="gap:10px; flex-wrap:wrap;">
              <button class="btn btn-secondary" id="refreshProducts">Refresh</button>
            </div>
            <div class="grid" style="grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top:14px;">
              ${products
                .map((p) => {
                  const id = p._id || p.id;
                  const img = resolveImageUrl(p.image || '');
                  return `
                    <div class="card anim-pop" data-product-card="${escapeHtml(String(id))}" style="display:flex; flex-direction:column; height:100%;">
                      <img alt="${escapeHtml(p.title)}" src="${escapeHtml(img)}" class="product-img" style="flex:0 0 auto;" onerror="this.onerror=null;this.src='https://placehold.co/600x400?text=No+Image';" />
                      <div style="display:flex; flex-direction:column; gap:8px; flex:1; padding-top:10px;">
                        <div style="font-weight:900;">${escapeHtml(p.title || '')}</div>
                        <div class="muted">${escapeHtml(p.category || '')}</div>
                        <div class="price">$${escapeHtml(p.price ?? 0)}</div>
                        <div class="muted">Stock: ${escapeHtml(p.stock ?? 0)}</div>
                        <div style="margin-top:auto; display:flex; gap:10px; flex-wrap:wrap;">
                          <button class="btn btn-ghost" data-product-id="${escapeHtml(String(id))}" style="flex:1;">Details</button>
                          <button class="btn" data-add-to-cart="${escapeHtml(String(id))}" style="flex:1;">Add</button>
                        </div>
                      </div>
                    </div>`;
                })
                .join('')}
            </div>
            <style>
              @media (max-width: 980px){
                #view .grid[style*='repeat(4']{grid-template-columns: repeat(2, minmax(0, 1fr)) !important;}
              }
              @media (max-width: 640px){
                #view .grid[style*='repeat(4']{grid-template-columns: 1fr !important;}
              }
            </style>`
          : `<div class="muted">No products available.</div>
             <div style="margin-top:14px;">
               <button class="btn btn-secondary" id="refreshProducts">Refresh</button>
             </div>`
      )}`
    );

    qs('#refreshProducts')?.addEventListener('click', () => renderProducts());
    bindProductActions();
  } finally {
    setSpinner(false);
  }
}

async function renderProductDetails(productId) {
  setAuthUI();
  if (!productId) {
    renderView(card('Product not found', `<p class="muted">No product id provided.</p>`));
    return;
  }

  setSpinner(true);
  const p = await apiFetch(`/api/products/${encodeURIComponent(productId)}`).finally(() => setSpinner(false));

  const prod = p.product || p;

  renderView(
    `${card(
      prod.title || 'Product',
      `<div class="product-detail">
        <div class="product-image">
          <img alt="${escapeHtml(prod.title)}" src="${resolveImageUrl(prod.image || '')}" class="product-img" onerror="this.style.display='none'"/>
        </div>
        <div class="product-info">
          <div class="muted">${escapeHtml(prod.category || '')}</div>
          <div class="item-price" style="font-size:1.4rem; margin-top:6px;">$${escapeHtml(prod.price)}</div>
          <p class="muted" style="margin-top:10px;">${escapeHtml(prod.description || '')}</p>
          <div class="row" style="gap:10px; margin-top:14px; flex-wrap:wrap;">
            <button class="btn" id="addSingleToCart">Add to Cart</button>
            <button class="btn btn-secondary" id="goCart">View Cart</button>
          </div>
        </div>
      </div>`
    )}`
  );

  qs('#addSingleToCart')?.addEventListener('click', async () => {
    const ok = await requireAuthOrRedirect();
    if (!ok) return;
    setSpinner(true);
    try {
      await apiFetch('/api/cart/items', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: { productId: prod._id || prod.id, quantity: 1 },
      });
      await refreshCart();
      toast('Added to cart', 'success');
    } catch (e) {
      toast(e.message || 'Failed to add to cart', 'error');
    } finally {
      setSpinner(false);
    }
  });

  qs('#goCart')?.addEventListener('click', () => navigate('/cart'));
}

async function renderLogin() {
  setAuthUI();
  renderView(
    `${card(
      'Login',
      `<form id="loginForm" class="form">
        <label>Name or Email</label>
        <input name="email" type="email" placeholder="Email" required />
        <label>Password</label>
        <input name="password" type="password" placeholder="Password" required />
        <div class="row" style="gap:10px; margin-top:14px;">
          <button class="btn" type="submit">Login</button>
          <button class="btn btn-secondary" type="button" id="toRegister">Register</button>
        </div>
        <div class="muted" style="margin-top:10px;">No refresh tokens—client stores JWT in localStorage.</div>
      </form>`
    )}`
  );

  qs('#toRegister')?.addEventListener('click', () => navigate('/register'));

  qs('#loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get('email');
    const password = fd.get('password');

    setSpinner(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });

      state.token = data.token;
      state.user = data.user;
      persistAuth();
      setAuthUI();

      await refreshCart();
      toast('Login successful', 'success');
      navigate('/dashboard');
    } catch (err) {
      toast(err.message || 'Login failed', 'error');
    } finally {
      setSpinner(false);
    }
  });
}

async function renderRegister() {
  setAuthUI();
  renderView(
    `${card(
      'Register',
      `<form id="registerForm" class="form">
        <label>Full name</label>
        <input name="name" type="text" placeholder="Name" required />
        <label>Email</label>
        <input name="email" type="email" placeholder="Email" required />
        <label>Password</label>
        <input name="password" type="password" placeholder="Password" required />
        <div class="row" style="gap:10px; margin-top:14px;">
          <button class="btn" type="submit">Create account</button>
          <button class="btn btn-secondary" type="button" id="toLogin">Login</button>
        </div>
      </form>`
    )}`
  );

  qs('#toLogin')?.addEventListener('click', () => navigate('/login'));

  qs('#registerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get('name');
    const email = fd.get('email');
    const password = fd.get('password');

    setSpinner(true);
    try {
      await apiFetch('/api/auth/register', {
        method: 'POST',
        body: { name, email, password },
      });

      toast('Registered. Please login.', 'success');
      navigate('/login');
    } catch (err) {
      toast(err.message || 'Registration failed', 'error');
    } finally {
      setSpinner(false);
    }
  });
}

async function refreshCart() {
  if (!state.token) {
    state.cart = { items: [] };
    return state.cart;
  }
  const data = await apiFetch('/api/cart', {
    headers: getAuthHeaders(),
  });
  state.cart = data.cart || data;
  return state.cart;
}

function cartTotals(cart) {
  const items = cart?.items || [];
  const total = items.reduce((sum, it) => sum + (it.product?.price || 0) * (it.quantity || 0), 0);
  return { total, itemCount: items.reduce((sum, it) => sum + (it.quantity || 0), 0) };
}

async function renderCart() {
  setAuthUI();
  const ok = await requireAuthOrRedirect();
  if (!ok) return;

  setSpinner(true);
  try {
    await refreshCart();
  } finally {
    setSpinner(false);
  }

  const cart = state.cart;
  const { total, itemCount } = cartTotals(cart);
  const items = cart?.items || [];

  renderView(
    `${card(
      'Cart',
      items.length
        ? `<div class="grid">
            ${items
              .map((it) => {
                const p = it.product || {};
                const qty = it.quantity || 0;
                return `
                <div class="item-card">
                  <div class="item-body">
                    <div class="item-title">${escapeHtml(p.title || 'Item')}</div>
                    <div class="muted">$${escapeHtml(p.price || 0)} each</div>
                    <div class="row" style="gap:10px; margin-top:10px; align-items:center;">
                      <button class="btn btn-ghost" data-qty-dec="${escapeHtml(it._id)}">-</button>
                      <div style="min-width:46px; text-align:center; font-weight:700;">${escapeHtml(qty)}</div>
                      <button class="btn btn-ghost" data-qty-inc="${escapeHtml(it._id)}">+</button>
                    </div>
                    <div class="row" style="justify-content:space-between; margin-top:10px;">
                      <div class="item-price">$${escapeHtml((p.price || 0) * qty)}</div>
                      <button class="btn btn-secondary" data-remove="${escapeHtml(it._id)}">Remove</button>
                    </div>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
          <div class="divider" style="margin:16px 0;" ></div>
          <div class="row" style="justify-content:space-between; align-items:center;">
            <div>
              <div class="muted">${escapeHtml(itemCount)} item(s)</div>
              <div class="item-price" style="font-size:1.2rem;">Total: $${escapeHtml(total)}</div>
            </div>
            <div class="row" style="gap:10px;">
              <button class="btn btn-secondary" id="backProducts">Continue shopping</button>
              <button class="btn" id="goCheckout">Checkout</button>
            </div>
          </div>`
        : `<p class="muted">Your cart is empty.</p><button class="btn" data-route="products">Browse Products</button>`
    )}`
  );

  qs('#backProducts')?.addEventListener('click', () => navigate('/products'));
  qs('#goCheckout')?.addEventListener('click', () => navigate('/checkout'));

  viewCartItemBindings();
}

function viewCartItemBindings() {
  qs('[data-remove]') && qs('[data-remove]').addEventListener('click', () => {});

  document.querySelectorAll('[data-qty-dec]').forEach((b) => {
    b.addEventListener('click', async () => {
      const id = b.getAttribute('data-qty-dec');
      await updateCartQuantity(id, -1);
    });
  });
  document.querySelectorAll('[data-qty-inc]').forEach((b) => {
    b.addEventListener('click', async () => {
      const id = b.getAttribute('data-qty-inc');
      await updateCartQuantity(id, +1);
    });
  });
  document.querySelectorAll('[data-remove]').forEach((b) => {
    b.addEventListener('click', async () => {
      const cartItemId = b.getAttribute('data-remove');
      await removeCartItem(cartItemId);
    });
  });
}

async function updateCartQuantity(cartItemId, delta) {
  setSpinner(true);
  try {
    const cart = state.cart;
    const item = (cart?.items || []).find((i) => i._id?.toString() === cartItemId?.toString());
    if (!item) throw new Error('Cart item not found');

    const newQty = Math.max(0, (item.quantity || 0) + delta);
    if (newQty === 0) {
      // remove by productId (API expects productId). Use current product reference if present.
      const pid = item.product?._id || item.product || null;
      if (!pid) throw new Error('Cannot remove item');
      await apiFetch(`/api/cart/items/${encodeURIComponent(pid)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
    } else {
      await apiFetch(`/api/cart/items/${encodeURIComponent(cartItemId)}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: { quantity: newQty },
      });
    }

    await refreshCart();
    toast('Cart updated', 'success');
    await renderCart();
  } catch (err) {
    toast(err.message || 'Failed to update cart', 'error');
  } finally {
    setSpinner(false);
  }
}

async function removeCartItem(cartItemId) {
  setSpinner(true);
  try {
    const cart = state.cart;
    const item = (cart?.items || []).find((i) => i._id?.toString() === cartItemId?.toString());
    if (!item) return;

    // API delete expects /items/:productId
    const pid = item.product?._id || item.product;
    if (!pid) throw new Error('Cannot remove item');

    await apiFetch(`/api/cart/items/${encodeURIComponent(pid)}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    await refreshCart();
    toast('Removed from cart', 'success');
    await renderCart();
  } catch (err) {
    toast(err.message || 'Failed to remove', 'error');
  } finally {
    setSpinner(false);
  }
}

async function renderCheckout() {
  setAuthUI();
  const ok = await requireAuthOrRedirect();
  if (!ok) return;

  setSpinner(true);
  try {
    await refreshCart();
  } finally {
    setSpinner(false);
  }

  const { total, itemCount } = cartTotals(state.cart);
  const items = state.cart?.items || [];

  renderView(
    `${card(
      'Checkout',
      items.length
        ? `<div class="row" style="justify-content:space-between; align-items:flex-start; gap:16px; flex-wrap:wrap;">
            <div style="flex:1; min-width:260px;">
              <div class="muted">${escapeHtml(itemCount)} item(s)</div>
              <div class="item-price" style="font-size:1.3rem; margin-top:6px;">Total: $${escapeHtml(total)}</div>
              <div class="muted" style="margin-top:10px;">Placing an order will create /api/orders/from-cart and clear the cart.</div>
            </div>
            <div style="flex:0.9; min-width:260px;">
              <form id="checkoutForm" class="form">
                <div class="muted" style="margin-bottom:6px;">Confirmation</div>
                <button class="btn" type="submit" id="placeOrder">Place order</button>
                <button class="btn btn-secondary" type="button" id="backCart" style="margin-top:10px;">Back to cart</button>
              </form>
            </div>
          </div>
          <div class="divider" style="margin:16px 0;" ></div>
          <div class="grid">
            ${items
              .map((it) => {
                const p = it.product || {};
                const qty = it.quantity || 0;
                return `<div class="item-card">
                  <div class="item-body">
                    <div class="item-title">${escapeHtml(p.title || 'Item')}</div>
                    <div class="muted">Qty: ${escapeHtml(qty)}</div>
                    <div class="muted">$${escapeHtml(p.price || 0)} each</div>
                    <div class="item-price" style="margin-top:10px;">$${escapeHtml((p.price || 0) * qty)}</div>
                  </div>
                </div>`;
              })
              .join('')}
          </div>`
        : `<p class="muted">Cart is empty. Add products first.</p><button class="btn" data-route="products">Browse Products</button>`
    )}`
  );

  qs('#backCart')?.addEventListener('click', () => navigate('/cart'));

  qs('#checkoutForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setSpinner(true);
    try {
      await apiFetch('/api/orders/from-cart', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: {},
      });
      toast('Order placed!', 'success');
      await refreshCart();
      navigate('/dashboard');
    } catch (err) {
      toast(err.message || 'Checkout failed', 'error');
    } finally {
      setSpinner(false);
    }
  });
}

async function renderDashboard() {
  setAuthUI();
  const ok = await requireAuthOrRedirect();
  if (!ok) return;

  // Load orders for user
  let orders = [];
  try {
    const data = await apiFetch('/api/orders', { headers: getAuthHeaders() });
    orders = data.orders || [];
  } catch {
    orders = [];
  }

  // Admin dashboard if role admin
  const role = state.user?.role;
  if (role === 'admin') {
    await renderAdminDashboard();
    return;
  }

  renderView(
    `${card(
      'Dashboard',
      `<div class="row" style="justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
        <div>
          <div class="muted">Signed in</div>
          <div style="font-weight:800; margin-top:4px;">${escapeHtml(state.user?.name || state.user?.email || '')}</div>
        </div>
        <div class="row" style="gap:10px;">
          <button class="btn btn-secondary" id="viewProducts">Browse Products</button>
          <button class="btn btn-ghost" id="viewCart">Cart (${escapeHtml(cartTotals(state.cart).itemCount || 0)})</button>
          <button class="btn btn-ghost" id="logoutBtn2">Logout</button>
        </div>
      </div>
      <div class="divider" style="margin:16px 0;" ></div>
      <div class="row" style="justify-content:space-between; align-items:center;">
        <h3 style="margin:0;">Your Orders</h3>
        <button class="btn btn-secondary" id="refreshOrders">Refresh</button>
      </div>
      <div style="margin-top:12px;">${orders.length ? orders.map(renderOrderCard).join('') : `<p class="muted">No orders yet.</p>`}</div>`
    )}`
  );

  qs('#viewProducts')?.addEventListener('click', () => navigate('/products'));
  qs('#viewCart')?.addEventListener('click', () => navigate('/cart'));
  qs('#refreshOrders')?.addEventListener('click', () => renderDashboard());
  qs('#logoutBtn2')?.addEventListener('click', () => logout());
}

function renderOrderCard(order) {
  const prods = order?.products || [];
  const totalLine = order?.total != null ? `$${escapeHtml(order.total)}` : '';
  return `<div class="order-card glass" style="padding:14px; margin:12px 0; border-radius:16px;">
    <div class="row" style="justify-content:space-between; align-items:flex-start; gap:12px;">
      <div>
        <div style="font-weight:900;">Order ${escapeHtml(order?._id || '')}</div>
        <div class="muted">Status: <b>${escapeHtml(order?.status || '')}</b></div>
        <div class="muted">Total: ${totalLine}</div>
      </div>
      <div class="muted">${escapeHtml(new Date(order?.createdAt || Date.now()).toLocaleString())}</div>
    </div>
    <div style="margin-top:10px;" class="muted">Items:</div>
    <div class="grid" style="margin-top:10px;">
      ${prods
        .map((x) => {
          const p = x.product || {};
          return `<div class="item-card"><div class="item-body">
            <div class="item-title">${escapeHtml(p.title || 'Product')}</div>
            <div class="muted">Qty: ${escapeHtml(x.quantity || 0)}</div>
            <div class="muted">$${escapeHtml(p.price || 0)} each</div>
          </div></div>`;
        })
        .join('')}
    </div>
  </div>`;
}

async function renderAdminDashboard() {
  renderView(card('Admin', `<p class="muted">Loading admin dashboard...</p>`));

  setSpinner(true);
  try {
    const admin = await apiFetch('/api/admin/dashboard', { headers: getAuthHeaders() });
    const stats = admin?.stats || {};

    renderView(
      `${card(
        'Admin Dashboard',
        `<div class="row" style="justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div>
            <div class="muted">Admin</div>
            <div style="font-weight:900; margin-top:4px;">${escapeHtml(state.user?.email || state.user?.name || '')}</div>
          </div>
          <div class="row" style="gap:10px;">
            <button class="btn btn-ghost" id="logoutBtn2">Logout</button>
          </div>
        </div>
        <div class="divider" style="margin:16px 0;" ></div>
        <div class="grid">
          <div class="item-card"><div class="item-body">
            <div class="muted">Users</div>
            <div style="font-weight:900; font-size:1.6rem; margin-top:6px;">${escapeHtml(stats.usersCount || 0)}</div>
          </div></div>
          <div class="item-card"><div class="item-body">
            <div class="muted">Products</div>
            <div style="font-weight:900; font-size:1.6rem; margin-top:6px;">${escapeHtml(stats.productsCount || 0)}</div>
          </div></div>
          <div class="item-card"><div class="item-body">
            <div class="muted">Orders</div>
            <div style="font-weight:900; font-size:1.6rem; margin-top:6px;">${escapeHtml(stats.ordersCount || 0)}</div>
          </div></div>
        </div>
        <div class="divider" style="margin:16px 0;" ></div>
        <div class="row" style="gap:10px; flex-wrap:wrap;">
          <button class="btn" id="tabProducts">Manage Products</button>
          <button class="btn btn-secondary" id="tabOrders">Manage Orders</button>
          <button class="btn btn-secondary" id="tabUsers">Manage Users</button>
        </div>
        <div id="adminPanel" style="margin-top:14px;"></div>`
      )}`
    );

    qs('#logoutBtn2')?.addEventListener('click', () => logout());
    qs('#tabProducts')?.addEventListener('click', () => renderAdminProducts());
    qs('#tabOrders')?.addEventListener('click', () => renderAdminOrders());
    qs('#tabUsers')?.addEventListener('click', () => renderAdminUsers());

    // default
    await renderAdminProducts();
  } catch (err) {
    toast(err.message || 'Failed to load admin', 'error');
    renderView(card('Admin', `<p class="muted">Unable to load admin dashboard.</p>`));
  } finally {
    setSpinner(false);
  }
}

async function renderAdminProducts() {
  const panel = el('adminPanel');
  if (!panel) return;
  setSpinner(true);
  try {
    const data = await apiFetch('/api/admin/products', { headers: getAuthHeaders() });
    const products = data.products || data || [];

    panel.innerHTML = `<div class="row" style="justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
      <h3 style="margin:0;">Products</h3>
      <button class="btn btn-secondary" id="adminRefreshProducts">Refresh</button>
    </div>
    <div class="divider" style="margin:12px 0;" ></div>
    <div class="grid">${products
      .map(
        (p) => `<div class="item-card"><div class="item-body">
          <div class="item-title">${escapeHtml(p.title || '')}</div>
          <div class="muted">$${escapeHtml(p.price || 0)} • ${escapeHtml(p.category || '')}</div>
          <div class="muted" style="margin-top:8px;">Stock: ${escapeHtml(p.stock || 0)}</div>
          <div class="row" style="gap:10px; margin-top:10px; flex-wrap:wrap;">
            <button class="btn btn-ghost" data-edit-product="${escapeHtml(p._id)}">Edit</button>
            <button class="btn btn-secondary" data-delete-product="${escapeHtml(p._id)}">Delete</button>
          </div>
        </div></div>`
      )
      .join('')}
    </div>
    <div style="margin-top:14px;" class="card">
      <h3 style="margin:0 0 10px 0;">Add Product</h3>
      <form id="adminAddProductForm" class="form">
        <label>Title</label><input name="title" required />
        <label>Description</label><textarea name="description" rows="3"></textarea>
        <label>Category</label><input name="category" />
        <label>Price</label><input name="price" type="number" step="0.01" required />
        <label>Stock</label><input name="stock" type="number" required />
        <label>Image URL</label><input name="image" />
        <button class="btn" type="submit" style="margin-top:10px;">Create</button>
      </form>
    </div>`;

    qs('#adminRefreshProducts')?.addEventListener('click', () => renderAdminProducts());

    panel.querySelectorAll('[data-delete-product]').forEach((b) => {
      b.addEventListener('click', async () => {
        if (!confirm('Delete this product?')) return;
        const id = b.getAttribute('data-delete-product');
        try {
          await apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
          });
          toast('Product deleted', 'success');
          await renderAdminProducts();
        } catch (e) {
          toast(e.message || 'Delete failed', 'error');
        }
      });
    });

    panel.querySelectorAll('[data-edit-product]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = b.getAttribute('data-edit-product');
        const current = products.find((x) => String(x._id) === String(id));
        if (!current) return;
        const title = prompt('Title', current.title);
        if (title == null) return;
        const price = prompt('Price', current.price);
        if (price == null) return;
        const stock = prompt('Stock', current.stock);
        if (stock == null) return;
        const category = prompt('Category', current.category || '');
        if (category == null) return;
        const description = prompt('Description', current.description || '');
        if (description == null) return;
        const image = prompt('Image URL', current.image || '');
        if (image == null) return;

        try {
          await apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: {
              title,
              price: Number(price),
              stock: Number(stock),
              category,
              description,
              image,
            },
          });
          toast('Product updated', 'success');
          await renderAdminProducts();
        } catch (e) {
          toast(e.message || 'Update failed', 'error');
        }
      });
    });

    qs('#adminAddProductForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const body = {
        title: fd.get('title'),
        description: fd.get('description') || '',
        category: fd.get('category') || '',
        price: Number(fd.get('price')),
        stock: Number(fd.get('stock')),
        image: fd.get('image') || '',
      };

      setSpinner(true);
      try {
        await apiFetch('/api/admin/products', {
          method: 'POST',
          headers: getAuthHeaders(),
          body,
        });
        toast('Product created', 'success');
        await renderAdminProducts();
        e.target.reset();
      } catch (err) {
        toast(err.message || 'Create failed', 'error');
      } finally {
        setSpinner(false);
      }
    });
  } finally {
    setSpinner(false);
  }
}

async function renderAdminOrders() {
  const panel = el('adminPanel');
  if (!panel) return;
  setSpinner(true);
  try {
    const data = await apiFetch('/api/admin/orders', { headers: getAuthHeaders() });
    const orders = data.orders || data || [];

    panel.innerHTML = `<div class="row" style="justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
      <h3 style="margin:0;">Orders</h3>
      <button class="btn btn-secondary" id="adminRefreshOrders">Refresh</button>
    </div>
    <div class="divider" style="margin:12px 0;" ></div>
    <div>${orders.length ? orders.map(renderAdminOrderRow).join('') : '<p class="muted">No orders.</p>'}</div>`;

    qs('#adminRefreshOrders')?.addEventListener('click', () => renderAdminOrders());

    panel.querySelectorAll('[data-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        const orderId = sel.getAttribute('data-order-id');
        const status = sel.value;
        try {
          await apiFetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: { status },
          });
          toast('Order status updated', 'success');
          await renderAdminOrders();
        } catch (e) {
          toast(e.message || 'Update failed', 'error');
        }
      });
    });
  } finally {
    setSpinner(false);
  }
}

function renderAdminOrderRow(order) {
  const prods = order?.products || [];
  return `<div class="order-card glass" style="padding:14px; margin:12px 0; border-radius:16px;">
    <div class="row" style="justify-content:space-between; align-items:flex-start; gap:12px;">
      <div>
        <div style="font-weight:900;">${escapeHtml(order?._id || '')}</div>
        <div class="muted">User: ${escapeHtml(order?.user?.email || '')}</div>
        <div class="muted">Total: $${escapeHtml(order?.total || 0)}</div>
      </div>
      <div class="row" style="gap:10px; align-items:center;">
        <select data-status data-order-id="${escapeHtml(order?._id)}" class="select">
          ${['pending', 'paid', 'shipped', 'delivered', 'cancelled']
            .map((s) => `<option value="${escapeHtml(s)}" ${order?.status === s ? 'selected' : ''}>${escapeHtml(s)}</option>`) 
            .join('')}
        </select>
      </div>
    </div>
    <div style="margin-top:10px;" class="muted">Items: ${escapeHtml(prods.length)} </div>
  </div>`;
}

async function renderAdminUsers() {
  const panel = el('adminPanel');
  if (!panel) return;
  setSpinner(true);
  try {
    const data = await apiFetch('/api/admin/users', { headers: getAuthHeaders() });
    const users = data.users || data || [];

    panel.innerHTML = `<div class="row" style="justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
      <h3 style="margin:0;">Users</h3>
      <button class="btn btn-secondary" id="adminRefreshUsers">Refresh</button>
    </div>
    <div class="divider" style="margin:12px 0;" ></div>
    <div class="grid">${users
      .map(
        (u) => `<div class="item-card"><div class="item-body">
          <div class="item-title">${escapeHtml(u.name || '')}</div>
          <div class="muted">${escapeHtml(u.email || '')}</div>
          <div class="muted" style="margin-top:8px;">Role: <b>${escapeHtml(u.role || '')}</b></div>
        </div></div>`
      )
      .join('')}</div>`;

    qs('#adminRefreshUsers')?.addEventListener('click', () => renderAdminUsers());
  } finally {
    setSpinner(false);
  }
}

// -------- Cart actions from product cards --------
async function addToCart(productId, quantity = 1) {
  const ok = await requireAuthOrRedirect();
  if (!ok) return;

  setSpinner(true);
  try {
    await apiFetch('/api/cart/items', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: { productId, quantity },
    });
    await refreshCart();
    toast('Added to cart', 'success');
  } catch (e) {
    toast(e.message || 'Failed to add to cart', 'error');
  } finally {
    setSpinner(false);
  }
}

function bindProductActions() {
  document.querySelectorAll('[data-product-id]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.getAttribute('data-product-id');
      navigate(`/products/${encodeURIComponent(id)}`);
    });
  });

  document.querySelectorAll('[data-add-to-cart]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.getAttribute('data-add-to-cart');
      addToCart(id, 1);
    });
  });
}

async function logout() {
  setSpinner(true);
  try {
    if (state.token) {
      await apiFetch('/api/auth/logout', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: {},
      }).catch(() => null);
    }
  } finally {
    state.token = null;
    state.user = null;
    persistAuth();
    setAuthUI();
    state.cart = { items: [] };
    setSpinner(false);
    toast('Logged out', 'success');
    navigate('/');
  }
}

function bindGlobalAuth() {
  qs('#authBtn')?.addEventListener('click', () => navigate('/login'));
  qs('#logoutBtn')?.addEventListener('click', () => logout());
}

function init() {
  el('year') && (el('year').textContent = String(new Date().getFullYear()));
  loadAuthFromStorage();
  setAuthUI();
  bindGlobalAuth();
  initRouter();
}

init();


