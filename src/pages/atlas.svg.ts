import { marker } from "../marker";
import { projections } from "../atlas";
import { geoGraticule10, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import data from "world-atlas/countries-110m.json";
const world = data as any;
const land = feature(world, world.objects.land);
const borders = mesh(world, world.objects.countries, (a, b) => a !== b);
const globes = projections.map((project) => {
  const x = project.translate()[0];
  const path = geoPath(project).digits(1);
  return {
    x,
    grid: path(geoGraticule10()),
    land: path(land),
    borders: path(borders),
    project,
  };
});

export const GET = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="784" viewBox="0 -48 1000 560"><rect y="-48" width="1000" height="560" fill="#fbf6ec"/>${globes.map((g) => `<circle cx="${g.x}" cy="250" r="240" fill="#124681"/><path d="${g.grid}" stroke="#5685a9" fill="none"/><path d="${g.land}" fill="#fff9ee"/><path d="${g.borders}" stroke="#c6bca9" stroke-width=".7" fill="none"/>`).join("")}${marker()}</svg>`,
    { headers: { "Content-Type": "image/svg+xml" } },
  );
