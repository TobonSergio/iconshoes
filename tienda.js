// tienda.js
// Utilidades compartidas por todas las páginas: formato de precios, tallas,
// marcas, tarjetas de producto, galería, guía de tallas, mensajes de WhatsApp y carrito.
// Debe cargarse después de products.js y antes de app.js, buscador.js o catalogo.js.
//
// Campos opcionales que puedes agregar a cualquier producto en products.js:
//   images: ["ruta1.jpg", "ruta2.jpg"]  -> galería con miniaturas (si no existe, usa `image`)
//   estado: "nuevo" | "ultimas" | "agotado" -> etiqueta en la tarjeta (agotado desactiva la compra)

const WHATSAPP_NUMBER = "573103071732";
const CART_STORAGE_KEY = "iconshoes-carrito";

const priceFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
});

function formatPrice(value) {
  return priceFormatter.format(value);
}

// Evita inyectar HTML desde los datos de productos.
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

// "Euro 40 - 41 - 42" -> ["40", "41", "42"]
function getSizes(product) {
  return product.talla
    .replace(/^Euro\s*/i, "")
    .split("-")
    .map(s => s.trim())
    .filter(Boolean);
}

// Marcas conocidas. El nombre del producto empieza con la marca.
const PRODUCT_BRANDS = [
  "New Balance", "Louis Vuitton", "Dolce & Gabbana", "Christian Dior",
  "Alexander McQueen", "Hugo Boss", "Carolina Herrera", "Calvin Klein",
  "Adidas", "Nike", "Jordan", "Lacoste", "Asics", "Reebok", "Skechers",
  "Vans", "Coach", "Converse", "Diesel", "Fila", "Burberry", "Armani", "Gucci"
];

function getBrand(product) {
  const name = product.name.toLowerCase();
  const brand = PRODUCT_BRANDS.find(b => name.startsWith(b.toLowerCase()));
  return brand || product.name;
}

function getImages(product) {
  return Array.isArray(product.images) && product.images.length
    ? product.images
    : [product.image];
}

const ESTADO_LABELS = {
  nuevo: "Nuevo",
  ultimas: "Últimas unidades",
  agotado: "Agotado"
};

function buildWhatsAppLink(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function singleProductMessage(product, size) {
  return [
    "🔥 *Hola!* 👋",
    `Me interesa el tenis *${product.name}* 🏃‍♂️`,
    `💰 Precio: *${formatPrice(product.price)}*`,
    `👟 Talla: *EU ${size}*`,
    "¿Está disponible? 🙏",
    "¡Gracias! 😊"
  ].join("\n");
}

/* ---------------------------------------------------------
   CARRITO
   Se guarda en localStorage. Si el navegador lo bloquea,
   el carrito sigue funcionando solo durante la visita.
   --------------------------------------------------------- */

function loadCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Almacenamiento no disponible: se ignora.
  }
}

let cart = loadCart();

function cartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function cartTotal() {
  return cart.reduce((sum, item) => sum + item.qty * item.price, 0);
}

// Un mismo modelo en distinta talla es una línea distinta del carrito.
function cartKey(product, size) {
  return `${product.name}|${product.image}|${size}`;
}

function addToCart(product, size) {
  const key = cartKey(product, size);
  const existing = cart.find(item => item.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key,
      name: product.name,
      image: product.image,
      size,
      price: product.price,
      qty: 1
    });
  }

  saveCart();
  renderCart();
}

function changeQty(key, delta) {
  const item = cart.find(i => i.key === key);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.key !== key);
  }

  saveCart();
  renderCart();
}

function removeFromCart(key) {
  cart = cart.filter(i => i.key !== key);
  saveCart();
  renderCart();
}

function cartCheckoutMessage() {
  const lines = cart.map(item =>
    `- ${item.name} · EU ${item.size} · x${item.qty} · ${formatPrice(item.price * item.qty)}`
  );

  return [
    "🛍 *Hola!* Quiero comprar:",
    ...lines,
    `💰 *Total: ${formatPrice(cartTotal())}*`,
    "¿Me confirmas disponibilidad? 🙏"
  ].join("\n");
}

function renderCart() {
  const count = cartCount();

  const badge = document.getElementById("cart-count");
  if (badge) {
    badge.textContent = count;
    badge.classList.toggle("is-empty", count === 0);
  }

  const toggle = document.getElementById("cart-toggle");
  if (toggle) {
    toggle.setAttribute("aria-label", `Abrir carrito, ${count} productos`);
  }

  const list = document.getElementById("cart-items");
  const empty = document.getElementById("cart-empty");
  const footer = document.getElementById("cart-footer");
  if (!list) return;

  list.innerHTML = cart.map(item => `
    <li class="cart-item">
      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
      <div class="cart-item-info">
        <h3>${escapeHtml(item.name)}</h3>
        <p class="cart-item-meta">Talla EU ${escapeHtml(item.size)} · ${formatPrice(item.price)}</p>
        <div class="cart-qty">
          <button type="button" data-action="dec" data-key="${escapeHtml(item.key)}" aria-label="Quitar uno">−</button>
          <span aria-live="polite">${item.qty}</span>
          <button type="button" data-action="inc" data-key="${escapeHtml(item.key)}" aria-label="Añadir uno">+</button>
          <button type="button" class="cart-remove" data-action="remove" data-key="${escapeHtml(item.key)}">Eliminar</button>
        </div>
      </div>
    </li>
  `).join("");

  empty.hidden = count > 0;
  footer.hidden = count === 0;
  document.getElementById("cart-total").textContent = formatPrice(cartTotal());
  document.getElementById("cart-checkout").href = buildWhatsAppLink(cartCheckoutMessage());
}

// Delegación de eventos para los botones de cada línea del carrito.
document.getElementById("cart-items")?.addEventListener("click", e => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const key = btn.dataset.key;
  if (btn.dataset.action === "inc") changeQty(key, 1);
  if (btn.dataset.action === "dec") changeQty(key, -1);
  if (btn.dataset.action === "remove") removeFromCart(key);
});

/* ---------------------------------------------------------
   MODALES COMPARTIDOS (galería y guía de tallas)
   Se crean una sola vez, en cualquier página que cargue este archivo.
   --------------------------------------------------------- */

const SIZE_GUIDE_ROWS = [36, 37, 38, 39, 40, 41, 42, 43, 44].map(eu => ({
  eu,
  cm: ((eu - 2) / 1.5).toFixed(1) // fórmula Paris point, orientativa
}));

function ensureModals() {
  if (document.getElementById("galeriaModal")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <div class="modal fade" id="galeriaModal" tabindex="-1" aria-labelledby="galeriaTitle" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title h5" id="galeriaTitle"></h2>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar galería"></button>
          </div>
          <div class="modal-body">
            <div class="zoom-box" id="galeriaZoom">
              <img id="galeriaMain" alt="">
            </div>
            <p class="zoom-hint">Pasa el mouse o toca la foto para acercarla.</p>
            <div class="galeria-thumbs" id="galeriaThumbs"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="guiaModal" tabindex="-1" aria-labelledby="guiaTitle" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title h5" id="guiaTitle">Guía de tallas</h2>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar guía"></button>
          </div>
          <div class="modal-body">
            <table class="table size-guide">
              <thead><tr><th scope="col">Talla EU</th><th scope="col">Largo del pie (cm, aprox.)</th></tr></thead>
              <tbody>
                ${SIZE_GUIDE_ROWS.map(r => `<tr><td>${r.eu}</td><td>${r.cm}</td></tr>`).join("")}
              </tbody>
            </table>
            <p class="size-guide-note">Medida orientativa. Cada marca puede variar, así que si estás entre dos tallas elige la mayor.</p>
          </div>
        </div>
      </div>
    </div>
  `);

  // Zoom: sigue el mouse en escritorio y alterna con toque en móvil.
  const zoomBox = document.getElementById("galeriaZoom");
  const zoomImg = document.getElementById("galeriaMain");

  zoomBox.addEventListener("mousemove", e => {
    const r = zoomBox.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    zoomImg.style.transformOrigin = `${x}% ${y}%`;
    zoomImg.classList.add("is-zoomed");
  });
  zoomBox.addEventListener("mouseleave", () => zoomImg.classList.remove("is-zoomed"));
  zoomBox.addEventListener("click", () => zoomImg.classList.toggle("is-zoomed"));

  // Miniaturas
  document.getElementById("galeriaThumbs").addEventListener("click", e => {
    const btn = e.target.closest("button[data-src]");
    if (!btn) return;
    zoomImg.src = btn.dataset.src;
    zoomImg.classList.remove("is-zoomed");
  });
}

function openGallery(product) {
  ensureModals();
  const images = getImages(product);
  const main = document.getElementById("galeriaMain");

  document.getElementById("galeriaTitle").textContent = product.name;
  main.src = images[0];
  main.alt = `Tenis ${product.name}`;
  main.classList.remove("is-zoomed");

  document.getElementById("galeriaThumbs").innerHTML = images.length > 1
    ? images.map((src, i) => `
        <button type="button" data-src="${escapeHtml(src)}" aria-label="Ver foto ${i + 1}">
          <img src="${escapeHtml(src)}" alt="">
        </button>`).join("")
    : "";

  bootstrap.Modal.getOrCreateInstance(document.getElementById("galeriaModal")).show();
}

/* ---------------------------------------------------------
   TARJETA DE PRODUCTO
   --------------------------------------------------------- */

let cardSeq = 0;

// categoryLabel: "Caballero" o "Dama".
function renderProductCard(product, categoryLabel) {
  cardSeq += 1;
  const selectId = `talla-${cardSeq}`;
  const sizes = getSizes(product);
  const agotado = product.estado === "agotado";
  const badgeText = ESTADO_LABELS[product.estado];

  const card = document.createElement("article");
  card.className = "product-item";
  card.innerHTML = `
    <img src="${escapeHtml(product.image)}" alt="Tenis ${escapeHtml(product.name)}" loading="lazy">
    ${badgeText ? `<span class="product-badge badge-${escapeHtml(product.estado)}">${badgeText}</span>` : ""}
    <div class="product-item-content">
      <h5>${escapeHtml(product.name)}</h5>
      <p>${escapeHtml(categoryLabel)} · ${escapeHtml(product.talla)}</p>
      <span class="product-price">${formatPrice(product.price)}</span>
      <label class="size-label" for="${selectId}">Talla</label>
      <select class="form-select form-select-sm size-select" id="${selectId}" ${agotado ? "disabled" : ""}>
        ${sizes.map(s => `<option value="${escapeHtml(s)}">EU ${escapeHtml(s)}</option>`).join("")}
      </select>
      <div class="card-actions">
        <button type="button" class="btn-add" ${agotado ? "disabled" : ""}>${agotado ? "Agotado" : "Añadir al carrito"}</button>
        <a class="btn-buy" target="_blank" rel="noopener" ${agotado ? "hidden" : ""}>Comprar</a>
        <button type="button" class="btn-gallery">Ver fotos</button>
      </div>
    </div>
  `;

  const select = card.querySelector("select");
  const addBtn = card.querySelector(".btn-add");
  const buyLink = card.querySelector(".btn-buy");
  const galleryBtn = card.querySelector(".btn-gallery");

  const syncBuyLink = () => {
    buyLink.href = buildWhatsAppLink(singleProductMessage(product, select.value));
  };

  select.addEventListener("change", syncBuyLink);
  syncBuyLink();

  addBtn.addEventListener("click", () => {
    addToCart(product, select.value);
    addBtn.textContent = "¡Añadido!";
    addBtn.classList.add("is-added");
    setTimeout(() => {
      addBtn.textContent = "Añadir al carrito";
      addBtn.classList.remove("is-added");
    }, 1200);
  });

  galleryBtn.addEventListener("click", () => openGallery(product));

  return card;
}

renderCart();
