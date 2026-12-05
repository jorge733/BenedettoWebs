// Demos: propuestas armadas para negocios que todavía no son clientes, con su seguimiento
import { db, exigirSesion, collection, doc, getDocs, setDoc, serverTimestamp, html } from "./firebase.js";
import { montarMenu } from "./menu.js";

const $ = (id) => document.getElementById(id);
const SITIO = "https://www.benedettowebs.cl";

// Lista de demos publicadas en /demos/. Para agregar una nueva, súmala aquí.
// whatsapp: número sin "+" ni espacios (vacío si no lo tenemos todavía)
const DEMOS = [
  {
    id: "yami-beauty",
    negocio: "yami.beauty Studio (Yami Sarmiento)",
    rubro: "Peluquería integral",
    direccion: "Av. Príncipe de Gales 7426, La Reina",
    caso: "Sin web (en la ficha de Google, el sitio web es solo WhatsApp e Instagram)",
    whatsapp: "56946583476",
    creada: "2026-12-05",
    mensaje: `Hola Yami, ¿cómo estás? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Te escribo porque vi la ficha de Google del salón: un 5,0 con 175 reseñas, y tus clientas destacan la amabilidad, la puntualidad y lo limpio y ordenado del lugar. Pero no tienes página web: donde Google muestra el sitio aparecen solo el WhatsApp y el Instagram, y la ficha dice "Peluquería" a secas.

Así que te armé una propuesta con tu información: en la portada, un pelo que se mueve con el mouse y se puede teñir en vivo con los colores de tus fotos (cobrizo, violeta, rubio y castaño); un recorrido que muestra cómo se trabaja un color paso a paso; tus servicios de pelo, manos y pies; y una agenda donde la clienta marca qué se quiere hacer, el día y la hora, y el mensaje te llega armado por WhatsApp. También están el horario con "abierto ahora", tus reseñas y la ubicación junto al Parque La Reina.

https://www.benedettowebs.cl/demos/yami-beauty/

En la demo hay un botón abajo que dice "Comparar". Ahí puedes ver lo que hay hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo, Yami. ¿Alcanzaste a ver la propuesta? Si quieres, paso por el salón y te la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y queda funcionando con un dominio a tu nombre."
  },
  {
    id: "panaderia-rusa-siberia",
    negocio: "Panadería Rusa Siberia",
    rubro: "Panadería",
    direccion: "Los Maitenes 41, La Reina",
    caso: "Sin web (ficha de Google sin sitio, pedidos solo por Rappi)",
    whatsapp: "56942915768",
    creada: "2026-12-05",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Les escribo porque vi su ficha de Google: un 4,9 con 146 reseñas, y la gente destaca los panes, los dulces y la atención. Pero la panadería no tiene página web: Google muestra "Añadir sitio web", y el único botón para pedir lleva a Rappi.

Así que les armé una propuesta con su información: su lema "Pan caliente desde la fría Siberia" en la portada, con nieve que cae; un recorrido que muestra cómo se hace la bulka, que se hierve antes de hornear; la vitrina con el pan de centeno, el de masa madre, las bulkas y los dulces, y una canasta donde la persona elige cuántos de cada uno, el día y la hora, y el pedido les llega armado por WhatsApp. También están el horario con "abierto ahora", sus reseñas y la ubicación a pasos del Metro.

https://www.benedettowebs.cl/demos/panaderia-rusa-siberia/

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver lo que hay hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por la panadería y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y queda funcionando con un dominio a nombre de ustedes."
  },
  {
    id: "son-peru",
    negocio: "Son Perú",
    rubro: "Restaurante peruano",
    direccion: "Av. Salvador Izquierdo 1800, La Reina",
    caso: "Web anticuada (plantilla BistroSuite, carta en folleto externo)",
    whatsapp: "56958168960",
    creada: "2026-11-21",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Les escribo porque revisé sonperu.cl: la portada tiene el logo, una frase y tres botones. Para ver la carta hay que pasar por otra página y después hojear un folleto de 24 páginas, las reservas mandan a una app externa y el WhatsApp no aparece en la web.

Así que les armé una propuesta con su carta real: los más de 100 platos con sus precios, con buscador y filtros; un "Elige tu ceviche" donde se ven sus 10 ceviches armados con lo que lleva cada uno; los sours en Clásico, Catedral y Vaticano; y la reserva de mesa eligiendo día, hora y cuántos vienen, con el mensaje listo para su WhatsApp. También está la ubicación con mapa, los teléfonos y el correo de reservas.

https://www.benedettowebs.cl/demos/son-peru/

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver la web actual y la nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por el restaurante y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y queda funcionando en sonperu.cl, el dominio que ya tienen."
  },
  {
    id: "cafe-isla-verde",
    negocio: "Café Isla Verde",
    rubro: "Cafetería y almuerzos",
    direccion: "Dr. Johow 889-A, Ñuñoa",
    caso: "Sin web (solo ficha de Google)",
    whatsapp: "56977076669",
    creada: "2026-11-12",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, de La Reina, y hago páginas web para negocios de la zona con BenedettoWebs.

Les escribo porque vi su ficha de Google: un 4,4 con 223 reseñas, y lo que más se repite es el ambiente, el menú, las pastas y las opciones vegetarianas. Pero el café no tiene página web: Google muestra "Añadir sitio web", y quien quiere ver qué hay para almorzar o reservar una mesa no tiene dónde hacerlo.

Así que les armé una propuesta con su información: un "Arma tu almuerzo" donde la persona elige pasta, pollo o vegetariano y lo ve llegar al plato; reservar mesa eligiendo día, hora y cuántos vienen (el mensaje les llega listo por WhatsApp); el horario con "abierto ahora" en vivo, sus reseñas y la ubicación.

https://www.benedettowebs.cl/demos/cafe-isla-verde/

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver lo que hay hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por el café y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y el dominio cafeislaverde.cl está disponible para dejarla funcionando ahí."
  },
  {
    id: "love-flowers",
    negocio: "Florería Love Flowers",
    rubro: "Florería",
    direccion: "Av. Echeñique 8486 (Plaza Carlos Ossandón), La Reina",
    caso: "Sin web (ficha de Google sin sitio)",
    whatsapp: "56965804634",
    creada: "2026-11-12",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Les escribo porque vi su ficha de Google: un 5,0 con 163 reseñas, y lo que más destacan sus clientes son los precios justos, los ramos y la buena atención. Pero la florería no tiene página web: Google muestra "Agregar sitio web", y el botón "Pedir en línea" abre un chat en blanco, sin catálogo.

Así que les armé una propuesta con su información: un "Arma tu ramo" donde la persona elige flor, color, tamaño, follaje, papel y escribe la dedicatoria, y lo ve armarse en pantalla; ramos por ocasión (cumpleaños, aniversario, condolencias, nacimiento, porque sí) y globos; cómo funciona el delivery; y el pedido completo por WhatsApp, con retiro o delivery, comuna, día y para quién es. También está el horario de cada día con "abierto ahora" en vivo, sus reseñas y la ubicación.

https://www.benedettowebs.cl/demos/love-flowers/

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver lo que hay hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por la plaza y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y el dominio loveflowers.cl está disponible para dejarla funcionando ahí."
  },
  {
    id: "lienzo-y-latte",
    negocio: "Lienzo y Latte",
    rubro: "Cafetería y espacio creativo",
    direccion: "Av. Larraín 6276, La Reina",
    caso: "Sin web (solo Instagram)",
    whatsapp: "56935264428",
    creada: "2026-11-11",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Les escribo porque vi su ficha de Google: un 4,9 con 115 reseñas, y varios destacan las tortas, el banana bread, las opciones veganas y lo lindo que es el local. Pero el "sitio web" de la ficha lleva a Instagram, y quien no tiene cuenta choca con la pantalla que pide iniciar sesión.

Así que les armé una propuesta con su información: un "Pinta tu latte" donde la persona dibuja el arte sobre la espuma (o elige corazón, rosetta o tulipán) y lo pide; la carta; los talleres de arte; pedidos para servir o llevar eligiendo la hora (el mensaje les llega listo por WhatsApp); el horario con "abierto ahora" en vivo, sus reseñas y la ubicación.

https://www.benedettowebs.cl/demos/lienzo-y-latte/

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver lo que hay hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por el café y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y el dominio lienzoylatte.cl está disponible para dejarla funcionando ahí."
  },
  {
    id: "taller-de-la-kleta",
    negocio: "Taller de la Kleta",
    rubro: "Taller de bicicletas",
    direccion: "La Cañada 7147-A, La Reina",
    caso: "Sin web (solo Instagram)",
    whatsapp: "56973956563",
    creada: "2026-11-11",
    mensaje: `Hola José, ¿cómo estás? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Te escribo porque vi la ficha del taller en Google: un 4,9 con 76 reseñas, y varios cuentan que les arreglaste la bici cuando nadie más había dado con la falla. Pero el "sitio web" de la ficha lleva a Instagram, y quien no tiene cuenta choca con la pantalla que pide iniciar sesión.

Así que te armé una propuesta con la información del taller: una bici donde el cliente toca la parte que falla (frenos, cambios, cadena, suspensión...) y ve qué servicio necesita; agendar eligiendo servicio, tipo de bici, taller o domicilio, día y hora (el mensaje te llega listo por WhatsApp); el horario de cada día con "abierto ahora" en vivo; tus reseñas y la ubicación.

En la demo hay un botón abajo que dice "Comparar". Ahí puedes ver lo que hay hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo, José. ¿Alcanzaste a ver la propuesta? Si quieres, paso por el taller y te la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y el dominio tallerdelakleta.cl está disponible para dejarla funcionando ahí."
  },
  {
    id: "clinica-dental-blanco",
    negocio: "Clínica Dental Blanco",
    rubro: "Clínica dental",
    direccion: "Av. Echeñique 5839, oficina 209, La Reina",
    caso: "Sin web (solo un link a WhatsApp)",
    whatsapp: "56944146271",
    creada: "2026-11-11",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Les escribo porque vi su ficha de Google: un 5,0 con 106 reseñas, y varios pacientes cuentan que les daba miedo ir al dentista hasta que las conocieron. Pero la clínica no tiene página web: Google muestra "Agregar sitio web" y el único link lleva a una pantalla genérica de WhatsApp.

Así que les armé una propuesta con su información: pedir hora eligiendo día y hora (el mensaje les llega listo por WhatsApp), un mapa de la boca donde el paciente toca la pieza que le molesta y ve qué tratamiento le corresponde, su primera visita paso a paso, el equipo y el horario.

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver lo que hay hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por la clínica y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y el dominio clinicadentalblanco.cl está disponible para dejarla funcionando ahí."
  },
  {
    id: "sal-y-azucar",
    negocio: "Pastelería Sal y Azúcar",
    rubro: "Pastelería",
    direccion: "Av. Simón Bolívar 6941, La Reina",
    caso: "Web caída y sin teléfono en Google",
    whatsapp: "56989044159",
    creada: "2026-11-11",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Les escribo porque en su ficha de Google aparece salyazucar.cl, pero hoy esa página no abre: sale "No se puede acceder a este sitio". Y la ficha tampoco tiene teléfono, así que quien los encuentra no tiene cómo hacerles un pedido.

Con un 4,7 y 225 reseñas (la torta de zanahoria aparece en 37), les armé una propuesta con su información: la torta presentada capa por capa, los favoritos con precios, el horario con colación y los pedidos "para hoy" o "encargo con 48 horas", que llegan armados por WhatsApp.

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver lo que aparece hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por la pastelería y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y la dejamos funcionando en su mismo dominio salyazucar.cl."
  },
  {
    id: "black-barber-studio",
    negocio: "Black Barber Studio",
    rubro: "Barbería",
    direccion: "Av. Alcalde Fernando Castillo Velasco 8751, La Reina",
    caso: "Web caída (el link de Google da error)",
    whatsapp: "56996600689",
    creada: "2026-11-11",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Les escribo porque en su ficha de Google aparece blackbarberstudio.cl, pero hoy esa página no abre: sale "No se puede acceder a este sitio". Con un 4,9 y 128 reseñas, es una lástima que quien los busca llegue a un error.

Así que les armé una propuesta con su información: la carta con los precios de TUU, el horario, si están abiertos en ese momento y una reserva en 3 pasos que llega por WhatsApp.

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver lo que aparece hoy y la página nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por el estudio y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y la dejamos funcionando en su mismo dominio blackbarberstudio.cl."
  },
  {
    id: "maxcar",
    negocio: "MaxCar",
    rubro: "Taller mecánico",
    direccion: "Av. Larraín 6062, La Reina",
    caso: "Web de plantilla (2024)",
    whatsapp: "56994335006",
    creada: "2026-11-11",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Vi su página y les armé una propuesta para que les lleguen más cotizaciones desde el celular: el horario y el WhatsApp a la vista desde el inicio, un formulario para cotizar con la patente y el modelo del auto, y una sección para quienes vienen por un rechazo en la revisión técnica.

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver su página actual y la nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por el taller y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y mantienen su dominio maxcar.cl."
  },
  {
    id: "lapetluqueria",
    negocio: "La PetLuquería",
    rubro: "Peluquería canina",
    direccion: "Príncipe de Gales 7434, La Reina",
    caso: "Web desactualizada",
    whatsapp: "56998117319",
    creada: "2026-11-11",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Revisando su página desde el celular, vi que el banner de la portada sale cortado y que no aparecen los servicios ni el horario a la vista. Así que les armé una propuesta de cómo podría verse, usando su información: el horario, que no usan sedantes, los productos de la tienda y la reserva de horas directo por WhatsApp.

En la demo hay un botón abajo que dice "Comparar". Ahí pueden ver su página actual y la nueva lado a lado, en celular y en computador.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la propuesta? Si quieren, paso por la peluquería y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único, y les ayudo a cambiar la actual sin perder su dominio lapetluqueria.cl."
  },
  {
    id: "republica-animal",
    negocio: "República Animal",
    rubro: "Clínica veterinaria",
    direccion: "Av. Echeñique 6401, Local 1, La Reina",
    caso: "Sin web (dominio caído)",
    whatsapp: "",
    creada: "2026-11-11",
    mensaje: `Hola, ¿cómo están? Soy Santiago Benedetto, vecino de La Reina, y hago páginas web para negocios del barrio con BenedettoWebs.

Buscando veterinarias en la comuna vi que República Animal no tiene una página que funcione: el dominio que aparece en internet ya no carga. Así que les armé una demo de cómo se podría ver, con servicios, horario, mapa y un formulario para que los clientes pidan hora directo por WhatsApp.

Los textos y horarios son de ejemplo. Si les gusta, la ajusto con sus datos reales, fotos y logo.`,
    seguimiento: "Hola de nuevo. ¿Alcanzaron a ver la demo? Si quieren, paso por la clínica y se la muestro en 5 minutos. Las páginas parten en $30.000, pago único."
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
