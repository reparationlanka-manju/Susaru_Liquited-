/**
 * SUSARU Naturals — Interactive Storefront, Scientific Dosage Calculator & Extensible Catalog
 */

(function () {
  'use strict';

  const STORAGE_CART_KEY = 'susaru_cart_v1';
  const STORAGE_CUSTOM_PRODUCTS_KEY = 'susaru_custom_products_v1';

  const CONFIG = window.SUSARU_CONFIG || {
    brandName: 'SUSARU Naturals',
    whatsappNumberDisplay: '075 430 3080',
    whatsappInternational: '94754303080',
    currency: 'රු.'
  };

  let activeCategory = 'all';
  let cart = loadJson(STORAGE_CART_KEY, [{ id: 'susaru-vermiwash-1l', qty: 1 }]);
  let customProducts = loadJson(STORAGE_CUSTOM_PRODUCTS_KEY, []);
  let lastOrderText = '';

  // ---------- Helpers ----------
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {
      console.warn('Storage save failed:', err);
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRs(amount) {
    return `${CONFIG.currency} ${Number(amount || 0).toLocaleString('en-LK')}`;
  }

  function getAllProducts() {
    const base = Array.isArray(window.SUSARU_DEFAULT_PRODUCTS) ? window.SUSARU_DEFAULT_PRODUCTS : [];
    return [...base, ...customProducts];
  }

  function getProductById(id) {
    return getAllProducts().find((p) => p.id === id);
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  // ---------- Catalog Rendering ----------
  function renderFilters() {
    const container = document.getElementById('catalogFilters');
    if (!container) return;

    const products = getAllProducts();
    const categories = new Map([['all', 'සියලුම නිෂ්පාදන']]);
    products.forEach((p) => {
      if (p.category && p.categoryLabel) {
        categories.set(p.category, p.categoryLabel);
      }
    });

    container.innerHTML = Array.from(categories.entries())
      .map(
        ([key, label]) => `
        <button type="button" class="filter-pill ${activeCategory === key ? 'active' : ''}" data-cat="${escapeHtml(key)}">
          ${escapeHtml(label)}
        </button>`
      )
      .join('');

    container.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-cat') || 'all';
        renderFilters();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    const all = getAllProducts();
    const filtered = activeCategory === 'all' ? all : all.filter((p) => p.category === activeCategory);

    const cardsHtml = filtered
      .map((product) => {
        const highlights = Array.isArray(product.highlights) ? product.highlights : [];
        const imgSrc = product.image || 'assets/images/vermiwash-bottle.png';
        return `
        <article class="product-card" data-product-id="${escapeHtml(product.id)}">
          <div class="product-media">
            <img
              src="${escapeHtml(imgSrc)}"
              alt="${escapeHtml(product.nameSi)}"
              class="zoomable"
              data-caption="${escapeHtml(product.nameSi)} — ${formatRs(product.price)}"
            />
            ${product.badge ? `<span class="product-badge">${escapeHtml(product.badge)}</span>` : ''}
            <span class="product-size-badge">${escapeHtml(product.size)}</span>
          </div>
          <div class="product-body">
            <div class="product-category">${escapeHtml(product.categoryLabel || 'කාබනික නිෂ්පාදන')}</div>
            <h3 class="product-title">${escapeHtml(product.nameSi)}</h3>
            ${product.subtitle ? `<div class="product-subtitle">${escapeHtml(product.subtitle)}</div>` : ''}
            <p class="product-desc">${escapeHtml(product.descriptionSi)}</p>
            ${
              highlights.length
                ? `<ul class="product-highlights">${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
                : ''
            }
            <div class="product-footer">
              <div class="product-price">
                <span class="product-price-val">${formatRs(product.price)}</span>
                <span class="product-price-unit">${escapeHtml(product.size)}</span>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <div class="qty-control" aria-label="ප්‍රමාණය තෝරන්න">
                  <button type="button" class="card-qty-minus" data-id="${escapeHtml(product.id)}" aria-label="අඩු කරන්න">−</button>
                  <span class="card-qty-val" data-id="${escapeHtml(product.id)}">1</span>
                  <button type="button" class="card-qty-plus" data-id="${escapeHtml(product.id)}" aria-label="වැඩි කරන්න">+</button>
                </div>
                <button type="button" class="btn btn-primary btn-sm add-to-cart-btn" data-id="${escapeHtml(product.id)}">
                  එක් කරන්න
                </button>
              </div>
            </div>
          </div>
        </article>`;
      })
      .join('');

    const extensibleCardHtml = `
      <article class="product-card product-card-extensible">
        <div class="extensible-icon">+</div>
        <h3 class="product-title" style="margin-bottom:8px;">නව නිෂ්පාදන එක් කිරීමේ පහසුකම</h3>
        <p class="product-desc" style="max-width:300px; margin-bottom:18px;">
          ඝන වර්මිකොම්පෝස්ට්, ලීටර් 5 කෑන් හෝ අනෙකුත් කාබනික නිෂ්පාදන හඳුන්වා දුන් විට මෙතැනින් පහසුවෙන් එක් කරන්න.
        </p>
        <button type="button" class="btn btn-outline btn-sm" id="cardOpenManagerBtn">
          + නව නිෂ්පාදනයක් එක් කරන්න
        </button>
      </article>`;

    grid.innerHTML = cardsHtml + extensibleCardHtml;

    // Bind card quantity controls & add buttons
    grid.querySelectorAll('.card-qty-minus').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const valEl = grid.querySelector(`.card-qty-val[data-id="${CSS.escape(id)}"]`);
        if (!valEl) return;
        const curr = Math.max(1, parseInt(valEl.textContent, 10) || 1);
        valEl.textContent = String(Math.max(1, curr - 1));
      });
    });

    grid.querySelectorAll('.card-qty-plus').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const valEl = grid.querySelector(`.card-qty-val[data-id="${CSS.escape(id)}"]`);
        if (!valEl) return;
        const curr = Math.max(1, parseInt(valEl.textContent, 10) || 1);
        valEl.textContent = String(curr + 1);
      });
    });

    grid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const valEl = grid.querySelector(`.card-qty-val[data-id="${CSS.escape(id)}"]`);
        const qty = Math.max(1, parseInt(valEl?.textContent || '1', 10));
        addToCart(id, qty);
      });
    });

    const cardMgrBtn = document.getElementById('cardOpenManagerBtn');
    if (cardMgrBtn) {
      cardMgrBtn.addEventListener('click', openManagerModal);
    }

    bindZoomables();
  }

  // ---------- Cart & Ordering ----------
  function addToCart(productId, qty = 1) {
    const product = getProductById(productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ id: productId, qty });
    }
    saveJson(STORAGE_CART_KEY, cart);
    renderCart();
    showToast(`${product.nameSi} (×${qty}) ඇණවුමට එක් කළා!`);
  }

  function updateCartQty(productId, delta) {
    const idx = cart.findIndex((item) => item.id === productId);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveJson(STORAGE_CART_KEY, cart);
    renderCart();
  }

  window.quickAddDefault = function () {
    addToCart('susaru-vermiwash-1l', 1);
    document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
  };

  function renderCart() {
    // Prune items whose product no longer exists
    cart = cart.filter((item) => Boolean(getProductById(item.id)));
    saveJson(STORAGE_CART_KEY, cart);

    const listEl = document.getElementById('cartItemsList');
    const navCountEl = document.getElementById('navCartCount');
    const totalQtyEl = document.getElementById('cartTotalQty');
    const grandTotalEl = document.getElementById('cartGrandTotal');

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const grandTotal = cart.reduce((sum, item) => {
      const prod = getProductById(item.id);
      return sum + (prod ? prod.price * item.qty : 0);
    }, 0);

    if (navCountEl) navCountEl.textContent = String(totalQty);
    if (totalQtyEl) totalQtyEl.textContent = `${totalQty} අයිතම`;
    if (grandTotalEl) grandTotalEl.textContent = `${formatRs(grandTotal)}.00`;

    if (!listEl) return;

    if (cart.length === 0) {
      listEl.innerHTML = `
        <div style="padding:20px; text-align:center; background:var(--bg-cream); border:1px dashed var(--border-light); border-radius:12px;">
          <p style="color:var(--soil-muted); margin-bottom:12px;">ඔබේ ඇණවුම් කරත්තය දැනට හිස්ය.</p>
          <button type="button" class="btn btn-primary btn-sm" onclick="quickAddDefault()">
            + SUSARU Vermiwash 1L (රු. 350) එක් කරන්න
          </button>
        </div>`;
      return;
    }

    listEl.innerHTML = cart
      .map((item) => {
        const p = getProductById(item.id);
        if (!p) return '';
        const lineTotal = p.price * item.qty;
        return `
        <div class="cart-item-row">
          <img src="${escapeHtml(p.image || 'assets/images/vermiwash-bottle.png')}" alt="${escapeHtml(p.nameSi)}" />
          <div>
            <div class="cart-item-title">${escapeHtml(p.nameSi)}</div>
            <div class="cart-item-meta">${formatRs(p.price)} × ${item.qty} = <strong>${formatRs(lineTotal)}</strong></div>
          </div>
          <div class="qty-control">
            <button type="button" class="cart-minus" data-id="${escapeHtml(p.id)}" aria-label="අඩු කරන්න">−</button>
            <span>${item.qty}</span>
            <button type="button" class="cart-plus" data-id="${escapeHtml(p.id)}" aria-label="වැඩි කරන්න">+</button>
          </div>
        </div>`;
      })
      .join('');

    listEl.querySelectorAll('.cart-minus').forEach((btn) => {
      btn.addEventListener('click', () => updateCartQty(btn.getAttribute('data-id'), -1));
    });

    listEl.querySelectorAll('.cart-plus').forEach((btn) => {
      btn.addEventListener('click', () => updateCartQty(btn.getAttribute('data-id'), 1));
    });
  }

  // ---------- Dosage & Cost Calculator ----------
  function initCalculator() {
    const modeEl = document.getElementById('calcMode');
    const qtyEl = document.getElementById('calcQty');
    const qtyLabelEl = document.getElementById('calcQtyLabel');
    const stageEl = document.getElementById('calcStage');
    const pureEl = document.getElementById('calcPureLiters');
    const bottlesEl = document.getElementById('calcBottles');
    const waterEl = document.getElementById('calcWater');
    const costEl = document.getElementById('calcCost');
    const addBtn = document.getElementById('calcAddOrderBtn');

    if (!modeEl || !qtyEl || !stageEl) return;

    let computedBottles = 9;

    function calculate() {
      const mode = modeEl.value;
      const qty = Math.max(0.25, parseFloat(qtyEl.value) || 1);
      const stage = stageEl.value;

      qtyLabelEl.textContent =
        mode === 'acres' ? 'වගා ප්‍රමාණය (අක්කර ගණන)' : 'ලීටර් 16 ස්ප්‍රේ ටැංකි ගණන';

      let pureLiters = 0;
      let waterLiters = 0;

      if (mode === 'acres') {
        // Poster spec: Normal 1:5 uses 7–10L per acre (midpoint 8.5L) -> 42.5L water (51L total ~ 3.2 tanks)
        // Pruning tipping 1:8: ~50L total mix / 9 parts = ~5.6L pure Vermiwash + ~44.4L water
        if (stage === 'normal') {
          pureLiters = qty * 8.5;
          waterLiters = pureLiters * 5;
        } else {
          pureLiters = qty * 5.6;
          waterLiters = pureLiters * 8;
        }
      } else {
        // By 16L Tank: Poster explicitly states 2.5L Vermiwash + 13.5L water for 1:5 normal
        if (stage === 'normal') {
          pureLiters = qty * 2.5;
          waterLiters = qty * 13.5;
        } else {
          // 1:8 ratio in a 16L tank -> 16/9 ≈ 1.8L Vermiwash + 14.2L water
          pureLiters = qty * 1.8;
          waterLiters = qty * 14.2;
        }
      }

      computedBottles = Math.max(1, Math.ceil(pureLiters));
      const unitPrice = getProductById('susaru-vermiwash-1l')?.price || 350;
      const totalCost = computedBottles * unitPrice;

      pureEl.textContent = `${pureLiters.toFixed(1)} L`;
      bottlesEl.textContent = `${computedBottles} බෝතල්`;
      waterEl.textContent = `${waterLiters.toFixed(1)} L`;
      costEl.textContent = formatRs(totalCost);
    }

    modeEl.addEventListener('change', () => {
      qtyEl.value = modeEl.value === 'acres' ? '1' : '3';
      calculate();
    });
    qtyEl.addEventListener('input', calculate);
    stageEl.addEventListener('change', calculate);

    addBtn?.addEventListener('click', () => {
      addToCart('susaru-vermiwash-1l', computedBottles);
      document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
    });

    calculate();
  }

  // ---------- Order Checkout Form ----------
  function initOrderForm() {
    const form = document.getElementById('orderForm');
    const clearBtn = document.getElementById('clearCartBtn');
    const successBox = document.getElementById('orderSuccessBox');
    const receiptEl = document.getElementById('orderReceiptSummary');
    const waLinkEl = document.getElementById('directWhatsappLink');
    const copyBtn = document.getElementById('copyOrderBtn');

    clearBtn?.addEventListener('click', () => {
      cart = [];
      saveJson(STORAGE_CART_KEY, cart);
      renderCart();
      showToast('ඇණවුම් කරත්තය හිස් කරන ලදී.');
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (cart.length === 0) {
        showToast('කරුණාකර පළමුව නිෂ්පාදනයක් ඇණවුමට එක් කරන්න.');
        return;
      }

      const name = document.getElementById('custName').value.trim();
      const phone = document.getElementById('custPhone').value.trim();
      const address = document.getElementById('custAddress').value.trim();
      const district = document.getElementById('custDistrict').value;
      const payment = document.getElementById('custPayment').value;
      const notes = document.getElementById('custNotes').value.trim();

      const orderId = `SN-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      let total = 0;
      const itemLines = cart.map((item, i) => {
        const p = getProductById(item.id);
        const lineSum = p.price * item.qty;
        total += lineSum;
        return `${i + 1}. ${p.nameSi} × ${item.qty} = ${formatRs(lineSum)}`;
      });

      lastOrderText = [
        `🌿 *SUSARU Naturals — නව ඔන්ලයින් ඇණවුම*`,
        `ඇණවුම් අංකය: ${orderId}`,
        `--------------------------------`,
        ...itemLines,
        `--------------------------------`,
        `*මුළු වටිනාකම:* ${formatRs(total)}.00`,
        ``,
        `👤 නම: ${name}`,
        `📞 දුරකථන: ${phone}`,
        `📍 ලිපිනය: ${address}`,
        `🗺 දිස්ත්‍රික්කය: ${district}`,
        `💳 ගෙවීම: ${payment}`,
        notes ? `📝 සටහන: ${notes}` : ''
      ]
        .filter(Boolean)
        .join('\n');

      const waUrl = `https://wa.me/${CONFIG.whatsappInternational}?text=${encodeURIComponent(lastOrderText)}`;

      if (receiptEl) receiptEl.textContent = lastOrderText;
      if (waLinkEl) waLinkEl.href = waUrl;
      successBox?.classList.add('visible');
      showToast('ඇණවුම සූදානම්! WhatsApp විවෘත වේ...');

      window.open(waUrl, '_blank', 'noopener');
    });

    copyBtn?.addEventListener('click', async () => {
      if (!lastOrderText) return;
      try {
        await navigator.clipboard.writeText(lastOrderText);
        showToast('ඇණවුම් විස්තර Copy කරන ලදී!');
      } catch {
        showToast('Copy කිරීමට අවසර නොමැත.');
      }
    });
  }

  // ---------- Lightbox Zoom ----------
  function bindZoomables() {
    const modal = document.getElementById('lightboxModal');
    const imgEl = document.getElementById('lightboxImg');
    const capEl = document.getElementById('lightboxCaption');

    document.querySelectorAll('.zoomable').forEach((el) => {
      if (el.dataset.zoomBound) return;
      el.dataset.zoomBound = '1';
      el.addEventListener('click', () => {
        if (!modal || !imgEl) return;
        imgEl.src = el.getAttribute('src');
        imgEl.alt = el.getAttribute('alt') || '';
        if (capEl) capEl.textContent = el.getAttribute('data-caption') || el.getAttribute('alt') || '';
        modal.classList.add('open');
      });
    });

    document.querySelectorAll('.zoom-trigger').forEach((btn) => {
      if (btn.dataset.zoomBound) return;
      btn.dataset.zoomBound = '1';
      btn.addEventListener('click', () => {
        if (!modal || !imgEl) return;
        imgEl.src = btn.getAttribute('data-img');
        if (capEl) capEl.textContent = btn.getAttribute('data-caption') || '';
        modal.classList.add('open');
      });
    });
  }

  function initModals() {
    const lightbox = document.getElementById('lightboxModal');
    const closeLightbox = document.getElementById('closeLightboxBtn');
    closeLightbox?.addEventListener('click', () => lightbox?.classList.remove('open'));
    lightbox?.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.classList.remove('open');
    });

    const mgrModal = document.getElementById('productManagerModal');
    const closeMgr = document.getElementById('closeManagerBtn');
    document.getElementById('openProductManagerBtn')?.addEventListener('click', openManagerModal);
    document.getElementById('footerManageBtn')?.addEventListener('click', openManagerModal);
    closeMgr?.addEventListener('click', () => mgrModal?.classList.remove('open'));
    mgrModal?.addEventListener('click', (e) => {
      if (e.target === mgrModal) mgrModal.classList.remove('open');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        lightbox?.classList.remove('open');
        mgrModal?.classList.remove('open');
      }
    });
  }

  // ---------- Extensible Product Manager ----------
  function openManagerModal() {
    renderCustomProductsList();
    document.getElementById('productManagerModal')?.classList.add('open');
  }

  function renderCustomProductsList() {
    const wrap = document.getElementById('customProductsListWrap');
    if (!wrap) return;
    if (customProducts.length === 0) {
      wrap.innerHTML = `<p style="font-size:0.86rem; color:var(--soil-muted);">තවමත් ඔබ විසින් අමතර නිෂ්පාදන එක් කර නොමැත. ඉහත පෝරමයෙන් නව නිෂ්පාදන එක් කළ හැක.</p>`;
      return;
    }

    wrap.innerHTML = `
      <h4 style="color:var(--green-deep); margin-bottom:10px;">ඔබ එක් කළ අමතර නිෂ්පාදන (${customProducts.length})</h4>
      <div style="display:grid; gap:8px;">
        ${customProducts
          .map(
            (p) => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border:1px solid var(--border-light); border-radius:10px; background:var(--bg-cream);">
            <div>
              <strong>${escapeHtml(p.nameSi)}</strong>
              <span style="font-size:0.84rem; color:var(--soil-muted);"> — ${escapeHtml(p.size)} (${formatRs(p.price)})</span>
            </div>
            <button type="button" class="btn btn-outline btn-sm delete-custom-prod" data-id="${escapeHtml(p.id)}" style="color:var(--danger); border-color:var(--danger);">ඉවත් කරන්න</button>
          </div>`
          )
          .join('')}
      </div>`;

    wrap.querySelectorAll('.delete-custom-prod').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        customProducts = customProducts.filter((p) => p.id !== id);
        saveJson(STORAGE_CUSTOM_PRODUCTS_KEY, customProducts);
        renderFilters();
        renderProducts();
        renderCart();
        renderCustomProductsList();
        showToast('නිෂ්පාදනය ඉවත් කරන ලදී.');
      });
    });
  }

  function compressImageFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 800;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => resolve('assets/images/vermiwash-bottle.png');
        img.src = ev.target.result;
      };
      reader.onerror = () => resolve('assets/images/vermiwash-bottle.png');
      reader.readAsDataURL(file);
    });
  }

  function initProductManager() {
    const form = document.getElementById('addProductForm');
    const exportBtn = document.getElementById('exportProductsJsBtn');

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameSi = document.getElementById('npNameSi').value.trim();
      const size = document.getElementById('npSize').value.trim();
      const price = parseFloat(document.getElementById('npPrice').value);
      const [category, categoryLabel] = document.getElementById('npCategory').value.split('|');
      const badge = document.getElementById('npBadge').value.trim() || 'නව නිෂ්පාදනය';
      const descriptionSi = document.getElementById('npDesc').value.trim();
      const highlightsRaw = document.getElementById('npHighlights').value.trim();
      const fileInput = document.getElementById('npImageFile');

      const highlights = highlightsRaw
        ? highlightsRaw
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      let image = 'assets/images/vermiwash-bottle.png';
      if (fileInput?.files && fileInput.files[0]) {
        image = await compressImageFile(fileInput.files[0]);
      }

      const newProduct = {
        id: `susaru-prod-${Date.now()}`,
        nameSi,
        nameEn: nameSi,
        subtitle: `${categoryLabel} • ${size}`,
        category,
        categoryLabel,
        size,
        price,
        badge,
        image,
        inStock: true,
        descriptionSi,
        highlights
      };

      customProducts.push(newProduct);
      saveJson(STORAGE_CUSTOM_PRODUCTS_KEY, customProducts);
      form.reset();
      activeCategory = 'all';
      renderFilters();
      renderProducts();
      renderCustomProductsList();
      showToast(`"${nameSi}" නාමාවලියට සාර්ථකව එක් කළා!`);
    });

    exportBtn?.addEventListener('click', () => {
      const all = getAllProducts();
      const fileText =
        `/**\n * SUSARU Naturals — Product Catalog Data File\n */\n\n` +
        `window.SUSARU_CONFIG = ${JSON.stringify(CONFIG, null, 2)};\n\n` +
        `window.SUSARU_DEFAULT_PRODUCTS = ${JSON.stringify(all, null, 2)};\n`;

      const blob = new Blob([fileText], { type: 'application/javascript;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'products.js';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('products.js ගොනුව බාගත විය! data/products.js වෙත replace කරන්න.');
    });
  }

  // ---------- Mobile Navigation ----------
  function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('navLinks');
    btn?.addEventListener('click', () => {
      nav?.classList.toggle('open');
    });
    nav?.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => nav.classList.remove('open'));
    });
  }

  // ---------- Boot ----------
  document.addEventListener('DOMContentLoaded', () => {
    renderFilters();
    renderProducts();
    renderCart();
    initCalculator();
    initOrderForm();
    initModals();
    initProductManager();
    initMobileMenu();
    bindZoomables();
  });
})();
