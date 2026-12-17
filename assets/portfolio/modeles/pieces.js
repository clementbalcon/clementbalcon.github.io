import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const steel = 0xadb5bc,
  chrome = 0xd6dce1,
  dark = 0x252932,
  rubber = 0x191b21,
  brass = 0xe6a423;
export const sides = [-1, 1],
  tau = 2 * Math.PI;
export function rounded(w, h, r) {
  const s = new T.Shape(),
    a = w / 2,
    b = h / 2;
  s.moveTo(r - a, -b);
  s.lineTo(a - r, -b);
  s.quadraticCurveTo(a, -b, a, r - b);
  s.lineTo(a, b - r);
  s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(r - a, b);
  s.quadraticCurveTo(-a, b, -a, b - r);
  s.lineTo(-a, r - b);
  s.quadraticCurveTo(-a, -b, r - a, -b);
  return s;
}
export function kit(compact) {
  const root = new T.Group(),
    materials = new Map(),
    n = compact ? 12 : 36;
  function material(c) {
    if (c.isMaterial) return c;
    const metal = [steel, chrome, brass].includes(c);
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: metal ? 0.3 : c === rubber ? 0.87 : 0.48,
          metalness: metal ? (compact ? 0.26 : 0.64) : 0.12,
        }),
      );
    return materials.get(c);
  }
  function add(geo, c, x, y, z, parent = root) {
    const m = new T.Mesh(geo, material(c));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function group(x = 0, y = 0, z = 0, parent = root) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function box(x, y, z, w, h, d, c, parent) {
    return add(new T.BoxGeometry(w, h, d), c, x, y, z, parent);
  }
  function extrude(shape, d, b = 0) {
    if (Array.isArray(shape)) shape = new T.Shape(shape.map(([x, y]) => new T.Vector2(x, y)));
    return new T.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: compact ? 1 : 3,
      curveSegments: compact ? 3 : 6,
    }).translate(0, 0, -d / 2);
  }
  function panel(x, y, z, w, h, d, r, c, parent, bevel = 0) {
    return add(extrude(rounded(w, h, r), d, bevel), c, x, y, z, parent);
  }
  function cyl(x, y, z, r, len, c, axis = 'y', parent, segments = n, top = r) {
    const m = add(new T.CylinderGeometry(top, r, len, segments), c, x, y, z, parent);
    if (axis === 'x') m.rotation.z = -Math.PI / 2;
    if (axis === 'z') m.rotation.x = Math.PI / 2;
    return m;
  }
  function torus(x, y, z, r, t, c, axis = 'z', parent) {
    const m = add(new T.TorusGeometry(r, t, compact ? 5 : 10, n), c, x, y, z, parent);
    if (axis === 'x') m.rotation.y = Math.PI / 2;
    if (axis === 'y') m.rotation.x = Math.PI / 2;
    return m;
  }
  function rod(a, b, r, c, parent, segments) {
    const v = new T.Vector3(...a),
      w = new T.Vector3(...b),
      p = v.clone().lerp(w, 0.5);
    const m = cyl(...p, r, v.distanceTo(w), c, 'y', parent, segments);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), w.sub(v).normalize());
    return m;
  }
  function cable(points, r, c, parent) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    return add(new T.TubeGeometry(path, compact ? 10 : 36, r, compact ? 4 : 8, false), c, 0, 0, 0, parent);
  }
  function bolt(x, y, z, r, s = 1, parent) {
    cyl(x, y, z, r, r * 0.33, steel, 'z', parent, compact ? 8 : 18);
    cyl(x, y, z + s * r * 0.28, r * 0.74, r * 0.5, chrome, 'z', parent, 6);
    if (!compact) cyl(x, y, z + s * r * 0.54, r * 0.34, r * 0.05, dark, 'z', parent, 6);
  }
  // Une seule géométrie par matériau, même pour les séries de vis et de profilés.
  function finish() {
    const batches = new Map();
    root.updateMatrixWorld(true);
    root.traverse((m) => {
      if (!m.isMesh) return;
      const geom = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      geom.applyMatrix4(m.matrixWorld);
      if (!batches.has(m.material)) batches.set(m.material, []);
      batches.get(m.material).push(geom);
    });
    const result = new T.Group();
    for (const [mat, parts] of batches) {
      const mesh = new T.Mesh(mergeGeometries(parts), mat);
      mesh.castShadow = mesh.receiveShadow = !mat.isMeshBasicMaterial;
      result.add(mesh);
    }
    const bounds = new T.Box3().setFromObject(result),
      size = bounds.getSize(new T.Vector3()),
      center = bounds.getCenter(new T.Vector3());
    const scale = 1 / Math.max(...size);
    for (const m of result.children)
      m.geometry.translate(-center.x, -bounds.min.y, -center.z).scale(scale, scale, scale);
    return result;
  }
  return { compact, n, group, add, box, extrude, panel, cyl, torus, rod, cable, bolt, finish };
}
