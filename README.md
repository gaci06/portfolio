# Portfolio de Gonzalo

Sitio estático en HTML, CSS y JavaScript, sin dependencias ni paso de compilación.

## Qué hay

Web en español, inglés y francés (`/`, `/en/`, `/fr/`) con cuatro proyectos: AEAB, Panel personal, analizador de ajedrez y bot de ajedrez con red neuronal. Incluye el CV en PDF en cada idioma, sitemap, datos estructurados y vista previa al compartir. Publicada en https://gonzalogacimartin.dev

`public/bot/` es una página para jugar contra el bot de ajedrez con red neuronal ([gaci06/bot-ajedrez-ml](https://github.com/gaci06/bot-ajedrez-ml)) en el navegador: la red y la búsqueda de `bot.py` portadas a JavaScript, con chess.js para las reglas. `node pruebas/bot.mjs` comprueba con 300 posiciones que elige la misma jugada, con la misma valoración, que la versión en Python.

## Verlo en local

Abre `public/index.html` en el navegador. Si lo prefieres, sírvelo con:

```
npx serve public
```

## Estructura

- `public/`: la web (index.html, styles.css, main.js y las capturas en public/img/)
- `wrangler.jsonc`: le dice a Cloudflare que sirva `public/` como sitio estático

## Desplegar en Cloudflare (Workers)

Workers & Pages → Create application → From Git repository → GitHub → `gaci06/portfolio`.
Build command: vacío. Deploy command: `npx wrangler deploy`.
Cada `git push` a `main` vuelve a desplegar la web.

## Partidas contra el bot

`src/worker.js` guarda cada partida de `/bot/` en la base de datos D1 `portfolio-bot` (tabla en `migrations/0001_partidas.sql`): todas las jugadas, la valoración del bot en cada una de las suyas, el resultado, el color, la duración, las veces que se deshizo y el idioma. No guarda IP, cookies ni nada de quien juega. El resto de la web la sirve Cloudflare directamente desde `public/`.

Consultas (añade `--remote` para la base de datos real; sin él, usa la local de `wrangler dev`):

```
npx wrangler d1 execute portfolio-bot --remote --command "SELECT resultado, COUNT(*) AS partidas FROM partidas GROUP BY resultado"
npx wrangler d1 execute portfolio-bot --remote --command "SELECT fecha, resultado, color, num_jugadas, jugadas FROM partidas ORDER BY id DESC LIMIT 10"
npx wrangler d1 execute portfolio-bot --remote --json --command "SELECT * FROM partidas" > partidas.json
```

Probar en local: `npx wrangler d1 migrations apply portfolio-bot --local` y después `npx wrangler dev`.
