// La habitación: suelo, paredes y muebles. Medidas en metros, con el centro del suelo en (0,0,0).
import * as THREE from "three";
import { RoundedBoxGeometry } from "../vendor/three/RoundedBoxGeometry.js";
import { texturaSuelo, texturaAlfombra, texturaCuadro, texturaHalo, azar } from "./texturas.js";
import { crearExterior } from "./exterior.js";
import { crearPizarra } from "./pizarra.js";
import { unir } from "./unir.js";
import { t as tr } from "./idioma.js";

export const ANCHO = 6, FONDO = 5, ALTO = 2.8, GROSOR = 0.12;
export const PANTALLA = { x: 0.12, y: 1.36, z: -2.13, ancho: 1.12, alto: 0.7 };
const ZOCALO = 1.0; // altura a la que cambia la pintura de la pared

const materiales = new Map();
export function mat(color, extra) {
  const acabado = JSON.stringify(extra ?? ""), clave = color + acabado;
  if (!materiales.has(clave)) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...extra });
    m.userData.acabado = acabado; // para unir.js: estos materiales no cambian nunca
    materiales.set(clave, m);
  }
  return materiales.get(clave);
}
const m = (c) => (typeof c === "string" ? mat(c) : c);

export function malla(geo, material, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m(material));
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export const caja = (w, h, d, c, x, y, z, r = 0.015) =>
  malla(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, x, y, z);
const cilindro = (r1, r2, h, c, x, y, z, n = 32) => malla(new THREE.CylinderGeometry(r1, r2, h, n), c, x, y, z);
const bola = (r, c, x, y, z, e = [1, 1, 1]) => {
  const o = malla(new THREE.SphereGeometry(r, 32, 20), c, x, y, z);
  o.scale.set(...e);
  return o;
};
const grupo = (x, y, z, ...hijos) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (hijos.length) g.add(...hijos);
  return g;
};
const suelto = (g) => Object.assign(g.userData, { suelto: true }) && g; // se mueve por su cuenta: unir.js no lo junta con el resto
const accion = (g, id, nombre) => Object.assign(g.userData, { accion: id, nombre }) && g;

const C = {
  pared: "#8ea2e6", paredBaja: "#4a5fb8", canto: "#e8ecff", madera: "#c9854a", maderaClara: "#e6b57c",
  blanco: "#f7f5ff", tinta: "#27325e", coral: "#e8573f", amarillo: "#f6cf55", hoja: "#3e9a63", hojaClara: "#63b872", barro: "#d9744f",
};

/* ---------- paredes ---------- */

// Cada pared se construye mirando a +z con su base en y=0, para poder plegarla escalando en vertical.
// Su primer hijo es el muro, que es lo único que se ve de una pared plegada.
function pared(largo, hueco) {
  const g = suelto(new THREE.Group());
  g.add(malla(new THREE.BoxGeometry(largo, ZOCALO, GROSOR), C.paredBaja, 0, ZOCALO / 2, -GROSOR / 2));
  const f = new THREE.Shape();
  f.moveTo(-largo / 2, 0).lineTo(largo / 2, 0).lineTo(largo / 2, ALTO - ZOCALO).lineTo(-largo / 2, ALTO - ZOCALO).closePath();
  if (hueco) {
    const { x, y, w, h } = hueco;
    const p = new THREE.Path();
    p.moveTo(x - w / 2, y - h / 2).lineTo(x - w / 2, y + h / 2).lineTo(x + w / 2, y + h / 2).lineTo(x + w / 2, y - h / 2).closePath();
    f.holes.push(p);
  }
  g.add(malla(new THREE.ExtrudeGeometry(f, { depth: GROSOR, bevelEnabled: false }), C.pared, 0, ZOCALO, -GROSOR));
  g.add(malla(new THREE.BoxGeometry(largo, 0.03, GROSOR + 0.012), C.canto, 0, ALTO + 0.015, -GROSOR / 2));
  g.add(malla(new THREE.BoxGeometry(largo, 0.1, 0.03), C.blanco, 0, 0.05, 0.01));
  const todo = new THREE.Group().add(g);
  if (hueco) {
    // Con la pared plegada, el hueco de la ventana sería una raya: lo cierra un tapón que solo se ve entonces.
    const tapon = suelto(malla(new THREE.BoxGeometry(hueco.w, hueco.h, GROSOR), C.pared, hueco.x, ZOCALO + hueco.y, -GROSOR / 2));
    tapon.userData.plegada = true;
    tapon.visible = false;
    todo.add(tapon);
  }
  return todo;
}

function cuadro(w, h, mapa, x, y, marco = C.blanco) {
  const g = grupo(x, y, 0.02, caja(w + 0.07, h + 0.07, 0.035, marco));
  // Mate del todo, sin reflejos que cambien al girar, y con prioridad sobre el marco, que de lejos queda casi a la misma distancia
  const p = malla(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: mapa, roughness: 1, specularIntensity: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), 0, 0, 0.021);
  p.castShadow = false;
  g.add(p);
  return g;
}

function crearParedes([everest, hilma, ethereum, merkle, benicassim]) {
  const total = ANCHO + GROSOR * 2;
  const trasera = pared(total);
  trasera.position.z = -FONDO / 2;
  trasera.add(cuadro(1.8, 0.643, everest ?? texturaCuadro("#27325e", "sol"), PANTALLA.x, 2.25));

  const v = { x: -1.15, y: 0.72, w: 1.5, h: 1.2 };
  const izquierda = pared(FONDO, v);
  izquierda.position.x = -ANCHO / 2;
  izquierda.rotation.y = Math.PI / 2;
  const ventana = crearVentana(v);
  izquierda.add(ventana.grupo);

  const derecha = pared(FONDO);
  derecha.position.x = ANCHO / 2;
  derecha.rotation.y = -Math.PI / 2;
  derecha.add(crearPuerta(1.2), cuadro(0.6, 0.8, hilma ?? texturaCuadro("#e8573f", "ondas"), -0.35, 1.75), cuadro(0.42, 0.56, ethereum ?? texturaCuadro("#63b872", "puntos"), 0.32, 1.87));

  const frente = pared(total);
  frente.position.z = FONDO / 2;
  frente.rotation.y = Math.PI;
  const pizarra = crearPizarra();
  pizarra.grupo.position.set(-0.5, 1.72, 0);
  frente.add(pizarra.grupo, cuadro(0.46, 0.6, merkle ?? texturaCuadro("#27325e", "luna"), 1.62, 1.85), cuadro(0.46, 0.6, benicassim ?? texturaCuadro("#f6cf55", "cuadros"), 2.24, 1.85));

  // «fuera» dice si un punto está al otro lado de la pared: entonces se pliega para dejar ver el interior.
  return {
    ventana, pizarra,
    paredes: [
      { g: trasera, fuera: (p) => -p.z - FONDO / 2, h: 1 },
      { g: izquierda, fuera: (p) => -p.x - ANCHO / 2, h: 1 },
      { g: derecha, fuera: (p) => p.x - ANCHO / 2, h: 1 },
      { g: frente, fuera: (p) => p.z - FONDO / 2, h: 1 },
    ],
  };
}

function crearPuerta(x) {
  return grupo(x, 0, 0,
    caja(1.0, 2.12, 0.07, C.blanco, 0, 1.06, 0.01),
    caja(0.84, 2.02, 0.05, C.amarillo, 0, 1.01, 0.035),
    caja(0.6, 0.75, 0.02, "#edc03f", 0, 1.5, 0.06),
    caja(0.6, 0.75, 0.02, "#edc03f", 0, 0.58, 0.06),
    bola(0.035, C.tinta, 0.33, 1.02, 0.1));
}

function crearVentana({ x, y, w, h }) {
  const g = accion(grupo(x, y + ZOCALO, 0), "ventana", tr("Ventana"));
  const exterior = crearExterior(w, h);
  exterior.grupo.position.z = -GROSOR + 0.008;
  g.add(exterior.grupo);
  const b = C.blanco;
  g.add(
    caja(w + 0.14, 0.07, 0.17, b, 0, h / 2 + 0.03, -0.04), caja(w + 0.3, 0.06, 0.26, b, 0, -h / 2 - 0.02, 0.02),
    caja(0.07, h, 0.17, b, -w / 2 - 0.03, 0, -0.04), caja(0.07, h, 0.17, b, w / 2 + 0.03, 0, -0.04),
    caja(0.05, h, 0.05, b, 0, 0, -0.05), caja(w, 0.04, 0.04, b, 0, 0.15, -0.05));
  // Cortinas: una lámina ondulada a cada lado
  for (const s of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(0.42, h + 0.42, 40, 1);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 62) * 0.028 * (p.getY(i) > 0 ? 0.7 : 1.15));
    geo.computeVertexNormals();
    g.add(malla(geo, mat("#fbe3a0", { side: THREE.DoubleSide }), s * (w / 2 + 0.17), -0.04, 0.13));
  }
  const barra = cilindro(0.016, 0.016, w + 0.95, C.tinta, 0, h / 2 + 0.18, 0.13, 12);
  barra.rotation.z = Math.PI / 2;
  g.add(barra, bola(0.035, C.tinta, -w / 2 - 0.48, h / 2 + 0.18, 0.13), bola(0.035, C.tinta, w / 2 + 0.48, h / 2 + 0.18, 0.13));
  return { grupo: g, exterior };
}

/* ---------- muebles ---------- */

function cama() {
  const g = grupo(-2.3, 0, 1.12);
  g.add(caja(1.3, 0.2, 2.3, C.madera, 0, 0.24, 0, 0.03), caja(1.36, 0.95, 0.09, C.madera, 0, 0.5, -1.15, 0.04));
  for (const x of [-0.56, 0.56]) for (const z of [-1, 1.05]) g.add(cilindro(0.035, 0.025, 0.16, C.tinta, x, 0.08, z, 16));
  g.add(caja(1.22, 0.2, 2.2, C.blanco, 0, 0.42, 0, 0.08));
  // Edredón con algo de relieve para que no parezca un bloque
  const geo = new RoundedBoxGeometry(1.36, 0.2, 1.5, 10, 0.085);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y > 0) p.setY(i, y + Math.sin(x * 5 + z * 3) * 0.012 + Math.sin(z * 9 - x * 2) * 0.008);
  }
  geo.computeVertexNormals();
  g.add(malla(geo, C.coral, 0, 0.48, 0.38), caja(1.38, 0.1, 0.32, "#f6b7a4", 0, 0.555, -0.3, 0.05), caja(1.4, 0.07, 0.5, C.amarillo, 0, 0.575, 0.72, 0.035));
  const a = caja(0.98, 0.2, 0.42, C.blanco, 0, 0.6, -0.8, 0.1);
  a.rotation.x = 0.28;
  const cojin = caja(0.42, 0.36, 0.14, "#5f78d6", 0.16, 0.72, -0.62, 0.07);
  cojin.rotation.set(-0.45, 0.2, 0.08);
  g.add(a, cojin);
  return g;
}

function mesilla() {
  const g = grupo(-2.73, 0, -0.38);
  g.rotation.y = Math.PI / 2; // los cajones dan al centro del cuarto
  g.add(caja(0.5, 0.42, 0.44, C.maderaClara, 0, 0.29, 0, 0.03), caja(0.42, 0.15, 0.02, C.madera, 0, 0.38, 0.225), caja(0.42, 0.15, 0.02, C.madera, 0, 0.2, 0.225));
  for (const y of [0.38, 0.2]) g.add(bola(0.02, C.tinta, 0, y, 0.245));
  for (const x of [-0.19, 0.19]) for (const z of [-0.16, 0.16]) g.add(cilindro(0.02, 0.015, 0.1, C.tinta, x, 0.05, z, 12));
  const pantalla = new THREE.MeshStandardMaterial({ color: "#ffdf9a", emissive: "#ffb347", emissiveIntensity: 0, side: THREE.DoubleSide, roughness: 0.9 });
  const lampara = accion(grupo(0, 0.5, 0, cilindro(0.08, 0.1, 0.03, C.tinta, 0, 0.015, 0), cilindro(0.045, 0.06, 0.2, C.coral, 0, 0.12, 0), malla(new THREE.CylinderGeometry(0.1, 0.18, 0.22, 32, 1, true), pantalla, 0, 0.33, 0)), "lampara", tr("Lámpara"));
  lampara.userData.cual = 0;
  g.add(lampara);
  return { g, pantalla, lampara };
}

function escritorio() {
  const g = grupo(0.12, 0, -2.04);
  g.add(caja(2.25, 0.055, 0.8, C.maderaClara, 0, 0.75, 0, 0.02));
  for (const x of [-1.03, 1.03]) for (const z of [-0.31, 0.31]) g.add(cilindro(0.03, 0.022, 0.73, C.blanco, x, 0.365, z, 16));
  g.add(caja(0.46, 0.2, 0.62, C.blanco, 0.72, 0.62, 0.02), caja(0.4, 0.13, 0.02, C.amarillo, 0.72, 0.62, 0.335), bola(0.018, C.tinta, 0.72, 0.62, 0.355));
  // Teclado
  g.add(caja(0.56, 0.025, 0.19, C.blanco, -0.03, 0.79, 0.2));
  const teclas = new THREE.InstancedMesh(new RoundedBoxGeometry(0.034, 0.016, 0.034, 1, 0.005), mat("#c9d2f7"), 52);
  const M = new THREE.Matrix4();
  for (let i = 0; i < 52; i++) teclas.setMatrixAt(i, M.makeTranslation(-0.03 + ((i % 13) - 6) * 0.041, 0.808, 0.2 + (Math.floor(i / 13) - 1.5) * 0.042));
  teclas.receiveShadow = true;
  g.add(teclas);
  g.add(caja(0.3, 0.006, 0.26, C.tinta, 0.5, 0.781, 0.2, 0.003), bola(0.05, C.blanco, 0.5, 0.79, 0.2, [0.7, 0.5, 1.1]));
  // Taza
  const asa = malla(new THREE.TorusGeometry(0.03, 0.009, 10, 20), C.coral, -0.555, 0.835, 0.17);
  g.add(cilindro(0.045, 0.038, 0.1, C.coral, -0.6, 0.828, 0.17), cilindro(0.038, 0.038, 0.004, "#4b2a1a", -0.6, 0.877, 0.17), asa);
  // Flexo
  const foco = new THREE.MeshStandardMaterial({ color: "#fff1c9", emissive: "#ffc766", emissiveIntensity: 0 });
  const brazo = (l, x, y, a) => {
    const c = cilindro(0.012, 0.012, l, C.tinta, x, y, 0, 10);
    c.rotation.z = a;
    return c;
  };
  const campana = malla(new THREE.ConeGeometry(0.1, 0.14, 32, 1, true), mat(C.amarillo, { side: THREE.DoubleSide }), 0.13, 0.55, 0);
  campana.rotation.z = 0.25;
  const flexo = accion(grupo(-0.92, 0.778, -0.16, cilindro(0.085, 0.095, 0.025, C.tinta, 0, 0.012, 0), brazo(0.36, -0.045, 0.2, 0.25), brazo(0.31, 0.02, 0.48, -0.95), bola(0.018, C.coral, -0.09, 0.375, 0), campana, bola(0.035, foco, 0.12, 0.505, 0)), "lampara", tr("Flexo"));
  flexo.userData.cual = 1;
  g.add(flexo);
  // Suculenta y altavoz
  g.add(caja(0.15, 0.24, 0.15, C.tinta, 0.97, 0.9, -0.12, 0.02), cilindro(0.05, 0.05, 0.01, C.coral, 0.97, 0.94, -0.043), cilindro(0.025, 0.025, 0.01, C.coral, 0.97, 0.85, -0.043));
  g.children.slice(-2).forEach((o) => (o.rotation.x = Math.PI / 2));
  return { g, foco, flexo };
}

function ordenador() {
  const { x, y, z, ancho, alto } = PANTALLA;
  const g = accion(grupo(x, 0, z), "ordenador", tr("Ordenador"));
  // La pantalla es un hueco: borra lo pintado y deja ver el escritorio HTML, que está detrás del lienzo.
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ color: 0, opacity: 0, transparent: true, blending: THREE.NoBlending, toneMapped: false }));
  const cabezal = suelto(grupo(0, y, 0, caja(ancho + 0.07, alto + 0.07, 0.045, C.tinta, 0, 0, -0.026, 0.02), caja(0.4, 0.4, 0.07, C.tinta, 0, 0, -0.07, 0.03), pantalla));
  g.add(cabezal, caja(0.07, 0.42, 0.04, "#c9d2f7", 0, y - 0.36, -0.1), caja(0.4, 0.018, 0.24, "#c9d2f7", 0, 0.787, -0.06, 0.008));
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.9), new THREE.MeshBasicMaterial({ map: texturaHalo("rgba(255,220,130,A)", 0.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.set(0, y, -0.355);
  halo.raycast = () => {};
  g.add(halo);
  return { g, pantalla, cabezal, halo: halo.material };
}

function silla() {
  const g = grupo(0.55, 0, -1.12);
  g.rotation.y = 0.55;
  g.add(caja(0.48, 0.08, 0.46, C.coral, 0, 0.47, 0, 0.04), caja(0.44, 0.4, 0.07, C.coral, 0, 0.8, 0.23, 0.035), caja(0.06, 0.26, 0.03, C.tinta, 0, 0.58, 0.245), cilindro(0.028, 0.028, 0.34, C.tinta, 0, 0.27, 0, 14));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const pata = caja(0.27, 0.03, 0.045, C.tinta, Math.cos(a) * 0.13, 0.09, -Math.sin(a) * 0.13);
    pata.rotation.y = a;
    g.add(pata, bola(0.032, C.tinta, Math.cos(a) * 0.26, 0.032, -Math.sin(a) * 0.26));
  }
  return g;
}

function armario() {
  const g = accion(grupo(2.32, 0, -2.15), "armario", tr("Armario"));
  const w = 1.14, h = 2.25, d = 0.62, t = 0.04, c = C.maderaClara;
  g.add(caja(w, h, 0.03, C.madera, 0, h / 2 + 0.06, -d / 2 + 0.015), caja(t, h, d, c, -w / 2 + t / 2, h / 2 + 0.06, 0), caja(t, h, d, c, w / 2 - t / 2, h / 2 + 0.06, 0), caja(w, t, d, c, 0, h + 0.04, 0), caja(w, 0.08, d, c, 0, 0.1, 0), caja(w - 0.08, 0.03, d - 0.05, c, 0, 0.62, 0));
  const barra = cilindro(0.014, 0.014, w - 0.08, C.tinta, 0, 2.02, 0, 10);
  barra.rotation.z = Math.PI / 2;
  g.add(barra);
  ["#e8573f", "#f7f5ff", "#4a5fb8", "#f6cf55", "#63b872", "#27325e", "#f6b7a4"].forEach((col, i) => {
    const x = -0.4 + i * 0.125, l = 0.8 + ((i * 37) % 5) * 0.06;
    const prenda = caja(0.07, l, 0.4, col, x, 1.93 - l / 2, 0, 0.034);
    prenda.rotation.y = ((i % 3) - 1) * 0.09;
    g.add(prenda);
  });
  g.add(caja(0.42, 0.1, 0.36, "#4a5fb8", -0.26, 0.69, 0, 0.04), caja(0.4, 0.09, 0.34, "#f6b7a4", -0.26, 0.785, 0, 0.04), caja(0.44, 0.3, 0.38, C.coral, 0.26, 0.3, 0, 0.02), caja(0.4, 0.26, 0.36, C.blanco, -0.26, 0.28, 0, 0.02));
  const puertas = [-1, 1].map((s) => {
    const p = suelto(grupo((s * w) / 2, 0.14 + (h - 0.12) / 2, d / 2 + 0.012));
    const pw = w / 2 - 0.006;
    p.add(caja(pw, h - 0.12, 0.028, c, (-s * pw) / 2, 0, 0), caja(pw - 0.13, h - 0.28, 0.012, C.madera, (-s * pw) / 2, 0, 0.014), caja(0.022, 0.2, 0.03, C.tinta, -s * (pw - 0.055), 0, 0.03));
    p.userData.lado = s;
    g.add(p);
    return p;
  });
  g.add(caja(0.5, 0.24, 0.4, "#f6b7a4", -0.2, h + 0.18, 0, 0.02), caja(0.52, 0.05, 0.42, C.coral, -0.2, h + 0.29, 0, 0.02));
  return { g, puertas };
}

function planta() {
  const g = grupo(2.53, 0, 2.04);
  g.rotation.y = 2.09; // así las hojas no atraviesan las paredes de la esquina
  g.add(cilindro(0.2, 0.15, 0.34, C.barro, 0, 0.17, 0), cilindro(0.215, 0.215, 0.06, C.barro, 0, 0.33, 0), cilindro(0.18, 0.18, 0.02, "#53331f", 0, 0.355, 0));
  const r = azar(11);
  const f = new THREE.Shape();
  f.moveTo(0, 0).bezierCurveTo(0.12, 0.08, 0.13, 0.24, 0, 0.42).bezierCurveTo(-0.13, 0.24, -0.12, 0.08, 0, 0);
  const geo = new THREE.ShapeGeometry(f, 14);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, -Math.pow(p.getY(i), 2) * 0.75 + Math.abs(p.getX(i)) * 0.35);
  geo.computeVertexNormals();
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4, alto = 0.3 + r() * 0.62, inc = 0.16 + r() * 0.28;
    const tallo = grupo(0, 0.35, 0);
    tallo.rotation.set(0, a, 0);
    const eje = new THREE.Group();
    eje.rotation.x = inc;
    const hoja = malla(geo, mat(i % 3 ? C.hoja : C.hojaClara, { side: THREE.DoubleSide }), 0, alto, 0);
    hoja.rotation.x = 0.5 + r() * 0.5;
    hoja.scale.setScalar(0.75 + r() * 0.4);
    eje.add(cilindro(0.007, 0.011, alto, C.hoja, 0, alto / 2, 0, 8), hoja);
    tallo.add(eje);
    g.add(tallo);
  }
  return g;
}

function alfombraYPuf() {
  const alfombra = malla(new THREE.CylinderGeometry(1.15, 1.15, 0.022, 72), new THREE.MeshStandardMaterial({ map: texturaAlfombra(), roughness: 1 }), 0.45, 0.012, 0.75);
  alfombra.castShadow = false;
  const puf = grupo(2.35, 0, -0.35, bola(0.46, "#5f78d6", 0, 0.25, 0, [1, 0.6, 1]), bola(0.05, C.amarillo, 0, 0.53, 0, [1, 0.4, 1]));
  return [alfombra, puf];
}

/* ---------- montaje ---------- */

// «cuadros» son las fotos de los cuadros, en el orden de CUADROS en main.js; la que falte se cambia por un dibujo.
export function crearHabitacion(cuadros) {
  const raiz = new THREE.Group();
  const suelo = malla(new THREE.BoxGeometry(ANCHO, 0.04, FONDO), new THREE.MeshStandardMaterial({
    roughness: 0.62,
    map: texturaSuelo(ANCHO, FONDO, [[-2.95, 0, 1.3, 2.3], [-2.95, -0.63, 0.44, 0.5], [-2.9, -2.45, 1.5, 0.34], [-1, -2.44, 2.2, 0.7], [1.75, -2.45, 1.14, 0.6], [2.34, 1.86, 0.36, 0.36], [2, -0.7, 0.7, 0.7]]),
  }), 0, -0.02, 0);
  const base = caja(ANCHO + GROSOR * 2, 0.24, FONDO + GROSOR * 2, C.canto, 0, -0.165, 0, 0.05);
  const { paredes, ventana, pizarra } = crearParedes(cuadros);
  const mesa = escritorio(), pc = ordenador(), noche = mesilla(), ropero = armario();
  const [alfombra, puf] = alfombraYPuf();
  raiz.add(suelo, base, ...paredes.map((p) => p.g));

  const lecho = cama();
  const muebles = [alfombra, lecho, noche.g, mesa.g, ropero.g, silla(), pc.g, planta(), puf];
  raiz.add(...muebles);
  [...paredes.map((p) => p.g), ...muebles].forEach(unir);
  return { raiz, paredes, muebles, estorban: [lecho, noche.g], pizarra, ventana: ventana.grupo, exterior: ventana.exterior, lamparas: [noche.lampara, mesa.flexo], ordenador: pc.g, armario: ropero.g, puertas: ropero.puertas, pantalla: pc.pantalla, cabezal: pc.cabezal, brillos: [noche.pantalla, mesa.foco], halo: pc.halo };
}
