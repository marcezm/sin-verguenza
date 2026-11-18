/* ===== entrevistas.js · scrollytelling ===== */
document.documentElement.classList.add("js");
document.addEventListener("DOMContentLoaded",()=>{
  const clamp=v=>Math.min(1,Math.max(0,v));

  /* 1. Barra de progreso (fija bajo el header) */
  const barra=document.querySelector(".progreso");
  const progreso=()=>{const h=document.documentElement;
    barra.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+"%"};

  /* 2. Círculos blancos: flotan solos (CSS) + se desplazan y se balancean al hacer scroll */
  const cont=document.querySelector(".ent-puntos"), puntos=[];
  let sem=7; const azar=()=>(sem=(sem*9301+49297)%233280)/233280;   // posiciones siempre iguales
  for(let i=0;i<42;i++){
    const s=document.createElement("span"), c=document.createElement("i");
    s.style.left=(azar()*92)+"%"; s.style.top=(azar()*96)+"%"; s.style.width=(20+azar()*30)+"px";
    c.style.setProperty("--dur",(3+azar()*4.5)+"s");  c.style.setProperty("--ret",(-azar()*8)+"s");
    c.style.setProperty("--dx",((azar()-.5)*150)+"px"); c.style.setProperty("--dy",((azar()-.5)*170)+"px");
    c.style.setProperty("--esc",(.9+azar()*.45));
    s.appendChild(c); cont.appendChild(s);
    puntos.push({s,v:.05+azar()*.5,amp:20+azar()*70,fase:azar()*6.28,k:.6+azar()*1.6});
  }
  // Inercia: al scrollear rápido los círculos se "lanzan" y luego vuelven suavemente
  let inercia=0, yAnt=scrollY;
  const mover=()=>{const y=scrollY; inercia+=((y-yAnt)-inercia)*.18; yAnt=y;
    puntos.forEach(p=>p.s.style.transform=
      `translate(${Math.sin(y*.005+p.fase)*p.amp}px,${-y*p.v-inercia*p.k*6}px)`)};
  const reducido=matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* 3. Escena del círculo: el scroll avanza entre pasos (se muestra uno a la vez) */
  const pin=document.getElementById("ent-pin");
  const pasos=pin?[...pin.querySelectorAll(".ent-paso")]:[];
  const escena=()=>{ if(!pin) return;
    const r=pin.getBoundingClientRect(), total=pin.offsetHeight-pin.firstElementChild.offsetHeight;
    const p=clamp(-r.top/total), i=Math.min(pasos.length-1,Math.floor(p*pasos.length));
    pasos.forEach((el,k)=>el.classList.toggle("activo",k===i&&r.top<innerHeight&&r.bottom>0));
  };

  const sector=document.querySelector(".ent-dato--sector");
  const items=sector?[...sector.querySelectorAll("li[data-comuna]")]:[];
  const mapa=()=>{ if(!sector) return;
    const t=sector.getBoundingClientRect().top, vh=innerHeight;
    const p=clamp((vh*.85-t)/(vh*.5));                 // 0 al entrar por abajo → 1 al llegar a ~35% de la pantalla
    items.forEach((li,k)=>{
      const on=p>k/items.length+.02;
      li.classList.toggle("activa",on);
      const z=document.querySelector(`[data-zona="${li.dataset.comuna}"]`); if(z) z.classList.toggle("activa",on);
    });
  };

  let espera=false;
  const alScroll=()=>{progreso();escena();mapa();if(!reducido)mover()};
  addEventListener("scroll",()=>{if(!espera){espera=true;requestAnimationFrame(()=>{espera=false;alScroll()})}},{passive:true});
  addEventListener("resize",alScroll); alScroll();
  if(!reducido)(function bucle(){ if(Math.abs(inercia)>.05) mover(); else inercia*=0; requestAnimationFrame(bucle)})();

  /* 4. Los textos aparecen uno a uno; los sectores de la lista marcan su zona en el mapa */
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting) return;
    e.target.classList.add("es-visible"); io.unobserve(e.target);
    const id=e.target.dataset.comuna;
    if(id){const z=document.querySelector(`[data-zona="${id}"]`); if(z) z.classList.add("activa");}
  }),{threshold:.25,rootMargin:"0px 0px -12% 0px"});
  document.querySelectorAll(".ent-msg,.ent-nar,.ent-cita,.ent-dato").forEach(el=>io.observe(el));
});