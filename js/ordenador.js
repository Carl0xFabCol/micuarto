// El escritorio del ordenador. Es HTML normal; js/main.js lo mantiene pegado al monitor 3D.
import { proyectos, perfil } from "./contenido.js";
import { t, enumerar, idioma } from "./idioma.js";
import { lienzo, dibujar } from "./texturas.js";
import { crearSerpiente } from "./serpiente.js";

export function el(etiqueta, atributos = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributos)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, "");
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...hijos.flat(Infinity).filter((h) => h != null && h !== false));
  return e;
}

const svg = (dentro) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96">${dentro}</svg>`;
const papelera = (llena) => svg((llena ? '<path d="M14 15l4-9 7 4 5-6 6 11z" fill="#fff"/><path d="M18 6l7 4-3 5h-8z" fill="#dfe5fb"/>' : "") + '<path d="M9 15h30l-3 29H12z" fill="#5f78d6"/><path d="M6 11.5h36v5H6z" fill="#27325e"/><path d="M18 22l1 16M24 22v16M30 22l-1 16" stroke="#dfe5fb" stroke-width="2.6" stroke-linecap="round"/>');
const ICONOS = {
  proyectos: svg('<path d="M4 12a4 4 0 0 1 4-4h11l5 5h16a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#27325e"/><path d="M4 20h40v17a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#5f78d6"/>'),
  sobre: svg('<rect x="7" y="4" width="34" height="40" rx="5" fill="#fff"/><circle cx="24" cy="19" r="7" fill="#e8573f"/><path d="M11 38a13 11 0 0 1 26 0z" fill="#27325e"/>'),
  github: svg('<rect x="4" y="4" width="40" height="40" rx="9" fill="#1f2328"/><path transform="translate(9 9) scale(1.25)" fill="#fff" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>'),
  linkedin: svg('<rect x="4" y="4" width="40" height="40" rx="9" fill="#0a66c2"/><path transform="translate(8.5 7.5) scale(1.3)" fill="#fff" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z"/>'),
  serpiente: svg('<rect x="4" y="4" width="40" height="40" rx="8" fill="#2d5a4c"/><path d="M12 33h12V22h12v-8" fill="none" stroke="#8fd68a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="15" r="4" fill="#e8573f"/>'),
  papelera: papelera(true),
  notas: svg('<path d="M10 4h20l9 9v31H10z" fill="#fff" stroke="#27325e" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 4l9 9h-9z" fill="#8391c4"/><path d="M15 20h19M15 26h19M15 32h12" stroke="#8391c4" stroke-width="2.6" stroke-linecap="round"/>'),
};
const web = (d) => (!d ? "" : /^https?:/.test(d) ? d : "https://" + d);
const APPS = [
  { id: "proyectos", nombre: t("Proyectos"), abrir: appProyectos, sitio: [16, 5, 80, 88] },
  { id: "github", nombre: "GitHub", enlace: web(perfil.github), abrir: () => sinEnlace("GitHub", "github"), sitio: [28, 24, 46, 40] },
  { id: "linkedin", nombre: "LinkedIn", enlace: web(perfil.linkedin), abrir: () => sinEnlace("LinkedIn", "linkedin"), sitio: [31, 28, 46, 40] },
  { id: "sobre", nombre: t("Sobre mí"), abrir: appSobre, sitio: [28, 12, 48, 66] },
  { id: "serpiente", nombre: t("Serpiente"), abrir: crearSerpiente, sitio: [30, 7, 50, 84] },
  { id: "papelera", nombre: t("Papelera"), abrir: appPapelera, sitio: [22, 16, 54, 58] },
  { id: "notas", nombre: t("notas.txt"), abrir: () => ({ nodo: el("p", { class: "bloc", tabindex: 0 }, t("miedo")) }), sitio: [34, 20, 40, 46], borrado: true }, // empieza en la papelera
];

// Todo lo que puede ir a la papelera: los iconos del escritorio y las carpetas de proyectos.
const carpeta = (color) => {
  const c = CSS.supports("color", color ?? "") ? color : "#5f78d6";
  return svg(`<path d="M4 12a4 4 0 0 1 4-4h11l5 5h16a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="${c}"/><path d="M4 12a4 4 0 0 1 4-4h11l5 5h16a4 4 0 0 1 4 4v3H4z" fill="#1f2747" fill-opacity=".32"/>`);
};
const COSAS = [
  ...APPS.filter((a) => a.id !== "papelera").map((a) => ({ id: a.id, nombre: a.nombre, icono: ICONOS[a.id], app: a, borrado: !!a.borrado })),
  ...proyectos.map((p, i) => ({ id: "proyecto-" + i, nombre: p.titulo, icono: carpeta(p.color), proyecto: p, borrado: false })),
];
const cosa = (id) => COSAS.find((c) => c.id === id);

/* ---------- programas ---------- */

function portada(p) {
  if (p.imagen) return el("img", { class: "portada", src: p.imagen, alt: t("Captura de {titulo}", p) });
  const c = lienzo(1000, 400, (ctx, w, h) => {
    ctx.fillStyle = p.color || "#5f78d6";
    ctx.fillRect(0, 0, w, h);
    dibujar(ctx, p.dibujo, 30, 20, w - 60, h - 40, p.color || "#5f78d6");
  });
  c.className = "portada";
  return c;
}

const dibujo = (marca) => {
  const s = el("span", { class: "icono", "aria-hidden": "true" });
  s.innerHTML = marca;
  return s;
};

// La carpeta «Proyectos»: dentro hay una carpeta por proyecto y se entra en ellas sin cambiar de ventana.
function appProyectos({ arrastrar }) {
  const atras = el("button", { class: "atras", "aria-label": t("Volver a Proyectos"), onclick: () => listar(true) });
  const ruta = el("p", { role: "status" });
  const dentro = el("div", { class: "dentro" });
  let ultimo = null;

  function listar(enfocar) {
    atras.disabled = true;
    ruta.textContent = t("Proyectos");
    const hay = COSAS.filter((c) => c.proyecto && !c.borrado);
    const carpetas = hay.map((c) => {
      const b = el("button", { onclick: () => ver(c) }, dibujo(c.icono), el("span", {}, c.nombre));
      arrastrar(b, c);
      return b;
    });
    dentro.replaceChildren(carpetas.length ? el("div", { class: "carpetas" }, carpetas) : el("p", { class: "texto" }, t(proyectos.length ? "La carpeta está vacía. Los proyectos están en la papelera." : "La carpeta está vacía. Añade tu primer proyecto en contenido/proyectos.js.")));
    if (enfocar) carpetas[hay.indexOf(ultimo)]?.focus();
  }
  function ver(c) {
    const p = c.proyecto;
    ultimo = c;
    atras.disabled = false;
    ruta.textContent = `${t("Proyectos")} / ${p.titulo}`;
    dentro.replaceChildren(el("article", { class: "ficha" },
      portada(p),
      el("div", { class: "texto" },
        p.ejemplo && el("p", { class: "ejemplo" }, t("Proyecto de ejemplo")),
        el("h2", {}, p.titulo),
        el("p", { class: "resumen" }, p.resumen),
        (p.descripcion ?? []).map((x) => el("p", {}, x)),
        el("p", { class: "tecnologias" }, (p.tecnologias?.length ? t("Hecho con {lista}, ", { lista: enumerar(p.tecnologias) }) : "") + p.anio),
        el("div", { class: "enlaces" }, (p.enlaces ?? []).map((e) => el("a", { class: "boton", href: web(e.url), target: "_blank", rel: "noopener" }, e.texto || t("Ver el proyecto")))))));
    dentro.scrollTop = 0;
    atras.focus();
  }
  listar();
  return { nodo: el("div", { class: "explorador" }, el("div", { class: "camino" }, atras, ruta), dentro), refrescar: () => atras.disabled && listar() };
}

// Lo que se tira se queda aquí hasta que alguien lo restaura, con el botón o arrastrándolo fuera.
function appPapelera({ restaurar, arrastrar }) {
  let elegido = null;
  const lista = el("div", { class: "dentro" }), estado = el("p", { role: "status" });
  const boton = el("button", { class: "restaurar", onclick: () => restaurar(elegido) }, t("Restaurar"));
  function pintar(aviso) {
    const hay = COSAS.filter((c) => c.borrado);
    if (!elegido?.borrado) elegido = null;
    boton.disabled = !elegido;
    estado.textContent = aviso ?? (elegido ? elegido.nombre : hay.length === 1 ? t("1 elemento") : t("{n} elementos", { n: hay.length }));
    lista.replaceChildren(hay.length
      ? el("div", { class: "carpetas" }, hay.map((c) => {
        const b = el("button", { "aria-pressed": elegido === c, onclick: () => { elegido = elegido === c ? null : c; pintar(); lista.querySelectorAll("button")[hay.indexOf(c)]?.focus(); }, ondblclick: () => { elegido = c; pintar(t("Restaura el archivo para poder abrirlo")); } }, dibujo(c.icono), el("span", {}, c.nombre));
        arrastrar(b, c);
        return b;
      }))
      : el("p", { class: "texto" }, t("La papelera está vacía. Arrastra aquí lo que quieras tirar.")));
  }
  pintar();
  return { nodo: el("div", { class: "explorador" }, el("div", { class: "camino" }, boton, estado), lista), refrescar: pintar };
}

function sinEnlace(nombre, campo) {
  return { nodo: el("div", { class: "texto" }, el("h2", {}, t("Falta tu {nombre}", { nombre })), el("p", {}, t("Escribe la dirección en el campo «{campo}» de contenido/perfil.js y este icono la abrirá.", { campo }))) };
}

function appSobre() {
  const enlaces = [[t("Correo"), perfil.correo, "mailto:" + perfil.correo], ["GitHub", perfil.github, web(perfil.github)], ["LinkedIn", perfil.linkedin, web(perfil.linkedin)]].filter((e) => e[1]);
  return {
    nodo: el("div", { class: "texto sobre" },
      el("h2", {}, perfil.nombre),
      perfil.presentacion.map((x) => el("p", {}, x)),
      enlaces.length > 0 && el("dl", {}, enlaces.map(([n, texto, u]) => [el("dt", {}, n), el("dd", {}, el("a", { href: u, target: "_blank", rel: "noopener" }, texto.replace(/^https?:\/\/(www\.)?/, "")))]))),
  };
}

/* ---------- escritorio ---------- */

export function crearOrdenador(raiz, hora = () => new Date().toLocaleTimeString(idioma === "en" ? "en-GB" : "es", { hour: "2-digit", minute: "2-digit" })) {
  const abiertas = new Map();
  let capa = 1;
  const mesa = el("div", { class: "mesa" });
  const tareas = el("div", { class: "tareas" });
  const reloj = el("time");
  const enHora = () => (reloj.textContent = hora());
  enHora();
  setInterval(enHora, 10000);

  function alFrente(id) {
    for (const [k, v] of abiertas) {
      const activa = k === id;
      v.marco.classList.toggle("activa", activa);
      v.tarea.setAttribute("aria-pressed", activa);
      if (activa) v.marco.style.zIndex = ++capa;
      else v.pausar?.();
    }
  }

  function cerrar(id, enfocar = true) {
    const v = abiertas.get(id);
    v.pausar?.();
    v.marco.remove();
    v.tarea.remove();
    abiertas.delete(id);
    if (!enfocar) return;
    const otra = [...abiertas.keys()].at(-1);
    if (otra) alFrente(otra);
    icono(id).focus();
  }

  function abrir(id) {
    if (abiertas.has(id)) return alFrente(id);
    const app = APPS.find((a) => a.id === id);
    const v = app.abrir({ restaurar, arrastrar });
    const barra = el("header", {}, el("span", {}, app.nombre), el("button", { "aria-label": t("Cerrar {nombre}", app), onclick: () => cerrar(id) }));
    const [x, y, w, h] = app.sitio;
    v.marco = el("section", { class: "ventana", "data-app": id, "aria-label": app.nombre, style: `left:${x}%;top:${y}%;width:${w}%;height:${h}%` }, barra, el("div", { class: "cuerpo" }, v.nodo));
    v.tarea = el("button", { onclick: () => alFrente(id) }, app.nombre);
    v.marco.addEventListener("pointerdown", () => v.marco.classList.contains("activa") || alFrente(id));
    arrastrable(v.marco, barra);
    abiertas.set(id, v);
    mesa.append(v.marco);
    tareas.append(v.tarea);
    alFrente(id);
    v.iniciar?.();
  }

  function arrastrable(marco, asa) {
    asa.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      const caja = mesa.getBoundingClientRect(), v = marco.getBoundingClientRect();
      const dx = e.clientX - v.left, dy = e.clientY - v.top;
      const mover = (m) => {
        const x = Math.min(Math.max(m.clientX - dx - caja.left, 60 - v.width), caja.width - 60);
        const y = Math.min(Math.max(m.clientY - dy - caja.top, 0), caja.height - 40);
        marco.style.left = (x / caja.width) * 100 + "%";
        marco.style.top = (y / caja.height) * 100 + "%";
      };
      asa.setPointerCapture(e.pointerId);
      asa.addEventListener("pointermove", mover);
      asa.addEventListener("lostpointercapture", () => asa.removeEventListener("pointermove", mover), { once: true });
    });
  }

  /* ---------- tirar y restaurar ---------- */

  const icono = (id) => mesa.querySelector(`.iconos [data-app="${id}"]`);
  const voz = el("p", { class: "solo-voz", role: "status" });
  function mover(c, borrado) {
    if (!c || c.borrado === borrado) return;
    c.borrado = borrado;
    const aviso = t(borrado ? "{nombre} está en la papelera" : c.app ? "{nombre} ha vuelto al escritorio" : "{nombre} ha vuelto a Proyectos", c);
    if (c.app) {
      const i = icono(c.id);
      if (borrado && abiertas.has(c.id)) cerrar(c.id, false);
      i.hidden = borrado;
      i.classList.toggle("nuevo", !borrado);
    }
    icono("papelera").querySelector(".icono").innerHTML = papelera(COSAS.some((x) => x.borrado));
    abiertas.get("proyectos")?.refrescar();
    abiertas.get("papelera")?.refrescar(aviso);
    voz.textContent = aviso;
  }
  const restaurar = (c) => mover(c, false);
  function tirar(c) {
    mover(c, true);
    icono("papelera").classList.remove("traga");
    void raiz.offsetWidth;
    icono("papelera").classList.add("traga");
  }

  // Arrastra un icono. Desde el escritorio o Proyectos se suelta en la papelera; desde la papelera, en cualquier otro sitio.
  function arrastrar(nodo, c) {
    nodo.draggable = false;
    nodo.addEventListener("dragstart", (e) => e.preventDefault());
    nodo.addEventListener("contextmenu", (e) => arrastrando && e.preventDefault());
    nodo.addEventListener("keydown", (e) => {
      if (e.key !== "Delete" || c.borrado) return;
      e.preventDefault();
      tirar(c);
      icono("papelera").focus();
    });
    let arrastrando = false;
    nodo.addEventListener("touchmove", (e) => arrastrando && e.preventDefault(), { passive: false });
    nodo.addEventListener("pointerdown", (e) => {
      if (e.button || !e.isPrimary) return;
      // Con el dedo, dentro de una lista que se desplaza, hay que mantener pulsado un momento.
      const enLista = e.pointerType !== "mouse" && !!nodo.closest(".carpetas");
      let fantasma = null, destino = null, bajo = null, x = e.clientX, y = e.clientY;
      const espera = enLista && setTimeout(empezar, 320);

      function empezar() {
        arrastrando = true;
        nodo.setPointerCapture(e.pointerId);
        fantasma = el("div", { class: "fantasma", "aria-hidden": "true" }, dibujo(c.icono), el("span", {}, c.nombre));
        nodo.classList.add("arrastrado");
        raiz.append(fantasma);
        // Si una ventana tapa la papelera, asoma otra en la esquina mientras se arrastra.
        const p = icono("papelera"), r = p.getBoundingClientRect();
        if (!c.borrado && !abiertas.has("papelera") && !p.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) {
          destino = el("div", { class: "destino", "aria-hidden": "true" }, dibujo(papelera(COSAS.some((q) => q.borrado))), t("Papelera"));
          raiz.append(destino);
        }
        seguir();
      }
      function seguir() {
        const r = raiz.getBoundingClientRect();
        fantasma.style.transform = `translate(${x - r.left}px, ${y - r.top}px) translate(-50%, -40%)`;
        const debajo = document.elementFromPoint(x, y), en = debajo?.closest('.destino, .iconos [data-app="papelera"], .ventana[data-app="papelera"]');
        const nuevo = c.borrado ? null : en;
        if (nuevo !== bajo) bajo?.classList.remove("encima"), nuevo?.classList.add("encima"), (bajo = nuevo);
        fantasma.classList.toggle("vale", c.borrado ? !en && raiz.contains(debajo) : !!en);
      }
      const mueve = (m) => {
        if (m.pointerId !== e.pointerId) return;
        (x = m.clientX), (y = m.clientY);
        if (fantasma) return seguir();
        if (Math.hypot(x - e.clientX, y - e.clientY) < 7) return;
        enLista ? soltar() : empezar();
      };
      const soltar = (m) => {
        if (m && m.pointerId !== e.pointerId) return;
        clearTimeout(espera);
        for (const [tipo, f] of [["pointermove", mueve], ["pointerup", soltar], ["pointercancel", soltar]]) removeEventListener(tipo, f);
        if (!fantasma) return;
        const vale = m?.type === "pointerup" && fantasma.classList.contains("vale");
        bajo?.classList.remove("encima");
        nodo.classList.remove("arrastrado");
        fantasma.remove();
        destino?.remove();
        // El clic que llega al soltar no debe abrir nada.
        const callar = (k) => (k.preventDefault(), k.stopPropagation());
        nodo.addEventListener("click", callar, { capture: true, once: true });
        setTimeout(() => ((arrastrando = false), nodo.removeEventListener("click", callar, true)));
        if (vale) c.borrado ? restaurar(c) : tirar(c);
      };
      addEventListener("pointermove", mueve);
      addEventListener("pointerup", soltar);
      addEventListener("pointercancel", soltar);
    });
  }

  mesa.append(el("div", { class: "iconos" }, APPS.map((a) => {
    const i = a.enlace
      ? el("a", { "data-app": a.id, href: a.enlace, target: "_blank", rel: "noopener" }, dibujo(ICONOS[a.id]), a.nombre)
      : el("button", { "data-app": a.id, hidden: !!a.borrado, onclick: () => abrir(a.id) }, dibujo(ICONOS[a.id]), a.nombre);
    if (cosa(a.id)) arrastrar(i, cosa(a.id));
    return i;
  })), voz);
  raiz.append(mesa, el("footer", {}, tareas, reloj));
  return {
    enHora,
    pausar: () => abiertas.forEach((v) => v.pausar?.()),
  };
}
