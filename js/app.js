(() => {
  const STORAGE_KEY = 'paldo_cart_v1';
  const fmt = n => n.toLocaleString('ko-KR');

  // ===== Cart State =====
  const Cart = {
    items: JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'),
    save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items)); },
    add(productId, qty = 1) {
      const existing = this.items.find(i => i.id === productId);
      if (existing) existing.qty += qty;
      else this.items.push({ id: productId, qty });
      this.save();
      this.render();
    },
    remove(productId) {
      this.items = this.items.filter(i => i.id !== productId);
      this.save();
      this.render();
    },
    setQty(productId, qty) {
      const item = this.items.find(i => i.id === productId);
      if (!item) return;
      item.qty = Math.max(1, qty);
      this.save();
      this.render();
    },
    clear() { this.items = []; this.save(); this.render(); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    subtotal() {
      return this.items.reduce((s, i) => {
        const p = window.PRODUCTS.find(p => p.id === i.id);
        return p ? s + p.price * i.qty : s;
      }, 0);
    },
    render() {
      // Header counter
      const counter = document.getElementById('cartCount');
      if (counter) {
        const c = this.count();
        counter.textContent = c;
        counter.style.display = c > 0 ? 'flex' : 'none';
      }
      // Drawer items
      const list = document.getElementById('cartItems');
      if (!list) return;
      if (this.items.length === 0) {
        list.innerHTML = `
          <div class="cart-empty">
            <div class="cart-empty-emoji">🧺</div>
            <div>장바구니가 비어 있습니다.</div>
            <div style="font-size:12px; margin-top:6px;">팔도의 특산품을 담아보세요</div>
          </div>`;
      } else {
        list.innerHTML = this.items.map(i => {
          const p = window.PRODUCTS.find(p => p.id === i.id);
          if (!p) return '';
          return `
            <div class="cart-item">
              <img class="cart-item-img" src="${p.image}" alt="${p.name}">
              <div class="cart-item-info">
                <div class="cart-item-name">${p.name}</div>
                <div class="cart-item-region">📍 ${p.region} · ${p.weight}</div>
                <div class="cart-item-price">${fmt(p.price * i.qty)}원</div>
                <div class="qty-control">
                  <button class="qty-btn" data-action="dec" data-id="${p.id}">−</button>
                  <span class="qty-val">${i.qty}</span>
                  <button class="qty-btn" data-action="inc" data-id="${p.id}">+</button>
                </div>
                <a class="cart-item-remove" data-action="rm" data-id="${p.id}">삭제</a>
              </div>
            </div>`;
        }).join('');
      }
      // Totals
      const sub = this.subtotal();
      const ship = sub > 0 && sub < 50000 ? 3000 : 0;
      const grand = sub + ship;
      const subEl = document.getElementById('cartSubtotal');
      const shipEl = document.getElementById('cartShipping');
      const grandEl = document.getElementById('cartGrand');
      const checkoutBtn = document.getElementById('cartCheckout');
      if (subEl) subEl.textContent = fmt(sub) + '원';
      if (shipEl) shipEl.textContent = ship === 0 ? '무료' : fmt(ship) + '원';
      if (grandEl) grandEl.textContent = fmt(grand) + '원';
      if (checkoutBtn) checkoutBtn.disabled = this.items.length === 0;
    }
  };
  window.Cart = Cart;

  // ===== Toast =====
  let toastTimer;
  function toast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  // ===== Render Products =====
  function renderProducts(filterRegion = '전체') {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    const list = filterRegion === '전체'
      ? window.PRODUCTS
      : window.PRODUCTS.filter(p => p.region === filterRegion);
    grid.innerHTML = list.map(p => {
      const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
      return `
        <article class="card" data-id="${p.id}">
          <div class="card-img-wrap">
            <img src="${p.image}" alt="${p.name}" loading="lazy">
            ${p.badge ? `<span class="card-badge ${p.badge}">${p.badge}</span>` : ''}
            <button class="card-add" data-action="add" data-id="${p.id}" title="장바구니 담기">+</button>
          </div>
          <div class="card-body">
            <div class="card-region">${p.region} · ${p.farmer}</div>
            <h3 class="card-name">${p.name}</h3>
            <p class="card-summary">${p.summary}</p>
            <div class="card-price-row">
              ${discount ? `<span class="card-discount">${discount}%</span>` : ''}
              <span class="card-price">${fmt(p.price)}원</span>
              ${p.originalPrice ? `<span class="card-original">${fmt(p.originalPrice)}원</span>` : ''}
            </div>
          </div>
        </article>`;
    }).join('');
  }

  // ===== Region Pills =====
  function bindRegions() {
    document.querySelectorAll('.region-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.region-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderProducts(btn.dataset.region);
      });
    });
  }

  // ===== Cart Drawer =====
  function openCart() {
    document.getElementById('cartDrawer').classList.add('open');
    document.getElementById('cartOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    document.getElementById('cartDrawer').classList.remove('open');
    document.getElementById('cartOverlay').classList.remove('open');
    document.body.style.overflow = '';
  }

  // ===== Global click handler =====
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-action]');
    if (t) {
      const action = t.dataset.action;
      const id = t.dataset.id;
      if (action === 'add') {
        e.stopPropagation();
        Cart.add(id, 1);
        const p = window.PRODUCTS.find(p => p.id === id);
        toast(`${p?.name || '상품'} 담았습니다`);
      } else if (action === 'inc') Cart.setQty(id, (Cart.items.find(i => i.id === id)?.qty || 0) + 1);
      else if (action === 'dec') Cart.setQty(id, (Cart.items.find(i => i.id === id)?.qty || 0) - 1);
      else if (action === 'rm') Cart.remove(id);
      else if (action === 'open-cart') openCart();
      else if (action === 'close-cart') closeCart();
      else if (action === 'checkout') {
        toast('데모 사이트입니다 — 결제 연동은 이후 단계에서 추가됩니다');
      }
      return;
    }
    // Card click → open product modal (simple alert for now)
    const card = e.target.closest('.card');
    if (card && !e.target.closest('[data-action]')) {
      const p = window.PRODUCTS.find(p => p.id === card.dataset.id);
      if (p) {
        Cart.add(p.id, 1);
        toast(`${p.name} 담았습니다`);
      }
    }
  });

  // ===== Init =====
  document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    bindRegions();
    Cart.render();
  });
})();
