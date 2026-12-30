// Lo que se lee en 3D: un tomo abierto con páginas que se pasan y la ficha que acompaña a cada papel de la pizarra.
import * as THREE from "three";
import { maquetar, ponerPie, pintarPagina, materialPapel, vestir, zonaEn } from "./papel.js";
import { texturaHalo } from "./texturas.js";
import { estudios, experiencia } from "./contenido.js";
import { t } from "./idioma.js";

const ANCHO = 500; // unidades de ancho de una página
const T = 0.007; // grosor de las tapas, como en estanteria.js
const parrafos = (texto) => [texto ?? []].flat().map((x) => ["parrafo", x]);

const CARPETAS = { estudios: [t("Estudios"), estudios], experiencia: [t("Experiencia laboral"), experiencia] };
export const abrirDocumento = (url) => Object.assign(document.createElement("a"), { href: url, target: "_blank", rel: "noopener" }).click();

function bloquesLibro(d) {
  return [
    ["titulo", d.titulo],
    ["autor", [d.autor, d.anio, d.paginas && t("{n} páginas", { n: d.paginas })].filter(Boolean).join(", ")],
    { dibujo: d.dibujo, color: d.color },
    "salto",
    ...parrafos(d.resumen),
    d.opinion && ["apartado", t("Qué me pareció")],
    ...parrafos(d.opinion),
  ];
}
function bloquesCarpeta(cual) {
  const [titulo, fichas] = CARPETAS[cual];
  // Hasta seis fichas se reparten entre las dos páginas; si hay más, van seguidas.
  const mitad = fichas.length > 3 && fichas.length <= 6 ? Math.ceil(fichas.length / 2) : -1;
  return [["titulo", titulo], ...fichas.flatMap((f, i) => [i === mitad && "salto", [
    ["ficha", f.titulo],
    ["dato", [f.lugar, f.fechas].filter(Boolean).join(", ")],
    f.detalle && ["dato", f.detalle],
    f.documento && ["enlace", t("Ver el documento"), () => abrirDocumento(f.documento)],
  ]])];
}

/* ---------- un tomo abierto ---------- */

// «suelta»: en un móvil se ve una sola página cada vez y el pie lleva los dos enlaces.
export function abrirTomo(tomo, { suelta, anterior, siguiente, pasar }) {
  const u = tomo.userData, carpeta = !u.libro;
  const w = u.fondo - T - 0.006, h = u.alto - 0.018, alto = Math.round((ANCHO * h) / w);
  const margen = carpeta ? 50 : 44;
  const bloques = carpeta ? bloquesCarpeta(u.accion) : bloquesLibro({ ...u.libro, color: u.color, dibujo: u.dibujo });
  // La letra más grande con la que el resumen cabe en una página; si no cabe con ninguna, sigue en la siguiente.
  const pruebas = (carpeta ? [1] : [1.18, 1.09, 1, 0.92]).map((talla) => maquetar(bloques, { ancho: ANCHO, alto, margen, arriba: 52, abajo: 84, talla }));
  const paginas = pruebas.find((p) => p.length <= 2) ?? pruebas[Math.min(2, pruebas.length - 1)];
  if (paginas.length % 2) paginas.push({ textos: [], zonas: [], dibujos: [] });
  const n = paginas.length;
  paginas.forEach((p, i) => {
    if (suelta || i % 2 === 0) {
      if (i > 0 && (suelta || i > 1)) ponerPie(p, -1, t("← Página anterior"), () => pasar(-1), ANCHO, alto, margen);
      else if (i === 0 && anterior) ponerPie(p, -1, t("← Libro anterior"), anterior, ANCHO, alto, margen);
    }
    if (suelta || i % 2 === 1) {
      if (i < n - 1) ponerPie(p, 1, t("Pasar página →"), () => pasar(1), ANCHO, alto, margen);
      else if (siguiente) ponerPie(p, 1, t("Libro siguiente →"), siguiente, ANCHO, alto, margen);
    }
  });

  const mapas = new Map();
  const mapa = (i) => {
    if (!mapas.has(i)) mapas.set(i, pintarPagina(paginas[i], ANCHO, alto, { lomo: i % 2 ? -1 : 1, anillas: carpeta }));
    return mapas.get(i);
  };

  const plana = (padre, x, y, z, giro) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), materialPapel());
    o.position.set(x, y, z);
    o.rotation.y = giro;
    padre.add(o);
    return o;
  };
  const x0 = u.grosor / 2 - T, z0 = u.fondo / 2 - T;
  const izq = plana(u.bisagra, -T - 0.0012, 0, -w / 2, -Math.PI / 2);
  const der = plana(tomo, x0 + 0.0002, 0, z0 - w / 2, Math.PI / 2);

  // La hoja que se dobla al pasar: dos caras que comparten los mismos vértices.
  const N = 24, cara = new THREE.PlaneGeometry(w, h, N, 1), dorso = cara.clone();
  dorso.setAttribute("position", cara.attributes.position);
  const uv = dorso.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  const hoja = new THREE.Group();
  // Al doblarse se oscurece donde se pone de canto.
  const sombreado = new THREE.BufferAttribute(new Float32Array(cara.attributes.position.count * 3), 3);
  cara.setAttribute("color", sombreado);
  dorso.setAttribute("color", sombreado);
  hoja.add(new THREE.Mesh(cara, materialPapel({ vertexColors: true })), new THREE.Mesh(dorso, materialPapel({ vertexColors: true, side: THREE.BackSide })));
  hoja.children.forEach((o) => ((o.frustumCulled = false), (o.raycast = () => {})));
  hoja.visible = false;
  tomo.add(hoja);

  function doblar(t) {
    const a = Math.PI * t, p = cara.attributes.position, curva = 1.1 * Math.sin(a);
    let X = 0, Z = 0;
    for (let i = 0; i <= N; i++) {
      const f = a + curva * (0.5 - i / N), luz = 0.72 + 0.28 * Math.abs(Math.cos(f));
      for (const fila of [0, 1]) p.setXYZ(i + fila * (N + 1), x0 + 0.0008 + X, fila ? -h / 2 : h / 2, z0 - Z), sombreado.setXYZ(i + fila * (N + 1), luz, luz, luz);
      X += (Math.sin(f) * w) / N;
      Z += (Math.cos(f) * w) / N;
    }
    p.needsUpdate = sombreado.needsUpdate = true;
  }

  const l = {
    tomo, suelta, w, n, pagina: 0,
    poner(i) {
      l.pagina = i;
      const s = i - (i % 2);
      hoja.visible = false;
      vestir(izq.material, mapa(s));
      vestir(der.material, mapa(s + 1));
    },
    // Prepara el paso entre dos dobles páginas; devuelve la función que lo mueve de 0 a 1.
    girar(hasta) {
      const de = l.pagina - (l.pagina % 2), a = hasta - (hasta % 2), s = Math.min(de, a), avanza = a > de;
      l.pagina = hasta;
      vestir(izq.material, mapa(s));
      vestir(der.material, mapa(s + 3));
      vestir(hoja.children[0].material, mapa(s + 1));
      vestir(hoja.children[1].material, mapa(s + 2));
      hoja.visible = true;
      return (t) => {
        doblar(avanza ? t : 1 - t);
        if (t === 1) l.poner(l.pagina);
      };
    },
    zona(objeto, uv) {
      const s = l.pagina - (l.pagina % 2), i = objeto === izq ? s : objeto === der ? s + 1 : -1;
      return i < 0 ? null : { lado: i % 2 ? 1 : -1, zona: zonaEn(paginas[i], uv, ANCHO, alto) };
    },
    cerrar() {
      for (const o of [izq, der, ...hoja.children]) o.removeFromParent(), o.geometry.dispose(), o.material.dispose();
      hoja.removeFromParent();
      mapas.forEach((m) => m.dispose());
    },
  };
  l.poner(suelta && !carpeta ? 1 : 0);
  return l;
}

/* ---------- la ficha de la pizarra ---------- */

// Una hoja que cuelga al lado del papel (debajo, en un móvil). «encaja» dice a qué tamaño se vería con un ancho dado.
export function crearFicha(p, hilos, { ir, verLibro, abajo, encaja }) {
  const bloques = [
    ["letrero", p.titulo],
    p.subtitulo && ["autor", p.subtitulo],
    ...parrafos(p.texto),
    verLibro && ["enlace", t("Leer «{libro}»", { libro: p.tituloLibro }), verLibro],
    hilos.length > 0 && ["apartado", t("Sigue el hilo")],
    ...hilos.map((h) => [["enlace", h.pieza.titulo, () => ir(h.pieza.id)], ["motivo", h.motivo, () => ir(h.pieza.id)]]),
    p.credito && ["credito", p.credito],
  ];
  const probar = (ancho) => {
    const [pagina] = maquetar(bloques, { ancho, margen: 36 }), alto = Math.round(pagina.fin + 26);
    const lado = abajo ? Math.max(p.w / 100, 0.3) : Math.max(0.34, (p.w / 100) * 0.85);
    const m = { pagina, ancho, alto, w: lado, h: (lado * alto) / ancho };
    return { ...m, talla: encaja(m) };
  };
  const { pagina, ancho, alto, w, h } = (abajo ? [440] : [460, 540, 640, 760]).map(probar).reduce((a, b) => (b.talla > a.talla ? b : a));
  const mapa = pintarPagina(pagina, ancho, alto, { papel: "#fbf6ea" });
  const grupo = new THREE.Group();
  const material = materialPapel();
  vestir(material, mapa);
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.35, h * 1.25), new THREE.MeshBasicMaterial({ map: texturaHalo("rgba(50,24,6,A)", 0.75), transparent: true, depthWrite: false }));
  sombra.position.set(0.008, -0.012, -0.004);
  sombra.raycast = () => {};
  const clavo = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 14, 10), new THREE.MeshStandardMaterial({ color: "#e0402a", roughness: 0.3 }));
  clavo.position.set(0, h / 2 - 0.016, 0.006);
  clavo.raycast = () => {};
  grupo.add(sombra, hoja, clavo);
  return {
    id: p.id, grupo, w, h, ancho, abajo,
    zona: (objeto, uv) => (objeto === hoja ? { zona: zonaEn(pagina, uv, ancho, alto) } : null),
    cerrar() {
      grupo.removeFromParent();
      grupo.children.forEach((o) => (o.geometry.dispose(), o.material.map?.dispose(), o.material.dispose()));
    },
  };
}
