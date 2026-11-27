// buscador.js
// Filtra productos por nombre, categoría (Caballero/Dama) o talla.
// Requiere tienda.js (renderProductCard).

const CATEGORY_MEN = "Caballero";
const CATEGORY_WOMEN = "Dama";

const allProducts = [
  ...menProducts.map(product => ({ product, label: CATEGORY_MEN })),
  ...womenProducts.map(product => ({ product, label: CATEGORY_WOMEN }))
];

const searchForm = document.querySelector("form[role='search']");
const searchInput = searchForm.querySelector("input");
const sliders = document.querySelectorAll(".products-slider"); // 0 = hombres, 1 = mujeres

searchForm.addEventListener("submit", e => {
  e.preventDefault();
  const query = searchInput.value.trim().toLowerCase();

  const results = allProducts.filter(({ product, label }) =>
    [product.name, label, product.talla].some(text =>
      text.toLowerCase().includes(query)
    )
  );

  // Limpiar ambos carruseles antes de mostrar resultados
  sliders.forEach(slider => slider.replaceChildren());

  results.forEach(({ product, label }) => {
    const target = label === CATEGORY_MEN ? sliders[0] : sliders[1];
    target.appendChild(renderProductCard(product, label));
  });

  if (results.length === 0) {
    sliders[0].innerHTML = '<p class="no-results">No se encontraron productos.</p>';
  }
});
