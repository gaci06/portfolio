# Portfolio de Gonzalo

Sitio estático en HTML, CSS y JavaScript, sin dependencias ni paso de compilación.

## Qué hay

Web en español, inglés y francés (`/`, `/en/`, `/fr/`) con cuatro proyectos: AEAB, Panel personal, analizador de ajedrez y bot de ajedrez con red neuronal. Incluye el CV en PDF en cada idioma, sitemap, datos estructurados y vista previa al compartir. Publicada en https://gonzalogacimartin.dev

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
