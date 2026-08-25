// ============ DATA ============
const mangaData = [
    { id: 1, title: "Attack on Titan", volume: "Vol. 34", price: 12.99, cover: "cover-1", img:, category: "action", genre: "shounen" },
    { id: 2, title: "One Piece", volume: "Vol. 105", price: 10.99, cover: "cover-2", icon: "🏴‍☠️", category: "action", genre: "shounen" },
    { id: 3, title: "Solo Leveling", volume: "Vol. 1", price: 14.99, cover: "cover-3", icon: "⚡", category: "manhwa", genre: "action" },
    { id: 4, title: "Death Note", volume: "Vol. 1", price: 11.99, cover: "cover-4", icon: "📓", category: "thriller", genre: "seinen" },
    { id: 5, title: "Demon Slayer", volume: "Vol. 23", price: 9.99, cover: "cover-5", icon: "🗡️", category: "action", genre: "shounen" },
    { id: 6, title: "My Hero Academia", volume: "Vol. 38", price: 10.99, cover: "cover-6", icon: "💥", category: "action", genre: "shounen" },
    { id: 7, title: "Jujutsu Kaisen", volume: "Vol. 22", price: 12.99, cover: "cover-7", icon: "👹", category: "action", genre: "shounen" },
    { id: 8, title: "Tower of God", volume: "Vol. 1", price: 13.99, cover: "cover-8", icon: "🗼", category: "manhwa", genre: "fantasy" },
    { id: 9, title: "Chainsaw Man", volume: "Vol. 14", price: 11.99, cover: "cover-9", icon: "🪚", category: "action", genre: "seinen" },
    { id: 10, title: "The Beginning After The End", volume: "Vol. 1", price: 15.99, cover: "cover-10", icon: "👑", category: "manhwa", genre: "fantasy" }
];

// ============ STATE ============
let cart = JSON.parse(localStorage.getItem('mangaCart')) || [];
let wishlist = JSON.parse(localStorage.getItem('mangaWishlist')) || [];
let currentFilter = 'all';
let currentHeroSlide = 0;

// ============ HERO CAROUSEL DATA ============
const heroSlides = [
    {
        label: "NEW ARRIVAL",
        title: 'Discover Your Next <span class="highlight">Favorite Story</span>',
        desc: "Explore thousands of manga and manhwa titles from top authors around the world. New releases every week!",
        icon: "📚"
    },
    {
        label: "LIMITED TIME",
        title: 'Solo Leveling <span class="highlight">Complete Set</span>',
        desc: "Get the entire Solo Leveling collection at a special bundle price. Limited stock available!",
        icon: "⚡"
    },
    {
        label: "TRENDING NOW",
        title: 'Top 10 <span class="highlight">Manhwa Series</span>',
        desc: "Check out the most popular manhwa series that everyone is talking about this month.",
        icon: "🔥"
    }
];

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', function() {
    renderMangaGrid(mangaData);
    renderCart();
    updateCartCount();
    startHeroCarousel();
    setupEventListeners();
});

// ============ RENDER MANGA GRID ============
function renderMangaGrid(mangaList) {
    const grid = document.querySelector('.manga-grid');
    if (!grid) return;

    grid.innerHTML = '';

    mangaList.forEach(manga => {
        const isWishlisted = wishlist.includes(manga.id);
        const isInCart = cart.some(item => item.id === manga.id);

        const card = document.createElement('div');
        card.className = 'manga-card';
        card.innerHTML = `
            <div class="manga-cover ${manga.cover}">
                <span>${manga.icon}</span>
                <div class="wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${manga.id}">
                    ${isWishlisted ? '❤️' : '🤍'}
                </div>
            </div>
            <div class="manga-info">
                <div class="manga-title" style="font-size:14px; font-weight:600; margin-bottom:4px;">${manga.title}</div>
                <div class="manga-number">${manga.volume}</div>
                <div class="manga-footer">
                    <span class="manga-price">$${manga.price.toFixed(2)}</span>
                    <button class="add-cart-btn ${isInCart ? 'added' : ''}" data-id="${manga.id}">
                        ${isInCart ? '✓' : '+'}
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    attachCardListeners();
}

// ============ ATTACH CARD EVENT LISTENERS ============
function attachCardListeners() {
    // Wishlist buttons
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const id = parseInt(this.dataset.id);
            toggleWishlist(id);
        });
    });

    // Add to cart buttons
    document.querySelectorAll('.add-cart-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const id = parseInt(this.dataset.id);
            addToCart(id);
        });
    });

    // Card click for details (optional - can open modal)
    document.querySelectorAll('.manga-card').forEach(card => {
        card.addEventListener('click', function() {
            const btn = this.querySelector('.add-cart-btn');
            const id = parseInt(btn.dataset.id);
            showMangaDetails(id);
        });
    });
}

// ============ WISHLIST FUNCTIONS ============
function toggleWishlist(id) {
    const index = wishlist.indexOf(id);
    if (index > -1) {
        wishlist.splice(index, 1);
    } else {
        wishlist.push(id);
    }
    localStorage.setItem('mangaWishlist', JSON.stringify(wishlist));
    renderMangaGrid(getFilteredManga());
    updateWishlistCount();
}

function updateWishlistCount() {
    const wishlistCountEl = document.querySelector('.wishlist-count');
    if (wishlistCountEl) {
        wishlistCountEl.textContent = wishlist.length;
    }
}

// ============ CART FUNCTIONS ============
function addToCart(id) {
    const manga = mangaData.find(m => m.id === id);
    if (!manga) return;

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: manga.id,
            title: manga.title,
            volume: manga.volume,
            price: manga.price,
            cover: manga.cover,
            icon: manga.icon,
            quantity: 1
        });
    }

    saveCart();
    renderCart();
    updateCartCount();
    renderMangaGrid(getFilteredManga());
    showToast(`${manga.title} added to cart!`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
    updateCartCount();
    renderMangaGrid(getFilteredManga());
}

function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        saveCart();
        renderCart();
        updateCartCount();
    }
}

function saveCart() {
    localStorage.setItem('mangaCart', JSON.stringify(cart));
}

function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function getCartItemCount() {
    return cart.reduce((count, item) => count + item.quantity, 0);
}

// ============ RENDER CART ============
function renderCart() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const totalValueEl = document.querySelector('.total-value');

    if (!cartItemsContainer) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div style="text-align:center; padding:40px 20px; color:#6b7280;">
                <div style="font-size:40px; margin-bottom:10px;">🛒</div>
                <div style="font-size:14px;">Your cart is empty</div>
            </div>
        `;
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-img ${item.cover}">${item.icon}</div>
                <div class="cart-item-details">
                    <div style="font-size:13px; font-weight:600; margin-bottom:4px;">${item.title}</div>
                    <div class="cart-item-title">${item.volume}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                        <span class="qty-value">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        <button class="remove-btn" onclick="removeFromCart(${item.id})">🗑️</button>
                    </div>
                    <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                </div>
            </div>
        `).join('');
    }

    if (totalValueEl) {
        totalValueEl.textContent = `$${getCartTotal().toFixed(2)}`;
    }
}

function updateCartCount() {
    const cartBadge = document.querySelector('.cart-badge');
    if (cartBadge) {
        const count = getCartItemCount();
        cartBadge.textContent = count;
        cartBadge.style.display = count > 0 ? 'block' : 'none';
    }
}

// ============ FILTER FUNCTIONS ============
function getFilteredManga() {
    if (currentFilter === 'all') return mangaData;
    return mangaData.filter(manga => manga.category === currentFilter);
}

function setupFilterTabs() {
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter || 'all';
            renderMangaGrid(getFilteredManga());
        });
    });
}

// ============ SEARCH FUNCTIONALITY ============
function setupSearch() {
    const searchInput = document.querySelector('.search-bar input');
    if (!searchInput) return;

    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase().trim();

        if (query === '') {
            renderMangaGrid(getFilteredManga());
            return;
        }

        const filtered = mangaData.filter(manga =>
            manga.title.toLowerCase().includes(query) ||
            manga.genre.toLowerCase().includes(query) ||
            manga.category.toLowerCase().includes(query)
        );

        renderMangaGrid(filtered);
    });
}

// ============ CATEGORY SIDEBAR NAVIGATION ============
function setupCategoryNav() {
    document.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.category-item').forEach(c => c.classList.remove('active'));
            this.classList.add('active');

            const category = this.dataset.category;
            if (category === 'all' || !category) {
                renderMangaGrid(mangaData);
            } else {
                const filtered = mangaData.filter(m => m.category === category);
                renderMangaGrid(filtered);
            }
        });
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function() {
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// ============ HERO CAROUSEL ============
function renderHeroSlide(index) {
    const heroTitle = document.querySelector('.hero-title');
    const heroLabel = document.querySelector('.hero-label');
    const heroDesc = document.querySelector('.hero-desc');
    const heroIcon = document.querySelector('.hero-decoration');

    if (!heroTitle) return;

    const slide = heroSlides[index];
    heroTitle.innerHTML = slide.title;
    heroLabel.textContent = slide.label;
    heroDesc.textContent = slide.desc;
    if (heroIcon) heroIcon.textContent = slide.icon;

    document.querySelectorAll('.dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });
}

function startHeroCarousel() {
    renderHeroSlide(0);

    document.querySelectorAll('.dot').forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentHeroSlide = index;
            renderHeroSlide(currentHeroSlide);
            resetCarouselInterval();
        });
    });

    resetCarouselInterval();
}

let carouselInterval;
function resetCarouselInterval() {
    clearInterval(carouselInterval);
    carouselInterval = setInterval(() => {
        currentHeroSlide = (currentHeroSlide + 1) % heroSlides.length;
        renderHeroSlide(currentHeroSlide);
    }, 5000);
}

// ============ CHECKOUT ============
function setupCheckout() {
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (!checkoutBtn) return;

    checkoutBtn.addEventListener('click', function() {
        if (cart.length === 0) {
            showToast('Your cart is empty!', 'error');
            return;
        }

        const total = getCartTotal();
        const itemCount = getCartItemCount();

        if (confirm(`Proceed to checkout?\n\nItems: ${itemCount}\nTotal: $${total.toFixed(2)}`)) {
            alert('Thank you for your purchase! 🎉\n\nOrder confirmation has been sent to your email.');
            cart = [];
            saveCart();
            renderCart();
            updateCartCount();
            renderMangaGrid(getFilteredManga());
        }
    });
}

// ============ SHOW MANGA DETAILS (Modal) ============
function showMangaDetails(id) {
    const manga = mangaData.find(m => m.id === id);
    if (!manga) return;

    // Simple alert - you can replace with a proper modal
    console.log('Manga details:', manga);
    // You could implement a modal here showing full details
}

// ============ TOAST NOTIFICATION ============
function showToast(message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: ${type === 'error' ? '#ef4444' : '#22c55e'};
        color: white;
        padding: 15px 25px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 600;
        box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// Add toast animations to document
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// ============ SETUP ALL EVENT LISTENERS ============
function setupEventListeners() {
    setupFilterTabs();
    setupSearch();
    setupCategoryNav();
    setupCheckout();

    // Header cart icon click - scroll to cart sidebar
    const cartAction = document.querySelector('.header-action[data-action="cart"]');
    if (cartAction) {
        cartAction.addEventListener('click', () => {
            document.querySelector('.right-sidebar')?.scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Sale banner button
    const saleBtn = document.querySelector('.btn-sale');
    if (saleBtn) {
        saleBtn.addEventListener('click', () => {
            showToast('Redirecting to sale page...');
        });
    }

    // Explore button
    const exploreBtn = document.querySelector('.btn-explore');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            document.querySelector('.manga-grid')?.scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// ============ SORT FUNCTIONALITY (Optional Enhancement) ============
function sortManga(criteria) {
    let sorted = [...getFilteredManga()];

    switch(criteria) {
        case 'price-low':
            sorted.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sorted.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            sorted.sort((a, b) => a.title.localeCompare(b.title));
            break;
        default:
            sorted = getFilteredManga();
    }

    renderMangaGrid(sorted);
}