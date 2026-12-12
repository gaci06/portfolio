// ===== Textos por idioma (la página define <html lang>) =====
const LANG = (document.documentElement.lang || "es").slice(0, 2);
const T = {
  es: {
    copied: "Correo copiado", openNav: "Abrir navegación", closeNav: "Cerrar navegación",
    goTo: "ir a", project: "proyecto", action: "acción", link: "enlace", langK: "idioma",
    home: "Inicio", aeab: "AEAB, estadísticas de fútbol", panel: "Panel personal", chess: "Analizador de ajedrez", bot: "Bot de ajedrez con red neuronal", play: "Jugar contra el bot", botCode: "Ver el código del bot",
    exp: "Experiencia y formación", contact: "Contacto", demoK: "demo", demo: "Abrir la demo del analizador",
    copy: "Copiar correo", gh: "Abrir GitHub", li: "Abrir LinkedIn", code: "Ver el código del analizador", cv: "Descargar CV",
    empty: (q) => `No hay nada con «${q}». Prueba con «proyecto» o «contacto».`,
  },
  en: {
    copied: "Email copied", openNav: "Open navigation", closeNav: "Close navigation",
    goTo: "go to", project: "project", action: "action", link: "link", langK: "language",
    home: "Home", aeab: "AEAB, football statistics", panel: "Personal dashboard", chess: "Chess analyzer", bot: "Neural network chess bot", play: "Play against the chess bot", botCode: "View the chess bot code",
    exp: "Experience and education", contact: "Contact", demoK: "demo", demo: "Open the analyzer demo",
    copy: "Copy email", gh: "Open GitHub", li: "Open LinkedIn", code: "View the analyzer code", cv: "Download CV",
    empty: (q) => `Nothing matches “${q}”. Try “project” or “contact”.`,
  },
  fr: {
    copied: "E-mail copié", openNav: "Ouvrir la navigation", closeNav: "Fermer la navigation",
    goTo: "aller à", project: "projet", action: "action", link: "lien", langK: "langue",
    home: "Accueil", aeab: "AEAB, statistiques de football", panel: "Tableau de bord personnel", chess: "Analyseur d’échecs", bot: "Bot d’échecs à réseau de neurones", play: "Jouer contre le bot", botCode: "Voir le code du bot",
    exp: "Expérience et formation", contact: "Contact", demoK: "démo", demo: "Ouvrir la démo de l’analyseur",
    copy: "Copier l’e-mail", gh: "Ouvrir GitHub", li: "Ouvrir LinkedIn", code: "Voir le code de l’analyseur", cv: "Télécharger le CV",
    empty: (q) => `Aucun résultat pour «\u00a0${q}\u00a0». Essayez «\u00a0projet\u00a0» ou «\u00a0contact\u00a0».`,
  },
}[LANG] || {};
const CV = { es: "/Gonzalo-Gacimartin-CV.pdf", en: "/Gonzalo-Gacimartin-CV-EN.pdf", fr: "/Gonzalo-Gacimartin-CV-FR.pdf" }[LANG] || "/Gonzalo-Gacimartin-CV.pdf";

// ===== Utilidades =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const toastEl = $("#toast");
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast(T.copied);
  } catch {
    toast(text);
  }
}

// ===== Comando del inicio: se escribe una sola vez al cargar =====
(function typeCommand() {
  const el = $("#typed");
  if (!el || reduceMotion) return;
  const text = el.textContent;
  el.textContent = "";
  let i = 0;
  const step = () => {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(step, 55);
  };
  setTimeout(step, 300);
})();

// ===== Sección activa: explorador, ruta y barra de estado =====
const sections = $$("main > section");
const treeLinks = $$(".tree a");
const crumb = $("#crumb");
const statusFile = $("#status-file");

function setActive(id) {
  const section = document.getElementById(id);
  if (!section) return;
  const file = section.dataset.file;
  crumb.textContent = file;
  statusFile.textContent = file;
  treeLinks.forEach((a) => {
    const on = a.dataset.section === id;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}

const spy = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
  { rootMargin: "-35% 0px -60% 0px" }
);
sections.forEach((s) => spy.observe(s));
setActive(location.hash.slice(1) || "inicio");

// ===== Explorador en móvil =====
const sidebar = $("#sidebar");
const scrim = $("#scrim");
const menuBtn = $("#menu-btn");

function setMenu(open) {
  sidebar.classList.toggle("open", open);
  scrim.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? T.closeNav : T.openNav);
}
menuBtn.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
scrim.addEventListener("click", () => setMenu(false));
treeLinks.forEach((a) => a.addEventListener("click", () => setMenu(false)));

// ===== Copiar correo =====
$$("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy)));

// ===== Buscador de comandos (Ctrl+K) =====
const EMAIL = "gacif068@gmail.com";
const go = (id) => () => document.getElementById(id).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
const open = (url) => () => window.open(url, "_blank", "noopener");

const toLang = (path) => () => { location.href = path; };
const commands = [
  { k: T.goTo, label: T.home, run: go("inicio") },
  { k: T.project, label: T.aeab, c: "var(--aeab)", run: go("aeab") },
  { k: T.project, label: T.panel, c: "var(--panel)", run: go("panel") },
  { k: T.project, label: T.chess, c: "var(--chess)", run: go("analizador") },
  { k: T.project, label: T.bot, c: "var(--ml)", run: go("bot") },
  { k: T.goTo, label: T.exp, run: go("experiencia") },
  { k: T.goTo, label: T.contact, run: go("contacto") },
  { k: T.demoK, label: T.demo, c: "var(--chess)", run: open("https://analizador-ajedrez-69s.pages.dev/") },
  { k: T.demoK, label: T.play, c: "var(--ml)", run: () => { location.href = `/bot/?lang=${LANG}`; } },
  { k: T.action, label: T.copy, run: () => copy(EMAIL) },
  { k: T.action, label: T.cv, run: () => { location.href = CV; } },
  { k: T.link, label: T.gh, run: open("https://github.com/gaci06") },
  { k: T.link, label: T.li, run: open("https://www.linkedin.com/in/gonzalo-gacimartin-394b0618b/") },
  { k: T.link, label: T.code, run: open("https://github.com/gaci06/analizador-ajedrez") },
  { k: T.link, label: T.botCode, run: open("https://github.com/gaci06/bot-ajedrez-ml") },
  ...[["es", "/", "Español"], ["en", "/en/", "English"], ["fr", "/fr/", "Français"]]
    .filter(([code]) => code !== LANG)
    .map(([, path, name]) => ({ k: T.langK, label: name, run: toLang(path) })),
];

const palette = $("#palette");
const input = $("#palette-input");
const list = $("#palette-list");
let results = commands;
let selected = 0;
let lastFocus = null;

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function render() {
  const q = norm(input.value.trim());
  results = q ? commands.filter((c) => norm(`${c.label} ${c.k}`).includes(q)) : commands;
  selected = Math.min(selected, Math.max(results.length - 1, 0));
  list.innerHTML = results.length
    ? results
        .map(
          (c, i) =>
            `<li role="option" id="opt-${i}" data-i="${i}" aria-selected="${i === selected}"` +
            (c.c ? ` style="--c:${c.c}"` : "") +
            `><span class="k">${c.k}</span><span class="dot"></span><span>${c.label}</span></li>`
        )
        .join("")
    : `<li class="empty">${T.empty(input.value.replace(/[<>&"]/g, ""))}</li>`;
  input.setAttribute("aria-activedescendant", results.length ? `opt-${selected}` : "");
  list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
}

function openPalette() {
  lastFocus = document.activeElement;
  palette.hidden = false;
  input.value = "";
  selected = 0;
  render();
  input.focus();
}
function closePalette() {
  palette.hidden = true;
  lastFocus?.focus?.();
}
function runSelected(i = selected) {
  const cmd = results[i];
  if (!cmd) return;
  closePalette();
  setMenu(false);
  cmd.run();
}

$("#palette-btn").addEventListener("click", openPalette);
input.addEventListener("input", () => { selected = 0; render(); });
list.addEventListener("click", (e) => {
  const li = e.target.closest("li[data-i]");
  if (li) runSelected(Number(li.dataset.i));
});
palette.addEventListener("click", (e) => { if (e.target === palette) closePalette(); });

document.addEventListener("keydown", (e) => {
  const isK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k";
  if (isK) {
    e.preventDefault();
    palette.hidden ? openPalette() : closePalette();
    return;
  }
  if (!palette.hidden) {
    if (e.key === "Escape") closePalette();
    else if (e.key === "ArrowDown") { e.preventDefault(); selected = (selected + 1) % Math.max(results.length, 1); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); selected = (selected - 1 + results.length) % Math.max(results.length, 1); render(); }
    else if (e.key === "Enter") { e.preventDefault(); runSelected(); }
    else if (e.key === "Tab") { e.preventDefault(); input.focus(); }
    return;
  }
  if (e.key === "Escape" && sidebar.classList.contains("open")) setMenu(false);
  // "/" también abre el buscador, salvo mientras se escribe en un campo
  if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
    e.preventDefault();
    openPalette();
  }
});
