/* Cabecera de los relatos: guarda cuánto se ha bajado (máx. 40 px) en la variable CSS --sy,
   para que la hamburguesa fija suba junto con la cabecera y se detenga en la franja de la barra. */
(() => {
  const raiz = document.documentElement;
  let espera = false;
  const poner = () => { raiz.style.setProperty("--sy", Math.min(window.scrollY, 40) + "px"); espera = false; };
  addEventListener("scroll", () => { if (!espera) { espera = true; requestAnimationFrame(poner); } }, { passive: true });
  poner();
})();
