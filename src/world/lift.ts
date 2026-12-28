import { prints } from "./prints";
import * as T from "three";

// Split the last rendered frame into two layers just before navigation.
// Use the live projection, including any orbit or unfinished camera motion.
export function lift(
  renderer: T.WebGLRenderer,
  world: T.Scene,
  camera: T.Camera,
  item: T.Group,
) {
  const source = renderer.domElement;
  const bounds = new T.Box2();
  const box = new T.Box3().setFromObject(item);
  if (item.name === "projects") {
    // Use the Macintosh front panel, excluding its keyboard and desk shadows.
    box.min.set(-0.1245, 0.0115, 0.1405);
    box.max.set(0.1245, 0.3485, 0.1405);
  }
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) {
        const p = new T.Vector3(x, y, z);
        if (item.name === "projects") item.localToWorld(p);
        p.project(camera);
        if (p.z < -1 || p.z > 1) return;
        bounds.expandByPoint(
          new T.Vector2(
            ((1 + p.x) * source.width) / 2,
            ((1 - p.y) * source.height) / 2,
          ),
        );
      }
  bounds.intersect(
    new T.Box2(new T.Vector2(), new T.Vector2(source.width, source.height)),
  );
  if (bounds.isEmpty()) return;
  const { x, y } = bounds.min;
  const { x: width, y: height } = bounds.getSize(new T.Vector2());
  const layer = document.createElement("canvas");
  layer.width = Math.ceil(width);
  layer.height = Math.ceil(height);
  const ctx = layer.getContext("2d");
  if (!ctx || !layer.width || !layer.height) return;
  const sx = source.clientWidth / source.width,
    sy = source.clientHeight / source.height;
  Object.assign(layer.style, {
    position: "fixed",
    left: x * sx + "px",
    top: y * sy + "px",
    width: width * sx + "px",
    height: height * sy + "px",
    pointerEvents: "none",
    viewTransitionName: "focus-item",
  });
  // Keep the typing hands and desk on the fading room layer.
  const surroundings =
    item.name === "projects"
      ? world.children.filter(
          (child) =>
            child.visible && child !== item && !(child instanceof T.Light),
        )
      : [];
  for (const child of surroundings) child.visible = false;
  renderer.render(world, camera);
  for (const child of surroundings) child.visible = true;
  ctx.drawImage(source, x, y, width, height, 0, 0, layer.width, layer.height);
  document.body.append(layer);
  if (
    prints.some((p) => p.slug === item.name) ||
    ["travel", "jordan", "jobs", "projects"].includes(item.name)
  ) {
    item.visible = false;
    renderer.render(world, camera);
    item.visible = true;
  }
  return layer;
}
