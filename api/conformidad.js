// Función de Vercel: recibe la respuesta del cliente a un acta de entrega y se la envía a Santiago con Resend.
// Variables de entorno en Vercel: RESEND_API_KEY (la misma de cotizar.js).
// Cada acta tiene una dirección con código propio (entrega/<código>/); solo se aceptan las que están en ACTAS.
const { resend } = require("./_resend");
const { layout, tablaDatos, etiqueta, escapar, conSaltos, COLOR, FUENTE } = require("./_correos");

const DESTINO = "santiago@benedettowebs.cl";
const REMITENTE = "BenedettoWebs <cotizaciones@benedettowebs.cl>";

// código de la dirección → nombre del proyecto
const ACTAS = {
  "pajarita-e23b333d3c": "pajarita.cl"
};

const LIMITES = { nombre: 80, comentarios: 2000 };
const limpiar = (v, max) => String(v ?? "").trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Método no permitido" });
  }

  let body = req.body || {};
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { return res.status(400).json({ ok: false, error: "Datos inválidos" }); }
  }
  if (body._honey) return res.status(200).json({ ok: true });

  const proyecto = ACTAS[limpiar(body.acta, 80)];
  const nombre = limpiar(body.nombre, LIMITES.nombre);
  const comentarios = limpiar(body.comentarios, LIMITES.comentarios);
  const conforme = body.respuesta === "conforme";
  if (!proyecto || !nombre || !["conforme", "observaciones"].includes(body.respuesta)) {
    return res.status(400).json({ ok: false, error: "Faltan datos" });
  }
  if (!conforme && !comentarios) {
    return res.status(400).json({ ok: false, error: "Cuéntame qué quieres revisar" });
  }
  if (!process.env.RESEND_API_KEY) {
    console.error("Falta RESEND_API_KEY");
    return res.status(500).json({ ok: false, error: "Correo no configurado" });
  }

  const estado = conforme ? "Conforme" : "Con observaciones";
  const fecha = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago", dateStyle: "long", timeStyle: "short" });
  const datos = [["Proyecto", proyecto], ["Respuesta", estado], ["Respondió", nombre], ["Fecha", fecha]];
  const contenido = `
    ${etiqueta("Acta de entrega")}
    <h1 style="${FUENTE}margin:14px 0 6px;font-size:24px;line-height:1.3;color:${COLOR.texto};">${conforme ? "✅ Está conforme" : "⚠️ Tiene observaciones"}</h1>
    <p style="margin:0 0 22px;color:${COLOR.suave};">${escapar(nombre)} respondió el acta de entrega de <strong>${escapar(proyecto)}</strong>.</p>
    ${comentarios ? `<p style="margin:0 0 8px;font-size:13px;font-weight:700;color:${COLOR.suave};text-transform:uppercase;letter-spacing:.06em;">Comentarios</p>
    <div style="margin:0 0 24px;padding:16px 18px;background:#f6f7fb;border-left:4px solid ${conforme ? COLOR.primario : "#f59e0b"};border-radius:8px;font-size:15px;">${conSaltos(comentarios)}</div>` : ""}
    ${tablaDatos(datos)}`;

  try {
    await resend("/emails", {
      from: REMITENTE,
      to: DESTINO,
      subject: `${conforme ? "✅ Conforme" : "⚠️ Observaciones"}: acta de entrega de ${proyecto}`,
      html: layout({ preheader: `${nombre}: ${estado}`, contenido, pie: "Respuesta enviada desde el acta de entrega en benedettowebs.cl." }),
      text: `${datos.map(([l, v]) => `${l}: ${v}`).join("\n")}${comentarios ? `\n\nComentarios:\n${comentarios}` : ""}`
    });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ ok: false, error: "No se pudo enviar" });
  }
  res.status(200).json({ ok: true });
};
