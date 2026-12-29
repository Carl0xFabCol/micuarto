// La hora de Madrid y dónde están el sol y la luna a cada hora.
const GRADO = Math.PI / 180;
const LAT = 40.4168, LON = -3.7038;

const reloj = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
export function horaMadrid(d = new Date()) {
  const [h, m, s] = reloj.format(d).split(":").map(Number);
  return h + m / 60 + s / 3600;
}

export function escribirHora(h) {
  const m = Math.floor(h * 60 + 0.01) % 1440;
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}

// Amanecer y ocaso de hoy en Madrid, en hora local.
export function solDeHoy(d = new Date()) {
  const n = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  const b = (360 / 365) * (n - 81) * GRADO;
  const ecuacion = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b); // minutos
  const inclinacion = 23.44 * Math.sin(b) * GRADO;
  const medio = Math.acos((Math.sin(-0.833 * GRADO) - Math.sin(LAT * GRADO) * Math.sin(inclinacion)) / (Math.cos(LAT * GRADO) * Math.cos(inclinacion))) / GRADO / 15;
  const desfase = Math.round(((horaMadrid(d) - (d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600) + 36) % 24) - 12);
  const mediodia = 12 - LON / 15 - ecuacion / 60 + desfase;
  return { amanecer: mediodia - medio, ocaso: mediodia + medio };
}

const entre = (x, a, b) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };

// Las horas de salida y puesta son las reales; el recorrido por el cielo está adaptado para que siempre dé en la ventana.
//   noche   0 de día, 1 de noche        dorado   1 al amanecer y al atardecer
//   p, alto dónde va el astro: p de 0 (sale) a 1 (se pone), alto de 0 a 1
export function cieloA(hora, { amanecer, ocaso }) {
  const h = ((hora % 24) + 24) % 24;
  const deDia = h >= amanecer && h < ocaso;
  const largo = deDia ? ocaso - amanecer : 24 - ocaso + amanecer;
  const p = (deDia ? h - amanecer : (h - ocaso + 24) % 24) / largo;
  const alto = Math.sin(p * Math.PI), s = deDia ? alto : -alto;
  return {
    deDia, p, alto,
    noche: 1 - entre(s, -0.24, 0.16),
    dorado: Math.exp(-(((s - 0.08) / 0.24) ** 2)),
    fuerza: deDia ? entre(alto, 0, 0.16) : entre(alto, 0.05, 0.3),
    azimut: (-62 + 76 * p) * GRADO,      // negativo: entra desde la izquierda de la ventana
    elevacion: (17 + 33 * alto) * GRADO,
  };
}
