// El tocadiscos. De cada disco de contenido/musica.js suena su archivo, si lo tiene, y si no el vídeo oficial de YouTube, que no se ve.
// En pantalla solo quedan la onda de la canción, la pausa y el botón de quitar el disco.
import { el } from "./ordenador.js";
import { azar } from "./texturas.js";
import { t } from "./idioma.js";

const YT = "https://www.youtube-nocookie.com";
const BARRAS = 32;
const TRAZOS = { pausa: "M8.5 5.5v13M15.5 5.5v13", sigue: "M8 5.2v13.6L18.5 12z", quitar: "M6 6l12 12M18 6 6 18" };

// YouTube no deja leer el sonido, así que con él la onda es un dibujo fijo; lo que avanza sí es la canción.
function ondaDibujada() {
  const r = azar(23);
  return Array.from({ length: BARRAS }, (_, i) => {
    const t = i / (BARRAS - 1), cuerpo = Math.min(1, 0.35 + t * 3, 0.3 + (1 - t) * 4) * (Math.abs(t - 0.56) < 0.07 ? 0.5 : 1);
    return cuerpo * (0.5 + 0.5 * r());
  });
}

// Con un archivo propio se mide de verdad: el volumen de cada tramo.
async function ondaMedida(ruta) {
  const datos = await (await fetch(ruta)).arrayBuffer();
  const muestras = (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(datos)).getChannelData(0);
  const tramo = Math.floor(muestras.length / BARRAS), paso = Math.max(1, Math.floor(tramo / 4000));
  const v = Array.from({ length: BARRAS }, (_, i) => {
    let s = 0, n = 0;
    for (let j = i * tramo; j < (i + 1) * tramo; j += paso, n++) s += muestras[j] ** 2;
    return Math.sqrt(s / n);
  });
  const tope = Math.max(...v) || 1;
  return v.map((x) => Math.max(0.12, x / tope));
}

// aguja()      baja el brazo cuando el disco ya está en el plato y avisa al terminar. Mientras, la canción carga en silencio.
// alCambiar()  recibe true mientras suena de verdad.
// alQuitar()   el disco se ha quitado o se ha acabado.
export function crearMusica(raiz, { aguja, alCambiar, alQuitar }) {
  let musica = null; // los datos del disco puesto
  let puesta = null; // lo que lo hace sonar: { tocar, pausar, quitar, empezar }
  let sonando = false;
  let quiere = false; // lo último que se ha pedido: que suene o que se pare
  let boton, barras = [];

  const ver = (si) => ((raiz.hidden = !si), (raiz.inert = !si));
  function estado(si) {
    raiz.classList.toggle("suena", si);
    if (si !== sonando) alCambiar((sonando = si));
  }
  function pedir(si) {
    quiere = si;
    raiz.classList.toggle("cargando", si && !puesta.bajada);
    if (!si && !sonando) alCambiar(false); // parada antes de sonar: el plato tampoco gira
    boton.setAttribute("aria-label", (boton.title = t(si ? "Pausar" : "Reanudar")));
    boton.firstElementChild.firstElementChild.setAttribute("d", TRAZOS[si ? "pausa" : "sigue"]);
  }
  const alternarPausa = () => (pedir(!quiere), quiere ? puesta.tocar() : puesta.pausar());
  const avanza = (seg, total) => total > 0 && puesta?.bajada && barras.forEach((b, i) => b.classList.toggle("pasada", (i + 0.5) / BARRAS <= seg / total));
  const medir = (onda) => barras.forEach((b, i) => b.style.setProperty("--a", onda[i].toFixed(3)));

  // La canción ya corre. La primera vez, muda: se oye desde el principio en cuanto la aguja toca el disco.
  async function corre(disco) {
    if (disco.bajada) return estado(true);
    if (disco.bajando) return;
    disco.bajando = true;
    await aguja();
    if (puesta !== disco) return;
    disco.bajada = true;
    disco.empezar();
    sonando = !quiere; // si se ha pausado mientras bajaba, hay que volver a levantarla
    pedir(quiere);
    estado(quiere);
  }

  function redondo(trazo, nombre, onclick) {
    const b = el("button", { class: "redondo", title: nombre, "aria-label": nombre, onclick });
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${trazo}"/></svg>`;
    return b;
  }

  function tarjeta(medio) {
    barras = Array.from({ length: BARRAS }, (_, i) => el("i", { style: `--n:${(i * 7) % 11};--i:${i}` }));
    medir(ondaDibujada());
    boton = redondo(TRAZOS.pausa, t("Pausar"), alternarPausa);
    raiz.className = "";
    raiz.replaceChildren(...[medio, el("div", { class: "onda", role: "img", "aria-label": t("{titulo}, de {artista}", musica) }, barras), boton, redondo(TRAZOS.quitar, t("Quitar el disco"), parar)].filter(Boolean));
    ver(true);
    pedir(true);
  }

  function conArchivo() {
    const audio = new Audio(musica.archivo);
    const falla = () => puesta === disco && (cortar(), musica.youtube ? conYoutube() : fallo(t("No se ha podido reproducir el archivo.")));
    const tocar = () => audio.play().catch((e) => puesta === disco && (e.name === "NotAllowedError" ? pedir(false) : e.name !== "AbortError" && falla()));
    const disco = (puesta = {
      tocar, pausar: () => audio.pause(), quitar: () => ((audio.onerror = null), audio.pause()),
      empezar: () => ((audio.currentTime = 0), (audio.volume = 1)),
    });
    audio.loop = true;
    audio.volume = 0;
    audio.onplaying = () => puesta === disco && (pedir(true), corre(disco));
    audio.onpause = () => puesta === disco && (pedir(false), estado(false));
    audio.ontimeupdate = () => puesta === disco && avanza(audio.currentTime, audio.duration);
    audio.onerror = falla;
    tarjeta(null);
    ondaMedida(musica.archivo).then((onda) => puesta === disco && medir(onda), () => {});
    tocar();
  }

  function conYoutube() {
    const marco = el("iframe", {
      title: t("Reproductor"), "aria-hidden": "true", tabindex: "-1", allow: "autoplay; encrypted-media", referrerpolicy: "strict-origin-when-cross-origin",
      src: `${YT}/embed/${musica.youtube}?${new URLSearchParams({ autoplay: 1, controls: 0, enablejsapi: 1, playsinline: 1, rel: 0, origin: location.origin })}`,
    });
    let responde = false, arranco = false, total = 0;
    const enviar = (d) => marco.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: "widget", ...d }), YT);
    const orden = (func, ...args) => enviar({ event: "command", func, args });
    const oir = (e) => {
      if (e.source !== marco.contentWindow || e.origin !== YT) return;
      let d;
      try { d = JSON.parse(e.data); } catch { return; }
      if (!responde && !disco.bajada) orden("setVolume", 0);
      responde = true;
      if (d.event === "onError") return fallo(t("YouTube no deja reproducirla aquí."));
      total = d.info?.duration || total;
      if (d.info?.currentTime != null) avanza(d.info.currentTime, total);
      const s = d.info?.playerState;
      if (s === 0) return parar();
      if (s === 1) {
        if (!arranco && !quiere) orden("pauseVideo"); // se pidió la pausa mientras cargaba
        else pedir(true), corre(disco);
        arranco = true;
      }
      if (s === 2) pedir(false), estado(false);
    };
    // Algunas páginas (la vista privada de claude.ai) prohíben incrustar otros sitios.
    const prohibido = (e) => e.blockedURI.includes("youtube") && fallo(t("Esta página no permite incrustar YouTube."));
    marco.addEventListener("load", () => enviar({ event: "listening" }));
    addEventListener("message", oir);
    document.addEventListener("securitypolicyviolation", prohibido);
    // Si contesta pero no arranca, el navegador ha frenado la reproducción automática: queda en pausa.
    const plazo = setTimeout(() => (responde ? arranco || pedir(false) : fallo(t("YouTube no responde."))), 15000);
    const disco = (puesta = {
      tocar: () => orden("playVideo"),
      pausar: () => orden("pauseVideo"),
      empezar: () => (orden("seekTo", 0, true), orden("setVolume", 100)),
      quitar() {
        clearTimeout(plazo);
        removeEventListener("message", oir);
        document.removeEventListener("securitypolicyviolation", prohibido);
        marco.remove();
      },
    });
    tarjeta(marco);
  }

  // El disco se queda en el plato, parado, hasta que se cierra el aviso.
  function fallo(nota) {
    cortar();
    puesta = { quitar() {} };
    alCambiar(false);
    raiz.className = "fallo";
    raiz.replaceChildren(...[el("p", { role: "status" }, nota),
      musica.youtube && el("a", { class: "boton", href: "https://www.youtube.com/watch?v=" + musica.youtube, target: "_blank", rel: "noopener" }, t("Abrir en YouTube")),
      el("button", { class: "boton", onclick: parar }, t("Cerrar"))].filter(Boolean));
    ver(true);
  }
  function cortar() {
    const disco = puesta;
    puesta = null;
    quiere = false;
    disco?.quitar();
    ver(false); // lo que hay dentro se queda mientras se desvanece
    estado(false);
  }
  function parar() {
    cortar();
    alQuitar();
  }
  return {
    parar,
    enMarcha: () => quiere,
    // Se llama al elegir el disco: la canción empieza a cargar mientras el vinilo va hacia el plato.
    poner(datos) {
      cortar();
      musica = datos;
      musica.archivo ? conArchivo() : conYoutube();
    },
    // Tocar el tocadiscos quita el disco si suena y lo reanuda si está en pausa.
    alternar: () => (puesta.tocar && !quiere ? alternarPausa() : parar()),
  };
}
