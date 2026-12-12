-- Partidas jugadas contra el bot en gonzalogacimartin.dev/bot/. Sin datos de quien juega.
CREATE TABLE partidas (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha        TEXT    NOT NULL,                 -- ISO 8601 en UTC, cuando terminó
  resultado    TEXT    NOT NULL CHECK (resultado IN ('bot', 'humano', 'tablas', 'abandonada')),
  motivo       TEXT    NOT NULL,                 -- mate, ahogado, repeticion, material, 50-movimientos, abandono
  color        TEXT    NOT NULL CHECK (color IN ('w', 'b')),  -- con qué color jugó la persona
  jugadas      TEXT    NOT NULL,                 -- todas las jugadas en SAN, separadas por espacios, desde la posición inicial
  valoraciones TEXT    NOT NULL,                 -- JSON: por cada jugada, la valoración del bot si la hizo él (−1 a 1 desde su lado, ±10 = mate) o null
  num_jugadas  INTEGER NOT NULL,                 -- medias jugadas de los dos bandos
  duracion_s   INTEGER NOT NULL,
  deshacer     INTEGER NOT NULL DEFAULT 0,       -- veces que se pulsó «Deshacer» (lo deshecho no se guarda)
  idioma       TEXT    NOT NULL,
  version      TEXT    NOT NULL                  -- qué bot jugó (red y profundidad)
);
CREATE INDEX partidas_fecha ON partidas (fecha);
