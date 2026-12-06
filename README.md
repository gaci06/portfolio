# Portfolio de Gonzalo

Sitio estático en HTML, CSS y JavaScript, sin dependencias ni paso de compilación.

## Qué falta por completar (busca `TODO` en index.html)

1. **Stack de AEAB**: cambia la etiqueta `[stack]` por las tecnologías reales.
2. **Capturas** en `public/img/`, con **datos inventados** (ni nombres reales del equipo ni tus cuentas):
   - `img/aeab.png`: rankings o «7 ideal» de AEAB
   - `img/panel.png`: pantalla Hoy del Panel (formato vertical de móvil)
   - `img/ajedrez.png`: el analizador con una partida
   Dentro de cada `<figure class="shot">`, pon `<img src="img/xxx.png" alt="...">`.
3. **Email y LinkedIn** en la sección Contacto.
4. (Opcional) **Demo del analizador**: si lo despliegas, añade el enlace.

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
