// La pizarra de corcho: papeles, chinchetas e hilos. Lo que dice cada papel está en contenido/pizarra.js.
import * as THREE from "three";
import { malla, caja, mat } from "./habitacion.js";
import { lienzo, textura, azar } from "./texturas.js";
import { piezas, hilos } from "./contenido.js";
import { t as tr } from "./idioma.js";

export const CORCHO = { ancho: 3.1, alto: 1.6 };
const MANO = "Rotulador, 'Comic Sans MS', cursive", MAQUINA = "Maquina, 'Courier New', monospace";
const TINTA = "#23315f", ROJO = "#c3301d";
const MEDIDAS = { foto: [25, 30], documento: [27, 37], dibujo: [28, 24], nota: [17, 17] };
const TALLA = 1.18; // cuánto se agranda todo sobre esas medidas

/* ---------- dibujos a mano, en centímetros ---------- */

const trazo = (ctx, puntos, cerrar) => {
  ctx.beginPath();
  puntos.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y));
  if (cerrar) ctx.closePath();
  ctx.stroke();
};
const escribir = (ctx, texto, x, y, talla, { tipo = MANO, color = TINTA, giro = 0, alinear = "center", max } = {}) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.fillStyle = color;
  ctx.textAlign = alinear;
  ctx.font = `${talla}px ${tipo}`;
  ctx.fillText(texto, 0, 0, max);
  if (tipo === MANO) (ctx.strokeStyle = color), (ctx.lineWidth = talla * 0.022), ctx.strokeText(texto, 0, 0, max);
  ctx.restore();
};
const punto = (ctx, x, y, r, c) => ((ctx.fillStyle = c), ctx.beginPath(), ctx.arc(x, y, r, 0, 7), ctx.fill());
const serie = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));

const DIBUJOS = {
  reticula(ctx) {
    const cx = 14, cy = 11.4, doblar = (x, y) => {
      const dx = x - cx, dy = (y - cy) * 1.15, f = 0.62 * Math.exp(-(dx * dx + dy * dy) / 15);
      return [x - dx * f, y - dy * f];
    };
    ctx.strokeStyle = TINTA;
    ctx.lineWidth = 0.09;
    for (let x = 2; x <= 26; x += 1.2) trazo(ctx, serie(50, (t) => doblar(x, 4.8 + 13.2 * t)));
    for (let y = 4.8; y <= 18.1; y += 1.2) trazo(ctx, serie(70, (t) => doblar(2 + 24 * t, y)));
    ctx.fillStyle = "#fbfaf2";
    ctx.strokeStyle = ROJO;
    ctx.lineWidth = 0.16;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 2.5, 2, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 0.1;
    trazo(ctx, serie(10, (t) => [cx + Math.sin(t * 9) * 0.16, cy - 1.95 + t * 3.9]));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) trazo(ctx, serie(14, (t) => [cx + s * (0.4 + t * 1.6 * Math.sqrt(1 - ((i - 1.5) / 2.3) ** 2)), cy - 1.2 + i * 0.8 + Math.sin(t * 8 + i) * 0.24]));
  },
  holografia(ctx) {
    const cx = 10.2, cy = 11.4, R = 6.6;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.clip();
    // Geodésicas del disco de Poincaré: arcos perpendiculares al borde
    const arco = (a, b) => {
      const m = (a + b) / 2, h = (b - a) / 2, l = R / Math.cos(h), r = R * Math.tan(h);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(m) * l, cy + Math.sin(m) * l, r, 0, 7);
      ctx.stroke();
    };
    ctx.strokeStyle = TINTA;
    for (let n = 3, k = 0; k < 6; n *= 2, k++) {
      ctx.lineWidth = 0.17 * 0.8 ** k;
      for (let i = 0; i < n; i++) arco((i / n) * 6.2832 - 1.5708, ((i + 1) / n) * 6.2832 - 1.5708);
    }
    ctx.restore();
    ctx.strokeStyle = ROJO;
    ctx.lineWidth = 0.28;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.stroke();
    escribir(ctx, tr("borde"), 22.3, 8.2, 2.3, { color: ROJO });
    escribir(ctx, tr("sin gravedad"), 22.3, 10, 1.8, { color: ROJO, max: 8.4 });
    escribir(ctx, tr("dentro"), 22.3, 14, 2.3);
    escribir(ctx, tr("con gravedad"), 22.3, 15.8, 1.8, { max: 8.4 });
  },
  caminos(ctx) {
    const A = [4, 15.6], B = [24, 6.8], r = azar(5);
    ctx.lineWidth = 0.1;
    for (let k = 0; k < 13; k++) {
      const a = (k - 6) * 0.95, b = (r() - 0.5) * 3.4, f = 2 + Math.floor(r() * 3);
      ctx.strokeStyle = `rgba(35,49,95,${0.85 - Math.abs(k - 6) * 0.08})`;
      trazo(ctx, serie(60, (t) => {
        const e = Math.sin(t * Math.PI) * a + Math.sin(t * Math.PI * f) * b * 0.55;
        return [A[0] + (B[0] - A[0]) * t + e * 0.4, THREE.MathUtils.clamp(A[1] + (B[1] - A[1]) * t + e * 0.91, 4.4, 18.4)];
      }));
    }
    ctx.strokeStyle = ROJO;
    ctx.lineWidth = 0.26;
    trazo(ctx, [A, B]);
    for (const [n, [x, y], d] of [["A", A, -1.5], ["B", B, 1.5]]) punto(ctx, x, y, 0.42, ROJO), escribir(ctx, n, x + d, y + 0.9, 3, { color: ROJO });
  },
  desdoblamiento(ctx) {
    ctx.strokeStyle = TINTA;
    ctx.lineWidth = 0.18;
    trazo(ctx, serie(40, (t) => [2.5 + 23 * t, 8 + Math.sin(t * 25.13) * 0.5]));
    ctx.strokeStyle = ROJO;
    ctx.lineWidth = 0.12;
    trazo(ctx, serie(400, (t) => [2.5 + 23 * t, 14.6 + Math.sin(t * 175) * 1.5]));
    ctx.setLineDash([0.4, 0.4]);
    for (const x of [6.4, 14, 21.6]) {
      ctx.strokeStyle = TINTA;
      ctx.beginPath();
      ctx.ellipse(x, 11, 0.9, 4.3, 0, 0, 7);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    escribir(ctx, tr("yo"), 3.4, 6.6, 2.4);
    escribir(ctx, tr("mi doble"), 5, 18.4, 2.2, { color: ROJO });
    escribir(ctx, tr("aperturas"), 18, 6.3, 2);
  },
  regresion(ctx) {
    const cx = 14.6, cy = 11.6, en = (t) => { const a = -0.5 + t * 14.4, r = 0.35 + 7.3 * (1 - t) ** 1.05; return [cx + Math.cos(a) * r * 1.32, cy + Math.sin(a) * r * 0.86]; };
    ctx.strokeStyle = TINTA;
    ctx.lineWidth = 0.16;
    trazo(ctx, serie(220, en));
    for (const [t, n, dx, dy] of [[0.0, "ahora", 0.2, -0.9], [0.2, "juventud", -2.6, 1.9], [0.44, "infancia", 0.6, 1.9], [0.66, "vientre", 0, -0.7]]) {
      const [x, y] = en(t);
      punto(ctx, x, y, 0.3, ROJO);
      ctx.save();
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = "#fbfaf2";
      ctx.font = `2.1px ${MANO}`;
      ctx.textAlign = "center";
      ctx.strokeText(tr(n), x + dx, y + dy);
      ctx.restore();
      escribir(ctx, tr(n), x + dx, y + dy, 2.1);
    }
    escribir(ctx, "?", cx + 0.1, cy + 1, 3, { color: ROJO });
  },
  pendulo(ctx) {
    const px = 14, py = 4.7, l = 9.6, en = (a, r = l) => [px + Math.sin(a) * r, py + Math.cos(a) * r], A = 0.95;
    ctx.strokeStyle = TINTA;
    ctx.lineWidth = 0.3;
    trazo(ctx, [[11.6, py], [16.4, py]]);
    ctx.lineWidth = 0.09;
    ctx.setLineDash([0.45, 0.4]);
    trazo(ctx, serie(40, (t) => en(-A + 2 * A * t)));
    ctx.setLineDash([]);
    // Las posiciones se juntan hacia los extremos, donde va más despacio.
    for (let i = 1; i < 8; i++) {
      const a = -A * Math.cos((i / 8) * Math.PI), [x, y] = en(a);
      ctx.strokeStyle = "rgba(35,49,95,.35)";
      trazo(ctx, [[px, py], [x, y]]);
      punto(ctx, x, y, 0.62, "#fbfaf2");
      ctx.beginPath();
      ctx.arc(x, y, 0.62, 0, 7);
      ctx.stroke();
    }
    for (const s of [-1, 1]) {
      const [x, y] = en(s * A);
      ctx.strokeStyle = TINTA;
      ctx.lineWidth = 0.16;
      trazo(ctx, [[px, py], [x, y]]);
      ctx.strokeStyle = ROJO;
      ctx.lineWidth = 0.12;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.2832, r = i % 2 ? 2.2 : 2.9;
        trazo(ctx, [[x + Math.cos(a) * 1.35, y + Math.sin(a) * 1.35], [x + Math.cos(a) * r, y + Math.sin(a) * r]]);
      }
      punto(ctx, x, y, 0.95, ROJO);
      escribir(ctx, tr("reposo"), x - s * 0.9, y + 5.2, 2.2, { color: ROJO });
    }
    escribir(ctx, tr("movimiento"), px, py + l + 3, 2, { max: 8 });
  },
  diapason(ctx) {
    // Alguien sentado, meditando
    ctx.strokeStyle = TINTA;
    ctx.lineWidth = 0.18;
    ctx.beginPath();
    ctx.ellipse(7.5, 6.5, 1.65, 1.95, 0, 0, 7);
    ctx.stroke();
    const curva = (...p) => (ctx.beginPath(), ctx.moveTo(p[0], p[1]), ctx.bezierCurveTo(...p.slice(2)), ctx.stroke());
    for (const s of [-1, 1]) {
      const x = (d) => 7.5 + s * d;
      curva(x(0.7), 8.3, x(0.8), 9.4, x(2.9), 8.9, x(3.2), 10.4);
      curva(x(3.2), 10.4, x(3.6), 12.6, x(4.6), 13.8, x(4.7), 15.6);
      curva(x(2), 10.9, x(1.9), 12.6, x(1.9), 13.6, x(2.2), 14.9);
      curva(x(2.2), 14.9, x(4.2), 14.6, x(6.2), 15.8, x(5.6), 17.1);
      curva(x(5.6), 17.1, x(4.4), 18.2, x(1), 17.4, x(-1.6), 16.4);
    }
    // El latido baja hasta donde la aorta se bifurca y su eco sube hasta la cabeza
    ctx.strokeStyle = ROJO;
    ctx.lineWidth = 0.2;
    trazo(ctx, serie(40, (t) => [7.5 + Math.sin(t * 18.85) * 0.32, 8 + t * 6.2]));
    for (const s of [-1, 1]) trazo(ctx, [[7.5, 14.2], [7.5 + s * 1.1, 15.7]]);
    ctx.fillStyle = ROJO;
    ctx.beginPath();
    ctx.moveTo(8.1, 11.9);
    ctx.bezierCurveTo(6.4, 10.6, 7.2, 9.4, 8.1, 10.3);
    ctx.bezierCurveTo(9, 9.4, 9.8, 10.6, 8.1, 11.9);
    ctx.fill();
    ctx.lineWidth = 0.1;
    for (const r of [0.45, 0.9]) ctx.beginPath(), ctx.arc(7.5, 6.3, r, 0, 7), ctx.stroke();
    // Lo que registraba el aparato
    escribir(ctx, tr("respirando"), 20.7, 6.4, 2.1);
    ctx.strokeStyle = TINTA;
    ctx.lineWidth = 0.14;
    trazo(ctx, serie(160, (t) => [15.4 + 10.6 * t, 9.1 + (Math.sin(t * 31) * 0.55 + Math.sin(t * 53 + 1) * 0.6 + Math.sin(t * 87) * 0.4) * (0.55 + 0.45 * Math.sin(t * 13))]));
    escribir(ctx, tr("meditando"), 20.7, 13.7, 2.1, { color: ROJO });
    ctx.strokeStyle = ROJO;
    ctx.lineWidth = 0.18;
    trazo(ctx, serie(160, (t) => [15.4 + 10.6 * t, 16.4 - Math.sin(t * 43.98) * 1.3]));
  },
  arbol(ctx) {
    const S = [[11, 5.2, "Kéter"], [17, 9, "Jojmá"], [5, 9, "Biná"], [17, 16.4, "Jésed"], [5, 16.4, "Guevurá"], [11, 20, "Tiféret"], [17, 24, "Nétsaj"], [5, 24, "Hod"], [11, 28, "Yesod"], [11, 34, "Maljut"]];
    const L = [[0, 1], [0, 2], [0, 5], [1, 2], [1, 3], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5], [3, 6], [4, 5], [4, 7], [5, 6], [5, 7], [5, 8], [6, 7], [6, 8], [6, 9], [7, 8], [7, 9], [8, 9]];
    ctx.strokeStyle = TINTA;
    for (const ancho of [0.62, 0.36]) {
      ctx.lineWidth = ancho;
      if (ancho < 0.5) ctx.strokeStyle = "#fbfaf2";
      for (const [a, b] of L) trazo(ctx, [S[a], S[b]]);
    }
    for (const [x, y, n] of S) {
      punto(ctx, x, y, 2.05, "#fbfaf2");
      ctx.strokeStyle = n === "Tiféret" ? ROJO : TINTA;
      ctx.lineWidth = 0.2;
      ctx.beginPath();
      ctx.arc(x, y, 2.05, 0, 7);
      ctx.stroke();
      escribir(ctx, tr(n), x, y + 0.55, 1.75, { max: 3.6 });
    }
  },
};

/* ---------- papeles ---------- */

function cubrir(ctx, img, x, y, w, h) {
  if (!img) return (ctx.fillStyle = "#cfc7b4"), ctx.fillRect(x, y, w, h);
  const e = Math.max(w / img.width, h / img.height), sw = w / e, sh = h / e;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * 0.35, sw, sh, x, y, w, h);
}

const PAPEL = {
  foto(ctx, p, w, h, img) {
    const m = w * 0.055, pie = h - m - w * 0.19;
    ctx.fillStyle = "#fdfbf5";
    ctx.fillRect(0, 0, w, h);
    cubrir(ctx, img, m, m, w - m * 2, pie - m);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0.2, "rgba(255,255,255,.2)");
    g.addColorStop(0.45, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(m, m, w - m * 2, pie - m);
    escribir(ctx, p.pie ?? p.titulo, w / 2, h - w * 0.075, w * 0.13, { max: w - m * 2 });
    if (p.rojo) {
      ctx.save();
      ctx.lineWidth = w * 0.035;
      ctx.strokeStyle = "rgba(253,251,245,.85)";
      ctx.font = `${w * 0.165}px ${MANO}`;
      ctx.textAlign = "center";
      ctx.translate(w / 2, h * 0.64);
      ctx.rotate(-0.13);
      ctx.strokeText(p.rojo, 0, 0, w * 0.86);
      ctx.restore();
      escribir(ctx, p.rojo, w / 2, h * 0.64, w * 0.165, { color: ROJO, giro: -0.13, max: w * 0.86 });
    }
  },
  documento(ctx, p, w, h, img) {
    ctx.fillStyle = "#f6efdd";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.75);
    g.addColorStop(0, "rgba(150,110,50,0)");
    g.addColorStop(1, "rgba(150,110,50,.24)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    escribir(ctx, p.titulo.toUpperCase(), 2, 5.8, 2.35, { tipo: MAQUINA, color: "#26221c", alinear: "left", max: w - 4 });
    ctx.fillStyle = "#26221c";
    ctx.fillRect(2, 6.7, w - 4, 0.13);
    cubrir(ctx, img, 2, 8, w - 4, 19);
    (p.papel ?? []).forEach((l, i) => escribir(ctx, l, 2, 29.6 + i * 2.35, 1.32, { tipo: MAQUINA, color: "#332d24", alinear: "left", max: w - 4 }));
    if (p.id === "gnosticismo") {
      // El cerco de una taza de café
      ctx.strokeStyle = "rgba(120,72,28,.3)";
      for (const [r, l] of [[4.3, 0.35], [4.05, 0.12]]) (ctx.lineWidth = l), ctx.beginPath(), ctx.arc(21.5, 30.5, r, 0.4, 6), ctx.stroke();
    }
  },
  dibujo(ctx, p, w, h) {
    ctx.fillStyle = "#fbfaf2";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(90,140,200,.28)";
    ctx.lineWidth = 0.05;
    for (let x = 1; x < w; x++) trazo(ctx, [[x, 0], [x, h]]);
    for (let y = 1; y < h; y++) trazo(ctx, [[0, y], [w, y]]);
    escribir(ctx, p.titulo, w / 2, 4.3, h > w ? 2.5 : 2.7, { max: w - 3 });
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.save();
    ctx.translate(0, 1.7);
    DIBUJOS[p.dibujo]?.(ctx);
    ctx.restore();
    if (p.pie) escribir(ctx, p.pie, w / 2, h - 1.1, 2.3, { color: ROJO, max: w - 3 });
  },
  nota(ctx, p, w, h) {
    ctx.fillStyle = p.color ?? "#ffe27a";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(0,0,0,.07)");
    g.addColorStop(0.25, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const l = p.lineas ?? [p.titulo], t = Math.min(4.6, 12.4 / l.length);
    l.forEach((x, i) => escribir(ctx, x, w / 2, h / 2 + 1.9 + (i - (l.length - 1) / 2) * t * 0.92, t, { color: "#1f2747", max: w - 2 }));
  },
};

export const LEJOS = 6; // píxeles por centímetro de los papeles vistos desde el cuarto

function pintar(p, k, foto) {
  return textura(Math.round(p.w * k), Math.round(p.h * k), (ctx) => {
    ctx.scale(k * TALLA, k * TALLA);
    PAPEL[p.tipo](ctx, p, p.w / TALLA, p.h / TALLA, foto);
  });
}

/* ---------- corcho ---------- */

const enCorcho = (p, dx, dy) => { const c = Math.cos(p.a), s = Math.sin(p.a); return [p.x + dx * c - dy * s, p.y + dx * s + dy * c]; };

function corcho(papeles, tramos) {
  const W = CORCHO.ancho * 100, H = CORCHO.alto * 100, k = 5.4;
  return textura(W * k, H * k, (ctx) => {
    ctx.scale(k, k);
    ctx.fillStyle = "#d3a068";
    ctx.fillRect(0, 0, W, H);
    const r = azar(33), c = ["rgba(122,76,34,.34)", "rgba(236,190,128,.38)", "rgba(92,54,24,.3)", "rgba(214,158,96,.5)"];
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = c[i % 4];
      ctx.beginPath();
      ctx.ellipse(r() * W, r() * H, 0.25 + r() * 1.1, 0.2 + r() * 0.6, r() * 3.1, 0, 7);
      ctx.fill();
    }
    // Las sombras de papeles e hilos van pintadas: así no cuestan nada en cada fotograma.
    ctx.translate(W / 2, H / 2);
    ctx.scale(1, -1);
    ctx.shadowColor = "rgba(50,24,6,.62)";
    ctx.shadowBlur = 2.4 * k;
    ctx.shadowOffsetX = 1 * k;
    ctx.shadowOffsetY = 1.5 * k;
    for (const p of papeles) ctx.save(), ctx.translate(p.x, p.y), ctx.rotate(p.a), (ctx.fillStyle = "#a87443"), ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h), ctx.restore();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(50,24,6,.3)";
    ctx.lineWidth = 0.55;
    for (const { a, b, cae } of tramos) ctx.beginPath(), ctx.moveTo(a[0] + 1, a[1] - 1.8), ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2 - cae * 2 - 1.8, b[0] + 1, b[1] - 1.8), ctx.stroke();
  });
}

/* ---------- montaje ---------- */

export function crearPizarra() {
  const grupo = new THREE.Group();
  Object.assign(grupo.userData, { accion: "pizarra", nombre: tr("Pizarra") });
  const papeles = piezas.map((p) => {
    const [w0, h0] = MEDIDAS[p.tipo], w = p.ancho ?? w0, h = p.alto ?? (h0 * w) / w0;
    return { ...p, w: w * TALLA, h: (p.id === "firmamento" ? w * 0.9 : h) * TALLA, a: (p.giro ?? 0) * (Math.PI / 180) };
  });
  const por = new Map(papeles.map((p) => [p.id, p]));
  const clavo = (p) => enCorcho(p, 0, p.h / 2 - 1.5);
  const tramos = hilos.filter(([a, b]) => por.has(a) && por.has(b) || console.warn(`pizarra.js: el hilo ${a} – ${b} no encuentra sus piezas.`)).map(([de, hasta, motivo]) => {
    const a = clavo(por.get(de)), b = clavo(por.get(hasta));
    return { de, hasta, motivo, a, b, cae: Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.022 };
  });

  const { ancho, alto } = CORCHO, m = 0.045, madera = "#a8693a";
  const fondo = malla(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshStandardMaterial({ map: corcho(papeles, tramos), roughness: 0.95 }), 0, 0, 0.03);
  fondo.castShadow = false;
  grupo.add(fondo, caja(ancho, alto, 0.02, madera, 0, 0, 0.015));
  for (const s of [-1, 1]) grupo.add(caja(ancho + m * 2, m, 0.06, madera, 0, s * (alto / 2 + m / 2), 0.03, 0.008), caja(m, alto, 0.06, madera, s * (ancho / 2 + m / 2), 0, 0.03, 0.008));

  papeles.forEach((p, i) => {
    const w = p.w / 100, h = p.h / 100, geo = new THREE.PlaneGeometry(w, h, 8, 10), g = geo.attributes.position, r = azar(i * 7 + 3), lado = r() < 0.5 ? -1 : 1;
    // El papel cuelga de su chincheta y las esquinas de abajo se despegan un poco.
    for (let j = 0; j < g.count; j++) {
      const baja = 0.5 - g.getY(j) / h, x = (g.getX(j) / w) * 2;
      g.setZ(j, 0.016 * baja ** 2 * (0.25 + Math.max(0, x * lado) ** 2) + 0.004 * x * x);
    }
    geo.computeVertexNormals();
    const o = malla(geo, new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.85, side: THREE.DoubleSide }), p.x / 100, p.y / 100, 0.034 + (i % 5) * 0.0016);
    o.castShadow = false;
    o.rotation.z = p.a;
    Object.assign(o.userData, { accion: "pista", id: p.id, nombre: p.titulo });
    p.malla = o;
    grupo.add(o);
  });

  // Chinchetas: dos mallas repetidas
  const cabezas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0105, 14, 10), mat("#ffffff", { roughness: 0.3 }), papeles.length);
  const M = new THREE.Matrix4(), colores = ["#e0402a", "#27325e", "#f2bb3a", "#e0402a", "#f7f5ff", "#2f8f5b"];
  papeles.forEach((p, i) => {
    const [x, y] = clavo(p);
    cabezas.setMatrixAt(i, M.makeTranslation(x / 100, y / 100, 0.056));
    cabezas.setColorAt(i, new THREE.Color(colores[i % 6]));
  });
  cabezas.raycast = () => {};
  cabezas.userData.resalte = true;
  cabezas.receiveShadow = false;
  grupo.add(cabezas);

  const lana = new THREE.MeshStandardMaterial({ color: "#c8321f", roughness: 0.9 }), viva = new THREE.MeshStandardMaterial({ color: "#ff3a1f", emissive: "#ff2a10", emissiveIntensity: 0.55, roughness: 0.9 });
  const V = ([x, y], z) => new THREE.Vector3(x / 100, y / 100, z);
  for (const t of tramos) {
    const c = new THREE.QuadraticBezierCurve3(V(t.a, 0.058), V([(t.a[0] + t.b[0]) / 2, (t.a[1] + t.b[1]) / 2 - t.cae * 2], 0.068), V(t.b, 0.058));
    t.malla = new THREE.Mesh(new THREE.TubeGeometry(c, 14, 0.0021, 5), lana);
    t.malla.raycast = () => {};
    t.malla.userData.resalte = true;
    grupo.add(t.malla);
  }

  /* ---------- pintar los papeles: primero pequeños y, al acercarse, con todo el detalle ---------- */

  let talla = 0, cola = null;
  const letras = () => Promise.all([document.fonts.load("40px Rotulador"), document.fonts.load("40px Maquina")]).catch(() => {});
  const traer = (ruta) => new Promise((fin) => {
    const i = new Image();
    i.crossOrigin = "anonymous"; // para poder pintarla en un lienzo aunque las imágenes se sirvan desde otro dominio
    i.onload = () => fin(i);
    i.onerror = () => fin(null);
    i.src = ruta;
  });
  // De lejos basta la miniatura; la foto completa solo baja al acercarse a la pizarra (o si no hay miniatura).
  const entera = (p) => (p.entera ??= traer("contenido/pizarra/" + p.imagen).then((i) => i ?? (console.warn(`pizarra.js: no encuentro la imagen ${p.imagen}`), null)));
  const mini = (p) => (p.mini ??= traer("contenido/pizarra/mini/" + p.imagen.replace(/\.\w+$/, ".webp")).then((i) => i ?? entera(p)));

  // Pinta un papel por turno para que la cámara no dé tirones.
  async function pintarTodo(k, alPintar, antes) {
    if (k <= talla) return;
    talla = k;
    const esta = (cola = {});
    await letras();
    const tanda = async (lista, k, foto) => {
      const fotos = lista.map((p) => p.imagen && foto(p));
      for (const [i, p] of lista.entries()) {
        const f = await fotos[i];
        if (cola !== esta) return;
        const viejo = p.malla.material.map;
        p.malla.material.map = pintar(p, k, f);
        if (!viejo) p.malla.material.needsUpdate = true;
        viejo?.dispose();
        alPintar();
        await new Promise((s) => setTimeout(s, 12));
      }
    };
    // Primero las miniaturas de los que aún están en blanco, para no mirar papeles vacíos mientras llegan las fotos.
    await tanda(papeles.filter((p) => !p.malla.material.map), LEJOS, mini);
    if (k > LEJOS && cola === esta) await tanda(papeles.toSorted((a, b) => (b.id === antes) - (a.id === antes)), k, entera);
  }

  return {
    grupo, papeles,
    buscar: (id) => por.get(id),
    pintarTodo,
    // Los hilos de una pieza, vistos desde ella
    hilosDe: (id) => tramos.filter((t) => t.de === id || t.hasta === id).map((t) => ({ pieza: por.get(t.de === id ? t.hasta : t.de), motivo: t.motivo })),
    encender(id) {
      for (const t of tramos) t.malla.material = id && (t.de === id || t.hasta === id) ? viva : lana;
    },
  };
}
