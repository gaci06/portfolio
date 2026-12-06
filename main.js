// Año del pie
document.getElementById("year").textContent = new Date().getFullYear();

// Animación suave al aparecer cada bloque
const revealables = document.querySelectorAll(".project, .card, .section-title");
revealables.forEach((el) => el.classList.add("reveal"));

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
revealables.forEach((el) => revealObserver.observe(el));

// Marca en el menú la sección visible
const navLinks = document.querySelectorAll(".top nav a");
const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute("href")));

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
      );
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => s && navObserver.observe(s));
