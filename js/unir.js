// Junta las piezas fijas de un mueble en una malla por acabado: la gráfica recibe unas pocas órdenes en vez de cientos.
// No se tocan las cosas con «accion» o «suelto», que se mueven o se pulsan por su cuenta: dentro de cada una se hace lo mismo.
import * as THREE from "three";

const acabados = new Map();
// Los materiales de mat() solo se distinguen en el color. Al unirlos el color pasa a los vértices y basta un material por acabado.
function acabado(material) {
  const clave = material.userData.acabado;
  if (!acabados.has(clave)) {
    const m = material.clone();
    m.color.set("#fff");
    m.vertexColors = true;
    acabados.set(clave, m);
  }
  return acabados.get(clave);
}

const aparte = (o) => o.userData.accion || o.userData.suelto;
const seQueda = (o) => {
  const m = [o.material].flat();
  return !o.visible || o.isInstancedMesh || o.children.length || o.userData.resalte || Object.hasOwn(o, "raycast") || m.some((x) => !x.isMeshStandardMaterial || x.transparent);
};

function fundir(trozos, material, conColor) {
  const conUv = !!material.map;
  let nv = 0, ni = 0;
  for (const { geo, cuantos } of trozos) (nv += geo.attributes.position.count), (ni += cuantos);
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = conColor && new Float32Array(nv * 3), uv = conUv && new Float32Array(nv * 2);
  const ind = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const v = new THREE.Vector3(), giro = new THREE.Matrix3();
  let a = 0, b = 0;
  for (const { geo, matriz, desde, cuantos, color } of trozos) {
    const { position: p, normal: n, uv: t } = geo.attributes, i = geo.index;
    giro.getNormalMatrix(matriz);
    for (let j = 0; j < cuantos; j++) ind[b++] = a + (i ? i.getX(desde + j) : desde + j);
    for (let j = 0; j < p.count; j++, a++) {
      v.fromBufferAttribute(p, j).applyMatrix4(matriz).toArray(pos, a * 3);
      v.fromBufferAttribute(n, j).applyNormalMatrix(giro).toArray(nor, a * 3);
      if (col) color.toArray(col, a * 3);
      if (uv) uv.set([t.getX(j), t.getY(j)], a * 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(ind, 1));
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  if (col) g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  if (uv) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

export function unir(raiz) {
  const tandas = new Map(), quitar = [];
  const recorrer = (o, matriz) => {
    for (const h of [...o.children]) {
      if (aparte(h)) {
        unir(h);
        continue;
      }
      h.updateMatrix();
      const m = new THREE.Matrix4().multiplyMatrices(matriz, h.matrix);
      if (!h.isMesh) {
        recorrer(h, m);
        if (!h.children.length) quitar.push(h);
        continue;
      }
      if (seQueda(h)) continue;
      const geo = h.geometry, todo = geo.index?.count ?? geo.attributes.position.count;
      const partes = Array.isArray(h.material) ? geo.groups.map((g) => [h.material[g.materialIndex], g.start, g.count]) : [[h.material, 0, todo]];
      for (const [material, desde, cuantos] of partes) {
        const fijo = material.userData.acabado, clave = [fijo ?? material.uuid, h.castShadow, h.receiveShadow].join();
        if (!tandas.has(clave)) tandas.set(clave, { material, fijo, castShadow: h.castShadow, receiveShadow: h.receiveShadow, trozos: [] });
        tandas.get(clave).trozos.push({ geo, matriz: m, desde, cuantos, color: material.color });
      }
      quitar.push(h);
    }
  };
  recorrer(raiz, new THREE.Matrix4());
  quitar.forEach((o) => o.removeFromParent());
  for (const { material, fijo, castShadow, receiveShadow, trozos } of tandas.values()) {
    const conColor = fijo !== undefined, final = conColor ? acabado(material) : material;
    raiz.add(Object.assign(new THREE.Mesh(fundir(trozos, final, conColor), final), { castShadow, receiveShadow }));
  }
  return raiz;
}
