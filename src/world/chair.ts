import * as T from "three";
import {
  ball,
  box,
  contact,
  group,
  line,
  mat,
  mesh,
  rod,
  v,
  type XYZ,
} from "./forms";
const black = "#202023",
  charcoal = "#343437";
export function makeChair(fixed: T.Group) {
  const chair = group(fixed, -0.045, 0, 0.315);
  const steel = mat("#79797a", 0.29, 0.45);
  rod(chair, steel, [0, 0.063, 0], [0, 0.405, 0], 0.031);
  rod(chair, black, [0, 0.075, 0], [0, 0.271, 0], 0.043);
  for (let i = 0; i < 5; i++) {
    const leg = group(chair);
    leg.rotation.y = i * Math.PI * 0.4;
    rod(leg, charcoal, [0, 0.132, 0], [0, 0.076, 0.31], 0.034, 0.018);
    rod(leg, black, [0, 0.077, 0.31], [0, 0.031, 0.31], 0.014);
    for (const s of [-1, 1])
      rod(
        leg,
        black,
        [s * 0.005, 0.034, 0.31],
        [s * 0.024, 0.034, 0.31],
        0.034,
      );
    contact(leg, 0, 0.002, 0.31, 0.124, 0.124, 0.55);
  }
  contact(chair, 0, 0.002, 0, 1.46, 1.07, 0.33);
  chair.rotation.y = 0.68;
  box(chair, black, 0, 0.397, 0, 0.422, 0.074, 0.39, 0.036);
  box(chair, charcoal, 0, 0.437, 0, 0.488, 0.059, 0.454, 0.029);
  const back = group(chair, 0, 0.445, 0.185);
  back.rotation.x = 0.19;
  const net = mat("#262629");
  net.transparent = true;
  net.opacity = 0.84;
  net.side = T.DoubleSide;
  const panel = new T.PlaneGeometry(1, 1, 64, 40),
    attr = panel.getAttribute("position");
  const width = (y: number) => 0.155 + 0.067 * Math.pow(Math.sin(y * 1.32), 3);
  function pt(x: number, y: number): XYZ {
    return [
      x * width(y),
      y * 0.478 + 0.022 * (1 - x * x) * y,
      0.051 * (1 - x * x) - 0.034 * Math.sin(y * 5),
    ];
  }
  // The fabric and its ribs terminate inside the same rounded perimeter.
  function fabric(x: number, y: number): XYZ {
    const corner = Math.max(0, (Math.abs(x) - 0.76) / 0.24);
    const inset = 1 - Math.sqrt(Math.max(0, 1 - corner * corner));
    return pt(x, 0.08 * inset + y * (1 - 0.19 * inset));
  }
  for (let i = 0; i < attr.count; i++)
    attr.setXYZ(i, ...fabric(attr.getX(i) * 2, attr.getY(i) + 0.5));
  panel.computeVertexNormals();
  mesh(back, panel, net);
  for (let i = -24; i <= 24; i++)
    line(
      back,
      black,
      Array.from({ length: 11 }, (_, j) => fabric(i / 25, j / 10)),
      0.0014,
      20,
    );

  // Sweep one closed rail so the tangents and normals meet at the crown.
  const perimeter: T.Vector3[] = [];
  for (const s of [1, -1]) {
    const point = (x: number, y: number) =>
      perimeter.push(v(pt(s * x, s === 1 ? y : 1 - y)));
    for (let i = 0; i < 8; i++) point(-0.76 + i * 0.19, 0);
    const lower = s === 1 ? 0.08 : 0.11,
      upper = 0.19 - lower;
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 12;
      point(0.76 + 0.24 * Math.sin(t), lower * (1 - Math.cos(t)));
    }
    for (let i = 0; i < 12; i++) point(1, lower + (0.81 * i) / 12);
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 12;
      point(0.76 + 0.24 * Math.cos(t), 1 - upper * (1 - Math.sin(t)));
    }
  }
  const rim = new T.CatmullRomCurve3(perimeter, true);
  rim.arcLengthDivisions = 640;
  mesh(back, new T.TubeGeometry(rim, 192, 0.017, 20, true), charcoal);
  for (const s of [-1, 1]) {
    const brace = new T.CatmullRomCurve3([
      new T.Vector3(s * 0.026, 0.141, 0.054),
      new T.Vector3(s * 0.107, 0.212, 0.04),
      new T.Vector3(s * 0.163, 0.288, 0.02),
      v(pt(s, 0.72)),
      v(pt(s, 0.82)),
    ]);
    mesh(back, new T.TubeGeometry(brace, 40, 0.013, 16), black);
    const support = new T.CatmullRomCurve3([
      new T.Vector3(s * 0.15, 0.398, 0.16),
      new T.Vector3(s * 0.244, 0.457, 0.148),
      new T.Vector3(s * 0.259, 0.667, 0.088),
    ]);
    mesh(chair, new T.TubeGeometry(support, 32, 0.022, 16), charcoal);
    box(chair, black, s * 0.261, 0.672, 0.055, 0.089, 0.049, 0.225, 0.023);
  }
  rod(back, charcoal, [0, 0.015, 0.055], [0, 0.15, 0.055], 0.025, 0.025, 32);
  ball(back, black, 0, 0.145, 0.059, 0.092, 0.06, 0.031);
  return chair;
}
