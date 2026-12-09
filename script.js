// =========================================
// 1. Product Catalog Data (JS Objects Array)
// =========================================
const products = [
    {
        id: 1,
        name: "AeroPods Pro Max ANC",
        category: "Audio",
        price: 2499,
        oldPrice: 3499,
        rating: 4.9,
        badge: "Bestseller",
        icon: "🎧",
        description: "Active Noise Cancelling wireless headphones with 40-hour battery life and spatial audio."
    },
    {
        id: 2,
        name: "ChronoFit Ultra Smartwatch",
        category: "Wearables",
        price: 3299,
        oldPrice: 4599,
        rating: 4.8,
        badge: "New Launch",
        icon: "⌚",
        description: "AMOLED display, SpO2 & heart-rate tracking, GPS, and 10-day battery backup."
    },
    {
        id: 3,
        name: "KeyCraft Mechanical RGB",
        category: "Workspace",
        price: 2899,
        oldPrice: 3999,
        rating: 4.7,
        badge: "Hot Deal",
        icon: "⌨️",
        description: "Hot-swappable tactile switches with customizable RGB backlight and compact 75% layout."
    },
    {
        id: 4,
        name: "SonicBoom Mini Bluetooth Speaker",
        category: "Audio",
        price: 1499,
        oldPrice: 2199,
        rating: 4.6,
        badge: "20% OFF",
        icon: "🔊",
        description: "360-degree punchy bass, IPX7 waterproof body, and stereo pairing support."
    },
    {
        id: 5,
        name: "ErgoGlide Wireless Mouse",
        category: "Workspace",
        price: 1199,
        oldPrice: 1699,
        rating: 4.5,
        badge: "Ergonomic",
        icon: "🖱️",
        description: "Silent click wireless mouse with adjustable 4000 DPI sensor and USB-C fast charging."
    },
    {
        id: 6,
        name: "VoltCharge 65W GaN Hub",
        category: "Accessories",
        price: 1799,
        oldPrice: 2499,
        rating: 4.8,
        badge: "Fast Charge",
        icon: "🔌",
        description: "Triple-port USB-C & USB-A GaN charger capable of powering laptops and phones simultaneously."
    },
    {
        id: 7,
        name: "LumiDesk Smart LED Bar",
        category: "Workspace",
        price: 1599,
        oldPrice: 2299,
        rating: 4.7,
        badge: "Eye-Care",
        icon: "💡",
        description: "Zero-glare monitor light bar with adjustable warm-to-cool color temperature touch control."
    },
    {
        id: 8,
        name: "MagSafe Kevlar PowerBank 10K",
        category: "Accessories",
        price: 2199,
        oldPrice: 2999,
        rating: 4.9,
        badge: "Top Pick",
        icon: "🔋",
        description: "Ultra-slim magnetic wireless power bank with 10,000mAh capacity and LED battery indicator."
    }
];

// =========================================
// 2. Application State (with LocalStorage)
// =========================================
let cart = JSON.parse(localStorage.getItem('technova_cart_v1')) || [];
let wishlist = JSON.parse(localStorage.getItem('technova_wishlist_v1')) || [];
let activeCategory = 'all';
let searchQuery = '';
let sortBy = 'featured';
let showWishlistOnly = false;
let promoApplied = false;

const FREE_SHIPPING_THRESHOLD = 2999;

// =========================================
// 3. DOM References
// =========================================
const productGrid = document.getElementById('product-grid');
const emptyCatalog = document.getElementById('empty-catalog');
const searchInput = document.getElementById('search-input');
const categoryBtns = document.querySelectorAll('.cat-btn');
const sortSelect = document.getElementById('sort-select');
const resetFiltersBtn = document.getElementById('reset-filters-btn');

// Wishlist & Cart Triggers
const wishlistFilterBtn = document.getElementById('wishlist-filter-btn');
const wishlistCountEl = document.getElementById('wishlist-count');
const openCartBtn = document.getElementById('open-cart-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartDrawer = document.getElementById('cart-drawer');
const cartBackdrop = document.getElementById('cart-backdrop');
const cartBadge = document.getElementById('cart-badge');
const drawerItemCount = document.getElementById('drawer-item-count');

// Cart Drawer Content
const cartItemsList = document.getElementById('cart-items-list');
const emptyCartView = document.getElementById('empty-cart-view');
const cartFooter = document.getElementById('cart-footer');
const shippingMsg = document.getElementById('shipping-msg');
const shippingBarFill = document.getElementById('shipping-bar-fill');

// Pricing & Promo
const promoInput = document.getElementById('promo-input');
const applyPromoBtn = document.getElementById('apply-promo-btn');
const promoFeedback = document.getElementById('promo-feedback');
const subtotalVal = document.getElementById('subtotal-val');
const discountRow = document.getElementById('discount-row');
const discountVal = document.getElementById('discount-val');
const shippingVal = document.getElementById('shipping-val');
const totalVal = document.getElementById('total-val');

// Checkout Modal
const proceedCheckoutBtn = document.getElementById('proceed-checkout-btn');
const checkoutModal = document.getElementById('checkout-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');
const checkoutForm = document.getElementById('checkout-form');
const modalItemsCount = document.getElementById('modal-items-count');
const modalItemsSummary = document.getElementById('modal-items-summary');
const modalFinalTotal = document.getElementById('modal-final-total');
const checkoutError = document.getElementById('checkout-error');

// Order Success View
const orderSuccessView = document.getElementById('order-success-view');
const confirmNameEl = document.getElementById('confirm-name');
const orderIdEl = document.getElementById('order-id');
const receiptCountEl = document.getElementById('receipt-count');
const receiptPaymentEl = document.getElementById('receipt-payment');
const receiptTotalEl = document.getElementById('receipt-total');
const continueShoppingBtn = document.getElementById('continue-shopping-btn');

// Quick View Modal & Toast
const quickviewModal = document.getElementById('quickview-modal');
const quickviewContent = document.getElementById('quickview-content');
const closeQvBtn = document.getElementById('close-qv-btn');
const toastEl = document.getElementById('toast');
let toastTimer;

// =========================================
// 4. Dynamic Product Catalog Rendering
// =========================================
function renderProducts() {
    let filtered = products.filter(item => {
        const matchesCat = activeCategory === 'all' || item.category === activeCategory;
        const matchesSearch =
            item.name.toLowerCase().includes(searchQuery) ||
            item.description.toLowerCase().includes(searchQuery) ||
            item.category.toLowerCase().includes(searchQuery);
        const matchesWish = !showWishlistOnly || wishlist.includes(item.id);
        return matchesCat && matchesSearch && matchesWish;
    });

    // Apply Sorting
    if (sortBy === 'price-low') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
    }

    productGrid.innerHTML = '';

    if (filtered.length === 0) {
        emptyCatalog.classList.remove('hidden');
        return;
    }

    emptyCatalog.classList.add('hidden');

    filtered.forEach(product => {
        const isWishlisted = wishlist.includes(product.id);
        const card = document.createElement('article');
        card.className = 'product-card';

        card.innerHTML = `
            <div class="product-visual" data-qv="${product.id}">
                <span class="product-badge">${product.badge}</span>
                <button type="button" class="wishlist-btn" data-wish="${product.id}" title="Toggle Wishlist">
                    ${isWishlisted ? '❤️' : '🤍'}
                </button>
                <span>${product.icon}</span>
            </div>
            <div class="product-info">
                <div class="product-meta-top">
                    <span class="product-category">${product.category}</span>
                    <span class="product-rating">★ ${product.rating}</span>
                </div>
                <h3 class="product-title" data-qv="${product.id}">${product.name}</h3>
                <p class="product-desc">${product.description}</p>
                <div class="product-bottom">
                    <div class="price-wrap">
                        <span class="current-price">₹${product.price.toLocaleString('en-IN')}</span>
                        <span class="old-price">₹${product.oldPrice.toLocaleString('en-IN')}</span>
                    </div>
                    <button type="button" class="add-to-cart-btn" data-add="${product.id}">
                        + Add to Cart
                    </button>
                </div>
            </div>
        `;

        productGrid.appendChild(card);
    });
}

// Event Delegation for Product Grid
productGrid.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    const wishBtn = e.target.closest('[data-wish]');
    const qvTrigger = e.target.closest('[data-qv]');

    if (addBtn) {
        const id = Number(addBtn.getAttribute('data-add'));
        addToCart(id);
        return;
    }

    if (wishBtn) {
        const id = Number(wishBtn.getAttribute('data-wish'));
        toggleWishlist(id);
        return;
    }

    if (qvTrigger) {
        const id = Number(qvTrigger.getAttribute('data-qv'));
        openQuickView(id);
    }
});

// =========================================
// 5. Shopping Cart Operations & Calculations
// =========================================
function saveState() {
    localStorage.setItem('technova_cart_v1', JSON.stringify(cart));
    localStorage.setItem('technova_wishlist_v1', JSON.stringify(wishlist));
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveState();
    updateCartUI();
    showToast(`Added "${product.name}" to your cart!`);
}

function updateQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }

    saveState();
    updateCartUI();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveState();
    updateCartUI();
}

function calculateTotals() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
    const afterDiscount = subtotal - discount;
    const shipping = subtotal === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 99;
    const finalTotal = afterDiscount + shipping;

    return { totalItems, subtotal, discount, shipping, finalTotal };
}

function updateCartUI() {
    const { totalItems, subtotal, discount, shipping, finalTotal } = calculateTotals();

    cartBadge.textContent = totalItems;
    drawerItemCount.textContent = totalItems;
    wishlistCountEl.textContent = wishlist.length;

    // Update Free Shipping Progress Bar
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
    shippingBarFill.style.width = `${progressPct}%`;

    if (subtotal === 0) {
        shippingMsg.innerHTML = `Add <strong>₹${FREE_SHIPPING_THRESHOLD.toLocaleString('en-IN')}</strong> more for FREE Express Shipping!`;
    } else if (remaining > 0) {
        shippingMsg.innerHTML = `Add <strong>₹${remaining.toLocaleString('en-IN')}</strong> more to unlock FREE Express Shipping!`;
    } else {
        shippingMsg.innerHTML = `🎉 You've unlocked <strong>FREE Express Shipping!</strong>`;
    }

    // Render Cart Items
    cartItemsList.innerHTML = '';

    if (cart.length === 0) {
        emptyCartView.classList.remove('hidden');
        cartFooter.classList.add('hidden');
        promoApplied = false;
        promoInput.value = '';
        promoFeedback.textContent = '';
        return;
    }

    emptyCartView.classList.add('hidden');
    cartFooter.classList.remove('hidden');

    cart.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="cart-item-icon">${item.icon}</div>
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <span class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>
                <div class="qty-controls">
                    <button type="button" class="qty-btn" data-dec="${item.id}">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" class="qty-btn" data-inc="${item.id}">+</button>
                </div>
            </div>
            <button type="button" class="remove-item-btn" data-del="${item.id}" title="Remove Item">🗑️</button>
        `;
        cartItemsList.appendChild(div);
    });

    // Update Price Breakdown
    subtotalVal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    if (promoApplied) {
        discountRow.classList.remove('hidden');
        discountVal.textContent = `-₹${discount.toLocaleString('en-IN')}`;
    } else {
        discountRow.classList.add('hidden');
    }

    shippingVal.textContent = shipping === 0 ? 'FREE' : `₹${shipping}`;
    totalVal.textContent = `₹${finalTotal.toLocaleString('en-IN')}`;
}

// Cart Item Quantity & Remove Listeners
cartItemsList.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    const del = e.target.closest('[data-del]');

    if (inc) updateQuantity(Number(inc.getAttribute('data-inc')), 1);
    if (dec) updateQuantity(Number(dec.getAttribute('data-dec')), -1);
    if (del) removeFromCart(Number(del.getAttribute('data-del')));
});

// Promo Code Handler
applyPromoBtn.addEventListener('click', () => {
    const code = promoInput.value.trim().toUpperCase();
    if (code === 'SAVE10') {
        promoApplied = true;
        promoFeedback.style.color = '#10b981';
        promoFeedback.textContent = '✓ Promo code SAVE10 applied (10% OFF)!';
        updateCartUI();
    } else {
        promoApplied = false;
        promoFeedback.style.color = '#ef4444';
        promoFeedback.textContent = 'Invalid promo code. Try SAVE10.';
        updateCartUI();
    }
});

// =========================================
// 6. Wishlist & Quick View Modal
// =========================================
function toggleWishlist(productId) {
    if (wishlist.includes(productId)) {
        wishlist = wishlist.filter(id => id !== productId);
        showToast('Removed from wishlist');
    } else {
        wishlist.push(productId);
        showToast('Saved to wishlist ❤️');
    }
    saveState();
    wishlistCountEl.textContent = wishlist.length;
    renderProducts();
}

wishlistFilterBtn.addEventListener('click', () => {
    showWishlistOnly = !showWishlistOnly;
    wishlistFilterBtn.classList.toggle('active', showWishlistOnly);
    renderProducts();
});

function openQuickView(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    quickviewContent.innerHTML = `
        <div class="qv-visual">${product.icon}</div>
        <div>
            <span class="product-category">${product.category} • ★ ${product.rating}</span>
            <h2 style="margin: 6px 0 8px;">${product.name}</h2>
            <p style="color: #64748b; font-size: 0.94rem;">${product.description}</p>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px; border-top:1px solid #e2e8f0;">
            <div>
                <span class="current-price" style="font-size:1.5rem;">₹${product.price.toLocaleString('en-IN')}</span>
                <span class="old-price" style="margin-left:8px;">₹${product.oldPrice.toLocaleString('en-IN')}</span>
            </div>
            <button type="button" class="add-to-cart-btn" id="qv-add-btn">+ Add to Cart</button>
        </div>
    `;

    quickviewModal.classList.remove('hidden');

    document.getElementById('qv-add-btn').addEventListener('click', () => {
        addToCart(product.id);
        quickviewModal.classList.add('hidden');
    });
}

closeQvBtn.addEventListener('click', () => quickviewModal.classList.add('hidden'));

// =========================================
// 7. Drawer & Modal Checkout Preview Logic
// =========================================
function toggleCartDrawer(open) {
    cartDrawer.classList.toggle('open', open);
    cartBackdrop.classList.toggle('hidden', !open);
}

openCartBtn.addEventListener('click', () => toggleCartDrawer(true));
closeCartBtn.addEventListener('click', () => toggleCartDrawer(false));
cartBackdrop.addEventListener('click', () => toggleCartDrawer(false));

// Open Modal Checkout Preview
proceedCheckoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;

    const { totalItems, finalTotal } = calculateTotals();
    modalItemsCount.textContent = totalItems;
    modalFinalTotal.textContent = `₹${finalTotal.toLocaleString('en-IN')}`;

    modalItemsSummary.innerHTML = '';
    cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'modal-summary-item';
        row.innerHTML = `
            <span>${item.icon} ${item.name} × ${item.quantity}</span>
            <span>₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>
        `;
        modalItemsSummary.appendChild(row);
    });

    checkoutForm.classList.remove('hidden');
    orderSuccessView.classList.add('hidden');
    checkoutError.textContent = '';

    toggleCartDrawer(false);
    checkoutModal.classList.remove('hidden');
});

function closeCheckoutModal() {
    checkoutModal.classList.add('hidden');
}

closeModalBtn.addEventListener('click', closeCheckoutModal);
cancelModalBtn.addEventListener('click', closeCheckoutModal);

// Confirm Order Submission
checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('cust-name').value.trim();
    const email = document.getElementById('cust-email').value.trim();
    const address = document.getElementById('cust-address').value.trim();
    const payment = document.getElementById('payment-method').value;

    if (!name || !email || !address) {
        checkoutError.textContent = 'Please fill in all required delivery details.';
        return;
    }

    const { totalItems, finalTotal } = calculateTotals();
    const randomOrderNum = '#TN-' + Math.floor(1000 + Math.random() * 9000);

    confirmNameEl.textContent = name;
    orderIdEl.textContent = randomOrderNum;
    receiptCountEl.textContent = `${totalItems} item(s)`;
    receiptPaymentEl.textContent = payment;
    receiptTotalEl.textContent = `₹${finalTotal.toLocaleString('en-IN')}`;

    // Clear cart after successful order
    cart = [];
    promoApplied = false;
    saveState();
    updateCartUI();

    checkoutForm.classList.add('hidden');
    orderSuccessView.classList.remove('hidden');
});

continueShoppingBtn.addEventListener('click', () => {
    closeCheckoutModal();
    checkoutForm.reset();
});

// =========================================
// 8. Search, Category & Sort Event Listeners
// =========================================
categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        categoryBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.getAttribute('data-category');
        renderProducts();
    });
});

searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderProducts();
});

sortSelect.addEventListener('change', (e) => {
    sortBy = e.target.value;
    renderProducts();
});

resetFiltersBtn.addEventListener('click', () => {
    activeCategory = 'all';
    searchQuery = '';
    sortBy = 'featured';
    showWishlistOnly = false;
    searchInput.value = '';
    sortSelect.value = 'featured';
    wishlistFilterBtn.classList.remove('active');
    categoryBtns.forEach(b => b.classList.toggle('active', b.dataset.category === 'all'));
    renderProducts();
});

function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove('show');
    }, 2600);
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
});
