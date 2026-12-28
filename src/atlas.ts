import { geoAzimuthalEqualArea } from "d3-geo";
import { places } from "./places";

export const projections = [-105, 75].map((center, i) =>
  geoAzimuthalEqualArea()
    .translate([250 + 500 * i, 250])
    .scale(240 / Math.SQRT2)
    .rotate([-center, 0])
    .clipAngle(90)
    .precision(0.35),
);
export const pins = places.map((p) => {
  const projection =
    projections[Math.cos(((p.point[0] + 105) * Math.PI) / 180) > 0 ? 0 : 1];
  const [x, y] = projection(p.point as [number, number])!;
  return { ...p, x, y };
});
