import * as T from "three";
import { appleContours } from "../apple";
import { canvas, mat, mesh } from "./forms";

export function addBadge(mac: T.Group) {
  // Extrude the fruit and leaf separately, with a shared enamel finish.
  const shapes = appleContours.map((contour, index) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", contour);
    const count = index === 0 ? 96 : 36;
    const step = path.getTotalLength() / count;
    return new T.Shape(
      Array.from({ length: count }, (_, i) => {
        const { x, y } = path.getPointAtLength(step * i);
        return new T.Vector2(x, y);
      }),
    );
  });
  const geometry = new T.ExtrudeGeometry(shapes, {
    depth: 21,
    bevelThickness: 17,
    bevelSize: 18,
    bevelSegments: 3,
  });
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5, 1 - position.getY(i) / 1000);
  }
  const enamel = mat("#ffffff", 0.39);
  enamel.map = canvas(8, 256, (c) => {
    const colors = [
      "#62bb46",
      "#fcb827",
      "#f5821f",
      "#e03a3e",
      "#963d97",
      "#009ddc",
    ];
    colors.forEach((color, i) => {
      c.fillStyle = color;
      c.fillRect(0, i === 0 ? 0 : 64 + i * 32, 8, i === 0 ? 96 : 32);
    });
  });
  const scale = 0.016 / 1000;
  geometry.translate(-407, -500, 0);
  geometry.scale(scale, -scale, -scale);
  geometry.translate(0, 0, 38 * scale);
  // A narrow lip catches the shadow where the enamel meets the plastic.
  const lip = mesh(mac, geometry, "#998b73", -0.091, 0.06634, 0.14051);
  lip.scale.set(1.035, 1.028, 0.26);
  mesh(mac, geometry, enamel, -0.091, 0.0665, 0.1405);
}
