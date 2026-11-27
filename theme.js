// theme.js
// Modo claro / oscuro.
// Se carga en <head> (sin defer) para aplicar el tema antes de pintar la página
// y evitar un parpadeo. Orden de prioridad: elección guardada > preferencia del sistema.

(function () {
  const STORAGE_KEY = "iconshoes-tema";
  const root = document.documentElement;

  function savedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function systemTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  // data-theme es para nuestros estilos; data-bs-theme hace que Bootstrap
  // (modales, panel del carrito, formularios) también cambie de tema.
  function applyTheme(theme) {
    root.dataset.theme = theme;
    root.setAttribute("data-bs-theme", theme);
  }

  applyTheme(savedTheme() || systemTheme());

  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;

    const sync = () => {
      const dark = root.dataset.theme === "dark";
      btn.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
      btn.setAttribute("aria-pressed", String(dark));
      btn.querySelector("i").className = dark ? "bi bi-sun" : "bi bi-moon-stars";
    };

    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Si el almacenamiento está bloqueado, el cambio dura solo esta visita.
      }
      sync();
    });

    sync();
  });
})();
