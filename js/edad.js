/* Verificación de edad del home.
   - Mientras no se confirme, la página no se puede recorrer (overflow:hidden) ni usar con teclado (inert).
   - "Sí" se recuerda solo durante la sesión (sessionStorage); al cerrar la pestaña se vuelve a preguntar.
   - "No" deja el aviso y el sitio queda bloqueado. */
(() => {
  const html = document.documentElement;
  const caja = document.getElementById("edad");
  if (!caja) return;
  const bloqueables = [...document.body.children].filter(el => el !== caja && el.tagName !== "SCRIPT");
  const bloquear = on => bloqueables.forEach(el => on ? el.setAttribute("inert", "") : el.removeAttribute("inert"));

  if (html.classList.contains("edad-pendiente")) {
    bloquear(true);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    scrollTo(0, 0);
    document.getElementById("edad-si").focus();
  }

  document.getElementById("edad-si").addEventListener("click", () => {
    try { sessionStorage.setItem("edad-ok", "1"); } catch (e) {}
    html.classList.remove("edad-pendiente");
    bloquear(false);
    scrollTo(0, 0);
  });
  document.getElementById("edad-no").addEventListener("click", () => {
    document.getElementById("edad-aviso").hidden = false;
    document.getElementById("edad-no").blur();
  });
})();
