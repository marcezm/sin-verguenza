/* ==========================================================================
   [SIN]VERGÜENZAS — Entrevistas callejeras, vol. 01 · Animaciones con scroll

   1. AJUSTES       → lo único que necesitas tocar para cambiar los momentos
   2. Utilidades
   3. Sistema de escenas (común a todas)
   4. Escenas       → una función independiente por escena
   5. Reproductor de video
   6. Barra de progreso
   7. Motor de scroll

   Nada corre con temporizadores: todo se calcula desde la posición del scroll,
   por eso al subir la página las animaciones se devuelven exactamente igual.
   ========================================================================== */
(() => {
  'use strict';

  const raiz = document.getElementById('ec');
  if (!raiz) return;

  /* 1. AJUSTES
     ------------------------------------------------------------------------
     Cada momento es [inicio, fin] dentro del recorrido de su escena:
     0 = la escena queda anclada · 1 = la escena termina.
     La DURACIÓN de cada escena está en styles.css (--ec-e01-duracion, etc.).
     Para que una escena no se asome sobre la siguiente, "sale" debe terminar en 1. */
  const AJUSTES = {
    progreso: { tramoInicial: 0.055 },     // parte de la barra llena al comenzar
    deslizamiento: 16,                     // px que suben los textos al aparecer y al salir

    // ESCENA 01 — Preguntas iniciales
    e01: {
      saleTitulo:       [0.06, 0.20],
      aparecePregunta1: [0.22, 0.34],
      aparecePregunta2: [0.54, 0.66],
      sale:             [0.88, 1.00]
    },

    // ESCENA 02 — Salir a preguntar
    e02: {
      apareceTexto1:  [0.00, 0.08],
      apareceMapa:    [0.14, 0.26],
      entranPuntos:   [0.24, 0.46],        // llegan desde los costados, dispersos
      seMezclan:      [0.44, 0.60],
      seAgrupan:      [0.58, 0.76],        // llegan a su posición final
      apareceTexto2:  [0.78, 0.85],        // solo con los 45 puntos ya quietos
      sale:           [0.94, 1.00],
      balanceo: 11,                        // cuánto oscilan mientras están dispersos (px)
      semilla: 45                          // misma semilla = siempre los mismos recorridos
    },

    // ESCENA 03 — Pregunta de transición
    e03: { aparece: [0.02, 0.24], sale: [0.78, 1.00] },

    // ESCENA 04 — Primera entrevista
    e04: {
      apareceTexto:       [0.02, 0.20],
      apareceIlustracion: [0.34, 0.60],
      saleTexto:          [0.84, 1.00]
    },

    // ESCENA 05 — Conversación. Medidas en fracción del alto de la pantalla
    // (1 = borde inferior, 0 = borde superior)
    e05: {
      apareceTexto:    [0.97, 0.78],       // según dónde va el inicio de cada intervención
      dibujaIndicador: [0.97, 0.66],
      opacidadDetras: 0.30,                // ilustración mientras un texto le pasa por encima
      bordeSuave: 70                       // px en que se atenúa y se recupera
    },

    // ESCENA 06 — Semitonos
    e06: {
      empiezaAntes: 1.0,                   // pantallas antes de que se ancle la escena 07
      terminaEn: 0.32,                     // momento de la escena 07 en que ya todo es gris
      tamanoTrama: 7,                      // separación entre puntos (px)
      banda: 0.9,                          // alto de la zona de puntos (1 = una pantalla)
      curva: 0.07                          // cuánto cuelga el rojo al centro
    },

    // ESCENA 07 — Disposición a conversar
    e07: {
      apareceTexto:      [0.06, 0.16],
      subeTexto:         [0.06, 0.30],     // acompaña al gris mientras el rojo se retira
      apareceDato:       [0.32, 0.40],     // «De 47 personas...»
      aparecenUnidades:  [0.36, 0.58],     // solo con el fondo ya gris
      pierdenRelleno:    [0.68, 0.78],     // las dos últimas
      sale:              [0.92, 1.00]
    },

    // ESCENA 08 — Pregunta autoral
    e08: { apareceEntrada: [0.04, 0.18], aparecePregunta: [0.28, 0.46], sale: [0.86, 1.00] },

    // ESCENA 09 — Conexión gráfica
    e09: {
      apareceTexto:    [0.02, 0.14],
      seDibujaLinea:   [0.22, 0.56],
      aparecePregunta: [0.56, 0.68],
      sale:            [0.88, 1.00]
    },

    // ESCENA 10 — Perfiles imaginados
    e10: {
      apareceEntrada: [0.00, 0.03],
      venden:  { aparece: [0.03, 0.06], recorrido: [0.06, 0.48], sale: [0.48, 0.515] },
      compran: { aparece: [0.525, 0.555], recorrido: [0.555, 0.965], sale: [0.965, 1.00] },
      reposo: 0.45,                        // parte del turno en que el concepto queda quieto
      // opacidad del concepto activo y de sus vecinos, según la distancia
      opacidades: [1, 0.34, 0.13, 0.05, 0]
    },

    // ESCENA 11 — Video
    e11: {
      aparece: [0.00, 0.14], sale: [0.86, 1.00],
      reproduce: [0.10, 0.90],             // fuera de este tramo se pausa
      precarga: 5                          // pantallas antes en que empieza a cargar
    },

    // ESCENA 12 — Introducción al hallazgo
    e12: {
      aparecePausa: [0.02, 0.12],          // «Sin embargo,»
      apareceResto: [0.24, 0.36],
      apareceTexto: [0.50, 0.62],
      sale:         [0.88, 1.00]
    },

    // ESCENAS 13 y 14 — Hallazgo
    e13: {
      apareceManzana:     [0.00, 0.10],
      seRellena:          [0.14, 0.34],
      base: 64,                            // % del alto del fragmento donde termina la manzana
                                           // (más abajo el SVG está vacío)
      seDibujaLinea:      [0.35, 0.47],
      apareceCifra:       [0.47, 0.52],
      apareceExplicacion: [0.53, 0.58],
      apareceTexto:       [0.70, 0.78],    // ESCENA 14
      sale:               [0.93, 1.00]
    },

    // ESCENAS 15 y 16 — Cierre
    e15: {
      apareceTexto:     [0.02, 0.12],
      seDibujaLinea:    [0.34, 0.62],      // ESCENA 16
      aparecePregunta:  [0.62, 0.72],
      apareceReflexion: [0.78, 0.88]       // después de 0.88 se lee el estado final
    }
  };

  // Con estas condiciones se muestra la versión estática (repetida en index.html)
  const CONDICION_ESTATICA = '(prefers-reduced-motion: reduce), (max-height: 460px)';


  /* 2. UTILIDADES
     ------------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(`ec-${id}`);
  const limitar = (v) => Math.min(1, Math.max(0, v));
  const mezclar = (a, b, t) => a + (b - a) * t;

  /** Avance (0 a 1) de un momento, con entrada y salida suaves. */
  const tramo = (p, [inicio, fin]) => {
    const t = limitar((p - inicio) / (fin - inicio));
    return t * t * (3 - 2 * t);
  };

  const posicionEnPagina = (el) => el.getBoundingClientRect().top + window.scrollY;

  /** Cuántos px reales mide 1 px de la mesa de trabajo de 390. */
  const unidad = () => raiz.querySelector('.ec-columna').offsetWidth / 390;

  /** Escribe un estilo y lo recuerda, para poder volver a la versión estática. */
  const estilados = new Map();
  function estilo(el, propiedad, valor) {
    el.style[propiedad] = valor;
    if (!estilados.has(el)) estilados.set(el, new Set());
    estilados.get(el).add(propiedad);
  }
  function volverAEstatica() {
    estilados.forEach((propiedades, el) => propiedades.forEach((p) => { el.style[p] = ''; }));
    estilados.clear();
  }

  /** Un elemento aparece en un momento y, si corresponde, desaparece en otro. */
  function mostrar(el, t, entrada, salida) {
    const entra = entrada ? tramo(t, entrada) : 1;
    const sale = salida ? tramo(t, salida) : 0;
    estilo(el, 'opacity', entra * (1 - sale));
    estilo(el, 'transform', `translateY(${(1 - entra - sale) * AJUSTES.deslizamiento}px)`);
  }

  /** Dibuja una línea punteada hasta cierta parte (0 a 1), agregando puntos de a uno:
      su tamaño y su separación nunca cambian. */
  const SEPARACION = parseFloat(getComputedStyle(raiz).getPropertyValue('--ec-punto-separacion'));
  function dibujarPuntos(trazo, avance) {
    const puntos = avance > 0 ? Math.floor(avance * trazo.getTotalLength() / SEPARACION) + 1 : 0;
    estilo(trazo, 'opacity', puntos ? 1 : 0);
    estilo(trazo, 'strokeDasharray', `${`0 ${SEPARACION} `.repeat(Math.max(0, puntos - 1))}0 9999`);
  }

  /** Traza el codo que une un texto con una pregunta: sale por la izquierda del texto,
      dobla y baja hasta la pregunta. */
  function trazarCodo(trazo, texto, pregunta, xCodo) {
    const u = unidad();
    const x1 = texto.offsetLeft - 13 * u;
    const linea = parseFloat(getComputedStyle(raiz.querySelector('.ec-texto')).lineHeight);
    const y1 = texto.offsetTop + linea * 1.5;              // a la altura de la segunda línea
    trazo.setAttribute('d', `M${x1} ${y1}H${xCodo * u}V${pregunta.offsetTop - 12}`);
  }

  /** Números pseudoaleatorios reproducibles (mulberry32). */
  function azar(semilla) {
    let a = semilla;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }


  /* 3. SISTEMA DE ESCENAS
     Para sumar una escena se necesita en el HTML:
       section.ec-escena#ec-nombre > .ec-escenario > .ec-composicion
     en styles.css su --duracion, y aquí sus AJUSTES y una función con:
       animar(t, ajustes)  → pinta la escena, con t de 0 a 1
       medir (opcional)    → al cargar y al cambiar el tamaño de pantalla; también
                             en la versión estática
     ------------------------------------------------------------------------ */
  function crearEscena(nombre, { animar, medir }) {
    const seccion = $(nombre);
    const escenario = seccion.querySelector('.ec-escenario');
    let ultimo = -1;

    return {
      seccion, escenario,
      inicio: 0,
      fin: 1,

      medir(conAnimacion) {
        if (conAnimacion) {
          const tope = parseFloat(getComputedStyle(escenario).top) || 0;
          this.inicio = posicionEnPagina(seccion) - tope;
          this.fin = this.inicio + seccion.offsetHeight - escenario.offsetHeight;
        }
        if (medir) medir(escenario);
        ultimo = -1;
      },

      dibujar(scroll) {
        const t = limitar((scroll - this.inicio) / (this.fin - this.inicio));
        if (t === ultimo) return;                // fuera de su tramo no hace nada
        ultimo = t;
        animar(t, AJUSTES[nombre]);
      }
    };
  }

  /** Si una composición es más alta que la pantalla, cuánto debe subir para leerla
      completa. En teléfonos normales es 0. */
  const excedente = (composicion, escenario) =>
    Math.max(0, composicion.offsetHeight + 24 - escenario.offsetHeight);


  /* 4. ESCENAS
     ------------------------------------------------------------------------ */

  /* ---- ESCENA 01 — Preguntas iniciales ---- */
  function escena01() {
    const portada = $('e01-portada');
    const preguntas = $('e01-preguntas');
    const primera = $('e01-pregunta-1');
    const segunda = $('e01-pregunta-2');
    let sube = 0;

    return crearEscena('e01', {
      medir(escenario) { sube = excedente(preguntas, escenario); },
      animar(t, a) {
        mostrar(portada, t, null, a.saleTitulo);
        mostrar(primera, t, a.aparecePregunta1, a.sale);
        mostrar(segunda, t, a.aparecePregunta2, a.sale);
        estilo(preguntas, 'transform', `translateY(${-sube * tramo(t, a.aparecePregunta2)}px)`);
      }
    });
  }

  /* ---- ESCENA 02 — Salir a preguntar ---- */
  function escena02() {
    const contorno = $('e02-contorno');
    const texto1 = $('e02-salida');
    const texto2 = $('e02-intencion');
    const grupo = $('e02-puntos');
    const aleatorio = azar(AJUSTES.e02.semilla);

    // El recorrido completo de cada punto se fija una sola vez, al cargar
    const puntos = [...grupo.querySelectorAll('circle')].map((el, i) => {
      const final = [+el.getAttribute('cx'), +el.getAttribute('cy')];
      const alto = mezclar(150, 570, aleatorio());
      const borde = [[-24, alto], [414, alto], [mezclar(10, 380, aleatorio()), 620]][i % 3];
      const disperso = [mezclar(24, 366, aleatorio()), mezclar(150, 560, aleatorio())];
      const mezclado = [mezclar(60, 330, aleatorio()), mezclar(190, 500, aleatorio())];
      return { el, final, borde, disperso, mezclado, turno: aleatorio(), fase: aleatorio() * 6.28 };
    });

    return crearEscena('e02', {
      animar(t, a) {
        mostrar(texto1, t, a.apareceTexto1, a.sale);
        mostrar(texto2, t, a.apareceTexto2, a.sale);
        const sale = 1 - tramo(t, a.sale);
        estilo(contorno, 'opacity', tramo(t, a.apareceMapa) * sale);
        estilo(grupo, 'opacity', sale);

        const [desde, hasta] = a.entranPuntos;
        const mezcla = tramo(t, a.seMezclan);
        const agrupa = tramo(t, a.seAgrupan);
        puntos.forEach(({ el, final, borde, disperso, mezclado, turno, fase }) => {
          const inicio = desde + turno * (hasta - desde) * 0.6;     // ingresan de a poco
          const entra = tramo(t, [inicio, inicio + (hasta - desde) * 0.4]);
          const vaiven = a.balanceo * (1 - agrupa);
          const [x, y] = [0, 1].map((eje) => {
            let v = mezclar(borde[eje], disperso[eje], entra);
            v = mezclar(v, mezclado[eje], mezcla);
            v = mezclar(v, final[eje], agrupa);
            return v + vaiven * Math.sin(t * 34 + fase + eje * 1.6) - final[eje];
          });
          estilo(el, 'transform', `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`);
          estilo(el, 'opacity', limitar(entra * 4));
        });
      }
    });
  }

  /* ---- ESCENA 03 — Pregunta de transición ---- */
  function escena03() {
    const pregunta = $('e03-pregunta');
    return crearEscena('e03', { animar(t, a) { mostrar(pregunta, t, a.aparece, a.sale); } });
  }

  /* ---- ESCENA 04 — Primera entrevista ---- */
  function escena04(ilustracion) {
    const contexto = $('e04-contexto');
    return crearEscena('e04', {
      animar(t, a) {
        mostrar(contexto, t, a.apareceTexto, a.saleTexto);
        ilustracion.aparicion = tramo(t, a.apareceIlustracion);
      }
    });
  }

  /* ---- ESCENA 05 — Conversación y superposición ----
     No es una escena anclada: los textos suben con el scroll natural de la página.
     Lo que queda fijo es la ilustración, detrás. */
  function escena05(ilustracion) {
    const banca = $('ilustracion');
    const voces = [...raiz.querySelectorAll('.ec-voz')].map((el) => ({
      el, indicador: el.querySelector('.ec-voz__indicador path'), arriba: 0, abajo: 0
    }));
    let alto = 1;
    let franja = [0, 0];
    let final = 0;

    return {
      medir() {
        const marco = banca.parentElement;
        const tope = parseFloat(getComputedStyle(marco).top) || 0;
        alto = marco.offsetHeight;
        // Franja que ocupa el dibujo dentro del PNG (el resto es transparente)
        const altoPng = banca.offsetHeight;
        const borde = (alto - altoPng) / 2;
        franja = [borde + altoPng * 0.23, borde + altoPng * 0.83];
        voces.forEach((v) => {
          v.arriba = posicionEnPagina(v.el) - tope;
          v.abajo = v.arriba + v.el.offsetHeight;
        });
        final = voces[voces.length - 1].abajo;
      },

      dibujar(scroll) {
        const a = AJUSTES.e05;
        let encima = 0;
        voces.forEach((v) => {
          const y = v.arriba - scroll;
          const entrada = ([desde, hasta]) => tramo(-y / alto, [-desde, -hasta]);
          estilo(v.el, 'opacity', entrada(a.apareceTexto));
          if (v.indicador) estilo(v.indicador, 'strokeDashoffset', 1 - entrada(a.dibujaIndicador));
          // Cuánto se superpone esta intervención con el dibujo (0 a 1)
          encima = Math.max(encima, Math.min(
            limitar((franja[1] - y) / a.bordeSuave + 0.4),
            limitar((v.abajo - scroll - franja[0]) / a.bordeSuave + 0.4)
          ));
        });
        // Se retira mientras la última intervención termina de pasar sobre ella
        const retiro = limitar((final - scroll - franja[0]) / (alto * 0.35));
        estilo(banca, 'opacity', ilustracion.aparicion * mezclar(1, a.opacidadDetras, encima) * retiro);
      }
    };
  }

  /* ---- ESCENA 06 — Transición cromática mediante semitonos ----
     Una trama a 45° cuyos puntos rojos se achican de abajo hacia arriba. Cuando un
     punto alcanza la mitad del paso, toca a sus vecinos y la zona queda roja pareja. */
  function escena06(siguiente) {
    const lienzo = $('trama');
    const fondo = lienzo.parentElement;
    const ctx = lienzo.getContext('2d');
    const rojo = getComputedStyle(raiz).getPropertyValue('--ec-rojo-fondo').trim();
    let ancho = 0;
    let alto = 0;
    let paso = 7;
    let inicio = 0;
    let fin = 1;
    let ultimo = -1;

    function pintar(p) {
      const banda = AJUSTES.e06.banda * alto;
      const caida = AJUSTES.e06.curva * alto;
      const frente = alto * 1.02 - p * (alto * 1.02 + banda + caida);   // donde empiezan los claros
      const radio = paso / 2 * 1.04;

      ctx.clearRect(0, 0, ancho, alto);
      ctx.fillStyle = rojo;
      if (frente > 0) ctx.fillRect(0, 0, ancho, frente);    // sobre el frente: rojo parejo
      ctx.beginPath();
      const primera = Math.max(0, Math.floor(frente / (paso / 2)) - 1);
      const ultima = Math.ceil(Math.min(alto, frente + banda + caida) / (paso / 2)) + 1;
      for (let fila = primera; fila <= ultima; fila++) {
        const y = fila * paso / 2;
        for (let x = (fila % 2) * paso / 2; x <= ancho + paso; x += paso) {
          const c = 2 * x / ancho - 1;
          const intensidad = limitar((frente + banda + caida * (1 - c * c) - y) / banda);
          const r = radio * Math.pow(intensidad, 0.85);
          if (r < 0.25) continue;
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, 6.2832);
        }
      }
      ctx.fill();
    }

    return {
      medir() {
        const escala = Math.min(2, window.devicePixelRatio || 1);
        ancho = fondo.clientWidth;
        alto = fondo.clientHeight;
        paso = Math.max(AJUSTES.e06.tamanoTrama, ancho / 150);   // en escritorio, trama más abierta
        lienzo.width = Math.round(ancho * escala);
        lienzo.height = Math.round(alto * escala);
        ctx.setTransform(escala, 0, 0, escala, 0, 0);
        inicio = siguiente.inicio - AJUSTES.e06.empiezaAntes * siguiente.escenario.offsetHeight;
        fin = mezclar(siguiente.inicio, siguiente.fin, AJUSTES.e06.terminaEn);
        ultimo = -1;
      },

      dibujar(scroll) {
        const p = limitar((scroll - inicio) / (fin - inicio));
        if (p === ultimo) return;
        ultimo = p;
        estilo(fondo, 'background', p > 0 ? 'none' : rojo);
        estilo(lienzo, 'visibility', p > 0 && p < 1 ? 'visible' : 'hidden');
        if (p > 0 && p < 1) pintar(p);
      }
    };
  }

  /* ---- ESCENA 07 — Disposición a conversar ---- */
  function escena07() {
    const composicion = $('e07-composicion');
    const texto = $('e07-texto');
    const grafica = $('e07-unidades');
    const dato = $('e07-dato');
    const unidades = [...grafica.querySelectorAll('.ec-unidad')];           // 47
    const rellenos = [...grafica.querySelectorAll('.ec-unidad__relleno')];  // 2
    const trazos = [...grafica.querySelectorAll('.ec-unidad__trazo')];      // 2
    let bajada = 0;
    let sube = 0;

    return crearEscena('e07', {
      medir(escenario) {
        bajada = escenario.offsetHeight * 0.36;
        sube = excedente(composicion, escenario);
      },
      animar(t, a) {
        const sale = tramo(t, a.sale);
        estilo(texto, 'opacity', tramo(t, a.apareceTexto) * (1 - sale));
        estilo(texto, 'transform', `translateY(${(1 - tramo(t, a.subeTexto)) * bajada}px)`);
        estilo(composicion, 'transform', `translateY(${-sube * tramo(t, a.aparecenUnidades)}px)`);

        estilo(dato, 'opacity', tramo(t, a.apareceDato) * (1 - sale));

        const [desde, hasta] = a.aparecenUnidades;
        const turno = (hasta - desde) / unidades.length;
        unidades.forEach((el, i) => {
          const inicio = desde + i * turno * 0.8;
          estilo(el, 'opacity', tramo(t, [inicio, inicio + (hasta - desde) * 0.2]) * (1 - sale));
        });
        const vaciado = tramo(t, a.pierdenRelleno);
        rellenos.forEach((el) => estilo(el, 'opacity', 1 - vaciado));
        trazos.forEach((el) => estilo(el, 'opacity', vaciado));
      }
    });
  }

  /* ---- ESCENA 08 — Pregunta autoral ---- */
  function escena08() {
    const entrada = $('e08-entrada');
    const pregunta = $('e08-pregunta');
    return crearEscena('e08', {
      animar(t, a) {
        mostrar(entrada, t, a.apareceEntrada, a.sale);
        mostrar(pregunta, t, a.aparecePregunta, a.sale);
      }
    });
  }

  /* ---- ESCENA 09 — Conexión gráfica y trazo punteado ---- */
  function escena09() {
    const texto = $('e09-texto');
    const trazo = $('e09-trazo');
    const pregunta = $('e09-pregunta');
    return crearEscena('e09', {
      medir() { trazarCodo(trazo, texto, pregunta, 55); },
      animar(t, a) {
        mostrar(texto, t, a.apareceTexto, a.sale);
        dibujarPuntos(trazo, tramo(t, a.seDibujaLinea));
        estilo(trazo.parentElement, 'opacity', 1 - tramo(t, a.sale));
        mostrar(pregunta, t, a.aparecePregunta, a.sale);
      }
    });
  }

  /* ---- ESCENA 10 — Perfiles imaginados (rueda tipográfica) ---- */
  function escena10() {
    const entrada = $('e10-entrada');

    function rueda(id) {
      const caja = $(id);
      const lista = caja.querySelector('.ec-rueda__conceptos');
      const conceptos = [...lista.children];
      const n = conceptos.length;
      let centros = [];
      return {
        medir() { centros = conceptos.map((li) => li.offsetTop + li.offsetHeight / 2); },
        animar(t, momentos, { reposo, opacidades }) {
          estilo(caja, 'opacity', tramo(t, momentos.aparece) * (1 - tramo(t, momentos.sale)));

          // Posición de la rueda: 0 = primer concepto, n - 1 = último
          const [desde, hasta] = momentos.recorrido;
          const avance = limitar((t - desde) / (hasta - desde)) * n;
          const i = Math.min(n - 1, Math.floor(avance));
          const activo = i < n - 1 ? i + tramo(avance - i, [reposo, 1]) : i;

          const j = Math.min(n - 2, Math.floor(activo));
          const y = mezclar(centros[j], centros[j + 1], activo - j);
          estilo(lista, 'transform', `translateY(${-y}px)`);

          const tope = opacidades.length - 1;
          conceptos.forEach((li, k) => {
            const d = Math.min(tope, Math.abs(k - activo));
            const e = Math.min(tope - 1, Math.floor(d));
            estilo(li, 'opacity', mezclar(opacidades[e], opacidades[e + 1], d - e));
          });
        }
      };
    }
    const venden = rueda('e10-venden');
    const compran = rueda('e10-compran');

    return crearEscena('e10', {
      medir() { venden.medir(); compran.medir(); },
      animar(t, a) {
        mostrar(entrada, t, a.apareceEntrada, a.venden.sale);
        venden.animar(t, a.venden, a);
        compran.animar(t, a.compran, a);
      }
    });
  }

  /* ---- ESCENA 11 — Video ---- */
  function escena11(video) {
    return crearEscena('e11', {
      animar(t, a) {
        mostrar(video.figura, t, a.aparece, a.sale);
        video.enPantalla(t > a.reproduce[0] && t < a.reproduce[1]);
      }
    });
  }

  /* ---- ESCENA 12 — Introducción al hallazgo ---- */
  function escena12() {
    const pausa = $('e12-pausa');
    const resto = $('e12-resto');
    const texto = $('e12-texto');
    return crearEscena('e12', {
      animar(t, a) {
        // Los dos tramos de la frase van en la misma línea: solo cambia su opacidad
        const sale = 1 - tramo(t, a.sale);
        estilo(pausa, 'opacity', tramo(t, a.aparecePausa) * sale);
        estilo(resto, 'opacity', tramo(t, a.apareceResto) * sale);
        mostrar(texto, t, a.apareceTexto, a.sale);
      }
    });
  }

  /* ---- ESCENAS 13 Y 14 — Visualización e interpretación del 17,8 % ---- */
  function escena13() {
    const grafica = $('e13-grafica');
    const fragmento = $('e13-fragmento');
    const trazo = $('e13-trazo');
    const cifra = $('e13-cifra');
    const explicacion = $('e13-explicacion');
    const texto = $('e14-texto');

    return crearEscena('e13', {
      animar(t, a) {
        estilo(grafica, 'opacity', tramo(t, a.apareceManzana) * (1 - tramo(t, a.sale)));

        // La manzana completa no se mueve: solo se descubre el fragmento, de abajo hacia arriba
        const oculto = a.base * (1 - tramo(t, a.seRellena));
        estilo(fragmento, 'clipPath', `inset(${oculto}% 0 0 0)`);

        dibujarPuntos(trazo, tramo(t, a.seDibujaLinea));
        estilo(cifra, 'opacity', tramo(t, a.apareceCifra));
        estilo(explicacion, 'opacity', tramo(t, a.apareceExplicacion));
        mostrar(texto, t, a.apareceTexto, a.sale);
      }
    });
  }

  /* ---- ESCENAS 15 Y 16 — Disputa por el significado y pregunta final ---- */
  function escena15() {
    const composicion = $('e15-composicion');
    const texto = $('e15-texto');
    const trazo = $('e16-trazo');
    const pregunta = $('e16-pregunta');
    const reflexion = $('e16-reflexion');
    let sube = 0;

    return crearEscena('e15', {
      medir(escenario) {
        trazarCodo(trazo, texto, pregunta, 50);
        sube = excedente(composicion, escenario);
      },
      animar(t, a) {
        mostrar(texto, t, a.apareceTexto);
        dibujarPuntos(trazo, tramo(t, a.seDibujaLinea));
        mostrar(pregunta, t, a.aparecePregunta);
        mostrar(reflexion, t, a.apareceReflexion);
        // En pantallas bajas, la composición sube siguiendo a la línea
        const subida = tramo(t, [a.seDibujaLinea[0], a.apareceReflexion[0]]);
        estilo(composicion, 'transform', `translateY(${-sube * subida}px)`);
      }
    });
  }


  /* 5. REPRODUCTOR DE VIDEO
     - Parte solo, siempre en silencio, cuando la escena 11 está en pantalla.
     - Se pausa al salir y al volver sigue desde donde quedó.
     - Tocar la imagen pausa o reanuda. El sonido es un botón aparte.
     ------------------------------------------------------------------------ */
  function crearReproductor() {
    const figura = $('video');
    const video = $('video-imagen');
    const superficie = $('video-reproducir');
    const sonido = $('video-sonido');
    let visible = false;
    let pausadoPorPersona = false;

    video.muted = true;

    function reproducir() {
      const intento = video.play();
      if (!intento) return;
      intento.then(() => figura.classList.remove('ec-video--espera-toque')).catch((error) => {
        if (error.name !== 'NotAllowedError') return;          // se pausó antes de partir: es normal
        if (!video.muted) { video.muted = true; reproducir(); return; }
        figura.classList.add('ec-video--espera-toque');        // p. ej. ahorro de batería en iOS
      });
    }

    function actualizar() {
      superficie.setAttribute('aria-label', video.paused ? 'Reproducir video' : 'Pausar video');
      sonido.setAttribute('aria-label', video.muted ? 'Activar sonido' : 'Desactivar sonido');
      figura.classList.toggle('ec-video--con-sonido', !video.muted);
    }
    ['play', 'pause', 'ended', 'volumechange'].forEach((e) => video.addEventListener(e, actualizar));

    superficie.addEventListener('click', () => {
      pausadoPorPersona = !video.paused;
      if (video.paused) reproducir(); else video.pause();
    });
    sonido.addEventListener('click', () => { video.muted = !video.muted; });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) video.pause();
      else if (visible && animado() && !pausadoPorPersona && !video.ended) reproducir();
    });

    actualizar();

    return {
      figura,
      /** Lo llama la escena 11 al desplazarse; solo actúa cuando cambia. */
      enPantalla(ahora) {
        if (ahora === visible) return;
        visible = ahora;
        if (!visible) { video.pause(); pausadoPorPersona = false; return; }
        if (!video.ended) reproducir();
      },
      precargar() { if (video.preload !== 'auto') video.preload = 'auto'; },
      pausar() { video.pause(); },
      /** Versión estática: no parte solo, espera que lo toquen. */
      modoEstatico() {
        video.pause();
        visible = false;
        figura.classList.add('ec-video--espera-toque');
      },
      modoAnimado() { figura.classList.remove('ec-video--espera-toque'); }
    };
  }


  /* 6. BARRA DE PROGRESO DE LECTURA
     Se completa al llegar al final del relato, antes del footer.
     ------------------------------------------------------------------------ */
  function barraDeProgreso() {
    const relato = $('relato');
    const relleno = $('progreso');
    let inicio = 0;
    let final = 1;
    return {
      medir() {
        inicio = posicionEnPagina(raiz);
        final = Math.max(inicio + 1, posicionEnPagina(relato) + relato.offsetHeight - window.innerHeight);
      },
      dibujar(scroll) {
        const avance = mezclar(AJUSTES.progreso.tramoInicial, 1, limitar((scroll - inicio) / (final - inicio)));
        relleno.style.transform = `translateX(${(avance - 1) * 100}%)`;
      }
    };
  }


  /* 7. MOTOR DE SCROLL
     ------------------------------------------------------------------------ */
  const estatica = matchMedia(CONDICION_ESTATICA);
  const animado = () => raiz.classList.contains('ec--animado');

  function iniciar() {
    const barra = barraDeProgreso();
    const video = crearReproductor();
    const ilustracion = { aparicion: 0 };      // la comparten las escenas 04 y 05

    const e07 = escena07();
    const e11 = escena11(video);
    const ancladas = [
      escena01(), escena02(), escena03(), escena04(ilustracion), e07, escena08(),
      escena09(), escena10(), e11, escena12(), escena13(), escena15()
    ];
    const especiales = [escena05(ilustracion), escena06(e07)];   // dependen de las anteriores
    let cuadroPendiente = false;

    function dibujar() {
      const scroll = window.scrollY;
      barra.dibujar(scroll);
      if (!animado()) return;
      ancladas.forEach((e) => e.dibujar(scroll));
      especiales.forEach((e) => e.dibujar(scroll));
      if (scroll > e11.inicio - AJUSTES.e11.precarga * window.innerHeight) video.precargar();
    }

    function alDesplazar() {
      if (cuadroPendiente) return;
      cuadroPendiente = true;
      requestAnimationFrame(() => { cuadroPendiente = false; dibujar(); });
    }

    function medirTodo() {
      ancladas.forEach((e) => e.medir(animado()));
      if (animado()) especiales.forEach((e) => e.medir());
      barra.medir();
      dibujar();
    }

    function cambiarModo() {
      raiz.classList.toggle('ec--animado', !estatica.matches);
      if (animado()) video.modoAnimado(); else { volverAEstatica(); video.modoEstatico(); }
      medirTodo();
    }

    // En la versión estática, el video igual se pausa al salir de pantalla
    new IntersectionObserver(([entrada]) => {
      if (!animado() && !entrada.isIntersecting) video.pausar();
    }).observe(video.figura);

    // Con teclado: si el foco llega a un control que aún no está a la vista, lleva hasta él
    e11.seccion.addEventListener('focusin', () => {
      if (!animado()) return;
      const t = (window.scrollY - e11.inicio) / (e11.fin - e11.inicio);
      const [desde, hasta] = AJUSTES.e11.reproduce;
      if (t <= desde || t >= hasta) window.scrollTo(0, mezclar(e11.inicio, e11.fin, 0.4));
    });

    window.addEventListener('scroll', alDesplazar, { passive: true });
    window.addEventListener('resize', medirTodo);
    new ResizeObserver(medirTodo).observe($('relato'));
    estatica.addEventListener('change', cambiarModo);
    cambiarModo();
  }

  // Si algo fallara, el relato queda completo y legible en su versión estática
  try {
    iniciar();
  } catch (error) {
    raiz.classList.remove('ec--animado');
    volverAEstatica();
    console.error(error);
  }
})();