/* ===== main.js · componentes compartidos (header, menú, footer) =====
   Funciona en las páginas del sitio (raíz) y en los relatos (relatos/xxx/).
   - <body data-base="../../">  prefijo de ruta para llegar a la raíz desde un relato.
   - #app-header                header completo del sitio (páginas normales).
   - #app-menu                  solo el panel del menú (relatos, que traen su propia cabecera).
   - Cualquier botón con [data-menu-toggle] (o .burger) abre y cierra el menú. */
const BASE=document.body.dataset.base||"";
const PAGINAS=[{href:"index.html",texto:"Inicio"},{href:"relatos/entrevistas-callejeras-vol-01/index.html",texto:"Imaginarios callejeros"},{href:"escritos.html",texto:"Escritos sin vergüenza"},{href:"glosario.html",texto:"Glosario"}];
const Menu=(actual,solo)=>`
<nav class="menu${solo?" menu--sola":""}" id="menu" aria-label="Principal">
 ${solo?`<button class="menu__cerrar" type="button" data-menu-toggle aria-expanded="false" aria-controls="menu" aria-label="Cerrar menú"><span></span><span></span></button>`:""}
 <ul>
 ${PAGINAS.map(p=>`<li><a href="${BASE+p.href}" ${p.href===actual?'aria-current="page"':""}>${p.texto}</a></li>`).join("")}
 </ul></nav>`;
const Header=(actual)=>`
<header class="header"><div class="contenedor header__barra">
  <a class="logo" href="${BASE}index.html" aria-label="Inicio"><img src="${BASE}assets/images/logo-rojo.svg" alt="[SIN]VERGÜENZAS"></a>
  <button class="burger" data-menu-toggle aria-expanded="false" aria-controls="menu" aria-label="Abrir menú"><span></span><span></span></button>
</div></header>${Menu(actual,false)}`;
const Footer=()=>`
<footer class="footer"><div class="contenedor">
  <div class="footer__top"><span>síguenos</span><span>@proyectosinverguenzas</span></div>
  <div class="footer__lema"><span>Nada sobre nosotr_s,<br>sin nosotr_s.</span><span class="logo"><img src="${BASE}assets/images/logo-rojo.svg" alt="[SIN]VERGÜENZAS"></span></div>
  <div class="footer__cols">
    <div><h3>CONOCE</h3><ul><li><a href="${BASE}glosario.html">Glosario Colaborativo</a></li><li>Sobre el proyecto</li><li>Contacto</li></ul></div>
    <div><h3>DUDAS</h3><ul><li>Preguntas frecuentes</li><li>Sobre el proyecto</li><li>Metodología</li></ul></div>
  </div>
</div></footer>`;
function initMenu(){
  const botones=[...document.querySelectorAll("[data-menu-toggle],.burger")],m=document.getElementById("menu");
  if(!botones.length||!m)return;
  const set=o=>{botones.forEach(b=>b.setAttribute("aria-expanded",o));m.classList.toggle("abierto",o);document.body.style.overflow=o?"hidden":""};
  botones.forEach(b=>b.addEventListener("click",()=>set(!m.classList.contains("abierto"))));
  document.addEventListener("keydown",e=>e.key==="Escape"&&set(false));
  m.addEventListener("click",e=>e.target.tagName==="A"&&set(false));
}
document.addEventListener("DOMContentLoaded",()=>{
  const actual=document.body.dataset.pagina;
  const h=document.getElementById("app-header"),mn=document.getElementById("app-menu"),f=document.getElementById("app-footer");
  if(h)h.innerHTML=Header(actual);
  if(mn)mn.innerHTML=Menu(actual,true);
  if(f)f.innerHTML=Footer();
  initMenu();
});