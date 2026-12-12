// Worker del portfolio. La web estática (public/) la sirve Cloudflare directamente;
// este código solo recibe lo que no es un archivo: la API que guarda las partidas del bot.
//
// Qué se guarda: la partida completa (jugadas y valoraciones del bot), el resultado, tu color,
// la duración, cuántas veces se deshizo y el idioma. Qué NO se guarda: IP, cookies, nombre
// ni nada que identifique a quien juega.

const RESULTADOS = new Set(["bot", "humano", "tablas", "abandonada"]);
const MOTIVOS = new Set(["mate", "ahogado", "repeticion", "material", "50-movimientos", "abandono"]);
const IDIOMAS = new Set(["es", "en", "fr"]);
const SAN = /^(O-O(-O)?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?)[+#]?$/; // una jugada en notación algebraica

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/partida") {
      if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
      return guardarPartida(request, env, url);
    }
    return env.ASSETS.fetch(request); // cualquier otra ruta: la web (o su 404)
  },
};

async function guardarPartida(request, env, url) {
  // Solo desde la propia web (mismo dominio). No impide que alguien envíe datos a mano,
  // pero sí que otras webs los envíen desde el navegador de sus visitantes.
  const origen = request.headers.get("Origin");
  let mismoDominio = false;
  try { mismoDominio = new URL(origen).host === url.host; } catch {}
  if (!mismoDominio) return respuesta(403, "origen no permitido");

  const texto = await request.text();
  if (texto.length > 20_000) return respuesta(413, "demasiado grande");
  let d;
  try { d = JSON.parse(texto); } catch { return respuesta(400, "JSON no válido"); }

  const error = validar(d);
  if (error) return respuesta(400, error);

  try {
    await env.DB.prepare(
      `INSERT INTO partidas (fecha, resultado, motivo, color, jugadas, valoraciones, num_jugadas, duracion_s, deshacer, idioma, version)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      new Date().toISOString(), d.resultado, d.motivo, d.color, d.jugadas.join(" "), JSON.stringify(d.valoraciones),
      d.jugadas.length, d.duracion_s, d.deshacer, d.idioma, d.version
    ).run();
  } catch {
    return respuesta(503, "no se ha podido guardar");
  }
  return new Response(null, { status: 204 });
}

/** Devuelve un texto con el error, o null si los datos son válidos. */
function validar(d) {
  if (!d || typeof d !== "object") return "faltan datos";
  if (!RESULTADOS.has(d.resultado)) return "resultado";
  if (!MOTIVOS.has(d.motivo)) return "motivo";
  if (d.color !== "w" && d.color !== "b") return "color";
  if (!IDIOMAS.has(d.idioma)) return "idioma";
  if (typeof d.version !== "string" || !/^[a-z0-9-]{1,40}$/.test(d.version)) return "version";
  if (!entero(d.duracion_s, 0, 86_400) || !entero(d.deshacer, 0, 10_000)) return "duracion o deshacer";
  if (!Array.isArray(d.jugadas) || d.jugadas.length === 0 || d.jugadas.length > 1_000) return "jugadas";
  if (!d.jugadas.every((j) => typeof j === "string" && SAN.test(j))) return "jugadas";
  if (!Array.isArray(d.valoraciones) || d.valoraciones.length !== d.jugadas.length) return "valoraciones";
  if (!d.valoraciones.every((v) => v === null || (typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 11))) {
    return "valoraciones";
  }
  return null;
}

const entero = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const respuesta = (status, motivo) => new Response(motivo, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
