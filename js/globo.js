// El globo terráqueo: pinta el mapa con los datos de mundo.js y colorea los países visitados.
import * as THREE from "three";
import { mat, malla } from "./habitacion.js";
import { textura } from "./texturas.js";
import { PAISES, ARCOS } from "./mundo.js";

export const RADIO = 0.118;
const GRADO = Math.PI / 180;
const limpio = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Dirección de un punto del mapa en coordenadas de la esfera, igual que las reparte SphereGeometry.
const direccion = (lon, lat) => new THREE.Vector3(Math.cos(lat * GRADO) * Math.cos(lon * GRADO), Math.sin(lat * GRADO), -Math.cos(lat * GRADO) * Math.sin(lon * GRADO));

const puntos = ARCOS.map((a) => {
  const r = [];
  for (let i = 0, x = 0, y = 0; i < a.length; i += 2) r.push([(x += a[i]) / 100, (y += a[i + 1]) / 100]);
  return r;
});

// Une los arcos de un contorno y evita el salto de 180 a -180 siguiendo de largo.
function contorno(arcos) {
  const r = [];
  let salto = 0;
  for (const i of arcos) {
    const p = i < 0 ? puntos[~i].toReversed() : puntos[i];
    for (let j = r.length ? 1 : 0; j < p.length; j++) {
      const antes = r.at(-1);
      let x = p[j][0] + salto;
      if (antes && Math.abs(x - antes[0]) > 180) {
        const d = x > antes[0] ? -360 : 360;
        salto += d;
        x += d;
      }
      r.push([x, p[j][1]]);
    }
  }
  return r;
}

const mapa = (ancho, visitados) => textura(ancho, ancho / 2, (ctx, w, h) => {
  const X = (lon) => ((lon + 180) / 360) * w, Y = (lat) => ((90 - lat) / 180) * h;
  ctx.fillStyle = "#4f9fd2";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,.2)";
  ctx.lineWidth = w / 4096;
  ctx.beginPath();
  for (let l = -180; l < 180; l += 15) ctx.moveTo(X(l), 0), ctx.lineTo(X(l), h);
  for (let l = -75; l < 90; l += 15) ctx.moveTo(0, Y(l)), ctx.lineTo(w, Y(l));
  ctx.stroke();

  const bordes = new Map(); // arco -> países a los que toca
  for (const pais of PAISES) {
    ctx.fillStyle = visitados.has(pais) ? "#f6c93f" : pais[0] === "Antártida" ? "#f1f4fb" : "#7fc08a";
    ctx.beginPath();
    for (const aros of pais[3]) {
      for (const arcos of aros) {
        const r = contorno(arcos);
        const pasa = r.some(([x]) => x > 180) ? [0, -360] : r.some(([x]) => x < -180) ? [0, 360] : [0];
        for (const d of pasa) {
          r.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](X(x + d), Y(y)));
          ctx.closePath();
        }
        for (const i of arcos) bordes.set(i < 0 ? ~i : i, [...(bordes.get(i < 0 ? ~i : i) ?? []), pais]);
      }
    }
    ctx.fill("evenodd");
  }
  ctx.lineJoin = "round";
  ctx.lineWidth = (1.3 * w) / 4096;
  ctx.strokeStyle = "rgba(31,60,70,.6)";
  ctx.beginPath();
  for (const [i, [a, b]] of bordes) {
    if (a === b) continue;
    puntos[i].forEach(([x, y], j, p) => {
      const corte = !j || y < -89 || (Math.abs(x) > 179.9 && Math.abs(p[j - 1][0]) > 179.9) || Math.abs(x - p[j - 1][0]) > 180;
      ctx[corte ? "moveTo" : "lineTo"](X(x), Y(y));
    });
  }
  ctx.stroke();
});

// Los contornos de un país y si un punto del mapa cae dentro.
const anillosDe = (pais) => pais[3].flat().map(contorno);
const dentroDe = (anillos, lon, lat) => {
  let si = false;
  for (const r of anillos)
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [x, y] = r[i], [u, v] = r[j];
      if (y > lat !== v > lat && lon < ((u - x) * (lat - y)) / (v - y) + x) si = !si;
    }
  return si;
};

export function crearGlobo(viajes) {
  const paises = [];
  for (const { clave: v, nombre } of viajes) {
    const pais = PAISES.find(([n]) => limpio(n) === limpio(v));
    if (pais) {
      const anillos = anillosDe(pais), alturas = anillos.flat().map((q) => q[1]);
      paises.push({ nombre, pais, lon: pais[1], lat: pais[2], sitio: direccion(pais[1], pais[2]).multiplyScalar(RADIO), anillos, mini: Math.max(...alturas) - Math.min(...alturas) < 1 });
    }
    else console.warn(`viajes.js: no encuentro «${v}» en el mapa. Prueba con el nombre habitual del país en español.`);
  }
  const visitados = new Set(paises.map((p) => p.pais));

  // El cardán se inclina con la latitud, sujeto por los lados a la horquilla; la tierra gira dentro con la longitud.
  const montura = new THREE.Group(), cardan = new THREE.Group(), tierra = new THREE.Group();
  cardan.userData.suelto = tierra.userData.suelto = true;
  const piel = new THREE.MeshStandardMaterial({ map: mapa(1024, visitados), roughness: 0.62 });
  const horquilla = malla(new THREE.TorusGeometry(0.135, 0.006, 10, 48, Math.PI), mat("#27325e"));
  horquilla.rotation.z = Math.PI;
  const eje = [-1, 1].map((s) => malla(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 20), mat("#f2bb3a", { metalness: 0.55, roughness: 0.32 }), s * 0.129, 0, 0));
  for (const e of eje) e.rotation.z = Math.PI / 2;
  const bola = malla(new THREE.SphereGeometry(RADIO, 96, 64), piel);
  tierra.add(bola);
  cardan.add(tierra);
  montura.add(cardan, horquilla, ...eje);

  const mundo = {
    montura, paises, lon: 0, lat: 0,
    mirar(lon, lat) {
      mundo.lon = ((((lon + 180) % 360) + 360) % 360) - 180;
      mundo.lat = Math.min(Math.max(lat, -80), 80);
      tierra.rotation.y = -Math.PI / 2 - mundo.lon * GRADO;
      cardan.rotation.x = mundo.lat * GRADO;
    },
    // El mapa grande solo se pinta cuando alguien se acerca.
    afinar() {
      if (piel.map.image.width > 1024) return;
      piel.map.dispose();
      piel.map = mapa(4096, visitados);
    },
    // Dónde cae en la ventana el centro de un país, o null si está al otro lado del globo.
    enPantalla(p, camara) {
      const base = tierra.localToWorld(p.sitio.clone()), centro = tierra.getWorldPosition(new THREE.Vector3());
      if (base.clone().sub(centro).normalize().dot(camara.position.clone().sub(base).normalize()) < 0.05) return null;
      base.project(camara);
      return { x: ((base.x + 1) / 2) * innerWidth, y: ((1 - base.y) / 2) * innerHeight };
    },
    // Qué país visitado hay bajo un punto de la ventana. A los diminutos, como Andorra, se les da un margen.
    paisEn(x, y, camara, margen = 10) {
      const toque = (p) => { const s = mundo.enPantalla(p, camara); return s && Math.hypot(s.x - x, s.y - y) < margen; };
      const mini = paises.find((p) => p.mini && toque(p));
      if (mini) return mini;
      const rayo = new THREE.Raycaster();
      rayo.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camara);
      const uv = rayo.intersectObject(bola)[0]?.uv;
      return (uv && paises.find((p) => dentroDe(p.anillos, uv.x * 360 - 180, uv.y * 180 - 90))) ?? null;
    },
  };
  mundo.mirar(8, 34);
  return mundo;
}
