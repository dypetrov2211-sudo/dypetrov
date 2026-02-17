'use strict';

/* ═══════════════════════════════════════════════════════════════
   FLOW UP — main.js
   Cart · Tabs · Nav · Checkout modal
   ═══════════════════════════════════════════════════════════════ */

/* ─── Cart State ──────────────────────────────────────────────── */
const cart = {
  items: [],  // { id, name, price, qty }

  add(id, name, price) {
    const existing = this.items.find(i => i.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      this.items.push({ id, name, price: Number(price), qty: 1 });
    }
    this._save();
    renderCart();
    updateCartCount();
  },

  remove(id) {
    this.items = this.items.filter(i => i.id !== id);
    this._save();
    renderCart();
    updateCartCount();
  },

  setQty(id, qty) {
    const item = this.items.find(i => i.id === id);
    if (!item) return;
    if (qty <= 0) { this.remove(id); return; }
    item.qty = qty;
    this._save();
    renderCart();
    updateCartCount();
  },

  total() {
    return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  count() {
    return this.items.reduce((sum, i) => sum + i.qty, 0);
  },

  clear() {
    this.items = [];
    this._save();
    renderCart();
    updateCartCount();
  },

  _save() {
    try { localStorage.setItem('flowup_cart', JSON.stringify(this.items)); } catch (_) {}
  },

  _load() {
    try {
      const raw = localStorage.getItem('flowup_cart');
      if (raw) this.items = JSON.parse(raw);
    } catch (_) {}
  },
};

/* ─── Render Cart ─────────────────────────────────────────────── */
function renderCart() {
  const container = document.getElementById('cart-items');
  const footer    = document.getElementById('cart-footer');
  const totalEl   = document.getElementById('cart-total');

  if (!container) return;

  if (cart.items.length === 0) {
    container.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    if (footer) footer.style.display = 'none';
    return;
  }

  container.innerHTML = cart.items.map(item => `
    <div class="cart-item" data-id="${escHtml(item.id)}">
      <div class="cart-item-info">
        <div class="cart-item-name">${escHtml(item.name)}</div>
        <div class="cart-item-price">$${item.price} × ${item.qty} = $${item.price * item.qty}</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" data-action="dec" data-id="${escHtml(item.id)}" aria-label="Decrease">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" data-action="inc" data-id="${escHtml(item.id)}" aria-label="Increase">+</button>
        <button class="cart-item-remove" data-action="remove" data-id="${escHtml(item.id)}" aria-label="Remove">×</button>
      </div>
    </div>
  `).join('');

  if (footer) {
    footer.style.display = 'flex';
    if (totalEl) totalEl.textContent = '$' + cart.total();
  }
}

function updateCartCount() {
  const el = document.getElementById('cart-count');
  if (!el) return;
  const n = cart.count();
  el.textContent = n;
  if (n > 0) el.classList.remove('hidden');
  else el.classList.add('hidden');
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ─── Cart Drawer ─────────────────────────────────────────────── */
function openCart() {
  const drawer  = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer)  { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); }
  if (overlay) overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  const drawer  = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer)  { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
}

/* ─── Checkout Modal ──────────────────────────────────────────── */
function openCheckout() {
  closeCart();
  const modal   = document.getElementById('checkout-modal');
  const overlay = document.getElementById('modal-overlay');
  const summary = document.getElementById('order-summary');
  const form    = document.getElementById('checkout-form');
  const success = document.getElementById('checkout-success');

  if (form)    form.style.display = '';
  if (success) success.style.display = 'none';

  if (summary) {
    summary.innerHTML = cart.items.map(i =>
      `<div style="display:flex;justify-content:space-between;"><span>${escHtml(i.name)} ×${i.qty}</span><strong>$${i.price * i.qty}</strong></div>`
    ).join('') + `<hr style="border-color:var(--border);margin:10px 0"><div style="display:flex;justify-content:space-between;font-weight:600;"><span>Total</span><span>$${cart.total()}</span></div>`;
  }

  if (modal)  { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); }
  if (overlay) overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modal   = document.getElementById('checkout-modal');
  const overlay = document.getElementById('modal-overlay');
  if (modal)   { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); }
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
}

/* ─── Science Tabs ────────────────────────────────────────────── */
function initTabs() {
  const tabNav = document.querySelector('.tab-nav');
  if (!tabNav) return;

  tabNav.addEventListener('click', e => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    const tab = btn.dataset.tab;

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    const panel = document.getElementById('tab-' + tab);
    if (panel) panel.classList.add('active');
  });
}

/* ─── Mobile Nav ──────────────────────────────────────────────── */
function initMobileNav() {
  const burger = document.getElementById('burger');
  const nav    = document.getElementById('main-nav');
  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.querySelectorAll('span').forEach((s, i) => {
      if (open) {
        if (i === 0) { s.style.transform = 'rotate(45deg) translate(5px, 5px)'; }
        if (i === 1) { s.style.opacity = '0'; }
        if (i === 2) { s.style.transform = 'rotate(-45deg) translate(5px, -5px)'; }
      } else {
        s.style.transform = '';
        s.style.opacity = '';
      }
    });
  });

  // Close nav when a link is clicked
  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      burger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });
}

/* ─── Header scroll shadow ────────────────────────────────────── */
function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const onScroll = () => {
    if (window.scrollY > 10) header.style.background = 'rgba(7,7,26,0.97)';
    else header.style.background = '';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ─── Active nav link on scroll ──────────────────────────────── */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('#main-nav a');
  if (!navLinks.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      navLinks.forEach(a => {
        const href = a.getAttribute('href');
        if (href === '#' + id) a.style.color = '#fff';
        else a.style.color = '';
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => io.observe(s));
}

/* ─── Event Delegation ────────────────────────────────────────── */
function initEvents() {
  // Add to cart buttons
  document.addEventListener('click', e => {
    const addBtn = e.target.closest('.btn-add');
    if (addBtn) {
      const { id, name, price } = addBtn.dataset;
      if (!id) return;
      cart.add(id, name, price);
      // Animate cart icon
      const cartBtn = document.getElementById('cart-toggle');
      if (cartBtn) { cartBtn.classList.add('cart-pop'); cartBtn.addEventListener('animationend', () => cartBtn.classList.remove('cart-pop'), { once: true }); }
      // Flash button (CSS ::before adds the '+', so only change the label text)
      addBtn.textContent = 'Added ✓';
      addBtn.style.background = 'rgba(0,238,128,0.15)';
      addBtn.style.borderColor = 'rgba(0,238,128,0.4)';
      addBtn.style.color = '#00EE80';
      setTimeout(() => {
        addBtn.textContent = 'Add to Cart';
        addBtn.style.background = '';
        addBtn.style.borderColor = '';
        addBtn.style.color = '';
      }, 1200);
    }

    // Cart item controls
    const qtyBtn = e.target.closest('.qty-btn');
    if (qtyBtn) {
      const id  = qtyBtn.dataset.id;
      const act = qtyBtn.dataset.action;
      const item = cart.items.find(i => i.id === id);
      if (!item) return;
      if (act === 'inc') cart.setQty(id, item.qty + 1);
      if (act === 'dec') cart.setQty(id, item.qty - 1);
    }

    const removeBtn = e.target.closest('.cart-item-remove');
    if (removeBtn) cart.remove(removeBtn.dataset.id);

    // Cart open
    if (e.target.closest('#cart-toggle')) openCart();

    // Cart close
    if (e.target.closest('#cart-close'))  closeCart();
    if (e.target.id === 'cart-overlay')   closeCart();

    // Checkout
    if (e.target.id === 'checkout-btn') openCheckout();

    // Modal close
    if (e.target.closest('#modal-close'))  closeModal();
    if (e.target.id === 'modal-overlay')   closeModal();
  });

  // Checkout form submit
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name    = document.getElementById('cf-name');
      const email   = document.getElementById('cf-email');
      const country = document.getElementById('cf-country');
      let valid = true;

      [name, email, country].forEach(el => {
        el.classList.remove('error');
        if (!el.value.trim()) { el.classList.add('error'); valid = false; }
      });
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.classList.add('error'); valid = false;
      }
      if (!valid) return;

      // Show success
      form.style.display = 'none';
      document.getElementById('checkout-success').style.display = 'flex';
      cart.clear();
    });
  }

  // ESC key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeCart(); closeModal(); }
  });
}

/* ─── Init ────────────────────────────────────────────────────── */
function init() {
  cart._load();
  renderCart();
  updateCartCount();
  initTabs();
  initMobileNav();
  initHeaderScroll();
  initScrollSpy();
  initEvents();

  console.log('%c✦ FLOW UP', 'color:#CC00FF;font-size:14px;font-weight:700;');
}

document.readyState === 'loading'
  ? document.addEventListener('DOMContentLoaded', init)
  : init();
