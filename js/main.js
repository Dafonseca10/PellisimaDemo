// ============================================
// PELLISIMA - E-COMMERCE DEMO
// ============================================

// ============ CONFIGURACIÓN ============
const WHATSAPP_NUMBER = ''; // Aquí irá el número real
const CART_KEY = 'pellisima_cart';

// ============ GENERADOR DE PRODUCTOS DEMO ============
function generateProducts() {
  const products = [];
  const categories = ['mujeres', 'hombres', 'ninos'];
  const types = ['deportivo', 'casual', 'formal'];
  const icons = ['👟', '👞', '👠', '🥾', '👢'];
  
  for (let i = 1; i <= 210; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const icon = icons[Math.floor(Math.random() * icons.length)];
    
    products.push({
      id: i,
      name: `Modelo ${i}`,
      category: category.charAt(0).toUpperCase() + category.slice(1),
      type: type.charAt(0).toUpperCase() + type.slice(1),
      price: Math.floor(Math.random() * 80) + 30,
      icon: icon,
      images: [icon, icon, icon, icon],
      sizes: ['35', '36', '37', '38', '39', '40', '41', '42', '43'],
      colors: [
        { name: 'Negro', hex: '#000000' },
        { name: 'Blanco', hex: '#FFFFFF' },
        { name: 'Rojo', hex: '#DC2626' },
        { name: 'Azul', hex: '#2563EB' }
      ]
    });
  }
  
  return products;
}

// ============ ESTADO GLOBAL ============
let products = generateProducts();
let cart = [];
let currentFilters = { category: 'all', type: 'all' };
let selectedProduct = null;
let selectedSize = null;
let selectedColor = null;

// ============ CARGAR CARRITO DEL LOCALSTORAGE ============
function loadCart() {
  try {
    const saved = localStorage.getItem(CART_KEY);
    if (saved) {
      cart = JSON.parse(saved);
      updateCartUI();
    }
  } catch (e) {
    console.error('Error cargando carrito:', e);
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartUI();
  } catch (e) {
    console.error('Error guardando carrito:', e);
  }
}

// ============ RENDERIZAR PRODUCTOS ============
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const emptyState = document.getElementById('emptyState');
  
  const filtered = products.filter(p => {
    const catMatch = currentFilters.category === 'all' || 
                     p.category.toLowerCase() === currentFilters.category;
    const typeMatch = currentFilters.type === 'all' || 
                      p.type.toLowerCase() === currentFilters.type;
    return catMatch && typeMatch;
  });

  if (filtered.length === 0) {
    grid.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  grid.style.display = 'grid';
  emptyState.style.display = 'none';

  grid.innerHTML = filtered.map(p => `
    <div class="product-card" onclick="openProductModal(${p.id})">
      <div class="product-image">
        <span class="product-badge">${p.type}</span>
        ${p.icon}
      </div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-category">${p.category} · ${p.type}</div>
        <div class="product-price">$${p.price}</div>
        <div class="product-actions">
          <button class="btn btn-primary" onclick="event.stopPropagation(); openProductModal(${p.id})">
            Ver Detalles
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// ============ MODAL DE PRODUCTO ============
function openProductModal(id) {
  selectedProduct = products.find(p => p.id === id);
  if (!selectedProduct) return;
  
  selectedSize = null;
  selectedColor = null;
  
  const modal = document.getElementById('productModal');
  const details = document.getElementById('productDetails');
  const sliderMain = document.getElementById('sliderMain');
  const sliderThumbs = document.getElementById('sliderThumbs');

  sliderMain.textContent = selectedProduct.icon;
  
  sliderThumbs.innerHTML = selectedProduct.images.map((img, i) => `
    <div class="thumb ${i === 0 ? 'active' : ''}" onclick="changeSlide(${i})">
      ${img}
    </div>
  `).join('');

  details.innerHTML = `
    <h2>${selectedProduct.name}</h2>
    <div class="category">${selectedProduct.category} · ${selectedProduct.type}</div>
    <div class="price">$${selectedProduct.price}</div>
    
    <div class="option-group">
      <label>Talla</label>
      <div class="size-grid">
        ${selectedProduct.sizes.map(s => `
          <button class="size-btn" onclick="selectSize('${s}')">${s}</button>
        `).join('')}
      </div>
    </div>

    <div class="option-group">
      <label>Color</label>
      <div class="color-grid">
        ${selectedProduct.colors.map((c, i) => `
          <button 
            class="color-btn" 
            style="background: ${c.hex}; ${c.hex === '#FFFFFF' ? 'border: 2px solid #ddd;' : ''}"
            onclick="selectColor(${i})"
            title="${c.name}">
          </button>
        `).join('')}
      </div>
    </div>

    <button class="btn btn-primary" style="width: 100%; padding: 16px; font-size: 16px;" onclick="addToCart()">
      Agregar al Carrito
    </button>
  `;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modal = document.getElementById('productModal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
  selectedProduct = null;
  selectedSize = null;
  selectedColor = null;
}

function changeSlide(index) {
  if (!selectedProduct) return;
  
  const sliderMain = document.getElementById('sliderMain');
  sliderMain.textContent = selectedProduct.images[index];
  
  document.querySelectorAll('.thumb').forEach((t, i) => {
    t.classList.toggle('active', i === index);
  });
}

function selectSize(size) {
  selectedSize = size;
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === size);
  });
}

function selectColor(index) {
  if (!selectedProduct) return;
  selectedColor = selectedProduct.colors[index];
  document.querySelectorAll('.color-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === index);
  });
}

// ============ CARRITO ============
function addToCart() {
  if (!selectedProduct) return;
  
  if (!selectedSize) {
    alert('Por favor selecciona una talla');
    return;
  }
  if (!selectedColor) {
    alert('Por favor selecciona un color');
    return;
  }

  cart.push({
    ...selectedProduct,
    selectedSize,
    selectedColor: selectedColor.name,
    selectedColorHex: selectedColor.hex
  });

  saveCart();
  closeModal();
  alert('✓ Producto agregado al carrito');
}

function quickAddToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  cart.push({
    ...product,
    selectedSize: product.sizes[2],
    selectedColor: product.colors[0].name,
    selectedColorHex: product.colors[0].hex
  });
  
  saveCart();
  alert('✓ Producto agregado al carrito');
}

function updateCartUI() {
  const count = cart.length;
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartItemsText').textContent = 
    `${count} producto${count !== 1 ? 's' : ''}`;
  
  const cartBar = document.getElementById('cartBar');
  if (count > 0) {
    cartBar.classList.add('active');
  } else {
    cartBar.classList.remove('active');
  }
}

function checkout() {
  openCartModal();
}

function openCartModal() {
  const modal = document.getElementById('cartModal');
  const cartItemsContainer = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <p>Tu carrito está vacío</p>
      </div>
    `;
    cartTotal.textContent = '$0';
  } else {
    cartItemsContainer.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <div class="cart-item-icon">${item.icon}</div>
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-meta">
            ${item.category} · Talla: ${item.selectedSize} · Color: ${item.selectedColor}
          </div>
        </div>
        <div class="cart-item-price">$${item.price}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${index})">✕ Quitar</button>
      </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    cartTotal.textContent = `$${total}`;
  }
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCartModal() {
  const modal = document.getElementById('cartModal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  openCartModal(); // Refrescar el modal
}

function sendToWhatsApp() {
  if (cart.length === 0) {
    alert('El carrito está vacío');
    return;
  }

  const items = cart.map((p, i) => 
    `${i + 1}. ${p.name} - ${p.category}\n` +
    `   Talla: ${p.selectedSize} | Color: ${p.selectedColor}\n` +
    `   Precio: $${p.price}`
  ).join('\n\n');

  const total = cart.reduce((sum, p) => sum + p.price, 0);
  
  const message = 
    `¡Hola Pellisima! 👋\n\n` +
    `Quiero hacer un pedido:\n\n` +
    `${items}\n\n` +
    `━━━━━━━━━━━━━━━\n` +
    `💰 Total: $${total}\n\n` +
    `Gracias!`;

  const whatsappUrl = WHATSAPP_NUMBER 
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  window.open(whatsappUrl, '_blank');
  closeCartModal();
}

// ============ FILTROS ============
function setupFilters() {
  document.querySelectorAll('[data-category]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-category]').forEach(b => 
        b.classList.remove('active')
      );
      btn.classList.add('active');
      currentFilters.category = btn.dataset.category;
      renderProducts();
    });
  });

  document.querySelectorAll('[data-type]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-type]').forEach(b => 
        b.classList.remove('active')
      );
      btn.classList.add('active');
      currentFilters.type = btn.dataset.type;
      renderProducts();
    });
  });
}

// ============ EVENT LISTENERS ============
function setupEventListeners() {
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('productModal').addEventListener('click', (e) => {
    if (e.target.id === 'productModal') closeModal();
  });
  
  // Carrito
  document.getElementById('checkoutBtn').addEventListener('click', openCartModal);
  document.getElementById('cartBtn').addEventListener('click', openCartModal);
  document.getElementById('viewCartBtn').addEventListener('click', openCartModal);
  
  // Modal del carrito
  document.getElementById('cartModalClose').addEventListener('click', closeCartModal);
  document.getElementById('cartModal').addEventListener('click', (e) => {
    if (e.target.id === 'cartModal') closeCartModal();
  });
  document.getElementById('sendWhatsApp').addEventListener('click', sendToWhatsApp);
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeCartModal();
    }
  });
}

// ============ INICIALIZACIÓN ============
document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  setupFilters();
  setupEventListeners();
  renderProducts();
  console.log('✓ Pellisima cargado correctamente');
  console.log(`📦 ${products.length} productos en catálogo`);
});
