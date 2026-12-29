// Contorno y brillo alrededor de los objetos con los que se puede hacer algo.
import * as THREE from "three";

const COPIAS = 16;
export const ventana = { value: new THREE.Vector2(1, 1) };
export const pulso = { value: 1 };

// Une todas las piezas visibles de un objeto en una sola malla, en las coordenadas del objeto.
function silueta(objeto) {
  objeto.updateWorldMatrix(true, true);
  const inversa = objeto.matrixWorld.clone().invert(), v = new THREE.Vector3(), pos = [];
  const recorrer = (o) => {
    if ((!o.visible && o !== objeto) || o.userData.resalte || (o !== objeto && o.userData.accion)) return;
    if (o.isMesh && !o.isInstancedMesh && o.material.blending !== THREE.AdditiveBlending) {
      const m = inversa.clone().multiply(o.matrixWorld), a = o.geometry.attributes.position, i = o.geometry.index;
      for (let j = 0, n = i ? i.count : a.count; j < n; j++) {
        v.fromBufferAttribute(a, i ? i.getX(j) : j).applyMatrix4(m);
        pos.push(v.x, v.y, v.z);
      }
    }
    o.children.forEach(recorrer);
  };
  recorrer(objeto);
  return new THREE.Float32BufferAttribute(pos, 3);
}

// Devuelve la caja que ocupa, en las coordenadas del objeto, y la función para quitar el resaltado.
// «ref» es la marca del objeto en el búfer de plantilla: el contorno se pinta solo donde no está el propio objeto.
export function resaltar(objeto, ref) {
  const pos = silueta(objeto);
  const comun = { depthWrite: false, stencilWrite: true, stencilRef: ref, stencilFunc: THREE.NotEqualStencilFunc, side: THREE.DoubleSide, toneMapped: false };
  const brillo = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", pos), new THREE.MeshBasicMaterial({ ...comun, color: "#fff3b0", transparent: true, opacity: 0.3, stencilZPass: THREE.ReplaceStencilOp, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  const g = new THREE.InstancedBufferGeometry().setAttribute("position", pos);
  g.instanceCount = COPIAS;
  const contorno = new THREE.Mesh(g, new THREE.ShaderMaterial({
    ...comun, transparent: true, uniforms: { ventana, pulso },
    vertexShader: `uniform vec2 ventana; uniform float pulso;
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        float a = float(gl_InstanceID) * ${((2 * Math.PI) / COPIAS).toFixed(6)};
        gl_Position.xy += vec2(cos(a), sin(a)) * pulso * 2. / ventana * gl_Position.w;
      }`,
    fragmentShader: "void main() { gl_FragColor = vec4(1., .97, .84, 1.); }",
  }));
  for (const [i, m] of [brillo, contorno].entries()) {
    m.userData.resalte = true;
    m.renderOrder = 100 + ref * 2 + i;
    m.frustumCulled = false;
    m.raycast = () => {};
    objeto.add(m);
  }
  brillo.geometry.computeBoundingBox();
  return {
    caja: brillo.geometry.boundingBox.clone(),
    quitar: () => [brillo, contorno].forEach((m) => {
      m.removeFromParent();
      m.geometry.dispose();
      m.material.dispose();
    }),
  };
}
