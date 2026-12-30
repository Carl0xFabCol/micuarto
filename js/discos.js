// Los discos de la balda del tocadiscos: sus fundas y el camino que hace cada vinilo hasta el plato.
import * as THREE from "three";
import { mat, malla, caja } from "./habitacion.js";
import { t } from "./idioma.js";
import { textura, TIPO, dibujar, partir, tintaSobre } from "./texturas.js";

const LADO = 0.27, CANTO = 0.008, GIRO = 0.75; // en la balda, las fundas miran un poco hacia el tocadiscos
const PLATO = new THREE.Vector3(-0.03, 0.12, 0); // dónde se posa el vinilo, desde el tocadiscos
const { smoothstep, lerp } = THREE.MathUtils;

const texturaFunda = ({ titulo, artista, color, dibujo }) => textura(400, 400, (ctx, w) => {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, w);
  dibujar(ctx, dibujo, 24, 150, w - 48, w - 174, color);
  ctx.fillStyle = tintaSobre(color);
  ctx.textBaseline = "alphabetic";
  // El título va a la izquierda, que es lo que la funda siguiente deja ver.
  let cuerpo = 62, lineas;
  do {
    cuerpo -= 4;
    ctx.font = `700 ${cuerpo}px ${TIPO}`;
    lineas = partir(ctx, titulo, 200);
  } while (cuerpo > 26 && (lineas.length > 2 || lineas.some((l) => ctx.measureText(l).width > 200)));
  lineas.forEach((l, i) => ctx.fillText(l, 26, 24 + cuerpo * 0.75 + i * cuerpo * 0.95));
  ctx.font = `500 27px ${TIPO}`;
  ctx.fillText(artista, 26, 24 + cuerpo * 0.75 + (lineas.length - 1) * cuerpo * 0.95 + 34, 270);
});

// Surcos, un reflejo que delata el giro y la galleta con el título.
const texturaVinilo = ({ titulo, artista, color }) => textura(512, 512, (ctx, w) => {
  const c = w / 2, circulo = (r, color) => (ctx.beginPath(), ctx.arc(c, c, r, 0, 7), (ctx.fillStyle = color), ctx.fill());
  circulo(c, "#1b2140");
  ctx.lineWidth = 1.5;
  for (let r = 92; r < c - 4; r += 5) ctx.beginPath(), (ctx.strokeStyle = r % 35 < 5 ? "#11152c" : "#2c3563"), ctx.arc(c, c, r, 0, 7), ctx.stroke();
  for (const a of [0.5, 0.5 + Math.PI]) ctx.beginPath(), (ctx.fillStyle = "rgba(180,195,255,.2)"), ctx.moveTo(c, c), ctx.arc(c, c, c - 4, a, a + 0.42), ctx.fill();
  circulo(84, color);
  ctx.fillStyle = tintaSobre(color);
  ctx.textAlign = "center";
  ctx.font = `700 22px ${TIPO}`;
  ctx.fillText(titulo, c, c - 24, 146);
  ctx.font = `500 20px ${TIPO}`;
  ctx.fillText(artista, c, c + 42, 130);
  circulo(8, "#f7f5ff");
});

// «desde» y «hasta» acotan el hueco de la balda; «tocadiscos» es el mueble al que van los vinilos, ya colocado.
export function crearDiscos(lista, { desde, hasta, suelo, tocadiscos }) {
  const media = (LADO * Math.cos(GIRO)) / 2, x0 = desde + media + 0.015, x1 = hasta - media - 0.015;
  const paso = Math.min(0.14, (x1 - x0) / Math.max(lista.length - 1, 1)), sobra = (x1 - x0 - paso * (lista.length - 1)) / 2;
  const base = caja(hasta - desde, 0.022, 0.2, "#c9854a", (desde + hasta) / 2, suelo + 0.011, -0.01, 0.006);

  const discos = lista.map((datos, i) => {
    const funda = new THREE.Group(), canto = mat("#f3ecdc");
    const portada = new THREE.MeshStandardMaterial({ map: texturaFunda(datos), roughness: 0.6 });
    funda.add(malla(new THREE.BoxGeometry(LADO, LADO, CANTO), [canto, canto, canto, canto, portada, mat(datos.color)]));
    const nombre = t("{titulo}, de {artista}", datos);
    Object.assign(funda.userData, { accion: "disco", nombre, cual: i });
    const d = { datos, funda, nombre, vinilo: null, u: 0, asoma: 0, vuelta: 0, x: x0 + sobra + i * paso };
    colocar(d);
    return d;
  });

  // El vinilo no existe hasta que se elige su disco.
  function crearVinilo(d) {
    const borde = mat("#1f2747");
    d.vinilo = malla(new THREE.CylinderGeometry(0.125, 0.125, 0.005, 64), [borde, new THREE.MeshStandardMaterial({ map: texturaVinilo(d.datos), roughness: 0.42 }), borde]);
    tocadiscos.add(d.vinilo);
  }

  // u va de 0, el disco guardado, a 1, el vinilo en el plato. El camino de vuelta es el mismo al revés.
  function colocar(d) {
    const { u, funda } = d;
    const sale = smoothstep(u, 0, 0.24), fuera = sale * (1 - smoothstep(u, 0.5, 0.76));
    const y = suelo + 0.012 + LADO / 2;
    const sitio = (s) => [d.x + 0.02 * s, y + 0.03 * s + 0.035 * d.asoma, 0.01 + 0.35 * s + 0.03 * d.asoma];
    funda.position.set(...sitio(fuera));
    funda.rotation.y = GIRO * (1 - fuera);
    if (!u && !d.vinilo) return;
    if (!d.vinilo) crearVinilo(d);
    const v = d.vinilo;
    v.visible = u > 0.24; // antes va dentro de la funda
    // Sale de la funda hacia la derecha, viaja tumbándose hasta delante del plato, entra en la balda y baja.
    const viaja = smoothstep(u, 0.4, 0.76), entra = smoothstep(u, 0.7, 0.92), baja = smoothstep(u, 0.88, 1);
    v.position.set(...sitio(sale)).sub(tocadiscos.position);
    v.position.x += 0.26 * smoothstep(u, 0.24, 0.46);
    v.position.lerp(new THREE.Vector3(PLATO.x, PLATO.y + 0.08, 0.36), viaja);
    v.position.y += 0.05 * Math.sin(Math.PI * viaja);
    v.position.z = lerp(v.position.z, PLATO.z, entra);
    v.position.y = lerp(v.position.y, PLATO.y, baja);
    v.rotation.set((Math.PI / 2) * (1 - smoothstep(u, 0.44, 0.72)), Math.PI / 2 + d.vuelta * smoothstep(u, 0.5, 1), 0); // con π/2, la galleta sale derecha
  }

  function girar(d, angulo) {
    d.vuelta = (d.vuelta - angulo) % (2 * Math.PI);
    d.vinilo.rotation.y = Math.PI / 2 + d.vuelta;
  }

  return { discos, base, colocar, girar };
}
