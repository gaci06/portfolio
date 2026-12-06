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
    toast("Correo copiado");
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
  menuBtn.setAttribute("aria-label", open ? "Cerrar navegación" : "Abrir navegación");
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

const commands = [
  { k: "ir a", label: "Inicio", run: go("inicio") },
  { k: "proyecto", label: "AEAB, estadísticas de fútbol", c: "var(--aeab)", run: go("aeab") },
  { k: "proyecto", label: "Panel personal", c: "var(--panel)", run: go("panel") },
  { k: "proyecto", label: "Analizador de ajedrez", c: "var(--chess)", run: go("analizador") },
  { k: "ir a", label: "Experiencia y formación", run: go("experiencia") },
  { k: "ir a", label: "Contacto", run: go("contacto") },
  { k: "demo", label: "Abrir la demo del analizador", c: "var(--chess)", run: open("https://analizador-ajedrez-69s.pages.dev/") },
  { k: "acción", label: "Copiar correo", run: () => copy(EMAIL) },
  { k: "enlace", label: "Abrir GitHub", run: open("https://github.com/gaci06") },
  { k: "enlace", label: "Abrir LinkedIn", run: open("https://www.linkedin.com/in/gonzalo-gacimartin-394b0618b/") },
  { k: "enlace", label: "Ver el código del analizador", run: open("https://github.com/gaci06/analizador-ajedrez") },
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
    : `<li class="empty">No hay nada con «${input.value.replace(/[<>&"]/g, "")}». Prueba con «proyecto» o «contacto».</li>`;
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
