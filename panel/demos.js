// Demos: propuestas armadas para negocios que todavía no son clientes, con su seguimiento
import { db, exigirSesion, collection, doc, getDocs, setDoc, serverTimestamp, html } from "./firebase.js";
import { montarMenu } from "./menu.js";

const $ = (id) => document.getElementById(id);
const SITIO = "https://www.benedettowebs.cl";

// Lista de demos publicadas en /demos/. Para agregar una nueva, súmala aquí.
// whatsapp: número sin "+" ni espacios (vacío si no lo tenemos todavía)
const DEMOS = [
  {
    id: "automotriz-jabalquinto",
    negocio: "Servicio Automotriz Jabalquinto",
    rubro: "Desabolladura, pintura y mecánica",
    direccion: "Los Herreros 8563, La Reina",
    caso: "Sin sitio web visible: aparece solo en directorios. Contacto por teléfono fijo, 2 2273 4100",
    whatsapp: "",
    creada: "2026-12-28",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, de La Reina, y hago páginas web para negocios del sector con BenedettoWebs.

Les escribo porque busqué el taller en internet y no encontré un sitio de ustedes, solo directorios de terceros con la dirección y el teléfono fijo. Quien viene saliendo de un choque necesita saber rápido si lo pueden ayudar y cómo empezar.

Así que les armé una propuesta: el cliente marca en un dibujo del auto qué piezas se dañaron y el mensaje llega ordenado por WhatsApp; ve paso a paso cómo se repara una abolladura; y tiene explicado qué hacer si va por seguro o particular. También están el horario con "abierto ahora", el teléfono y el mapa.

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver lo que se encuentra hoy del taller y la propuesta lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta para Jabalquinto? Si quieren, paso por Los Herreros y se las muestro en 5 minutos. Las páginas parten en $30.000, pago único."
  },
  {
    id: "automotriz-lo-arrieta",
    negocio: "Automotriz Lo Arrieta",
    rubro: "Taller mecánico",
    direccion: "Av. José Arrieta 5787, Peñalolén",
    caso: "Web básica: automotrizloarrieta.cl, sin descripción para Google y solo con teléfonos para agendar",
    whatsapp: "56982424414",
    creada: "2026-12-28",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, de La Reina, y hago páginas web para negocios del sector con BenedettoWebs.

Les escribo porque vi automotrizloarrieta.cl. Trabajan desde 1978, atienden todas las marcas y están a pasos del metro Los Orientales, pero la página no lo aprovecha: el título es solo "automotrizloarrieta", no tiene descripción para Google y para pedir hora hay que llamar o escribir desde cero.

Así que les armé una propuesta con su información y sus fotos: el cliente toca la luz que se le encendió en el tablero y ve qué servicio necesita; un auto que se muestra por dentro explica motor, frenos, tren delantero y electricidad; y la hora se pide por WhatsApp con el servicio, el día y el auto ya escritos. También están los once servicios, el horario con "abierto ahora" y el mapa.

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver la página de hoy y la nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta para Lo Arrieta? Si quieren, paso por el taller y se las muestro en 5 minutos. Las páginas parten en $30.000, pago único, y pueden seguir usando su mismo dominio, automotrizloarrieta.cl."
  },
  {
    id: "vidrieria-alustyl",
    negocio: "Vidriería Alustyl",
    rubro: "Vidriería y cierres de terraza",
    direccion: "Av. Holanda 2911, Ñuñoa",
    caso: "Web anticuada: alustyl.cl, con fotos de 2019 y una sección de COVID-19",
    whatsapp: "56983777641",
    creada: "2026-12-28",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, de La Reina, y hago páginas web para negocios del sector con BenedettoWebs.

Les escribo porque vi alustyl.cl. Tienen más de 25 años de experiencia, dos sucursales y muchos trabajos para mostrar, pero la página se quedó en el tiempo: todavía ofrece separación de ambientes por COVID-19 y para cotizar solo hay un formulario de correo.

Así que les armé una propuesta con su información y sus fotos: el cliente arma su cierre de terraza, ventana, puerta o pizarra con medidas y lo ve dibujado a escala; la cotización queda lista para mandarla por WhatsApp con el tipo, las medidas y la comuna; los trabajos se filtran por terrazas, ventanas, locales e interiores; y están las dos sucursales con mapa y "abierto ahora" en vivo.

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver la página de hoy y la nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta para Alustyl? Si quieren, paso por la sucursal de Holanda y se las muestro en 5 minutos. Las páginas parten en $30.000, pago único, y pueden seguir usando su mismo dominio, alustyl.cl."
  },
  {
    id: "taller-de-la-kleta",
    negocio: "Taller de la Kleta",
    rubro: "Taller de bicicletas",
    direccion: "La Cañada 7147-A, La Reina",
    caso: "Ya tiene web: tallerdelakleta.cl, hecha por BenedettoWebs (es cliente)",
    whatsapp: "56973956563",
    creada: "2026-11-11",
    mensaje: `Hola José, ¿cómo estás? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Te escribo porque vi la ficha del taller en Google: un 4,9 con 76 reseñas, y varios cuentan que les arreglaste la bici cuando nadie más había dado con la falla. Pero el "sitio web" de la ficha lleva a Instagram, y quien no tiene cuenta choca con la pantalla que pide iniciar sesión.

Así que te armé una propuesta con la información del taller: una bici donde el cliente toca la parte que falla (frenos, cambios, cadena, suspensión...) y ve qué servicio necesita; agendar eligiendo servicio, tipo de bici, taller o domicilio, día y hora (el mensaje te llega listo por WhatsApp); el horario de cada día con "abierto ahora" en vivo; tus reseñas y la ubicación.

En la demo hay un botón abajo que dice "Comparar". Ahí puedes ver lo que hay hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo, José. ¿Alcanzaste a ver la propuesta? Si quieres, paso por el taller y te la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y el dominio tallerdelakleta.cl está disponible para dejarla funcionando ahí."
  }
];

const ESTADOS_DEMO = ["Por enviar", "Enviada", "Respondió", "Interesado", "Aceptó", "Descartada"];
const DIAS_SEGUIMIENTO = 3;
const enlace = (d) => `${SITIO}/demos/${d.id}/`;

let datos = {}; // estado guardado en Firestore por id de demo
let filtro = "Todas";

await exigirSesion();
$("app").hidden = false;
montarMenu("demos");

// ===== Aviso flotante =====
let tAviso;
function aviso(texto, error) {
  const t = $("toast");
  t.className = "toast visible" + (error ? " error" : "");
  t.textContent = texto;
  clearTimeout(tAviso);
  tAviso = setTimeout(() => t.classList.remove("visible"), 2600);
}

async function copiar(texto, que) {
  try {
    await navigator.clipboard.writeText(texto);
    aviso(`${que} copiado ✓`);
  } catch {
    aviso("No se pudo copiar. Selecciona el texto y cópialo a mano.", true);
  }
}

// ===== Fechas =====
const hoyISO = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
const diasDesde = (iso) => Math.floor((new Date(hoyISO()) - new Date(iso)) / 86400000);
const fechaLarga = (iso) => new Date(iso + "T12:00").toLocaleDateString("es-CL", { day: "numeric", month: "short" });

const estadoDe = (d) => datos[d.id]?.estado || "Por enviar";
const tocaSeguimiento = (d) => {
  const g = datos[d.id] || {};
  return estadoDe(d) === "Enviada" && g.enviada && !g.seguimientoEnviado && diasDesde(g.enviada) >= DIAS_SEGUIMIENTO;
};

// ===== Cargar =====
async function cargar() {
  $("lista").innerHTML = '<div class="demo-card esqueleto"></div>'.repeat(2);
  try {
    const snap = await getDocs(collection(db, "demos"));
    datos = Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]));
  } catch (err) {
    aviso("No se pudo leer el seguimiento: " + err.message, true);
  }
  pintar();
}

async function guardar(id, cambios) {
  datos[id] = { ...datos[id], ...cambios };
  try {
    await setDoc(doc(db, "demos", id), { ...cambios, actualizado: serverTimestamp() }, { merge: true });
    aviso("Guardado ✓");
  } catch (err) {
    aviso("No se pudo guardar: " + err.message, true);
  }
}

// ===== Pintar =====
function cifras() {
  const cuenta = (...e) => DEMOS.filter((d) => e.includes(estadoDe(d))).length;
  const enviadas = DEMOS.filter((d) => estadoDe(d) !== "Por enviar").length;
  const respuestas = cuenta("Respondió", "Interesado", "Aceptó");
  const seguimientos = DEMOS.filter(tocaSeguimiento).length;
  $("cifras").innerHTML = [
    ["Demos armadas", DEMOS.length, `${cuenta("Por enviar")} por enviar`],
    ["Enviadas", enviadas, seguimientos ? `${seguimientos} toca${seguimientos > 1 ? "n" : ""} seguimiento` : "al día con los seguimientos"],
    ["Respondieron", respuestas, enviadas ? `${Math.round((respuestas / enviadas) * 100)}% de las enviadas` : "todavía sin envíos"],
    ["Aceptaron", cuenta("Aceptó"), "pasan a Clientes"]
  ].map(([t, v, s], i) =>
    `<div class="cifra" style="animation-delay:${i * 0.06}s"><span>${t}</span><strong>${v}</strong><small>${s}</small></div>`).join("");
}

function tarjeta(d) {
  const g = datos[d.id] || {};
  const estado = estadoDe(d);
  const url = enlace(d);
  const wa = d.whatsapp
    ? `<a class="btn btn-sm" href="https://wa.me/${d.whatsapp}?text=${encodeURIComponent(d.mensaje + "\n\n" + url)}" target="_blank" rel="noopener" data-accion="whatsapp">WhatsApp</a>`
    : `<span class="demo-sin-wa" title="Agrega el número en panel/demos.js">Sin WhatsApp</span>`;
  const alerta = tocaSeguimiento(d)
    ? `<div class="demo-alerta">Enviada hace ${diasDesde(g.enviada)} días sin respuesta: toca seguimiento.
         <button class="btn btn-sm btn-ghost" data-accion="copiar-seguimiento">Copiar seguimiento</button>
         <button class="btn btn-sm btn-ghost" data-accion="seguimiento-listo">Ya lo mandé</button></div>`
    : "";
  return `
  <article class="demo-card" data-id="${d.id}" data-estado="${html(estado)}">
    <a class="demo-preview" href="${url}" target="_blank" rel="noopener" aria-label="Abrir demo de ${html(d.negocio)}">
      <img src="/demos/${d.id}/og.png" alt="" loading="lazy">
    </a>
    <div class="demo-cuerpo">
      <div class="demo-titulo">
        <div>
          <h3>${html(d.negocio)}</h3>
          <p>${html(d.rubro)} · ${html(d.direccion)}</p>
        </div>
        <span class="estado demo-estado">${html(estado)}</span>
      </div>
      <div class="demo-tags"><span>${html(d.caso)}</span><span>Creada ${fechaLarga(d.creada)}</span>${g.enviada ? `<span>Enviada ${fechaLarga(g.enviada)}</span>` : ""}</div>
      ${alerta}
      <div class="demo-acciones">
        <a class="btn btn-sm btn-ghost" href="${url}" target="_blank" rel="noopener">Abrir</a>
        <button class="btn btn-sm btn-ghost" data-accion="copiar-link">Copiar link</button>
        <button class="btn btn-sm btn-ghost" data-accion="copiar-mensaje">Copiar mensaje</button>
        ${wa}
      </div>
      <details class="demo-seguimiento">
        <summary>Seguimiento y notas</summary>
        <div class="demo-campos">
          <label class="campo">Estado
            <select data-campo="estado">${ESTADOS_DEMO.map((e) => `<option${e === estado ? " selected" : ""}>${e}</option>`).join("")}</select>
          </label>
          <label class="campo">Fecha de envío <input type="date" data-campo="enviada" value="${html(g.enviada || "")}"></label>
          <label class="campo ancho">Notas <textarea data-campo="notas" placeholder="Ej: hablé con la dueña, quiere verlo con su socio">${html(g.notas || "")}</textarea></label>
        </div>
        ${estado === "Aceptó" ? `<a class="btn btn-sm" href="cliente.html">+ Crear ficha de cliente</a>` : ""}
      </details>
    </div>
  </article>`;
}

function pintar() {
  cifras();
  const cuenta = (e) => DEMOS.filter((d) => estadoDe(d) === e).length;
  $("chips").innerHTML = ["Todas", ...ESTADOS_DEMO]
    .filter((e) => e === "Todas" || cuenta(e))
    .map((e) => `<button class="chip" data-filtro="${e}" aria-pressed="${e === filtro}">${e}<b>${e === "Todas" ? DEMOS.length : cuenta(e)}</b></button>`)
    .join("");

  // Primero las que tocan seguimiento, después por fecha de creación
  const visibles = DEMOS
    .filter((d) => filtro === "Todas" || estadoDe(d) === filtro)
    .sort((a, b) => tocaSeguimiento(b) - tocaSeguimiento(a) || b.creada.localeCompare(a.creada));
  $("lista").innerHTML = visibles.map(tarjeta).join("");
  $("vacio").hidden = visibles.length > 0;
  $("vacio").textContent = "No hay demos en este estado.";
}

// ===== Eventos =====
$("chips").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-filtro]");
  if (!chip) return;
  filtro = chip.dataset.filtro;
  pintar();
});

$("lista").addEventListener("click", async (e) => {
  const boton = e.target.closest("[data-accion]");
  if (!boton) return;
  const d = DEMOS.find((x) => x.id === boton.closest("[data-id]").dataset.id);
  const accion = boton.dataset.accion;
  if (accion === "copiar-link") copiar(enlace(d), "Link");
  if (accion === "copiar-mensaje") copiar(`${d.mensaje}\n\n${enlace(d)}`, "Mensaje");
  if (accion === "copiar-seguimiento") copiar(d.seguimiento, "Seguimiento");
  if (accion === "seguimiento-listo") {
    await guardar(d.id, { seguimientoEnviado: hoyISO() });
    pintar();
  }
  // Al abrir WhatsApp con el mensaje, se marca como enviada si todavía no lo estaba
  if (accion === "whatsapp" && estadoDe(d) === "Por enviar") {
    await guardar(d.id, { estado: "Enviada", enviada: datos[d.id]?.enviada || hoyISO() });
    pintar();
  }
});

$("lista").addEventListener("change", async (e) => {
  const campo = e.target.dataset.campo;
  // La fecha se guarda al salir del campo: el navegador avisa "change" con cada número
  // del año (0002, 0020...) y volver a dibujar la tarjeta cortaba lo que estabas escribiendo
  if (!campo || campo === "enviada") return;
  const id = e.target.closest("[data-id]").dataset.id;
  const cambios = { [campo]: e.target.value };
  // Al marcarla como enviada sin fecha, se pone la de hoy
  if (campo === "estado" && e.target.value === "Enviada" && !datos[id]?.enviada) cambios.enviada = hoyISO();
  await guardar(id, cambios);
  if (campo !== "notas") {
    pintar();
    // Deja abierto el bloque de seguimiento de la tarjeta que se editó
    const abierta = $("lista").querySelector(`[data-id="${id}"] details`);
    if (abierta) abierta.open = true;
  }
});

$("lista").addEventListener("focusout", async (e) => {
  if (e.target.dataset.campo !== "enviada") return;
  const id = e.target.closest("[data-id]").dataset.id;
  const valor = e.target.value;
  if (valor === (datos[id]?.enviada || "")) return;
  if (valor && Number(valor.slice(0, 4)) < 2020) return aviso("Revisa el año de la fecha de envío.", true);
  await guardar(id, { enviada: valor });
  pintar();
  const abierta = $("lista").querySelector(`[data-id="${id}"] details`);
  if (abierta) abierta.open = true;
});

cargar();
