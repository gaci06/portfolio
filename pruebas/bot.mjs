// Comprueba que el bot de la web (public/bot/engine.js) juega igual que el de Python (bot.py).
// casos_bot.json: 300 posiciones de partidas al azar con lo que dio Python en cada una
// (probabilidad de la red, mejor jugada a profundidad 2 y su valoración).
// Uso, desde la carpeta del portfolio:  node pruebas/bot.mjs
import { readFileSync } from "node:fs";
import { Chess } from "../public/bot/vendor/chess.js";
import { cargarRed, evaluarActivas, activas, Buscador } from "../public/bot/engine.js";

const leer = (ruta) => readFileSync(new URL(ruta, import.meta.url));
const buf = leer("../public/bot/red.bin");
const red = cargarRed(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const casos = JSON.parse(leer("./casos_bot.json"));

let peor = 0, jugada = 0, valoracion = 0, intacto = 0;
for (const c of casos) {
  peor = Math.max(peor, Math.abs(evaluarActivas(red, activas(new Chess(c.fen))) - c.p));
  const ch = new Chess();
  for (const u of c.moves) ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  const antes = ch.fen() + ch.history().length + ch._hash;
  const r = new Buscador(red, 2).elegir(ch);
  if (r.jugada.from + r.jugada.to + (r.jugada.promotion ?? "") === c.best) jugada++;
  if (Math.abs(r.valoracion - c.s) < 1e-5) valoracion++;
  if (ch.fen() + ch.history().length + ch._hash === antes) intacto++; // la búsqueda deja el tablero como estaba
}
console.log(`Diferencia máxima de evaluación con Python: ${peor.toExponential(2)}`);
console.log(`Misma jugada: ${jugada}/${casos.length} · misma valoración: ${valoracion}/${casos.length} · tablero intacto: ${intacto}/${casos.length}`);
const bien = peor < 1e-5 && jugada === casos.length && valoracion === casos.length && intacto === casos.length;
console.log(bien ? "OK" : "FALLA");
process.exit(bien ? 0 : 1);
