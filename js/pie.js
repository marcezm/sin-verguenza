/* Pie de página según wireframe (reemplaza en el inicio el que pone main.js) */
addEventListener("load", () => {
  const pie = document.getElementById("app-footer");
  if (!pie) return;
  const col = (titulo, items) => `<div><h3>${titulo}</h3><ul>${items.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join("")}</ul></div>`;
  pie.innerHTML = `<footer class="pie">
    <div class="pie__fila"><span>SÍGUENOS</span><a href="https://instagram.com/proyectosinverguenzas">Ig: @proyectosinverguenzas</a></div>
    <div class="pie__fila pie__lema"><p>Nada sobre nosotr_s,<br>sin nosotr_s.</p><img src="assets/images/logo-rojo.svg" alt="Sin Vergüenzas"></div>
    <div class="pie__cols">
      ${col("CONOCE", [["Glosario Colaborativo", "glosario.html"], ["Sobre el proyecto", "#"], ["Contacto", "mailto:sin.verguenzas.proyecto@gmail.com"]])}
      ${col("DUDAS", [["Preguntas frecuentes", "#"], ["Sobre el proyecto", "#"], ["Metodología", "#"]])}
      ${col("EXPLORA", [["Imaginarios callejeros", "relatos/entrevistas-callejeras-vol-01/index.html"], ["Escritos Sin Vergüenza", "escritos.html"], ["Contralecturas", "index.html#contralecturas"]])}
      ${col("MÁS INFORMACIÓN", [["www.sial.cl", "https://www.sial.cl"], ["www.fundacionmargen.cl", "https://www.fundacionmargen.cl"], ["www.redtrasex.org", "https://www.redtrasex.org"]])}
    </div>
    <p>Comentarios y colaboraciones, enviar correo a:<br><a href="mailto:sin.verguenzas.proyecto@gmail.com">sin.verguenzas.proyecto@gmail.com</a></p>
  </footer>`;
});