/**
 * NexusCart Single Page Application Controller
 */

// ==========================================
// 1. Global State Management
// ==========================================
const state = {
    products: [],      // Caching fetched products
    categories: [],    // Derived categories list
    cart: [],          // Shopping cart array [{id, title, price, discountPercentage, thumbnail, brand, quantity}]
    filters: {
        category: 'all',
        search: '',
        sortBy: 'default'
    },
    visibleCount: 24,  // For lazy grid pagination
    activeTab: 'reviews' // 'reviews' or 'specs' in detail view
};

// ==========================================
// 2. Application Init & Event Listeners
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

async function initApp() {
    // A. Theme Initialization
    initTheme();

    // B. Load Cart from Storage
    loadCartFromStorage();
    updateCartBadge();

    // C. Fetch Products from API 1 (limit 194)
    await fetchProducts();

    // D. Initialize Router
    window.addEventListener('hashchange', router);
    // Trigger router on initial load
    router();
}

// Theme toggling (Dark/Light mode)
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const currentTheme = localStorage.getItem('theme') || 'dark';
    
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    themeToggleBtn.addEventListener('click', () => {
        const activeTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });
}

// Fetch 194 products
async function fetchProducts() {
    const appView = document.getElementById('app-view');
    try {
        const response = await fetch('https://dummyjson.com/products?limit=194');
        if (!response.ok) throw new Error('Failed to load products');
        
        const data = await response.json();
        state.products = data.products;
        
        // Derive unique categories
        const rawCategories = state.products.map(p => p.category);
        state.categories = ['all', ...new Set(rawCategories)];
        
    } catch (error) {
        console.error('Error fetching products:', error);
        appView.innerHTML = `
            <div class="no-results fade-in-view">
                <i data-lucide="alert-circle" style="color: var(--accent-danger); width: 48px; height: 48px;"></i>
                <h3>Could not load catalog</h3>
                <p>Please check your internet connection and try reloading.</p>
                <button class="btn-primary" onclick="window.location.reload()">
                    <i data-lucide="refresh-cw"></i> Retry
                </button>
            </div>
        `;
        lucide.createIcons();
    }
}

// ==========================================
// 3. Routing Engine
// ==========================================
function router() {
    const hash = window.location.hash || '#/';
    const appView = document.getElementById('app-view');
    
    // Clear filters and reset page counts when navigating away from shop
    if (hash !== '#/' && !hash.startsWith('#/product/')) {
        // preserve state.filters, just reset page size
        state.visibleCount = 24;
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update active state in Navigation links
    updateActiveNavLinks(hash);

    // Route matching
    if (hash === '#/' || hash === '') {
        renderListingView(appView);
    } else if (hash.startsWith('#/product/')) {
        const parts = hash.split('/');
        const id = parseInt(parts[parts.length - 1], 10);
        renderDetailView(appView, id);
    } else if (hash === '#/cart') {
        renderCartView(appView);
    } else {
        // Fallback / 404
        appView.innerHTML = `
            <div class="no-results fade-in-view">
                <i data-lucide="search-x"></i>
                <h3>Page Not Found</h3>
                <p>The page you are looking for does not exist.</p>
                <a href="#/" class="btn-primary">Back to Shop</a>
            </div>
        `;
        lucide.createIcons();
    }
}

function updateActiveNavLinks(hash) {
    const shopLink = document.getElementById('nav-shop');
    const cartLink = document.getElementById('nav-cart');
    
    shopLink.classList.remove('active');
    cartLink.classList.remove('active');
    
    if (hash === '#/' || hash.startsWith('#/product/')) {
        shopLink.classList.add('active');
    } else if (hash === '#/cart') {
        cartLink.classList.add('active');
    }
}

// ==========================================
// 4. Listing Page Component (Task 1)
// ==========================================
function renderListingView(container) {
    // Generate page layout with Hero banner and controls if they don't exist
    container.innerHTML = `
        <div class="fade-in-view">
            <!-- Hero Banner -->
            <div class="hero-banner">
                <div class="hero-content">
                    <span class="hero-tag">Summer Intern Sale</span>
                    <h1 class="hero-title">Discover <span>Next-Gen</span> Tech & Accessories</h1>
                    <p class="hero-desc">Explore premium products powered by the DummyJSON API. Enjoy dynamic filters, search, and a gorgeous glassmorphic cart summary.</p>
                </div>
            </div>

            <!-- Controls Panel -->
            <div class="control-panel">
                <div class="search-filter-row">
                    <div class="search-box">
                        <i data-lucide="search"></i>
                        <input type="text" id="search-input" class="search-input" placeholder="Search premium products..." value="${state.filters.search}">
                    </div>
                    <select id="sort-select" class="filter-select">
                        <option value="default" ${state.filters.sortBy === 'default' ? 'selected' : ''}>Sort: Featured</option>
                        <option value="price-asc" ${state.filters.sortBy === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
                        <option value="price-desc" ${state.filters.sortBy === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
                        <option value="rating-desc" ${state.filters.sortBy === 'rating-desc' ? 'selected' : ''}>Customer Rating</option>
                    </select>
                </div>
                <!-- Categories Bar -->
                <div class="category-bar-wrapper">
                    <div class="category-bar" id="category-bar">
                        <!-- Filled dynamically -->
                    </div>
                </div>
            </div>

            <!-- Product Grid -->
            <div class="products-grid" id="products-grid">
                <!-- Skeleton loader initially -->
                ${Array(8).fill().map(() => `
                    <div class="skeleton-card">
                        <div class="skeleton-img">
                            <div class="skeleton-shimmer"></div>
                        </div>
                        <div class="skeleton-text"></div>
                        <div class="skeleton-text short"></div>
                    </div>
                `).join('')}
            </div>

            <!-- Load More -->
            <div class="load-more-container" id="load-more-container"></div>
        </div>
    `;

    // Initialize Lucide Icons for static templates
    lucide.createIcons();

    // Render Categories
    renderCategoryTags();

    // Add Filter Listeners
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');

    searchInput.addEventListener('input', (e) => {
        state.filters.search = e.target.value.trim().toLowerCase();
        state.visibleCount = 24; // reset pagination
        updateProductGrid();
    });

    sortSelect.addEventListener('change', (e) => {
        state.filters.sortBy = e.target.value;
        updateProductGrid();
    });

    // Populate actual products grid
    updateProductGrid();
}

function renderCategoryTags() {
    const catBar = document.getElementById('category-bar');
    if (!catBar) return;
    
    catBar.innerHTML = state.categories.map(cat => {
        const isActive = state.filters.category === cat;
        // capitalize display label
        const displayLabel = cat.charAt(0).toUpperCase() + cat.slice(1).replace('-', ' ');
        return `
            <div class="category-tag ${isActive ? 'active' : ''}" data-category="${cat}">
                ${displayLabel}
            </div>
        `;
    }).join('');

    // Add listeners
    catBar.querySelectorAll('.category-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            catBar.querySelectorAll('.category-tag').forEach(t => t.classList.remove('active'));
            tag.classList.add('active');
            state.filters.category = tag.dataset.category;
            state.visibleCount = 24; // reset pagination
            updateProductGrid();
        });
    });
}

function updateProductGrid() {
    const grid = document.getElementById('products-grid');
    const loadMoreContainer = document.getElementById('load-more-container');
    if (!grid) return;

    // Filter products
    let filtered = [...state.products];

    // Search filter
    if (state.filters.search) {
        filtered = filtered.filter(p => 
            p.title.toLowerCase().includes(state.filters.search) || 
            p.brand?.toLowerCase().includes(state.filters.search) ||
            p.description.toLowerCase().includes(state.filters.search)
        );
    }

    // Category filter
    if (state.filters.category !== 'all') {
        filtered = filtered.filter(p => p.category === state.filters.category);
    }

    // Sort products
    if (state.filters.sortBy === 'price-asc') {
        filtered.sort((a, b) => getFinalPrice(a) - getFinalPrice(b));
    } else if (state.filters.sortBy === 'price-desc') {
        filtered.sort((a, b) => getFinalPrice(b) - getFinalPrice(a));
    } else if (state.filters.sortBy === 'rating-desc') {
        filtered.sort((a, b) => b.rating - a.rating);
    }

    // Empty state check
    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="no-results fade-in-view">
                <i data-lucide="search-x"></i>
                <h3>No products match your criteria</h3>
                <p>Try refining your search queries or category filters.</p>
            </div>
        `;
        loadMoreContainer.innerHTML = '';
        lucide.createIcons();
        return;
    }

    // Paginate grid
    const paginatedProducts = filtered.slice(0, state.visibleCount);
    
    grid.innerHTML = paginatedProducts.map(p => {
        const finalPrice = getFinalPrice(p).toFixed(2);
        const originalPrice = p.price.toFixed(2);
        const discountBadge = p.discountPercentage > 0 
            ? `<div class="discount-badge">-${p.discountPercentage.toFixed(0)}%</div>` 
            : '';

        return `
            <div class="product-card" onclick="navigateToProduct(${p.id})">
                ${discountBadge}
                <div class="rating-badge">
                    <i data-lucide="star"></i>
                    <span>${p.rating.toFixed(1)}</span>
                </div>
                <div class="card-img-wrapper">
                    <img src="${p.thumbnail}" alt="${p.title}" class="card-img" loading="lazy">
                </div>
                <div class="card-info">
                    <span class="product-brand">${p.brand || 'Nexus Brand'}</span>
                    <h3 class="product-title">${p.title}</h3>
                    <div class="card-footer">
                        <div class="price-box">
                            ${p.discountPercentage > 0 ? `<span class="original-price">$${originalPrice}</span>` : ''}
                            <span class="discounted-price">$${finalPrice}</span>
                        </div>
                        <button class="add-cart-btn-sm" onclick="event.stopPropagation(); handleAddToCartClick(${p.id})">
                            <i data-lucide="plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Load More controls
    if (filtered.length > state.visibleCount) {
        loadMoreContainer.innerHTML = `
            <button class="btn-primary" id="btn-load-more">
                Show More Products (${filtered.length - state.visibleCount} remaining)
            </button>
        `;
        document.getElementById('btn-load-more').addEventListener('click', () => {
            state.visibleCount += 24;
            updateProductGrid();
        });
    } else {
        loadMoreContainer.innerHTML = '';
    }

    // Render icons
    lucide.createIcons();
}

function navigateToProduct(id) {
    window.location.hash = `#/product/${id}`;
}

// Calculate discounted price
function getFinalPrice(product) {
    if (!product.discountPercentage) return product.price;
    return product.price * (1 - product.discountPercentage / 100);
}

// ==========================================
// 5. Product Detail Page (Task 2)
// ==========================================
async function renderDetailView(container, productId) {
    // 1. Loading skeletons while fetching details if not in memory
    container.innerHTML = `
        <div class="back-btn-container">
            <button class="btn-back" onclick="window.history.back()">
                <i data-lucide="arrow-left"></i> Back to Shop
            </button>
        </div>
        <div class="detail-grid fade-in-view">
            <div class="detail-gallery">
                <div class="main-image-box">
                    <div class="spinner"></div>
                </div>
            </div>
            <div class="detail-info">
                <div class="skeleton-text"></div>
                <div class="skeleton-text short"></div>
                <div class="skeleton-text"></div>
            </div>
        </div>
    `;
    lucide.createIcons();

    // 2. Locate product or fetch specifically from API 2
    let product = state.products.find(p => p.id === productId);
    if (!product) {
        try {
            const response = await fetch(`https://dummyjson.com/products/${productId}`);
            if (!response.ok) throw new Error('Product not found');
            product = await response.json();
        } catch (error) {
            console.error('Error fetching detail product:', error);
            container.innerHTML = `
                <div class="no-results fade-in-view">
                    <i data-lucide="alert-triangle" style="color: var(--accent-danger); width: 48px; height: 48px;"></i>
                    <h3>Error Loading Product Details</h3>
                    <p>Product ID ${productId} does not exist or network failed.</p>
                    <a href="#/" class="btn-primary">Back to Catalog</a>
                </div>
            `;
            lucide.createIcons();
            return;
        }
    }

    const finalPrice = getFinalPrice(product).toFixed(2);
    const originalPrice = product.price.toFixed(2);
    
    // Determine Stock Label
    let stockClass = 'status-in-stock';
    let stockLabel = 'In Stock';
    if (product.stock === 0) {
        stockClass = 'status-out-of-stock';
        stockLabel = 'Out of Stock';
    } else if (product.stock < 10) {
        stockClass = 'status-low-stock';
        stockLabel = `Low Stock (${product.stock} left)`;
    }

    // Set layout
    container.innerHTML = `
        <div class="back-btn-container">
            <button class="btn-back" onclick="window.location.hash = '#/'">
                <i data-lucide="arrow-left"></i> Back to Catalog
            </button>
        </div>
        <div class="detail-grid fade-in-view">
            <!-- Left: Gallery -->
            <div class="detail-gallery">
                <div class="main-image-box">
                    ${product.discountPercentage > 0 ? `<div class="discount-badge">-${product.discountPercentage.toFixed(0)}% OFF</div>` : ''}
                    <img src="${product.images && product.images.length > 0 ? product.images[0] : product.thumbnail}" alt="${product.title}" id="main-product-img">
                </div>
                <div class="thumbnail-row">
                    ${(product.images || [product.thumbnail]).map((imgUrl, idx) => `
                        <div class="thumb-box ${idx === 0 ? 'active' : ''}" data-img-idx="${idx}">
                            <img src="${imgUrl}" alt="${product.title} preview">
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Right: Info -->
            <div class="detail-info">
                <div class="detail-header-meta">
                    <span class="detail-tag">${product.category.replace('-', ' ')}</span>
                    <span class="stock-status ${stockClass}">
                        <span class="status-dot"></span> ${stockLabel}
                    </span>
                </div>
                <span class="detail-brand">${product.brand || 'Nexus Brand'}</span>
                <h1 class="detail-title">${product.title}</h1>
                
                <div class="detail-rating-row">
                    <div class="stars-container">
                        ${renderStars(product.rating)}
                    </div>
                    <span class="rating-text">
                        <strong>${product.rating.toFixed(1)}</strong> out of 5 (${product.reviews?.length || 0} reviews)
                    </span>
                </div>

                <!-- Price Detail -->
                <div class="detail-price-card">
                    <div class="detail-price-row">
                        <span class="detail-final-price">$${finalPrice}</span>
                        ${product.discountPercentage > 0 ? `
                            <span class="detail-original-price">$${originalPrice}</span>
                            <span class="detail-discount-badge">Save ${product.discountPercentage.toFixed(0)}%</span>
                        ` : ''}
                    </div>
                </div>

                <!-- Description -->
                <p class="detail-description">${product.description}</p>

                <!-- Technical Specs -->
                <div class="detail-specs">
                    <div class="spec-item">
                        <span>Sku:</span> <span>${product.sku || 'N/A'}</span>
                    </div>
                    <div class="spec-item">
                        <span>Weight:</span> <span>${product.weight ? product.weight + 'g' : 'N/A'}</span>
                    </div>
                    <div class="spec-item">
                        <span>Warranty:</span> <span>${product.warrantyInformation || 'N/A'}</span>
                    </div>
                    <div class="spec-item">
                        <span>Shipping:</span> <span>${product.shippingInformation || 'N/A'}</span>
                    </div>
                </div>

                <!-- Action Bar -->
                <div class="detail-actions-row">
                    <div class="qty-selector">
                        <button class="qty-btn" id="qty-minus">-</button>
                        <span class="qty-val" id="qty-value">1</span>
                        <button class="qty-btn" id="qty-plus">+</button>
                    </div>
                    <button class="btn-primary btn-add-cart-large" id="btn-add-cart-detail" ${product.stock === 0 ? 'disabled' : ''}>
                        <i data-lucide="shopping-cart"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>

        <!-- Reviews & Technical Details Tabs -->
        <div class="detail-tabs-section">
            <div class="tabs-header">
                <button class="tab-btn ${state.activeTab === 'reviews' ? 'active' : ''}" id="tab-reviews-btn">Customer Reviews (${product.reviews?.length || 0})</button>
                <button class="tab-btn ${state.activeTab === 'specs' ? 'active' : ''}" id="tab-specs-btn">Additional Specs</button>
            </div>
            <div class="tab-content" id="tab-content">
                <!-- Tab contents loaded here -->
            </div>
        </div>
    `;

    lucide.createIcons();

    // Thumbnail click logic
    const thumbBoxes = document.querySelectorAll('.thumb-box');
    const mainImg = document.getElementById('main-product-img');
    thumbBoxes.forEach(box => {
        box.addEventListener('click', () => {
            thumbBoxes.forEach(tb => tb.classList.remove('active'));
            box.classList.add('active');
            const imgUrl = box.querySelector('img').getAttribute('src');
            mainImg.setAttribute('src', imgUrl);
        });
    });

    // Quantity selectors
    const qtyMinus = document.getElementById('qty-minus');
    const qtyPlus = document.getElementById('qty-plus');
    const qtyVal = document.getElementById('qty-value');
    let currentQty = 1;

    qtyMinus.addEventListener('click', () => {
        if (currentQty > 1) {
            currentQty--;
            qtyVal.textContent = currentQty;
        }
    });

    qtyPlus.addEventListener('click', () => {
        if (currentQty < (product.stock || 99)) {
            currentQty++;
            qtyVal.textContent = currentQty;
        }
    });

    // Add to Cart
    document.getElementById('btn-add-cart-detail').addEventListener('click', () => {
        addToCart(product, currentQty);
    });

    // Tabs control
    const tabReviewsBtn = document.getElementById('tab-reviews-btn');
    const tabSpecsBtn = document.getElementById('tab-specs-btn');
    
    tabReviewsBtn.addEventListener('click', () => {
        state.activeTab = 'reviews';
        tabReviewsBtn.classList.add('active');
        tabSpecsBtn.classList.remove('active');
        loadTabContent(product);
    });

    tabSpecsBtn.addEventListener('click', () => {
        state.activeTab = 'specs';
        tabSpecsBtn.classList.add('active');
        tabReviewsBtn.classList.remove('active');
        loadTabContent(product);
    });

    loadTabContent(product);
}

function loadTabContent(product) {
    const tabContent = document.getElementById('tab-content');
    if (!tabContent) return;

    if (state.activeTab === 'reviews') {
        if (!product.reviews || product.reviews.length === 0) {
            tabContent.innerHTML = `<p style="color: var(--text-muted)">No reviews listed yet for this product.</p>`;
            return;
        }

        tabContent.innerHTML = `
            <div class="reviews-list">
                ${product.reviews.map(r => `
                    <div class="review-item">
                        <div class="review-header">
                            <span class="reviewer-name">${r.reviewerName}</span>
                            <span class="review-date">${new Date(r.date).toLocaleDateString()}</span>
                        </div>
                        <div class="review-rating">
                            ${Array(5).fill().map((_, idx) => `
                                <i data-lucide="star" style="width: 14px; height: 14px; color: var(--accent-warning); fill: ${idx < r.rating ? 'var(--accent-warning)' : 'transparent'}"></i>
                            `).join('')}
                        </div>
                        <p class="review-comment">"${r.comment}"</p>
                    </div>
                `).join('')}
            </div>
        `;
    } else {
        tabContent.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem;">
                <div class="spec-item"><span>Brand:</span> <span>${product.brand || 'N/A'}</span></div>
                <div class="spec-item"><span>Category:</span> <span>${product.category || 'N/A'}</span></div>
                <div class="spec-item"><span>Stock Quantity:</span> <span>${product.stock || 'N/A'} items</span></div>
                <div class="spec-item"><span>Availability:</span> <span>${product.availabilityStatus || 'N/A'}</span></div>
                <div class="spec-item"><span>Dimensions:</span> <span>
                    ${product.dimensions ? `${product.dimensions.width}W x ${product.dimensions.height}H x ${product.dimensions.depth}D cm` : 'N/A'}
                </span></div>
                <div class="spec-item"><span>Return Policy:</span> <span>${product.returnPolicy || 'N/A'}</span></div>
                <div class="spec-item"><span>Minimum Order:</span> <span>${product.minimumOrderQuantity || 'N/A'} units</span></div>
            </div>
        `;
    }
    lucide.createIcons();
}

function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.4 && rating % 1 <= 0.8;
    const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);
    
    let starsHtml = '';
    
    for (let i = 0; i < fullStars; i++) {
        starsHtml += `<i data-lucide="star" class="filled"></i>`;
    }
    if (hasHalf) {
        starsHtml += `<i data-lucide="star" class="half-filled" style="fill: url(#half-grad);"></i>`;
    }
    for (let i = 0; i < emptyStars; i++) {
        starsHtml += `<i data-lucide="star"></i>`;
    }
    
    // Gradient definitions for half stars (appended safely)
    return `
        <svg style="width:0; height:0; position:absolute;" aria-hidden="true" focusable="false">
            <linearGradient id="half-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="50%" stop-color="var(--accent-warning)" />
                <stop offset="50%" stop-color="transparent" />
            </linearGradient>
        </svg>
        ${starsHtml}
    `;
}

// ==========================================
// 6. Shopping Cart Page & Summary (Task 3)
// ==========================================
function renderCartView(container) {
    if (state.cart.length === 0) {
        container.innerHTML = `
            <div class="fade-in-view">
                <h1 class="cart-title">Your Cart</h1>
                <div class="empty-cart-view">
                    <i data-lucide="shopping-cart"></i>
                    <h2>Your Shopping Cart is Empty</h2>
                    <p>Before you checkout, you must add some premium items to your cart. Explore our store for exclusive deals!</p>
                    <a href="#/" class="btn-primary">
                        <i data-lucide="arrow-left"></i> Go Shopping
                    </a>
                </div>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    // Bill summary metrics
    const bill = calculateBillSummary();

    container.innerHTML = `
        <div class="fade-in-view">
            <h1 class="cart-title">Your Cart</h1>
            <div class="cart-layout">
                <!-- Left: Item List -->
                <div class="cart-items-panel">
                    ${state.cart.map(item => {
                        const finalPrice = getFinalPrice(item).toFixed(2);
                        const originalPrice = item.price.toFixed(2);
                        return `
                            <div class="cart-item">
                                <div class="cart-item-img-box">
                                    <img src="${item.thumbnail}" alt="${item.title}">
                                </div>
                                <div class="cart-item-details">
                                    <span class="cart-item-brand">${item.brand || 'Nexus Brand'}</span>
                                    <h3 class="cart-item-title">${item.title}</h3>
                                    <div class="cart-item-pricing">
                                        <span class="cart-item-price">$${finalPrice}</span>
                                        ${item.discountPercentage > 0 ? `<span class="cart-item-original-price">$${originalPrice}</span>` : ''}
                                    </div>
                                </div>
                                <div class="cart-item-actions">
                                    <div class="qty-selector">
                                        <button class="qty-btn" onclick="adjustItemQty(${item.id}, -1)">-</button>
                                        <span class="qty-val">${item.quantity}</span>
                                        <button class="qty-btn" onclick="adjustItemQty(${item.id}, 1)">+</button>
                                    </div>
                                    <button class="btn-remove-item" onclick="handleRemoveItem(${item.id})" aria-label="Remove Item">
                                        <i data-lucide="trash-2"></i>
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- Right: Summary Card -->
                <div class="bill-summary-panel">
                    <h2 class="summary-title">Order Summary</h2>
                    <div class="summary-rows">
                        <div class="summary-row">
                            <span>Subtotal (${bill.totalQty} items)</span>
                            <span>$${bill.subtotal.toFixed(2)}</span>
                        </div>
                        <div class="summary-row discount">
                            <span>Estimated Discount</span>
                            <span>-$${bill.discountTotal.toFixed(2)}</span>
                        </div>
                        <div class="summary-row">
                            <span>Estimated Tax (8%)</span>
                            <span>$${bill.tax.toFixed(2)}</span>
                        </div>
                        <div class="summary-row">
                            <span>Shipping Costs</span>
                            <span>${bill.shipping === 0 ? 'FREE' : `$${bill.shipping.toFixed(2)}`}</span>
                        </div>
                        <div class="summary-row total">
                            <span>Order Total</span>
                            <span>$${bill.total.toFixed(2)}</span>
                        </div>
                    </div>

                    <button class="btn-primary btn-checkout" id="btn-checkout">
                        Proceed to Checkout <i data-lucide="credit-card"></i>
                    </button>

                    <!-- Promo Code -->
                    <div class="promo-code-box">
                        <label class="promo-label" for="promo-input">HAVE A PROMO CODE?</label>
                        <div class="promo-input-row">
                            <input type="text" id="promo-input" class="promo-input" placeholder="Enter code (e.g. SUMMERSALE)">
                            <button class="btn-promo-apply" onclick="applyPromo()">Apply</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    lucide.createIcons();

    // Checkout event
    document.getElementById('btn-checkout').addEventListener('click', () => {
        showNotification('Thank you for shopping! Simulated Checkout Complete.', 'success');
        state.cart = [];
        saveCartToStorage();
        updateCartBadge();
        renderCartView(container);
    });
}

// ==========================================
// 7. Cart State Action Methods
// ==========================================
function loadCartFromStorage() {
    try {
        const stored = localStorage.getItem('nexus_cart');
        state.cart = stored ? JSON.parse(stored) : [];
    } catch (e) {
        state.cart = [];
    }
}

function saveCartToStorage() {
    localStorage.setItem('nexus_cart', JSON.stringify(state.cart));
}

function updateCartBadge() {
    const badge = document.getElementById('global-cart-badge');
    if (!badge) return;
    const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalQty;
    badge.style.transform = 'scale(1.3)';
    setTimeout(() => {
        badge.style.transform = 'scale(1)';
    }, 150);
}

function handleAddToCartClick(productId) {
    const product = state.products.find(p => p.id === productId);
    if (product) {
        addToCart(product, 1);
    }
}

function addToCart(product, quantity) {
    const existing = state.cart.find(item => item.id === product.id);
    
    if (existing) {
        existing.quantity += quantity;
    } else {
        state.cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            discountPercentage: product.discountPercentage || 0,
            thumbnail: product.thumbnail,
            brand: product.brand,
            category: product.category,
            stock: product.stock,
            quantity: quantity
        });
    }

    saveCartToStorage();
    updateCartBadge();
    showNotification(`Added ${quantity} x ${product.title} to cart.`, 'success');
}

function adjustItemQty(productId, delta) {
    const item = state.cart.find(item => item.id === productId);
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty <= 0) {
        handleRemoveItem(productId);
        return;
    }

    if (newQty > (item.stock || 99)) {
        showNotification('Reached maximum available stock.', 'info');
        return;
    }

    item.quantity = newQty;
    saveCartToStorage();
    updateCartBadge();
    
    // Re-render Cart page immediately
    const appView = document.getElementById('app-view');
    renderCartView(appView);
}

function handleRemoveItem(productId) {
    const item = state.cart.find(i => i.id === productId);
    state.cart = state.cart.filter(item => item.id !== productId);
    
    saveCartToStorage();
    updateCartBadge();
    
    if (item) {
        showNotification(`Removed ${item.title} from cart.`, 'info');
    }

    // Re-render
    const appView = document.getElementById('app-view');
    renderCartView(appView);
}

function calculateBillSummary() {
    let subtotal = 0; // sum of original prices
    let discountTotal = 0; // sum of discount dollars
    let totalQty = 0;

    state.cart.forEach(item => {
        const itemOriginalTotal = item.price * item.quantity;
        const itemFinalTotal = getFinalPrice(item) * item.quantity;
        
        subtotal += itemOriginalTotal;
        discountTotal += (itemOriginalTotal - itemFinalTotal);
        totalQty += item.quantity;
    });

    const netAmount = subtotal - discountTotal;
    const tax = netAmount * 0.08; // 8% tax
    const shipping = netAmount > 100 ? 0 : 9.99; // Free shipping over $100
    const total = netAmount + tax + shipping;

    return {
        subtotal,
        discountTotal,
        tax,
        shipping,
        total,
        totalQty
    };
}

function applyPromo() {
    const input = document.getElementById('promo-input');
    if (!input) return;
    
    const val = input.value.trim().toUpperCase();
    if (val === 'SUMMERSALE') {
        showNotification('Promo SUMMERSALE applied: Extra 10% off simulated!', 'success');
        // We could implement active promo discounts here if needed
    } else {
        showNotification('Invalid Promo Code.', 'info');
    }
}

// ==========================================
// 8. Custom Toast Alerts
// ==========================================
function showNotification(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 'info';
    
    toast.innerHTML = `
        <div class="toast-icon">
            <i data-lucide="${icon}"></i>
        </div>
        <span class="toast-msg">${message}</span>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    // Auto-remove toast
    setTimeout(() => {
        toast.style.animation = 'toastShow 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) reverse forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
}
