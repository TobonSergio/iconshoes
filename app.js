// app.js
// Llena los carruseles de productos y conecta sus flechas y el desplazamiento automático.
// Requiere tienda.js (renderProductCard).

document.querySelectorAll(".products-slider").forEach((slider, index) => {
  // El primer carrusel es de hombres y el segundo de mujeres (mismo orden del HTML).
  const isMen = index === 0;
  const sectionProducts = isMen ? menProducts : womenProducts;
  const label = isMen ? "Caballero" : "Dama";

  sectionProducts.forEach(product => {
    slider.appendChild(renderProductCard(product, label));
  });

  // Controles de la sección
  const container = slider.closest(".carousel-section");
  const nextBtn = container.querySelector(".nextBtn");
  const prevBtn = container.querySelector(".prevBtn");

  let SCROLL_AMOUNT = window.innerWidth < 768 ? 280 : 380;

  window.addEventListener("resize", () => {
    SCROLL_AMOUNT = window.innerWidth < 768 ? 280 : 380;
  });

  function scrollNext() {
    if (slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 5) {
      slider.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      slider.scrollBy({ left: SCROLL_AMOUNT, behavior: "smooth" });
    }
  }

  function scrollPrev() {
    slider.scrollBy({ left: -SCROLL_AMOUNT, behavior: "smooth" });
  }

  nextBtn?.addEventListener("click", scrollNext);
  prevBtn?.addEventListener("click", scrollPrev);

  // Desplazamiento automático: se pausa cuando el mouse o el teclado están sobre el carrusel.
  let autoScroll = setInterval(scrollNext, 4000);

  const pause = () => clearInterval(autoScroll);
  const resume = () => {
    clearInterval(autoScroll);
    autoScroll = setInterval(scrollNext, 4000);
  };

  slider.addEventListener("mouseenter", pause);
  slider.addEventListener("mouseleave", resume);
  slider.addEventListener("focusin", pause);
  slider.addEventListener("focusout", resume);
});
