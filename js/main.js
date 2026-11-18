/* ===== main.js · componentes compartidos (header, menú, footer) ===== */
const PAGINAS=[{href:"index.html",texto:"Inicio"},{href:"entrevistas.html",texto:"Imaginarios callejeros"},{href:"escritos.html",texto:"Escritos sin vergüenza"}];
const Header=(actual)=>`
<header class="header"><div class="contenedor header__barra">
  <a class="logo" href="index.html" aria-label="Inicio"><img src="assets/images/logo-rojo.svg" alt="[SIN]VERGÜENZAS"></a>
  <button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Abrir menú"><span></span><span></span></button>
</div></header>
<nav class="menu" id="menu" aria-label="Principal"><ul>
 ${PAGINAS.map(p=>`<li><a href="${p.href}" ${p.href===actual?'aria-current="page"':""}>${p.texto}</a></li>`).join("")}
</ul></nav>`;
const Footer=()=>`
<footer class="footer"><div class="contenedor">
  <div class="footer__top"><span>síguenos</span><span>@proyectosinverguenzas</span></div>
  <div class="footer__lema"><span>Nada sobre nosotr_s,<br>sin nosotr_s.</span><span class="logo"><img src="assets/images/logo-rojo.svg" alt="[SIN]VERGÜENZAS"></span></div>
  <div class="footer__cols">
    <div><h3>CONOCE</h3><ul><li>Glosario Colaborativo</li><li>Sobre el proyecto</li><li>Contacto</li></ul></div>
    <div><h3>DUDAS</h3><ul><li>Preguntas frecuentes</li><li>Sobre el proyecto</li><li>Metodología</li></ul></div>
  </div>
</div></footer>`;
function initMenu(){
  const b=document.querySelector(".burger"),m=document.getElementById("menu");
  const set=o=>{b.setAttribute("aria-expanded",o);m.classList.toggle("abierto",o);document.body.style.overflow=o?"hidden":""};
  b.addEventListener("click",()=>set(b.getAttribute("aria-expanded")!=="true"));
  document.addEventListener("keydown",e=>e.key==="Escape"&&set(false));
  m.addEventListener("click",e=>e.target.tagName==="A"&&set(false));
}
document.addEventListener("DOMContentLoaded",()=>{
  document.getElementById("app-header").innerHTML=Header(document.body.dataset.pagina);
  document.getElementById("app-footer").innerHTML=Footer();
  initMenu();
});