// Texto sobre papel en 3D: reparte los párrafos en páginas, las pinta y recuerda dónde está cada enlace.
import * as THREE from "three";
import { TIPO, textura, dibujar } from "./texturas.js";

const LECTURA = "Literata, Georgia, serif", MAQUINA = "Maquina, 'Courier New', monospace";
const TINTA = "#1f2747", GRIS = "#55608c", ENLACE = "#2f45a3";
const DETALLE = 2.4; // píxeles por unidad: con esto el texto se ve nítido también en pantallas densas

// cuerpo, interlineado, letra, color y aire de arriba y de abajo. Las medidas van en unidades de página.
const ESTILOS = {
  titulo: { t: 45, l: 47, f: `800 45px ${TIPO}`, c: TINTA, abajo: 10 },
  letrero: { t: 33, l: 38, f: `400 33px ${MAQUINA}`, c: TINTA, abajo: 8 },
  autor: { t: 20, l: 27, f: `400 20px ${TIPO}`, c: GRIS, abajo: 20 },
  apartado: { t: 27, l: 31, f: `700 27px ${TIPO}`, c: TINTA, arriba: 12, abajo: 6 },
  ficha: { t: 26, l: 30, f: `700 26px ${TIPO}`, c: TINTA, arriba: 10, abajo: 2 },
  dato: { t: 19, l: 26, f: `400 19px ${TIPO}`, c: GRIS, abajo: 8 },
  parrafo: { t: 22, l: 34, f: `400 22px ${LECTURA}`, c: TINTA, abajo: 16 },
  enlace: { t: 20, l: 28, f: `600 20px ${TIPO}`, c: ENLACE, arriba: 8, abajo: 10 },
  motivo: { t: 18, l: 24, f: `400 18px ${TIPO}`, c: GRIS, abajo: 10 },
  credito: { t: 15, l: 21, f: `400 15px ${TIPO}`, c: "#5b6488", arriba: 14 },
};

const regla = document.createElement("canvas").getContext("2d");
export const cargarLetras = () => Promise.all(["400 22px Literata", "33px Maquina", "700 27px Gabarito"].map((f) => document.fonts.load(f))).catch(() => {});

function partir(texto, fuente, ancho) {
  regla.font = fuente;
  const lineas = [""];
  for (const palabra of String(texto).split(/\s+/)) {
    const junta = lineas.at(-1) ? lineas.at(-1) + " " + palabra : palabra;
    if (lineas.at(-1) && regla.measureText(junta).width > ancho) lineas.push(palabra);
    else lineas[lineas.length - 1] = junta;
  }
  return lineas;
}

// Un bloque es [estilo, texto, acción opcional], una lista de bloques que no se separan o { dibujo, color }.
// «talla» agranda o encoge los párrafos. Con «alto» reparte en páginas de esa altura; sin él, todo va seguido en una sola.
export function maquetar(bloques, { ancho, alto = Infinity, margen = 44, arriba = margen, abajo = margen, talla = 1 }) {
  const util = ancho - margen * 2, tope = alto - abajo;
  const paginas = [];
  let pag, y;
  const nueva = () => (paginas.push((pag = { textos: [], zonas: [], dibujos: [] })), (y = arriba));
  const medir = (b) => {
    const base = ESTILOS[b[0]], e = b[0] === "parrafo" && talla !== 1 ? { ...base, t: 22 * talla, l: base.l * talla, f: `400 ${22 * talla}px ${LECTURA}` } : base;
    const lineas = partir(b[1], e.f, util);
    return { e, lineas, accion: b[2], alto: (e.arriba ?? 0) + lineas.length * e.l };
  };
  nueva();
  for (const b of bloques) {
    if (!b) continue;
    if (b === "salto") { nueva(); continue; }
    if (b.dibujo) { pag.dibujos.push({ ...b, y }); continue; }
    const grupo = (Array.isArray(b[0]) ? b.filter(Boolean) : [b]).map(medir);
    const entero = grupo.reduce((s, g) => s + g.alto + (g.e.abajo ?? 0), 0) - (grupo.at(-1).e.abajo ?? 0);
    // Los títulos y las fichas no se parten; un párrafo sí, línea a línea.
    const suelto = grupo.length === 1 && b[0] === "parrafo";
    if (!suelto && y + entero > tope && y > arriba) nueva();
    for (const { e, lineas, accion } of grupo) {
      if (y > arriba) y += e.arriba ?? 0;
      let y0 = y;
      lineas.forEach((texto, i) => {
        // No deja una sola línea de un párrafo al pie de la página.
        const quedan = lineas.length - i;
        if (suelto && y + e.l * (i === 0 && quedan > 1 ? 2 : 1) > tope && y > arriba) nueva(), (y0 = y);
        pag.textos.push({ texto, e, x: margen, y: y + e.l / 2, raya: !!accion });
        y += e.l;
      });
      if (accion) pag.zonas.push({ x: margen - 12, y: y0 - 9, w: util + 24, h: y - y0 + 18, accion });
      y += e.abajo ?? 0;
    }
  }
  pag.fin = y;
  return paginas;
}

// Un enlace al pie de la página, a la izquierda (-1) o a la derecha (1).
export function ponerPie(pagina, lado, texto, accion, ancho, alto, margen = 44) {
  const e = { ...ESTILOS.enlace, t: 19, f: `600 19px ${TIPO}` };
  regla.font = e.f;
  const w = regla.measureText(texto).width, x = lado < 0 ? margen : ancho - margen - w;
  pagina.textos.push({ texto, e, x, y: alto - 40, raya: true });
  pagina.zonas.push({ x: x - 14, y: alto - 68, w: w + 28, h: 56, accion });
}

export function pintarPagina(pagina, ancho, alto, { papel = "#fbf6ea", lomo = 0, anillas = false } = {}) {
  return textura(Math.round(ancho * DETALLE), Math.round(alto * DETALLE), (ctx) => {
    ctx.scale(DETALLE, DETALLE);
    ctx.fillStyle = papel;
    ctx.fillRect(0, 0, ancho, alto);
    if (lomo) {
      // La página se oscurece un poco al hundirse en el lomo.
      const x = lomo < 0 ? 0 : ancho, g = ctx.createLinearGradient(x, 0, x - lomo * 60, 0);
      g.addColorStop(0, "rgba(70,45,20,.3)");
      g.addColorStop(0.35, "rgba(70,45,20,.09)");
      g.addColorStop(1, "rgba(70,45,20,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, ancho, alto);
      if (anillas) for (const p of [0.18, 0.5, 0.82]) ctx.beginPath(), (ctx.fillStyle = "#b9b09c"), ctx.arc(lomo < 0 ? 19 : ancho - 19, alto * p, 7, 0, 7), ctx.fill();
    }
    for (const d of pagina?.dibujos ?? []) {
      const h = Math.min(alto - d.y - 110, 330);
      if (h > 90) ctx.save(), ctx.beginPath(), ctx.roundRect(44, d.y + 8, ancho - 88, h, 14), ctx.clip(), (ctx.fillStyle = d.color), ctx.fillRect(44, d.y + 8, ancho - 88, h), dibujar(ctx, d.dibujo, 60, d.y + 20, ancho - 120, h - 24, d.color), ctx.restore();
    }
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    for (const { texto, e, x, y, raya } of pagina?.textos ?? []) {
      ctx.font = e.f;
      ctx.fillStyle = e.c;
      ctx.fillText(texto, x, y);
      if (raya && e.c === ENLACE) ctx.fillRect(x, y + e.t * 0.52, ctx.measureText(texto).width, 1.6);
    }
  });
}

// No le afectan las luces del cuarto: así se lee igual a cualquier hora. De noche solo baja un poco, k va de 0 a 1.
const tono = new THREE.Color("#fff"), DE_DIA = new THREE.Color("#ffffff"), DE_NOCHE = new THREE.Color("#ece6db");
export const luzPapel = (k) => tono.lerpColors(DE_DIA, DE_NOCHE, k);
export function materialPapel(extra) {
  const m = new THREE.MeshBasicMaterial({ toneMapped: false, ...extra });
  m.color = tono; // compartido por todos los papeles
  return m;
}
export function vestir(material, mapa) {
  const nuevo = !material.map;
  material.map = mapa;
  if (nuevo) material.needsUpdate = true;
}

export const zonaEn = (pagina, uv, ancho, alto) => {
  const x = uv.x * ancho, y = (1 - uv.y) * alto;
  return pagina?.zonas.findLast((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) ?? null;
};
