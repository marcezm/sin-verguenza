/* ==========================================================================
   [SIN]VERGÜENZAS — Animaciones vinculadas al scroll

   1. AJUSTES       → lo único que necesitas tocar para cambiar los momentos
   2. Utilidades
   3. Sistema de escenas (común a todas las composiciones)
   4. Composiciones → una función independiente por composición
   5. Barra de progreso de lectura
   6. Motor de scroll
   ========================================================================== */
(() => {
  'use strict';

  /* 1. AJUSTES
     ------------------------------------------------------------------------
     Toda composición pasa por tres etapas:
       ENTRADA         sube con la página hasta el centro de la pantalla
       TRANSFORMACIÓN  queda anclada al centro y se anima con el scroll
       LIBERACIÓN      sigue su camino y aparece el contenido siguiente

     Mientras está anclada:
       pausaInicial    parte del recorrido en que aún no se mueve nada
       pausaFinal      parte del recorrido en que se observa el estado final
     (0.10 = 10 % del recorrido). La animación ocurre entre ambas pausas.

     Cada momento es [inicio, fin] DENTRO de la animación: 0 = empieza, 1 = termina.
     La DURACIÓN total de cada escena está en styles.css (--c01-duracion, etc.). */
  const AJUSTES = {
    progreso: { tramoInicial: 0.055 },   // parte de la barra llena al comenzar

    // Aparición del contenido siguiente, en px de scroll desde la liberación
    liberacion: { aparece: 110, desfase: 50 },

    // Después de la portada: cita → la línea se dibuja → párrafo (px desde la liberación)
    c01Lectura: { cita: [0, 110], linea: [110, 360], parrafo: [300, 420] },

    // COMPOSICIÓN 01 — Manzana y cubiertos
    c01: {
      pausaInicial: 0.12, pausaFinal: 0.15,
      aparecenCubiertos:          [0.00, 0.28],
      desaparecenManzanaYTenedor: [0.40, 0.58],
      replicasCuchillo:           [0.60, 1.00],  // se reparte entre las 5 réplicas
      superposicionReplicas: 0.4                 // 0 = una a una · 1 = casi juntas
    },

    // COMPOSICIÓN 02 — Manzana partida y mordida
    c02: {
      pausaInicial: 0.10, pausaFinal: 0.14,
      apareceFragmento1:  [0.00, 0.16],
      seParteLaIzquierda: [0.22, 0.56],
      distancia: 190,                            // recorrido de la manzana (px de la mesa)
      apareceFragmento2:  [0.64, 0.80],
      seMuerdeLaDerecha: 0.94                    // cambio instantáneo de imagen
    },

    // COMPOSICIÓN 03 — Primero hay que comer
    c03: {
      pausaInicial: 0.15, pausaFinal: 0.08,
      seDibujaLinea: [0.00, 1.00]
    },

    // COMPOSICIÓN 04 — Fronteras
    c04: {
      pausaInicial: 0.15, pausaFinal: 0.20,
      seSeparan: [0.00, 1.00],
      puntosIniciales: 3                         // puntos visibles antes de separarse
    },

    // COMPOSICIÓN 05 — Adán y Eva
    c05: {
      pausaInicial: 0.12, pausaFinal: 0.30,       // pausa final larga: se lee el párrafo
      bajaFragmento: [0.00, 0.74],
      apareceTexto:  [0.74, 1.00]
    },

    // COMPOSICIÓN 06 — Privado / Público
    c06: {
      pausaInicial: 0.08, pausaFinal: 0.15,
      apareceManzana: [0.00, 0.12],
      recorrido:      [0.16, 1.00],
      seMuerdeEn: 0.5,                           // 0.5 = mitad del camino
      margen: 18                                 // separa la manzana de cada palabra
    },

    // COMPOSICIÓN 07 — Balanza
    c07: {
      pausaInicial: 0.06, pausaFinal: 0.14,
      // 1. Cada objeto cae lentamente sobre su plato, con la balanza quieta
      caeDinero:    [0.00, 0.36],
      caeManzana:   [0.38, 0.74],
      alturaCaida:  300,                         // desde dónde caen (unidades de balanza-17.svg)
      // 2. Entre 0.74 y 0.82 todo permanece estable
      // 3. Aparece el texto y, al mismo tiempo, la balanza se inclina
      subeBalanza:      [0.82, 0.96],            // deja lugar al texto
      apareceParrafo1:  [0.82, 0.91],
      apareceParrafo2:  [0.90, 1.00],
      // [momento, grados]. Positivo = baja el dinero; negativo = baja la manzana
      inclinaciones: [[0.82, 0], [0.90, 2.5], [1.00, -3.5]],
      // Puntos reales de la balanza, en las coordenadas de balanza-17.svg
      apoyo:               [289.5, 152.5],
      suspensionIzquierda: [138, 176],
      suspensionDerecha:   [466, 173]
    },

    // CIERRE — tres frases en secuencia
    cierre: {
      pausaInicial: 0.10, pausaFinal: 0.20,
      frases: [[0.00, 0.26], [0.36, 0.62], [0.72, 1.00]]
    }
  };

  // Con estas condiciones se muestra la versión estática (repetida en index.html)
  const CONDICION_ESTATICA = '(prefers-reduced-motion: reduce), (max-height: 460px)';


  /* 2. UTILIDADES
     ------------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const limitar = (v) => Math.min(1, Math.max(0, v));

  /** Avance (0 a 1) de un momento, con entrada y salida suaves. */
  const tramo = (p, [inicio, fin]) => {
    const t = limitar((p - inicio) / (fin - inicio));
    return t * t * (3 - 2 * t);
  };

  const posicionEnPagina = (el) => el.getBoundingClientRect().top + window.scrollY;

  /** Cuántos px reales mide 1 px de la mesa de trabajo de 390. */
  const unidad = () => document.querySelector('.pagina').clientWidth / 390;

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
    ['c07-barra', 'c07-plato-izquierdo', 'c07-plato-derecho'].forEach((id) => $(id).removeAttribute('transform'));
  }

  /** Separación entre puntos que define styles.css (--punto-separacion). */
  const separacionDe = (el) => parseFloat(getComputedStyle(el).getPropertyValue('--punto-separacion'));

  /** Dibuja una línea punteada hasta cierta longitud, agregando puntos de a uno:
      su tamaño y su separación nunca cambian. */
  function dibujarPuntos(trazo, longitud) {
    const separacion = separacionDe(trazo);
    const puntos = longitud > 0 ? Math.floor(longitud / separacion) + 1 : 0;
    estilo(trazo, 'visibility', puntos ? 'visible' : 'hidden');
    estilo(trazo, 'strokeDasharray', `${`0 ${separacion} `.repeat(Math.max(0, puntos - 1))}0 9999`);
  }


  /* 3. SISTEMA DE ESCENAS
     Para sumar una composición nueva se necesita en el HTML:
       #nombre  >  #nombre-escena > .escenario   y, si algo aparece después, #nombre-tras
     y aquí sus AJUSTES y una función con:
       animar(t, ajustes)  → pinta la transformación, con t de 0 a 1
       medir (opcional)    → se ejecuta al cargar y al cambiar el tamaño de pantalla
       liberar (opcional)  → reemplaza la aparición estándar de .tras; recibe los px
                             de scroll recorridos desde que el escenario se liberó
     ------------------------------------------------------------------------ */
  function crearEscena(nombre, { animar, medir, liberar }) {
    const ajustes = AJUSTES[nombre];
    const seccion = $(nombre);
    const escena = $(`${nombre}-escena`);
    const escenario = escena.querySelector('.escenario');
    const tras = $(`${nombre}-tras`);
    const siguientes = tras ? [...tras.children] : [];
    let inicio = 0;
    let fin = 1;

    return {
      seccion,

      // El alto del escenario define el centro; se informa a styles.css
      ajustarAlto() {
        seccion.style.setProperty('--alto-escenario', `${escenario.offsetHeight}px`);
      },

      medir() {
        const tope = parseFloat(getComputedStyle(escenario).top) || 0;
        const llegada = posicionEnPagina(escena) - tope;
        inicio = Math.max(0, llegada);                                   // llega al centro
        fin = llegada + escena.offsetHeight - escenario.offsetHeight;    // se libera
        if (medir) medir();
      },

      dibujar(scroll) {
        // Transformación: solo avanza con el escenario anclado al centro
        const anclado = limitar((scroll - inicio) / (fin - inicio));
        const { pausaInicial, pausaFinal } = ajustes;
        animar(limitar((anclado - pausaInicial) / (1 - pausaInicial - pausaFinal)), ajustes);

        // Liberación: el contenido siguiente aparece mientras el escenario sube
        if (liberar) { liberar(scroll - fin); return; }
        const { aparece, desfase } = AJUSTES.liberacion;
        siguientes.forEach((el, i) => {
          estilo(el, 'opacity', limitar((scroll - fin - i * desfase) / aparece));
        });
      }
    };
  }


  /* 4. COMPOSICIONES
     ------------------------------------------------------------------------ */

  /* ---- COMPOSICIÓN 01 — Manzana y cubiertos ---- */
  function composicion01() {
    const manzana = $('c01-manzana');
    const tenedor = $('c01-tenedor');
    const cuchillo = $('c01-cuchillo');
    // De derecha a izquierda: la primera réplica nace junto al cuchillo original
    const replicas = [...document.querySelectorAll('.c01-replica')].reverse();

    // Lectura que sigue a la portada
    const cita = $('c01-cita');
    const trazo = $('c01-trazo');
    const parrafo = $('c01-texto');
    const total = trazo.getTotalLength();

    return crearEscena('c01', {
      liberar(px) {
        const { cita: momentoCita, linea, parrafo: momentoParrafo } = AJUSTES.c01Lectura;
        estilo(cita, 'opacity', tramo(px, momentoCita));
        // Se dibuja desde arriba, baja y sigue en horizontal hacia el párrafo
        dibujarPuntos(trazo, limitar((px - linea[0]) / (linea[1] - linea[0])) * total);
        estilo(parrafo, 'opacity', tramo(px, momentoParrafo));
      },

      animar(t, a) {
        const aparecen = tramo(t, a.aparecenCubiertos);
        const salen = tramo(t, a.desaparecenManzanaYTenedor);
        estilo(cuchillo, 'opacity', aparecen);
        estilo(tenedor, 'opacity', aparecen * (1 - salen));
        estilo(manzana, 'opacity', 1 - salen);

        // Reparte el momento de las réplicas en turnos consecutivos
        const [inicio, fin] = a.replicasCuchillo;
        const paso = 1 - a.superposicionReplicas;
        const turno = (fin - inicio) / (1 + (replicas.length - 1) * paso);
        replicas.forEach((replica, i) => {
          const desde = inicio + i * turno * paso;
          estilo(replica, 'opacity', tramo(t, [desde, desde + turno]));
        });
      }
    });
  }

  /* ---- COMPOSICIÓN 02 — Manzana partida y mordida ---- */
  function composicion02() {
    const partida = $('c02-partida');
    const izquierda = $('c02-izquierda');
    const derecha = $('c02-derecha');
    const mordida = $('c02-mordida');
    const fragmento1 = $('c02-fragmento-1');
    const fragmento2 = $('c02-fragmento-2');
    const esquina = [72.3, -1.8];   // --x y --y de la manzana partida en index.html
    // Contorno derecho de la manzana entera, de arriba abajo (px de la mesa). La partida
    // se descubre siguiendo esta curva, sin cortes rectos ni fondos.
    const contorno = [
      [132.3, -20], [132.3, 0.7], [131.7, 9], [131.8, 14.6], [152.9, 17.4], [160.6, 20.1],
      [164.5, 22.9], [167.3, 25.7], [169.5, 28.5], [171.2, 31.2], [173.5, 36.8], [174.6, 42.3],
      [175.1, 47.9], [174.9, 53.4], [174.1, 59], [172.8, 64.5], [171, 70.1], [168, 75.6],
      [165.8, 81.2], [163.4, 86.7], [160.9, 89.5], [158, 92.3], [140.8, 95], [140.8, 130]
    ];
    let u = 1;
    let salida = 0;

    return crearEscena('c02', {
      medir() {
        u = unidad();
        // Hasta salir de la ventana, también en escritorio
        salida = AJUSTES.c02.distancia + document.querySelector('.pagina').getBoundingClientRect().left / u;
      },

      animar(t, a) {
        estilo(fragmento1, 'opacity', tramo(t, a.apareceFragmento1));
        estilo(fragmento2, 'opacity', tramo(t, a.apareceFragmento2));

        // La manzana entera sale en línea recta y su contorno derecho descubre la partida
        const avance = tramo(t, a.seParteLaIzquierda) * salida;
        const curva = contorno.map(([x, y]) => `${(x - avance - esquina[0]) * u}px ${(y - esquina[1]) * u}px`);
        estilo(izquierda, 'transform', `translateX(${-avance * u}px)`);
        estilo(partida, 'clipPath', `polygon(${curva.join(', ')}, 110% ${140 * u}px, 110% ${-20 * u}px)`);
        estilo(partida, 'visibility', avance > 0 ? 'visible' : 'hidden');

        // La derecha solo cambia de imagen
        const estaMordida = t >= a.seMuerdeLaDerecha;
        estilo(derecha, 'visibility', estaMordida ? 'hidden' : 'visible');
        estilo(mordida, 'visibility', estaMordida ? 'visible' : 'hidden');
      }
    });
  }

  /* ---- COMPOSICIÓN 03 — Primero hay que comer ---- */
  function composicion03() {
    const trazo = $('c03-trazo');
    const total = trazo.getTotalLength();

    return crearEscena('c03', {
      animar(t, a) { dibujarPuntos(trazo, tramo(t, a.seDibujaLinea) * total); }
    });
  }

  /* ---- COMPOSICIÓN 04 — Fronteras ---- */
  function composicion04() {
    const parejas = [...document.querySelectorAll('.frontera')].map((fila) => ({
      linea: fila.querySelector('.frontera__linea'),
      segunda: fila.lastElementChild,
      largo: 0
    }));

    return crearEscena('c04', {
      medir() { parejas.forEach((p) => { p.largo = p.linea.getBoundingClientRect().width; }); },

      animar(t, a) {
        const avance = tramo(t, a.seSeparan);
        parejas.forEach(({ linea, segunda, largo }) => {
          const separacion = separacionDe(linea);
          const inicial = Math.min(largo, a.puntosIniciales * separacion);
          const oculto = (1 - avance) * (largo - inicial);
          const visible = Math.floor((largo - oculto) / separacion) * separacion;   // puntos completos
          estilo(linea, 'clipPath', avance < 1 ? `inset(0 ${largo - visible}px 0 0)` : 'none');
          estilo(segunda, 'transform', `translateX(${-oculto}px)`);
        });
      }
    });
  }

  /* ---- COMPOSICIÓN 05 — Adán y Eva ---- */
  function composicion05() {
    const circulo = $('c05-circulo');
    const fragmento = $('c05-fragmento');
    const texto = $('c05-texto');
    let distancia = 0;

    return crearEscena('c05', {
      // Distancia exacta entre el lugar original en la pintura y el final
      medir() {
        distancia = parseFloat(getComputedStyle(fragmento).top) - parseFloat(getComputedStyle(circulo).top);
      },

      animar(t, a) {
        const avance = tramo(t, a.bajaFragmento);
        estilo(fragmento, 'transform', `translateY(${(avance - 1) * distancia}px)`);
        estilo(circulo, 'visibility', avance > 0 ? 'visible' : 'hidden');
        estilo(texto, 'opacity', tramo(t, a.apareceTexto));
      }
    });
  }

  /* ---- COMPOSICIÓN 06 — Privado / Público ---- */
  function composicion06() {
    const trazo = $('c06-trazo');
    const entera = $('c06-entera');
    const mordida = $('c06-mordida');
    const total = trazo.getTotalLength();
    const altoTrazado = 29;             // --y del trazado en index.html
    let u = 1;

    return crearEscena('c06', {
      medir() { u = unidad(); },

      animar(t, a) {
        const avance = tramo(t, a.recorrido);
        const longitud = a.margen + avance * (total - 2 * a.margen);
        const punto = trazo.getPointAtLength(longitud);
        const mover = `translate(${punto.x * u}px, ${(punto.y + altoTrazado) * u}px)`;
        const estaMordida = avance >= a.seMuerdeEn;

        estilo(entera, 'transform', mover);
        estilo(mordida, 'transform', mover);
        estilo(entera, 'opacity', estaMordida ? 0 : tramo(t, a.apareceManzana));
        estilo(mordida, 'opacity', estaMordida ? 1 : 0);
        dibujarPuntos(trazo, avance > 0 ? longitud : 0);
      }
    });
  }

  /* ---- COMPOSICIÓN 07 — Balanza ---- */
  function composicion07() {
    const barra = $('c07-barra');
    const platoIzquierdo = $('c07-plato-izquierdo');
    const platoDerecho = $('c07-plato-derecho');
    const dinero = $('c07-dinero');
    const manzana = $('c07-manzana');
    const balanza = $('c07-balanza');
    const escenario = balanza.parentElement;
    const parrafos = [$('c07-parrafo-1'), $('c07-parrafo-2')];
    let descenso = 0;

    /** El objeto aparece arriba y baja hasta posarse suavemente en su plato. */
    function caer(objeto, t, momento, altura) {
      const [inicio, fin] = momento;
      estilo(objeto, 'transform', `translateY(${(tramo(t, momento) - 1) * altura}px)`);
      estilo(objeto, 'opacity', tramo(t, [inicio, inicio + (fin - inicio) * 0.3]));
    }

    /** Inclinación de la barra en el momento t, según la lista de AJUSTES. */
    function inclinacionEn(t, puntos) {
      if (t <= puntos[0][0]) return puntos[0][1];
      for (let i = 1; i < puntos.length; i++) {
        const [desde, a] = puntos[i - 1];
        const [hasta, b] = puntos[i];
        if (t <= hasta) return a + (b - a) * tramo(t, [desde, hasta]);
      }
      return puntos[puntos.length - 1][1];
    }

    /** Cuánto se mueve un punto de suspensión al rotar la barra sobre su apoyo.
        El platillo se traslada lo mismo: sigue unido a la barra y siempre horizontal. */
    function colgar(plato, [x, y], [cx, cy], grados) {
      const r = grados * Math.PI / 180;
      const dx = x - cx;
      const dy = y - cy;
      const mx = dx * Math.cos(r) - dy * Math.sin(r) - dx;
      const my = dx * Math.sin(r) + dy * Math.cos(r) - dy;
      plato.setAttribute('transform', `translate(${mx} ${my})`);
    }

    return crearEscena('c07', {
      // Mientras no hay texto, es la balanza sola la que ocupa el centro de la pantalla
      medir() { descenso = (escenario.offsetHeight - balanza.getBoundingClientRect().height) / 2; },

      animar(t, a) {
        estilo(escenario, 'transform', `translateY(${(1 - tramo(t, a.subeBalanza)) * descenso}px)`);
        caer(dinero, t, a.caeDinero, a.alturaCaida);
        caer(manzana, t, a.caeManzana, a.alturaCaida);

        const grados = inclinacionEn(t, a.inclinaciones);
        barra.setAttribute('transform', `rotate(${grados} ${a.apoyo.join(' ')})`);
        colgar(platoIzquierdo, a.suspensionIzquierda, a.apoyo, grados);
        colgar(platoDerecho, a.suspensionDerecha, a.apoyo, grados);
        estilo(parrafos[0], 'opacity', tramo(t, a.apareceParrafo1));
        estilo(parrafos[1], 'opacity', tramo(t, a.apareceParrafo2));
      }
    });
  }

  /* ---- CIERRE DEL RELATO ---- */
  function cierre() {
    const frases = [$('cierre-1'), $('cierre-2'), $('cierre-3')];

    return crearEscena('cierre', {
      animar(t, a) { frases.forEach((frase, i) => estilo(frase, 'opacity', tramo(t, a.frases[i]))); }
    });
  }


  /* 5. BARRA DE PROGRESO DE LECTURA
     Se completa al llegar al final del relato, antes del footer.
     ------------------------------------------------------------------------ */
  function barraDeProgreso() {
    const relato = $('relato');
    const relleno = $('progreso-relleno');
    let final = 1;
    return {
      medir() {
        final = Math.max(1, posicionEnPagina(relato) + relato.offsetHeight - window.innerHeight);
      },
      dibujar(scroll) {
        const minimo = AJUSTES.progreso.tramoInicial;
        const avance = minimo + (1 - minimo) * limitar(scroll / final);
        relleno.style.transform = `translateX(${(avance - 1) * 100}%)`;
      }
    };
  }


  /* 6. MOTOR DE SCROLL
     IntersectionObserver indica qué composiciones están en pantalla y
     requestAnimationFrame las dibuja una vez por cuadro.
     ------------------------------------------------------------------------ */
  const raiz = document.documentElement;
  const estatica = matchMedia(CONDICION_ESTATICA);
  const animado = () => raiz.classList.contains('con-animacion');

  function iniciar() {
    const barra = barraDeProgreso();
    const composiciones = [
      composicion01(), composicion02(), composicion03(), composicion04(),
      composicion05(), composicion06(), composicion07(), cierre()
    ];
    const visibles = new Set();
    let cuadroPendiente = false;

    function dibujar(todas) {
      const scroll = window.scrollY;
      barra.dibujar(scroll);
      if (!animado()) return;
      composiciones.forEach((c) => { if (todas || visibles.has(c.seccion)) c.dibujar(scroll); });
    }

    function alDesplazar() {
      if (cuadroPendiente) return;
      cuadroPendiente = true;
      requestAnimationFrame(() => { cuadroPendiente = false; dibujar(false); });
    }

    function medirTodo() {
      if (animado()) {
        composiciones.forEach((c) => c.ajustarAlto());   // primero los altos: mueven la página
        composiciones.forEach((c) => c.medir());
      }
      barra.medir();
      dibujar(true);
    }

    function cambiarModo() {
      raiz.classList.toggle('con-animacion', !estatica.matches);
      if (!animado()) volverAEstatica();
      medirTodo();
    }

    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target); });
      // Al salir de pantalla, cada composición queda en su estado exacto
      dibujar(true);
    });
    composiciones.forEach((c) => observador.observe(c.seccion));

    window.addEventListener('scroll', alDesplazar, { passive: true });
    window.addEventListener('resize', medirTodo);
    new ResizeObserver(medirTodo).observe($('relato'));
    estatica.addEventListener('change', cambiarModo);
    medirTodo();
  }

  // Si algo fallara, el relato queda completo y legible en su versión estática
  try {
    iniciar();
  } catch (error) {
    raiz.classList.remove('con-animacion');
    volverAEstatica();
    console.error(error);
  }
})();
