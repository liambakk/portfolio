import * as T from "three";
import { prints } from "./prints";

// Front surface in local scene units. The Mac's keyboard and the map's
// depth are deliberately excluded from the face that fills the screen.
function face(id: string) {
  switch (id) {
    case "projects":
      return { width: 0.249, y: 0.18, z: 0.1405 };
    case "travel":
      return { width: 1.25, y: 0, z: 0.022 };
    case "jordan":
      return { width: 1.055, y: 0, z: 0.005 };
    case "jobs":
      return { width: 0.3, y: 0, z: 0 };
    default: {
      const print = prints.find((p) => p.slug === id);
      if (print) return { width: print.height * print.aspect, y: 0, z: 0 };
    }
  }
}

export function lift(
  renderer: T.WebGLRenderer,
  world: T.Scene,
  camera: T.PerspectiveCamera,
  item: T.Group,
  home: HTMLElement,
) {
  const surface = face(item.name);
  const detail = document.querySelector<HTMLElement>(
    ".stage :is(.machine, .frame, .print)",
  );
  if (!surface || !detail) return;

  // Use the already laid out, interactive page as the final frame. Keep the
  // room behind it only while the two share the same projected rectangle.
  const canvas = renderer.domElement;
  const body = document.body;
  body.classList.add("zooming");
  body.prepend(canvas);
  const viewport = canvas.getBoundingClientRect();
  const dest = detail.getBoundingClientRect();
  const center = item.localToWorld(new T.Vector3(0, surface.y, surface.z));
  const initial = center.clone().applyMatrix4(camera.matrixWorldInverse);
  const start = camera.quaternion.clone();
  const end = item.getWorldQuaternion(new T.Quaternion());
  const focal = (viewport.height * camera.projectionMatrix.elements[5]) / 2;
  const fromWidth = (-surface.width * focal) / initial.z;
  const fromX = (-initial.x * focal) / initial.z;
  const fromY = (-initial.y * focal) / initial.z;
  const toX = dest.left + dest.width / 2 - viewport.width / 2;
  const toY = viewport.height / 2 - dest.top - dest.height / 2;
  const ray = new T.Vector3();
  const { lerp, smoothstep } = T.MathUtils;
  let frame = 0;

  // A stationary pointer shouldn't activate the folder that slides under it.
  if (item.name === "projects") detail.classList.add("await-pointer");

  function finish() {
    cancelAnimationFrame(frame);
    if (item.name === "projects") {
      detail.addEventListener(
        "pointermove",
        () => detail.classList.remove("await-pointer"),
        { once: true },
      );
    }
    body.classList.remove("zooming");
    canvas.style.removeProperty("opacity");
    detail.style.removeProperty("transform");
    detail.style.removeProperty("opacity");
    home.prepend(canvas);
    window.removeEventListener("resize", finish);
    window.removeEventListener("scroll", finish);
    document.removeEventListener("astro:before-preparation", finish);
    canvas.removeEventListener("webglcontextlost", finish);
  }

  const began = performance.now();
  // On a slow connection, hold the projected face at the final size until
  // the replacement can paint. Only opacity depends on the image load.
  const images =
    detail instanceof HTMLImageElement
      ? [detail]
      : Array.from(detail.querySelectorAll("img"));
  let ready = Infinity;
  void Promise.allSettled(images.map((image) => image.decode())).then(() => {
    ready = performance.now();
  });
  function draw(now: number) {
    const p = smoothstep(now - began, 0, 820);
    const fade = smoothstep(now - Math.max(began + 490, ready), 0, 210);
    if (p === 1 && fade === 1) {
      // Paint the untransformed layout once before releasing the canvas.
      detail.style.removeProperty("transform");
      detail.style.opacity = "1";
      canvas.style.opacity = "0";
      frame = requestAnimationFrame(finish);
      return;
    }
    const width = lerp(fromWidth, dest.width, p);
    const x = lerp(fromX, toX, p);
    const y = lerp(fromY, toY, p);

    // Solve for the camera from the desired pixel width and screen centre.
    // Face the artwork squarely before blending in the live HTML.
    if (fade < 1) {
      camera.quaternion.slerpQuaternions(start, end, smoothstep(p, 0, 0.64));
      ray.set(x, y, -focal).multiplyScalar(surface.width / width);
      camera.position.copy(center).sub(ray.applyQuaternion(camera.quaternion));
      renderer.render(world, camera);
    }
    detail.style.transform = `translate(${x - toX}px, ${toY - y}px) scale(${width / dest.width})`;
    detail.style.opacity = String(smoothstep(fade, 0, 0.78));
    canvas.style.opacity = String(1 - smoothstep(fade, 0.2, 1));
    frame = requestAnimationFrame(draw);
  }

  if (initial.z >= 0 || !dest.width || !viewport.height) return finish();
  window.addEventListener("resize", finish);
  window.addEventListener("scroll", finish);
  document.addEventListener("astro:before-preparation", finish);
  canvas.addEventListener("webglcontextlost", finish);
  draw(began);
}
