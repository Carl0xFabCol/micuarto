// La pantalla de carga: el dibujo del cuarto se llena de abajo arriba con lo que ya ha llegado.
const caja = document.getElementById("carga");
const CODIGO = 70; // hasta aquí cuenta la descarga del código; el resto lo va marcando main.js
let hecho = 0;

function pintar(n) {
  if (n <= hecho) return;
  hecho = n;
  caja.style.setProperty("--p", n + "%");
  caja.setAttribute("aria-valuenow", Math.round(n));
  caja.lastElementChild.textContent = Math.round(n) + " %";
}

// Marca el avance y deja que se vea antes de seguir con el trabajo pesado.
export function avance(n) {
  pintar(n);
  return new Promise((sigue) => (document.hidden ? sigue() : requestAnimationFrame(() => setTimeout(sigue))));
}

export function terminar() {
  pintar(100);
  caja.classList.add("lista");
  setTimeout(() => caja.remove(), 700);
}

const faltan = new Map([...document.querySelectorAll("link[rel=modulepreload]")].map((l) => [l.href, +(l.dataset.peso ?? 1)]));
const suma = () => [...faltan.values()].reduce((a, b) => a + b, 0);
const total = suma();
new PerformanceObserver((lista, yo) => {
  for (const e of lista.getEntries()) faltan.delete(e.name);
  pintar(CODIGO * (1 - suma() / total));
  if (!faltan.size) yo.disconnect();
}).observe({ type: "resource", buffered: true });
