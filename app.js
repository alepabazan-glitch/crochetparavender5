/* ======================================================
   CROCHET PARA VENDER — LÓGICA DE LA APLICACIÓN
   HTML5 + CSS3 + JavaScript (ES6+) — sin frameworks.
   Toda la información se guarda en localStorage.
   ====================================================== */

(() => {
  "use strict";

  /* ----------------------------------------------------
     1. CLAVES DE ALMACENAMIENTO Y UTILIDADES DE STORAGE
     ---------------------------------------------------- */
  const KEYS = {
    usuario: "cpv_usuario",
    onboarding: "cpv_onboarding_completo",
    favoritos: "cpv_favoritos",
    realizados: "cpv_realizados",
    vistos: "cpv_vistos",
    materialesTengo: "cpv_materiales_tengo",
    produccion: "cpv_produccion",
    calculos: "cpv_calculos",
    ventas: "cpv_ventas",
    demoMeta: "cpv_demo_meta"
  };

  function leer(clave, valorPorDefecto) {
    try {
      const raw = localStorage.getItem(clave);
      if (raw === null) return valorPorDefecto;
      return JSON.parse(raw);
    } catch (e) {
      console.warn("No se pudo leer", clave, e);
      return valorPorDefecto;
    }
  }

  function guardar(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
      return true;
    } catch (e) {
      console.warn("No se pudo guardar", clave, e);
      return false;
    }
  }

  /* ----------------------------------------------------
     2. DATOS DE DEMOSTRACIÓN (se cargan una sola vez)
     ---------------------------------------------------- */
  function inicializarDatosDemo() {
    if (leer(KEYS.demoMeta, null)) return; // ya se inicializó antes

    const demoFavoritoId = 2;   // Osito amigurumi clásico
    const demoRealizadoId = 5;  // Posavasos flor a crochet
    const demoProduccionId = 9; // Individual navideño -> terminado

    guardar(KEYS.favoritos, [demoFavoritoId]);
    guardar(KEYS.realizados, [demoRealizadoId]);
    guardar(KEYS.vistos, [demoFavoritoId, demoRealizadoId, demoProduccionId]);
    guardar(KEYS.produccion, {
      [demoProduccionId]: { estado: "Terminado", fechaInicio: new Date().toISOString().slice(0, 10) }
    });

    const calc1Id = "demo-calc-1";
    const calc2Id = "demo-calc-2";
    guardar(KEYS.calculos, [
      {
        id: calc1Id,
        nombreProyecto: "Manta de cuadros granny",
        fecha: new Date().toISOString().slice(0, 10),
        hilo: 3800, otros: 200, horas: 14, valorHora: 1500, adicionales: 100,
        costoMateriales: 4000, costoManoObra: 21000, costoTotal: 25000,
        precioMinimo: 32500, precioRecomendado: 45000, ganancia: 20000, margen: 44,
        demo: true
      },
      {
        id: calc2Id,
        nombreProyecto: "Osito amigurumi clásico",
        fecha: new Date().toISOString().slice(0, 10),
        hilo: 900, otros: 100, horas: 4, valorHora: 1500, adicionales: 0,
        costoMateriales: 1000, costoManoObra: 6000, costoTotal: 7000,
        precioMinimo: 9100, precioRecomendado: 12600, ganancia: 5600, margen: 44,
        demo: true
      }
    ]);

    const ventaId = "demo-venta-1";
    guardar(KEYS.ventas, [
      { id: ventaId, nombre: "Posavasos flor a crochet", precio: 2500, fecha: new Date().toISOString().slice(0, 10), demo: true }
    ]);

    guardar(KEYS.demoMeta, {
      favoritoId: demoFavoritoId,
      realizadoId: demoRealizadoId,
      produccionId: demoProduccionId,
      calculoIds: [calc1Id, calc2Id],
      ventaId: ventaId,
      eliminada: false
    });
  }

  /* ----------------------------------------------------
     3. ESTADO EN MEMORIA (se sincroniza con localStorage)
     ---------------------------------------------------- */
  const estado = {
    proyectos: (window.PROYECTOS_DEMO || []).map(p => ({ ...p })),
    vistaActual: "vista-inicio",
    filtroActivo: "todos",
    subtabVentas: "calculadora",
    pasoActualDetalle: 0,
    proyectoDetalleId: null,
    proyectoParaEliminarCalculo: null
  };

  const FRASES_INSPIRADORAS = [
    "Hoy puede ser un gran día para crear una nueva pieza.",
    "Cada punto que tejés te acerca a tu próxima venta.",
    "Tu tiempo vale. Cobrá lo que tu trabajo realmente merece.",
    "Una pieza bien hecha siempre encuentra a su clienta ideal.",
    "Organizar tu producción también es parte de emprender.",
    "Empezá con un proyecto chico y construí tu catálogo de a poco."
  ];

  const ESTRATEGIAS = [
    { icono: "📸", titulo: "Cómo sacar mejores fotos", texto: "Fotografiá tus piezas con luz natural, cerca de una ventana y sin flash. Usá fondos simples para que el producto sea el protagonista.", consejo: "Sacá varias fotos y elegí la más nítida antes de publicar." },
    { icono: "🎨", titulo: "Cómo elegir el fondo", texto: "Los fondos neutros (blanco, madera clara, telas lisas) hacen que los colores del crochet resalten mucho más.", consejo: "Evitá fondos con estampados que compitan con tu producto." },
    { icono: "📘", titulo: "Cómo publicar en Facebook", texto: "Sumate a grupos locales de compra y venta, publicá con buena descripción y precio visible desde el inicio.", consejo: "Publicá siempre en el mismo horario para generar hábito en tus seguidoras." },
    { icono: "💬", titulo: "Cómo vender por WhatsApp", texto: "Armá un catálogo con fotos y precios organizados por carpetas, así podés enviarlo rápido ante cualquier consulta.", consejo: "Respondé siempre con el precio incluido, evitá dejarlo para después." },
    { icono: "🙋‍♀️", titulo: "Cómo responder consultas", texto: "Respondé rápido, con amabilidad y siempre aportando el precio y el tiempo de entrega estimado.", consejo: "Una respuesta rápida aumenta muchísimo las chances de cerrar la venta." },
    { icono: "🏷️", titulo: "Cómo calcular promociones", texto: "Antes de ofrecer un descuento, calculá tu costo real para no vender perdiendo dinero.", consejo: "Nunca ofrezcas descuentos sobre el precio mínimo calculado." },
    { icono: "🤝", titulo: "Cómo conseguir clientes", texto: "Pedí a tus primeras compradoras que compartan fotos usando tu producto, eso genera confianza en nuevas clientas.", consejo: "Ofrecé un pequeño regalo a quien te recomiende con una amiga." },
    { icono: "📈", titulo: "Cómo aumentar el precio", texto: "A medida que ganás experiencia y tus piezas mejoran, es normal y necesario ir ajustando el precio hacia arriba.", consejo: "Subí precios de a poco y explicá el valor de un trabajo hecho a mano." },
    { icono: "⚠️", titulo: "Errores más comunes", texto: "El error más frecuente es no cobrar la mano de obra y vender solamente al costo de los materiales.", consejo: "Usá siempre la calculadora antes de poner un precio definitivo." }
  ];

  const CATEGORIAS_FILTRO = [
    { id: "todos", etiqueta: "Todos" },
    { id: "nivel:Principiante", etiqueta: "Principiantes" },
    { id: "nivel:Intermedio", etiqueta: "Intermedio" },
    { id: "nivel:Avanzado", etiqueta: "Avanzado" },
    { id: "categoria:Decoracion", etiqueta: "Decoración" },
    { id: "categoria:Amigurumis", etiqueta: "Amigurumis" },
    { id: "categoria:Cocina", etiqueta: "Cocina" },
    { id: "categoria:Navidad", etiqueta: "Navidad" },
    { id: "categoria:Regalos", etiqueta: "Regalos" },
    { id: "tag:venta-rapida", etiqueta: "Venta rápida" },
    { id: "tag:mayor-ganancia", etiqueta: "Mayor ganancia" },
    { id: "tag:menor-tiempo", etiqueta: "Menor tiempo" }
  ];

  const INSIGNIAS = [
    { id: "primer-terminado", icono: "🏅", texto: "Primer proyecto terminado", condicion: s => s.realizados.length >= 1 },
    { id: "cinco-terminados", icono: "🎖️", texto: "Cinco proyectos realizados", condicion: s => s.realizados.length >= 5 },
    { id: "primera-venta", icono: "💰", texto: "Primera venta registrada", condicion: s => s.ventas.length >= 1 },
    { id: "diez-ventas", icono: "🏆", texto: "Diez ventas registradas", condicion: s => s.ventas.length >= 10 },
    { id: "primer-calculo", icono: "🧮", texto: "Primer cálculo realizado", condicion: s => s.calculos.length >= 1 }
  ];

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const formatoMoneda = n => "$" + Math.round(n).toLocaleString("es-AR");

  /* ----------------------------------------------------
     4. TOAST DE CONFIRMACIÓN
     ---------------------------------------------------- */
  let toastTimeout = null;
  function mostrarToast(mensaje) {
    const toast = $("#toast");
    toast.textContent = mensaje;
    toast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { toast.hidden = true; }, 2200);
  }

  /* ----------------------------------------------------
     5. MODAL DE CONFIRMACIÓN GENÉRICO
     ---------------------------------------------------- */
  function pedirConfirmacion(titulo, texto, alConfirmar) {
    const modal = $("#modal-confirmacion");
    $("#modal-titulo").textContent = titulo;
    $("#modal-texto").textContent = texto;
    modal.hidden = false;

    const btnConfirmar = $("#modal-confirmar");
    const btnCancelar = $("#modal-cancelar");

    const limpiar = () => {
      modal.hidden = true;
      btnConfirmar.removeEventListener("click", onConfirmar);
      btnCancelar.removeEventListener("click", onCancelar);
    };
    const onConfirmar = () => { limpiar(); alConfirmar(); };
    const onCancelar = () => { limpiar(); };

    btnConfirmar.addEventListener("click", onConfirmar);
    btnCancelar.addEventListener("click", onCancelar);
  }

  /* ----------------------------------------------------
     6. ONBOARDING (bienvenida + nombre)
     ---------------------------------------------------- */
  function iniciarOnboarding() {
    const onboardingCompleto = leer(KEYS.onboarding, false);
    const usuario = leer(KEYS.usuario, null);

    if (onboardingCompleto && usuario && usuario.nombre) {
      arrancarApp();
      return;
    }

    $("#pantalla-bienvenida").hidden = false;

    $("#btn-comenzar").addEventListener("click", () => {
      $("#pantalla-bienvenida").hidden = true;
      $("#pantalla-nombre").hidden = false;
      $("#input-nombre").focus();
    });

    $("#form-nombre").addEventListener("submit", e => {
      e.preventDefault();
      const nombre = $("#input-nombre").value.trim();
      if (!nombre) {
        $("#error-nombre").hidden = false;
        return;
      }
      $("#error-nombre").hidden = true;
      guardar(KEYS.usuario, { nombre });
      guardar(KEYS.onboarding, true);
      $("#pantalla-nombre").hidden = true;
      arrancarApp();
    });
  }

  /* ----------------------------------------------------
     7. ARRANQUE DE LA APP PRINCIPAL
     ---------------------------------------------------- */
  function arrancarApp() {
    inicializarDatosDemo();
    $("#app").hidden = false;
    configurarNavegacion();
    configurarBuscadorGlobal();
    configurarAccesosRapidos();
    configurarProyectos();
    configurarVentas();
    configurarConfiguracion();
    configurarModalVenta();
    renderInicio();
    renderProyectos();
    renderFavoritos();
    renderProduccion();
    renderHistorial();
    renderEstrategias();
    renderVentasRegistradas();
    renderProgreso();
    mostrarVista("vista-inicio");
  }

  /* ----------------------------------------------------
     8. NAVEGACIÓN ENTRE VISTAS
     ---------------------------------------------------- */
  const TITULOS_VISTA = {
    "vista-inicio": "Inicio",
    "vista-proyectos": "Proyectos",
    "vista-detalle": "Detalle del proyecto",
    "vista-favoritos": "Favoritos",
    "vista-produccion": "Producción",
    "vista-ventas": "Ventas",
    "vista-progreso": "Mi progreso",
    "vista-configuracion": "Configuración"
  };

  function mostrarVista(idVista) {
    $$(".vista").forEach(v => { v.hidden = (v.id !== idVista); });
    estado.vistaActual = idVista;
    $("#titulo-pantalla").textContent = TITULOS_VISTA[idVista] || "Crochet para Vender";

    const esPrincipal = ["vista-inicio", "vista-proyectos", "vista-produccion", "vista-ventas", "vista-progreso"].includes(idVista);
    $$(".nav-boton").forEach(b => b.classList.toggle("activo", b.dataset.vista === idVista));
    $("#navegacion-inferior").style.display = esPrincipal || idVista === "vista-favoritos" || idVista === "vista-detalle" || idVista === "vista-configuracion" ? "flex" : "none";

    $("#contenido-principal").scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    window.scrollTo(0, 0);

    if (idVista === "vista-progreso") renderProgreso();
    if (idVista === "vista-produccion") renderProduccion();
    if (idVista === "vista-favoritos") renderFavoritos();
  }

  function configurarNavegacion() {
    $$(".nav-boton").forEach(boton => {
      boton.addEventListener("click", () => mostrarVista(boton.dataset.vista));
    });
    $$("[data-volver]").forEach(boton => {
      boton.addEventListener("click", () => mostrarVista(boton.dataset.volver));
    });
    $("#btn-ir-configuracion").addEventListener("click", () => mostrarVista("vista-configuracion"));
  }

  function configurarAccesosRapidos() {
    $$("[data-accion]").forEach(el => {
      el.addEventListener("click", () => {
        const accion = el.dataset.accion;
        if (accion === "ir-proyectos") mostrarVista("vista-proyectos");
        if (accion === "continuar-aprendiendo") mostrarVista("vista-proyectos");
        if (accion === "ver-favoritos") mostrarVista("vista-favoritos");
        if (accion === "calcular-precio") { mostrarVista("vista-ventas"); cambiarSubtabVentas("calculadora"); }
        if (accion === "organizar-produccion") mostrarVista("vista-produccion");
      });
    });
  }

  /* ----------------------------------------------------
     9. BUSCADOR GLOBAL
     ---------------------------------------------------- */
  function configurarBuscadorGlobal() {
    const contenedor = $("#buscador-global");
    const btn = $("#btn-buscar-global");
    const input = $("#input-buscador-global");
    const resultados = $("#resultados-buscador-global");

    btn.addEventListener("click", () => {
      contenedor.hidden = !contenedor.hidden;
      if (!contenedor.hidden) input.focus();
      else { input.value = ""; resultados.innerHTML = ""; }
    });

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { resultados.innerHTML = ""; return; }
      const encontrados = buscarProyectos(q).slice(0, 8);
      if (encontrados.length === 0) {
        resultados.innerHTML = `<p class="estado-vacio" style="padding:14px;">No encontramos proyectos con esa búsqueda.</p>`;
        return;
      }
      resultados.innerHTML = encontrados.map(p => `
        <div class="resultado-item-global" data-id="${p.id}">
          <img src="${p.imagen}" alt="" loading="lazy">
          <div><strong>${p.nombre}</strong><br><span style="color:var(--gris-claro); font-size:.78rem;">${p.categoria} · ${p.nivel}</span></div>
        </div>`).join("");
      $$(".resultado-item-global", resultados).forEach(el => {
        el.addEventListener("click", () => {
          abrirDetalleProyecto(Number(el.dataset.id));
          contenedor.hidden = true;
          input.value = "";
          resultados.innerHTML = "";
        });
      });
    });
  }

  function buscarProyectos(q) {
    q = q.toLowerCase();
    return estado.proyectos.filter(p =>
      p.nombre.toLowerCase().includes(q) ||
      p.categoria.toLowerCase().includes(q) ||
      p.nivel.toLowerCase().includes(q)
    );
  }

  /* ----------------------------------------------------
     10. VISTA INICIO
     ---------------------------------------------------- */
  function renderInicio() {
    const usuario = leer(KEYS.usuario, { nombre: "" });
    $("#texto-saludo").textContent = `Hola ${usuario.nombre || ""} 👋`;
    const fraseIdx = new Date().getDate() % FRASES_INSPIRADORAS.length;
    $("#frase-inspiradora").textContent = FRASES_INSPIRADORAS[fraseIdx];

    const destacado = obtenerProyectoDestacado();
    const cont = $("#proyecto-destacado");
    if (!destacado) { cont.innerHTML = ""; return; }
    cont.innerHTML = `
      <img src="${destacado.imagen}" alt="Foto de referencia de ${destacado.nombre}" loading="lazy">
      <div class="tarjeta-destacada-cuerpo">
        <h3>${destacado.nombre}</h3>
        <div class="chip-fila">
          <span class="chip">${destacado.nivel}</span>
          <span class="chip">${destacado.tiempoTexto}</span>
        </div>
        <p class="precio-sugerido">Precio sugerido: ${formatoMoneda(destacado.precioRecomendado)}</p>
        <button class="boton-primario" data-ver="${destacado.id}">Ver proyecto</button>
      </div>`;
    cont.querySelector("[data-ver]").addEventListener("click", () => abrirDetalleProyecto(destacado.id));
  }

  function obtenerProyectoDestacado() {
    if (estado.proyectos.length === 0) return null;
    const hoy = new Date();
    const indice = (hoy.getFullYear() + hoy.getMonth() + hoy.getDate()) % estado.proyectos.length;
    return estado.proyectos[indice];
  }

  /* ----------------------------------------------------
     11. VISTA PROYECTOS: buscador + filtros + grilla
     ---------------------------------------------------- */
  function configurarProyectos() {
    const filtrosCont = $("#filtros-proyectos");
    filtrosCont.innerHTML = CATEGORIAS_FILTRO.map(f =>
      `<button type="button" class="filtro-boton ${f.id === "todos" ? "activo" : ""}" data-filtro="${f.id}">${f.etiqueta}</button>`
    ).join("");
    $$(".filtro-boton", filtrosCont).forEach(btn => {
      btn.addEventListener("click", () => {
        estado.filtroActivo = btn.dataset.filtro;
        $$(".filtro-boton", filtrosCont).forEach(b => b.classList.toggle("activo", b === btn));
        renderProyectos();
      });
    });
    $("#input-buscador-proyectos").addEventListener("input", renderProyectos);
  }

  function proyectosFiltrados() {
    const q = $("#input-buscador-proyectos").value.trim().toLowerCase();
    let lista = estado.proyectos;

    if (q) {
      lista = lista.filter(p =>
        p.nombre.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q) ||
        p.nivel.toLowerCase().includes(q)
      );
    }

    const filtro = estado.filtroActivo;
    if (filtro && filtro !== "todos") {
      const [tipo, valor] = filtro.split(":");
      lista = lista.filter(p => {
        if (tipo === "nivel") return p.nivel === valor;
        if (tipo === "categoria") return p.categoria === valor;
        if (tipo === "tag") return p.tags.includes(valor);
        return true;
      });
    }
    return lista;
  }

  function renderProyectos() {
    const favoritos = leer(KEYS.favoritos, []);
    const lista = proyectosFiltrados();
    const cont = $("#lista-proyectos");
    const mensajeVacio = $("#mensaje-sin-resultados");

    if (lista.length === 0) {
      cont.innerHTML = "";
      mensajeVacio.hidden = false;
      return;
    }
    mensajeVacio.hidden = true;

    cont.innerHTML = lista.map(p => tarjetaProyectoHTML(p, favoritos.includes(p.id))).join("");
    enlazarTarjetasProyecto(cont);
  }

  function tarjetaProyectoHTML(p, esFavorito) {
    return `
      <div class="tarjeta-proyecto" data-id="${p.id}">
        <img src="${p.imagen}" alt="Foto de referencia de ${p.nombre}" loading="lazy" data-abrir="${p.id}">
        <div class="tarjeta-proyecto-cuerpo">
          <h3 data-abrir="${p.id}">${p.nombre}</h3>
          <span class="tarjeta-meta">${p.categoria} · ${p.nivel} · ${p.tiempoTexto}</span>
          <span class="tarjeta-precio">${formatoMoneda(p.precioRecomendado)}</span>
          <div class="tarjeta-botones">
            <button class="btn-ver-proyecto" type="button" data-abrir="${p.id}">Ver proyecto</button>
            <button class="btn-favorito ${esFavorito ? "activo" : ""}" type="button" data-fav="${p.id}" aria-label="Agregar a favoritos">${esFavorito ? "❤️" : "🤍"}</button>
          </div>
        </div>
      </div>`;
  }

  function enlazarTarjetasProyecto(cont) {
    $$("[data-abrir]", cont).forEach(el => {
      el.addEventListener("click", () => abrirDetalleProyecto(Number(el.dataset.abrir)));
    });
    $$("[data-fav]", cont).forEach(el => {
      el.addEventListener("click", () => {
        alternarFavorito(Number(el.dataset.fav));
        renderProyectos();
        renderFavoritos();
      });
    });
  }

  function alternarFavorito(id) {
    let favoritos = leer(KEYS.favoritos, []);
    if (favoritos.includes(id)) {
      favoritos = favoritos.filter(f => f !== id);
      mostrarToast("Proyecto quitado de favoritos.");
    } else {
      favoritos.push(id);
      mostrarToast("Proyecto agregado a favoritos.");
    }
    guardar(KEYS.favoritos, favoritos);
  }

  /* ----------------------------------------------------
     12. VISTA FAVORITOS
     ---------------------------------------------------- */
  function renderFavoritos() {
    const favoritos = leer(KEYS.favoritos, []);
    const cont = $("#lista-favoritos");
    const vacio = $("#favoritos-vacio");
    const proyectos = estado.proyectos.filter(p => favoritos.includes(p.id));

    if (proyectos.length === 0) {
      cont.innerHTML = "";
      vacio.hidden = false;
      return;
    }
    vacio.hidden = true;
    cont.innerHTML = proyectos.map(p => tarjetaProyectoHTML(p, true)).join("");
    enlazarTarjetasProyecto(cont);
  }

  /* ----------------------------------------------------
     13. DETALLE DE PROYECTO
     ---------------------------------------------------- */
  function marcarVisto(id) {
    const vistos = leer(KEYS.vistos, []);
    if (!vistos.includes(id)) {
      vistos.push(id);
      guardar(KEYS.vistos, vistos);
    }
  }

  function abrirDetalleProyecto(id) {
    const proyecto = estado.proyectos.find(p => p.id === id);
    if (!proyecto) return;
    estado.proyectoDetalleId = id;
    estado.pasoActualDetalle = 0;
    marcarVisto(id);
    renderDetalleProyecto(proyecto);
    mostrarVista("vista-detalle");
  }

  function renderDetalleProyecto(p) {
    const favoritos = leer(KEYS.favoritos, []);
    const realizados = leer(KEYS.realizados, []);
    const materialesTengo = leer(KEYS.materialesTengo, {});
    const marcados = materialesTengo[p.id] || [];

    const esFavorito = favoritos.includes(p.id);
    const esRealizado = realizados.includes(p.id);

    const html = `
      <div class="detalle-encabezado">
        <img src="${p.imagen}" alt="Foto de referencia de ${p.nombre}">
        <h2>${p.nombre}</h2>
        <div class="chip-fila">
          <span class="chip">${p.categoria}</span>
          <span class="chip">${p.nivel}</span>
        </div>
        <span class="detalle-tiempo">⏱️ ${p.tiempoTexto}</span>
        <p class="detalle-descripcion">${p.descripcion}</p>
      </div>

      <div class="bloque-detalle">
        <h3>Materiales</h3>
        <ul class="lista-materiales" id="lista-materiales-detalle">
          ${p.materiales.map((m, i) => `
            <li class="material-item ${marcados.includes(i) ? "tengo" : ""}" data-indice="${i}">
              <input type="checkbox" ${marcados.includes(i) ? "checked" : ""} aria-label="Ya tengo ${m.nombre}">
              <span>${m.nombre}</span>
            </li>`).join("")}
        </ul>
      </div>

      <div class="bloque-detalle">
        <h3>Paso a paso</h3>
        <div class="pasos-carrusel" id="pasos-carrusel">
          ${p.pasos.map(paso => `
            <div class="paso-tarjeta" data-paso="${paso.numero}">
              <img src="${paso.imagen}" alt="Gráfico del paso ${paso.numero}" loading="lazy">
              <div class="paso-tarjeta-cuerpo">
                <span class="paso-numero">Paso ${paso.numero}</span>
                <p>${paso.texto}</p>
              </div>
            </div>`).join("")}
        </div>
        <div class="pasos-nav">
          <button type="button" id="btn-paso-anterior" class="boton-secundario">Anterior</button>
          <button type="button" id="btn-paso-siguiente" class="boton-secundario">Siguiente</button>
        </div>
      </div>

      <div class="bloque-detalle">
        <h3>Consejos</h3>
        <ul class="lista-consejos">
          ${p.consejos.map(c => `<li>${c}</li>`).join("")}
        </ul>
      </div>

      <div class="bloque-detalle">
        <h3>Precio sugerido</h3>
        <div class="tarjeta-precio-destacada">
          <div class="fila-precio"><span>Costo aproximado</span><span>${formatoMoneda(p.costoTotal)}</span></div>
          <div class="fila-precio"><span>Precio mínimo sugerido</span><span>${formatoMoneda(p.precioMinimo)}</span></div>
          <div class="fila-precio"><span>Precio recomendado</span><span>${formatoMoneda(p.precioRecomendado)}</span></div>
          <div class="fila-precio"><span>Ganancia estimada</span><span>${formatoMoneda(p.gananciaEstimada)}</span></div>
        </div>
      </div>

      <button type="button" class="boton-secundario" style="width:100%; margin-bottom:10px;" id="btn-detalle-produccion">🗂️ Agregar a producción</button>

      <div class="botones-detalle-inferior">
        <button type="button" class="btn-detalle-favorito ${esFavorito ? "activo" : ""}" id="btn-detalle-favorito">❤️ Favorito</button>
        <button type="button" class="btn-detalle-realizado ${esRealizado ? "activo" : ""}" id="btn-detalle-realizado">✔ ${esRealizado ? "Realizado" : "Marcar realizado"}</button>
        <button type="button" class="btn-detalle-compartir" id="btn-detalle-compartir">📤 Compartir</button>
      </div>
    `;
    $("#detalle-contenido").innerHTML = html;
    enlazarDetalleEventos(p);
    actualizarCarruselPasos();
  }

  function enlazarDetalleEventos(p) {
    $$("#lista-materiales-detalle .material-item").forEach(item => {
      item.addEventListener("click", (ev) => {
        if (ev.target.tagName.toLowerCase() === "input") return; // el input ya dispara change
        item.querySelector("input").checked = !item.querySelector("input").checked;
        item.querySelector("input").dispatchEvent(new Event("change"));
      });
      item.querySelector("input").addEventListener("change", (ev) => {
        const idx = Number(item.dataset.indice);
        const materialesTengo = leer(KEYS.materialesTengo, {});
        const lista = new Set(materialesTengo[p.id] || []);
        if (ev.target.checked) lista.add(idx); else lista.delete(idx);
        materialesTengo[p.id] = Array.from(lista);
        guardar(KEYS.materialesTengo, materialesTengo);
        item.classList.toggle("tengo", ev.target.checked);
      });
    });

    $("#btn-paso-anterior").addEventListener("click", () => moverPaso(-1, p));
    $("#btn-paso-siguiente").addEventListener("click", () => moverPaso(1, p));

    $("#btn-detalle-favorito").addEventListener("click", () => {
      alternarFavorito(p.id);
      const activo = leer(KEYS.favoritos, []).includes(p.id);
      $("#btn-detalle-favorito").classList.toggle("activo", activo);
    });

    $("#btn-detalle-realizado").addEventListener("click", () => {
      let realizados = leer(KEYS.realizados, []);
      const yaEstaba = realizados.includes(p.id);
      if (yaEstaba) {
        realizados = realizados.filter(r => r !== p.id);
      } else {
        realizados.push(p.id);
        mostrarToast("Proyecto marcado como realizado.");
      }
      guardar(KEYS.realizados, realizados);
      const activo = leer(KEYS.realizados, []).includes(p.id);
      const btn = $("#btn-detalle-realizado");
      btn.classList.toggle("activo", activo);
      btn.textContent = activo ? "✔ Realizado" : "✔ Marcar realizado";
    });

    $("#btn-detalle-produccion").addEventListener("click", () => {
      const produccion = leer(KEYS.produccion, {});
      if (produccion[p.id]) {
        mostrarToast("Este proyecto ya está en tu producción.");
        return;
      }
      iniciarProduccion(p.id);
      mostrarToast("Proyecto agregado a producción.");
      renderProduccion();
    });

    $("#btn-detalle-compartir").addEventListener("click", async () => {
      const texto = `Mirá este proyecto de crochet: ${p.nombre} — Precio sugerido: ${formatoMoneda(p.precioRecomendado)} (Crochet para Vender)`;
      if (navigator.share) {
        try { await navigator.share({ title: p.nombre, text: texto }); return; } catch (e) { /* cancelado */ }
      }
      try {
        await navigator.clipboard.writeText(texto);
        mostrarToast("Texto copiado para compartir.");
      } catch (e) {
        mostrarToast("No se pudo compartir en este dispositivo.");
      }
    });
  }

  function moverPaso(direccion, p) {
    const total = p.pasos.length;
    estado.pasoActualDetalle = Math.min(total - 1, Math.max(0, estado.pasoActualDetalle + direccion));
    actualizarCarruselPasos();
  }

  function actualizarCarruselPasos() {
    const p = estado.proyectos.find(pr => pr.id === estado.proyectoDetalleId);
    if (!p) return;
    const carrusel = $("#pasos-carrusel");
    const tarjetas = $$(".paso-tarjeta", carrusel);
    if (tarjetas[estado.pasoActualDetalle]) {
      carrusel.scrollTo({ left: tarjetas[estado.pasoActualDetalle].offsetLeft - 12, behavior: "smooth" });
    }
    $("#btn-paso-anterior").disabled = estado.pasoActualDetalle === 0;
    $("#btn-paso-siguiente").disabled = estado.pasoActualDetalle === p.pasos.length - 1;
  }

  /* ----------------------------------------------------
     14. PRODUCCIÓN
     ---------------------------------------------------- */
  const ESTADOS_PRODUCCION = ["Pendiente", "En proceso", "Terminado", "Vendido"];

  function iniciarProduccion(id) {
    const produccion = leer(KEYS.produccion, {});
    if (!produccion[id]) {
      produccion[id] = { estado: "Pendiente", fechaInicio: new Date().toISOString().slice(0, 10) };
      guardar(KEYS.produccion, produccion);
    }
  }

  function configurarFiltrosProduccion() {
    const cont = $("#filtros-produccion");
    const filtros = [
      { id: "todos", etiqueta: "Todos" },
      { id: "Pendiente", etiqueta: "Pendientes" },
      { id: "En proceso", etiqueta: "En proceso" },
      { id: "Terminado", etiqueta: "Terminados" },
      { id: "Vendido", etiqueta: "Vendidos" }
    ];
    cont.innerHTML = filtros.map(f => `<button type="button" class="filtro-boton ${f.id === "todos" ? "activo" : ""}" data-filtro-prod="${f.id}">${f.etiqueta}</button>`).join("");
    $$(".filtro-boton", cont).forEach(btn => {
      btn.addEventListener("click", () => {
        $$(".filtro-boton", cont).forEach(b => b.classList.toggle("activo", b === btn));
        renderProduccion(btn.dataset.filtroProd);
      });
    });
  }

  function renderProduccion(filtro) {
    if (!$("#filtros-produccion").innerHTML) configurarFiltrosProduccion();
    filtro = filtro || "todos";
    const produccion = leer(KEYS.produccion, {});
    let entradas = Object.keys(produccion).map(id => ({ id: Number(id), ...produccion[id] }));

    if (filtro !== "todos") entradas = entradas.filter(e => e.estado === filtro);

    const cont = $("#lista-produccion");
    const vacio = $("#produccion-vacio");

    if (entradas.length === 0) {
      cont.innerHTML = "";
      vacio.hidden = Object.keys(produccion).length !== 0;
      if (Object.keys(produccion).length === 0) vacio.hidden = false;
      return;
    }
    vacio.hidden = true;

    cont.innerHTML = entradas.map(e => {
      const p = estado.proyectos.find(pr => pr.id === e.id);
      if (!p) return "";
      return `
        <div class="tarjeta-produccion" data-id="${p.id}">
          <img src="${p.imagen}" alt="Foto de referencia de ${p.nombre}" loading="lazy">
          <div class="tarjeta-produccion-info">
            <h4>${p.nombre}</h4>
            <p>Inicio: ${e.fechaInicio}</p>
            <p class="tarjeta-produccion-precio">${formatoMoneda(p.precioRecomendado)}</p>
            <select class="select-estado" data-id-estado="${p.id}" aria-label="Estado de producción de ${p.nombre}">
              ${ESTADOS_PRODUCCION.map(est => `<option value="${est}" ${est === e.estado ? "selected" : ""}>${est}</option>`).join("")}
            </select>
          </div>
        </div>`;
    }).join("");

    $$(".select-estado", cont).forEach(sel => {
      sel.addEventListener("change", () => {
        const id = sel.dataset.idEstado;
        const produccion = leer(KEYS.produccion, {});
        if (produccion[id]) {
          produccion[id].estado = sel.value;
          guardar(KEYS.produccion, produccion);
          mostrarToast("Registro actualizado.");
          if (sel.value === "Vendido") renderProgreso();
        }
      });
    });
  }

  /* ----------------------------------------------------
     15. VENTAS: subtabs + calculadora + historial + ventas
     ---------------------------------------------------- */
  function configurarVentas() {
    $$(".subtab").forEach(tab => {
      tab.addEventListener("click", () => cambiarSubtabVentas(tab.dataset.subtab));
    });
    configurarCalculadora();
    $("#btn-nueva-venta").addEventListener("click", () => abrirModalVenta());
  }

  function cambiarSubtabVentas(nombre) {
    estado.subtabVentas = nombre;
    $$(".subtab").forEach(t => t.classList.toggle("activa", t.dataset.subtab === nombre));
    $$(".subvista").forEach(v => v.hidden = true);
    const mapa = {
      calculadora: "#subvista-calculadora",
      historial: "#subvista-historial",
      estrategias: "#subvista-estrategias",
      "ventas-registradas": "#subvista-ventas-registradas"
    };
    $(mapa[nombre]).hidden = false;
    if (nombre === "historial") renderHistorial();
    if (nombre === "ventas-registradas") renderVentasRegistradas();
  }

  function configurarCalculadora() {
    $("#form-calculadora").addEventListener("submit", e => {
      e.preventDefault();
      const hilo = Number($("#calc-hilo").value) || 0;
      const otros = Number($("#calc-otros").value) || 0;
      const horas = Number($("#calc-horas").value) || 0;
      const valorHora = Number($("#calc-valor-hora").value) || 1500;
      const adicionales = Number($("#calc-adicionales").value) || 0;

      if (hilo === 0 && otros === 0 && horas === 0 && adicionales === 0) {
        $("#error-calculadora").hidden = false;
        return;
      }
      $("#error-calculadora").hidden = true;

      const costoMateriales = hilo + otros;
      const costoManoObra = horas * valorHora;
      const costoTotal = costoMateriales + costoManoObra + adicionales;
      const precioMinimo = Math.round((costoTotal * 1.3) / 10) * 10;
      const precioRecomendado = Math.round((costoTotal * 1.8) / 10) * 10;
      const ganancia = precioRecomendado - costoTotal;
      const margen = costoTotal > 0 ? Math.round((ganancia / precioRecomendado) * 100) : 0;

      estado.ultimoCalculo = {
        nombreProyecto: $("#calc-proyecto").value.trim() || "Proyecto sin nombre",
        hilo, otros, horas, valorHora, adicionales,
        costoMateriales, costoManoObra, costoTotal,
        precioMinimo, precioRecomendado, ganancia, margen
      };
      renderResultadoCalculadora(estado.ultimoCalculo);
    });
  }

  function renderResultadoCalculadora(c) {
    const cont = $("#resultado-calculadora");
    cont.hidden = false;
    cont.innerHTML = `
      <h3>Resultado del cálculo</h3>
      <div class="fila-resultado"><span>Costo de materiales</span><span>${formatoMoneda(c.costoMateriales)}</span></div>
      <div class="fila-resultado"><span>Costo de mano de obra</span><span>${formatoMoneda(c.costoManoObra)}</span></div>
      <div class="fila-resultado"><span>Costo final</span><span>${formatoMoneda(c.costoTotal)}</span></div>
      <div class="fila-resultado"><span>Precio mínimo</span><span>${formatoMoneda(c.precioMinimo)}</span></div>
      <div class="fila-resultado"><span>Precio recomendado</span><span>${formatoMoneda(c.precioRecomendado)}</span></div>
      <div class="fila-resultado"><span>Margen de ganancia</span><span>${c.margen}%</span></div>
      <div class="fila-resultado"><span>Ganancia estimada</span><span>${formatoMoneda(c.ganancia)}</span></div>
      <button type="button" class="boton-primario" id="btn-guardar-calculo">Guardar cálculo</button>
    `;
    $("#btn-guardar-calculo").addEventListener("click", () => {
      const calculos = leer(KEYS.calculos, []);
      calculos.unshift({
        id: "calc-" + Date.now(),
        fecha: new Date().toISOString().slice(0, 10),
        demo: false,
        ...estado.ultimoCalculo
      });
      guardar(KEYS.calculos, calculos);
      mostrarToast("Cálculo guardado correctamente.");
      renderHistorial();
      renderProgreso();
    });
  }

  function renderHistorial() {
    const calculos = leer(KEYS.calculos, []);
    const cont = $("#lista-historial");
    const vacio = $("#historial-vacio");
    if (calculos.length === 0) { cont.innerHTML = ""; vacio.hidden = false; return; }
    vacio.hidden = true;
    cont.innerHTML = calculos.map(c => `
      <div class="item-historial" data-id="${c.id}">
        <div class="item-historial-fila">
          <div>
            <h4>${c.nombreProyecto}</h4>
            <p>${c.fecha}</p>
            <p>Precio sugerido: <strong>${formatoMoneda(c.precioRecomendado)}</strong></p>
            <p class="ganancia">Ganancia: ${formatoMoneda(c.ganancia)}</p>
          </div>
        </div>
        <div class="item-historial-botones">
          <button type="button" class="btn-editar-item" data-editar="${c.id}">Editar</button>
          <button type="button" class="btn-eliminar-item" data-eliminar="${c.id}">Eliminar</button>
        </div>
      </div>`).join("");

    $$("[data-editar]", cont).forEach(btn => btn.addEventListener("click", () => editarCalculo(btn.dataset.editar)));
    $$("[data-eliminar]", cont).forEach(btn => btn.addEventListener("click", () => eliminarCalculo(btn.dataset.eliminar)));
  }

  function editarCalculo(id) {
    const calculos = leer(KEYS.calculos, []);
    const c = calculos.find(cal => cal.id === id);
    if (!c) return;
    cambiarSubtabVentas("calculadora");
    $("#calc-proyecto").value = c.nombreProyecto;
    $("#calc-hilo").value = c.hilo;
    $("#calc-otros").value = c.otros;
    $("#calc-horas").value = c.horas;
    $("#calc-valor-hora").value = c.valorHora;
    $("#calc-adicionales").value = c.adicionales;
    mostrarToast("Editá los valores y volvé a calcular.");
  }

  function eliminarCalculo(id) {
    pedirConfirmacion("¿Deseás eliminar este cálculo?", "Esta acción no podrá deshacerse.", () => {
      let calculos = leer(KEYS.calculos, []);
      calculos = calculos.filter(c => c.id !== id);
      guardar(KEYS.calculos, calculos);
      mostrarToast("Elemento eliminado.");
      renderHistorial();
      renderProgreso();
    });
  }

  /* ----------------------------------------------------
     16. ESTRATEGIAS PARA VENDER
     ---------------------------------------------------- */
  function renderEstrategias() {
    $("#lista-estrategias").innerHTML = ESTRATEGIAS.map(e => `
      <div class="tarjeta-estrategia">
        <span class="estrategia-icono">${e.icono}</span>
        <div>
          <h4>${e.titulo}</h4>
          <p>${e.texto}</p>
          <p class="consejo-practico">💡 ${e.consejo}</p>
        </div>
      </div>`).join("");
  }

  /* ----------------------------------------------------
     17. VENTAS REGISTRADAS + MODAL
     ---------------------------------------------------- */
  function configurarModalVenta() {
    $("#btn-cancelar-venta").addEventListener("click", cerrarModalVenta);
    $("#form-venta").addEventListener("submit", e => {
      e.preventDefault();
      const nombre = $("#venta-nombre").value.trim();
      const precio = Number($("#venta-precio").value);
      if (!nombre || !precio || precio <= 0) {
        $("#error-venta").hidden = false;
        return;
      }
      $("#error-venta").hidden = true;
      const ventas = leer(KEYS.ventas, []);
      ventas.unshift({ id: "venta-" + Date.now(), nombre, precio, fecha: new Date().toISOString().slice(0, 10), demo: false });
      guardar(KEYS.ventas, ventas);
      cerrarModalVenta();
      mostrarToast("¡Venta registrada!");
      renderVentasRegistradas();
      renderProgreso();
    });
  }

  function abrirModalVenta() {
    $("#venta-nombre").value = "";
    $("#venta-precio").value = "";
    $("#error-venta").hidden = true;
    $("#modal-venta").hidden = false;
    $("#venta-nombre").focus();
  }
  function cerrarModalVenta() { $("#modal-venta").hidden = true; }

  function renderVentasRegistradas() {
    const ventas = leer(KEYS.ventas, []);
    const cont = $("#lista-ventas");
    const vacio = $("#ventas-vacio");
    if (ventas.length === 0) { cont.innerHTML = ""; vacio.hidden = false; return; }
    vacio.hidden = true;
    cont.innerHTML = ventas.map(v => `
      <div class="item-historial" data-id="${v.id}">
        <div class="item-historial-fila">
          <div>
            <h4>${v.nombre}</h4>
            <p>${v.fecha}</p>
            <p class="ganancia">Vendido por ${formatoMoneda(v.precio)}</p>
          </div>
        </div>
        <div class="item-historial-botones">
          <button type="button" class="btn-eliminar-item" data-eliminar-venta="${v.id}">Eliminar</button>
        </div>
      </div>`).join("");
    $$("[data-eliminar-venta]", cont).forEach(btn => {
      btn.addEventListener("click", () => {
        pedirConfirmacion("¿Deseás eliminar esta venta?", "Esta acción no podrá deshacerse.", () => {
          let ventas = leer(KEYS.ventas, []);
          ventas = ventas.filter(v => v.id !== btn.dataset.eliminarVenta);
          guardar(KEYS.ventas, ventas);
          mostrarToast("Elemento eliminado.");
          renderVentasRegistradas();
          renderProgreso();
        });
      });
    });
  }

  /* ----------------------------------------------------
     18. MI PROGRESO + INSIGNIAS
     ---------------------------------------------------- */
  function renderProgreso() {
    const vistos = leer(KEYS.vistos, []);
    const realizados = leer(KEYS.realizados, []);
    const favoritos = leer(KEYS.favoritos, []);
    const ventas = leer(KEYS.ventas, []);
    const calculos = leer(KEYS.calculos, []);
    const totalProyectos = estado.proyectos.length || 1;

    const porcentaje = Math.min(100, Math.round(
      ((vistos.length * 0.3 + realizados.length * 1.5 + ventas.length * 1.2 + calculos.length * 0.6) / (totalProyectos)) * 100
    ));

    $("#progreso-porcentaje-texto").textContent = `Has completado el ${porcentaje} % del curso.`;
    $("#barra-progreso-relleno").style.width = porcentaje + "%";

    $("#progreso-metricas").innerHTML = `
      <div class="metrica"><strong>${vistos.length}</strong><span>Proyectos vistos</span></div>
      <div class="metrica"><strong>${realizados.length}</strong><span>Proyectos realizados</span></div>
      <div class="metrica"><strong>${favoritos.length}</strong><span>Favoritos</span></div>
      <div class="metrica"><strong>${ventas.length}</strong><span>Piezas vendidas</span></div>
      <div class="metrica"><strong>${calculos.length}</strong><span>Cálculos realizados</span></div>
    `;

    const ultimoRealizadoId = realizados[realizados.length - 1];
    const ultimoRealizado = estado.proyectos.find(p => p.id === ultimoRealizadoId);
    const proyectoMasRentable = [...estado.proyectos].sort((a, b) => b.gananciaEstimada - a.gananciaEstimada)[0];
    const favoritoId = favoritos[favoritos.length - 1];
    const proyectoFavorito = estado.proyectos.find(p => p.id === favoritoId);

    $("#progreso-destacados").innerHTML = `
      <p><strong>Último proyecto realizado:</strong> ${ultimoRealizado ? ultimoRealizado.nombre : "Todavía no marcaste ninguno."}</p>
      <p><strong>Proyecto más rentable:</strong> ${proyectoMasRentable ? proyectoMasRentable.nombre : "-"}</p>
      <p><strong>Proyecto favorito:</strong> ${proyectoFavorito ? proyectoFavorito.nombre : "Todavía no agregaste favoritos."}</p>
    `;

    const estadoInsignias = { realizados, ventas, calculos };
    $("#grilla-insignias").innerHTML = INSIGNIAS.map(ins => `
      <div class="insignia ${ins.condicion(estadoInsignias) ? "lograda" : ""}">
        <span class="insignia-icono">${ins.icono}</span>
        <span>${ins.texto}</span>
      </div>`).join("");

    $("#config-nombre").value = leer(KEYS.usuario, { nombre: "" }).nombre;
  }

  /* ----------------------------------------------------
     19. CONFIGURACIÓN
     ---------------------------------------------------- */
  function configurarConfiguracion() {
    $("#config-nombre").value = leer(KEYS.usuario, { nombre: "" }).nombre;

    $("#btn-guardar-nombre").addEventListener("click", () => {
      const nombre = $("#config-nombre").value.trim();
      if (!nombre) { mostrarToast("Escribí un nombre válido."); return; }
      guardar(KEYS.usuario, { nombre });
      mostrarToast("Registro actualizado.");
      renderInicio();
    });

    $$("[data-accion-config]").forEach(btn => {
      btn.addEventListener("click", () => manejarAccionConfiguracion(btn.dataset.accionConfig));
    });
  }

  function manejarAccionConfiguracion(accion) {
    const acciones = {
      "restablecer-progreso": {
        titulo: "¿Restablecer tu progreso?",
        texto: "Se borrarán tus proyectos vistos, realizados y tu producción. Esta acción no podrá deshacerse.",
        ejecutar: () => {
          guardar(KEYS.vistos, []);
          guardar(KEYS.realizados, []);
          guardar(KEYS.produccion, {});
          guardar(KEYS.materialesTengo, {});
        }
      },
      "eliminar-favoritos": {
        titulo: "¿Eliminar tus favoritos?",
        texto: "Se eliminará la lista completa de proyectos favoritos. Esta acción no podrá deshacerse.",
        ejecutar: () => guardar(KEYS.favoritos, [])
      },
      "eliminar-calculos": {
        titulo: "¿Eliminar tus cálculos?",
        texto: "Se eliminará todo el historial de cálculos guardados. Esta acción no podrá deshacerse.",
        ejecutar: () => guardar(KEYS.calculos, [])
      },
      "eliminar-ventas": {
        titulo: "¿Eliminar tus ventas?",
        texto: "Se eliminará el registro completo de ventas realizadas. Esta acción no podrá deshacerse.",
        ejecutar: () => guardar(KEYS.ventas, [])
      },
      "eliminar-demo": {
        titulo: "¿Eliminar los datos de demostración?",
        texto: "Se quitarán los ejemplos iniciales (favorito, cálculos, venta y producción de muestra). Tus propios datos no se verán afectados.",
        ejecutar: eliminarDatosDemo
      },
      "eliminar-todo": {
        titulo: "¿Eliminar todos los datos?",
        texto: "Se borrará toda la información guardada en la aplicación, incluyendo tu nombre. Esta acción no podrá deshacerse.",
        ejecutar: () => {
          Object.values(KEYS).forEach(k => localStorage.removeItem(k));
        }
      }
    };
    const a = acciones[accion];
    if (!a) return;
    pedirConfirmacion(a.titulo, a.texto, () => {
      a.ejecutar();
      mostrarToast("Registro actualizado.");
      renderTodo();
      if (accion === "eliminar-todo") {
        location.reload();
      }
    });
  }

  function eliminarDatosDemo() {
    const meta = leer(KEYS.demoMeta, null);
    if (!meta) return;
    let favoritos = leer(KEYS.favoritos, []);
    favoritos = favoritos.filter(id => id !== meta.favoritoId);
    guardar(KEYS.favoritos, favoritos);

    let realizados = leer(KEYS.realizados, []);
    realizados = realizados.filter(id => id !== meta.realizadoId);
    guardar(KEYS.realizados, realizados);

    const produccion = leer(KEYS.produccion, {});
    delete produccion[meta.produccionId];
    guardar(KEYS.produccion, produccion);

    let calculos = leer(KEYS.calculos, []);
    calculos = calculos.filter(c => !meta.calculoIds.includes(c.id));
    guardar(KEYS.calculos, calculos);

    let ventas = leer(KEYS.ventas, []);
    ventas = ventas.filter(v => v.id !== meta.ventaId);
    guardar(KEYS.ventas, ventas);

    meta.eliminada = true;
    guardar(KEYS.demoMeta, meta);
  }

  function renderTodo() {
    renderInicio();
    renderProyectos();
    renderFavoritos();
    renderProduccion();
    renderHistorial();
    renderVentasRegistradas();
    renderProgreso();
  }

  /* ----------------------------------------------------
     20. Enlazar "iniciar producción" desde el detalle
     (se agrega automáticamente cuando el proyecto pasa a
     favorito o se marca como realizado, y también puede
     iniciarse manualmente desde Producción)
     ---------------------------------------------------- */
  document.addEventListener("click", (ev) => {
    // Al marcar un proyecto como realizado desde el detalle, también
    // se asegura de que tenga una entrada en producción como "Terminado".
    if (ev.target && ev.target.id === "btn-detalle-realizado") {
      const id = estado.proyectoDetalleId;
      if (!id) return;
      const produccion = leer(KEYS.produccion, {});
      const realizados = leer(KEYS.realizados, []);
      if (realizados.includes(id)) {
        produccion[id] = produccion[id] || { fechaInicio: new Date().toISOString().slice(0, 10) };
        produccion[id].estado = "Terminado";
        guardar(KEYS.produccion, produccion);
      }
    }
  });

  /* ----------------------------------------------------
     21. INICIO DE LA APLICACIÓN
     ---------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", iniciarOnboarding);

  /* ----------------------------------------------------
     22. REGISTRO DEL SERVICE WORKER (PWA)
     ---------------------------------------------------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(err => {
        console.warn("No se pudo registrar el Service Worker:", err);
      });
    });
  }

})();
