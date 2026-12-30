import * as THREE from "three";
import { avance, terminar } from "./carga.js";
import { OrbitControls } from "../vendor/three/OrbitControls.js";
import { RoomEnvironment } from "../vendor/three/RoomEnvironment.js";
import { crearHabitacion, PANTALLA } from "./habitacion.js";
import { crearEstanteria, ESTANTERIA, slug } from "./estanteria.js";
import { RADIO } from "./globo.js";
import { crearOrdenador, el } from "./ordenador.js";
import { CORCHO, LEJOS } from "./pizarra.js";
import { hojaLibro, hojaCarpeta, hojaPieza } from "./hoja.js";
import { abrirTomo, crearFicha } from "./lector.js";
import { cargarLetras, luzPapel } from "./papel.js";
import { crearMusica } from "./musica.js";
import { crearNitidez } from "./nitidez.js";
import { horaMadrid, escribirHora, solDeHoy, cieloA } from "./tiempo.js";
import { resaltar, ventana as tamVentana, pulso } from "./resaltar.js";
import { texturaHalo, cargarFoto, repintarTexturas } from "./texturas.js";
import { libros, viajes, perfil } from "./contenido.js";
import { t as tr, enumerar } from "./idioma.js";

const $ = (id) => document.getElementById(id);
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const estrecha = () => innerWidth < 760;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

$("rotulo").textContent = perfil.titulo;
document.title = `${perfil.nombre}, ${perfil.puesto}`;

/* ---------- animaciones ---------- */

const suave = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const rebote = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const activas = new Map();
let sucio = true;

// Cada animación tiene una clave: si empieza otra con la misma, sustituye a la anterior.
function animar(clave, ms, paso, { espera = 0, curva = suave } = {}) {
  activas.get(clave)?.fin(false);
  return new Promise((fin) => {
    if (quieto) {
      activas.delete(clave);
      paso(1);
      sucio = true;
      return fin(true);
    }
    activas.set(clave, { t0: performance.now() + espera, ms, paso, curva, fin });
  });
}

function avanzar(ahora) {
  for (const [clave, a] of activas) {
    const t = Math.min((ahora - a.t0) / a.ms, 1);
    if (t < 0) continue;
    a.paso(a.curva(t));
    if (t === 1) {
      activas.delete(clave);
      a.fin(true);
    }
  }
}

/* ---------- escena ---------- */

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true });
} catch {
  sin3D();
  throw new Error("Este navegador no ofrece WebGL");
}

function sin3D() {
  terminar();
  $("aviso").textContent = tr("Tu navegador no puede mostrar la habitación en 3D, pero el ordenador sí funciona.");
  document.body.dataset.vista = "ordenador";
  document.body.classList.add("sin3d");
  $("pantalla").inert = false;
  crearOrdenador($("pantalla"));
}

const DENSIDAD = Math.min(devicePixelRatio, 2);
renderer.setPixelRatio(DENSIDAD);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false;
$("escena").append(renderer.domElement);

const escena = new THREE.Scene();
const camara = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
escena.add(camara);
function ponerAmbiente() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
}
ponerAmbiente();

const controles = new OrbitControls(camara, renderer.domElement);
Object.assign(controles, { enableDamping: true, dampingFactor: 0.07, enablePan: false, minPolarAngle: 0.25, maxPolarAngle: 1.5, rotateSpeed: 0.7 });

await avance(74);
const CUADROS = ["everest", "hilma-af-klint", "ethereum", "merkle", "benicassim"];
const [cuadros] = await Promise.all([Promise.all(CUADROS.map((n) => cargarFoto(`contenido/cuadros/${n}.webp`))), document.fonts.load("700 40px Gabarito").catch(() => {}), document.fonts.load("500 40px Gabarito").catch(() => {})]);
await avance(82);
const cuarto = crearHabitacion(cuadros);
await avance(88);
const estanteria = crearEstanteria(libros, viajes);
await avance(91);
cuarto.raiz.add(estanteria.grupo);
cuarto.muebles.splice(2, 0, estanteria.grupo);
escena.add(cuarto.raiz);

// Sombra de la habitación flotando sobre el fondo
const sombra = new THREE.Mesh(new THREE.PlaneGeometry(11, 10), new THREE.MeshBasicMaterial({ map: texturaHalo("rgba(20,30,60,A)", 0.5), transparent: true, depthWrite: false }));
sombra.rotation.x = -Math.PI / 2;
sombra.position.y = -0.95;
sombra.raycast = () => {};
escena.add(sombra);

/* ---------- luces ---------- */

const cielo = new THREE.HemisphereLight("#fff", "#e3b48a", 1);
const principal = new THREE.DirectionalLight("#fff3df", 2);
principal.position.set(5, 8.5, 6);
principal.castShadow = true;
principal.shadow.mapSize.set(2048, 2048);
Object.assign(principal.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
principal.shadow.bias = -0.0004;
principal.shadow.normalBias = 0.02;
principal.shadow.radius = 5;
const sol = new THREE.SpotLight("#ffd48a", 0, 0, 0.17, 0.25, 0);
sol.position.set(-9, 6.6, 2.6);
sol.target.position.set(-3, 1.72, 1.15);
sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024);
sol.shadow.bias = -0.0005;
sol.shadow.normalBias = 0.02;
Object.assign(sol.shadow.camera, { near: 2, far: 16 });
const lamparaCama = new THREE.PointLight("#ffb055", 0, 6, 1.6);
lamparaCama.position.set(-2.62, 1.02, -0.34);
const flexo = new THREE.PointLight("#ffc06a", 0, 3.5, 1.6);
flexo.position.set(-0.64, 1.18, -2.1);
const brilloPantalla = new THREE.PointLight("#ffe08a", 0, 4, 1.4);
brilloPantalla.position.set(PANTALLA.x, PANTALLA.y, PANTALLA.z + 0.55);
const lectura = new THREE.PointLight("#fff4e2", 0, 3, 1.5);
lectura.position.set(0.25, 0.35, 0.1);
camara.add(lectura);
escena.add(cielo, principal, sol, sol.target, lamparaCama, flexo, brilloPantalla);

principal.shadow.intensity = 0.7;

// Tapa invisible con el hueco de la ventana: el sol y la luna solo entran por ahí, aunque la pared esté plegada.
{
  const f = new THREE.Shape([[-6, -6], [6, -6], [6, 6], [-6, 6]].map(([x, y]) => new THREE.Vector2(x, y)));
  f.holes.push(new THREE.Path([[-0.75, -0.6], [-0.75, 0.6], [0.75, 0.6], [0.75, -0.6]].map(([x, y]) => new THREE.Vector2(x, y))));
  const tapa = new THREE.Mesh(new THREE.ShapeGeometry(f), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }));
  tapa.position.set(-3.06, 1.72, 1.15);
  tapa.rotation.y = Math.PI / 2;
  tapa.castShadow = true;
  tapa.raycast = () => {};
  escena.add(tapa);
}

/* ---------- la hora: mueve el sol, la luna, el cielo y las lámparas ---------- */

const sol24 = solDeHoy();
let hora = horaMadrid(), enVivo = true;
let k = 0; // 0 de día, 1 de noche
let esNoche = null, sombraSucia = true;
const C3 = (c) => new THREE.Color(c);
const tono = {
  cielo: [C3("#ffffff"), C3("#ffd2b0"), C3("#7f8fe8")],
  principal: [C3("#fff3df"), C3("#ffb98a"), C3("#8d9cf5")],
  fondo: [C3("#cbe19f"), C3("#f4b78c"), C3("#1c2450")],
  rotulo: [C3("#4a5fb8"), C3("#4a5fb8"), C3("#6d82dd")],
};
const SOL_BAJO = C3("#ff8a3d"), SOL_ALTO = C3("#ffe0a3"), LUNA = C3("#a9bdff");

// Las lámparas se encienden solas al anochecer; si tocas una, manda lo que tú digas hasta el siguiente cambio.
const lamparas = [{ luz: lamparaCama, fuerza: 5, v: 0 }, { luz: flexo, fuerza: 2.2, v: 0 }].map((l, i) => ({ ...l, brillo: cuarto.brillos[i], encendida: false }));
function encender(i, si, ms = 500) {
  const l = lamparas[i], v0 = l.v;
  l.encendida = si;
  animar("lampara-" + i, ms, (t) => {
    l.v = v0 + ((si ? 1 : 0) - v0) * t;
    l.luz.intensity = l.fuerza * l.v;
    l.brillo.emissiveIntensity = 1.5 * l.v;
  });
}

function iluminar() {
  const c = cieloA(hora, sol24);
  k = c.noche;
  const e = (a, b) => a + (b - a) * k;
  const mezcla = ([dia, oro, noche], s = 1) => dia.clone().lerp(oro, c.dorado * s).lerp(noche, k);
  cielo.intensity = e(1.05, 0.5);
  cielo.color.copy(mezcla(tono.cielo, 0.7));
  principal.intensity = e(1.35 - 0.45 * c.dorado, 0.36);
  principal.color.copy(mezcla(tono.principal, 0.8));
  escena.environmentIntensity = e(0.4, 0.13);

  // Un solo foco hace de sol y de luna: se apaga en el horizonte y vuelve a salir por el otro lado.
  const { x, y, z } = sol.target.position, lejos = 9, suelo = Math.cos(c.elevacion) * lejos;
  sol.position.set(x - Math.cos(c.azimut) * suelo, y + Math.sin(c.elevacion) * lejos, z - Math.sin(c.azimut) * suelo);
  sol.intensity = c.fuerza * (c.deDia ? 15 : 4.2);
  if (c.deDia) sol.color.lerpColors(SOL_BAJO, SOL_ALTO, Math.min(c.alto * 1.6, 1));
  else sol.color.copy(LUNA);

  brilloPantalla.intensity = e(0, 1.1);
  luzPapel(k);
  cuarto.halo.opacity = e(0, 0.55);
  cuarto.exterior.pintar(c);
  sombra.material.opacity = e(0.75, 1);

  const raiz = document.documentElement;
  raiz.style.setProperty("--fondo", mezcla(tono.fondo).getStyle());
  raiz.style.setProperty("--rotulo", mezcla(tono.rotulo).getStyle());
  raiz.dataset.luz = k > 0.5 ? "noche" : "dia";
  if (esNoche !== k > 0.5) {
    const ms = esNoche === null ? 1 : 500;
    esNoche = k > 0.5;
    lamparas.forEach((_, i) => encender(i, esNoche, ms));
  }
  const texto = escribirHora(hora), barra = $("hora");
  $("ahora").textContent = texto;
  barra.value = Math.floor(hora * 60 + 0.01) % 1440;
  barra.style.setProperty("--p", barra.value / 1439);
  barra.setAttribute("aria-valuetext", tr(k > 0.5 ? "{hora}, de noche" : "{hora}, de día", { hora: texto }));
  $("restablecer").disabled = enVivo;
  ordenador?.enHora();
  sombraSucia = sucio = true;
}

function ponerHora(h) {
  enVivo = false;
  activas.delete("hora");
  hora = ((h % 24) + 24) % 24;
  iluminar();
}
// Lleva el sol hasta otra hora recorriendo el cielo; sin «adelante», por el camino más corto.
function viajarA(h, { adelante = false, vivo = false, ms = 1500 } = {}) {
  const h0 = hora;
  let d = (((h - h0) % 24) + 24) % 24;
  if (!adelante && d > 12) d -= 24;
  enVivo = vivo;
  animar("hora", ms, (t) => {
    hora = (((h0 + d * t) % 24) + 24) % 24;
    iluminar();
  });
}
setInterval(() => {
  if (!enVivo || activas.has("hora")) return;
  const antes = escribirHora(hora);
  hora = horaMadrid();
  if (escribirHora(hora) !== antes) iluminar();
}, 5000);

{
  // El fondo de la barra es el cielo de hoy
  const pc = (h) => (Math.min(Math.max(h, 0), 24) / 24) * 100 + "%", { amanecer: a, ocaso: o } = sol24;
  $("hora").style.setProperty("--cielo", `linear-gradient(90deg, #27325e ${pc(a - 1)}, #f0955c ${pc(a)}, #8ecbee ${pc(a + 1.2)}, #8ecbee ${pc(o - 1.2)}, #f0955c ${pc(o)}, #27325e ${pc(o + 1)})`);
}
$("hora").addEventListener("input", (e) => ponerHora(e.target.value / 60));
$("hora").addEventListener("keydown", (e) => {
  const paso = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25, PageUp: 1, PageDown: -1 }[e.key];
  if (!paso) return;
  e.preventDefault();
  ponerHora(hora + paso);
});
$("restablecer").onclick = () => {
  viajarA(horaMadrid(), { vivo: true });
  $("hora").focus({ focusVisible: false });
};
let ordenador = null;
iluminar();

/* ---------- encuadres ---------- */

const tan = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
// Distancia a la que un rectángulo de w × h metros cabe en la ventana.
const lejos = (w, h) => Math.max(h / (2 * tan), w / (2 * tan * camara.aspect));

// La pizarra se recorre arrastrando: por dónde vas (en metros desde su centro) y a qué distancia.
const paseo = { x: 0, y: 0, d: Infinity };
const enPizarra = (x, y) => V(0.5 - x, 1.72 + y, 2.46);
const lejosPizarra = () => Math.max(lejos(0, CORCHO.alto * 1.14), Math.min(lejos(CORCHO.ancho * 1.05, 0), 4.1));
// Cambia por dónde vas sin salirse del corcho. No mueve la cámara: de eso se encarga «pasear» o el viaje hasta la pizarra.
function acotarPaseo(dx = 0, dy = 0, zoom = 1) {
  paseo.d = THREE.MathUtils.clamp(Math.min(paseo.d, lejosPizarra()) * zoom, 0.7, lejosPizarra());
  const tope = (lado, ve) => Math.max(0, lado / 2 + 0.06 - ve);
  const tx = tope(CORCHO.ancho, paseo.d * tan * camara.aspect), ty = tope(CORCHO.alto, paseo.d * tan);
  paseo.x = THREE.MathUtils.clamp(paseo.x + dx, -tx, tx);
  paseo.y = THREE.MathUtils.clamp(paseo.y + dy, -ty, ty);
}
function pasear(dx, dy, zoom = 1) {
  acotarPaseo(dx, dy, zoom);
  if (ruta !== "pizarra" || activas.has("camara")) return;
  const { desde, hacia } = encuadre("pizarra");
  camara.position.copy(desde);
  controles.target.copy(hacia);
  camara.lookAt(hacia);
  sucio = true;
}

const SUBE = 0.06; // lo que sube el monitor al ponerse en vertical, para no tocar la mesa
function encuadre(vista) {
  const e = estrecha();
  if (vista === "fuera") {
    const hacia = V(0, e ? 1.0 : 1.42, 0);
    return { hacia, desde: V(0.72, 0.56, 1).normalize().multiplyScalar(lejos(e ? 8.8 : 8, 9.1)).add(hacia) };
  }
  if (vista === "ordenador") {
    const v = monitorVertical();
    const hacia = V(PANTALLA.x, PANTALLA.y + (v ? SUBE : 0), PANTALLA.z);
    const d = v ? lejos(PANTALLA.alto / 0.92, PANTALLA.ancho / 0.78) : lejos(PANTALLA.ancho / 0.9, PANTALLA.alto / 0.78);
    return { hacia, desde: hacia.clone().add(V(0, 0, d)) };
  }
  if (["estanteria", "libro", "estudios", "experiencia"].includes(vista)) {
    const hacia = V(ESTANTERIA.x, 1.33, ESTANTERIA.z);
    const d = lejos(ESTANTERIA.ancho * 1.08, 1.95);
    return { hacia, desde: hacia.clone().add(V(vista === "estanteria" ? 0.22 : 0, 0.1, d)) };
  }
  if (vista === "globo") {
    const hacia = centroGlobo().add(V(0, -0.02 * dGlobo * tan * 2, 0));
    return { hacia, desde: hacia.clone().add(V(0, 0, dGlobo)) };
  }
  if (vista === "pizarra") {
    const hacia = enPizarra(paseo.x, paseo.y);
    return { hacia, desde: hacia.clone().add(V(0, 0, -Math.min(paseo.d, lejosPizarra()))) };
  }
  if (vista === "pista") return encuadreFicha();
  const hacia = V(-0.35, 0.95, -0.6);
  return { hacia, desde: V(0.62, 0.52, 1).normalize().multiplyScalar(lejos(5.4, 4.3)).add(hacia) };
}

function moverCamara(vista, ms = 1300) {
  const { desde, hacia } = vista === "dentro" && vuelta ? vuelta : encuadre(vista);
  controles.enabled = false;
  const p0 = camara.position.clone(), h0 = controles.target.clone();
  return animar("camara", ms, (t) => {
    camara.position.lerpVectors(p0, desde, t);
    controles.target.lerpVectors(h0, hacia, t);
    camara.lookAt(controles.target);
  }).then((ok) => {
    if (ok) {
      const libre = vista === "fuera" || vista === "dentro";
      const d = camara.position.distanceTo(controles.target);
      controles.minDistance = libre ? Math.min(d, vista === "fuera" ? d * 0.7 : 2.6) : 0;
      controles.maxDistance = libre ? d * 1.35 : Infinity;
      controles.enabled = libre;
    }
    return ok;
  });
}

/* ---------- sacar y guardar tomos ---------- */

let fuera = null; // el libro o la carpeta que está en la mano

// El tomo abierto delante de la cámara, con el lomo en el centro. En un móvil se centra solo la página que se lee.
function sitioEnMano(tomo) {
  const { alto, fondo, grosor, lector } = tomo.userData;
  const { desde, hacia } = encuadre("libro");
  const c = new THREE.PerspectiveCamera(camara.fov, camara.aspect);
  c.position.copy(desde);
  c.lookAt(hacia);
  const d = lector.suelta ? Math.max(lejos(0, alto / 0.78), lejos(fondo / 0.97, 0)) : Math.max(lejos(0, alto / 0.86), lejos((fondo * 2) / 0.9, 0));
  const lado = lector.suelta ? (lector.pagina % 2 ? -1 : 1) * (fondo / 2 - 0.004) : 0;
  const q = c.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.09, 0, 0))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0)));
  const p = V(lado, 0, -d).applyQuaternion(c.quaternion).add(desde).sub(V(grosor / 2, 0, fondo / 2).applyQuaternion(q));
  return { p, q };
}

const ABIERTA = 0.07 - Math.PI; // giro de la portada con el tomo abierto
function abrirLector(tomo) {
  const libro = !!tomo.userData.libro, id = tomo.userData.id;
  tomo.userData.lector?.cerrar();
  tomo.userData.lector = abrirTomo(tomo, {
    suelta: estrecha(), pasar,
    anterior: libro && (() => ir(vecino(id, -1))), siguiente: libro && (() => ir(vecino(id, 1))),
  });
}

function sacar(tomo) {
  fuera = tomo;
  tomo.userData.prepararPortada();
  abrirLector(tomo);
  escena.attach(tomo);
  tomo.scale.x = 1;
  const p0 = tomo.position.clone(), q0 = tomo.quaternion.clone();
  const { p, q } = sitioEnMano(tomo);
  const giro0 = tomo.userData.bisagra.rotation.y;
  // Primero sale recto de la balda, luego viene hacia la cámara y se abre.
  const medio = p0.clone().add(V(0, 0.02, 0.42));
  animar("tomo-" + tomo.uuid, 1500, (t) => {
    const a = p0.clone().lerp(medio, Math.min(t * 2, 1));
    tomo.position.copy(a.lerp(p, THREE.MathUtils.smoothstep(t, 0.12, 0.85)));
    tomo.quaternion.slerpQuaternions(q0, q, THREE.MathUtils.smoothstep(t, 0.25, 0.8));
    tomo.userData.bisagra.rotation.y = giro0 + (ABIERTA - giro0) * THREE.MathUtils.smoothstep(t, 0.5, 1);
    lectura.intensity = (0.2 + 0.3 * k) * t;
  });
}

// Pasa la página; al llegar al final de un libro, saca el siguiente.
function pasar(dir) {
  const l = fuera?.userData.lector;
  if (!l || activas.has("hoja") || activas.has("tomo-" + fuera.uuid)) return;
  const i = l.suelta ? l.pagina + dir : l.pagina - (l.pagina % 2) + dir * 2;
  if (i < 0 || i >= l.n) return void (fuera.userData.libro && ir(vecino(fuera.userData.id, dir)));
  if (i >> 1 !== l.pagina >> 1) animar("hoja", 750, l.girar(i));
  else l.poner(i);
  if (!l.suelta) return;
  const tomo = fuera, p0 = tomo.position.clone(), { p } = sitioEnMano(tomo);
  animar("centrar", 550, (t) => tomo === fuera && !activas.has("tomo-" + tomo.uuid) && tomo.position.lerpVectors(p0, p, t));
}

function guardar() {
  const tomo = fuera;
  if (!tomo) return;
  fuera = null;
  activas.delete("hoja");
  activas.delete("centrar");
  tomo.userData.lector.poner(tomo.userData.lector.pagina);
  estanteria.grupo.attach(tomo);
  const p0 = tomo.position.clone(), q0 = tomo.quaternion.clone(), b = tomo.userData.bisagra, g0 = b.rotation.y;
  const { p, giro } = tomo.userData.sitio;
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, giro));
  const antes = p.clone().add(V(0, 0.01, 0.42));
  const luz0 = lectura.intensity;
  animar("tomo-" + tomo.uuid, 1050, (t) => {
    const s = THREE.MathUtils.smoothstep(t, 0.08, 0.72);
    tomo.position.lerpVectors(p0, antes, s).lerp(p, THREE.MathUtils.smoothstep(t, 0.6, 1));
    tomo.quaternion.slerpQuaternions(q0, q, s);
    b.rotation.y = g0 * (1 - Math.min(t * 2, 1));
    if (!fuera && ruta !== "globo") lectura.intensity = luz0 * (1 - t);
  }).then(() => {
    if (fuera === tomo) return;
    tomo.userData.lector?.cerrar();
    tomo.userData.lector = null;
    estanteria.recolocar();
  });
}

/* ---------- el globo y los viajes ---------- */

const mundo = estanteria.mundo;
const EUROPA = [8, 34];
const lejosGlobo = () => lejos((2 * RADIO) / 0.86, (2 * RADIO) / 0.7);
const D_MIN = RADIO + 0.12;
let dGlobo = lejosGlobo(), elegido = null, senalado = null, inercia = null, estrenado = false; // elegido y senalado son países
const centroGlobo = () => mundo.montura.getWorldPosition(V(0, 0, 0));

function moverMundo(lon, lat, d = dGlobo) {
  mundo.mirar(lon, lat);
  dGlobo = THREE.MathUtils.clamp(d, D_MIN, lejosGlobo());
  if (ruta === "globo" && !activas.has("camara")) {
    const { desde, hacia } = encuadre("globo");
    camara.position.copy(desde);
    controles.target.copy(hacia);
    camara.lookAt(hacia);
  }
  sucio = true;
}
// Lo que gira el globo por cada píxel que se mueve el dedo, para que el mapa vaya pegado a él.
const gradosPorPixel = () => ((2 * tan * (dGlobo - RADIO)) / innerHeight / RADIO) * (180 / Math.PI);

function volarA(lon, lat, d, ms = 1100) {
  inercia = null;
  const { lon: l0, lat: b0 } = mundo, d0 = dGlobo;
  const dl = ((((lon - l0 + 180) % 360) + 360) % 360) - 180;
  return animar("mundo", ms, (t) => moverMundo(l0 + dl * t, b0 + (lat - b0) * t, d0 + (d - d0) * t));
}
function elegir(pais) {
  elegido = pais;
  if (pais) volarA(pais.lon, pais.lat, lejosGlobo() * 0.42);
  else volarA(...EUROPA, lejosGlobo());
}
$("viajes").textContent = tr("Globo terráqueo con los países en los que he estado: {lista}.", { lista: enumerar(mundo.paises.map((p) => p.nombre)) });
const carteles = mundo.paises.map((p) => el("span", {}, p.nombre));
$("paises").append(...carteles);

function entrarGlobo() {
  mundo.afinar();
  dGlobo = lejosGlobo();
  elegido = senalado = inercia = null;
  const luz0 = lectura.intensity;
  animar("mundo-luz", 900, (t) => (lectura.intensity = luz0 + (0.12 + 0.3 * k - luz0) * t));
  if (!estrenado) {
    // La primera vez llega girando.
    estrenado = true;
    if (!quieto) mundo.mirar(EUROPA[0] - 110, 10);
  }
  volarA(...EUROPA, dGlobo, 1700);
}
function salirGlobo() {
  inercia = null;
  const luz0 = lectura.intensity;
  animar("mundo-luz", 500, (t) => fuera || (lectura.intensity = luz0 * (1 - t)));
}

// Encuentra un hueco para un cartel junto a un punto sin pisar lo que ya está puesto.
function hueco(s, w, h, puestos, candidatos) {
  return candidatos.find(([x, y]) => x > 6 && y > 6 && x + w < innerWidth - 6 && y + h < innerHeight - 6 &&
    !puestos.some((q) => q.de !== s && x < q.x1 + 3 && x + w > q.x0 - 3 && y < q.y1 + 3 && y + h > q.y0 - 3));
}

// El nombre solo sale en el país que tocas o por el que pasas.
function rotular() {
  mundo.paises.forEach((p, i) => {
    const c = carteles[i], ver = ruta === "globo" && !activas.has("camara") && !dedos.size && (p === senalado || p === elegido);
    const s = ver ? mundo.enPantalla(p, camara) : null;
    c.style.visibility = s ? "visible" : "hidden";
    if (!s) return;
    const x = THREE.MathUtils.clamp(s.x - c.offsetWidth / 2, 6, innerWidth - c.offsetWidth - 6);
    c.style.transform = `translate(${Math.round(x)}px, ${Math.round(s.y - c.offsetHeight - 9)}px)`;
  });
}

/* ---------- la pizarra ---------- */

let foco = 0; // cuánto alumbra la luz que lleva la cámara delante de la pizarra
const enCorcho = (v) => v === "pizarra" || v === "pista";
function alumbrar() {
  lectura.distance = 0; // sin tope: la pizarra se mira desde lejos
  animar("foco", 900, (t) => (foco = t));
}
function repintarPizarra(k, antes) {
  return cuarto.pizarra.pintarTodo(k, () => (sucio = true), antes);
}

// Al acercarse a un papel, a su lado se cuelga una ficha con lo que cuenta.
let ficha = null, desliz = 0; // desliz: metros bajados cuando la ficha no cabe entera
const HUECO = 0.045, Z_FICHA = 0.085;
const enlazarLibro = (p) => { const id = p.libro && slug(p.libro); return id && estanteria.buscar(id) ? () => ir("libro-" + id) : null; };
// Píxeles por metro con los que el papel y su ficha caben en la ventana
const cabeFicha = (p, f, abajo) => abajo ? (innerWidth * 0.94) / f.w : Math.min((innerWidth * 0.92) / (p.w / 100 + HUECO + f.w), (innerHeight * 0.92) / Math.max(f.h, p.h / 100));
function quitarFicha() {
  activas.delete("ficha");
  ficha?.cerrar();
  ficha = null;
}
function ponerFicha(id, ms = 600) {
  quitarFicha();
  const p = cuarto.pizarra.buscar(id), abajo = estrecha();
  const f = (ficha = crearFicha(p, cuarto.pizarra.hilosDe(id), { ir: (otra) => ir("pista-" + otra), verLibro: enlazarLibro(p), abajo, encaja: (m) => (cabeFicha(p, m, abajo) * m.w) / m.ancho }));
  const px = p.x / 100, py = p.y / 100;
  // Sin atravesar el suelo ni el techo
  const x = abajo ? px : px + p.w / 200 + HUECO + f.w / 2;
  const y = Math.max(abajo ? py - p.h / 200 - HUECO - f.h / 2 : Math.min(py, 1.0 - f.h / 2), -1.66 + f.h / 2);
  f.x = x;
  f.y = y;
  desliz = 0;
  cuarto.pizarra.grupo.add(f.grupo);
  animar("ficha", ms, (t) => {
    f.grupo.position.set(px + (x - px) * t, py + (y - py) * t, Z_FICHA);
    f.grupo.scale.setScalar(Math.max(t, 0.001));
  }, { espera: ms > 1 ? 250 : 0 });
}
function encuadreFicha() {
  const f = ficha, p = cuarto.pizarra.buscar(f.id), px = p.x / 100, py = p.y / 100;
  const ppm = Math.min(Math.max(cabeFicha(p, f, f.abajo), (0.8 * f.ancho) / f.w), (innerWidth * 0.94) / f.w);
  const alto = innerHeight / ppm, d = alto / (2 * tan), borde = alto * 0.03;
  const arriba = Math.max(py + p.h / 200, f.y + f.h / 2) + (f.abajo || !$("musica").hidden ? 62 / ppm : borde), abajo = Math.min(py - p.h / 200, f.y - f.h / 2) - borde;
  f.sobra = Math.max(0, arriba - abajo - alto);
  desliz = THREE.MathUtils.clamp(desliz, 0, f.sobra);
  const izquierda = Math.min(px - p.w / 200, f.x - f.w / 2), derecha = f.x + f.w / 2, ancho = innerWidth / ppm;
  const x = f.abajo ? f.x : derecha - izquierda < ancho ? (izquierda + derecha) / 2 : derecha + ancho * 0.03 - ancho / 2;
  const hacia = enPizarra(x, f.sobra ? arriba - alto / 2 - desliz : (arriba + abajo) / 2);
  hacia.z = 2.5 - Z_FICHA;
  return { hacia, desde: hacia.clone().add(V(0, 0, -d)) };
}
function deslizar(dy) {
  if (!ficha?.sobra || activas.has("camara")) return;
  desliz += dy;
  const { desde, hacia } = encuadreFicha();
  camara.position.copy(desde);
  controles.target.copy(hacia);
  camara.lookAt(hacia);
  sucio = true;
}
const metrosPorPixel = () => (2 * tan * camara.position.distanceTo(controles.target)) / innerHeight;

$("piezas").append(...cuarto.pizarra.papeles.map((p) => el("button", { onclick: () => ir("pista-" + p.id) }, p.titulo)));

/* ---------- el tocadiscos ---------- */

const { brazo } = estanteria.tocadiscos.userData;
const { discos, colocar: colocarDisco, girar: girarDisco } = estanteria.discos;
const plato = { v: 0 }; // velocidad de giro, de 0 a 1
let elegidoDisco = null, posado = null; // el disco elegido y la promesa de que su vinilo llegue al plato

const lineal = (t) => t;
function moverBrazo(si) {
  const a0 = brazo.rotation.y;
  return animar("brazo", 700, (t) => (brazo.rotation.y = a0 + (-0.52 * si - a0) * t));
}
function moverPlato(si) {
  const v0 = plato.v;
  animar("plato", 700, (t) => (plato.v = v0 + (si - v0) * t));
}
function llevarDisco(d, u1, espera = 0) {
  const u0 = d.u;
  // Lo que tarda depende de lo que le quede: se puede dar la vuelta a medio camino.
  return animar("disco-" + d.funda.uuid, (u1 ? 2800 : 1900) * Math.abs(u1 - u0) + 1, (t) => {
    d.u = u0 + (u1 - u0) * t;
    colocarDisco(d);
  }, { espera, curva: lineal });
}
function rotularDiscos(suena) {
  estanteria.tocadiscos.userData.nombre = !elegidoDisco ? tr("Tocadiscos") : suena ? tr("Parar el disco") : tr("Tocadiscos: {titulo}", elegidoDisco.datos);
  for (const d of discos) d.funda.userData.nombre = d === elegidoDisco ? tr("Guardar el disco") : d.nombre;
}

const musica = crearMusica($("musica"), {
  async aguja() {
    const d = elegidoDisco;
    await posado;
    if (d === elegidoDisco) await moverBrazo(1);
  },
  alCambiar(suena) {
    moverBrazo(+suena);
    moverPlato(+suena);
    rotularDiscos(suena);
  },
  alQuitar() {
    const d = elegidoDisco;
    elegidoDisco = null;
    moverBrazo(0);
    moverPlato(0);
    rotularDiscos(false);
    if (d) llevarDisco(d, 0, d.u === 1 ? 350 : 0); // antes se levanta el brazo
  },
});

function elegirDisco(d) {
  if (d === elegidoDisco) return musica.parar();
  const anterior = elegidoDisco;
  elegidoDisco = d;
  asomarDisco(d, 0);
  if (anterior) llevarDisco(anterior, 0, anterior.u === 1 ? 350 : 0);
  posado = llevarDisco(d, 1, anterior ? 900 : 0);
  posado.then((llega) => llega && d === elegidoDisco && moverPlato(+musica.enMarcha()));
  musica.poner(d.datos);
  moverBrazo(0);
  rotularDiscos(false);
}
function asomarDisco(d, cuanto) {
  const a0 = d.asoma;
  return animar("asoma-" + d.funda.uuid, 180, (t) => {
    d.asoma = a0 + (cuanto - a0) * t;
    colocarDisco(d);
  }).then(() => (sombraSucia = sucio = true));
}
// Con el plato vacío, los discos se asoman uno tras otro: hay que elegir uno.
function invitarDisco() {
  if (ruta !== "estanteria") ir("estanteria");
  if (quieto) return;
  discos.forEach((d, i) => animar("asoma-" + d.funda.uuid, 520, (t) => {
    d.asoma = Math.sin(Math.PI * t);
    colocarDisco(d);
  }, { espera: (activas.has("camara") ? 1000 : 0) + i * 110, curva: lineal }));
}
$("discos").append(...discos.map((d) => el("button", { onclick: () => elegirDisco(d) }, tr("Poner {disco}", { disco: d.nombre }))));

/* ---------- navegación ---------- */

const padre = { dentro: "fuera", ordenador: "dentro", estanteria: "dentro", globo: "estanteria", libro: "estanteria", estudios: "estanteria", experiencia: "estanteria", pizarra: "dentro", pista: "pizarra" };
let ruta = null, vuelta = null;
const vistaDe = (r) => (r.startsWith("libro-") ? "libro" : r.startsWith("pista-") ? "pista" : r);

function leerRuta() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith("libro-") && estanteria.buscar(h.slice(6))) return h;
  if (h.startsWith("pista-")) return cuarto.pizarra.buscar(h.slice(6)) ? h : "pizarra";
  return ["dentro", "ordenador", "estanteria", "estudios", "experiencia", "globo", "pizarra"].includes(h) ? h : "fuera";
}

function ir(r) {
  if (r === ruta) return;
  aplicar(r);
  try {
    if (leerRuta() !== r) location.hash = r === "fuera" ? "" : r;
  } catch { /* marcos que no dejan cambiar la dirección */ }
}

ordenador = crearOrdenador($("pantalla"), () => escribirHora(hora));

/* ---------- el escritorio HTML, pegado al monitor ---------- */

// En un móvil en vertical el monitor gira 90°, como los de verdad, para que quepa el escritorio.
const monitorVertical = () => innerWidth < 650 && innerHeight > innerWidth;
let giro = 0, medida = null;

function girarMonitor(ms = 700) {
  const desde = giro, hasta = ruta === "ordenador" && monitorVertical() ? 1 : 0;
  if (desde === hasta && !activas.has("monitor")) return;
  animar("monitor", ms, (t) => {
    giro = desde + (hasta - desde) * t;
    cuarto.cabezal.rotation.z = (giro * Math.PI) / 2;
    cuarto.cabezal.position.y = PANTALLA.y + giro * SUBE;
    medida = null;
  });
}

function pegarPantalla() {
  const nodo = $("pantalla"), girado = giro > 0.5;
  const [a, b] = girado ? [PANTALLA.alto, PANTALLA.ancho] : [PANTALLA.ancho, PANTALLA.alto];
  if (!medida) {
    // Tamaño en píxeles que tendrá la pantalla cuando la cámara esté delante: así el texto se ve nítido.
    const { desde, hacia } = encuadre("ordenador");
    const ppm = innerHeight / (2 * tan * desde.distanceTo(hacia));
    medida = [Math.round(a * ppm), Math.round(b * ppm)];
    nodo.style.width = medida[0] + "px";
    nodo.style.height = medida[1] + "px";
  }
  const [w, h] = medida;
  const m = new THREE.Matrix4().makeTranslation(-a / 2, b / 2, 0).scale(V(a / w, -b / h, 1));
  if (girado) m.premultiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2));
  cuarto.pantalla.updateWorldMatrix(true, false);
  m.premultiply(cuarto.pantalla.matrixWorld).premultiply(camara.matrixWorldInverse).premultiply(camara.projectionMatrix);
  m.premultiply(new THREE.Matrix4().set(innerWidth / 2, 0, 0, innerWidth / 2, 0, -innerHeight / 2, 0, innerHeight / 2, 0, 0, 1, 0, 0, 0, 0, 1));
  const e = m.elements;
  // Detrás de la cámara o vista por la espalda no se pinta.
  const delante = [[0, 0], [w, 0], [0, h], [w, h]].every(([x, y]) => e[3] * x + e[7] * y + e[15] > 0.05);
  const visible = delante && camara.position.z > PANTALLA.z;
  nodo.style.visibility = visible ? "visible" : "hidden";
  if (!visible) return;
  if (document.body.classList.contains("usando")) {
    nodo.style.transform = `translate(${Math.round(e[12] / e[15])}px, ${Math.round(e[13] / e[15])}px)`;
    return;
  }
  e[2] = e[6] = e[8] = e[9] = e[11] = e[14] = 0;
  e[10] = 1;
  nodo.style.transform = `matrix3d(${e.map((n) => +(n / e[15]).toFixed(9)).join(",")})`;
}

function usarPantalla(si) {
  document.body.classList.toggle("usando", si);
  $("pantalla").inert = !si;
  sucio = true;
}

function mostrarHoja(nodos) {
  const h = $("hoja");
  h.hidden = !nodos;
  if (!nodos) return;
  h.replaceChildren(...nodos.flat(2).filter(Boolean));
}

function vecino(id, paso) {
  const i = estanteria.tomos.findIndex((t) => t.userData.id === id), n = estanteria.tomos.length;
  return "libro-" + estanteria.tomos[(i + paso + n) % n].userData.id;
}

function contenidoHoja(r) {
  const v = vistaDe(r);
  if (estanteria.carpetas[v]) return hojaCarpeta(v);
  if (v === "pista") {
    const p = cuarto.pizarra.buscar(r.slice(6));
    return hojaPieza(p, cuarto.pizarra.hilosDe(p.id), { ir: (otra) => ir("pista-" + otra), verLibro: enlazarLibro(p) });
  }
  if (v !== "libro") return null;
  const id = r.slice(6);
  return hojaLibro(estanteria.buscar(id).userData.libro, {
    anterior: () => ir(vecino(id, -1)),
    siguiente: () => ir(vecino(id, 1)),
  });
}

// Las letras de los libros y los papeles bajan cuando la habitación ya se ve. Los textos se reparten midiéndolas,
// así que quien abre algo antes de que lleguen espera a tenerlas.
let letras = null, letrasListas = false, pendiente = null;
const pedirLetras = () => (letras ??= cargarLetras().then(() => (letrasListas = true)));
const seLee = (v) => ["libro", "estudios", "experiencia", "pista"].includes(v);

async function aplicar(r, ms) {
  const v = vistaDe(r);
  pendiente = r;
  if (seLee(v) && !letrasListas) {
    await pedirLetras();
    if (pendiente !== r || ruta === r) return;
  }
  const antes = ruta && vistaDe(ruta);
  ruta = r;
  if (antes === "dentro" && v !== "fuera") vuelta = { desde: camara.position.clone(), hacia: controles.target.clone() };
  if (v === "fuera") vuelta = null;

  document.body.dataset.vista = v;
  $("entrar").hidden = $("pista").hidden = v !== "fuera";
  $("barra").hidden = $("resaltar").hidden = v !== "dentro";
  $("piezas").hidden = v !== "pizarra";
  $("discos").hidden = v !== "estanteria";
  $("volver").hidden = v === "fuera";
  $("viajes").hidden = v !== "globo";
  const vuelve = tr({ dentro: "Salir de la habitación", globo: "Volver a la estantería", libro: "Volver a la estantería", estudios: "Volver a la estantería", experiencia: "Volver a la estantería", pista: "Volver a la pizarra" }[v] ?? "Volver a la habitación");
  $("volver").title = vuelve;
  $("volver").setAttribute("aria-label", vuelve);
  etiquetar(null);
  resaltarTodo(false);

  if (antes === "ordenador") {
    ordenador.pausar();
    usarPantalla(false);
  }
  girarMonitor();
  const tomo = v === "libro" ? estanteria.buscar(r.slice(6)) : estanteria.carpetas[v] ?? null;
  if (fuera && fuera !== tomo) guardar();
  mostrarHoja(contenidoHoja(r));
  if (tomo && tomo !== fuera) sacar(tomo);
  if (v === "pista") ponerFicha(r.slice(6));
  else quitarFicha();

  if (v === "globo") entrarGlobo();
  else if (antes === "globo") salirGlobo();

  if (enCorcho(v)) {
    if (!enCorcho(antes)) {
      Object.assign(paseo, { x: 0, y: 0, d: Infinity });
      alumbrar();
    }
    repintarPizarra(estrecha() ? 16 : 24, v === "pista" && r.slice(6));
    // Al volver de un papel, la pizarra sigue por donde estaba ese papel.
    if (v === "pista" && paseo.d < lejosPizarra()) { const p = cuarto.pizarra.buscar(r.slice(6)); Object.assign(paseo, { x: p.x / 100, y: p.y / 100 }); }
    acotarPaseo();
  } else if (enCorcho(antes)) {
    foco = 0;
    activas.delete("foco");
    lectura.distance = 3;
    lectura.intensity = 0;
  }
  cuarto.pizarra.encender(v === "pista" ? r.slice(6) : null);

  const cerca = (a) => ["estanteria", "globo", "libro", "estudios", "experiencia"].includes(a);
  // En pantallas estrechas la cámara mira la estantería desde lejos: la cama y la mesilla se apartan.
  const apartar = estrecha() && cerca(v) ? 0.001 : 1;
  for (const [i, o] of cuarto.estorban.entries()) {
    const s0 = o.scale.x;
    if (s0 !== apartar && !activas.has("mueble-" + cuarto.muebles.indexOf(o))) animar("aparta-" + i, 500, (t) => o.scale.setScalar(s0 + (apartar - s0) * t));
  }
  const ok = await moverCamara(v, ms ?? ((cerca(antes) && cerca(v)) || (enCorcho(antes) && enCorcho(v)) ? 900 : enCorcho(v) || enCorcho(antes) ? 1700 : 1300));
  if (!ok || ruta !== r) return;
  if (v === "ordenador") usarPantalla(true);
  sucio = true;
}

addEventListener("hashchange", () => {
  const r = leerRuta();
  if (r !== ruta) aplicar(r);
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && resaltados) return resaltarTodo(false);
  if (e.key === "Escape" && ruta !== "fuera") ir(padre[vistaDe(ruta)]);
  if (fuera && (e.key === "ArrowLeft" || e.key === "ArrowRight")) pasar(e.key === "ArrowLeft" ? -1 : 1);
  if (vistaDe(ruta) === "pista" && (e.key === "ArrowUp" || e.key === "ArrowDown")) deslizar(e.key === "ArrowUp" ? -0.08 : 0.08);
  if (ruta === "pizarra") {
    const [x, y, z] = { ArrowLeft: [-0.2, 0, 1], ArrowRight: [0.2, 0, 1], ArrowUp: [0, 0.2, 1], ArrowDown: [0, -0.2, 1], "+": [0, 0, 0.8], "-": [0, 0, 1.25] }[e.key] ?? [];
    if (z) e.preventDefault(), pasear(x, y, z);
  }
  if (ruta === "globo") {
    const paso = 12 * Math.min(1, dGlobo / lejosGlobo());
    const [x, y, z] = { ArrowLeft: [-paso, 0, 1], ArrowRight: [paso, 0, 1], ArrowUp: [0, paso, 1], ArrowDown: [0, -paso, 1], "+": [0, 0, 0.8], "-": [0, 0, 1.25] }[e.key] ?? [];
    if (!z) return;
    e.preventDefault();
    volarA(mundo.lon + x, THREE.MathUtils.clamp(mundo.lat + y, -80, 80), dGlobo * z, 220);
  }
});
$("entrar").onclick = () => ir("dentro");
$("volver").onclick = () => ir(padre[vistaDe(ruta)]);
$("resaltar").onclick = () => resaltarTodo(!resaltados);

/* ---------- ratón y dedo ---------- */

const rayo = new THREE.Raycaster();
const punto = new THREE.Vector2();
let armarioAbierto = 0;

function apuntar(e) {
  punto.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  rayo.setFromCamera(punto, camara);
  for (const { object, uv } of rayo.intersectObject(escena, true)) {
    let o = object, visible = true, con = null;
    for (; o; o = o.parent) {
      visible &&= o.visible;
      if (!con && o.userData.accion) con = o;
    }
    if (visible) return { cosa: con, algo: true, papel: uv && (fuera?.userData.lector ?? ficha)?.zona(object, uv) };
  }
  return { cosa: null, algo: false };
}

// Qué se puede tocar depende de lo cerca que estés.
function objetivo(cosa) {
  const v = vistaDe(ruta);
  if (!cosa) return null;
  if (v === "pizarra" || v === "pista") return cosa.userData.accion === "pista" && "pista-" + cosa.userData.id !== ruta ? cosa : null;
  if (v === "dentro" && cosa.userData.accion === "pista") return cuarto.pizarra.grupo;
  if (v === "dentro") return ["libro", "estudios", "experiencia", "disco"].includes(cosa.userData.accion) ? estanteria.grupo : cosa;
  if (v === "estanteria") return ["libro", "estudios", "experiencia", "globo", "tocadiscos", "disco"].includes(cosa.userData.accion) ? cosa : null;
  return null;
}

let marcado = null;
function etiquetar(o, e) {
  const t = $("etiqueta");
  if (o !== marcado) {
    if (marcado?.userData.sitio && marcado !== fuera) asomar(marcado, 0);
    if (marcado?.userData.accion === "disco") asomarDisco(discos[marcado.userData.cual], 0);
    marcado = o;
    if (o?.userData.sitio && o !== fuera) asomar(o, 0.05);
    if (o?.userData.accion === "disco" && discos[o.userData.cual] !== elegidoDisco) asomarDisco(discos[o.userData.cual], 1);
    t.textContent = o?.userData.nombre ?? "";
    t.classList.toggle("visible", !!o);
  }
  if (o && e) t.style.transform = `translate(${Math.min(e.clientX + 14, innerWidth - t.offsetWidth - 8)}px, ${Math.max(e.clientY - 40, 8)}px)`;
}
function asomar(tomo, cuanto) {
  const z0 = tomo.position.z, z1 = tomo.userData.sitio.p.z + cuanto;
  if (activas.has("tomo-" + tomo.uuid) || tomo.parent !== estanteria.grupo) return;
  animar("asoma-" + tomo.uuid, 180, (t) => tomo.parent === estanteria.grupo && !activas.has("tomo-" + tomo.uuid) && (tomo.position.z = z0 + (z1 - z0) * t)).then(() => (sombraSucia = sucio = true));
}

/* ---------- resaltar lo que se puede tocar ---------- */

const tocables = [
  { o: estanteria.grupo, sitio: "arriba" }, { o: cuarto.ordenador, sitio: "arriba" }, { o: cuarto.armario, sitio: "arriba" }, { o: cuarto.ventana, sitio: "arriba" },
  { o: estanteria.globo, nombre: tr("Viajes"), sitio: "derecha" }, { o: estanteria.carpetas.estudios, nombre: tr("Estudios"), sitio: "izquierda" },
  { o: estanteria.carpetas.experiencia, nombre: tr("Experiencia"), sitio: "izquierda" },
  { o: estanteria.tocadiscos, nombre: tr("Tocadiscos"), sitio: "derecha" },
  { o: cuarto.pizarra.grupo, sitio: "arriba", plegable: true },
  { o: cuarto.lamparas[0], sitio: "arriba" }, { o: cuarto.lamparas[1], sitio: "arriba" },
];
let resaltados = null;
$("senales").append(...tocables.map((t) => (t.hilo = el("i"))), ...tocables.map((t) => (t.boton = el("button", { onclick: () => usar(t.o) }, t.nombre ?? t.o.userData.nombre))));

function resaltarTodo(si) {
  if (!!resaltados === si) return;
  resaltados?.forEach((r) => r.quitar());
  resaltados = null;
  $("resaltar").setAttribute("aria-pressed", si);
  $("senales").hidden = !si;
  sucio = true;
  if (!si) return void activas.delete("pulso");
  etiquetar(null);
  resaltados = tocables.map((t, i) => {
    const r = resaltar(t.o, i + 1), { caja } = r;
    t.esquinas = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => V(n & 1 ? caja.max.x : caja.min.x, n & 2 ? caja.max.y : caja.min.y, n & 4 ? caja.max.z : caja.min.z));
    return r;
  });
  // El contorno se hincha un momento y se queda quieto.
  animar("pulso", 700, (t) => (pulso.value = 3 + 9 * Math.sin(Math.PI * t) * (1 - t)), { curva: (t) => t });
}

function colocarSenales() {
  if (!resaltados) return;
  const puestos = [], v = V(0, 0, 0);
  for (const e of [$("barra"), $("volver"), $("resaltar"), $("musica")]) {
    const r = e.getBoundingClientRect();
    puestos.push({ x0: r.left, x1: r.right, y0: r.top, y1: r.bottom });
  }
  for (const t of tocables) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    t.o.updateWorldMatrix(true, false);
    for (const e of t.esquinas) {
      v.copy(e).applyMatrix4(t.o.matrixWorld).project(camara);
      const x = ((v.x + 1) / 2) * innerWidth, y = ((1 - v.y) / 2) * innerHeight;
      (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
    }
    if (!t.o.visible) {
      // Plegada, el cartel señala el centro del zócalo si cabe en la ventana.
      v.set(0, 0, 0).applyMatrix4(t.o.matrixWorld).project(camara);
      const x = ((v.x + 1) / 2) * innerWidth, y = ((1 - v.y) / 2) * innerHeight;
      if (x > 0 && x < innerWidth && y > 0 && y < innerHeight - 90) (x0 = x - 7), (x1 = x + 7), (y0 = y - 2), (y1 = y + 2);
    }
    // Si el objeto se sale de la ventana, el cartel se coloca respecto a la parte que se ve.
    (x0 = Math.max(x0, 0)), (x1 = Math.min(x1, innerWidth)), (y0 = Math.max(y0, 0)), (y1 = Math.min(y1, innerHeight));
    const w = t.boton.offsetWidth, h = t.boton.offsetHeight, grande = x1 - x0 > w * 1.3 && y1 - y0 > h * 3, cx = (x0 + x1 - w) / 2, cy = (y0 + y1 - h) / 2, m = 8;
    const s = { arriba: [cx, y0 - h - m], abajo: [cx, y1 + m], derecha: [x1 + m, cy], izquierda: [x0 - w - m, cy] };
    const libre = (!t.o.visible && !t.plegable) || x1 - x0 < 12 || (y1 - y0 < 12 && !t.plegable) ? null : hueco(t, w, h, puestos, [s[t.sitio], ...(grande ? [[cx, y0 + m], [cx, cy]] : []), s.derecha, s.izquierda, s.arriba, s.abajo, [cx, cy], [x1 + m, y0 - h], [x1 + m, y1], [x0 - w - m, y1], [x0 - w - m, y0 - h]]);
    // Un objeto que queda detrás de una pared plegada o fuera de la ventana se queda sin cartel.
    // La pizarra es la excepción: su pared está plegada de entrada y, sin el cartel, no se sabría que existe.
    t.boton.style.visibility = t.hilo.style.visibility = libre ? "visible" : "hidden";
    if (!libre) continue;
    t.boton.style.transform = `translate(${Math.round(libre[0])}px, ${Math.round(libre[1])}px)`;
    // Un hilo corto une el cartel con el borde de su objeto.
    const lx = libre[0] + w / 2, ly = libre[1] + h / 2;
    const dentro = (n, a, b) => (b - a < 24 ? (a + b) / 2 : THREE.MathUtils.clamp(n, a + 12, b - 12));
    const dx = dentro(lx, x0, x1) - lx, dy = dentro(ly, y0, y1) - ly;
    t.hilo.style.width = Math.hypot(dx, dy) + "px";
    t.hilo.style.transform = `translate(${lx}px, ${ly - 1}px) rotate(${Math.atan2(dy, dx)}rad)`;
    puestos.push({ x0: libre[0], x1: libre[0] + w, y0: libre[1], y1: libre[1] + h });
  }
}

const lona = renderer.domElement;
let abajo = null;

// Girar el globo con un dedo o el ratón; acercarse con dos dedos o la rueda.
const dedos = new Map();
const abertura = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
function soltarDedo(e) {
  if (!dedos.delete(e.pointerId)) return;
  if (dedos.size || quieto || !inercia || performance.now() - inercia.t > 60) inercia = null;
  else inercia.suelto = true;
  lona.style.cursor = ruta === "globo" || ruta === "pizarra" ? "grab" : "default";
  sucio = true;
}
lona.addEventListener("pointerdown", (e) => {
  if (ruta !== "globo" && ruta !== "pizarra") return;
  lona.setPointerCapture(e.pointerId);
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  activas.delete("mundo");
  inercia = null;
  lona.style.cursor = "grabbing";
});
lona.addEventListener("pointermove", (e) => {
  const d = dedos.get(e.pointerId);
  if (d && ruta === "pizarra") {
    const antes = dedos.size === 2 && abertura(), m = (2 * tan * Math.min(paseo.d, lejosPizarra())) / innerHeight / dedos.size;
    const dx = (e.clientX - d.x) * m, dy = (e.clientY - d.y) * m;
    Object.assign(d, { x: e.clientX, y: e.clientY });
    return pasear(-dx, dy, antes ? antes / Math.max(abertura(), 1) : 1);
  }
  if (!d || ruta !== "globo") return;
  const g = gradosPorPixel() / dedos.size, antes = dedos.size === 2 && abertura();
  const vx = -(e.clientX - d.x) * g / Math.max(Math.cos((mundo.lat * Math.PI) / 180), 0.35), vy = (e.clientY - d.y) * g;
  Object.assign(d, { x: e.clientX, y: e.clientY });
  moverMundo(mundo.lon + vx, mundo.lat + vy, antes ? RADIO + (dGlobo - RADIO) * (antes / Math.max(abertura(), 1)) : dGlobo);
  const t = performance.now(), dt = Math.max(t - (inercia?.t ?? t - 16), 1);
  const mezcla = (a, b) => a * 0.6 + (b / dt) * 0.4;
  inercia = { t, x: mezcla(inercia?.x ?? 0, vx), y: mezcla(inercia?.y ?? 0, vy) };
});
lona.addEventListener("pointercancel", soltarDedo);
lona.addEventListener("wheel", (e) => {
  const rueda = THREE.MathUtils.clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120);
  if (ruta === "pizarra") {
    // Acerca hacia donde está el ratón
    e.preventDefault();
    const d0 = Math.min(paseo.d, lejosPizarra()), x = ((e.clientX / innerWidth) * 2 - 1) * tan * camara.aspect, y = (1 - (e.clientY / innerHeight) * 2) * tan;
    const z = Math.exp(rueda * 0.0016), d1 = THREE.MathUtils.clamp(d0 * z, 0.7, lejosPizarra());
    return pasear((d0 - d1) * x, (d0 - d1) * y, z);
  }
  if (ficha) return e.preventDefault(), deslizar(rueda * metrosPorPixel());
  if (ruta !== "globo") return;
  e.preventDefault();
  activas.delete("mundo");
  moverMundo(mundo.lon, mundo.lat, RADIO + (dGlobo - RADIO) * Math.exp(rueda * 0.0016));
}, { passive: false });

lona.addEventListener("pointerdown", (e) => {
  abajo = dedos.size > 1 ? null : [e.clientX, e.clientY];
  etiquetar(null);
});
lona.addEventListener("pointermove", (e) => {
  if (abajo && e.buttons && ficha && e.isPrimary) {
    deslizar(((abajo[2] ?? abajo[1]) - e.clientY) * metrosPorPixel());
    abajo[2] = e.clientY;
  }
  if (e.pointerType !== "mouse" || e.buttons) return;
  if (ruta === "globo") {
    const p = mundo.paisEn(e.clientX, e.clientY, camara, e.pointerType === "touch" ? 20 : 10);
    lona.style.cursor = p ? "pointer" : "grab";
    if (p !== senalado) (senalado = p), (sucio = true);
    return;
  }
  const { cosa, algo, papel } = apuntar(e);
  if (papel) {
    etiquetar(null);
    return void (lona.style.cursor = papel.zona || papel.lado ? "pointer" : "default");
  }
  const o = activas.has("camara") ? null : objetivo(cosa);
  etiquetar(o, e);
  lona.style.cursor = o || (ruta === "fuera" && algo) || (fuera && cosa !== fuera) ? "pointer" : ["fuera", "dentro", "pizarra"].includes(ruta) ? "grab" : "default";
});
lona.addEventListener("pointerleave", () => etiquetar(null));
lona.addEventListener("pointerup", (e) => {
  soltarDedo(e);
  // Deslizar el dedo de lado también pasa la página.
  if (fuera && abajo && Math.abs(e.clientX - abajo[0]) > 40 && Math.abs(e.clientX - abajo[0]) > Math.abs(e.clientY - abajo[1]) * 1.5) return pasar(e.clientX < abajo[0] ? 1 : -1);
  if (!abajo || Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 7) return;
  abajo = null;
  if (ruta === "globo") {
    const p = mundo.paisEn(e.clientX, e.clientY, camara, e.pointerType === "touch" ? 20 : 10);
    if (p || elegido) elegir(p);
    return;
  }
  const { cosa, algo, papel } = apuntar(e);
  if (papel) return papel.zona ? papel.zona.accion() : papel.lado && pasar(papel.lado);
  if (ruta === "fuera") return algo && ir("dentro");
  if (["libro", "estudios", "experiencia"].includes(vistaDe(ruta))) return cosa !== fuera && ir("estanteria");
  const o = objetivo(cosa);
  if (o) usar(o);
  else if (vistaDe(ruta) === "pista" && cosa?.userData.accion !== "pista") ir("pizarra");
});

function usar(o) {
  const { accion, id, cual } = o.userData;
  if (accion === "libro" || accion === "pista") ir(accion + "-" + id);
  else if (accion === "ventana") viajarA(esNoche ? (sol24.amanecer + sol24.ocaso) / 2 : 23, { adelante: true, ms: 2200 });
  else if (accion === "tocadiscos") elegidoDisco ? musica.alternar() : invitarDisco();
  else if (accion === "disco") elegirDisco(discos[cual]);
  else if (accion === "lampara") encender(cual, !lamparas[cual].encendida);
  else if (accion === "armario") {
    const a0 = armarioAbierto, a1 = a0 > 0.5 ? 0 : 1;
    animar("armario", 800, (t) => {
      armarioAbierto = a0 + (a1 - a0) * t;
      for (const p of cuarto.puertas) p.rotation.y = p.userData.lado * armarioAbierto * 1.75;
    });
  } else ir(accion);
}
controles.addEventListener("change", () => (sucio = true));

/* ---------- bucle ---------- */

function ajustar() {
  renderer.setSize(innerWidth, innerHeight);
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  tamVentana.value.set(innerWidth, innerHeight);
  sucio = true;
}
ajustar();
addEventListener("resize", () => {
  ajustar();
  if (!ruta) return;
  vuelta = null;
  medida = null;
  dGlobo = Math.min(dGlobo, lejosGlobo());
  if (ruta === "globo" && !elegido) dGlobo = lejosGlobo();
  girarMonitor(1);
  if (ficha) ponerFicha(ficha.id, 1);
  moverCamara(vistaDe(ruta), 1);
  if (fuera && fuera.userData.lector.suelta !== estrecha()) abrirLector(fuera);
  if (fuera && !activas.has("tomo-" + fuera.uuid)) {
    const { p, q } = sitioEnMano(fuera);
    fuera.position.copy(p);
    fuera.quaternion.copy(q);
  }
});

/* ---------- volver a la página tras dejarla en segundo plano ---------- */

// El móvil puede quitarle la gráfica a una página que no se ve. Al devolverla, Three.js recupera las piezas y las fotos;
// lo que se había calculado en la propia gráfica (la luz ambiente, las sombras) y lo pintado en lienzos hay que rehacerlo.
renderer.domElement.addEventListener("webglcontextrestored", () => {
  ponerAmbiente();
  repintarTexturas();
  for (const { shadow } of [principal, sol]) shadow.map = null; // los de antes ya no existen
  sombraSucia = sucio = true;
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  sombraSucia = sucio = true;
  // Algunos navegadores no la devuelven nunca: entonces se carga la página de nuevo, en la misma vista.
  setTimeout(() => !document.hidden && renderer.getContext().isContextLost() && location.reload(), 4000);
});

/* ---------- ensayo: lo que la gráfica tiene que preparar se hace con la pantalla de carga puesta ---------- */

if (seLee(vistaDe(leerRuta()))) await pedirLetras();
{
  const { desde, hacia } = encuadre(leerRuta() === "fuera" ? "fuera" : "dentro");
  camara.position.copy(desde);
  camara.lookAt(hacia);
  // Los programas se preparan en segundo plano si el navegador sabe; si se atasca, se sigue sin esperar.
  await Promise.race([renderer.compileAsync(escena, camara), new Promise((s) => setTimeout(s, 6000))]).catch(() => {});
  await avance(94);
  const mapas = new Set();
  escena.traverse((o) => o.isMesh && [o.material].flat().forEach((m) => m.map && mapas.add(m.map)));
  let i = 0;
  for (const m of mapas) {
    renderer.initTexture(m);
    if (++i % 6 === 0) await avance(94 + (3 * i) / mapas.size);
  }
  await avance(97);
  // Un primer dibujo que no se ve, para que la entrada empiece sin tirones.
  $("escena").style.visibility = "hidden";
  renderer.shadowMap.needsUpdate = true;
  cuarto.exterior.colocar(camara);
  renderer.render(escena, camara);
  await avance(99);
  $("escena").style.visibility = "";
}

// La gráfica reparte su precisión entre lo más cercano y lo más lejano que se dibuja. Desde fuera del cuarto no hay nada
// pegado a la cámara: empezar más lejos evita que dos cosas casi juntas (una foto y su marco) se mezclen a trozos.
const CUARTO = new THREE.Box3(V(-3.2, -0.3, -2.7), V(3.2, 2.9, 2.7));
function ajustarCerca() {
  const enMano = fuera || [...activas.keys()].some((c) => c.startsWith("tomo-"));
  const cerca = enMano ? 0.05 : Math.max(0.05, CUARTO.distanceToPoint(camara.position) * 0.6);
  if (cerca === camara.near) return;
  camara.near = cerca;
  camara.updateProjectionMatrix();
}

let paredesListas = quieto;
let ultimo = performance.now();
let plantado = 0; // segundos que lleva el disco sin girar en pantalla
const nitidez = crearNitidez(DENSIDAD, (d) => renderer.setPixelRatio(d));
// Animaciones que no mueven nada que dé sombra. La hora ya avisa por su cuenta y los libros que asoman, al acabar.
const SIN_SOMBRA = /^(camara|mundo|pulso|foco|lampara|ficha|hoja$|hora$|asoma|plato$)/;
const enElEncuadre = (o) => {
  const p = o.getWorldPosition(V(0, 0, 0)).project(camara);
  return Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1 && p.z < 1;
};
renderer.setAnimationLoop((ahora) => {
  const dt = Math.min((ahora - ultimo) / 1000, 0.05);
  ultimo = ahora;
  let mueve = [...activas.keys()].some((c) => !SIN_SOMBRA.test(c)), pinta = sucio || activas.size > 0;
  sucio = false;
  avanzar(ahora);
  if (inercia?.suelto) {
    const f = Math.exp(-dt * 4.2);
    inercia.x *= f;
    inercia.y *= f;
    if (Math.hypot(inercia.x, inercia.y) < 0.002) inercia = null;
    else moverMundo(mundo.lon + inercia.x * dt * 1000, mundo.lat + inercia.y * dt * 1000), (pinta = true);
  }
  if (controles.enabled && controles.update()) pinta = true;
  if (plato.v > 0 && elegidoDisco?.u === 1 && !quieto && ["fuera", "dentro", "estanteria", "libro", "estudios", "experiencia"].includes(vistaDe(ruta))) {
    // Con la habitación quieta, el disco solo pide 30 imágenes por segundo, y ninguna si no se ve.
    plantado += dt;
    if (pinta || (plantado > 0.03 && enElEncuadre(elegidoDisco.vinilo))) {
      girarDisco(elegidoDisco, plantado * 3.49 * plato.v); // 33 vueltas por minuto
      plantado = 0;
      pinta = true;
    }
    plantado = Math.min(plantado, 0.05);
  }
  for (const p of cuarto.paredes) {
    const meta = paredesListas && p.fuera(camara.position) <= 0 ? 1 : 0;
    if (p.h !== meta) {
      p.h = quieto ? meta : meta ? Math.min(1, p.h + dt * 2.6) : Math.max(0, p.h - dt * 3.4);
      mueve = pinta = true;
    }
    p.g.scale.y = 0.036 + 0.964 * suave(p.h);
    p.g.children.forEach((c, i) => i > 0 && (c.visible = p.h > 0.04 !== !!c.userData.plegada));
  }
  nitidez(ahora, mueve || pinta);
  if (mueve || pinta) {
    if (mueve || sombraSucia) renderer.shadowMap.needsUpdate = true;
    sombraSucia = false;
    if (foco > 0) lectura.intensity = foco * (0.98 + 0.9 * k) * Math.max(2.46 - camara.position.z, 0.3) ** 1.5;
    if (cuarto.ventana.visible) cuarto.exterior.colocar(camara);
    ajustarCerca();
    renderer.render(escena, camara);
    pegarPantalla();
    rotular();
    colocarSenales();
  }
});

/* ---------- entrada: se levantan las paredes y caen los muebles ---------- */

const inicio = leerRuta();
terminar();
pedirLetras();
setTimeout(() => repintarPizarra(LEJOS), quieto || inicio !== "fuera" ? 300 : 3200);
if (inicio === "fuera" && !quieto) {
  const { desde, hacia } = encuadre("fuera");
  camara.position.copy(desde).sub(hacia).applyAxisAngle(V(0, 1, 0), 0.75).multiplyScalar(1.12).add(hacia);
  controles.target.copy(hacia);
  cuarto.paredes.forEach((p) => (p.h = 0));
  const ojo = camara.position.clone().sub(hacia);
  aplicar("fuera", 1);
  camara.position.copy(ojo).add(hacia);
  controles.enabled = false;
  const e0 = new THREE.Spherical().setFromVector3(ojo), e1 = new THREE.Spherical().setFromVector3(desde.clone().sub(hacia));
  animar("camara", 2100, (t) => {
    const s = new THREE.Spherical(e0.radius + (e1.radius - e0.radius) * t, e0.phi + (e1.phi - e0.phi) * t, e0.theta + (e1.theta - e0.theta) * t);
    camara.position.setFromSpherical(s).add(hacia);
    camara.lookAt(hacia);
  }).then((ok) => ok && moverCamara("fuera", 1));
  cuarto.muebles.forEach((m, i) => {
    const y = m.position.y;
    m.scale.setScalar(0.001);
    animar("mueble-" + i, 620, (t) => {
      m.scale.setScalar(Math.max(t, 0.001));
      m.position.y = y + (1 - Math.min(t, 1)) * 0.7;
    }, { espera: 500 + i * 85, curva: rebote });
  });
  setTimeout(() => (paredesListas = true), 120);
} else {
  const { desde, hacia } = encuadre("dentro");
  camara.position.copy(desde);
  controles.target.copy(hacia);
  camara.lookAt(hacia);
  paredesListas = true;
  aplicar(inicio, 1);
}
