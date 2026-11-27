// catalogo.js
// Página de catálogo por género (hombre.html / mujer.html).
// Lee el género desde <body data-categoria="Caballero|Dama">.
// Requiere products.js y tienda.js.

const CATEGORIA = document.body.dataset.categoria;
const products = CATEGORIA === "Caballero" ? menProducts : womenProducts;

const grid = document.getElementById("catalogo-grid");
const countEl = document.getElementById("catalogo-count");
const emptyEl = document.getElementById("catalogo-empty");
const marcaSel = document.getElementById("filtro-marca");
const tallaSel = document.getElementById("filtro-talla");
const precioSel = document.getElementById("filtro-precio");
const ordenSel = document.getElementById("filtro-orden");
const searchForm = document.querySelector("form[role='search']");
const searchInput = searchForm.querySelector("input");

let query = "";

// Rangos de precio en pesos colombianos
const PRICE_FILTERS = {
  todos: () => true,
  hasta160: p => p.price <= 160000,
  medio: p => p.price > 160000 && p.price <= 185000,
  mas185: p => p.price > 185000
};

function fillFilterOptions() {
  const marcas = [...new Set(products.map(getBrand))]
    .sort((a, b) => a.localeCompare(b, "es"));
  const tallas = [...new Set(products.flatMap(getSizes))]
    .sort((a, b) => Number(a) - Number(b));

  marcaSel.innerHTML = '<option value="">Todas las marcas</option>' +
    marcas.map(m => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("");

  tallaSel.innerHTML = '<option value="">Todas las tallas</option>' +
    tallas.map(t => `<option value="${escapeHtml(t)}">EU ${escapeHtml(t)}</option>`).join("");
}

function matchesQuery(product) {
  if (!query) return true;
  return [product.name, getBrand(product), product.talla]
    .some(text => text.toLowerCase().includes(query));
}

function sortProducts(list, orden) {
  switch (orden) {
    case "precio-asc":  return [...list].sort((a, b) => a.price - b.price);
    case "precio-desc": return [...list].sort((a, b) => b.price - a.price);
    case "nombre":      return [...list].sort((a, b) => a.name.localeCompare(b.name, "es"));
    default:            return list; // destacados: orden original de products.js
  }
}

function applyFilters() {
  const filtered = products.filter(p =>
    (marcaSel.value === "" || getBrand(p) === marcaSel.value) &&
    (tallaSel.value === "" || getSizes(p).includes(tallaSel.value)) &&
    PRICE_FILTERS[precioSel.value](p) &&
    matchesQuery(p)
  );

  const list = sortProducts(filtered, ordenSel.value);

  grid.replaceChildren(...list.map(p => renderProductCard(p, CATEGORIA)));
  countEl.textContent = `${list.length} ${list.length === 1 ? "producto" : "productos"}`;
  emptyEl.hidden = list.length > 0;
}

function resetFilters() {
  marcaSel.value = "";
  tallaSel.value = "";
  precioSel.value = "todos";
  ordenSel.value = "destacados";
  query = "";
  searchInput.value = "";
  applyFilters();
}

[marcaSel, tallaSel, precioSel, ordenSel].forEach(sel =>
  sel.addEventListener("change", applyFilters)
);

document.querySelectorAll(".js-reset").forEach(btn =>
  btn.addEventListener("click", resetFilters)
);

// El buscador de la barra filtra este catálogo.
searchForm.addEventListener("submit", e => {
  e.preventDefault();
  query = searchInput.value.trim().toLowerCase();
  applyFilters();
});

fillFilterOptions();
applyFilters();
