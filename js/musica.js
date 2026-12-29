// El tocadiscos. Suena el archivo de contenido/musica.js si lo hay y, si no, el vídeo oficial de YouTube.
import { el } from "./ordenador.js";
import { musica } from "../contenido/musica.js";

const YT = "https://www.youtube-nocookie.com";

// «alCambiar» recibe true mientras suena de verdad.
export function crearMusica(raiz, alCambiar) {
  let puesta = null; // lo que hay que hacer para quitar el disco
  let sonando = false;
  const estado = (si) => si !== sonando && alCambiar((sonando = si));
  const enlace = "https://www.youtube.com/watch?v=" + musica.youtube;

  function tarjeta(medio, nota) {
    raiz.hidden = false;
    raiz.replaceChildren(...[medio, el("div", {},
      el("p", { role: "status" }, el("strong", {}, musica.titulo), el("span", {}, nota ?? musica.artista)),
      nota && musica.youtube && el("a", { class: "boton", href: enlace, target: "_blank", rel: "noopener" }, "Abrir en YouTube"),
      el("button", { class: "boton", onclick: parar }, nota ? "Cerrar" : "Parar"))].filter(Boolean));
  }

  function conArchivo() {
    const audio = new Audio(musica.archivo);
    audio.loop = true;
    audio.onplaying = () => estado(true);
    audio.onpause = () => estado(false);
    const falla = () => puesta === quitar && (parar(), musica.youtube ? conYoutube() : fallo("No se ha podido reproducir el archivo."));
    const quitar = () => ((audio.onerror = null), audio.pause());
    audio.onerror = falla;
    puesta = quitar;
    tarjeta(null);
    audio.play().catch(falla);
  }

  function conYoutube() {
    const marco = el("iframe", {
      title: `${musica.titulo}, de ${musica.artista}, en YouTube`, allow: "autoplay; encrypted-media", referrerpolicy: "strict-origin-when-cross-origin",
      src: `${YT}/embed/${musica.youtube}?${new URLSearchParams({ autoplay: 1, enablejsapi: 1, playsinline: 1, rel: 0, origin: location.origin })}`,
    });
    let responde = false;
    const oir = (e) => {
      if (e.source !== marco.contentWindow || e.origin !== YT) return;
      let d;
      try { d = JSON.parse(e.data); } catch { return; }
      responde = true;
      if (d.event === "onError") return fallo("YouTube no deja reproducirla aquí.");
      const s = d.info?.playerState;
      if (s === 0) return parar();
      if (s != null) estado(s === 1);
    };
    // Algunas páginas (la vista privada de claude.ai) prohíben incrustar otros sitios.
    const prohibido = (e) => e.blockedURI.includes("youtube") && fallo("Esta página no permite incrustar YouTube.");
    marco.addEventListener("load", () => marco.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), YT));
    addEventListener("message", oir);
    document.addEventListener("securitypolicyviolation", prohibido);
    const plazo = setTimeout(() => responde || fallo("YouTube no responde."), 9000);
    puesta = () => {
      clearTimeout(plazo);
      removeEventListener("message", oir);
      document.removeEventListener("securitypolicyviolation", prohibido);
      marco.remove();
    };
    tarjeta(marco);
  }

  function fallo(nota) {
    parar();
    puesta = () => {};
    tarjeta(null, nota);
  }
  function parar() {
    const quitar = puesta;
    puesta = null;
    quitar?.();
    raiz.hidden = true;
    raiz.replaceChildren();
    estado(false);
  }
  return { alternar: () => (puesta ? parar() : musica.archivo ? conArchivo() : conYoutube()) };
}
