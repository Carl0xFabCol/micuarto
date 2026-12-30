// Baja la resolución del 3D si el equipo no llega a moverlo con soltura.
const MUESTRAS = 40; // fotogramas seguidos que se miden antes de decidir
const LENTO = 24; // milisegundos por fotograma: menos de unas 42 imágenes por segundo
const PASOS = [1.5, 1.25];

// «poner» cambia la densidad de píxeles. Llama a lo que devuelve en cada vuelta del bucle, diciendo si toca pintar.
export function crearNitidez(maxima, poner) {
  const pasos = [maxima, ...PASOS.filter((p) => p < maxima)];
  let i = 0, antes = 0, seguia = false, medidas = [], previa = null, fin = pasos.length < 2;
  return (ahora, pinta) => {
    if (fin) return;
    const ms = ahora - antes;
    // Solo valen los fotogramas seguidos; los parones sueltos (otra pestaña, una carga) no dicen nada del equipo.
    if (pinta && seguia && ms < 400) medidas.push(ms);
    antes = ahora;
    seguia = pinta;
    if (medidas.length < MUESTRAS) return;
    const media = medidas.sort((a, b) => a - b)[MUESTRAS >> 1];
    medidas = [];
    if (previa && media > previa * 0.9) {
      // Bajar no ha servido: el límite no son los píxeles (por ejemplo, un móvil ahorrando batería).
      poner(pasos[--i]);
      fin = true;
    } else if (media > LENTO && i < pasos.length - 1) {
      previa = media;
      poner(pasos[++i]);
    } else if (previa) fin = true;
  };
}
