// Página para jugar contra el bot: tablero, turnos e idiomas. El motor está en engine.js.
import { Chess } from "./vendor/chess.js";
import { cargarRed, Buscador, MATE } from "./engine.js";

// ===== Idioma: ?lang=es|en|fr; sin parámetro, español =====
// No se usa el idioma del navegador: Google renderiza en inglés y la página indexada
// (canónica /bot/, título y descripción en español) saldría con los textos mezclados.
const TEXTOS = {
  es: {
    titlePage: "¿Puedes ganarle a mi bot de ajedrez? · Gonzalo Gacimartin",
    kind: "Python y machine learning, portado a JavaScript",
    title: "¿Puedes ganarle a mi bot?",
    lead: "Evalúa cada posición con una red neuronal entrenada con 600.000 evaluaciones de Stockfish y elige la jugada con una búsqueda negamax con poda alfa-beta. Todo se ejecuta en tu navegador.",
    playWhite: "Jugar con blancas", playBlack: "Jugar con negras", undo: "Deshacer",
    lastBot: "Última jugada del bot", botView: "Cómo ve la partida", nodes: "Posiciones analizadas",
    note: "Busca a profundidad 2, como en las pruebas del proyecto: le saca unos 147 Elo a un bot que solo cuenta material, pero no es un Elo de Lichess ni de Chess.com. Las promociones son siempre a dama.",
    privacy: "Las partidas se guardan de forma anónima (solo las jugadas y el resultado, sin IP, cookies ni datos tuyos) para estudiar dónde se equivoca el bot.",
    code: "Ver el código", project: "Cómo está hecho", board: "Tablero", moves: "Jugadas", langNav: "Idioma",
    loading: "Cargando la red neuronal…", loadError: "No se ha podido cargar la red. Recarga la página.",
    yourTurn: "Te toca.", thinking: "El bot está pensando…",
    mateYou: "Jaque mate. ¡Le has ganado a mi bot!", mateBot: "Jaque mate. Gana el bot.",
    stalemate: "Tablas por ahogado.", repetition: "Tablas por triple repetición.",
    material: "Tablas: no queda material para dar mate.", fifty: "Tablas por la regla de los 50 movimientos.",
    winProb: (p) => `${p}% de ganar`, seesMate: "ve mate a su favor", seesMated: "ve mate en contra",
    home: "/", project_href: "/#bot",
    sq: (sq, pieza) => `${sq}${pieza ? ", " + pieza : ""}`,
    piezas: { w: "blanco", b: "negro", p: "peón", n: "caballo", b_: "alfil", r: "torre", q: "dama", k: "rey" },
    num: "es-ES",
  },
  en: {
    titlePage: "Can you beat my chess bot? · Gonzalo Gacimartin",
    kind: "Python and machine learning, ported to JavaScript",
    title: "Can you beat my bot?",
    lead: "It evaluates every position with a neural network trained on 600,000 Stockfish evaluations and picks its move with a negamax search with alpha-beta pruning. Everything runs in your browser.",
    playWhite: "Play as White", playBlack: "Play as Black", undo: "Undo",
    lastBot: "Bot’s last move", botView: "How it sees the game", nodes: "Positions searched",
    note: "It searches at depth 2, as in the project’s tests: about 147 Elo stronger than a bot that only counts material, but this is not a Lichess or Chess.com rating. Pawns always promote to a queen.",
    privacy: "Games are stored anonymously (only the moves and the result, with no IP address, cookies or personal data) to study where the bot goes wrong.",
    code: "View the code", project: "How it’s built", board: "Board", moves: "Moves", langNav: "Language",
    loading: "Loading the neural network…", loadError: "The network could not be loaded. Please reload the page.",
    yourTurn: "Your move.", thinking: "The bot is thinking…",
    mateYou: "Checkmate. You beat my bot!", mateBot: "Checkmate. The bot wins.",
    stalemate: "Draw by stalemate.", repetition: "Draw by threefold repetition.",
    material: "Draw: not enough material to mate.", fifty: "Draw by the fifty-move rule.",
    winProb: (p) => `${p}% to win`, seesMate: "sees a mate for itself", seesMated: "sees itself getting mated",
    home: "/en/", project_href: "/en/#bot",
    sq: (sq, pieza) => `${sq}${pieza ? ", " + pieza : ""}`,
    piezas: { w: "white", b: "black", p: "pawn", n: "knight", b_: "bishop", r: "rook", q: "queen", k: "king" },
    num: "en-GB",
  },
  fr: {
    titlePage: "Pouvez-vous battre mon bot d’échecs ? · Gonzalo Gacimartin",
    kind: "Python et machine learning, porté en JavaScript",
    title: "Pouvez-vous battre mon bot ?",
    lead: "Il évalue chaque position avec un réseau de neurones entraîné sur 600 000 évaluations de Stockfish et choisit son coup grâce à une recherche negamax avec élagage alpha-bêta. Tout s’exécute dans votre navigateur.",
    playWhite: "Jouer les Blancs", playBlack: "Jouer les Noirs", undo: "Annuler",
    lastBot: "Dernier coup du bot", botView: "Sa lecture de la partie", nodes: "Positions analysées",
    note: "Il cherche à profondeur 2, comme dans les tests du projet : environ 147 Elo de plus qu’un bot qui ne compte que le matériel, mais ce n’est pas un classement Lichess ou Chess.com. Les promotions se font toujours en dame.",
    privacy: "Les parties sont enregistrées de façon anonyme (uniquement les coups et le résultat, sans adresse IP, cookies ni données personnelles) pour étudier où le bot se trompe.",
    code: "Voir le code", project: "Comment il est conçu", board: "Échiquier", moves: "Coups", langNav: "Langue",
    loading: "Chargement du réseau de neurones…", loadError: "Impossible de charger le réseau. Rechargez la page.",
    yourTurn: "À vous de jouer.", thinking: "Le bot réfléchit…",
    mateYou: "Échec et mat. Vous avez battu mon bot !", mateBot: "Échec et mat. Le bot gagne.",
    stalemate: "Nulle par pat.", repetition: "Nulle par triple répétition.",
    material: "Nulle : matériel insuffisant pour mater.", fifty: "Nulle par la règle des 50 coups.",
    winProb: (p) => `${p} % de gagner`, seesMate: "voit un mat pour lui", seesMated: "se voit mat",
    home: "/fr/", project_href: "/fr/#bot",
    sq: (sq, pieza) => `${sq}${pieza ? ", " + pieza : ""}`,
    piezas: { w: "blanc", b: "noir", p: "pion", n: "cavalier", b_: "fou", r: "tour", q: "dame", k: "roi" },
    num: "fr-FR",
  },
};
const pedido = new URLSearchParams(location.search).get("lang");
const LANG = TEXTOS[pedido] ? pedido : "es";
const T = TEXTOS[LANG];

document.documentElement.lang = LANG;
document.title = T.titlePage;
document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = T[el.dataset.t]; });
document.getElementById("volver").href = T.home;
document.getElementById("proyecto").href = T.project_href;
document.getElementById("idiomas").setAttribute("aria-label", T.langNav);
document.querySelectorAll("#idiomas a").forEach((a) => {
  if (a.hreflang === LANG) a.setAttribute("aria-current", "page");
});

// ===== Tablero =====
// U+FE0E pide la versión de texto: sin él, algunos móviles dibujan el peón negro como emoji.
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const FILES = "abcdefgh";
const tableroEl = document.getElementById("tablero");
tableroEl.setAttribute("aria-label", T.board);
document.getElementById("jugadas").setAttribute("aria-label", T.moves);
const estadoEl = document.getElementById("estado");

const juego = new Chess();
let humano = "w";
let seleccion = null;     // casilla seleccionada, p. ej. "e2"
let ultima = null;        // { from, to } de la última jugada
let pensando = false;
let buscador = null;
let partida = 0;          // sube con cada partida nueva para ignorar respuestas de una partida anterior

// ===== Registro anónimo de partidas (para que el bot aprenda de sus errores) =====
// Se envía la partida completa al terminar o al abandonarla. Sin IP, cookies ni nombre.
const VERSION_BOT = "red-espejo600k-p2";
let valoraciones = [];    // una por jugada: la valoración del bot si la hizo él, si no null
let inicio = 0;           // cuándo se hizo la primera jugada
let deshechas = 0;
let registrada = false;

function registrar(resultado, motivo) {
  const jugadas = juego.history();
  if (registrada || jugadas.length === 0) return;
  if (resultado === "abandonada" && jugadas.length < 4) return; // abrir la página y mover un peón no cuenta
  registrada = true;
  const datos = {
    resultado, motivo, color: humano, jugadas,
    valoraciones: jugadas.map((_, i) => valoraciones[i] ?? null),
    duracion_s: inicio ? Math.min(86_400, Math.round((Date.now() - inicio) / 1000)) : 0,
    deshacer: deshechas, idioma: LANG, version: VERSION_BOT,
  };
  const cuerpo = new Blob([JSON.stringify(datos)], { type: "application/json" });
  // sendBeacon sigue enviando aunque se cierre la pestaña
  if (!navigator.sendBeacon?.("/api/partida", cuerpo)) {
    fetch("/api/partida", { method: "POST", body: cuerpo, keepalive: true }).catch(() => {});
  }
}

function seAbandona() {
  if (!juego.isGameOver()) registrar("abandonada", "abandono");
}
addEventListener("pagehide", seAbandona);

function nombrePieza(p) {
  const tipo = T.piezas[p.type === "b" ? "b_" : p.type];
  return `${tipo} ${T.piezas[p.color]}`;
}

function casillaDelRey(color) {
  for (const fila of juego.board()) for (const p of fila) if (p && p.type === "k" && p.color === color) return p.square;
  return null;
}

function pintar() {
  const volteado = humano === "b";
  const destinos = new Map(); // casilla destino → hay captura
  if (seleccion) {
    for (const m of juego.moves({ square: seleccion, verbose: true })) destinos.set(m.to, Boolean(m.captured));
  }
  const jaque = juego.inCheck() ? casillaDelRey(juego.turn()) : null;
  const miTurno = !pensando && !juego.isGameOver() && juego.turn() === humano && buscador;
  tableroEl.classList.toggle("mine", Boolean(miTurno));

  const filas = juego.board(); // filas[0] = fila 8
  let html = "";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const row = volteado ? 7 - r : r;
      const col = volteado ? 7 - c : c;
      const sq = `${FILES[col]}${8 - row}`;
      const p = filas[row][col];
      const cls = ["sq", (row + col) % 2 === 0 ? "light" : "dark"];
      if (ultima && (sq === ultima.from || sq === ultima.to)) cls.push("last");
      if (sq === seleccion) cls.push("sel");
      if (sq === jaque) cls.push("check");
      if (destinos.has(sq)) cls.push(destinos.get(sq) ? "tgt cap" : "tgt");
      if (p && p.color === humano) cls.push("own");
      let inner = "";
      if (p) inner = `<span class="pc ${p.color === "w" ? "pw" : "pb"}" aria-hidden="true">${GLYPH[p.type]}︎</span>`;
      if (c === 0) inner += `<i class="rk" aria-hidden="true">${8 - row}</i>`;
      if (r === 7) inner += `<i class="fl" aria-hidden="true">${FILES[col]}</i>`;
      const etiqueta = T.sq(sq, p ? nombrePieza(p) : "");
      html += `<button type="button" class="${cls.join(" ")}" data-sq="${sq}" aria-label="${etiqueta}"${sq === seleccion ? ' aria-pressed="true"' : ""}>${inner}</button>`;
    }
  }
  tableroEl.innerHTML = html;
  pintarJugadas();
  document.getElementById("deshacer").disabled = pensando || juego.history().length === 0;
}

function pintarJugadas() {
  const hist = juego.history();
  let html = "";
  for (let i = 0; i < hist.length; i += 2) {
    html += `<li><span class="n">${i / 2 + 1}.</span><span>${hist[i]}</span><span>${hist[i + 1] ?? ""}</span></li>`;
  }
  const ol = document.getElementById("jugadas");
  ol.innerHTML = html;
  ol.scrollTop = ol.scrollHeight;
}

function estado(texto, fin = false) {
  estadoEl.textContent = texto;
  estadoEl.classList.toggle("end", fin);
}

/** Si la partida ha terminado, lo dice y devuelve true. */
function comprobarFin() {
  if (!juego.isGameOver()) return false;
  if (juego.isCheckmate()) {
    const ganaBot = juego.turn() === humano;
    estado(ganaBot ? T.mateBot : T.mateYou, true);
    registrar(ganaBot ? "bot" : "humano", "mate");
  } else {
    const [texto, motivo] = juego.isStalemate() ? [T.stalemate, "ahogado"]
      : juego.isThreefoldRepetition() ? [T.repetition, "repeticion"]
      : juego.isInsufficientMaterial() ? [T.material, "material"]
      : [T.fifty, "50-movimientos"];
    estado(texto, true);
    registrar("tablas", motivo);
  }
  return true;
}

// ===== Turnos =====
function despuesDeJugar() {
  seleccion = null;
  if (comprobarFin()) { pintar(); return; }
  if (juego.turn() === humano) { estado(T.yourTurn); pintar(); return; }
  juegaElBot();
}

function juegaElBot() {
  pensando = true;
  estado(T.thinking);
  pintar();
  const esta = partida;
  const inicio = performance.now();
  // Se deja pintar el "pensando" antes de buscar (la búsqueda bloquea el hilo unos milisegundos)
  setTimeout(() => {
    if (esta !== partida) return;
    const r = buscador.elegir(juego);
    const espera = Math.max(0, 350 - (performance.now() - inicio)); // que no conteste de golpe
    setTimeout(() => {
      if (esta !== partida) return;
      if (!inicio) inicio = Date.now();
      valoraciones[juego.history().length] = Math.round(r.valoracion * 10_000) / 10_000;
      const m = juego.move(r.jugada);
      ultima = { from: m.from, to: m.to };
      document.getElementById("ultima").textContent = m.san;
      document.getElementById("valoracion").textContent = lectura(r.valoracion);
      document.getElementById("nodos").textContent = r.nodos.toLocaleString(T.num);
      pensando = false;
      despuesDeJugar();
    }, espera);
  }, 30);
}

/** La valoración va de −1 a 1 desde el lado del bot (±10 si ve mate): se pasa a % de ganar. */
function lectura(s) {
  if (s >= MATE - 1) return T.seesMate;
  if (s <= -(MATE - 1)) return T.seesMated;
  return T.winProb(Math.round(((s + 1) / 2) * 100));
}

tableroEl.addEventListener("click", (e) => {
  const boton = e.target.closest(".sq");
  if (!boton || pensando || !buscador || juego.isGameOver() || juego.turn() !== humano) return;
  const sq = boton.dataset.sq;
  const p = juego.get(sq);
  if (seleccion && sq !== seleccion) {
    const jugada = juego.moves({ square: seleccion, verbose: true }).find((m) => m.to === sq);
    if (jugada) {
      if (!inicio) inicio = Date.now();
      const m = juego.move({ from: seleccion, to: sq, promotion: jugada.promotion ? "q" : undefined });
      ultima = { from: m.from, to: m.to };
      despuesDeJugar();
      tableroEl.querySelector(`[data-sq="${sq}"]`)?.focus();
      return;
    }
  }
  seleccion = p && p.color === humano && sq !== seleccion ? sq : null;
  pintar();
  tableroEl.querySelector(`[data-sq="${sq}"]`)?.focus();
});

function nuevaPartida(color) {
  seAbandona(); // la partida anterior, si quedó a medias
  valoraciones = []; inicio = 0; deshechas = 0; registrada = false;
  partida++;
  humano = color;
  juego.reset();
  seleccion = ultima = null;
  pensando = false;
  for (const id of ["ultima", "valoracion", "nodos"]) document.getElementById(id).textContent = "—";
  document.getElementById("con-blancas").classList.toggle("primary", color === "w");
  document.getElementById("con-negras").classList.toggle("primary", color === "b");
  despuesDeJugar();
}

document.getElementById("con-blancas").addEventListener("click", () => buscador && nuevaPartida("w"));
document.getElementById("con-negras").addEventListener("click", () => buscador && nuevaPartida("b"));
document.getElementById("deshacer").addEventListener("click", () => {
  if (pensando || juego.history().length === 0) return;
  partida++;
  deshechas++;
  juego.undo();                                                      // tu jugada o la del bot
  if (juego.turn() !== humano && juego.history().length) juego.undo(); // y la anterior, para que vuelva a tocarte
  const hist = juego.history({ verbose: true });
  ultima = hist.length ? { from: hist.at(-1).from, to: hist.at(-1).to } : null;
  despuesDeJugar(); // si juegas con negras y no queda nada, vuelve a abrir el bot
});

// ===== Arranque: descargar los pesos (0,9 MB) =====
estado(T.loading);
pintar();
fetch(new URL("./red.bin", import.meta.url))
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
  .then((buf) => {
    buscador = new Buscador(cargarRed(buf), 2);
    nuevaPartida("w");
  })
  .catch(() => estado(T.loadError, true));
