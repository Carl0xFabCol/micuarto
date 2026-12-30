// La estantería: coloca sola todos los libros que le pases y reparte los adornos en el hueco que queda.
import * as THREE from "three";
import { mat, malla, caja } from "./habitacion.js";
import { crearGlobo } from "./globo.js";
import { unir } from "./unir.js";
import { musica } from "../contenido/musica.js";
import { textura, TIPO, texturaCubierta, texturaLomo, mezclar, DIBUJOS } from "./texturas.js";

export const ESTANTERIA = { x: -2.15, z: -2.29, ancho: 1.52, alto: 2.32, fondo: 0.36 };
const BALDAS = [0.1, 0.54, 0.98, 1.42, 1.86]; // altura de cada balda
const UTIL = ESTANTERIA.ancho - 0.1;
const COLORES = ["#4a5fb8", "#e8573f", "#2f9c95", "#e9a92c", "#7a4f8c", "#2d5a4c", "#ef7f45", "#39557a"];

export const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "libro";

const suma = (t) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// En la balda el lomo mira a +z y la portada a +x.
export function crearTomo(datos, { alto, grosor, fondo, carpeta = false }) {
  const g = new THREE.Group();
  const { color } = datos;
  const cubierta = mat(color, { roughness: 0.55 });
  const t = 0.007;
  const lomo = malla(new THREE.BoxGeometry(grosor, alto, t), [cubierta, cubierta, cubierta, cubierta, new THREE.MeshStandardMaterial({ map: carpeta ? texturaLomo({ ...datos, autor: "" }, grosor, alto, 150) : texturaLomo(datos, grosor, alto), roughness: 0.55 }), cubierta], 0, 0, fondo / 2 - t / 2);
  const detras = malla(new THREE.BoxGeometry(t, alto, fondo - t), cubierta, -grosor / 2 + t / 2, 0, -t / 2);
  const bisagra = new THREE.Group();
  bisagra.userData.suelto = true;
  bisagra.position.set(grosor / 2, 0, fondo / 2 - t);
  const portada = new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
  const interior = mat(mezclar(color, "#ffffff", 0.2), { roughness: 0.55 });
  bisagra.add(malla(new THREE.BoxGeometry(t, alto, fondo - t), [portada, interior, cubierta, cubierta, cubierta, cubierta], -t / 2, 0, -(fondo - t) / 2));
  const hojas = malla(new THREE.BoxGeometry(grosor - t * 2.2, alto - 0.018, fondo - t * 2), mat("#f3ecdc", { roughness: 1 }), 0, 0, 0);
  hojas.castShadow = false; // van dentro de las tapas, que ya dan la sombra
  g.add(lomo, detras, bisagra, hojas);
  if (carpeta) {
    const aro = malla(new THREE.TorusGeometry(0.018, 0.005, 10, 24), mat("#dfe4f5", { metalness: 0.7, roughness: 0.3 }), 0, -alto / 2 + 0.05, fondo / 2 + 0.002);
    g.add(aro);
  }
  g.userData = {
    ...datos, alto, grosor, fondo, bisagra,
    // La portada se pinta la primera vez que se saca el libro.
    prepararPortada() {
      if (portada.map) return;
      portada.map = texturaCubierta(datos);
      portada.color.set("#fff");
      portada.needsUpdate = true;
    },
  };
  return g;
}

function mueble() {
  const { ancho, alto, fondo } = ESTANTERIA;
  const g = new THREE.Group();
  const c = "#f7f5ff", t = 0.04;
  g.add(caja(ancho, alto, 0.025, "#dfe4fb", 0, alto / 2, -fondo / 2 + 0.013, 0.005));
  for (const s of [-1, 1]) g.add(caja(t, alto, fondo, c, s * (ancho / 2 - t / 2), alto / 2, 0));
  for (const y of [...BALDAS, alto]) g.add(caja(ancho - 0.02, 0.032, fondo, c, 0, y - 0.016, 0, 0.008));
  g.add(caja(ancho - 0.08, 0.07, 0.03, "#dfe4fb", 0, 0.035, fondo / 2 - 0.05));
  return g;
}

// Surcos, un reflejo que delata el giro y la galleta con el título.
const texturaDisco = () => textura(512, 512, (ctx, w) => {
  const c = w / 2, circulo = (r, color) => (ctx.beginPath(), ctx.arc(c, c, r, 0, 7), (ctx.fillStyle = color), ctx.fill());
  circulo(c, "#1b2140");
  ctx.lineWidth = 1.5;
  for (let r = 92; r < c - 4; r += 5) ctx.beginPath(), (ctx.strokeStyle = r % 35 < 5 ? "#11152c" : "#2c3563"), ctx.arc(c, c, r, 0, 7), ctx.stroke();
  for (const a of [0.5, 0.5 + Math.PI]) ctx.beginPath(), (ctx.fillStyle = "rgba(180,195,255,.2)"), ctx.moveTo(c, c), ctx.arc(c, c, c - 4, a, a + 0.42), ctx.fill();
  circulo(84, "#e8573f");
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.font = `700 22px ${TIPO}`;
  ctx.fillText(musica.titulo.replace(/ *\(.*/, ""), c, c - 24, 146);
  ctx.font = `500 20px ${TIPO}`;
  ctx.fillText(musica.artista, c, c + 42, 130);
  circulo(8, "#f7f5ff");
});

function adornos(viajes) {
  const en = (balda, x, ancho, ...o) => {
    const g = new THREE.Group();
    g.position.set(x, BALDAS[balda], 0);
    g.add(...o);
    g.userData = { ancho };
    return g;
  };
  const cil = (r1, r2, h, c, x, y, z, n = 28) => malla(new THREE.CylinderGeometry(r1, r2, h, n), typeof c === "string" ? mat(c) : c, x, y, z);
  const esfera = (r, c, x, y, z) => malla(new THREE.SphereGeometry(r, 28, 18), mat(c), x, y, z);

  // Globo terráqueo
  const mundo = crearGlobo(viajes);
  mundo.montura.position.y = 0.2;
  const globo = en(3, 0.5, 0.36, cil(0.075, 0.085, 0.025, "#27325e", 0, 0.013, 0), cil(0.01, 0.014, 0.055, "#27325e", 0, 0.04, 0), mundo.montura);
  Object.assign(globo.userData, { accion: "globo", nombre: "Globo terráqueo", fijo: true });

  // Cámara de fotos y cactus
  const objetivo = cil(0.05, 0.05, 0.07, "#27325e", 0, 0.085, 0.07);
  const cristal = cil(0.034, 0.034, 0.072, "#58a9d6", 0, 0.085, 0.071);
  objetivo.rotation.x = cristal.rotation.x = Math.PI / 2;
  const camara = [caja(0.22, 0.13, 0.08, "#e8573f", 0, 0.075, 0, 0.02), caja(0.22, 0.035, 0.082, "#f7f5ff", 0, 0.135, 0, 0.01), caja(0.07, 0.03, 0.05, "#27325e", 0, 0.16, 0), objetivo, cristal];
  const cactus = (x) => [cil(0.06, 0.045, 0.09, "#d9744f", x, 0.045, 0), malla(new THREE.CapsuleGeometry(0.042, 0.11, 8, 20), mat("#3e9a63"), x, 0.17, 0), malla(new THREE.CapsuleGeometry(0.019, 0.045, 6, 14), mat("#3e9a63"), x + 0.058, 0.18, 0), esfera(0.016, "#f6b7a4", x, 0.268, 0)];
  const balda2 = en(2, 0.42, 0.52, ...camara, ...cactus(0.2));
  balda2.userData.suelto = true; // se quita si faltan huecos para libros

  // Cestos de abajo, tocadiscos y cajas
  const cesto = (x, c) => [caja(0.4, 0.26, 0.29, c, x, 0.13, 0.01, 0.03), caja(0.12, 0.03, 0.01, "#27325e", x, 0.19, 0.157, 0.004)];
  const cestos = en(0, 0, 0, ...cesto(-0.46, "#f6cf55"), ...cesto(0, "#e8573f"), ...cesto(0.46, "#8ea2e6"));
  const disco = cil(0.125, 0.125, 0.008, "#1f2747", -0.03, 0.119, 0, 64);
  disco.userData.suelto = true;
  disco.material = [disco.material, new THREE.MeshStandardMaterial({ map: texturaDisco(), roughness: 0.42 }), disco.material];
  // El brazo gira sobre su base; en reposo queda fuera del disco.
  const brazo = new THREE.Group();
  brazo.userData.suelto = true;
  brazo.position.set(0.155, 0.136, -0.095);
  brazo.add(caja(0.011, 0.011, 0.18, "#8391c4", 0, 0, 0.085, 0.004), caja(0.02, 0.016, 0.03, "#e8573f", 0, -0.003, 0.18, 0.004), cil(0.02, 0.022, 0.03, "#27325e", 0, -0.012, 0));
  const tocadiscos = en(1, 0.42, 0.5, caja(0.42, 0.09, 0.31, "#c9854a", 0, 0.05, 0, 0.015), caja(0.4, 0.02, 0.29, "#f7f5ff", 0, 0.103, 0, 0.006), disco, brazo);
  Object.assign(tocadiscos.userData, { accion: "tocadiscos", nombre: "Tocadiscos", disco, brazo, fijo: true });

  // Encima: trofeo, caja y marco
  const oro = mat("#f2bb3a", { metalness: 0.55, roughness: 0.32 });
  const marco = caja(0.24, 0.3, 0.02, "#e8573f", -0.46, 0.155, -0.04);
  const foto = caja(0.19, 0.25, 0.022, "#cfe6f3", -0.46, 0.155, -0.038, 0.002);
  marco.rotation.x = foto.rotation.x = -0.12;
  const arriba = en(4, 0, 0, marco, foto, caja(0.36, 0.17, 0.27, "#8ea2e6", 0.0, 0.085, 0, 0.02), caja(0.37, 0.04, 0.28, "#4a5fb8", 0.0, 0.185, 0, 0.01), caja(0.11, 0.05, 0.11, "#27325e", 0.44, 0.025, 0), cil(0.012, 0.03, 0.08, oro, 0.44, 0.09, 0), cil(0.075, 0.03, 0.13, oro, 0.44, 0.19, 0));
  return { fijos: [cestos, arriba], quitables: [null, tocadiscos, balda2, globo], globo, mundo, tocadiscos };
}

export function crearEstanteria(libros, viajes) {
  const grupo = new THREE.Group();
  grupo.position.set(ESTANTERIA.x, 0, ESTANTERIA.z);
  grupo.userData = { accion: "estanteria", nombre: "Estantería" };
  const { fijos, quitables, globo, mundo, tocadiscos } = adornos(viajes);
  grupo.add(mueble(), ...fijos, ...quitables.filter(Boolean));

  const archivar = (i, id, nombre, datos) => {
    const c = crearTomo(datos, { alto: 0.385, grosor: 0.12, fondo: 0.29, carpeta: true });
    c.position.set(-UTIL / 2 + 0.075 + i * 0.126, BALDAS[2] + 0.1925, 0.01);
    Object.assign(c.userData, { accion: id, nombre, sitio: { p: c.position.clone(), giro: 0 } });
    grupo.add(c);
    return c;
  };
  const carpetas = {
    estudios: archivar(0, "estudios", "Carpeta de estudios", { titulo: "Estudios", autor: "Centros y años", color: "#2f9c95", dibujo: "arco" }),
    experiencia: archivar(1, "experiencia", "Carpeta de experiencia", { titulo: "Experiencia", autor: "Trabajos y prácticas", color: "#e8573f", dibujo: "rayas" }),
  };

  const tomos = [];

  function crear(libro) {
    const n = suma(libro.titulo);
    const paginas = Math.min(Math.max(Number(libro.paginas) || 250, 60), 1300);
    const t = crearTomo(
      { ...libro, color: libro.color || COLORES[n % COLORES.length], dibujo: libro.dibujo || DIBUJOS[n % DIBUJOS.length] },
      { alto: 0.3 + (n % 7) * 0.011, grosor: 0.045 + paginas * 0.000062, fondo: 0.225 });
    Object.assign(t.userData, { accion: "libro", nombre: libro.titulo, libro, id: slug(libro.titulo) });
    grupo.add(t);
    return t;
  }

  // Reparte los tomos: primero a la altura de los ojos, luego junto a las carpetas y luego debajo.
  function repartir(conAdornos, escala) {
    const plan = [[3, 0], [2, 0.296], [1, 0]].map(([balda, inicio]) => ({
      balda, x: inicio, tope: UTIL - (conAdornos || quitables[balda].userData.fijo ? quitables[balda].userData.ancho : 0), tomos: [],
    }));
    let i = 0;
    for (const t of tomos) {
      const g = t.userData.grosor * escala + 0.004;
      while (i < plan.length && plan[i].x + g > plan[i].tope) i++;
      if (i === plan.length) return null;
      plan[i].tomos.push([t, plan[i].x + g / 2]);
      plan[i].x += g;
    }
    return plan;
  }

  function colocar() {
    let conAdornos = true, escala = 1, plan = repartir(true, 1);
    if (!plan) conAdornos = false;
    while (!plan && escala > 0.1) (plan = repartir(false, escala)), plan || (escala *= 0.94);
    quitables.forEach((q) => q && (q.visible = conAdornos || !!q.userData.fijo)); // el globo y el tocadiscos no se quitan nunca
    for (const { balda, tomos: fila } of plan ?? [])
      fila.forEach(([t, x], k) => {
        const d = t.userData;
        const ultimo = conAdornos && k === fila.length - 1 && k > 2;
        const giro = ultimo ? 0.16 : 0; // el último se apoya en los demás
        t.scale.set(escala, 1, 1);
        d.sitio = { p: new THREE.Vector3(-UTIL / 2 + x + (ultimo ? 0.034 : 0), BALDAS[balda] + d.alto / 2 + (ultimo ? 0.004 : 0), ESTANTERIA.fondo / 2 - d.fondo / 2 - 0.045 - (suma(d.titulo) % 3) * 0.008), giro };
        if (t.parent === grupo) {
          t.position.copy(d.sitio.p);
          t.rotation.set(0, 0, giro);
        }
      });
  }

  tomos.push(...libros.map(crear));
  colocar();
  unir(grupo);

  return {
    grupo, carpetas, globo, tocadiscos, tomos, mundo, recolocar: colocar,
    buscar: (id) => tomos.find((t) => t.userData.id === id),
  };
}
