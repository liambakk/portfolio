import { mobileShimmer } from "./shimmer";
import { email } from "./about";
import { prints } from "./prints";
import { navigate, supportsViewTransitions } from "astro:transitions/client";
import { player } from "./player";
import { lift } from "./lift";
import * as T from "three";
import { furnish, roomTextures } from "./room";
const q = (s: string) => document.querySelector<HTMLElement>(s)!;
export async function start() {
  const canvas = document.querySelector("canvas")!;
  let dirty = true;
  const textures = roomTextures(() => {
    dirty = true;
  });
  // Let the browser dispatch image requests before the synchronous WebGL work.
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "low-power",
  });
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 0.025, 32);
  world.background = new T.Color("#fafafa");
  const sky = new T.HemisphereLight(0xffffff, 0xe6eaef, 2.29);
  world.add(sky);
  const sun = new T.DirectionalLight(0xfffdfb, 1.78);
  sun.position.set(-3.1, 5, 3.5);
  world.add(sun);
  sun.castShadow = true;
  sun.shadow.intensity = 0.34;
  sun.shadow.radius = 6;
  Object.assign(sun.shadow.camera, {
    left: -2.8,
    right: 2.8,
    bottom: -2.45,
    top: 2.55,
    near: 0.3,
    far: 14,
  });
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00034;
  sun.shadow.normalBias = 0.003;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const room = furnish(world, textures);
  const { objects } = room;
  const titles: Record<string, string> = {
    projects: "Work",
    jordan: "Jordan poster",
    jobs: "Steve Jobs poster",
    travel: "World map",
    rack: "View NVIDIA GPU",
    deck: "See the record player",
    records: "Browse vinyl",
    notebook: "About me",
  };
  const paths: Record<string, string> = {
    projects: "/projects/",
    travel: "/travel/",
    jordan: "/jordan/",
    jobs: "/jobs/",
  };
  for (const { slug, title } of prints) {
    titles[slug] = title;
    paths[slug] = "/" + slug + "/";
  }
  const shimmer = mobileShimmer(canvas, Object.keys(titles).map((id) => objects[id]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paused = reduced,
    mode = "wide",
    angle = 0,
    pitch = 0,
    leaving = false;
  const goal = new T.Vector3(),
    aim = new T.Vector3(),
    focus = new T.Vector3();
  const music = player(
    () => {
      dirty = true;
    },
    () => change("wide"),
  );
  const companyLink = q(".company-link");
  const copyEmail = q(".copy-email");
  const feedback = q(".copy-email span");
  let resetCopy: number | undefined;
  copyEmail.onclick = async () => {
    try {
      await navigator.clipboard.writeText(email);
      feedback.textContent = "Copied";
    } catch {
      feedback.textContent = "Copy unavailable";
    }
    copyEmail.classList.add("show-result");
    clearTimeout(resetCopy);
    resetCopy = window.setTimeout(() => {
      copyEmail.classList.remove("show-result");
      feedback.textContent = "Click to copy";
    }, 1800);
  };
  const projectedLink = new T.Box3();
  const projection = new T.Matrix4();
  function alignNotebookLinks() {
    projection
      .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .multiply(objects.notebook.matrixWorld);
    alignLink(companyLink, room.companyBounds);
    alignLink(copyEmail, room.emailBounds);
  }
  function alignLink(link: HTMLElement, bounds: T.Box3) {
    projectedLink.copy(bounds).applyMatrix4(projection);
    const { min, max } = projectedLink;
    Object.assign(link.style, {
      left: ((min.x + max.x + 2) * innerWidth) / 4 + "px",
      top: ((2 - min.y - max.y) * innerHeight) / 4 + "px",
      width: Math.max(44, ((max.x - min.x) * innerWidth) / 2) + "px",
      height: Math.max(38, ((max.y - min.y) * innerHeight) / 2) + "px",
    });
  }
  const buttons = ["wide", "desk", "music", "rack", "notebook"];
  function compose() {
    document.body.dataset.mode = mode;
    const ratio = camera.aspect;

    camera.fov =
      (2 * Math.atan(Math.max(0.52, 0.74 / ratio) / 2) * 180) / Math.PI;
    if (mode === "wide") {
      camera.fov = T.MathUtils.radToDeg(
        2 * Math.atan(Math.max(3.05, 3.16 / ratio) / 11.3),
      );
      const center = T.MathUtils.lerp(
        0.04,
        0.41,
        T.MathUtils.smoothstep(1.55 - ratio, 0, 0.5),
      );
      goal.set(center, 0.986, -0.41);
      aim.set(center, 1.89, 5.7485);
    } else if (mode === "desk") {
      goal.set(-0.33, 0.953, -0.365);
      aim.set(-0.79, 1.51, 0.94);
    } else if (mode === "notebook") {
      const book = objects.notebook;
      const portrait = ratio < 0.85;
      const span = Math.max(0.274, (portrait ? 0.176 : 0.373) / ratio);
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(span / 1.2));
      goal.copy(
        book.localToWorld(new T.Vector3(portrait ? -0.08 : 0, 0.021, 0)),
      );
      aim
        .set(0, 1, 0.24)
        .normalize()
        .multiplyScalar(0.6)
        .applyQuaternion(book.quaternion)
        .add(goal);
    } else if (mode === "rack") {
      camera.fov = T.MathUtils.radToDeg(
        2 * Math.atan(Math.max(0.83, 1.22 / ratio) / 2.86),
      );
      goal.set(1.53, 0.326, -0.56);
      aim.set(1.4, 0.52, 0.852);
    } else if (mode === "music") {
      camera.fov = T.MathUtils.radToDeg(
        2 * Math.atan(Math.max(0.86, 1.16 / ratio) / 2.85),
      );
      goal.set(1.526, 0.711, -0.623);
      aim.set(1.526, 1.525, 0.54);
    }
    const offset = aim.sub(goal);
    offset.applyAxisAngle(new T.Vector3(0, 1, 0), angle);
    offset.y += pitch * offset.length();
    aim.add(goal);
  }
  let fov = 26;
  function resize() {
    dirty = true;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const memory = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    const constrained =
      (memory ?? 8) <= 4 || navigator.hardwareConcurrency <= 4;
    const pixelBudget = constrained ? 2350000 : 4200000;
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        constrained ? 1.8 : 2.5,
        Math.sqrt(pixelBudget / (w * h)),
      ),
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    compose();
    fov = camera.fov;
  }
  function change(id: string) {
    if (id !== "notebook" && location.search === "?view=about")
      history.replaceState(history.state, "", location.pathname);
    mode = id;
    angle = pitch = 0;
    compose();
    q("#wide").setAttribute("aria-current", id === "wide" ? "page" : "false");
    for (const key of ["desk", "music", "rack", "notebook"])
      q("#" + key).setAttribute("aria-pressed", String(key === id));
  }
  // Start decoding the destination image while the camera moves.
  const detailImages: Record<string, string> = {
    projects: "/images/macintosh.webp",
    jordan: "/images/print.webp",
    jobs: "/textures/jobs.webp",
    travel: "/atlas.svg",
    ...Object.fromEntries(
      prints.map(({ slug }) => [slug, "/images/" + slug + ".webp"]),
    ),
  };
  function startZoom(id: string) {
    if (detailImages[id]) {
      const image = new Image();
      image.src = detailImages[id];
      void image.decode().catch(() => {});
    }
    const target = objects[id].position.clone();
    const offset = new T.Vector3(0, 0, 1);
    let width: number;
    let pixels = Math.min(innerWidth * 0.72, innerHeight * 0.82, 650);
    const print = prints.find((p) => p.slug === id);
    if (print) {
      width = print.height * print.aspect;
      pixels = Math.min(
        innerWidth * 0.88,
        innerHeight * 0.7 * print.aspect,
        860,
      );
    } else if (id === "projects") {
      // Face the display squarely so its projected width matches the CSS panel.
      target.copy(objects[id].localToWorld(new T.Vector3(0, 0.18, 0.1405)));
      objects[id].getWorldDirection(offset);
      width = 0.249;
      const measure = document.createElement("div");
      measure.style.cssText =
        "position:fixed;visibility:hidden;width:var(--mac-width)";
      document.body.append(measure);
      pixels = measure.getBoundingClientRect().width;
      measure.remove();
    } else if (id === "jobs") {
      width = 0.3;
      pixels = Math.min(innerWidth * 0.88, innerHeight * 0.44, 600);
    } else {
      width = id === "travel" ? 1.25 : 1.055;
    }
    const position = camera.position.clone();
    const direction = camera.getWorldDirection(new T.Vector3());
    const depth = target.clone().sub(position).dot(direction);
    const origin = position.clone().addScaledVector(direction, depth);
    const startFov = fov;
    const span = 2 * Math.tan(T.MathUtils.degToRad(startFov / 2));
    const distance = Math.max(
      id === "projects" ? 0 : 0.62,
      (width * innerHeight) / (span * pixels),
    );
    const end = target.clone().addScaledVector(offset, distance);
    const start = performance.now();
    return (now: number) => {
      const t = T.MathUtils.clamp((now - start) / 720, 0, 1);
      // Interpolate inverse depth so the object grows steadily in screen space.
      const progress =
        id === "projects" ? t * t * (3 - 2 * t) : t * t * (2.65 - 1.65 * t);
      const dolly =
        (progress * depth) / (distance + progress * (depth - distance));
      camera.position.lerpVectors(position, end, dolly);
      focus.lerpVectors(origin, target, dolly);
      fov = startFov;
      if (t === 1) {
        leaving = true;
        void navigate(paths[id], { info: { zoom: id } });
      }
    };
  }
  let zoom: ReturnType<typeof startZoom> | undefined;
  function action(id: string) {
    if (leaving || zoom) return;
    dirty = true;
    if (id === "rack" || id === "notebook") change(mode === id ? "wide" : id);
    else if (id === "deck" || id === "records") {
      if (mode !== "music") change("music");
      else if (id === "deck") music.toggle();
    } else if (paths[id]) {
      if (reduced) void navigate(paths[id]);
      else zoom = startZoom(id);
    } else change(id);
  }
  for (const key of buttons)
    q("#" + key).onclick = (e) => {
      e.preventDefault();
      action(key);
    };

  q("#pause").onclick = () => {
    dirty = true;
    paused = !paused;
    q("#pause").textContent = paused ? "Resume motion" : "Pause motion";
  };
  if (paused) q("#pause").textContent = "Resume motion";
  // Keep one room and audio instance for the lifetime of the client router.
  // Detach the scene while reading a detail page and skip WebGL work there.
  const home = q(".room"),
    header = q("header");
  q("#open-player").onclick = () => {
    // Opening the deck is a camera change, independent of playback.
    if (!home.isConnected || leaving) {
      void navigate("/", { info: { openPlayer: true } });
      return;
    }
    zoom = undefined;
    hint.hidden = true;
    change("music");
    dirty = true;
  };
  window.addEventListener("resize", () => {
    if (home.isConnected) resize();
  });
  if (location.search === "?view=about") change("notebook");
  resize();
  camera.position.copy(aim);
  focus.copy(goal);
  // Only a completed camera move owns a snapshot. Back/forward and shortcuts
  // may start from an entirely different camera position.
  const loading = q("#loading");
  let contextLost = false;
  let pending: { signal: AbortSignal; layer: HTMLCanvasElement } | undefined;
  function clearLayer() {
    pending?.layer.remove();
    pending = undefined;
  }
  document.addEventListener("navigation-failed", () => {
    if (!home.isConnected) return;
    leaving = false;
    clearLayer();
    dirty = true;
  });
  document.addEventListener("astro:before-preparation", (event) => {
    clearLayer();
    if (!home.isConnected) return;
    hint.hidden = true;
    const id = event.info?.zoom;
    zoom = undefined;
    leaving = true;
    event.signal.addEventListener("abort", () => {
      if (pending?.signal === event.signal) clearLayer();
      if (home.isConnected) {
        leaving = false;
        dirty = true;
      }
    }, { once: true });
    if (contextLost || reduced || !supportsViewTransitions || !id || paths[id] !== event.to.pathname) return;
    const load = event.loader;
    event.loader = async () => {
      await load();
      if (event.signal.aborted || event.defaultPrevented || contextLost || !home.isConnected) return;
      shimmer(0, false);
      const layer = lift(renderer, world, camera, objects[id]);
      if (layer) pending = { signal: event.signal, layer };
    };
  });
  document.addEventListener("astro:before-swap", (event) => {
    if (event.info?.openPlayer) event.newDocument.body.dataset.mode = "music";
    if (pending?.signal === event.signal && !event.signal.aborted) {
      event.newDocument.documentElement.classList.add("opening");
    }
  });
  document.addEventListener("astro:after-swap", () => {
    clearLayer();
    if (!document.body.classList.contains("home")) return;
    q(".room").replaceWith(home);
    q("header").replaceWith(header);
    leaving = false;
    zoom = undefined;
    down = drag = false;
    hint.hidden = true;
    const initialMode = location.search === "?view=about" ? "notebook" : "wide";
    change(document.body.dataset.mode === "music" ? "music" : initialMode);
    resize();
    camera.position.copy(aim);
    focus.copy(goal);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    room.spin(music.index, music.audio.currentTime, music.playing, 0, true);
    if (!contextLost) renderer.render(world, camera);
  });
  window.addEventListener("keydown", (e) => {
    if (home.isConnected && e.key === "Escape" && !leaving) {
      zoom = undefined;
      change("wide");
    }
  });

  const ray = new T.Raycaster(),
    pointer = new T.Vector2(),
    hint = q(".hint");
  function hit(e: PointerEvent) {
    pointer.set(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    );
    ray.setFromCamera(pointer, camera);
    const result = ray.intersectObjects(Object.values(objects), true)[0];
    if (!result) return "";
    let node = result.object;
    while (node.parent && node.parent !== world) node = node.parent;
    return node.name === "chair" || node.name === "mini" ? "" : node.name;
  }
  let drag = false,
    down = false,
    x = 0,
    y = 0,
    ax = 0,
    ay = 0;
  canvas.onpointerdown = (e) => {
    if (zoom || leaving) return;
    down = true;
    drag = false;
    x = e.clientX;
    y = e.clientY;
    ax = angle;
    ay = pitch;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (zoom || leaving) return;
    if (down) {
      if (Math.hypot(e.clientX - x, e.clientY - y) > 4) drag = true;
      if (drag && mode !== "music") {
        angle = T.MathUtils.clamp(
          ax + ((x - e.clientX) / innerWidth) * 1.65,
          -0.76,
          0.76,
        );
        pitch = T.MathUtils.clamp(
          ay + ((e.clientY - y) / innerHeight) * 0.45,
          -0.095,
          0.27,
        );
        compose();
        canvas.style.cursor = "grabbing";
        hint.hidden = true;
      }
    } else if (e.pointerType === "mouse") {
      const target = hit(e);
      const id = mode === "music" && target === "records" ? "" : target;
      hint.hidden = !id;
      canvas.style.cursor = id ? "pointer" : "grab";
      if (id) {
        hint.textContent =
          mode === id && (id === "rack" || id === "notebook")
            ? "Back to room"
            : mode === "music" && id === "deck"
              ? !music.playing
                ? "Play record"
                : "Pause record"
              : titles[id];
        hint.style.left =
          T.MathUtils.clamp(
            e.clientX,
            hint.offsetWidth / 2 + 8,
            innerWidth - hint.offsetWidth / 2 - 8,
          ) + "px";
        hint.style.top = Math.max(8, e.clientY - 52) + "px";
      }
    }
  };
  canvas.onpointerleave = () => {
    hint.hidden = true;
  };
  canvas.onpointercancel = () => {
    down = false;
  };
  canvas.onpointerup = (e) => {
    down = false;
    canvas.style.cursor = "grab";
    hint.hidden = true;
    const id = hit(e);
    if (drag && mode === "music" && Math.abs(e.clientX - x) > 32)
      music.select(e.clientX < x ? 1 : -1);
    else if (!drag && id) action(id);
    else if (!drag && mode !== "wide") change("wide");
  };
  const clock = new T.Timer();
  clock.connect(document);
  for (const key of [...buttons, "pause"])
    q("#" + key).addEventListener("click", () => {
      q("#" + key).blur();
    });
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    contextLost = true;
    loading.querySelector("span")!.textContent = "Restoring the room…";
    loading.hidden = false;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    // Three restores its GPU resources first. Keep the scene and audio alive.
    contextLost = false;
    renderer.shadowMap.needsUpdate = true;
    if (home.isConnected) resize();
    dirty = true;
  });
  let last = 0;
  function frame(now: number) {
    requestAnimationFrame(frame);
    if (contextLost || !home.isConnected || document.hidden || leaving) return;
    const moving =
      aim.distanceTo(camera.position) > 0.001 ||
      focus.distanceTo(goal) > 0.001 ||
      Math.abs(camera.fov - fov) > 0.01;
    if (!zoom && !moving && !dirty && (paused || now - last < 32)) return;
    dirty = false;
    last = now;
    clock.update(now);
    const dt = Math.min(0.2, clock.getDelta()),
      a = reduced ? 1 : 1 - Math.exp(-dt * (drag ? 18 : 6));
    zoom?.(now);
    if (!zoom) {
      camera.position.lerp(aim, a);
      focus.lerp(goal, a);
      fov += (camera.fov - fov) * a;
    }
    camera.lookAt(focus);
    const desired = camera.fov;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.fov = desired;
    shimmer(dt, !paused && !down && !zoom && (mode === "wide" || mode === "desk"));
    if (!paused) room.cool(dt);
    room.spin(
      music.index,
      music.audio.currentTime,
      music.playing,
      dt,
      paused,
    );
    renderer.render(world, camera);
    if (mode === "notebook") alignNotebookLinks();
    if (!loading.hidden) loading.hidden = true;
  }
  requestAnimationFrame(frame);
}
