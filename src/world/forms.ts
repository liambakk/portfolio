import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export type XYZ = [number, number, number];
type Finish = T.Material | string;
let seed = 17;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const v = (p: XYZ) => new T.Vector3(...p);
export const mat = (color: string, roughness = 0.75, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
const paints = new Map<string, T.Material>();
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
export function mesh(
  parent: T.Object3D,
  g: T.BufferGeometry,
  m: Finish,
  x = 0,
  y = 0,
  z = 0,
) {
  if (typeof m === "string" && !paints.has(m)) paints.set(m, mat(m));
  const o = new T.Mesh(g, typeof m === "string" ? paints.get(m)! : m);
  parent.add(o);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function box(
  p: T.Object3D,
  m: Finish,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    m,
    x,
    y,
    z,
  );
}
export function ball(
  p: T.Object3D,
  m: Finish,
  x: number,
  y: number,
  z: number,
  a: number,
  b = a,
  c = a,
) {
  const o = mesh(p, new T.SphereGeometry(1, 20, 14), m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
export function rod(
  p: T.Object3D,
  m: Finish,
  a: XYZ,
  b: XYZ,
  r: number,
  end = r,
  n = 16,
) {
  const delta = v(b).sub(v(a));
  const o = mesh(p, new T.CylinderGeometry(end, r, delta.length(), n), m);
  o.position.copy(v(a).lerp(v(b), 0.5));
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
  return o;
}
export function line(p: T.Object3D, m: Finish, pts: XYZ[], r: number, n = 16) {
  return mesh(
    p,
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v)), n, r, 7),
    m,
  );
}
// Share lighting across the duplicate texture coordinates on the back seam.
export function shadeLoft(g: T.PlaneGeometry) {
  g.computeVertexNormals();
  const normals = g.getAttribute("normal");
  const { widthSegments: n, heightSegments: h } = g.parameters;
  const a = new T.Vector3(),
    b = new T.Vector3();
  for (let i = 0; i <= h; i++) {
    const j = i * (n + 1);
    a.fromBufferAttribute(normals, j)
      .add(b.fromBufferAttribute(normals, j + n))
      .normalize();
    normals.setXYZ(j, a.x, a.y, a.z);
    normals.setXYZ(j + n, a.x, a.y, a.z);
  }
}

// Interpolate along each meridian, retaining the original folds and UV spacing.
export function loft(p: T.Object3D, m: Finish, rings: number[][], fold = 0) {
  const n = 48,
    h = (rings.length - 1) * 3;
  const g = new T.PlaneGeometry(1, 1, n, h);
  const pos = g.getAttribute("position"),
    point = new T.Vector3();
  for (let i = 0; i <= n; i++) {
    const t = (2 * Math.PI * i) / n;
    const curve = new T.CatmullRomCurve3(
      rings.map(([y, a, b, z = 0, x = 0], j) => {
        const k =
          1 + fold * (Math.sin(t * 7 + j * 0.55) + 0.45 * Math.sin(t * 13 - j));
        return new T.Vector3(
          x + a * k * Math.sin(t),
          y,
          z + b * k * Math.cos(t),
        );
      }),
    );
    for (let j = 0; j <= h; j++) {
      curve.getPoint(j / h, point);
      pos.setXYZ((h - j) * (n + 1) + i, point.x, point.y, point.z);
    }
  }
  shadeLoft(g);
  return mesh(p, g, m);
}
export function canvas(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const c = el.getContext("2d")!;
  draw(c);
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
export function surface(
  p: T.Object3D,
  t: T.Texture,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
) {
  const o = mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: t }),
    x,
    y,
    z,
  );
  o.castShadow = false;
  return o;
}
const grad = canvas(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#27190eff");
  g.addColorStop(0.52, "#27190e66");
  g.addColorStop(1, "#27190e00");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
export function contact(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  opacity = 0.35,
  vertical = false,
) {
  const o = mesh(
    p,
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      transparent: true,
      map: grad,
      opacity,
      depthWrite: false,
    }),
    x,
    y,
    z,
  );
  if (!vertical) o.rotation.x = -Math.PI / 2;
  o.castShadow = o.receiveShadow = false;
  return o;
}
// Collapse rigid parts by material while keeping moving assemblies separate.
export function batch(parent: T.Group) {
  parent.updateWorldMatrix(true, true);
  const inv = parent.matrixWorld.clone().invert(),
    sets = new Map<T.Material, T.Mesh[]>();
  parent.traverse((o) => {
    if (
      o instanceof T.Mesh &&
      !(o instanceof T.InstancedMesh) &&
      !o.material.transparent
    ) {
      if (!sets.has(o.material)) sets.set(o.material, []);
      sets.get(o.material)!.push(o);
    }
  });
  for (const [paint, items] of sets) {
    if (items.length < 2) continue;
    // Keep shared vertices on tubes, spheres and other indexed parts. Only
    // flat geometry in mixed batches needs a new index for mergeGeometries.
    const indexed = items.some((o) => o.geometry.index !== null);
    const gs = items.map((o) => {
      const g = o.geometry.clone();
      if (indexed && !g.index) {
        g.setIndex(
          Array.from({ length: g.attributes.position.count }, (_, i) => i),
        );
      }
      return g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    });
    const g = mergeGeometries(gs);
    if (!g) continue;
    for (const item of items) item.removeFromParent();
    mesh(parent, g, paint);
  }
}
