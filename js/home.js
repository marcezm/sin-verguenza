/* ===== home.js · hero: círculo blanco que crece y revela la foto al hacer scroll ===== */
(()=>{
  document.documentElement.classList.add("js");           // sin JS el hero queda estático
  const hero=document.getElementById("hero");
  if(!hero) return;
  const escenario=hero.querySelector(".hero__escenario");
  const revelado=hero.querySelector(".hero__revelado");

  const R0=32;            // radio inicial del círculo (px)
  const CRECE_HASTA=.7;   // fracción del scroll en que termina de crecer (el resto la foto queda fija)
  const clamp=v=>Math.min(1,Math.max(0,v));
  const suave=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;       // aceleración suave

  function actualizar(){
    const recorrido=hero.offsetHeight-escenario.offsetHeight;
    const p=clamp(-hero.getBoundingClientRect().top/recorrido);        // progreso 0 → 1
    const rMax=Math.hypot(escenario.clientWidth,escenario.clientHeight)/2+2;  // cubre toda la pantalla (se mide el escenario, no la capa)
    const r=R0+(rMax-R0)*suave(clamp(p/CRECE_HASTA));
    revelado.style.setProperty("--r",r+"px");
    revelado.style.setProperty("--foto",clamp((p-.05)/.3));            // la foto aparece dentro del círculo
    hero.style.setProperty("--texto",1-clamp(p/.15));                  // los textos se desvanecen
  }

  let pendiente=false;
  const pedir=()=>{if(!pendiente){pendiente=true;requestAnimationFrame(()=>{pendiente=false;actualizar()})}};
  addEventListener("scroll",pedir,{passive:true});
  addEventListener("resize",pedir);
  actualizar();
})();