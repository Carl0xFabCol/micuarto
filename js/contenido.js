// Lo que se escribe en contenido/, ya en el idioma de la página. El resto del código lo lee de aquí.
import { en } from "./idioma.js";
import { perfil as perfilEs } from "../contenido/perfil.js";
import { proyectos as proyectosEs } from "../contenido/proyectos.js";
import { libros as librosEs } from "../contenido/libros.js";
import { estudios as estudiosEs } from "../contenido/estudios.js";
import { experiencia as experienciaEs } from "../contenido/experiencia.js";
import { viajes as viajesEs } from "../contenido/viajes.js";
import { piezas as piezasEs, hilos as hilosEs } from "../contenido/pizarra.js";

// «clave» guarda el valor en español: con él se forman las direcciones y el tamaño de cada libro, iguales en los dos idiomas.
const traducir = (lista, textos, campo) => lista.map((x) => ({ ...x, ...textos?.[x[campo]], clave: x[campo] }));

export const perfil = { ...perfilEs, ...en?.perfil.default };
export const proyectos = proyectosEs.map((p) => {
  const { enlaces = [], ...textos } = en?.proyectos.default[p.titulo] ?? {};
  return { ...p, ...textos, enlaces: p.enlaces?.map((e, i) => ({ ...e, texto: enlaces[i] ?? e.texto })) };
});
export const libros = traducir(librosEs, en?.libros.default, "titulo");
export const estudios = traducir(estudiosEs, en?.estudios.default, "titulo");
export const experiencia = traducir(experienciaEs, en?.experiencia.default, "lugar");
export const viajes = viajesEs.map((v) => ({ clave: v, nombre: en?.viajes.default[v] ?? v }));
export const piezas = traducir(piezasEs, en?.pizarra.piezas, "id").map((p) => ({ ...p, tituloLibro: libros.find((l) => l.clave === p.libro)?.titulo ?? p.libro }));
export const hilos = hilosEs.map(([de, hasta, motivo]) => [de, hasta, en?.pizarra.hilos[motivo] ?? motivo]);
