// El idioma de la página. Lo elige el script del final de index.html, que lo deja en <html lang>.
// En inglés, además, bajan las traducciones de contenido/en/; lo que no esté traducido sale en español.
const ARCHIVOS = ["interfaz", "perfil", "proyectos", "libros", "estudios", "experiencia", "viajes", "pizarra"];

export const idioma = document.documentElement.lang === "en" ? "en" : "es";
export const en = idioma === "en"
  ? Object.fromEntries(await Promise.all(ARCHIVOS.map(async (n) => [n, await import(`../contenido/en/${n}.js`)])))
  : null;

// Un texto de la página, escrito en español en el código. «datos» rellena lo que va entre llaves.
export const t = (texto, datos = {}) => (en?.interfaz.default[texto] ?? texto).replace(/\{(\w+)\}/g, (todo, k) => datos[k] ?? todo);
export const enumerar = (lista) => new Intl.ListFormat(idioma).format(lista);
