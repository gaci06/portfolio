// Motor del bot: la misma red y la misma búsqueda que bot.py, en JavaScript.
// No depende del navegador: lo usan la página (app.js) y las pruebas en Node (pruebas/).
//
// Velocidad: la API pública de chess.js calcula la notación SAN de cada jugada y vuelve a generar
// todas las jugadas en cada move(), algo que la búsqueda no necesita. Por eso aquí se usan cuatro
// métodos internos de chess.js 1.4.0 (la versión incluida en vendor/): _moves, _makeMove, _undoMove
// y el contador de posiciones repetidas. Si se actualiza chess.js, hay que volver a pasar las pruebas.
const generar = (ch) => ch._moves({ legal: true }); // jugadas internas: casillas en formato 0x88, sin SAN
function hacer(ch, m) { ch._makeMove(m); ch._incPositionCount(); }
function deshacer(ch) { const h = ch._hash; ch._undoMove(); ch._decPositionCount(h); }
const algebraica = (sq) => "abcdefgh"[sq & 7] + (8 - (sq >> 4));

// Valores clásicos; el rey no cuenta como material (igual que VALOR en bot.py).
const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
// 12 planos: primero las piezas blancas y luego las negras (PIEZAS en fen.py).
const PLANO = Object.fromEntries([..."PNBRQKpnbrqk"].map((p, i) => [p, i]));

export const MATE = 10;          // puntuación de un mate; las evaluaciones normales van de −1 a 1
export const PROF_CAPTURAS = 4;  // límite de la búsqueda de capturas al final
export const CAPAS = [773, 256, 64, 1];

/** Lee red.bin: para cada capa, W (entradas × salidas, por filas) y después b, en float32. */
export function cargarRed(buffer, capas = CAPAS) {
  const f = new Float32Array(buffer);
  const W = [], b = [];
  let o = 0;
  for (let i = 0; i < capas.length - 1; i++) {
    const n = capas[i] * capas[i + 1];
    W.push(f.subarray(o, o + n)); o += n;
    b.push(f.subarray(o, o + capas[i + 1])); o += capas[i + 1];
  }
  if (o !== f.length) throw new Error(`red.bin: ${f.length} valores, se esperaban ${o}`);
  return { W, b, capas };
}

/**
 * Índices de las entradas que valen 1 (unas 37 de 773).
 * Casillas como en python-chess: a1 = 0, h1 = 7, a8 = 56.
 * Después: turno de blancas (768) y enroques K, Q, k, q (769–772).
 */
export function activas(chess) {
  const idx = [];
  const tablero = chess._board; // formato 0x88: fila 8 = 0..7, fila 1 = 112..119
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = tablero[sq];
    if (!p) continue;
    const simbolo = p.color === "w" ? p.type.toUpperCase() : p.type;
    idx.push(PLANO[simbolo] * 64 + (7 - (sq >> 4)) * 8 + (sq & 7));
  }
  if (chess.turn() === "w") idx.push(768);
  const w = chess.getCastlingRights("w"), n = chess.getCastlingRights("b");
  [w.k, w.q, n.k, n.q].forEach((tiene, i) => { if (tiene) idx.push(769 + i); });
  return idx;
}

/** Probabilidad de victoria de blancas. La primera capa solo suma las filas activas (idea NNUE). */
export function evaluarActivas(red, idx) {
  const { W, b, capas } = red;
  const n1 = capas[1];
  let h = Float32Array.from(b[0]);
  for (const i of idx) {
    const o = i * n1;
    for (let j = 0; j < n1; j++) h[j] += W[0][o + j];
  }
  for (let L = 1; L < W.length; L++) {
    const nIn = capas[L], nOut = capas[L + 1];
    const out = Float32Array.from(b[L]);
    for (let i = 0; i < nIn; i++) {
      const v = h[i] > 0 ? h[i] : 0; // ReLU en las capas ocultas
      if (v === 0) continue;
      const o = i * nOut;
      for (let j = 0; j < nOut; j++) out[j] += v * W[L][o + j];
    }
    h = out;
  }
  return 1 / (1 + Math.exp(-h[0])); // sigmoide en la salida
}

/** Capturas primero, y entre ellas las que ganan más (víctima valiosa, atacante barato). */
function ordenar(jugadas) {
  const clave = (m) => (m.captured ? 10 * VALOR[m.captured] - VALOR[m.piece] + 100 : 0);
  return jugadas
    .map((m) => [clave(m), m])
    .sort((a, b) => b[0] - a[0]) // sort es estable: a igual clave, se mantiene el orden
    .map(([, m]) => m);
}

export class Buscador {
  constructor(red, profundidad = 2) {
    this.red = red;
    this.profundidad = profundidad;
    this.nodos = 0;
    this.cache = new Map();
  }

  /** Probabilidad de victoria de blancas, con caché por posición (hash Zobrist de chess.js). */
  ev(chess) {
    const clave = chess._hash;
    let v = this.cache.get(clave);
    if (v === undefined) {
      if (this.cache.size > 500_000) this.cache.clear();
      v = evaluarActivas(this.red, activas(chess));
      this.cache.set(clave, v);
    }
    return v;
  }

  /** De −1 a 1 desde el bando que mueve. */
  puntuar(chess) {
    const s = 2 * this.ev(chess) - 1;
    return chess.turn() === "w" ? s : -s;
  }

  /** Al llegar al final, seguir solo con capturas hasta que la posición esté tranquila. */
  capturas(chess, alfa, beta, prof) {
    this.nodos++;
    let jugadas;
    if (!chess.inCheck()) { // sin jaque no puede ser mate
      const quieto = this.puntuar(chess); // "no capturar" también es una opción
      if (quieto >= beta || prof === 0) return quieto;
      alfa = Math.max(alfa, quieto);
      jugadas = generar(chess).filter((m) => m.captured);
    } else {
      jugadas = generar(chess); // en jaque hay que mirar todas las salidas
      if (jugadas.length === 0) return -MATE;
      if (prof === 0) return this.puntuar(chess);
    }
    for (const m of ordenar(jugadas)) {
      hacer(chess, m);
      const s = -this.capturas(chess, -beta, -alfa, prof - 1);
      deshacer(chess);
      if (s >= beta) return s;
      alfa = Math.max(alfa, s);
    }
    return alfa;
  }

  negamax(chess, prof, alfa, beta, ply) {
    this.nodos++;
    // Las jugadas se generan una sola vez: sin jugadas, es mate (con jaque) o ahogado (sin jaque)
    const jugadas = generar(chess);
    if (jugadas.length === 0) return chess.inCheck() ? -MATE + ply * 0.01 : 0; // mejor un mate rápido que uno lento
    if (chess.isInsufficientMaterial() || chess.isDrawByFiftyMoves() || chess.isThreefoldRepetition()) return 0;
    if (prof === 0) return this.capturas(chess, alfa, beta, PROF_CAPTURAS);
    let mejor = -Infinity;
    for (const m of ordenar(jugadas)) {
      hacer(chess, m);
      const s = -this.negamax(chess, prof - 1, -beta, -alfa, ply + 1);
      deshacer(chess);
      if (s > mejor) mejor = s;
      if (s > alfa) alfa = s;
      if (alfa >= beta) break; // poda: el rival no permitirá llegar aquí
    }
    return mejor;
  }

  /** Devuelve la jugada elegida y su valoración desde el punto de vista del bot. */
  elegir(chess) {
    this.nodos = 0;
    let mejor = null, mejorS = -Infinity, alfa = -Infinity;
    for (const m of ordenar(generar(chess))) {
      hacer(chess, m);
      const s = -this.negamax(chess, this.profundidad - 1, -Infinity, -alfa, 1);
      deshacer(chess);
      if (s > mejorS) { mejor = m; mejorS = s; }
      if (s > alfa) alfa = s;
    }
    const jugada = { from: algebraica(mejor.from), to: algebraica(mejor.to) };
    if (mejor.promotion) jugada.promotion = mejor.promotion;
    return { jugada, valoracion: mejorS, nodos: this.nodos };
  }
}
