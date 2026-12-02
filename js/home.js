/* ===== home.js · hero: círculo blanco que crece y revela las respuestas (círculos rojos) al hacer scroll ===== */
(()=>{
  document.documentElement.classList.add("js");           // sin JS el hero queda estático
  const hero=document.getElementById("hero");
  if(!hero) return;
  const escenario=hero.querySelector(".hero__escenario");
  const revelado=hero.querySelector(".hero__revelado");

  /* ---------- RESPUESTAS ----------
     Una entrada = un círculo rojo con su etiqueta.
     Reemplaza esta lista por tus respuestas reales (una por persona registrada),
     o llama a  agregarRespuesta("texto")  cada vez que se registre una nueva. */
  const PREGUNTA="¿Si tuvieras que cobrar por sexo, cuánto cobrarías?";
  /* MONTOS DE EJEMPLO: reemplázalos por las respuestas reales (una por persona) */
  const RESPUESTAS=[
    "$10.000","$20.000","$25.000","$30.000","$40.000","$50.000","$60.000","$80.000",
    "$100.000","$120.000","$150.000","$200.000","nada","no cobraría","depende","$35.000"
  ];

  /* Capa que contiene los círculos (se crea sola, no hace falta tocar el HTML) */
  const capa=document.createElement("div");
  capa.className="hero__respuestas";
  capa.setAttribute("aria-hidden","true");
  revelado.appendChild(capa);

  /* La pregunta: aparece (fade in) cuando el círculo blanco ya se abrió, sobre los círculos rojos */
  const pregunta=document.createElement("p");
  pregunta.className="hero__pregunta";
  pregunta.textContent=PREGUNTA;
  escenario.appendChild(pregunta);

  const rnd=(a,b)=>a+Math.random()*(b-a);

  function agregarRespuesta(texto,animar){
    const r=document.createElement("span");
    r.className="resp"+(animar?" resp--nueva":"");
    r.style.left=rnd(2,94)+"%";
    r.style.top=rnd(2,94)+"%";
    r.style.setProperty("--tam",rnd(18,34).toFixed(0)+"px");
    r.style.setProperty("--dx",rnd(-90,90).toFixed(0)+"px");   // recorrido del movimiento lento
    r.style.setProperty("--dy",rnd(-90,90).toFixed(0)+"px");
    r.style.setProperty("--dur",rnd(22,46).toFixed(1)+"s");    // más alto = más lento
    r.style.setProperty("--ret","-"+rnd(0,40).toFixed(1)+"s"); // desfase para que no se muevan juntos
    const i=document.createElement("i");
    const t=document.createElement("em");
    t.textContent=texto;
    r.append(i,t);
    capa.appendChild(r);
  }
  window.agregarRespuesta=t=>agregarRespuesta(t,true);
  /* Se repite la lista para que haya densidad y superposición como en la referencia (ajusta VECES) */
  const VECES=6;
  for(let k=0;k<VECES;k++) RESPUESTAS.forEach(t=>agregarRespuesta(t,false));

  /* ---------- Scroll: círculo que crece ---------- */
  const R0=32;            // radio inicial del círculo (px)
  const CRECE_HASTA=.7;   // fracción del scroll en que termina de crecer (el resto queda fijo)
  const clamp=v=>Math.min(1,Math.max(0,v));
  const suave=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;       // aceleración suave

  function actualizar(){
    const recorrido=hero.offsetHeight-escenario.offsetHeight;
    const p=clamp(-hero.getBoundingClientRect().top/recorrido);        // progreso 0 → 1
    const rMax=Math.hypot(escenario.clientWidth,escenario.clientHeight)/2+2;
    const r=R0+(rMax-R0)*suave(clamp(p/CRECE_HASTA));
    revelado.style.setProperty("--r",r+"px");
    revelado.style.setProperty("--foto",clamp((p-.05)/.3));            // las respuestas aparecen dentro del círculo
    hero.style.setProperty("--texto",1-clamp(p/.15));                  // los textos se desvanecen
    hero.style.setProperty("--pregunta",clamp((p-.2)/.2));             // la pregunta aparece cuando el círculo ya está abierto (ajusta .2 para antes/después)
  }

  let pendiente=false;
  const pedir=()=>{if(!pendiente){pendiente=true;requestAnimationFrame(()=>{pendiente=false;actualizar()})}};
  addEventListener("scroll",pedir,{passive:true});
  addEventListener("resize",pedir);
  actualizar();
})();
