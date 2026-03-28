// --- PRODUCT & CART LOGIC ---

// Product Data with Images (Using placeholder images)
const products = [
    { 
        id: 1, 
        name: "Laptop Pro", 
        category: "electronics", 
        price: 999, 
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop"
    },
    { 
        id: 2, 
        name: "Wireless Headphones", 
        category: "electronics", 
        price: 150, 
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop"
    },
    { 
        id: 3, 
        name: "Cotton T-Shirt", 
        category: "clothing", 
        price: 25, 
        rating: 4.2,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=300&fit=crop"
    },
    { 
        id: 4, 
        name: "Denim Jeans", 
        category: "clothing", 
        price: 45, 
        rating: 4.0,
        image: "https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=400&h=300&fit=crop"
    },
    { 
        id: 5, 
        name: "JavaScript Guide", 
        category: "books", 
        price: 30, 
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=300&fit=crop"
    },
    { 
        id: 6, 
        name: "Smart Watch", 
        category: "electronics", 
        price: 200, 
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop"
    },
];

// Cart State
let cart = [];

// Initialize
const productGrid = document.getElementById('productGrid');
const cartSidebar = document.getElementById('cartSidebar');
const cartItemsContainer = document.getElementById('cartItems');
const cartCountSpan = document.getElementById('cartCount');
const cartTotalSpan = document.getElementById('cartTotal');

if (productGrid) {
    renderProducts();
}

// --- Product Functions ---

function renderProducts() {
    const categoryFilter = document.getElementById('categoryFilter').value;
    const sortOption = document.getElementById('sortOption').value;

    let filtered = products.filter(product => {
        return categoryFilter === 'all' || product.category === categoryFilter;
    });

    if (sortOption === 'priceLow') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortOption === 'priceHigh') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortOption === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
    }

    productGrid.innerHTML = '';
    
    if(filtered.length === 0) {
        productGrid.innerHTML = '<p>No products found.</p>';
        return;
    }

    filtered.forEach(product => {
        const card = document.createElement('div');
        card.classList.add('product-card');
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-img">
            <h3>${product.name}</h3>
            <p class="rating">★ ${product.rating}</p>
            <p class="product-price">$${product.price}</p>
            <p style="color:#777; font-size:0.9rem; text-transform:capitalize">${product.category}</p>
            <button class="btn add-to-cart-btn" onclick="addToCart(${product.id})">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        `;
        productGrid.appendChild(card);
    });
}

// --- Cart Functions ---

function toggleCart() {
    if (cartSidebar.style.right === '0px') {
        cartSidebar.style.right = '-350px';
    } else {
        cartSidebar.style.right = '0px';
    }
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    
    // Open cart automatically to show user
    cartSidebar.style.right = '0px';
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function changeQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartUI();
        }
    }
}

function updateCartUI() {
    // Update Count
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountSpan.textContent = totalCount;

    // Update Total Price
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalSpan.textContent = '$' + totalPrice.toFixed(2);

    // Render Items
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align:center; margin-top:20px; color:#777;">Your cart is empty.</p>';
        return;
    }

    cart.forEach(item => {
        const div = document.createElement('div');
        div.classList.add('cart-item');
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>$${item.price} x ${item.quantity}</p>
            </div>
            <div class="cart-item-actions">
                <button onclick="changeQuantity(${item.id}, -1)">-</button>
                <button onclick="changeQuantity(${item.id}, 1)">+</button>
                <button class="remove-btn" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        cartItemsContainer.appendChild(div);
    });
}

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const orderId = '#' + Math.floor(Math.random() * 100000);
    document.getElementById('orderId').textContent = orderId;
    
    // Show Modal
    document.getElementById('orderModal').style.display = 'block';
    
    // Clear Cart
    cart = [];
    updateCartUI();
    toggleCart(); // Close sidebar
}

function closeModal() {
    document.getElementById('orderModal').style.display = 'none';
}

// Close modal if clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('orderModal');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}