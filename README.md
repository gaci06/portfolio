# Portfolio de Gonzalo

Sitio estático en HTML, CSS y JavaScript, sin dependencias ni paso de compilación.

## Qué falta por completar (busca `TODO` en index.html)

1. **Stack de AEAB**: cambia la etiqueta `[stack]` por las tecnologías reales.
2. **Capturas** en `img/`, con **datos inventados** (ni nombres reales del equipo ni tus cuentas):
   - `img/aeab.png`: rankings o «7 ideal» de AEAB
   - `img/panel.png`: pantalla Hoy del Panel (formato vertical de móvil)
   - `img/ajedrez.png`: el analizador con una partida
   Dentro de cada `<figure class="shot">`, pon `<img src="img/xxx.png" alt="...">`.
3. **Email y LinkedIn** en la sección Contacto.
4. (Opcional) **Demo del analizador**: si lo despliegas, añade el enlace.

## Verlo en local

Abre `index.html` en el navegador. Si lo prefieres, sírvelo con:

```
npx serve .
```

## Desplegar en Cloudflare Pages

1. Crea un repo público `gaci06/portfolio` y sube esta carpeta:
   ```
   git init
   git add .
   git commit -m "Primera versión del portfolio"
   git branch -M main
   git remote add origin https://github.com/gaci06/portfolio.git
   git push -u origin main
   ```
2. En Cloudflare: Workers & Pages → Create → Pages → Connect to Git → elige `portfolio`.
3. Framework preset: **None**. Build command: *(vacío)*. Build output directory: `/`.
4. Quedará en `https://<nombre>.pages.dev`. Si compras un dominio, lo añades en Custom domains.
