// ============================================
// PELLISIMA - E-COMMERCE (v3 con subcategorias)
// ============================================

// ============ CONFIGURACIÓN ============
const WHATSAPP_NUMBER = '584246198481';
const CART_KEY = 'pellisima_cart';
const PRODUCTS_URL = 'productos.json';

// Mapeo de categorías del JSON al nombre legible
const CATEGORIA_LABEL = {
  'DAMA': 'Mujeres',
  'CABA': 'Hombres',
  'NINO': 'Niños'
};

// Mapeo inverso: filtros (mujeres/hombres/ninos) → código del JSON
const CATEGORIA_FILTRO = {
  'mujeres': 'DAMA',
  'hombres': 'CABA',
  'ninos': 'NINO'
};

// Mapeo de subcategoría del JSON al nombre legible que se muestra
const SUBCATEGORIA_LABEL = {
  'FORMAL': 'Formal',
  'CASUAL': 'Casual',
  'DEPORTIVO': 'Deportivo',
  'BOTAS-DE-SEGURIDAD': 'Seguridad',
  'GOMAS-RS21': 'Deportivo',
  'TACOS': 'Tacos',
  'ESCOLAR': 'Escolar'
};

// Mapeo de filtros: cada filtro incluye una o varias subcategorías del JSON
const FILTRO_TIPO = {
  'deportivo': ['DEPORTIVO', 'GOMAS-RS21'],
  'casual': ['CASUAL'],
  'formal': ['FORMAL'],
  'seguridad': ['BOTAS-DE-SEGURIDAD'],
  'tacos': ['TACOS'],
  'escolar': ['ESCOLAR']
};

// ============ ESTADO GLOBAL ============
let products = [];
let cart = [];
let currentFilters = { category: 'all', type: 'all' };
let selectedProduct = null;
let selectedColorIndex = 0;
let selectedSize = null;
let selectedImageIndex = 0;

// ============ CARGAR PRODUCTOS DESDE JSON ============
async function loadProducts() {
  try {
    const response = await fetch(PRODUCTS_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    products = await response.json();
    console.log(`✓ ${products.length} productos cargados desde ${PRODUCTS_URL}`);
    renderProducts();
  } catch (err) {
    console.error('Error cargando productos:', err);
    document.getElementById('productsGrid').innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3>Error al cargar el catálogo</h3>
        <p>Por favor recarga la página o contáctanos por WhatsApp.</p>
      </div>
    `;
  }
}

// ============ CARRITO EN LOCALSTORAGE ============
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

// ============ HELPERS ============
function formatPrecio(precio) {
  if (!precio || precio === 0) return 'Precio a consultar';
  return `$${precio}`;
}

function getImagenPrincipal(producto) {
  if (!producto.colores || producto.colores.length === 0) return null;
  if (!producto.colores[0].imagenes || producto.colores[0].imagenes.length === 0) return null;
  return producto.colores[0].imagenes[0];
}

function getSubcategoriaLabel(subcategoria) {
  return SUBCATEGORIA_LABEL[subcategoria] || subcategoria;
}

// ============ RENDERIZAR PRODUCTOS ============
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const emptyState = document.getElementById('emptyState');

  const filtered = products.filter(p => {
    // Filtro categoria
    let catMatch = true;
    if (currentFilters.category !== 'all') {
      const catEsperada = CATEGORIA_FILTRO[currentFilters.category];
      catMatch = p.categoria === catEsperada;
    }
    // Filtro tipo (subcategoria)
    let typeMatch = true;
    if (currentFilters.type !== 'all') {
      const subcatsPermitidas = FILTRO_TIPO[currentFilters.type] || [];
      typeMatch = subcatsPermitidas.includes(p.subcategoria);
    }
    return catMatch && typeMatch;
  });

  if (filtered.length === 0) {
    grid.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  grid.style.display = 'grid';
  emptyState.style.display = 'none';

  grid.innerHTML = filtered.map(p => {
    const imgPrincipal = getImagenPrincipal(p);
    const categoria = CATEGORIA_LABEL[p.categoria] || p.categoria;
    const subcatLabel = getSubcategoriaLabel(p.subcategoria);

    return `
      <div class="product-card" onclick="openProductModal('${p.id}')">
        <div class="product-image">
          <span class="product-badge">${subcatLabel}</span>
          ${imgPrincipal
            ? `<img src="${imgPrincipal.medium}"
                   srcset="${imgPrincipal.thumb} 400w, ${imgPrincipal.medium} 800w"
                   sizes="(max-width: 600px) 400px, 600px"
                   alt="${p.nombre} - ${categoria}"
                   loading="lazy"
                   class="product-img">`
            : `<span style="font-size: 80px;">👟</span>`
          }
        </div>
        <div class="product-info">
          <div class="product-name">${p.nombre}</div>
          <div class="product-category">${categoria} · ${subcatLabel}</div>
          <div class="product-price">${formatPrecio(p.precio)}</div>
          <div class="product-actions">
            <button class="btn btn-primary" onclick="event.stopPropagation(); openProductModal('${p.id}')">
              Ver Detalles
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ============ MODAL DE PRODUCTO ============
function openProductModal(productId) {
  selectedProduct = products.find(p => p.id === productId);
  if (!selectedProduct) return;

  selectedColorIndex = 0;
  selectedSize = null;
  selectedImageIndex = 0;

  const modal = document.getElementById('productModal');
  renderModalContent();

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function renderModalContent() {
  if (!selectedProduct) return;

  const colorActual = selectedProduct.colores[selectedColorIndex];
  const imagenes = colorActual.imagenes;
  const imagenActual = imagenes[selectedImageIndex];
  const categoria = CATEGORIA_LABEL[selectedProduct.categoria] || selectedProduct.categoria;
  const subcatLabel = getSubcategoriaLabel(selectedProduct.subcategoria);

  // Slider principal
  const sliderMain = document.getElementById('sliderMain');
  sliderMain.innerHTML = `<img src="${imagenActual.large}"
                              alt="${selectedProduct.nombre} - ${colorActual.nombre}"
                              class="slider-main-img">`;

  // Thumbnails
  const sliderThumbs = document.getElementById('sliderThumbs');
  sliderThumbs.innerHTML = imagenes.map((img, i) => `
    <div class="thumb ${i === selectedImageIndex ? 'active' : ''}" onclick="changeSlide(${i})">
      <img src="${img.thumb}" alt="Vista ${img.vista}" class="thumb-img">
    </div>
  `).join('');

  // Detalles
  // Si solo hay 1 color y es "UNICO", ocultamos el selector de color
  const hayVariosColores = selectedProduct.colores.length > 1 || colorActual.slug !== 'UNICO';

  const details = document.getElementById('productDetails');
  details.innerHTML = `
    <h2>${selectedProduct.nombre}</h2>
    <div class="category">${categoria} · ${subcatLabel}</div>
    <div class="price">${formatPrecio(selectedProduct.precio)}</div>

    <div class="option-group">
      <label>Talla</label>
      <div class="size-grid">
        ${selectedProduct.tallas.map(s => `
          <button class="size-btn ${selectedSize === s ? 'active' : ''}" onclick="selectSize('${s}')">${s}</button>
        `).join('')}
      </div>
    </div>

    ${hayVariosColores ? `
      <div class="option-group">
        <label>Color: <span class="color-actual-nombre">${colorActual.nombre}</span></label>
        <div class="color-grid">
          ${selectedProduct.colores.map((c, i) => `
            <button
              class="color-btn ${i === selectedColorIndex ? 'active' : ''}"
              style="background: ${c.hex}; ${c.hex === '#FFFFFF' ? 'border-color: #ddd;' : ''}"
              onclick="selectColor(${i})"
              title="${c.nombre}">
            </button>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <button class="btn btn-primary" style="width: 100%; padding: 16px; font-size: 16px;" onclick="addToCart()">
      Agregar al Carrito
    </button>
  `;
}

function closeModal() {
  const modal = document.getElementById('productModal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
  selectedProduct = null;
  selectedSize = null;
  selectedColorIndex = 0;
  selectedImageIndex = 0;
}

function changeSlide(index) {
  if (!selectedProduct) return;
  selectedImageIndex = index;
  renderModalContent();
}

function selectSize(size) {
  selectedSize = size;
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === size);
  });
}

function selectColor(index) {
  if (!selectedProduct) return;
  selectedColorIndex = index;
  selectedImageIndex = 0;
  renderModalContent();
}

// ============ CARRITO ============
function addToCart() {
  if (!selectedProduct) return;

  if (!selectedSize) {
    alert('Por favor selecciona una talla');
    return;
  }

  const colorActual = selectedProduct.colores[selectedColorIndex];
  const imgPrincipal = colorActual.imagenes[0];

  cart.push({
    id: selectedProduct.id,
    sku: colorActual.sku,
    nombre: selectedProduct.nombre,
    categoria: CATEGORIA_LABEL[selectedProduct.categoria] || selectedProduct.categoria,
    subcategoria: getSubcategoriaLabel(selectedProduct.subcategoria),
    precio: selectedProduct.precio,
    talla: selectedSize,
    color: colorActual.nombre,
    colorHex: colorActual.hex,
    thumb: imgPrincipal ? imgPrincipal.thumb : null
  });

  saveCart();
  closeModal();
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
    cartTotal.textContent = 'Por consultar';
  } else {
    cartItemsContainer.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <div class="cart-item-icon">
          ${item.thumb
            ? `<img src="${item.thumb}" alt="${item.nombre}" class="cart-item-img">`
            : '👟'
          }
        </div>
        <div class="cart-item-details">
          <div class="cart-item-name">${item.nombre}</div>
          <div class="cart-item-meta">
            ${item.categoria} · Talla: ${item.talla} · Color: ${item.color}
          </div>
        </div>
        <div class="cart-item-price">${formatPrecio(item.precio)}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${index})">✕</button>
      </div>
    `).join('');

    const allHavePrice = cart.every(item => item.precio > 0);
    if (allHavePrice) {
      const total = cart.reduce((sum, item) => sum + item.precio, 0);
      cartTotal.textContent = `$${total}`;
    } else {
      cartTotal.textContent = 'Por consultar';
    }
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
  openCartModal();
}

function sendToWhatsApp() {
  if (cart.length === 0) {
    alert('El carrito está vacío');
    return;
  }

  const items = cart.map((p, i) =>
    `${i + 1}. ${p.nombre} (${p.sku})\n` +
    `   ${p.categoria} · Talla: ${p.talla} · Color: ${p.color}\n` +
    `   ${formatPrecio(p.precio)}`
  ).join('\n\n');

  const allHavePrice = cart.every(item => item.precio > 0);
  const totalLine = allHavePrice
    ? `💰 Total: $${cart.reduce((sum, p) => sum + p.precio, 0)}`
    : `💰 Total: Por consultar`;

  const message =
    `¡Hola Pellisima! 👋\n\n` +
    `Quiero hacer un pedido:\n\n` +
    `${items}\n\n` +
    `━━━━━━━━━━━━━━━\n` +
    `${totalLine}\n\n` +
    `¡Gracias!`;

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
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

  document.getElementById('checkoutBtn').addEventListener('click', openCartModal);
  document.getElementById('cartBtn').addEventListener('click', openCartModal);
  document.getElementById('viewCartBtn').addEventListener('click', openCartModal);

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
document.addEventListener('DOMContentLoaded', async () => {
  loadCart();
  setupFilters();
  setupEventListeners();
  await loadProducts();
});
