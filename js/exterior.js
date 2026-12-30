// Lo que hay al otro lado de la ventana: un pueblo en miniatura con volumen de verdad, que solo se dibuja por el hueco.
// Son dos dibujos por fotograma: el cristal (pinta el cielo y marca el hueco en la plantilla) y el pueblo entero en una malla.
import * as THREE from "three";
import { azar } from "./texturas.js";

const MARCA = 200; // marca del hueco en el búfer de plantilla
const SUELO = -1.25; // altura del suelo del pueblo respecto al centro de la ventana
const FONDO = 52;

/* ---------- geometría ---------- */

const COLORES = new Map(); // leer un color escrito como texto es lento y aquí se repiten miles de veces
const rgb = (c) => COLORES.get(c) ?? COLORES.set(c, new THREE.Color(c).toArray()).get(c);
const LISA = [0, 0, -1];

function taller() {
  let cabe = 1 << 18, n = 0; // vértices
  let pos, nor, col, cel;
  const crecer = () => ([pos, nor, col, cel] = [pos, nor, col, cel].map((viejo) => {
    const nuevo = new Float32Array(cabe * 3);
    if (viejo) nuevo.set(viejo);
    return nuevo;
  }));
  crecer();
  // «celda» lleva la rejilla de ventanas de una fachada, una por vértice; [0, 0, -1] es una superficie lisa y [0, 0, -2], una nube.
  const tri = (ax, ay, az, bx, by, bz, cx, cy, cz, c, k0, k1, k2) => {
    if (n + 3 > cabe) (cabe *= 2), crecer();
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    (nx *= l), (ny *= l), (nz *= l);
    let i = n * 3;
    n += 3;
    pos[i] = ax, pos[i + 1] = ay, pos[i + 2] = az, pos[i + 3] = bx, pos[i + 4] = by, pos[i + 5] = bz, pos[i + 6] = cx, pos[i + 7] = cy, pos[i + 8] = cz;
    for (const k of [k0, k1, k2]) {
      nor[i] = nx, nor[i + 1] = ny, nor[i + 2] = nz;
      col[i] = c[0], col[i + 1] = c[1], col[i + 2] = c[2];
      cel[i] = k[0], cel[i + 1] = k[1], cel[i + 2] = k[2];
      i += 3;
    }
  };
  const triangulo = (p, q, r, c, k0 = LISA, k1 = LISA, k2 = LISA) => tri(p.x, p.y, p.z, q.x, q.y, q.z, r.x, r.y, r.z, rgb(c), k0, k1, k2);
  const cara = (p, q, r, s, c, k = [LISA, LISA, LISA, LISA]) => {
    triangulo(p, q, r, c, k[0], k[1], k[2]);
    triangulo(p, r, s, c, k[0], k[2], k[3]);
  };
  const planas = new Map(); // geometrías ya pasadas a triángulos sueltos
  return {
    cara, triangulo,
    suelta(geo, m, c, tipo = -1) {
      if (!planas.has(geo)) planas.set(geo, (geo.index ? geo.toNonIndexed() : geo).attributes.position.array);
      const p = planas.get(geo), e = m.elements, k = [0, 0, tipo], color = rgb(c), v = [];
      for (let i = 0; i < p.length; i += 9) {
        for (let j = 0; j < 9; j += 3) {
          const x = p[i + j], y = p[i + j + 1], z = p[i + j + 2];
          v[j] = e[0] * x + e[4] * y + e[8] * z + e[12];
          v[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
          v[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        }
        tri(v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], v[8], color, k, k, k);
      }
    },
    acabar() {
      const g = new THREE.BufferGeometry();
      for (const [nombre, d] of Object.entries({ position: pos, normal: nor, color: col, celda: cel })) g.setAttribute(nombre, new THREE.BufferAttribute(d.slice(0, n * 3), 3));
      return g;
    },
  };
}

// Altura del terreno: llano en el pueblo y colinas detrás. «d» es la distancia desde la ventana.
function terreno(x, d) {
  const sube = THREE.MathUtils.smoothstep(d, 21, 40);
  const ondas = 0.95 + 0.55 * Math.sin(x * 0.17 + 1.1) + 0.32 * Math.sin(x * 0.41 + d * 0.13) + 0.16 * Math.sin(x * 0.93 - d * 0.3);
  return SUELO + sube * ondas * 1.75 + THREE.MathUtils.smoothstep(d, 40, FONDO) * (1.1 + 0.7 * Math.sin(x * 0.23 + 4)) + 0.05 * Math.sin(x * 1.3) * Math.sin(d * 0.9);
}

function construir() {
  const t = taller(), r = azar(21), V = (x, y, z) => new THREE.Vector3(x, y, z), M = new THREE.Matrix4();
  const de = (l) => l[Math.floor(r() * l.length)];
  const ancho = (d) => d * 0.95 + 3.5; // lo que se llega a ver a cada lado mirando de reojo

  // Terreno
  const nx = 84, nz = 34, punto = (i, j) => {
    const d = 1.5 + (FONDO - 1.5) * (j / nz) ** 1.25, x = ((i / nx) * 2 - 1) * ancho(d) * 1.1;
    return V(x, terreno(x, d), -d);
  };
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const p = [punto(i, j), punto(i + 1, j), punto(i + 1, j + 1), punto(i, j + 1)], d = -p[0].z;
      const verde = d < 21 ? "#7f9a5c" : de(["#79a85f", "#83b066", "#6f9d5a", "#8db56c", "#a3b866"]);
      t.cara(...p, verde);
    }

  // Casas en hileras, con calles entre ellas
  const muros = ["#f3e3c6", "#f7efe0", "#e9c9a0", "#e7ae8a", "#f0d3b2", "#dfe3e4", "#e39b7b", "#f2dca0"], tejas = ["#b8573c", "#c56a48", "#a44c37", "#cc7b53", "#8d4a3c"];
  const casa = (x, z, w, h, f, giro, muro, teja, alto = 0.42) => {
    const c = Math.cos(giro), s = Math.sin(giro), y0 = SUELO - 0.05;
    const P = (a, y, b) => V(x + (a * w * c + b * f * s) / 2, y0 + y, z + (-a * w * s + b * f * c) / 2);
    const semilla = 1 + Math.floor(r() * 900), filas = Math.max(1, Math.round(h / 0.2));
    const lado = (a0, b0, a1, b1, largo) => {
      const n = Math.max(1, Math.round(largo / 0.17));
      t.cara(P(a0, 0, b0), P(a1, 0, b1), P(a1, h, b1), P(a0, h, b0), muro, [[0, 0, semilla], [n, 0, semilla], [n, filas, semilla], [0, filas, semilla]]);
    };
    lado(-1, 1, 1, 1, w);
    lado(1, 1, 1, -1, f);
    lado(-1, -1, -1, 1, f);
    lado(1, -1, -1, -1, w);
    // Tejado a dos aguas, con un poco de alero
    const e = 1.14, cumbre = h + Math.min(w, f) * alto;
    if (w > f) {
      t.cara(P(-e, h - 0.02, e), P(e, h - 0.02, e), P(e, cumbre, 0), P(-e, cumbre, 0), teja);
      t.cara(P(e, h - 0.02, -e), P(-e, h - 0.02, -e), P(-e, cumbre, 0), P(e, cumbre, 0), teja);
      t.triangulo(P(1, h, 1), P(1, h, -1), P(1, cumbre - 0.02, 0), muro);
      t.triangulo(P(-1, h, -1), P(-1, h, 1), P(-1, cumbre - 0.02, 0), muro);
    } else {
      t.cara(P(e, h - 0.02, e), P(e, h - 0.02, -e), P(0, cumbre, -e), P(0, cumbre, e), teja);
      t.cara(P(-e, h - 0.02, -e), P(-e, h - 0.02, e), P(0, cumbre, e), P(0, cumbre, -e), teja);
      t.triangulo(P(-1, h, 1), P(1, h, 1), P(0, cumbre - 0.02, 1), muro);
      t.triangulo(P(1, h, -1), P(-1, h, -1), P(0, cumbre - 0.02, -1), muro);
    }
    if (r() < 0.45) {
      const q = 0.05, o = r() < 0.5 ? -0.4 : 0.4, ch = V(x + (o * w * c) / 2, 0, z - (o * w * s) / 2), y1 = y0 + cumbre + 0.09, y2 = y0 + h;
      const C = (a, y, b) => V(ch.x + a * q, y, ch.z + b * q);
      for (const [a0, b0, a1, b1] of [[-1, 1, 1, 1], [1, 1, 1, -1], [-1, -1, -1, 1], [1, -1, -1, -1]]) t.cara(C(a0, y2, b0), C(a1, y2, b1), C(a1, y1, b1), C(a0, y1, b0), "#d9b79a");
      t.cara(C(-1, y1, 1), C(1, y1, 1), C(1, y1, -1), C(-1, y1, -1), "#7a4a3a");
    }
  };
  const copa = new THREE.IcosahedronGeometry(1, 1), cipres = new THREE.ConeGeometry(1, 1, 7, 1), verdes = ["#4f8a4a", "#5f9a52", "#3f7a45", "#6fa556", "#7f9f4a"];
  const arbol = (x, d, talla) => {
    const y = terreno(x, d);
    if (r() < 0.2) return t.suelta(cipres, M.makeScale(talla * 0.34, talla * 2.6, talla * 0.34).setPosition(x, y + talla * 1.3, -d), "#356a44");
    const c = de(verdes);
    t.suelta(copa, M.makeScale(talla * (0.8 + r() * 0.4), talla * (0.8 + r() * 0.4), talla * 0.9).setPosition(x, y + talla * 0.95, -d), c);
    if (r() < 0.6) t.suelta(copa, M.makeScale(talla * 0.6, talla * 0.55, talla * 0.6).setPosition(x + talla * 0.7 * (r() - 0.5) * 2, y + talla * 0.7, -d + talla * 0.4), c);
  };
  for (let d = 6.5, fila = 0; d < 22; d += 1.02 + (fila % 3 === 2 ? 0.55 : 0), fila++) {
    for (let x = -ancho(d) + r(); x < ancho(d); ) {
      const w = 0.42 + r() * 0.4, sitio = r();
      if (sitio < 0.17) arbol(x, d, 0.2 + r() * 0.14);
      else if (sitio > 0.23 && !(Math.abs(d - 15.5) < 1.2 && Math.abs(x + 4.3) < 1)) casa(x, -d - r() * 0.25, w, 0.34 + r() * r() * 0.75, 0.42 + r() * 0.24, (r() - 0.5) * 0.35, de(muros), de(tejas));
      x += w + 0.1 + r() * 0.16;
    }
  }
  // La iglesia, para que la vista tenga un punto de referencia
  casa(-3.9, -15.4, 0.75, 0.8, 1.3, 0.25, "#f3e3c6", "#b8573c", 0.6);
  casa(-4.5, -15, 0.42, 1.75, 0.42, 0.25, "#f7efe0", "#8d4a3c", 1.9);

  // Árboles: unas copas cerca, que son las que más se mueven al girar, y manchas en las colinas
  for (const [x, d, s] of [[-3.1, 4.3, 0.42], [-2.35, 4.9, 0.33], [1.5, 4.6, 0.4], [2.2, 5.2, 0.34], [4.4, 5, 0.42], [-5.4, 5.4, 0.4], [6.8, 5.6, 0.36]]) arbol(x, d, s);
  for (let i = 0; i < 270; i++) {
    const d = 23 + r() * 24;
    arbol((r() * 2 - 1) * ancho(d), d, 0.22 + r() * 0.26);
  }
  // Nubes
  const nube = new THREE.IcosahedronGeometry(1, 2);
  for (let i = 0; i < 13; i++) {
    const d = 38 + r() * 9, x = -44 + i * 7.2 + r() * 3, y = 2.3 + r() * 2.6, s = 0.55 + r() * 0.6;
    for (let k = 0, n = 4 + Math.floor(r() * 3); k < n; k++) {
      const q = k / (n - 1) - 0.5, g = s * (1 - Math.abs(q) * 0.9) * (0.75 + r() * 0.4);
      t.suelta(nube, M.makeScale(g * 1.25, g * 0.62, g).setPosition(x + q * s * 4.4, y + g * 0.3, -d + r()), "#ffffff", -2);
    }
  }
  return t.acabar();
}

/* ---------- materiales ---------- */

const DADOS = "float dado(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }";

const luces = {
  sol: { value: new THREE.Vector3() }, colorSol: { value: new THREE.Color() }, arriba: { value: new THREE.Color() }, abajo: { value: new THREE.Color() },
  niebla: { value: new THREE.Color() }, cenit: { value: new THREE.Color() }, nube: { value: new THREE.Color() }, noche: { value: 0 },
  astro: { value: new THREE.Vector4() }, colorAstro: { value: new THREE.Color() }, rumbo: { value: 0 }, ojo: { value: new THREE.Vector3() }, vuelta: { value: new THREE.Matrix3() },
};

const deCielo = () => new THREE.ShaderMaterial({
  uniforms: luces, depthWrite: false, toneMapped: false,
  stencilWrite: true, stencilRef: MARCA, stencilZPass: THREE.ReplaceStencilOp,
  // La dirección en la que se mira por cada punto del cristal, ya en las coordenadas del pueblo
  vertexShader: `uniform vec3 ojo; uniform mat3 vuelta; varying vec3 rayo;
    void main() { rayo = vuelta * (position - ojo); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `uniform vec3 niebla, cenit, colorAstro; uniform vec4 astro; uniform float noche, rumbo; varying vec3 rayo; ${DADOS}
    void main() {
      vec3 d = normalize(rayo);
      vec2 g = degrees(vec2(atan(d.x, -d.z) - rumbo, asin(d.y)));
      vec3 c = mix(niebla, cenit, smoothstep(-.5, 7., g.y));
      if (noche > .3) {
        vec2 q = g * 5., i = floor(q), f = fract(q) - .5;
        float a = dado(i + 40.);
        c += step(.86, a) * smoothstep(.13, .02, length(f - (vec2(dado(i + 7.), dado(i + 19.)) - .5) * .7)) * (noche - .3) * smoothstep(0., 2., g.y) * (.5 + 5. * (a - .86)) * 1.4;
      }
      vec2 h = g - astro.xy;
      float r = length(h), luna = astro.w;
      c += colorAstro * (exp(-r * r / (astro.z * astro.z * 5.)) * mix(.5, .16, luna) + exp(-r * .9) * mix(.25, .1, luna));
      vec3 disco = colorAstro * mix(1.25, 1., luna);
      disco *= 1. - luna * .16 * (smoothstep(.17, .1, length(h - vec2(-.12, .1))) + smoothstep(.2, .13, length(h - vec2(.13, -.06))) + smoothstep(.1, .06, length(h - vec2(-.05, -.2))));
      float b = max(fwidth(r), .001);
      c = mix(c, disco, 1. - smoothstep(astro.z - b, astro.z + b, r));
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`,
});

const dePueblo = () => new THREE.ShaderMaterial({
  uniforms: luces, vertexColors: true, toneMapped: false, side: THREE.DoubleSide,
  stencilWrite: true, stencilRef: MARCA, stencilFunc: THREE.EqualStencilFunc,
  vertexShader: `attribute vec3 celda; varying vec3 vN, vC, vCelda; varying float lejos;
    void main() { vN = normal; vC = color; vCelda = celda; lejos = -position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `uniform vec3 sol, colorSol, arriba, abajo, niebla, nube; uniform float noche; varying vec3 vN, vC, vCelda; varying float lejos; ${DADOS}
    void main() {
      vec3 n = normalize(vN), c = vC, luz = mix(abajo, arriba, n.y * .5 + .5);
      float da = max(dot(n, sol), 0.);
      if (vCelda.z < -1.5) {
        c = nube * (.72 + .3 * smoothstep(-.6, .8, n.y)) + colorSol * da * .16;
        c = mix(c, niebla, .28);
      } else {
        float encendida = 0.;
        if (vCelda.z > .5) {
          vec2 f = fract(vCelda.xy) - .5, w = fwidth(vCelda.xy) * .75 + .001, i = floor(vCelda.xy);
          vec2 v = smoothstep(vec2(.21, .27) + w, vec2(.21, .27) - w, abs(f - vec2(0., .03)));
          float hay = v.x * v.y * (1. - smoothstep(.4, 1.1, max(w.x, w.y)));
          c = mix(c, vec3(.1, .17, .26), hay * .85);
          encendida = hay * step(.52, dado(i + vCelda.z)) * noche;
          c *= .74 + .26 * smoothstep(0., 1.4, vCelda.y); // la calle queda en sombra
        }
        c = c * (luz + colorSol * da) + encendida * vec3(1.5, .82, .3);
        c = mix(c, niebla, (1. - exp(-max(lejos - 5., 0.) * .016)) * .88);
      }
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`,
});

// El reflejo del cristal: dos franjas claras que se deslizan al moverte.
const deReflejo = () => new THREE.ShaderMaterial({
  uniforms: { ...luces, medida: { value: new THREE.Vector2() } }, transparent: true, depthWrite: false, toneMapped: false,
  vertexShader: "varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: `uniform vec3 ojo; uniform float noche; varying vec2 p;
    void main() {
      float s = p.x + p.y * .55 - ojo.x / max(ojo.z, .5) * .55 + .1;
      float a = smoothstep(-.02, 0., s) * smoothstep(.27, .25, s) + smoothstep(.33, .35, s) * smoothstep(.43, .41, s);
      gl_FragColor = vec4(1., 1., 1., a * mix(.11, .045, noche));
    }`,
});

/* ---------- montaje ---------- */

export function crearExterior(w, h) {
  const plano = new THREE.PlaneGeometry(w, h);
  const cielo = new THREE.Mesh(plano, deCielo()), reflejo = new THREE.Mesh(plano, deReflejo()), pueblo = new THREE.Mesh(construir(), dePueblo());
  cielo.renderOrder = 1;
  pueblo.renderOrder = 2;
  reflejo.position.z = 0.012;
  pueblo.frustumCulled = pueblo.matrixAutoUpdate = false;
  pueblo.raycast = reflejo.raycast = () => {};
  pueblo.userData.resalte = reflejo.userData.resalte = true; // no cuentan para el contorno de la ventana
  const grupo = new THREE.Group();
  grupo.add(cielo, reflejo, pueblo);

  const e = new THREE.Vector3(), G = new THREE.Matrix4(), giro = (eje, a) => new THREE.Matrix4()["makeRotation" + eje](a);
  const C = (c) => new THREE.Color(c), mezcla = (destino, [dia, oro, noche], c, s = 1) => destino.copy(C(dia)).lerp(C(oro), c.dorado * s).lerp(C(noche), c.noche);
  return {
    grupo,
    // La habitación se mira desde muy arriba y muy de lado. Para que por la ventana se siga viendo el pueblo y el cielo,
    // el exterior acompaña una parte de ese giro; el resto es el que hace que lo cercano se mueva más que lo lejano.
    colocar(camara) {
      grupo.updateWorldMatrix(true, false);
      grupo.worldToLocal(camara.getWorldPosition(e));
      const a = Math.atan2(e.x, e.z), b = Math.atan2(e.y, Math.hypot(e.x, e.z)), g = Math.PI / 180;
      const a1 = a * 0.45, b1 = (-0.4 + 0.13 * (b / g - 18)) * g;
      G.copy(giro("Y", a)).multiply(giro("X", b1 - b)).multiply(giro("Y", -a1));
      pueblo.matrix.copy(G);
      pueblo.matrixWorldNeedsUpdate = true;
      luces.ojo.value.copy(e);
      luces.vuelta.value.setFromMatrix4(G.transpose());
      luces.rumbo.value = -a1 * 0.93 - 1.1 * g;
    },
    pintar(c) {
      const { value: astro } = luces.astro;
      astro.set(-3 + 6 * c.p, 0.1 + 3.1 * c.alto, c.deDia ? 0.42 : 0.36, c.deDia ? 0 : 1);
      luces.colorAstro.value.copy(c.deDia ? C("#fff3c4").lerp(C("#ff9a4d"), c.dorado * 0.8) : C("#f3ecd0"));
      luces.noche.value = c.noche;
      luces.sol.value.set(-0.75 + 1.5 * c.p, 0.4 + 0.55 * c.alto, 0.42).normalize();
      if (c.deDia) mezcla(luces.colorSol.value, ["#fff0cf", "#ff9a55", "#2a3570"], c).multiplyScalar(0.25 + 0.75 * c.fuerza);
      else luces.colorSol.value.set("#5a6cb8").multiplyScalar(0.55 * c.fuerza * c.noche);
      mezcla(luces.arriba.value, ["#c3d4ea", "#c79a9d", "#25358a"], c);
      mezcla(luces.abajo.value, ["#a39a86", "#8a6a68", "#141c52"], c);
      mezcla(luces.niebla.value, ["#cfe8f2", "#ffb887", "#2f3c92"], c);
      mezcla(luces.cenit.value, ["#5fb0e4", "#7a8ad4", "#0c1440"], c);
      mezcla(luces.nube.value, ["#ffffff", "#ffd0b4", "#4d5796"], c);
    },
  };
}
