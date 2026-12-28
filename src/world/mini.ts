import * as T from "three";
import { box, canvas, contact, mat, mesh, rod, surface } from "./forms";

// 127 mm square, 50 mm high. Each ring winds around the four corners
// in order, with analytical normals shared across the straight sections.
function enclosure() {
  const shell = new T.BufferGeometry();
  const positions: number[] = [],
    normals: number[] = [],
    colors: number[] = [],
    faces: number[] = [];
  const steps = 24,
    stride = 4 * (steps + 1);
  const bevel = 0.001;
  for (let ring = 0; ring < 12; ring++) {
    const upper = ring >= 6;
    const tilt = ((upper ? ring - 6 : ring - 5) * Math.PI) / 10;
    const y = (upper ? 0.049 : 0.007) + bevel * Math.sin(tilt);
    const radius = 0.0185 + bevel * Math.cos(tilt);
    for (let side = 0; side < 4; side++) {
      const cx = side === 0 || side === 3 ? 0.044 : -0.044,
        cz = side < 2 ? 0.044 : -0.044;
      for (let k = 0; k <= steps; k++) {
        const a = ((side + k / steps) * Math.PI) / 2;
        const x = Math.cos(a),
          z = Math.sin(a);
        const i = side * (steps + 1) + k,
          n = ring * stride + i,
          next = ring * stride + ((i + 1) % stride);
        positions.push(cx + radius * x, y, cz + radius * z);
        normals.push(x * Math.cos(tilt), Math.sin(tilt), z * Math.cos(tilt));
        const bounce = 0.72 + (0.28 * y) / 0.05;
        colors.push(bounce, bounce, bounce);
        if (ring > 0)
          faces.push(n - stride, n, next, next, next - stride, n - stride);
        if (i >= 2 && ring === 11) faces.push(ring * stride, n, n - 1);
        if (i >= 2 && ring === 0) faces.push(0, n - 1, n);
      }
    }
  }
  shell.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  shell.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  shell.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  shell.setIndex(faces);
  return shell;
}
export function buildMini(mini: T.Group) {
  mini.rotation.y = 0.065;
  contact(mini, 0, 0.0004, 0, 0.268, 0.228, 0.72);
  contact(mini, 0, 0.0005, 0, 0.172, 0.174, 0.91);
  rod(mini, "#101113", [0, 0, 0], [0, 0.006, 0], 0.056, 0.061, 96);
  const metal = mat("#c5c6c7", 0.38, 0.26);
  metal.vertexColors = true;
  mesh(mini, enclosure(), metal);
  const mark = canvas(512, 512, (c) => {
    c.scale(2, 2);
    c.fillStyle = "#18191b";
    c.fill(
      new Path2D(
        "M127 74 C109 74 96 58 71 67 C20 86 33 164 67 209 C93 246 99 221 130 221 C162 221 169 246 193 210 Q209 190 217 165 C178 149 172 107 208 84 Q184 53 147 68 Q133 74 127 74 M126 59 Q126 20 171 8 Q172 48 126 59",
      ),
    );
  });
  const logo = surface(mini, mark, 0, 0.05004, 0, 0.041, 0.041);
  logo.material.transparent = true;
  logo.rotation.x = -Math.PI / 2;
  const dark = mat("#09090a", 0.45),
    rim = mat("#757576", 0.33, 0.34);
  for (const x of [-0.034, -0.017]) {
    for (const [r, z, m] of [
      [0.0019, 0.06352, rim],
      [0.00158, 0.06356, dark],
    ] as const) {
      const port = new T.Shape();
      port.absarc(0.00295, 0, r, -Math.PI / 2, Math.PI / 2, false);
      port.absarc(-0.00295, 0, r, Math.PI / 2, 1.5 * Math.PI, false);
      port.closePath();
      mesh(mini, new T.ShapeGeometry(port), m, x, 0.028, z);
    }
    box(mini, "#626368", x, 0.028, 0.06364, 0.00665, 0.00065, 0.0001, 0.00004);
  }
  rod(
    mini,
    rim,
    [0.034, 0.028, 0.0634],
    [0.034, 0.028, 0.06356],
    0.00235,
    0.00235,
    40,
  );
  rod(
    mini,
    dark,
    [0.034, 0.028, 0.06356],
    [0.034, 0.028, 0.0636],
    0.0019,
    0.0019,
    40,
  );
  rod(
    mini,
    new T.MeshBasicMaterial({ color: 0xffffff }),
    [0.017, 0.028, 0.0634],
    [0.017, 0.028, 0.0636],
    0.00092,
    0.00092,
    32,
  );
}
