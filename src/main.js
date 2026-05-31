// Initial standard products list mapping images img/1.jpeg to img/12.jpeg
const initialProducts = [
  { id: 1, name: "Anillo Lágrimas de Plata", description: "Espectacular pieza con corte lágrima .", price: 4500, category: "Anillos", discount: 15, image: "img/1.jpeg" },
  { id: 2, name: "Collar Cascada de Plata", description: "Cadena fina y elegante con eslabones.", price: 6900, category: "Collares", discount: 0, image: "img/2.jpeg" },
  { id: 3, name: "Pulsera de Plata Rígida", description: "Brazalete rígido de diseño minimalista.", price: 5500, category: "Pulseras", discount: 10, image: "img/3.jpeg" },
  { id: 4, name: "Aretes Filigrana de Plata", description: "Aretes finos.", price: 3200, category: "Aretes", discount: 0, image: "img/4.jpeg" },
  { id: 5, name: "Anillo Luna de Plata", description: "Inspirado en la silueta de la luna menguante.", price: 3800, category: "Anillos", discount: 20, image: "img/5.jpeg" },
  { id: 6, name: "Collar Solitario de Plata", description: "Un destello  .", price: 4800, category: "Collares", discount: 0, image: "img/6.jpeg" },
  { id: 7, name: "Pulsera Bohemia Multicapa", description: "Pulsera de eslabones encadenados e hilos entrelazados.", price: 4200, category: "Pulseras", discount: 5, image: "img/7.jpeg" },
  { id: 8, name: "Aretes de Plata Aro Clásico", description: "Aros medianos de plata maciza.", price: 2500, category: "Aretes", discount: 0, image: "img/8.jpeg" },
  { id: 9, name: "Anillo Sello Geométrico", description: "Anillo con superficie hexagonal pulida.", price: 5900, category: "Anillos", discount: 10, image: "img/9.jpeg" },
  { id: 10, name: "Collar Medallón de Plata", description: "Colgante cargado de historia.", price: 7900, category: "Collares", discount: 0, image: "img/10.jpeg" },
  { id: 11, name: "Pulsera de Plata Infinita", description: "Diseño elegante con el símbolo del infinito entrelazado con doble cadena.", price: 4900, category: "Pulseras", discount: 25, image: "img/11.jpeg" },
  { id: 12, name: "Aretes de Botón Lágrima", description: "Sencillos, refinados y ligeros.", price: 1800, category: "Aretes", discount: 0, image: "img/12.jpeg" }
];

// GLOBAL VARIABLES & STORAGE INITS
let products = [];
let cart = [];
let activeFilter = 'all';
let searchQuery = '';
const BUSINESS_WHATSAPP_NUMBER = '50258879952';

function isMobileWhatsAppTarget() {
  return /Android|iPhone|iPad|iPod|Windows Phone|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

function buildWhatsAppUrl(phone, message) {
  const cleanPhone = String(phone || '').replace(/\D/g, '');
  const encodedText = encodeURIComponent(message || '');
  const textParam = encodedText ? encodedText : '';

  if (isMobileWhatsAppTarget()) {
    return 'https://wa.me/' + cleanPhone + (textParam ? '?text=' + textParam : '');
  }

  return 'https://web.whatsapp.com/send?phone=' + cleanPhone + (textParam ? '&text=' + textParam : '');
}

function openBusinessWhatsApp(message) {
  const url = buildWhatsAppUrl(BUSINESS_WHATSAPP_NUMBER, message);
  const whatsappWindow = window.open(url, '_blank');

  if (whatsappWindow) {
    whatsappWindow.opener = null;
  } else {
    window.location.href = url;
  }
}

const bootstrapLoginModal = new bootstrap.Modal(document.getElementById('loginModal'));

// MANEJADOR DE IMÁGENES NO ENCONTRADAS (Establece un píxel transparente limpio para dejarlas en blanco)
function handleImgError(img) {
  img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
}

document.addEventListener('DOMContentLoaded', () => {
  initProductsDatabase();
  initCartData();
  updateClientCartUI();
  initAdminStatus();
  setupEventListeners();
  inicializarEscuchaModoOscuro();
  // Arrancar siempre en la vista Inicio (página institucional)
  router.navegarA('inicio');
});

// DATABASE INITS
function initProductsDatabase() {
  const stored = localStorage.getItem('lagrimas_productos');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      // Si hay productos guardados, los cargamos
      if (parsed && parsed.length > 0) {
        products = parsed;
      } else {
        // Si está vacío, cargamos los productos iniciales
        products = [...initialProducts];
        localStorage.setItem('lagrimas_productos', JSON.stringify(products));
      }
    } catch (e) {
      console.error("Error parseando productos, reiniciando...", e);
      products = [...initialProducts];
      localStorage.setItem('lagrimas_productos', JSON.stringify(products));
    }
  } else {
    // Primera vez: cargamos los productos del catálogo inicial
    products = [...initialProducts];
    localStorage.setItem('lagrimas_productos', JSON.stringify(products));
  }
}

function initCartData() {
  const storedCart = localStorage.getItem('lagrimas_carrito');
  if (storedCart) {
    cart = JSON.parse(storedCart);
  }
}

function saveProductsDatabase() {
  localStorage.setItem('lagrimas_productos', JSON.stringify(products));
}

function saveCartData() {
  localStorage.setItem('lagrimas_carrito', JSON.stringify(cart));
}

// ACCESO ADMIN / CONTROL DE ESTADOS
function initAdminStatus() {
  const logged = localStorage.getItem('lagrimas_admin_logged') === 'true';
  const adminPane = document.getElementById('adminPane');
  const adminPortalBtn = document.getElementById('adminPortalBtn');
  const adminBtnLabel = document.getElementById('adminBtnLabel');

  if (logged) {
    adminPane.classList.add('show');
    adminPortalBtn.classList.replace('btn-outline-secondary', 'btn-dark');
    adminBtnLabel.textContent = 'Salir de Admin';
    renderAdminTable();
  } else {
    adminPane.classList.remove('show');
    adminPortalBtn.classList.replace('btn-dark', 'btn-outline-secondary');
    adminBtnLabel.textContent = 'Acceso Admin';
  }
}

// RENDER: SHOP SHOWCASE CATALOG
function renderCatalog() {
  const grid = document.getElementById('productGridContainer');
  const template = document.getElementById('product-card-template');
  grid.innerHTML = '';

  // Filter calculation
  const filtered = products.filter(p => {
    // Category filter matching
    let matchCategory = true;
    if (activeFilter === 'discount' || activeFilter === 'Ofertas') {
      matchCategory = (p.discount && p.discount > 0);
    } else if (activeFilter !== 'all') {
      matchCategory = (p.category === activeFilter);
    }

    // Search term query matching
    let matchQuery = true;
    if (searchQuery.trim() !== '') {
      const term = searchQuery.toLowerCase();
      matchQuery = p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term);
    }

    return matchCategory && matchQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
        <div class="col-12 text-center py-5" id="noResultsState">
          <i class="bi bi-search text-muted display-4 mb-3 d-block"></i>
          <h5 class="text-dark">No se encontraron piezas</h5>
          <p class="text-muted small">Pruebe a buscar otra joyería o cambie sus filtros.</p>
        </div>
      `;
    return;
  }

  filtered.forEach(p => {
    const clone = template.content.cloneNode(true);
    const wrapper = clone.querySelector('.product-card-wrapper');

    wrapper.setAttribute('data-id', p.id);
    wrapper.setAttribute('data-category', p.category);
    wrapper.setAttribute('data-discount', p.discount || 0);

    // Render Image
    const img = clone.querySelector('.product-img');
    img.src = p.image || 'img/01.jpeg';
    img.alt = p.name;

    // Render Discount badge
    const discBadge = clone.querySelector('.discount-badge');
    if (p.discount && p.discount > 0) {
      discBadge.classList.remove('d-none');
      discBadge.textContent = `${p.discount}% DESC`;
    }

    // Text content
    clone.querySelector('.product-category').textContent = p.category;
    clone.querySelector('.product-title').textContent = p.name;
    clone.querySelector('.product-desc').textContent = p.description;

    // Pricing logic calculations in EUR from cents
    const originalPrice = p.price / 100;
    const originalPriceText = `${originalPrice.toFixed(2)} Q`;

    let finalPrice = originalPrice;
    if (p.discount && p.discount > 0) {
      const finalCents = Math.round(p.price * (1 - p.discount / 100));
      finalPrice = finalCents / 100;

      const origPriceElem = clone.querySelector('.product-price-original');
      origPriceElem.classList.remove('d-none');
      origPriceElem.textContent = originalPriceText;
    }

    clone.querySelector('.product-price-final').textContent = `${finalPrice.toFixed(2)} Q`;

    // Cart Button Action
    const addBtn = clone.querySelector('.add-to-cart-btn');
    addBtn.addEventListener('click', () => {
      addToCart(p.id);
    });

    grid.appendChild(clone);
  });
}

// RENDER: ADMIN CONTROL PANEL DATAGRID
function renderProducts() { return renderCatalog(); }

// RENDER: ADMIN CONTROL PANEL DATAGRID
function renderAdminTable() {
  const tbody = document.getElementById('adminProductsTableBody');
  tbody.innerHTML = '';

  if (products.length === 0) {
    tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-4 text-muted small">Inventario vacío. Añada piezas para comenzar.</td>
        </tr>
      `;
    return;
  }

  products.forEach(p => {
    const origEur = p.price / 100;
    const netCents = p.discount ? Math.round(p.price * (1 - p.discount / 100)) : p.price;
    const netEur = netCents / 100;

    const tr = document.createElement('tr');
    tr.id = `admin-row-${p.id}`;
    tr.innerHTML = `
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${p.image}" class="admin-table-img" onerror="handleImgError(this)" alt="Preview">
            <div>
              <div class="fw-semibold text-dark small text-truncate" style="max-width: 15vw;">${p.name}</div>
              <div class="text-muted" style="font-size: 0.75rem; max-width: 15vw; overflow-wrap: break-word;">${p.image}</div>
            </div>
          </div>
        </td>
        <td><span class="badge bg-secondary light-theme">${p.category}</span></td>
        <td>${origEur.toFixed(2)} Q</td>
        <td><span class="badge bg-danger">${p.discount || 0}%</span></td>
        <td class="fw-semibold">${netEur.toFixed(2)} Q</td>
        <td class="text-center">
          <button class="btn btn-sm btn-outline-danger btn-delete-item" onclick="deleteProduct(${p.id})">
            <i class="bi bi-trash3-fill"></i>
          </button>
        </td>
      `;
    tbody.appendChild(tr);
  });
}

// CRUD ACTIONS
window.deleteProduct = function (id) {
  if (confirm('¿Está seguro de eliminar esta pieza del catálogo?')) {
    products = products.filter(p => p.id !== id);
    saveProductsDatabase();
    renderCatalog();
    renderAdminTable();

    // Also remove from cart if present
    cart = cart.filter(c => c.id !== id);
    saveCartData();
    updateClientCartUI();
    mostrarToast('Pieza eliminada del catálogo', 'danger');
  }
};

// ADD TO CART IMPLEMENTATION
function addToCart(productId) {
  const item = products.find(p => p.id === productId);
  if (!item) return;

  const cartItem = cart.find(c => c.id === productId);
  if (cartItem) {
    cartItem.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }

  saveCartData();
  updateClientCartUI();

  // High-Quality Visual Feedback: Trigger temporary badge bounce effect
  const cartCounter = document.getElementById('cartCounter');
  cartCounter.classList.add('bg-warning');
  setTimeout(() => cartCounter.classList.remove('bg-warning'), 400);
}

function updateClientCartUI() {
  const cartList = document.getElementById('cartListContainer');
  const totalItemsNode = document.getElementById('cartTotalItems');
  const totalSumNode = document.getElementById('cartTotalSum');
  const cartCounter = document.getElementById('cartCounter');

  cartList.innerHTML = '';

  if (cart.length === 0) {
    cartList.innerHTML = `
        <div class="text-center py-5 text-muted" id="cartEmptyMsg">
          <i class="bi bi-cart-x display-5 mb-2 d-block"></i>
          <span class="small d-block">Tu pedido está vacío</span>
        </div>
      `;
    totalItemsNode.textContent = '0';
    totalSumNode.textContent = '0.00 Q';
    cartCounter.textContent = '0';
    return;
  }

  let totalUnitsCount = 0;
  let totalNetCentsSum = 0;

  cart.forEach(c => {
    const prod = products.find(p => p.id === c.id);
    if (!prod) return;

    totalUnitsCount += c.qty;
    const discountedPriceCents = prod.discount ? Math.round(prod.price * (1 - prod.discount / 100)) : prod.price;
    totalNetCentsSum += discountedPriceCents * c.qty;

    const itemNode = document.createElement('div');
    itemNode.className = 'cart-item d-flex align-items-center justify-content-between';
    itemNode.id = `cart-el-${c.id}`;

    const itemFinalEur = discountedPriceCents / 100;

    itemNode.innerHTML = `
        <div class="d-flex align-items-center gap-2">
          <img src="${prod.image}" class="cart-item-img" onerror="handleImgError(this)" alt="cart-preview">
          <div style="max-width: 120px;">
            <div class="fw-semibold text-dark small text-truncate">${prod.name}</div>
            <div class="text-muted small">${itemFinalEur.toFixed(2)} Q</div>
          </div>
        </div>
        
        <div class="d-flex align-items-center gap-2">
          <div class="btn-group btn-group-sm rounded border">
            <button class="btn btn-light" onclick="modifyQty(${c.id}, -1)">-</button>
            <span class="px-2 align-self-center small fw-semibold" id="qty-val-${c.id}">${c.qty}</span>
            <button class="btn btn-light" onclick="modifyQty(${c.id}, 1)">+</button>
          </div>
          <button class="btn btn-sm btn-link text-danger" onclick="removeFromCart(${c.id})">
            <i class="bi bi-trash-fill"></i>
          </button>
        </div>
      `;
    cartList.appendChild(itemNode);
  });

  totalItemsNode.textContent = totalUnitsCount;
  totalSumNode.textContent = `${(totalNetCentsSum / 100).toFixed(2)} Q`;
  cartCounter.textContent = totalUnitsCount;
}

window.modifyQty = function (id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty < 1) {
    cart = cart.filter(c => c.id !== id);
  }

  saveCartData();
  updateClientCartUI();
};

window.removeFromCart = function (id) {
  cart = cart.filter(c => c.id !== id);
  saveCartData();
  updateClientCartUI();
};

// actualizarEnlaceWhatsApp desactivada
function actualizarEnlaceWhatsApp() {}
window.sendWhatsAppOrder = actualizarEnlaceWhatsApp;

function cleanWhatsAppText(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .:\n-]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function buildOrderWhatsAppMessage() {
  const lineas = ['Hola. Quiero hacer un pedido en Lagrimas de Plata:', ''];
  let totalCents = 0;

  cart.forEach(function (c, i) {
    const prod = products.find(function (p) { return p.id === c.id; });
    if (!prod) return;

    const finalCents = prod.discount ? Math.round(prod.price * (1 - prod.discount / 100)) : prod.price;
    totalCents += finalCents * c.qty;
    lineas.push((i + 1) + '. ' + cleanWhatsAppText(prod.name) + ' x' + c.qty + ' - ' + (finalCents / 100).toFixed(2) + ' Q cada uno');
    if (prod.discount > 0) lineas.push('   Descuento ' + prod.discount + ' por ciento aplicado');
  });

  if (cart.length === 0) {
    lineas.push('Carrito vacio');
  }

  lineas.push('');
  lineas.push('Total: ' + (totalCents / 100).toFixed(2) + ' Q');
  lineas.push('');
  lineas.push('Pueden confirmar disponibilidad y forma de pago? Gracias');

  return lineas.join('\n');
}

function handleSendWhatsAppOrder(event) {
  if (event) event.preventDefault();

  const btn = event && event.currentTarget ? event.currentTarget : document.getElementById('sendWhatsAppBtn');
  const msg = buildOrderWhatsAppMessage();
  const url = buildWhatsAppUrl(BUSINESS_WHATSAPP_NUMBER, msg);

  if (btn) {
    btn.href = url;
    btn.target = '_self';
    btn.rel = 'noopener';
  }

  window.location.href = url;
  return false;
}

window.handleSendWhatsAppOrder = handleSendWhatsAppOrder;

// EVENT BINDINGS
function setupEventListeners() {
  // Search bar typing keyups
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });
  }

  // Filter pills binding
  const pills = document.querySelectorAll('.btn-pill');
  pills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      const btn = e.currentTarget;

      // Toggle active visual states
      pills.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');

      activeFilter = btn.getAttribute('data-filter');
      renderProducts();
    });
  });

  // Admin access portal trigger
  const adminPortalBtn = document.getElementById('adminPortalBtn');
  if (adminPortalBtn) {
    adminPortalBtn.addEventListener('click', () => {
      const logged = localStorage.getItem('lagrimas_admin_logged') === 'true';
      if (logged) {
        // Si está logueado, cerrar sesión directamente
        localStorage.removeItem('lagrimas_admin_logged');
        initAdminStatus();
        const myCollapse = document.getElementById('adminPane');
        bootstrap.Collapse.getOrCreateInstance(myCollapse).hide();
        // Pequeño toast de confirmación
        mostrarToast('Sesión de administrador cerrada', 'success');
      } else {
        // Display auth modal
        bootstrapLoginModal.show();
      }
    });
  }

  // Submit admin login
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.getElementById('loginUser').value;
      const pass = document.getElementById('loginPassword').value;
      const alertNode = document.getElementById('loginAlert');

      if (user === 'admin' && pass === '1234') {
        localStorage.setItem('lagrimas_admin_logged', 'true');
        alertNode.classList.add('d-none');
        loginForm.reset();
        bootstrapLoginModal.hide();
        initAdminStatus();
        mostrarToast('¡Bienvenida al panel de administración!', 'success');

        // Auto open the collapse panel on success for maximum UX friendliness
        const myCollapse = document.getElementById('adminPane');
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(myCollapse);
        bsCollapse.show();
      } else {
        alertNode.classList.remove('d-none');
      }
    });
  }

  // Admin logout (botón dentro del panel)
  const adminLogoutBtn = document.getElementById('adminLogoutBtn');
  if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener('click', () => {
      localStorage.removeItem('lagrimas_admin_logged');
      initAdminStatus();
      // Force close dashboard
      const myCollapse = document.getElementById('adminPane');
      bootstrap.Collapse.getOrCreateInstance(myCollapse).hide();
      mostrarToast('Sesión de administrador cerrada correctamente', 'success');
    });
  }

  // Decimal calculator in add product form
  const priceInput = document.getElementById('pPrice');
  const decimalOutput = document.getElementById('pDecimalPrice');
  if (priceInput && decimalOutput) {
    priceInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      if (isNaN(val) || val < 1) {
        decimalOutput.textContent = '0.00 Q';
      } else {
        decimalOutput.textContent = `${(val / 100).toFixed(2)} Q`;
      }
    });
  }
  // Agregar producto con soporte para imágenes reales (Conversión Base64)
  const productForm = document.getElementById('productForm');
  if (productForm) {
    productForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameValue = document.getElementById('pName').value.trim();
      const descValue = document.getElementById('pDesc').value.trim();
      const priceValue = parseInt(document.getElementById('pPrice').value);
      const discountValue = parseInt(document.getElementById('pDiscount').value) || 0;
      const categoryValue = document.getElementById('pCategory').value;
      const imageFileInput = document.getElementById('pImageFile'); // Captura el archivo del HTML

      // Validamos que todos los campos requeridos y el archivo existan
      if (nameValue && descValue && priceValue > 0 && imageFileInput.files.length > 0) {
        const file = imageFileInput.files[0];
        const reader = new FileReader();

        // Cuando el navegador termine de leer y convertir el archivo a string...
        reader.onloadend = function () {
          const base64Image = reader.result; // Aquí se almacena la imagen codificada en texto

          // Generamos el ID único incremental
          const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;

          const newProd = {
            id: newId,
            name: nameValue,
            description: descValue,
            price: priceValue,
            category: categoryValue,
            discount: discountValue,
            image: base64Image // Guardamos la imagen codificada
          };

          // Guardamos en el inventario local de la base de datos
          products.push(newProd);
          saveProductsDatabase();

          // Refrescamos la interfaz visual en tiempo real
          renderProducts();
          renderAdminTable();

          // Reseteamos el formulario elegantemente
          productForm.reset();
          if (document.getElementById('pDecimalPrice')) {
            document.getElementById('pDecimalPrice').textContent = '0.00 Q';
          }
          mostrarToast('¡Pieza añadida al catálogo exitosamente!', 'success');
        };

        // Ejecutamos la lectura del archivo seleccionado
        reader.readAsDataURL(file);
      } else {
        alert('Por favor complete todos los campos y seleccione una imagen.');
      }
    });

  } // 👈 CIERRA if(productForm)

  // Shopping Cart cleanup trigger
  document.getElementById('clearCartBtn').addEventListener('click', () => {
    if (confirm('¿Está seguro de vaciar la lista de cotizaciones de su pedido?')) {
      cart = [];
      saveCartData();
      updateClientCartUI();
    }
  });

  const sendWhatsAppBtn = document.getElementById('sendWhatsAppBtn');
  if (sendWhatsAppBtn) {
    sendWhatsAppBtn.onclick = handleSendWhatsAppOrder;
  }

} // 👈 ESTA LLAVE CIERRA LA FUNCIÓN PRINCIPAL DE CONFIGURACIÓN DE EVENTOS (setupEventListeners)

// LÓGICA ANTI-PARPADEO: BUCLE EN REVERSA (EFECTO ESPEJO)
const videoElement = document.getElementById('heroVideo');

if (videoElement) {
  let direction = 1; // 1 = adelante, -1 = reversa

  // Monitoreamos el progreso del video en tiempo real
  videoElement.addEventListener('timeupdate', () => {
    // Si va hacia adelante y llega al final, cambia a reversa
    if (direction === 1 && videoElement.currentTime >= videoElement.duration - 0.2) {
      direction = -1;
    }

    // Si va en reversa y regresa al inicio, cambia a adelante
    if (direction === -1 && videoElement.currentTime < 0.21) {
      direction = 1;
      videoElement.play();
    }
  });

  // Intervalo rápido para forzar la reproducción fluida hacia atrás
  setInterval(() => {
    if (direction === -1) {
      videoElement.currentTime -= 0.05; // Resta tiempo para ir en reversa
      if (videoElement.paused) {
        videoElement.play();
      }
    }
  }, 40); // Corre a unos fluidos 25 fotogramas por segundo
}
// ============================================================
// SISTEMA DE VISTAS CON POO
// ============================================================

// CLASE BASE: VISTA (clase abstracta base)
class Vista {
  constructor(id, titulo) {
    this.id = id;
    this.titulo = titulo;
  }
  // Método a sobrescribir en cada subclase
  render() { return ''; }
  // Hook que se ejecuta después de inyectar el HTML en el DOM
  afterRender() { }
}

// ============================================================
// CLASE: VISTA INICIO (página institucional del emprendimiento)
// ============================================================
class VistaInicio extends Vista {
  constructor() {
    super('inicio', 'Lágrimas de Plata - Inicio');
  }

  render() {
    return `
    <div id="seccion-inicio" class="fade-in">

      <!-- BLOQUE: ¿Quiénes somos? -->
      <section class="row align-items-center g-5 mb-5 pb-4 border-bottom">
        <div class="col-lg-6">
          <span class="badge bg-dark mb-3" style="font-size:0.75rem; letter-spacing:0.08em;"> Emprendimiento Artesanal</span>
          <h2 style="font-size:2rem; font-weight:700; line-height:1.2;" class="mb-3">
            Joyería artesanal nacida<br>en el corazón de <span style="color:#94a3b8;">Xela</span>
          </h2>
          <p class="text-muted" style="font-size:1.05rem; line-height:1.8;">
            <strong>Lágrimas de Plata</strong> es un emprendimiento quetzalteco dedicado a seleccionar y ofrecer
            piezas de joyería fina de plata garantizada. Cada accesorio es elegido con devoción para que
            quien lo lleve sienta distinción, elegancia y orgullo de nuestra cultura.
          </p>
          <p class="text-muted" style="font-size:1.05rem; line-height:1.8;">
            Trabajamos directamente con artesanos locales y proveedores certificados para asegurarte
            que cada pieza que adquieras sea auténtica, duradera y llena de significado.
          </p>
          <a href="javascript:void(0)" onclick="router.navegarA('coleccion')"
            class="btn btn-dark rounded-pill px-4 py-2 mt-2">
            <i class="bi bi-bag me-2"></i>Ver Colección
          </a>
        </div>
        <div class="col-lg-6">
          <!-- Galería de 4 imágenes placeholder — reemplázalas con tus rutas reales -->
          <div class="row g-3">
            <div class="col-6">
              <div class="rounded-3 overflow-hidden" style="aspect-ratio:1/1; background:#e2e8f0; display:flex; align-items:center; justify-content:center;">
                <img src="img/1.jpeg" onerror="handleImgError(this)" alt="Joya 1"
                  style="width:100%; height:100%; object-fit:cover;">
              </div>
            </div>
            <div class="col-6" style="margin-top:1.5rem;">
              <div class="rounded-3 overflow-hidden" style="aspect-ratio:1/1; background:#e2e8f0; display:flex; align-items:center; justify-content:center;">
                <img src="img/2.jpeg" onerror="handleImgError(this)" alt="Joya 2"
                  style="width:100%; height:100%; object-fit:cover;">
              </div>
            </div>
            <div class="col-6">
              <div class="rounded-3 overflow-hidden" style="aspect-ratio:1/1; background:#e2e8f0; display:flex; align-items:center; justify-content:center;">
                <img src="img/3.jpeg" onerror="handleImgError(this)" alt="Joya 3"
                  style="width:100%; height:100%; object-fit:cover;">
              </div>
            </div>
            <div class="col-6" style="margin-top:-1.5rem;">
              <div class="rounded-3 overflow-hidden" style="aspect-ratio:1/1; background:#e2e8f0; display:flex; align-items:center; justify-content:center;">
                <img src="img/4.jpeg" onerror="handleImgError(this)" alt="Joya 4"
                  style="width:100%; height:100%; object-fit:cover;">
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- BLOQUE: ¿Dónde vendemos? -->
      <section class="mb-5 pb-4 border-bottom">
        <h3 class="mb-4" style="font-weight:700;">¿Dónde nos encuentras?</h3>
        <div class="row g-4">
          <div class="col-md-4">
            <div class="card border-0 h-100 p-4" style="background:#f8fafc; border-radius:12px;">
              <div class="mb-3" style="font-size:2rem;"><i class="bi bi-geo-alt-fill icono-circular"></i></div>
              <h5 class="fw-bold mb-2">Tienda Física</h5>
              <p class="text-muted small mb-0">
                Nos encontramos en <strong>Quetzaltenango, Guatemala</strong>. Visítanos y conoce de cerca
                cada pieza antes de llevarla a casa.
              </p>
            </div>
          </div>
          <div class="col-md-4">
            <div class="card border-0 h-100 p-4" style="background:#f8fafc; border-radius:12px;">
              <div class="mb-3" style="font-size:2rem;"><i class="bi bi-chat-square-dots-fill"></i></div>
              <h5 class="fw-bold mb-2">WhatsApp & Redes</h5>
              <p class="text-muted small mb-0">
                Hacemos envíos a toda Guatemala. Escríbenos por
                <strong>WhatsApp</strong> o encuéntranos en <strong>Instagram</strong> y <strong>Facebook</strong>
                para ver las novedades al instante.
              </p>
            </div>
          </div>
          <div class="col-md-4">
            <div class="card border-0 h-100 p-4" style="background:#f8fafc; border-radius:12px;">
              <div class="mb-3" style="font-size:2rem;"><i class="bi bi-bag-dash-fill"></i></div>
              <h5 class="fw-bold mb-2">Pedidos en Línea</h5>
              <p class="text-muted small mb-0">
                Desde esta tienda puedes armar tu pedido, enviarnos el detalle por WhatsApp
                y coordinamos la entrega o envío a tu puerta.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- BLOQUE: Tipos de productos -->
      <section class="mb-5 pb-4 border-bottom">
        <h3 class="mb-4" style="font-weight:700;">Nuestros Productos</h3>
        <div class="row g-3">
          ${[
        { icono: '<svg class="icono icono-anillo" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="0" cy="0" rx="24" ry="10" stroke="#C9A96E" stroke-width="3.5"/><ellipse cx="-14" cy="-4" rx="4" ry="3.5" stroke="#C9A96E" stroke-width="1.8" transform="rotate(-25)"/><ellipse cx="14" cy="-4" rx="4" ry="3.5" stroke="#C9A96E" stroke-width="1.8" transform="rotate(25)"/><polygon points="0,-19 6,-10 0,-13 -6,-10" stroke="#8B6FD4" stroke-width="1.6" stroke-linejoin="round"/><polygon points="0,-13 6,-10 0,-7 -6,-10" stroke="#8B6FD4" stroke-width="1.2"/><path d="M-24,0 Q-20,10 0,12 Q20,10 24,0" stroke="#C9A96E" stroke-width="2.5"/><line x1="5" y1="-21" x2="8" y2="-24" stroke="#8B6FD4" stroke-width="1" opacity="0.8"/><line x1="-3" y1="-22" x2="-5" y2="-26" stroke="#8B6FD4" stroke-width="0.8" opacity="0.6"/></svg>', cat: 'Anillos', desc: 'Diseños únicos en plata fina, desde clásicos hasta contemporáneos.' },

{ icono: '<svg class="icono icono-collar" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M-30,-8 Q-26,18 0,22 Q26,18 30,-8" stroke="#B8922A" stroke-width="1.5" stroke-dasharray="3,2"/><circle cx="-26" cy="3" r="2" stroke="#B8922A" stroke-width="1.2"/><circle cx="-18" cy="13" r="2" stroke="#B8922A" stroke-width="1.2"/><circle cx="0" cy="19" r="2" stroke="#B8922A" stroke-width="1.2"/><circle cx="18" cy="13" r="2" stroke="#B8922A" stroke-width="1.2"/><circle cx="26" cy="3" r="2" stroke="#B8922A" stroke-width="1.2"/><circle cx="0" cy="28" r="9" stroke="#B8922A" stroke-width="2"/><circle cx="0" cy="28" r="5" stroke="#B8922A" stroke-width="1"/><polygon points="0,19 3,25 0,28 -3,25" stroke="#8B6FD4" stroke-width="1.3"/><path d="M-30,-8 Q-28,-20 -18,-22 Q0,-26 18,-22 Q28,-20 30,-8" stroke="#B8922A" stroke-width="1.5" stroke-dasharray="3,2"/><rect x="-4" y="-28" width="8" height="5" rx="2" stroke="#B8922A" stroke-width="1.5"/></svg>', cat: 'Collares', desc: 'Cadenas y dijes artesanales que realzan tu estilo.' },

{ icono: '<svg class="icono icono-pulsera" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="0" cy="8" rx="26" ry="10" stroke="#C9A96E" stroke-width="3"/><ellipse cx="0" cy="-4" rx="26" ry="10" stroke="#C9A96E" stroke-width="3"/><line x1="-26" y1="-4" x2="-26" y2="8" stroke="#C9A96E" stroke-width="3"/><line x1="26" y1="-4" x2="26" y2="8" stroke="#C9A96E" stroke-width="3"/><circle cx="-16" cy="-9" r="3" stroke="#E87070" stroke-width="1.5"/><circle cx="0" cy="-14" r="3.5" stroke="#8B6FD4" stroke-width="1.8"/><circle cx="16" cy="-9" r="3" stroke="#E87070" stroke-width="1.5"/><ellipse cx="0" cy="2" rx="20" ry="7" stroke="#C9A96E" stroke-width="0.8" opacity="0.5"/></svg>', cat: 'Pulseras', desc: 'Pulseras con piedras engastadas a mano, una por una.' },

{ icono: '<svg class="icono icono-arete" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0,-28 Q18,-28 18,-14 Q18,0 0,0" stroke="#C9A96E" stroke-width="2.5" stroke-linecap="round"/><circle cx="0" cy="-28" r="2.5" stroke="#C9A96E" stroke-width="2"/><line x1="0" y1="0" x2="0" y2="6" stroke="#C9A96E" stroke-width="1.5"/><path d="M0,6 Q-9,15 -9,22 Q-9,32 0,34 Q9,32 9,22 Q9,15 0,6" stroke="#8B6FD4" stroke-width="2"/><line x1="0" y1="6" x2="0" y2="34" stroke="#8B6FD4" stroke-width="0.8" opacity="0.5"/><line x1="-9" y1="22" x2="9" y2="22" stroke="#8B6FD4" stroke-width="0.8" opacity="0.5"/><line x1="0" y1="6" x2="-9" y2="22" stroke="#8B6FD4" stroke-width="0.8" opacity="0.4"/><line x1="0" y1="6" x2="9" y2="22" stroke="#8B6FD4" stroke-width="0.8" opacity="0.4"/><circle cx="-3" cy="16" r="1.5" fill="#8B6FD4" opacity="0.4"/></svg>', cat: 'Aretes', desc: 'Aretes gota con facetas que capturan la luz.' },
      ].map(c => `
          <div class="col-6 col-md-3">
            <div class="card border-0 text-center p-3 h-100" style="background:#f8fafc; border-radius:12px; cursor:pointer;"
              onclick="router.navegarA('coleccion'); setTimeout(()=>{ activeFilter='${c.cat}'; renderProducts(); document.querySelectorAll('#pillsGroup .btn-pill').forEach(b=>{ b.classList.toggle('active', b.dataset.filter==='${c.cat}'); }); }, 150);">
              <div style="font-size:2.2rem; margin-bottom:0.5rem;">${c.icono}</div>
              <h6 class="fw-bold mb-1">${c.cat}</h6>
              <p class="text-muted small mb-0" style="font-size:0.78rem;">${c.desc}</p>
            </div>
          </div>`).join('')}
        </div>
      </section>

      <!-- BLOQUE: CTA final -->
      <section class="text-center py-4">
        <p class="text-muted mb-3" style="font-size:1rem;">
          ¿Lista para encontrar la joya perfecta?
        </p>
        <a href="javascript:void(0)" onclick="router.navegarA('coleccion')"
          class="btn btn-dark btn-lg rounded-pill px-5">
          </i>Explorar Colección Completa
        </a>
      </section>

    </div>`;
  }
}

// ============================================================
// CLASE: VISTA COLECCIÓN (catálogo de productos con filtros)
// ============================================================
class VistaColeccion extends Vista {
  constructor() {
    super('coleccion', 'Colección - Lágrimas de Plata');
  }

  render() {
    return `
    <div id="seccion-coleccion" class="fade-in">

      <section class="filters-container mt-3" id="p-catalog">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h2 class="h3 mb-1 text-dark" style="font-weight: 700;">Nuestra Colección</h2>
            <p class="text-muted small mb-0">Selecciona una categoría o busca piezas exclusivas diseñadas con el brillo artesanal de Xela.</p>
          </div>
          <div class="search-box">
            <input type="text" class="form-control rounded-pill pe-5" id="searchInput" placeholder="Buscar joya por nombre o descripción...">
            <i class="bi bi-search"></i>
          </div>
        </div>

        <div class="d-flex flex-wrap gap-2 align-items-center" id="pillsGroup">
          <button class="btn btn-pill active" data-filter="all" id="pillAll">
            <i class="bi bi-grid"></i> Todo
          </button>
          <button class="btn btn-pill" data-filter="Anillos" id="pillAnillos">Anillos</button>
          <button class="btn btn-pill" data-filter="Collares" id="pillCollares">Collares</button>
          <button class="btn btn-pill" data-filter="Pulseras" id="pillPulseras">Pulseras</button>
          <button class="btn btn-pill" data-filter="Aretes" id="pillAretes">Aretes</button>
          <button class="btn btn-pill btn-pill-discount ml-auto" data-filter="Ofertas" id="pillDiscount">
            <i class="bi bi-percent"></i> Ofertas
          </button>
        </div>
      </section>

      <section class="row g-4 my-3" id="productGridContainer"></section>

    </div>`;
  }
}

// ============================================================
// CLASE: VISTA NOSOTROS (misión, visión, objetivos, valores)
// ============================================================
class VistaNosotros extends Vista {
  constructor() {
    super('nosotros', 'Nosotros - Lágrimas de Plata');
  }

  // Método auxiliar privado: genera una tarjeta de sección
  _tarjeta(icono, titulo, contenido) {
    return `
    <div class="col-md-6 col-lg-3">
      <div class="card border-0 h-100 p-4" style="background:#f8fafc; border-radius:14px;">
        <div style="font-size:2rem; margin-bottom:0.75rem;">${icono}</div>
        <h5 class="fw-bold mb-2" style="font-size:1rem;">${titulo}</h5>
        <p class="text-muted small mb-0" style="line-height:1.7;">${contenido}</p>
      </div>
    </div>`;
  }

  // Método auxiliar privado: genera un ítem de lista de valores
  _valor(emoji, texto) {
    return `
    <li class="d-flex align-items-start gap-2 mb-2">
      <span style="font-size:1.1rem;">${emoji}</span>
      <span class="text-muted small" style="line-height:1.6;">${texto}</span>
    </li>`;
  }

  render() {
    return `
    <div id="seccion-nosotros" class="fade-in">

      <!-- ENCABEZADO -->
      <div class="text-center mb-5">
        <span class="badge bg-dark mb-3" style="font-size:0.75rem; letter-spacing:0.08em;">✦ Conócenos</span>
        <h2 style="font-size:2rem; font-weight:700;">La historia detrás de cada pieza</h2>
        <p class="text-muted mx-auto mt-2" style="max-width:580px; font-size:1.05rem; line-height:1.8;">
          Somos más que una joyería. Somos un puente entre la tradición artesanal de Xela
          y quienes desean llevar un pedazo de nuestra cultura con elegancia.
        </p>
      </div>

      <!-- MISIÓN, VISIÓN, OBJETIVO, VALORES -->
      <section class="mb-5 pb-4 border-bottom">
        <div class="row g-4">
      ${this._tarjeta(
  '<svg class="icono icono-mision" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="0" cy="0" r="24" stroke="currentColor" stroke-width="1.5"/><circle cx="0" cy="0" r="18" stroke="currentColor" stroke-width="0.8" opacity="0.4"/><line x1="0" y1="-24" x2="0" y2="-19" stroke="currentColor" stroke-width="2"/><line x1="0" y1="19" x2="0" y2="24" stroke="currentColor" stroke-width="1.5"/><line x1="-24" y1="0" x2="-19" y2="0" stroke="currentColor" stroke-width="1.5"/><line x1="19" y1="0" x2="24" y2="0" stroke="currentColor" stroke-width="1.5"/><polygon points="0,-18 4,0 0,-6 -4,0" fill="currentColor" opacity="0.9"/><polygon points="0,18 4,0 0,6 -4,0" fill="currentColor" opacity="0.35"/><circle cx="0" cy="0" r="3" stroke="currentColor" stroke-width="1.5"/><text x="0" y="-27" font-family="sans-serif" font-size="8" fill="currentColor" text-anchor="middle" font-weight="600">N</text></svg>',
  'Misión',
  'Ofrecer joyería de plata auténtica y artesanal a cada guatemalteca que desee expresarse con distinción, brindando calidad garantizada, atención personalizada y precios accesibles.'
)}

${this._tarjeta(
  '<svg class="icono icono-vision" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M-28,0 Q-14,-20 0,-20 Q14,-20 28,0 Q14,20 0,20 Q-14,20 -28,0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="0" r="11" stroke="currentColor" stroke-width="1.8"/><circle cx="0" cy="0" r="5.5" fill="currentColor" opacity="0.8"/><circle cx="-3" cy="-3" r="2" fill="white" opacity="0.8"/><line x1="-12" y1="-17" x2="-10" y2="-13" stroke="currentColor" stroke-width="1.2" opacity="0.6"/><line x1="0" y1="-20" x2="0" y2="-15" stroke="currentColor" stroke-width="1.2" opacity="0.6"/><line x1="12" y1="-17" x2="10" y2="-13" stroke="currentColor" stroke-width="1.2" opacity="0.6"/><line x1="22" y1="-12" x2="30" y2="-16" stroke="currentColor" stroke-width="0.8" opacity="0.35"/><line x1="27" y1="0" x2="35" y2="0" stroke="currentColor" stroke-width="0.8" opacity="0.35"/><line x1="22" y1="12" x2="30" y2="16" stroke="currentColor" stroke-width="0.8" opacity="0.35"/></svg>',
  'Visión',
  'Ser el emprendimiento de joyería artesanal más reconocido de Quetzaltenango, expandiendo nuestra presencia a nivel nacional y siendo referente de autenticidad y elegancia guatemalteca.'
)}

${this._tarjeta(
  '<svg class="icono icono-obj-general" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="0" cy="0" r="26" stroke="currentColor" stroke-width="1.5"/><circle cx="0" cy="0" r="19" stroke="currentColor" stroke-width="1.5"/><circle cx="0" cy="0" r="12" stroke="currentColor" stroke-width="1.5"/><circle cx="0" cy="0" r="5" fill="currentColor" opacity="0.8"/><line x1="30" y1="-30" x2="8" y2="-8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M30,-30 L22,-28 L28,-22 Z" fill="currentColor" opacity="0.8"/><line x1="0" y1="-30" x2="0" y2="-20" stroke="currentColor" stroke-width="0.8" opacity="0.4"/><line x1="0" y1="20" x2="0" y2="30" stroke="currentColor" stroke-width="0.8" opacity="0.4"/><line x1="-30" y1="0" x2="-20" y2="0" stroke="currentColor" stroke-width="0.8" opacity="0.4"/><line x1="20" y1="0" x2="30" y2="0" stroke="currentColor" stroke-width="0.8" opacity="0.4"/></svg>',
  'Objetivo General',
  'Posicionar a Lágrimas de Plata como la primera opción de joyería fina artesanal en Guatemala, fortaleciendo lazos con artesanos locales y satisfaciendo a cada clienta con piezas únicas.'
)}

${this._tarjeta(
  '<svg class="icono icono-obj-especifico" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="-4" cy="-4" r="16" stroke="currentColor" stroke-width="2.2"/><circle cx="-4" cy="-4" r="11" stroke="currentColor" stroke-width="1"/><circle cx="-4" cy="-4" r="3" stroke="currentColor" stroke-width="1.5"/><line x1="8" y1="8" x2="20" y2="20" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M-14,-14 Q-12,-18 -8,-16" stroke="currentColor" stroke-width="1" opacity="0.4"/><polyline points="-10,0 -5,4 2,-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'Objetivos Específicos',
  '• Ampliar el catálogo con nuevas colecciones cada temporada.<br>• Crecer en redes sociales para llegar a más clientas.<br>• Ofrecer envíos a toda la república.<br>• Mantener precios justos sin sacrificar calidad.'
)}
    
        </div>
      </section>

      <!-- VALORES -->
      <section class="row align-items-start g-5 mb-5 pb-4 border-bottom">
        <div class="col-lg-5">
          <h3 class="fw-bold mb-4">Nuestros Valores</h3>
          <ul class="list-unstyled">
           ${this._valor(
  '<svg class="icono icono-autenticidad" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="0" cy="0" r="22" stroke="currentColor" stroke-width="2"/><circle cx="0" cy="0" r="17" stroke="currentColor" stroke-width="1" stroke-dasharray="4,3"/><path d="M0,-10 Q8,-10 8,0 Q8,10 0,12 Q-8,10 -8,0 Q-8,-10 0,-10" stroke="currentColor" stroke-width="1.3"/><path d="M0,-5 Q4,-5 4,0 Q4,7 0,8 Q-4,7 -4,0 Q-4,-5 0,-5" stroke="currentColor" stroke-width="1.3"/><path d="M-1,0 Q-1,3 0,4 Q1,3 1,0" stroke="currentColor" stroke-width="1.2"/><polygon points="0,-24 1.5,-20 5,-20 2,-17.5 3,-14 0,-16 -3,-14 -2,-17.5 -5,-20 -1.5,-20" fill="currentColor" opacity="0.7"/></svg>',
  '<strong>Autenticidad:</strong> Cada pieza es verificada para garantizar que sea plata legítima de calidad.'
)}

${this._valor(
  '<svg class="icono icono-confianza" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0,-24 L20,-16 L20,4 Q20,20 0,28 Q-20,20 -20,4 L-20,-16 Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M0,-18 L14,-12 L14,4 Q14,15 0,22 Q-14,15 -14,4 L-14,-12 Z" stroke="currentColor" stroke-width="0.8" opacity="0.4"/><rect x="-8" y="-2" width="16" height="12" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M-5,-2 Q-5,-12 0,-12 Q5,-12 5,-2" stroke="currentColor" stroke-width="1.8"/><circle cx="0" cy="4" r="2.5" fill="currentColor" opacity="0.7"/><line x1="0" y1="6" x2="0" y2="9" stroke="currentColor" stroke-width="1.5"/></svg>',
  '<strong>Confianza:</strong> Construimos relaciones duraderas con nuestras clientas basadas en honestidad y transparencia.'
)}

${this._valor(
  '<svg class="icono icono-responsabilidad" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M-20,14 Q-22,4 -16,-2 Q-10,-8 -4,-6 L4,-6 Q10,-8 16,-2 Q22,4 20,14" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M-16,14 L-16,4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M-10,14 L-10,2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M10,14 L10,2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M16,14 L16,4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><line x1="0" y1="-6" x2="0" y2="-20" stroke="currentColor" stroke-width="1.5"/><path d="M0,-14 Q-10,-16 -12,-24 Q-6,-26 0,-20" stroke="currentColor" stroke-width="1.3"/><path d="M0,-18 Q10,-20 12,-28 Q6,-28 0,-20" stroke="currentColor" stroke-width="1.3"/></svg>',
  '<strong>Responsabilidad:</strong> Apoyamos a artesanos locales y comprometidos con el comercio justo.'
)}

${this._valor(
  '<svg class="icono icono-pasion" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0,20 Q-24,6 -24,-8 Q-24,-20 -12,-22 Q-4,-22 0,-14 Q4,-22 12,-22 Q24,-20 24,-8 Q24,6 0,20" stroke="#E87070" stroke-width="2.2" stroke-linejoin="round"/><path d="M0,8 Q-6,-2 -4,-10 Q-2,-16 0,-12 Q2,-16 4,-10 Q6,-2 0,8" stroke="#E87070" stroke-width="1.6"/><path d="M0,-8 Q-3,-12 -2,-16 Q0,-14 0,-8" stroke="#E87070" stroke-width="1.2" opacity="0.6"/><path d="M-20,-10 Q-24,-14 -22,-18" stroke="#E87070" stroke-width="1" opacity="0.4"/><path d="M-16,-16 Q-14,-20 -10,-18" stroke="#E87070" stroke-width="1" opacity="0.5"/></svg>',
  '<strong>Pasión:</strong> Amamos lo que hacemos y eso se refleja en cada pieza que seleccionamos.'
)}
          </ul>
        </div>
        <div class="col-lg-7">
          <!-- Imagen principal de marca — reemplaza src con tu foto real -->
          <div class="rounded-3 overflow-hidden w-100" style="aspect-ratio:16/9; background:#e2e8f0; display:flex; align-items:center; justify-content:center;">
            <img src="img/5.jpeg" onerror="handleImgError(this)" alt="Equipo Lágrimas de Plata"
              style="width:100%; height:100%; object-fit:cover;">
          </div>
          <p class="text-muted small text-center mt-2">Piezas seleccionadas con devoción en Quetzaltenango, Guatemala.</p>
        </div>
      </section>

      <!-- ¿POR QUÉ ELEGIRNOS? -->
      <section class="mb-5">
        <h3 class="fw-bold mb-4 text-center">¿Por qué elegirnos?</h3>
        <div class="row g-3 justify-content-center">
          ${[
     [
  '<svg class="icono icono-garantia" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M-8,-28 L-8,-12 Q-8,-10 -6,-9 L0,-6 L6,-9 Q8,-10 8,-12 L8,-28" stroke="currentColor" stroke-width="1.8"/><path d="M-8,-28 L-16,-20 L-10,-18 L-8,-28" stroke="currentColor" stroke-width="1.5"/><path d="M8,-28 L16,-20 L10,-18 L8,-28" stroke="currentColor" stroke-width="1.5"/><circle cx="0" cy="12" r="20" stroke="currentColor" stroke-width="2"/><circle cx="0" cy="12" r="15" stroke="currentColor" stroke-width="1" opacity="0.5"/><polyline points="-8,12 -2,18 10,4" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'Plata Garantizada',
  'Todos nuestros productos son verificados antes de llegar a tus manos.'
],
[
  '<svg class="icono icono-envios" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="-22" y="-2" width="44" height="30" rx="3" stroke="currentColor" stroke-width="2"/><path d="M-22,-2 L-22,-10 L22,-10 L22,-2" stroke="currentColor" stroke-width="2"/><path d="M-22,-10 L-28,-18 L0,-14 L22,-10" stroke="currentColor" stroke-width="1.5"/><path d="M22,-10 L28,-18 L0,-14" stroke="currentColor" stroke-width="1.5"/><line x1="0" y1="-10" x2="0" y2="28" stroke="currentColor" stroke-width="1.5" opacity="0.6"/><line x1="26" y1="10" x2="36" y2="6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><polygon points="36,6 30,3 32,8" fill="currentColor" opacity="0.8"/><circle cx="-12" cy="30" r="3" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="30" r="3" stroke="currentColor" stroke-width="1.3"/></svg>',
  'Envíos a Guatemala',
  'Coordinamos entregas a cualquier departamento del país.'
],
[
  '<svg class="icono icono-atencion" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="0" cy="-20" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M-14,6 Q-14,-6 0,-10 Q14,-6 14,6 L14,16 L-14,16 Z" stroke="currentColor" stroke-width="1.8"/><path d="M-20,-20 Q-22,-30 -12,-32 Q0,-34 12,-32 Q22,-30 20,-20" stroke="currentColor" stroke-width="1.8"/><rect x="-24" y="-24" width="8" height="10" rx="4" stroke="currentColor" stroke-width="1.8"/><rect x="16" y="-24" width="8" height="10" rx="4" stroke="currentColor" stroke-width="1.8"/><path d="M20,-14 Q26,-12 26,-4" stroke="currentColor" stroke-width="1.5"/><circle cx="26" cy="-4" r="3" stroke="currentColor" stroke-width="1.3"/></svg>',
  'Atención Personalizada',
  'Respondemos rápido por WhatsApp e Instagram con asesoría real.'
],
[
  '<svg class="icono icono-precios" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="0" cy="18" rx="18" ry="6" stroke="currentColor" stroke-width="1.8"/><ellipse cx="0" cy="10" rx="18" ry="6" stroke="currentColor" stroke-width="1.8"/><ellipse cx="0" cy="2" rx="18" ry="6" stroke="currentColor" stroke-width="1.8"/><line x1="-18" y1="2" x2="-18" y2="18" stroke="currentColor" stroke-width="1.8"/><line x1="18" y1="2" x2="18" y2="18" stroke="currentColor" stroke-width="1.8"/><line x1="0" y1="-4" x2="0" y2="-20" stroke="currentColor" stroke-width="1.5"/><line x1="-18" y1="-20" x2="18" y2="-20" stroke="currentColor" stroke-width="1.5"/><line x1="-18" y1="-20" x2="-18" y2="-14" stroke="currentColor" stroke-width="1.2"/><line x1="18" y1="-20" x2="18" y2="-14" stroke="currentColor" stroke-width="1.2"/><circle cx="-18" cy="-12" r="3" stroke="currentColor" stroke-width="1.2"/><circle cx="18" cy="-12" r="3" stroke="currentColor" stroke-width="1.2"/></svg>',
  'Precios Justos',
  'Calidad premium sin necesidad de pagar de más.'
],
[
  '<svg class="icono icono-empaque" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="-20" y="-4" width="40" height="30" rx="3" stroke="currentColor" stroke-width="2"/><rect x="-22" y="-12" width="44" height="10" rx="3" stroke="currentColor" stroke-width="2"/><line x1="0" y1="-12" x2="0" y2="26" stroke="currentColor" stroke-width="1.8"/><line x1="-22" y1="-7" x2="22" y2="-7" stroke="currentColor" stroke-width="1.8"/><path d="M0,-12 Q-10,-20 -14,-16 Q-10,-10 0,-12" stroke="currentColor" stroke-width="1.5"/><path d="M0,-12 Q10,-20 14,-16 Q10,-10 0,-12" stroke="currentColor" stroke-width="1.5"/><line x1="16" y1="-8" x2="22" y2="-16" stroke="currentColor" stroke-width="1" opacity="0.6"/><rect x="19" y="-22" width="12" height="8" rx="2" stroke="currentColor" stroke-width="1.2" opacity="0.6"/></svg>',
  'Empaque con Amor',
  'Cada pedido va presentado para que sea un regalo memorable.'
],
[
  '<svg class="icono icono-exclusivas" viewBox="-36 -36 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="0,-28 22,-6 22,10 0,26 -22,10 -22,-6" stroke="#8B6FD4" stroke-width="2" stroke-linejoin="round"/><line x1="-22" y1="-6" x2="22" y2="-6" stroke="#8B6FD4" stroke-width="1.5"/><polygon points="0,-28 10,-8 0,-6 -10,-8" stroke="#8B6FD4" stroke-width="1" opacity="0.6"/><line x1="0" y1="-6" x2="0" y2="26" stroke="#8B6FD4" stroke-width="1" opacity="0.5"/><line x1="-22" y1="10" x2="0" y2="26" stroke="#8B6FD4" stroke-width="1" opacity="0.4"/><line x1="22" y1="10" x2="0" y2="26" stroke="#8B6FD4" stroke-width="1" opacity="0.4"/><line x1="-22" y1="-6" x2="0" y2="26" stroke="#8B6FD4" stroke-width="0.7" opacity="0.3"/><line x1="22" y1="-6" x2="0" y2="26" stroke="#8B6FD4" stroke-width="0.7" opacity="0.3"/><line x1="26" y1="-10" x2="32" y2="-14" stroke="#8B6FD4" stroke-width="1.2" opacity="0.7"/><line x1="24" y1="-14" x2="28" y2="-19" stroke="#8B6FD4" stroke-width="0.8" opacity="0.5"/><line x1="-26" y1="-10" x2="-30" y2="-14" stroke="#8B6FD4" stroke-width="1" opacity="0.6"/></svg>',
  'Piezas Exclusivas',
  'Colecciones limitadas que no encontrarás en otro lugar.'
],
      ].map(([ic, t, d]) => `
          <div class="col-6 col-md-4 col-lg-2">
            <div class="text-center p-3 h-100" style="background:#f8fafc; border-radius:12px;">
              <div style="font-size:1.8rem; margin-bottom:0.4rem;">${ic}</div>
              <div class="fw-bold small mb-1">${t}</div>
              <div class="text-muted" style="font-size:0.75rem; line-height:1.5;">${d}</div>
            </div>
          </div>`).join('')}
        </div>
      </section>

      <!-- CTA FINAL -->
      <div class="text-center py-4 border-top">
        <p class="text-muted mb-3">¿Quieres conocer nuestras piezas?</p>
        <a href="javascript:void(0)" onclick="router.navegarA('coleccion')"
          class="btn btn-dark rounded-pill px-5 py-2">
          <i class="bi bi-bag me-2"></i>Ver Colección
        </a>
      </div>

    </div>`;
  }
}

// ============================================================
// CLASE: APP ROUTER — Enrutador con re-binding de eventos
// ============================================================
class AppRouter {
  constructor(contenedorId) {
    this.contenedor = document.getElementById(contenedorId);
    this.vistaActual = null;
    // Registro de todas las vistas disponibles
    this.vistas = {
      'inicio': new VistaInicio(),
      'coleccion': new VistaColeccion(),
      'nosotros': new VistaNosotros()
    };
  }

  navegarA(nombreVista) {
    const vista = this.vistas[nombreVista];
    if (!vista || !this.contenedor) return;

    // Inyectar HTML de la vista
    this.contenedor.innerHTML = vista.render();
    document.title = vista.titulo;
    this.vistaActual = nombreVista;

    // Marcar nav-link activo
    document.querySelectorAll('.nav-link[data-vista]').forEach(a => {
      a.classList.toggle('active', a.dataset.vista === nombreVista);
    });

    // Controlar hero banner — solo en colección
    const hero = document.getElementById('heroBanner');
    if (hero) {
      hero.style.display = (nombreVista === 'coleccion') ? 'flex' : 'none';
    }

    // Cerrar panel admin si se sale de colección
    const adminPane = document.getElementById('adminPane');
    if (adminPane && nombreVista !== 'coleccion') {
      adminPane.classList.remove('show');
    }

    // Si es la colección, reconectar todos los listeners del catálogo
    if (nombreVista === 'coleccion') {
      this._inicializarColeccion();
    }

    // Hook afterRender de la subclase
    vista.afterRender();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  _inicializarColeccion() {
    // Renderizar productos
    if (typeof renderProducts === 'function') renderProducts();

    // Filtros Pills
    const botonesFiltros = document.querySelectorAll('#pillsGroup .btn-pill');
    botonesFiltros.forEach(btn => {
      btn.addEventListener('click', () => {
        botonesFiltros.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter');
        if (typeof renderProducts === 'function') renderProducts();
      });
    });

    // Buscador
    const buscadorInput = document.getElementById('searchInput');
    if (buscadorInput) {
      buscadorInput.value = searchQuery;
      buscadorInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        if (typeof renderProducts === 'function') renderProducts();
      });
    }

    // Modo oscuro
    if (typeof inicializarEscuchaModoOscuro === 'function') {
      inicializarEscuchaModoOscuro();
    }
  }
}

// FUNCION REUTILIZABLE PARA EL INTERRUPTOR DE MODO OSCURO
function inicializarEscuchaModoOscuro() {
  const toggleOscuro = document.getElementById('btn-modo-oscuro') || document.getElementById('flexSwitchCheckDefault') || document.getElementById('themeToggleCheckbox');
  const themeLabel = document.getElementById('themeLabel');

  if (toggleOscuro) {
    // Sincronizar estado visual inicial con la memoria del LocalStorage
    if (localStorage.getItem('theme') === 'dark') {
      document.body.classList.add('dark-mode');
      toggleOscuro.checked = true;
      if (themeLabel) themeLabel.textContent = '☾';
    } else {
      document.body.classList.remove('dark-mode');
      toggleOscuro.checked = false;
      if (themeLabel) themeLabel.textContent = '☼';
    }

    // Clonar para evitar acumulamiento de eventos duplicados
    toggleOscuro.replaceWith(toggleOscuro.cloneNode(true));
    const nuevoToggle = document.getElementById('btn-modo-oscuro') || document.getElementById('flexSwitchCheckDefault') || document.getElementById('themeToggleCheckbox');

    nuevoToggle.addEventListener('change', () => {
      if (nuevoToggle.checked) {
        document.body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
        if (themeLabel) themeLabel.textContent = '☾';
      } else {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('theme', 'light');
        if (themeLabel) themeLabel.textContent = '☼';
      }
    });
  }
}

// INSTANCIACIÓN GLOBAL DEL ENRUTADOR
const router = new AppRouter('main-content-app');

// ============================================================
// CLASE: CHATBOT — Sistema de atención con POO
// ============================================================
class ChatBot {
  constructor(opciones) {
    this.telefono = opciones.telefono;    // número WA de la tienda
    this.nombre = opciones.nombre;      // nombre del negocio
    this.ventana = document.getElementById('chatbotWindow');
    this.mensajes = document.getElementById('chatMessages');
    this.input = document.getElementById('chatInput');
    this.btnEnviar = document.getElementById('chatSendBtn');
    this.btnAbrir = document.getElementById('chatbotWaBtn');
    this.btnCerrar = document.getElementById('chatCloseBtn');
    this.tooltip = document.getElementById('chatbotTooltip');
    this.abierto = false;
    this.saludado = false;

    // ── Base de conocimiento del negocio ──────────────────────
    this.kb = [
      // CATEGORÍAS / TIPOS DE PRODUCTO
      {
        claves: ['anillo', 'anillos', 'sortija'],
        respuesta: () => {
          const items = products.filter(p => p.category === 'Anillos');
          if (items.length === 0) return '💍 Pronto tendremos anillos disponibles. Escríbenos por WhatsApp y te avisamos cuando lleguen.';
          const lista = items.slice(0, 3).map(p => `• *${p.name}* — ${(p.price / 100).toFixed(2)} Q${p.discount ? ` *(${p.discount}% DESC)*` : ''}`).join('\n');
          return `💍 Tenemos ${items.length} anillos en nuestra colección:\n${lista}\n\n¿Te gustaría saber más de alguno?`;
        }
      },
      {
        claves: ['collar', 'collares', 'cadena', 'cadenas', 'colgante'],
        respuesta: () => {
          const items = products.filter(p => p.category === 'Collares');
          if (items.length === 0) return '📿 Pronto tendremos collares disponibles. ¡Escríbenos!';
          const lista = items.slice(0, 3).map(p => `• *${p.name}* — ${(p.price / 100).toFixed(2)} Q${p.discount ? ` *(${p.discount}% DESC)*` : ''}`).join('\n');
          return `📿 Tenemos ${items.length} collares disponibles:\n${lista}\n\n¿Te llama la atención alguno?`;
        }
      },
      {
        claves: ['pulsera', 'pulseras', 'brazalete', 'brazaletes'],
        respuesta: () => {
          const items = products.filter(p => p.category === 'Pulseras');
          if (items.length === 0) return '⌚ Pronto tendremos pulseras disponibles. ¡Escríbenos!';
          const lista = items.slice(0, 3).map(p => `• *${p.name}* — ${(p.price / 100).toFixed(2)} Q${p.discount ? ` *(${p.discount}% DESC)*` : ''}`).join('\n');
          return `⌚ Tenemos ${items.length} pulseras en stock:\n${lista}\n\n¿Te gustaría alguna en especial?`;
        }
      },
      {
        claves: ['arete', 'aretes', 'aro', 'aros', 'pendiente', 'pendientes'],
        respuesta: () => {
          const items = products.filter(p => p.category === 'Aretes');
          if (items.length === 0) return '✨ Pronto tendremos aretes disponibles. ¡Escríbenos!';
          const lista = items.slice(0, 3).map(p => `• *${p.name}* — ${(p.price / 100).toFixed(2)} Q${p.discount ? ` *(${p.discount}% DESC)*` : ''}`).join('\n');
          return `✨ Tenemos ${items.length} modelos de aretes:\n${lista}\n\n¿Alguno te llamó la atención?`;
        }
      },
      // PRECIOS
      {
        claves: ['precio', 'precios', 'cuanto', 'cuánto', 'cuesta', 'cuestan', 'vale', 'valen', 'costo'],
        respuesta: () => {
          if (products.length === 0) return '💰 Nuestros precios varían según la pieza. Escríbenos por WhatsApp y te damos el detalle completo.';
          const sorted = [...products].sort((a, b) => a.price - b.price);
          const min = (sorted[0].price / 100).toFixed(2);
          const max = (sorted[sorted.length - 1].price / 100).toFixed(2);
          return `💰 Nuestros precios van desde *${min} Q* hasta *${max} Q*, dependiendo de la pieza y el diseño.\n\n¿Tienes algún presupuesto en mente? Con gusto te recomendamos algo ideal para ti 😊`;
        }
      },
      // DESCUENTOS / OFERTAS
      {
        claves: ['descuento', 'descuentos', 'oferta', 'ofertas', 'rebaja', 'rebajas', 'promo', 'promocion', 'promoción'],
        respuesta: () => {
          const items = products.filter(p => p.discount && p.discount > 0);
          if (items.length === 0) return '🏷️ Por el momento no tenemos piezas en oferta, pero puedes explorar toda nuestra colección. ¡Hay opciones muy bonitas!';
          const lista = items.map(p => {
            const orig = (p.price / 100).toFixed(2);
            const final = (Math.round(p.price * (1 - p.discount / 100)) / 100).toFixed(2);
            return `• *${p.name}* — ~~${orig} Q~~ → *${final} Q* (${p.discount}% OFF)`;
          }).join('\n');
          return `🏷️ ¡Tenemos ${items.length} pieza${items.length > 1 ? 's' : ''} en oferta ahora mismo!\n\n${lista}\n\n¿Te interesa alguna?`;
        }
      },
      // PLATA / GARANTÍA / MATERIAL
      {
        claves: ['plata', 'garantia', 'garantía', 'material', 'autent', 'original', 'real', 'legitima', 'legítima', 'calidad'],
        respuesta: () => '✅ Todas nuestras piezas son de *plata garantizada*. Trabajamos con proveedores y artesanos certificados de Quetzaltenango. Si tienes cualquier duda sobre una pieza específica, con gusto te enviamos más detalles por WhatsApp.'
      },
      // ENVÍOS
      {
        claves: ['envio', 'envío', 'envios', 'envíos', 'entrega', 'despacho', 'despachan', 'mandan', 'llega'],
        respuesta: () => '🚚 Sí, hacemos *envíos a toda Guatemala*. Coordinamos la entrega directamente por WhatsApp. Los tiempos y costos de envío dependen de tu ubicación. ¿A qué departamento necesitarías el envío?'
      },
      // PEDIDO / COMPRA
      {
        claves: ['pedido', 'pedir', 'comprar', 'compra', 'quiero', 'llevar', 'apartar', 'reservar', 'orden'],
        respuesta: () => '🛍️ ¡Qué gusto que quieras una pieza! Para hacer tu pedido:\n\n1️⃣ Agrega las joyas que quieras al carrito (botón *"Mi Pedido"* arriba)\n2️⃣ Presiona *"Enviar Pedido por WhatsApp"*\n3️⃣ Coordinamos pago y entrega contigo directamente 😊'
      },
      // PAGO
      {
        claves: ['pago', 'pagar', 'forma de pago', 'transferencia', 'deposito', 'depósito', 'efectivo', 'tarjeta', 'yape', 'tigo', 'banrural'],
        respuesta: () => '💳 Aceptamos *transferencia bancaria*, *depósito* y *efectivo* al momento de la entrega. Para pagos con tarjeta, escríbenos por WhatsApp y te indicamos las opciones disponibles.'
      },
      // REGALO / EMPAQUE
      {
        claves: ['regalo', 'regalos', 'empaque', 'presentacion', 'presentación', 'caja', 'bolsa', 'envoltura'],
        respuesta: () => '🎁 ¡Claro que sí! Todos nuestros pedidos van con un *empaque especial* pensado para regalar. Es perfecto para cumpleaños, aniversarios o cualquier ocasión especial. 💝'
      },
      // UBICACIÓN / TIENDA
      {
        claves: ['ubicacion', 'ubicación', 'donde', 'dónde', 'tienda', 'local', 'dirección', 'direccion', 'quetzaltenango', 'xela'],
        respuesta: () => '📍 Nos encontramos en *Quetzaltenango, Guatemala*. Para coordinar una visita o conocer la dirección exacta, escríbenos por WhatsApp y con gusto te indicamos cómo llegar.'
      },
      // HORARIO
      {
        claves: ['horario', 'hora', 'horas', 'atienden', 'abren', 'cierran', 'disponible'],
        respuesta: () => '🕐 Respondemos por WhatsApp de *lunes a sábado, de 9:00 AM a 7:00 PM*. ¡Escríbenos y te atendemos con mucho gusto!'
      },
      // WHATSAPP / CONTACTO
      {
        claves: ['whatsapp', 'contacto', 'telefono', 'teléfono', 'llamar', 'escribir', 'numero', 'número', 'comunicar'],
        respuesta: () => `📱 Puedes escribirnos directamente por WhatsApp al número *+502 5887 9952*. ¡Respondemos rápido! También puedes hacer tu pedido desde aquí y enviarlo directo al chat.`
      },
      // HOLA / SALUDO
      {
        claves: ['hola', 'buenas', 'buenos', 'buen dia', 'buen día', 'buenas tardes', 'buenas noches', 'hey', 'hi'],
        respuesta: () => '¡Hola! 👋 Bienvenida a *Lágrimas de Plata*. Soy tu asistente virtual y puedo ayudarte con precios, catálogo, envíos y más. ¿En qué te puedo ayudar hoy?'
      },
      // GRACIAS
      {
        claves: ['gracias', 'muchas gracias', 'thank', 'perfecto', 'excelente', 'bien', 'genial', 'ok', 'okay'],
        respuesta: () => '¡Con mucho gusto! 💍 Si tienes más preguntas o quieres hacer tu pedido, aquí estoy. También puedes escribirnos directamente por WhatsApp 😊'
      },
    ];

    // Chips de acceso rápido (se muestran al inicio)
    this.chipsIniciales = [
      { texto: '💍 Ver anillos', msg: 'Anillos' },
      { texto: '📿 Ver collares', msg: 'Collares' },
      { texto: '✨ Ver aretes', msg: 'Aretes' },
      { texto: '⌚ Ver pulseras', msg: 'Pulseras' },
      { texto: '🏷️ Ofertas', msg: 'Ofertas' },
      { texto: '💰 Precios', msg: '¿Cuánto cuestan las joyas?' },
      { texto: '🚚 Envíos', msg: 'Hacen envíos' },
      { texto: '🎁 Empaque regalo', msg: 'Hacen paquete de regalo' },
      { texto: '💬 Hablar con vendedora', msg: 'whatsapp' },
    ];

    this._inicializar();
  }

  // ── Métodos privados ──────────────────────────────────────

  _inicializar() {
    // Ocultar tooltip tras 4s
    setTimeout(() => {
      if (this.tooltip) this.tooltip.style.display = 'none';
    }, 4000);

    // Abrir/cerrar ventana
    this.btnAbrir.addEventListener('click', () => this._toggleChat());
    this.btnCerrar.addEventListener('click', () => this._cerrar());

    // Enviar con botón
    this.btnEnviar.addEventListener('click', () => this._enviarMensajeUsuario());

    // Enviar con Enter
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._enviarMensajeUsuario();
    });
  }

  _toggleChat() {
    this.abierto ? this._cerrar() : this._abrir();
  }

  _abrir() {
    this.abierto = true;
    this.ventana.classList.remove('d-none');
    this.tooltip.style.display = 'none';
    if (!this.saludado) {
      this.saludado = true;
      setTimeout(() => {
        const conDesc = products.filter(p => p.discount > 0).length;
        this._agregarBurbuja('bot', `¡Hola! 👋 Bienvenida a *Lágrimas de Plata*. Soy *Plata*, tu asistente virtual.${conDesc > 0 ? `\n\n🏷️ ¡Hoy tenemos *${conDesc} joyas en oferta*!` : ''}`);
        setTimeout(() => {
          this._agregarBurbuja('bot', `Puedo mostrarte nuestro catálogo completo, precios, ofertas y más. ¿En qué te puedo ayudar?`, this.chipsIniciales);
        }, 700);
      }, 300);
    }
    this.input.focus();
  }

  _cerrar() {
    this.abierto = false;
    this.ventana.classList.add('d-none');
  }

  _agregarBurbuja(tipo, texto, chips = []) {
    // Convertir *texto* en <b>texto</b> y saltos de línea
    const html = texto
      .replace(/\*(.*?)\*/g, '<b>$1</b>')
      .replace(/~~(.*?)~~/g, '<s>$1</s>')
      .replace(/\n/g, '<br>');

    const burbuja = document.createElement('div');
    burbuja.className = `chat-bubble ${tipo}`;
    burbuja.innerHTML = html;
    this.mensajes.appendChild(burbuja);

    // Chips de respuesta rápida
    if (chips.length > 0) {
      const chipsEl = document.createElement('div');
      chipsEl.className = 'chat-chips';
      chips.forEach(chip => {
        const btn = document.createElement('button');
        btn.className = 'chat-chip';
        btn.textContent = chip.texto;
        btn.addEventListener('click', () => {
          chipsEl.remove();
          this._procesarMensaje(chip.msg);
        });
        chipsEl.appendChild(btn);
      });
      this.mensajes.appendChild(chipsEl);
    }

    this._scrollAbajo();
  }

  _mostrarEscribiendo() {
    const typing = document.createElement('div');
    typing.className = 'chat-typing';
    typing.id = 'chatTyping';
    typing.innerHTML = '<span></span><span></span><span></span>';
    this.mensajes.appendChild(typing);
    this._scrollAbajo();
    return typing;
  }

  _scrollAbajo() {
    this.mensajes.scrollTop = this.mensajes.scrollHeight;
  }

  _enviarMensajeUsuario() {
    const texto = this.input.value.trim();
    if (!texto) return;
    this.input.value = '';
    this._procesarMensaje(texto);
  }

  _procesarMensaje(texto) {
    // Manejar acción especial de WhatsApp sin mostrar burbuja de usuario
    if (texto === '__open_whatsapp__') {
      openBusinessWhatsApp('Hola, me interesa conocer mas sobre sus joyas de Lagrimas de Plata');
      this._agregarBurbuja('bot', `✅ ¡Abriendo WhatsApp! Si no se abrió, el número es *+502 5887 9952* 😊`);
      return;
    }

    // Mostrar burbuja del usuario
    this._agregarBurbuja('user', texto);

    // Animación "escribiendo..."
    const typing = this._mostrarEscribiendo();

    // Calcular respuesta
    setTimeout(() => {
      typing.remove();
      const respuesta = this._buscarRespuesta(texto);
      this._agregarBurbuja('bot', respuesta.texto, respuesta.chips || []);
    }, 600 + Math.random() * 300);
  }

  _buscarRespuesta(texto) {
    const norm = texto.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!.,;:]/g, '').trim();

    const WA_LINK_TEXT = `💬 *Escríbenos directamente:* WhatsApp +502 5887 9952`;

    // ── 1. BÚSQUEDA DIRECTA DE PRODUCTO POR NOMBRE/DESCRIPCIÓN ──
    // Buscar coincidencias en nombre y descripción del catálogo real
    const coincidencias = products.filter(p => {
      const pNorm = (p.name + ' ' + p.description).toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      // Buscar cada palabra clave del mensaje en el producto
      const palabras = norm.split(/\s+/).filter(w => w.length > 2);
      return palabras.some(w => pNorm.includes(w));
    });

    // Si hay coincidencia exacta de producto
    if (coincidencias.length === 1) {
      const p = coincidencias[0];
      const precioOrig = (p.price / 100).toFixed(2);
      const precioFinal = p.discount
        ? (Math.round(p.price * (1 - p.discount / 100)) / 100).toFixed(2)
        : precioOrig;
      const descInfo = p.discount > 0
        ? `\n🏷️ *¡Oferta!* Precio original ~~${precioOrig} Q~~ → *${precioFinal} Q* (${p.discount}% de descuento)`
        : `\n💰 Precio: *${precioFinal} Q*`;
      return {
        texto: `💍 *${p.name}*\n${p.description}${descInfo}\n📂 Categoría: ${p.category}\n\n¿Deseas agregarla a tu pedido o tienes otra pregunta?`,
        chips: [
          { texto: '🛒 Agregar al pedido', msg: `agregar ${p.name}` },
          { texto: '💬 Hablar con vendedora', msg: 'whatsapp' },
          { texto: '🔙 Ver más joyas', msg: p.category }
        ]
      };
    }

    // Si hay varias coincidencias, mostrar lista
    if (coincidencias.length > 1 && coincidencias.length < 6) {
      const lista = coincidencias.map(p => {
        const pf = p.discount
          ? (Math.round(p.price * (1 - p.discount / 100)) / 100).toFixed(2)
          : (p.price / 100).toFixed(2);
        return `• *${p.name}* — *${pf} Q*${p.discount > 0 ? ` (${p.discount}% OFF 🏷️)` : ''}`;
      }).join('\n');
      return {
        texto: `Encontré *${coincidencias.length} joyas* que pueden interesarte:\n\n${lista}\n\n¿Quieres saber más detalles de alguna en específico?`,
        chips: coincidencias.slice(0, 3).map(p => ({ texto: `💍 ${p.name.split(' ').slice(0,3).join(' ')}`, msg: p.name }))
      };
    }

    // ── 2. BASE DE CONOCIMIENTO POR INTENCIÓN ──
    // Definir intentos con scoring para mayor precisión
    const intentos = [

      // AGREGAR AL CARRITO
      {
        score: (n) => {
          if ((n.includes('agregar') || n.includes('quiero') || n.includes('añadir') || n.includes('llevo')) && coincidencias.length > 0) return 10;
          return 0;
        },
        respuesta: () => {
          if (coincidencias.length > 0) {
            const p = coincidencias[0];
            return { texto: `Para agregar *${p.name}* a tu pedido, usa el botón *"Añadir al Pedido"* en la tarjeta del producto en nuestra colección, o dinos cuál es tu joya favorita y te ayudamos. 🛍️` };
          }
          return null;
        }
      },

      // CATEGORÍA: ANILLOS
      {
        score: (n) => ['anillo','anillos','sortija','argolla'].some(c => n.includes(c)) ? 9 : 0,
        respuesta: () => {
          const items = products.filter(p => p.category === 'Anillos');
          if (!items.length) return { texto: '💍 Pronto tendremos anillos disponibles. ¡Escríbenos por WhatsApp!' };
          const lista = items.map(p => {
            const pf = p.discount ? (Math.round(p.price*(1-p.discount/100))/100).toFixed(2) : (p.price/100).toFixed(2);
            return `• *${p.name}* — *${pf} Q*${p.discount > 0 ? ` 🏷️ ${p.discount}% OFF` : ''}`;
          }).join('\n');
          return {
            texto: `💍 Tenemos *${items.length} anillos* disponibles:\n\n${lista}\n\n¿Cuál te llama la atención?`,
            chips: items.slice(0,3).map(p => ({ texto: p.name.split(' ').slice(0,3).join(' '), msg: p.name }))
          };
        }
      },

      // CATEGORÍA: COLLARES
      {
        score: (n) => ['collar','collares','cadena','cadenas','colgante','colgantes'].some(c => n.includes(c)) ? 9 : 0,
        respuesta: () => {
          const items = products.filter(p => p.category === 'Collares');
          if (!items.length) return { texto: '📿 Pronto tendremos collares disponibles. ¡Escríbenos!' };
          const lista = items.map(p => {
            const pf = p.discount ? (Math.round(p.price*(1-p.discount/100))/100).toFixed(2) : (p.price/100).toFixed(2);
            return `• *${p.name}* — *${pf} Q*${p.discount > 0 ? ` 🏷️ ${p.discount}% OFF` : ''}`;
          }).join('\n');
          return {
            texto: `📿 Tenemos *${items.length} collares* disponibles:\n\n${lista}\n\n¿Te llama la atención alguno?`,
            chips: items.slice(0,3).map(p => ({ texto: p.name.split(' ').slice(0,3).join(' '), msg: p.name }))
          };
        }
      },

      // CATEGORÍA: PULSERAS
      {
        score: (n) => ['pulsera','pulseras','brazalete','brazaletes'].some(c => n.includes(c)) ? 9 : 0,
        respuesta: () => {
          const items = products.filter(p => p.category === 'Pulseras');
          if (!items.length) return { texto: '⌚ Pronto tendremos pulseras disponibles. ¡Escríbenos!' };
          const lista = items.map(p => {
            const pf = p.discount ? (Math.round(p.price*(1-p.discount/100))/100).toFixed(2) : (p.price/100).toFixed(2);
            return `• *${p.name}* — *${pf} Q*${p.discount > 0 ? ` 🏷️ ${p.discount}% OFF` : ''}`;
          }).join('\n');
          return {
            texto: `⌚ Tenemos *${items.length} pulseras* disponibles:\n\n${lista}\n\n¿Alguna te gustó?`,
            chips: items.slice(0,3).map(p => ({ texto: p.name.split(' ').slice(0,3).join(' '), msg: p.name }))
          };
        }
      },

      // CATEGORÍA: ARETES
      {
        score: (n) => ['arete','aretes','aro','aros','pendiente','pendientes','topos'].some(c => n.includes(c)) ? 9 : 0,
        respuesta: () => {
          const items = products.filter(p => p.category === 'Aretes');
          if (!items.length) return { texto: '✨ Pronto tendremos aretes disponibles. ¡Escríbenos!' };
          const lista = items.map(p => {
            const pf = p.discount ? (Math.round(p.price*(1-p.discount/100))/100).toFixed(2) : (p.price/100).toFixed(2);
            return `• *${p.name}* — *${pf} Q*${p.discount > 0 ? ` 🏷️ ${p.discount}% OFF` : ''}`;
          }).join('\n');
          return {
            texto: `✨ Tenemos *${items.length} modelos de aretes*:\n\n${lista}\n\n¿Alguno te llamó la atención?`,
            chips: items.slice(0,3).map(p => ({ texto: p.name.split(' ').slice(0,3).join(' '), msg: p.name }))
          };
        }
      },

      // OFERTAS / DESCUENTOS
      {
        score: (n) => ['oferta','ofertas','descuento','descuentos','rebaja','rebajas','promo','promocion','barato','baratos','mas barato','economico'].some(c => n.includes(c)) ? 9 : 0,
        respuesta: () => {
          const items = products.filter(p => p.discount && p.discount > 0);
          if (!items.length) return { texto: '🏷️ Por el momento no hay piezas en oferta, ¡pero toda nuestra colección tiene precios muy accesibles!', chips: [{ texto: '💍 Ver toda la colección', msg: 'que joyas tienen' }] };
          const lista = items.map(p => {
            const orig = (p.price/100).toFixed(2);
            const final = (Math.round(p.price*(1-p.discount/100))/100).toFixed(2);
            const ahorro = ((p.price - Math.round(p.price*(1-p.discount/100)))/100).toFixed(2);
            return `• *${p.name}* ~~${orig} Q~~ → *${final} Q* (-${p.discount}%, ahorras *${ahorro} Q*)`;
          }).join('\n');
          return {
            texto: `🏷️ ¡Tenemos *${items.length} piezas en oferta* ahora mismo!\n\n${lista}\n\n¿Te interesa alguna?`,
            chips: items.slice(0,3).map(p => ({ texto: `💍 ${p.name.split(' ').slice(0,3).join(' ')}`, msg: p.name }))
          };
        }
      },

      // PRECIO / RANGO
      {
        score: (n) => ['precio','precios','cuanto','cuesta','cuestan','vale','valen','costo','costos','mas barato','economico','asequible'].some(c => n.includes(c)) ? 8 : 0,
        respuesta: () => {
          if (!products.length) return { texto: '💰 Contáctanos por WhatsApp para conocer precios.' };
          const sorted = [...products].sort((a,b) => a.price - b.price);
          const min = (sorted[0].price/100).toFixed(2);
          const max = (sorted[sorted.length-1].price/100).toFixed(2);
          // Mostrar las 3 más económicas
          const economicas = sorted.slice(0,3).map(p => {
            const pf = p.discount ? (Math.round(p.price*(1-p.discount/100))/100).toFixed(2) : (p.price/100).toFixed(2);
            return `• *${p.name}* — *${pf} Q*${p.discount > 0 ? ` 🏷️` : ''}`;
          }).join('\n');
          return {
            texto: `💰 Nuestros precios van de *${min} Q* a *${max} Q*.\n\nLas opciones más accesibles:\n${economicas}\n\n¿Tienes un presupuesto en mente? Te recomiendo la joya ideal 😊`,
            chips: [
              { texto: '🏷️ Ver ofertas', msg: 'Ofertas' },
              { texto: '💍 Ver anillos', msg: 'Anillos' },
              { texto: '📿 Ver collares', msg: 'Collares' }
            ]
          };
        }
      },

      // TODO EL CATÁLOGO / QUÉ TIENEN
      {
        score: (n) => ['catalogo','que tienen','que joyas','que venden','todo','coleccion','ver todo','disponibles','que hay','muestrame'].some(c => n.includes(c)) ? 8 : 0,
        respuesta: () => {
          const total = products.length;
          const conDesc = products.filter(p => p.discount > 0).length;
          const cats = [...new Set(products.map(p => p.category))];
          return {
            texto: `🛍️ Tenemos *${total} joyas* en nuestro catálogo:\n\n${cats.map(c => {
              const count = products.filter(p => p.category === c).length;
              return `• *${c}*: ${count} pieza${count > 1 ? 's' : ''}`;
            }).join('\n')}\n\n🏷️ *${conDesc} piezas tienen descuento activo.*\n\n¿Qué categoría te interesa?`,
            chips: cats.map(c => ({ texto: `${c === 'Anillos' ? '💍' : c === 'Collares' ? '📿' : c === 'Pulseras' ? '⌚' : '✨'} ${c}`, msg: c }))
          };
        }
      },

      // PLATA / GARANTÍA / MATERIAL
      {
        score: (n) => ['plata','garantia','material','autent','original','legitima','calidad','925','pura','genuina'].some(c => n.includes(c)) ? 8 : 0,
        respuesta: () => ({
          texto: `✅ *¡Sí, es plata garantizada!*\n\nTodas nuestras piezas son de plata auténtica, verificadas antes de entregarse. Trabajamos con artesanos certificados de Quetzaltenango.\n\nSi quieres ver el certificado de una pieza específica, escríbenos por WhatsApp. 😊`,
          chips: [{ texto: '💬 Ver certificado por WA', msg: 'whatsapp' }]
        })
      },

      // ENVÍOS
      {
        score: (n) => ['envio','envios','entrega','despacho','mandan','llega','enviar','domicilio','departamento','municipio'].some(c => n.includes(c)) ? 8 : 0,
        respuesta: () => ({
          texto: `🚚 *Sí, hacemos envíos a toda Guatemala.*\n\nCoordinamos el envío directamente por WhatsApp. Los tiempos y costos dependen de tu departamento.\n\n¿Desde qué departamento nos escribes?`,
          chips: [
            { texto: '💬 Coordinar envío por WA', msg: 'whatsapp' },
            { texto: '📍 Ver ubicación', msg: 'ubicacion' }
          ]
        })
      },

      // PEDIDO / COMPRA / CÓMO COMPRAR
      {
        score: (n) => ['pedido','pedir','comprar','compra','llevar','apartar','reservar','orden','como compro','como hago'].some(c => n.includes(c)) ? 8 : 0,
        respuesta: () => ({
          texto: `🛍️ ¡Es muy fácil hacer tu pedido!\n\n1️⃣ Agrega las joyas que quieras con el botón *"Añadir al Pedido"*\n2️⃣ Abre tu carrito con el botón *"Mi Pedido"* arriba\n3️⃣ Presiona *"Enviar Pedido por WhatsApp"*\n4️⃣ ¡Listo! Coordinamos contigo pago y entrega 😊`,
          chips: [
            { texto: '🏷️ Ver ofertas', msg: 'Ofertas' },
            { texto: '💍 Ver anillos', msg: 'Anillos' },
            { texto: '💬 Hablar con vendedora', msg: 'whatsapp' }
          ]
        })
      },

      // PAGO
      {
        score: (n) => ['pago','pagar','transferencia','deposito','efectivo','tarjeta','tigo','banrural','visa','mastercard','cuenta'].some(c => n.includes(c)) ? 8 : 0,
        respuesta: () => ({
          texto: `💳 *Formas de pago aceptadas:*\n\n• 🏦 Transferencia bancaria\n• 💵 Depósito en cuenta\n• 💴 Efectivo al recibir\n\nPara pagos con tarjeta o más opciones, escríbenos por WhatsApp y te orientamos. 😊`,
          chips: [{ texto: '💬 Preguntar por pago en WA', msg: 'whatsapp' }]
        })
      },

      // REGALO / EMPAQUE
      {
        score: (n) => ['regalo','regalos','empaque','presentacion','caja','bolsa','envoltura','cumpleanos','aniversario'].some(c => n.includes(c)) ? 8 : 0,
        respuesta: () => ({
          texto: `🎁 *¡Claro que sí!*\n\nTodos nuestros pedidos incluyen *empaque especial para regalo*, perfecto para cumpleaños, aniversarios, Día de la Madre o cualquier ocasión especial. 💝\n\n¿Para qué ocasión es el regalo?`,
          chips: [
            { texto: '💍 Ver anillos de regalo', msg: 'Anillos' },
            { texto: '📿 Ver collares de regalo', msg: 'Collares' },
            { texto: '💬 Pedir ayuda por WA', msg: 'whatsapp' }
          ]
        })
      },

      // UBICACIÓN
      {
        score: (n) => ['ubicacion','donde','tienda','local','direccion','quetzaltenango','xela','ciudad'].some(c => n.includes(c)) ? 7 : 0,
        respuesta: () => ({
          texto: `📍 Nos encontramos en *Quetzaltenango, Guatemala* (Xela).\n\nPara coordinar una visita o conocer la dirección exacta, escríbenos por WhatsApp. También hacemos envíos a todo el país. 🚚`,
          chips: [{ texto: '💬 Ver dirección exacta en WA', msg: 'whatsapp' }]
        })
      },

      // HORARIO
      {
        score: (n) => ['horario','hora','horas','atienden','abren','cierran','cuando','disponible'].some(c => n.includes(c)) ? 7 : 0,
        respuesta: () => ({
          texto: `🕐 Respondemos por WhatsApp de *lunes a sábado, 9:00 AM a 7:00 PM*.\n\nFuera de horario también puedes escribirnos y te respondemos en cuanto podamos. 😊`
        })
      },

      // WHATSAPP / CONTACTO
      {
        score: (n) => ['whatsapp','contacto','telefono','llamar','escribir','numero','comunicar','vendedora','asesor'].some(c => n.includes(c)) ? 7 : 0,
        respuesta: () => {
          return {
            texto: `📱 Puedes escribirnos directamente:\n\n*WhatsApp: +502 5887 9952*\n\nO haz clic en el botón de abajo para ir directo al chat. ¡Respondemos rápido! 😊`,
            chips: [{ texto: '💬 Abrir WhatsApp ahora', msg: '__open_whatsapp__' }]
          };
        }
      },

      // SALUDO
      {
        score: (n) => ['hola','buenas','buenos','buen dia','buenas tardes','buenas noches','hey','hi','saludos'].some(c => n.includes(c)) ? 6 : 0,
        respuesta: () => {
          const conDesc = products.filter(p => p.discount > 0).length;
          return {
            texto: `¡Hola! 👋 Bienvenida a *Lágrimas de Plata*. Soy *Plata*, tu asistente virtual.\n\n${conDesc > 0 ? `🏷️ ¡Hoy tenemos *${conDesc} piezas en oferta*!\n\n` : ''}¿En qué puedo ayudarte hoy? Puedo mostrarte nuestro catálogo, precios, ofertas y más.`,
            chips: this.chipsIniciales
          };
        }
      },

      // GRACIAS
      {
        score: (n) => ['gracias','muchas gracias','thank','perfecto','excelente','chevere','genial'].some(c => n.includes(c)) ? 6 : 0,
        respuesta: () => ({
          texto: `¡Con mucho gusto! 💍 Estoy aquí para lo que necesites. Si deseas ver nuestro catálogo o tienes alguna duda, ¡con gusto te ayudo! 😊`,
          chips: [
            { texto: '🛍️ Ver catálogo completo', msg: 'que joyas tienen' },
            { texto: '💬 Hablar con vendedora', msg: 'whatsapp' }
          ]
        })
      },
    ];

    // ── 3. EVALUAR MEJOR INTENTO ──
    let mejorScore = 0;
    let mejorIntento = null;
    for (const intento of intentos) {
      const s = intento.score(norm);
      if (s > mejorScore) {
        mejorScore = s;
        mejorIntento = intento;
      }
    }

    if (mejorScore >= 6 && mejorIntento) {
      const resp = mejorIntento.respuesta();
      if (resp) return resp;
    }

    // ── 4. MANEJAR CHIP ESPECIAL OPEN WHATSAPP ──
    if (norm.includes('__open_whatsapp__')) {
      openBusinessWhatsApp('Hola, me interesa saber mas sobre sus joyas');
      return { texto: `✅ ¡Abriendo WhatsApp! Si no se abrió automáticamente, el número es *+502 5887 9952* 😊` };
    }

    // ── 5. FALLBACK — DERIVAR A WHATSAPP ──
    return {
      texto: `Entiendo tu consulta 😊 Para darte la mejor atención personalizada, te recomiendo escribirnos directamente.\n\n📱 *WhatsApp: +502 5887 9952*\n\nTambién puedo ayudarte con: precios, catálogo, ofertas, envíos y más. ¿Qué necesitas?`,
      chips: [
        { texto: '💬 Ir a WhatsApp', msg: '__open_whatsapp__' },
        { texto: '🏷️ Ver ofertas', msg: 'ofertas' },
        { texto: '🛍️ Ver catálogo', msg: 'que joyas tienen' },
      ]
    };
  }

  // Método público: abrir el chat desde fuera (ej. botones de la página)
  abrir() { this._abrir(); }
}

// ── Instanciar el chatbot ──────────────────────────────────
const chatBot = new ChatBot({
  telefono: '50258879952',
  nombre: 'Lágrimas de Plata'
});

// ── TOAST NOTIFICATION HELPER ──────────────────────────────
function mostrarToast(mensaje, tipo = 'success') {
  const toastEl = document.getElementById('appToast');
  const toastMsg = document.getElementById('toastMessage');
  if (!toastEl || !toastMsg) return;
  toastMsg.textContent = mensaje;
  toastEl.className = `toast align-items-center text-white border-0 rounded-pill shadow bg-${tipo === 'success' ? 'success' : tipo === 'danger' ? 'danger' : 'dark'}`;
  const bsToast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3000 });
  bsToast.show();
}

// ── ADMIN STATISTICS ───────────────────────────────────────
function updateAdminStats() {
  const totalEl = document.getElementById('statTotalProducts');
  const saleEl = document.getElementById('statOnSale');
  const avgEl = document.getElementById('statAvgPrice');
  const cartEl = document.getElementById('statCartItems');
  if (!totalEl) return;
  totalEl.textContent = products.length;
  saleEl.textContent = products.filter(p => p.discount > 0).length;
  const avg = products.length > 0 ? products.reduce((s, p) => s + p.price, 0) / products.length / 100 : 0;
  avgEl.textContent = avg.toFixed(2) + ' Q';
  const cartTotal = cart.reduce((s, c) => s + c.qty, 0);
  cartEl.textContent = cartTotal;
}

// ── ADMIN TABLE SEARCH ─────────────────────────────────────
let adminSearchQuery = '';
function setupAdminSearch() {
  const adminSearchInput = document.getElementById('adminSearchInput');
  if (adminSearchInput) {
    adminSearchInput.value = adminSearchQuery;
    adminSearchInput.addEventListener('input', (e) => {
      adminSearchQuery = e.target.value.toLowerCase().trim();
      renderAdminTableFiltered();
    });
  }
  const exportBtn = document.getElementById('exportCsvBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', exportInventoryCSV);
  }
  // Bind edit modal price calculator
  const editPriceInput = document.getElementById('editPPrice');
  if (editPriceInput) {
    editPriceInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      document.getElementById('editPDecimalPrice').textContent = isNaN(val) || val < 1 ? '0.00 Q' : `${(val/100).toFixed(2)} Q`;
    });
  }
  // Bind edit form submit
  const editForm = document.getElementById('editProductForm');
  if (editForm) {
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = parseInt(document.getElementById('editPId').value);
      const prod = products.find(p => p.id === id);
      if (!prod) return;
      prod.name = document.getElementById('editPName').value.trim();
      prod.description = document.getElementById('editPDesc').value.trim();
      prod.price = parseInt(document.getElementById('editPPrice').value);
      prod.discount = parseInt(document.getElementById('editPDiscount').value) || 0;
      prod.category = document.getElementById('editPCategory').value;
      saveProductsDatabase();
      renderCatalog();
      renderAdminTableFiltered();
      updateAdminStats();
      bootstrap.Modal.getInstance(document.getElementById('editProductModal')).hide();
      mostrarToast('¡Joya actualizada exitosamente!', 'success');
    });
  }
}

function renderAdminTableFiltered() {
  const tbody = document.getElementById('adminProductsTableBody');
  tbody.innerHTML = '';
  const filtered = adminSearchQuery
    ? products.filter(p => p.name.toLowerCase().includes(adminSearchQuery) || p.category.toLowerCase().includes(adminSearchQuery))
    : products;
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted small">${adminSearchQuery ? 'No se encontraron resultados.' : 'Inventario vacío. Añada piezas para comenzar.'}</td></tr>`;
    return;
  }
  filtered.forEach(p => {
    const origEur = p.price / 100;
    const netCents = p.discount ? Math.round(p.price * (1 - p.discount / 100)) : p.price;
    const netEur = netCents / 100;
    const tr = document.createElement('tr');
    tr.id = `admin-row-${p.id}`;
    tr.innerHTML = `
      <td>
        <div class="d-flex align-items-center gap-2">
          <img src="${p.image}" class="admin-table-img" onerror="handleImgError(this)" alt="Preview">
          <div>
            <div class="fw-semibold text-dark small text-truncate" style="max-width:15vw;">${p.name}</div>
            <div class="text-muted" style="font-size:0.75rem;max-width:15vw;overflow-wrap:break-word;">${p.image.startsWith('data:') ? '[imagen local]' : p.image}</div>
          </div>
        </div>
      </td>
      <td><span class="badge bg-secondary">${p.category}</span></td>
      <td>${origEur.toFixed(2)} Q</td>
      <td><span class="badge bg-danger">${p.discount || 0}%</span></td>
      <td class="fw-semibold">${netEur.toFixed(2)} Q</td>
      <td class="text-center">
        <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditProduct(${p.id})" title="Editar">
          <i class="bi bi-pencil-fill"></i>
        </button>
      </td>
      <td class="text-center">
        <button class="btn btn-sm btn-outline-danger btn-delete-item" onclick="deleteProduct(${p.id})" title="Eliminar">
          <i class="bi bi-trash3-fill"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  updateAdminStats();
}

// Override the original renderAdminTable to use the filtered version
const _origRenderAdminTable = renderAdminTable;
renderAdminTable = function () {
  renderAdminTableFiltered();
  updateAdminStats();
};

// ── EDIT PRODUCT ───────────────────────────────────────────
window.openEditProduct = function(id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;
  document.getElementById('editPId').value = prod.id;
  document.getElementById('editPName').value = prod.name;
  document.getElementById('editPDesc').value = prod.description;
  document.getElementById('editPPrice').value = prod.price;
  document.getElementById('editPDecimalPrice').textContent = `${(prod.price/100).toFixed(2)} Q`;
  document.getElementById('editPDiscount').value = prod.discount || 0;
  document.getElementById('editPCategory').value = prod.category;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('editProductModal')).show();
};

// ── EXPORT CSV ─────────────────────────────────────────────
function exportInventoryCSV() {
  const rows = [['ID','Nombre','Descripción','Categoría','Precio (Q)','Descuento (%)','Precio Final (Q)']];
  products.forEach(p => {
    const orig = (p.price/100).toFixed(2);
    const final = p.discount ? (Math.round(p.price*(1-p.discount/100))/100).toFixed(2) : orig;
    rows.push([p.id, `"${p.name}"`, `"${p.description}"`, p.category, orig, p.discount||0, final]);
  });
  const csvContent = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob(['\uFEFF'+csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lagrimas-inventario-${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  mostrarToast('Inventario exportado como CSV', 'success');
}

// ── SWITCH ADMIN TABS ──────────────────────────────────────
window.switchAdminTab = function(tab) {
  document.getElementById('tab-productos').style.display = tab === 'productos' ? '' : 'none';
  document.getElementById('tab-pedidos').style.display = tab === 'pedidos' ? '' : 'none';
  document.getElementById('tab-productos-btn').className = `btn btn-sm ${tab === 'productos' ? 'btn-dark active' : 'btn-outline-dark'}`;
  document.getElementById('tab-pedidos-btn').className = `btn btn-sm ${tab === 'pedidos' ? 'btn-dark active' : 'btn-outline-dark'}`;
  if (tab === 'pedidos') renderOrdersList();
};

// ── ORDERS MANAGEMENT ─────────────────────────────────────
let orders = [];

function initOrdersData() {
  const stored = localStorage.getItem('lagrimas_pedidos');
  if (stored) {
    try { orders = JSON.parse(stored) || []; } catch(e) { orders = []; }
  }
}
function saveOrdersData() {
  localStorage.setItem('lagrimas_pedidos', JSON.stringify(orders));
}
initOrdersData();

const STATUS_LABELS = {
  pendiente:  { icon: '⏳', label: 'Pendiente',  color: '#d97706', bg: '#fef3c7' },
  confirmado: { icon: '✅', label: 'Confirmado', color: '#16a34a', bg: '#f0fdf4' },
  enviado:    { icon: '🚚', label: 'Enviado',    color: '#2563eb', bg: '#eff6ff' },
  entregado:  { icon: '📦', label: 'Entregado',  color: '#7c3aed', bg: '#fdf4ff' },
  cancelado:  { icon: '❌', label: 'Cancelado',  color: '#dc2626', bg: '#fef2f2' },
};

function setupOrdersTab() {
  const saveBtn = document.getElementById('saveOrderBtn');
  if (saveBtn && !saveBtn._bound) {
    saveBtn._bound = true;
    saveBtn.addEventListener('click', () => {
      const client = document.getElementById('orderClient').value.trim();
      const phone  = document.getElementById('orderPhone').value.trim();
      const desc   = document.getElementById('orderDesc').value.trim();
      const total  = parseFloat(document.getElementById('orderTotal').value) || 0;
      const status = document.getElementById('orderStatus').value;
      if (!client || !desc) { mostrarToast('Por favor completa cliente y descripción.', 'danger'); return; }
      const order = {
        id: Date.now(),
        client, phone, desc, total, status,
        date: new Date().toLocaleDateString('es-GT', { day:'2-digit', month:'2-digit', year:'numeric' }),
        time: new Date().toLocaleTimeString('es-GT', { hour:'2-digit', minute:'2-digit' })
      };
      orders.unshift(order);
      saveOrdersData();
      renderOrdersList();
      updatePedidosBadge();
      // Reset form
      ['orderClient','orderPhone','orderDesc','orderTotal'].forEach(id => document.getElementById(id).value = '');
      document.getElementById('orderStatus').value = 'pendiente';
      mostrarToast('¡Pedido registrado exitosamente!', 'success');
    });
  }

  const filterSelect = document.getElementById('orderFilterStatus');
  if (filterSelect && !filterSelect._bound) {
    filterSelect._bound = true;
    filterSelect.addEventListener('change', renderOrdersList);
  }

  const clearBtn = document.getElementById('clearOrdersBtn');
  if (clearBtn && !clearBtn._bound) {
    clearBtn._bound = true;
    clearBtn.addEventListener('click', () => {
      if (!confirm('¿Limpiar pedidos entregados y cancelados?')) return;
      orders = orders.filter(o => o.status !== 'entregado' && o.status !== 'cancelado');
      saveOrdersData();
      renderOrdersList();
      updatePedidosBadge();
      mostrarToast('Pedidos completados eliminados.', 'success');
    });
  }
}

function renderOrdersList() {
  const container = document.getElementById('ordersListContainer');
  const emptyMsg  = document.getElementById('ordersEmptyMsg');
  const filter    = document.getElementById('orderFilterStatus') ? document.getElementById('orderFilterStatus').value : 'todos';
  if (!container) return;

  const filtered = filter === 'todos' ? orders : orders.filter(o => o.status === filter);

  if (filtered.length === 0) {
    container.innerHTML = `<div class="text-center py-5 text-muted"><i class="bi bi-inbox display-5 d-block mb-2"></i><span class="small">No hay pedidos${filter !== 'todos' ? ' con este estado' : ''} aún.</span></div>`;
    return;
  }

  container.innerHTML = filtered.map(o => {
    const st = STATUS_LABELS[o.status] || STATUS_LABELS.pendiente;
    const phoneLink = o.phone ? `<a href="${buildWhatsAppUrl(o.phone, '')}" target="_blank" rel="noopener" class="text-success small"><i class="bi bi-whatsapp me-1"></i>${o.phone}</a>` : '<span class="text-muted small">—</span>';
    return `
    <div class="p-3 mb-2 rounded-3 d-flex flex-column gap-1 order-card" id="order-${o.id}" style="background:${st.bg};border:1px solid ${st.color}33;">
      <div class="d-flex justify-content-between align-items-start flex-wrap gap-1">
        <div>
          <span class="fw-bold small">${o.client}</span>
          <span class="ms-2 small text-muted">${o.date} ${o.time}</span>
        </div>
        <div class="d-flex align-items-center gap-2">
          <span class="badge rounded-pill" style="background:${st.color};font-size:0.72rem;">${st.icon} ${st.label}</span>
          ${o.total > 0 ? `<span class="fw-bold small" style="color:${st.color};">${o.total.toFixed(2)} Q</span>` : ''}
        </div>
      </div>
      <div class="small text-muted">${o.desc}</div>
      <div class="d-flex align-items-center justify-content-between mt-1 flex-wrap gap-1">
        ${phoneLink}
        <div class="d-flex gap-1">
          ${Object.keys(STATUS_LABELS).filter(s => s !== o.status).map(s =>
            `<button class="btn btn-sm rounded-pill py-0 px-2" style="font-size:0.7rem;background:${STATUS_LABELS[s].bg};color:${STATUS_LABELS[s].color};border:1px solid ${STATUS_LABELS[s].color}44;" onclick="changeOrderStatus(${o.id},'${s}')">${STATUS_LABELS[s].icon}</button>`
          ).join('')}
          <button class="btn btn-sm btn-outline-danger rounded-pill py-0 px-2" style="font-size:0.7rem;" onclick="deleteOrder(${o.id})"><i class="bi bi-trash-fill"></i></button>
        </div>
      </div>
    </div>`;
  }).join('');
}

window.changeOrderStatus = function(id, newStatus) {
  const order = orders.find(o => o.id === id);
  if (!order) return;
  order.status = newStatus;
  saveOrdersData();
  renderOrdersList();
  updatePedidosBadge();
  mostrarToast(`Estado actualizado a: ${STATUS_LABELS[newStatus].label}`, 'success');
};

window.deleteOrder = function(id) {
  if (!confirm('¿Eliminar este pedido del historial?')) return;
  orders = orders.filter(o => o.id !== id);
  saveOrdersData();
  renderOrdersList();
  updatePedidosBadge();
};

function updatePedidosBadge() {
  const badge = document.getElementById('badgePedidosPendientes');
  if (!badge) return;
  const pendientes = orders.filter(o => o.status === 'pendiente' || o.status === 'confirmado').length;
  badge.textContent = pendientes;
  badge.style.display = pendientes > 0 ? 'inline-block' : 'none';
}

// Hook: llamar setupOrdersTab cuando se abre el panel
document.getElementById('adminPane').addEventListener('shown.bs.collapse', () => {
  setupAdminSearch();
  updateAdminStats();
  setupOrdersTab();
  updatePedidosBadge();
});

// Instanciar enrutador
