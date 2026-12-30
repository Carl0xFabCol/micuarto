// Todo lo que lleva dibujo (suelo, cubiertas, lomos, cuadros) se pinta aquí en un canvas.
import * as THREE from "three";

export const TIPO = "Gabarito, 'Trebuchet MS', sans-serif";

export function lienzo(w, h, pintar) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  pintar(ctx, w, h);
  c.addEventListener("contextrestored", () => pintar(ctx, w, h));
  return c;
}

const vivas = new Map(); // textura -> cómo se pinta

export function textura(w, h, pintar) {
  const t = new THREE.CanvasTexture(lienzo(w, h, pintar));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  vivas.set(t, () => lienzo(w, h, pintar));
  t.addEventListener("dispose", () => vivas.delete(t));
  return t;
}

// Al salir de la aplicación, el móvil puede vaciar la memoria de la gráfica, y con ella los lienzos: se pintan otra vez en unos nuevos.
export function repintarTexturas() {
  for (const [t, pintar] of vivas) {
    t.image = pintar();
    t.needsUpdate = true;
  }
}

// Azar repetible: la habitación sale igual en cada visita.
export function azar(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mezclar(a, b, k) {
  return "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
}

export function tintaSobre(color) {
  const n = parseInt(new THREE.Color(color).getHexString(), 16);
  const luz = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return luz > 0.6 ? "#1f2747" : "#fffdf6";
}

export const DIBUJOS = ["circulos", "rayas", "sol", "ondas", "cuadros", "luna", "arco", "puntos"];

export function dibujar(ctx, tipo, x, y, w, h, color) {
  const claro = mezclar(color, "#fff6d8", 0.62);
  const medio = mezclar(color, "#ffffff", 0.24);
  const oscuro = mezclar(color, "#10183a", 0.38);
  const m = Math.min(w, h);
  const cx = x + w / 2, cy = y + h / 2;
  const disco = (a, b, r, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(a, b, r, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  switch (tipo) {
    case "rayas":
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = [claro, oscuro, medio][i % 3];
        const a = (h / 9) * i;
        ctx.fillRect(x + (w / 9) * i * 0.5, y + a, w - (w / 9) * i, h / 9 - m * 0.02);
      }
      break;
    case "sol":
      ctx.strokeStyle = claro;
      ctx.lineWidth = m * 0.035;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * m * 0.29, cy + Math.sin(a) * m * 0.29);
        ctx.lineTo(cx + Math.cos(a) * m * 0.44, cy + Math.sin(a) * m * 0.44);
        ctx.stroke();
      }
      disco(cx, cy, m * 0.23, claro);
      break;
    case "ondas":
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = [medio, claro, oscuro][i % 3];
        ctx.beginPath();
        const b = y + (h / 7) * i + h * 0.06;
        ctx.moveTo(x, b);
        for (let j = 0; j <= 40; j++) ctx.lineTo(x + (w * j) / 40, b + Math.sin(j / 3.2 + i * 1.1) * h * 0.035);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
        ctx.fill();
      }
      break;
    case "cuadros": {
      const n = 5, s = m / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          ctx.fillStyle = [claro, medio, oscuro][(i * 2 + j) % 3];
          if ((i + j) % 2) ctx.fillRect(cx - m / 2 + i * s, cy - m / 2 + j * s, s, s);
          else disco(cx - m / 2 + (i + 0.5) * s, cy - m / 2 + (j + 0.5) * s, s * 0.34, ctx.fillStyle);
        }
      break;
    }
    case "luna":
      disco(cx, cy, m * 0.36, claro);
      disco(cx + m * 0.15, cy - m * 0.08, m * 0.3, color);
      for (const [a, b, r] of [[0.3, -0.3, 0.018], [0.36, 0.1, 0.012], [0.12, 0.02, 0.016], [-0.38, -0.36, 0.014], [0.22, 0.34, 0.02]])
        disco(cx + a * m, cy + b * m, r * m, claro);
      break;
    case "arco":
      [0.46, 0.35, 0.24, 0.13].forEach((r, i) => {
        ctx.fillStyle = [claro, oscuro, medio, claro][i];
        ctx.beginPath();
        ctx.arc(cx, cy + m * 0.12, r * m, Math.PI, 0);
        ctx.lineTo(cx + r * m, cy + m * 0.44);
        ctx.lineTo(cx - r * m, cy + m * 0.44);
        ctx.fill();
      });
      break;
    case "puntos":
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 6; j++)
          disco(cx + (i - 2.5) * m * 0.16, cy + (j - 2.5) * m * 0.16, m * (0.015 + 0.011 * ((i * j + i) % 6)), (i + j) % 4 ? claro : oscuro);
      break;
    case "cuarto": {
      const s = m * 0.4, d = s * 0.5;
      const cara = (c, ...p) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        p.forEach(([a, b], i) => ctx[i ? "lineTo" : "moveTo"](cx + a, cy + b));
        ctx.fill();
      };
      cara(medio, [-s, -d], [0, -d * 2], [0, 0], [-s, d]);
      cara(claro, [0, -d * 2], [s, -d], [s, d], [0, 0]);
      cara("#e2a55c", [0, 0], [s, d], [0, d * 2], [-s, d]);
      cara("#e0523f", [-s * 0.75, d * 0.75], [-s * 0.35, d * 0.35], [s * 0.1, d * 0.8], [-s * 0.3, d * 1.2]);
      cara("#1f2747", [s * 0.25, -d * 1.15], [s * 0.7, -d * 0.7], [s * 0.7, -d * 0.1], [s * 0.25, -d * 0.55]);
      break;
    }
    default:
      disco(cx - m * 0.1, cy - m * 0.08, m * 0.34, medio);
      disco(cx + m * 0.14, cy + m * 0.14, m * 0.26, claro);
      disco(cx + m * 0.14, cy + m * 0.14, m * 0.12, oscuro);
  }
  ctx.restore();
}

export function partir(ctx, texto, ancho) {
  const lineas = [];
  let linea = "";
  for (const p of texto.split(/\s+/)) {
    const prueba = linea ? linea + " " + p : p;
    if (linea && ctx.measureText(prueba).width > ancho) {
      lineas.push(linea);
      linea = p;
    } else linea = prueba;
  }
  return [...lineas, linea];
}

export function texturaCubierta({ titulo, autor, color, dibujo }) {
  return textura(640, 920, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    dibujar(ctx, dibujo, 60, 340, w - 120, 460, color);
    ctx.fillStyle = tintaSobre(color);
    ctx.textBaseline = "alphabetic";
    let cuerpo = 92, lineas;
    do {
      cuerpo -= 6;
      ctx.font = `700 ${cuerpo}px ${TIPO}`;
      lineas = partir(ctx, titulo, w - 110);
    } while (cuerpo > 40 && (lineas.length > 3 || lineas.some((l) => ctx.measureText(l).width > w - 110)));
    lineas.forEach((l, i) => ctx.fillText(l, 55, 75 + cuerpo * 0.7 + i * cuerpo * 0.98));
    ctx.font = `500 36px ${TIPO}`;
    ctx.fillText(autor, 55, h - 55, w - 110);
    // Hendidura junto al lomo
    const g = ctx.createLinearGradient(0, 0, 40, 0);
    g.addColorStop(0, "rgba(0,0,0,.22)");
    g.addColorStop(0.6, "rgba(0,0,0,.05)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 40, h);
  });
}

export function texturaLomo({ titulo, autor, color }, grosor, alto, pie = 64) {
  const h = 640, w = Math.max(48, Math.round((h * grosor) / alto));
  return textura(w, h, (ctx) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = mezclar(color, "#fff6d8", 0.55);
    ctx.fillRect(0, 34, w, 9);
    ctx.fillRect(0, h - 43, w, 9);
    // En español los lomos se leen de abajo arriba.
    ctx.translate(w / 2, h - pie);
    ctx.rotate(-Math.PI / 2);
    ctx.textBaseline = "middle";
    ctx.fillStyle = tintaSobre(color);
    let cuerpo = Math.min(w * 0.6, 54);
    ctx.font = `700 ${cuerpo}px ${TIPO}`;
    const largo = h - pie - 64;
    // Un título largo se queda con todo el lomo y, si hace falta, baja de cuerpo.
    const ancho = ctx.measureText(titulo).width;
    const conAutor = w > 74 && ancho < largo * 0.72;
    if (ancho > largo) ctx.font = `700 ${(cuerpo *= Math.max(largo / ancho, 0.6))}px ${TIPO}`;
    ctx.fillText(titulo, 0, 2, largo);
    if (conAutor) {
      ctx.font = `500 ${cuerpo * 0.55}px ${TIPO}`;
      ctx.textAlign = "right";
      ctx.fillText(autor.split(" ").at(-1), largo, 2, largo * 0.27);
    }
  });
}

export function texturaSuelo(ancho, fondo, huellas) {
  const e = 300;
  return textura(ancho * e, fondo * e, (ctx, w, h) => {
    const r = azar(7);
    const n = 13, a = h / n;
    for (let i = 0; i < n; i++) {
      let x = -r() * 500;
      while (x < w) {
        const l = 480 + r() * 520;
        ctx.fillStyle = mezclar("#dfa463", "#b9763c", r() * 0.55);
        ctx.fillRect(x, i * a, l, a);
        ctx.strokeStyle = "rgba(110,58,20,.13)";
        ctx.lineWidth = 2;
        for (let k = 0; k < 4; k++) {
          const y = i * a + a * (0.15 + r() * 0.7);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x + l * 0.3, y + r() * 14 - 7, x + l * 0.6, y + r() * 14 - 7, x + l, y);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(80,38,12,.5)";
        ctx.fillRect(x + l - 2, i * a, 3, a);
        x += l;
      }
      ctx.fillStyle = "rgba(80,38,12,.42)";
      ctx.fillRect(0, i * a, w, 3);
    }
    // Sombra de contacto bajo los muebles y junto a las paredes
    ctx.save();
    ctx.shadowColor = "rgba(50,20,10,.75)";
    ctx.shadowBlur = 55;
    ctx.shadowOffsetX = 10000;
    for (const [x, z, ww, dd] of huellas) ctx.fillRect((x + ancho / 2) * e - 10000, (z + fondo / 2) * e, ww * e, dd * e);
    ctx.shadowBlur = 90;
    ctx.fillRect(-10000 - 100, -100, w + 200, 100);
    ctx.fillRect(-10000 - 100, -100, 100, h + 200);
    ctx.restore();
  });
}

export const texturaAlfombra = () =>
  textura(1024, 1024, (ctx, w) => {
    ["#e9e2f4", "#27325e", "#e9e2f4", "#f6cf55", "#e9e2f4", "#e46f5a", "#e9e2f4", "#27325e"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(w / 2, w / 2, (w / 2) * [1, 0.9, 0.84, 0.66, 0.5, 0.42, 0.24, 0.13][i], 0, 7);
      ctx.fill();
    });
    // Trama tejida
    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    for (let r = 6; r < w / 2; r += 7) {
      ctx.beginPath();
      ctx.arc(w / 2, w / 2, r, 0, 7);
      ctx.stroke();
    }
  });

// Una foto como textura; si no se puede cargar, null.
export const cargarFoto = (ruta) =>
  new THREE.TextureLoader().loadAsync(ruta).then(
    (t) => Object.assign(t, { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }),
    () => (console.warn(`No encuentro la imagen ${ruta}`), null),
  );

export const texturaCuadro = (color, dibujo) =>
  textura(480, 640, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    dibujar(ctx, dibujo, 50, 70, w - 100, h - 140, color);
  });

export const texturaHalo = (color, fuerza) =>
  textura(256, 256, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, color.replace("A", fuerza));
    g.addColorStop(0.45, color.replace("A", fuerza * 0.55));
    g.addColorStop(1, color.replace("A", 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });
