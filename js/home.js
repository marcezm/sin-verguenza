/* js/home.js · círculo que crece con el scroll + respuestas en vivo */
(() => {
  const PREGUNTA = "Si tuvieras que cobrar\npor sexo, ¿cuál sería tu precio?"; // cámbiala por la tuya
  const ARCHIVO = "datos/respuestas.csv"; // ruta del CSV, vista desde index.html
  const COLUMNA = "respuesta";            // título de la columna que se muestra
  const CADA_MS = 3000;   // cada cuánto se buscan respuestas nuevas
  const MAXIMO = 80;      // círculos en pantalla

  // Copia de respaldo: se usa solo si no se puede leer el CSV (ej. al abrir la página con doble clic).
  // Incluye respuestas de prueba: bórralas antes de publicar.
  const RESPALDO = ["gratis", "100clp", "500.000", "Nunca haría algo así de degradante", "$250.000 y si me gusta nomas", "5.000.000 si es feo", "esa pregunta es demasiado privada!!!", "100clp", "gratis", "500.000", "100clp", "gratis", "Nunca haría algo así de degradante", "5.000.000 si es feo", "100clp", "$250.000 y si me gusta nomas", "gratis", "100clp", "500.000", "esa pregunta es demasiado privada!!!", "gratis", "100clp", "Nunca haría algo así de degradante", "100clp", "gratis", "500.000", "100clp", "5.000.000 si es feo", "gratis", "100clp", "$250.000 y si me gusta nomas", "100clp", "gratis", "500.000", "100clp", "gratis", "100clp", "Nunca haría algo así de degradante", "gratis", "100clp", "No tiene precio, pero el arriendo sí", "Depende del cliente, del día y de cuánto deba a fin de mes", "Lo mismo que gano en mi pega, pero trabajando menos horas", "Nunca lo había pensado, ahora me quedé con la duda", "$80.000 la hora, y se paga por adelantado"];

  const hero = document.getElementById("hero");
  if (!hero) return;
  document.documentElement.classList.add("js"); // sin esto el CSS no da recorrido de scroll
  const escenario = hero.querySelector(".hero__escenario");
  const revelado = hero.querySelector(".hero__revelado");

  const campo = document.createElement("div");
  campo.className = "hero__respuestas";
  const pregunta = document.createElement("p");
  pregunta.className = "hero__pregunta";
  pregunta.textContent = PREGUNTA;
  revelado.removeAttribute("aria-hidden");
  revelado.append(campo, pregunta);

  const puntos = [];
  const vistos = new Set();
  let progreso = 0;

  const azar = (min, max) => min + Math.random() * (max - min);
  const limitar = v => Math.min(1, Math.max(0, v));

  function crear({ id, texto }) {
    if (vistos.has(id)) return;
    vistos.add(id);
    const el = document.createElement("span");
    el.className = "resp resp--nueva";
    el.style.left = azar(10, 85) + "%";
    el.style.top = azar(40, 82) + "%";
    el.style.setProperty("--ret", -azar(0, 8) + "s"); // cada uno flota a su propio ritmo
    el.style.setProperty("--tam", 13 + "px");
    el.style.setProperty("--dur", azar(4, 8) + "s");
    el.style.setProperty("--dx", azar(-30, 30) + "px");
    el.style.setProperty("--dy", azar(-30, 30) + "px");
    const circulo = document.createElement("i");
    const etiqueta = document.createElement("em");
    etiqueta.textContent = texto; // textContent: nadie puede inyectar código
    el.append(circulo, etiqueta);
    campo.append(el);
    puntos.push(el);
    if (puntos.length > MAXIMO) puntos.shift().remove();
  }

  // Los puntos van apareciendo a medida que se baja
  function pintar() {
    const recorrido = hero.offsetHeight - escenario.offsetHeight;
    progreso = recorrido > 0 ? limitar((57 - hero.getBoundingClientRect().top) / recorrido) : 1;
    const radioMax = Math.hypot(escenario.offsetWidth, escenario.offsetHeight) / 2;
    const abre = limitar(progreso / 0.6);
    revelado.style.setProperty("--r", 32 + (radioMax - 32) * abre + "px");
    revelado.style.setProperty("--pregunta", limitar((progreso - 0.25) / 0.25));
    hero.style.setProperty("--texto", 1 - limitar(progreso / 0.3));
    const visibles = Math.ceil(puntos.length * limitar((progreso - 0.25) / 0.5)); // empiezan a salir cuando aparece la pregunta
    puntos.forEach((p, i) => p.style.display = i < visibles ? "" : "none");
  }

  // Lee el CSV (admite comillas, comas o punto y coma dentro de ellas)
  function leerCSV(t) {
    t = t.replace(/^\uFEFF/, "");
    const primera = t.split("\n")[0];
    const sep = primera.split(";").length > primera.split(",").length ? ";" : ",";
    const filas = [[""]];
    let comillas = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i], fila = filas[filas.length - 1];
      if (c === '"') {
        if (comillas && t[i + 1] === '"') { fila[fila.length - 1] += '"'; i++; }
        else comillas = !comillas;
      } else if (c === sep && !comillas) fila.push("");
      else if (c === "\n" && !comillas) filas.push([""]);
      else if (c !== "\r") fila[fila.length - 1] += c;
    }
    return filas;
  }

  async function actualizar() {
    try {
      const r = await fetch(ARCHIVO + "?v=" + Date.now(), { cache: "no-store" });
      if (!r.ok) throw new Error("No se encontró " + ARCHIVO);
      const [titulos, ...filas] = leerCSV(await r.text());
      const col = titulos.findIndex(x => x.trim().toLowerCase() === COLUMNA);
      if (col < 0) throw new Error("No existe la columna " + COLUMNA + ". Hay: " + titulos.join(", "));
      filas.forEach((f, i) => {
        const texto = (f[col] || "").trim();
        if (texto) crear({ id: i + "|" + texto, texto });
      });
    } catch (e) {
      console.warn(e.message);
      if (!puntos.length) RESPALDO.forEach((texto, i) => crear({ id: i + "|" + texto, texto }));
    }
    pintar();
    setTimeout(actualizar, CADA_MS);
  }

  addEventListener("scroll", pintar, { passive: true });
  addEventListener("resize", pintar);
  actualizar();
})();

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