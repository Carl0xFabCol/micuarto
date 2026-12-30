// La hoja de papel de la derecha: resumen de un libro, una pieza de la pizarra o el contenido de una carpeta.
import { el } from "./ordenador.js";
import { estudios, experiencia } from "./contenido.js";
import { t } from "./idioma.js";

export function hojaLibro(d, { anterior, siguiente }) {
  const datos = [d.anio, d.paginas && t("{n} páginas", { n: d.paginas })].filter(Boolean).join(", ");
  return [
    el("h2", {}, d.titulo),
    el("p", { class: "autor" }, d.autor + (datos ? ` (${datos})` : "")),
    [d.resumen ?? []].flat().map((x) => el("p", {}, x)),
    d.opinion && el("section", {}, el("h3", {}, t("Qué me pareció")), [d.opinion].flat().map((x) => el("p", {}, x))),
    el("div", { class: "pie" },
      el("button", { class: "boton", onclick: anterior }, t("Libro anterior")),
      el("button", { class: "boton", onclick: siguiente }, t("Libro siguiente"))),
  ];
}

// Una pieza de la pizarra: lo que cuenta y los hilos que salen de ella.
export function hojaPieza(p, hilos, { ir, verLibro }) {
  return [
    el("h2", {}, p.titulo),
    p.subtitulo && el("p", { class: "autor" }, p.subtitulo),
    [p.texto ?? []].flat().map((x) => el("p", {}, x)),
    verLibro && el("button", { class: "boton", onclick: verLibro }, t("Ver «{libro}» en la estantería", { libro: p.tituloLibro })),
    hilos.length > 0 && el("section", {}, el("h3", {}, t("Sigue el hilo")),
      el("ul", { class: "hilos" }, hilos.map((h) => el("li", {}, el("button", { onclick: () => ir(h.pieza.id) }, el("strong", {}, h.pieza.titulo), el("span", {}, h.motivo)))))),
    p.credito && el("p", { class: "credito" }, p.credito),
  ];
}

// Una carpeta de la estantería: sus fichas, de la más reciente a la más antigua.
const CARPETAS = { estudios: [t("Estudios"), estudios], experiencia: [t("Experiencia laboral"), experiencia] };
export function hojaCarpeta(cual) {
  const [titulo, fichas] = CARPETAS[cual];
  return [
    el("h2", {}, titulo),
    el("ol", { class: "fichas" }, fichas.map((f) => el("li", {},
      el("h3", {}, f.titulo),
      el("p", { class: "autor" }, [f.lugar, f.fechas].filter(Boolean).join(", ")),
      f.detalle && el("p", {}, f.detalle),
      f.documento && el("a", { class: "boton", href: f.documento, target: "_blank", rel: "noopener" }, t("Ver el documento"))))),
  ];
}
