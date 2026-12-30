// El juego del ordenador.
import { el } from "./ordenador.js";
import { t } from "./idioma.js";

const COLS = 20, FILAS = 14, L = 32;
const TECLAS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
const leer = () => { try { return Number(localStorage.getItem("cuarto-record")) || 0; } catch { return 0; } };
const guardar = (n) => { try { localStorage.setItem("cuarto-record", n); } catch { /* sin almacenamiento */ } };

export function crearSerpiente() {
  const c = el("canvas", { width: COLS * L, height: FILAS * L, "aria-label": t("Tablero de juego") });
  const ctx = c.getContext("2d");
  const marcador = el("p", { class: "marcador", role: "status" });
  const boton = el("button", { class: "boton", onclick: () => (jugando ? pausar() : jugar()) }, t("Jugar"));
  const cruceta = el("div", { class: "cruceta" }, [["Arriba", "ArrowUp"], ["Izquierda", "ArrowLeft"], ["Abajo", "ArrowDown"], ["Derecha", "ArrowRight"]].map(([n, k]) => el("button", { "aria-label": t(n), "data-t": k, onpointerdown: () => girar(TECLAS[k]) })));
  const nodo = el("div", { class: "juego", tabindex: "0", onkeydown: tecla }, c, el("div", { class: "mandos" }, marcador, boton), cruceta);
  let serp, dir, cola, manzana, puntos, record = leer(), jugando = false, muerta, reloj;

  function nueva() {
    serp = [[6, 7], [5, 7], [4, 7], [3, 7]];
    dir = [1, 0];
    cola = [];
    puntos = 0;
    muerta = false;
    poner();
  }
  function poner() {
    do manzana = [Math.floor(Math.random() * COLS), Math.floor(Math.random() * FILAS)];
    while (serp.some(([x, y]) => x === manzana[0] && y === manzana[1]));
  }
  function girar(d) {
    const ult = cola.at(-1) ?? dir;
    if (d[0] !== -ult[0] || d[1] !== -ult[1]) cola.push(d);
    if (!jugando && !muerta) jugar();
  }
  function tecla(e) {
    const d = TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (d) girar(d);
    else if (e.key === " " && e.target !== boton) jugando ? pausar() : jugar();
    else return;
    e.preventDefault();
  }
  function paso() {
    dir = cola.shift() ?? dir;
    const [x, y] = [serp[0][0] + dir[0], serp[0][1] + dir[1]];
    if (x < 0 || y < 0 || x >= COLS || y >= FILAS || serp.slice(0, -1).some(([a, b]) => a === x && b === y)) {
      muerta = true;
      pausar();
      return;
    }
    serp.unshift([x, y]);
    if (x === manzana[0] && y === manzana[1]) {
      puntos++;
      if (puntos > record) guardar((record = puntos));
      poner();
    } else serp.pop();
    pintar();
    reloj = setTimeout(paso, Math.max(70, 150 - puntos * 3));
  }
  function jugar() {
    if (muerta) nueva();
    clearTimeout(reloj);
    jugando = true;
    nodo.focus({ preventScroll: true });
    pintar();
    reloj = setTimeout(paso, 150);
  }
  function pausar() {
    clearTimeout(reloj);
    jugando = false;
    pintar();
  }
  function pintar() {
    for (let i = 0; i < COLS * FILAS; i++) {
      const x = i % COLS, y = Math.floor(i / COLS);
      ctx.fillStyle = (x + y) % 2 ? "#2d5a4c" : "#315f51";
      ctx.fillRect(x * L, y * L, L, L);
    }
    ctx.fillStyle = "#ef6a4f";
    ctx.beginPath();
    ctx.arc((manzana[0] + 0.5) * L, (manzana[1] + 0.5) * L, L * 0.36, 0, 7);
    ctx.fill();
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = muerta ? "#b9c4bd" : "#8fd68a";
    ctx.lineWidth = L * 0.72;
    ctx.beginPath();
    serp.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"]((x + 0.5) * L, (y + 0.5) * L));
    ctx.stroke();
    ctx.fillStyle = "#16302a";
    const [hx, hy] = serp[0];
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc((hx + 0.5 + dir[0] * 0.12 + dir[1] * 0.17 * s) * L, (hy + 0.5 + dir[1] * 0.12 + dir[0] * 0.17 * s) * L, L * 0.08, 0, 7);
      ctx.fill();
    }
    marcador.textContent = (muerta ? t("Te has chocado. ") : "") + t("Manzanas: {puntos}. Récord: {record}.", { puntos, record });
    boton.textContent = t(jugando ? "Pausa" : muerta ? "Otra partida" : puntos || serp[0][0] !== 6 ? "Seguir" : "Jugar");
  }

  let toque;
  c.addEventListener("pointerdown", (e) => (toque = [e.clientX, e.clientY]));
  c.addEventListener("pointerup", (e) => {
    if (!toque) return;
    const dx = e.clientX - toque[0], dy = e.clientY - toque[1];
    toque = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) girar(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
  });
  nueva();
  pintar();
  return { nodo, pausar, iniciar: () => nodo.focus({ preventScroll: true }) };
}
