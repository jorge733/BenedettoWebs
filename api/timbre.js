// Función de Vercel: timbre con QR de la casa de Santiago.
// La visita escanea el QR de la puerta, abre timbre/<código>/ y aprieta "Tocar timbre" o "Dejar mensaje".
// Esta función manda la notificación push con ntfy (app gratuita, https://ntfy.sh), con foto si la visita se sacó una.
//
// Variables de entorno en Vercel:
//   NTFY_TOPIC  (obligatoria) nombre del tema de ntfy, largo y difícil de adivinar: quien lo sepa puede leer los avisos.
//   NTFY_TOKEN  (opcional) token de acceso si el tema está protegido con usuario.
//   NTFY_SERVER (opcional) servidor propio de ntfy; por defecto https://ntfy.sh
//   FIREBASE_SERVICE_ACCOUNT (ya existe) para el límite anti-spam compartido entre instancias.
const { db } = require("./_firestore");

const CODIGOS = ["casa-0dcfc76595"]; // timbre/<código>/ que se aceptan
const ESPERA_TIMBRE = 30 * 1000; // entre un toque y el siguiente
const ESPERA_MENSAJE = 15 * 1000;
const MAX_FOTO = 2.5 * 1024 * 1024; // bytes de la foto ya decodificada
const MOTIVOS = { delivery: "📦 Delivery", visita: "👋 Visita", servicio: "🔧 Servicio técnico", otro: "🔔 Otro" };

const limpiar = (v, max) => String(v ?? "").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "").trim().slice(0, max);

// Por si Firestore no está disponible: límite por instancia (menos firme, pero algo es algo)
let ultimoLocal = { timbre: 0, mensaje: 0 };

async function revisarEspera(tipo) {
  const espera = tipo === "timbre" ? ESPERA_TIMBRE : ESPERA_MENSAJE;
  const ahora = Date.now();
  try {
    const ref = db().collection("timbre").doc("estado");
    return await db().runTransaction(async (t) => {
      const ultimo = (await t.get(ref)).data()?.[tipo] || 0;
      const falta = ultimo + espera - ahora;
      if (falta > 0) return Math.ceil(falta / 1000);
      t.set(ref, { [tipo]: ahora }, { merge: true });
      return 0;
    });
  } catch (e) {
    console.warn("timbre: sin Firestore, uso límite local", e.message);
    const falta = ultimoLocal[tipo] + espera - ahora;
    if (falta > 0) return Math.ceil(falta / 1000);
    ultimoLocal[tipo] = ahora;
    return 0;
  }
}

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
  if (!CODIGOS.includes(limpiar(body.codigo, 40))) return res.status(404).json({ ok: false, error: "Timbre no encontrado" });

  const tipo = body.tipo === "mensaje" ? "mensaje" : "timbre";
  const nombre = limpiar(body.nombre, 60);
  const motivo = MOTIVOS[body.motivo] || "";
  const mensaje = limpiar(body.mensaje, 500);
  if (tipo === "mensaje" && !mensaje) return res.status(400).json({ ok: false, error: "Escribe el mensaje que quieres dejar" });

  let foto = null;
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.foto || ""));
  if (m) {
    foto = Buffer.from(m[1], "base64");
    if (foto.length > MAX_FOTO || foto[0] !== 0xff || foto[1] !== 0xd8) foto = null; // solo JPEG razonable
  }

  const topic = process.env.NTFY_TOPIC;
  if (!topic) return res.status(500).json({ ok: false, error: "El timbre todavía no está configurado" });

  const falta = await revisarEspera(tipo);
  if (falta) return res.status(429).json({ ok: false, error: `Ya avisamos hace poco. Puedes volver a intentar en ${falta} s.`, espera: falta });

  const titulo = tipo === "timbre" ? `🔔 Tocan el timbre${nombre ? ": " + nombre : ""}` : `✉️ Mensaje en la puerta${nombre ? " de " + nombre : ""}`;
  const lineas = [motivo, mensaje && `“${mensaje}”`, !nombre && "No dejó nombre"].filter(Boolean);
  const texto = lineas.join("\n") || "Alguien está en la puerta";
  const hora = new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", timeZone: "America/Santiago" });

  // Título y mensaje van como parámetros de la URL: así aceptan tildes y emojis aunque el cuerpo sea la foto
  const params = new URLSearchParams({
    title: titulo,
    message: `${texto}\n${hora}`,
    priority: tipo === "timbre" ? "5" : "3",
    tags: tipo === "timbre" ? "bell" : "envelope"
  });
  const servidor = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/+$/, "");
  const headers = {};
  if (process.env.NTFY_TOKEN) headers.Authorization = `Bearer ${process.env.NTFY_TOKEN}`;
  if (foto) { headers.Filename = "visita.jpg"; headers["Content-Type"] = "image/jpeg"; }

  try {
    const r = await fetch(`${servidor}/${encodeURIComponent(topic)}?${params}`, {
      method: foto ? "PUT" : "POST",
      headers,
      body: foto || ""
    });
    if (!r.ok) throw new Error(`ntfy respondió ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("timbre:", e.message);
    return res.status(502).json({ ok: false, error: "No pudimos avisar. Intenta de nuevo o golpea la puerta 🙂" });
  }
};
