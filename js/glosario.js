/* Glosario: al elegir un concepto se muestra su definición en un panel inferior.
   Las definiciones viven en glosario.html (<article class="glo-def" id="def-...">). */
(() => {
  document.documentElement.classList.add("js");
  const campo = document.getElementById("glo-campo");
  const panel = document.getElementById("glo-panel");
  const cuerpo = document.getElementById("glo-panel-cuerpo");
  if (!campo || !panel || !cuerpo) return;
  const puntos = [...campo.querySelectorAll(".glo-punto")];

  const cerrar = () => {
    panel.hidden = true;
    campo.classList.remove("hay-activo");
    puntos.forEach(p => { p.classList.remove("activo"); p.setAttribute("aria-expanded", "false"); });
  };

  const abrir = (punto) => {
    if (punto.classList.contains("activo")) return cerrar();   // segundo clic = cerrar
    const def = document.getElementById(punto.dataset.def);
    if (!def) return;
    cuerpo.innerHTML = def.innerHTML;
    panel.hidden = false;
    campo.classList.add("hay-activo");
    puntos.forEach(p => {
      const on = p === punto;
      p.classList.toggle("activo", on);
      p.setAttribute("aria-expanded", on);
    });
  };

  puntos.forEach(p => {
    p.setAttribute("aria-expanded", "false");
    p.addEventListener("click", () => abrir(p));
  });
  panel.querySelector(".glo-panel__cerrar").addEventListener("click", cerrar);
  document.addEventListener("keydown", e => e.key === "Escape" && cerrar());
})();
