import { socials } from "./socials";
import { addBadge } from "./badge";
import { email, story, company, drawMetis } from "./about";
import { prints } from "./prints";
import { buildMini } from "./mini";
import { buildRack } from "./rack";
import { makeChair } from "./chair";
import { vinyl } from "./vinyl";
import * as T from "three";
import {
  ball,
  batch,
  box,
  canvas,
  contact,
  group,
  line,
  mat,
  mesh,
  rnd,
  rod,
  surface,
  type XYZ,
} from "./forms";
const black = "#222225",
  chrome = mat("#9f9d99", 0.32, 0.36),
  cream = "#e6dac0";
// Begin fetching the visible artwork before the renderer starts building geometry.
export function roomTextures(onProgress: () => void) {
  const manager = new T.LoadingManager();
  manager.onProgress = onProgress;
  const loader = new T.TextureLoader(manager);
  const load = (url: string) => {
    const t = loader.load(url);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  return {
    load,
    manager,
    atlas: load("/atlas.svg"),
    poster: load("/textures/jordan.webp"),
    portrait: load("/textures/jobs.webp"),
    ink: load("/jobs-ink.svg"),
    finder: load("/finder.svg"),
    prints: prints.map(({ slug }) => load("/textures/" + slug + ".webp")),
  };
}

export function furnish(
  world: T.Scene,
  textures: ReturnType<typeof roomTextures>,
) {
  const { load, atlas, poster, portrait, ink, finder } = textures;
  const objects: Record<string, T.Group> = {};
  const object = (id: string, x: number, y: number, z: number) => {
    const g = group(world, x, y, z);
    g.name = id;
    objects[id] = g;
    return g;
  };
  const furniture = group(world);
  const seating = object("chair", 0, 0, 0);
  makeChair(seating);
  batch(seating);
  seating.traverse((node) => {
    if (
      node instanceof T.Mesh &&
      node.material.transparent &&
      !node.material.depthWrite &&
      node.geometry.type === "PlaneGeometry"
    )
      node.raycast = () => {};
  });
  const wood = mat("#ffffff", 0.47);
  wood.map = canvas(1024, 512, (c) => {
    c.fillStyle = "#482819";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 4600; i++) {
      c.strokeStyle = rnd() > 0.52 ? "#ce966a16" : "#18070430";
      c.beginPath();
      const y = rnd() * 512,
        x = rnd() * 1300 - 450;
      for (let j = x; j < x + 460; j += 12)
        c.lineTo(
          j,
          y +
            Math.sin(j * 0.012 + y * 0.014) * 4 +
            Math.sin(j * 0.024 + y * 0.09) * 2 +
            rnd(),
        );
      c.stroke();
    }
  });
  const wall = box(furniture, "#fafafa", 0, 2, -1.125, 24, 9, 0.05);
  const floor = box(furniture, "#efefef", 0, -0.025, 2, 24, 0.05, 18);
  wall.castShadow = floor.castShadow = false;
  contact(furniture, 0, 0.001, -1.08, 18, 0.24, 0.1);
  box(furniture, wood, -0.2, 0.725, -0.615, 1.91, 0.05, 0.81, 0.006);
  for (const x of [-1.117, 0.717]) {
    for (const z of [-0.965, -0.26]) {
      box(furniture, black, x, 0.364, z, 0.036, 0.71, 0.036, 0.003);
      contact(furniture, x, 0.002, z, 0.16, 0.13);
    }
    box(furniture, black, x, 0.018, -0.613, 0.036, 0.036, 0.74, 0.003);
  }
  contact(furniture, -0.2, 0.002, -0.56, 2.8, 1.45, 0.18);
  const map = object("travel", -0.56, 1.69, -1.073);
  box(map, black, 0, 0, 0, 1.25, 0.744, 0.044, 0.005);
  box(map, "#fff9ee", 0, 0, 0.022, 1.22, 0.714, 0.003);
  surface(map, atlas, 0, 0, 0.025, 1.182, 0.662);
  const jordan = object("jordan", 0.79, 1.64, -1.09);
  const art = surface(jordan, poster, 0, 0, 0.005, 1.055, 0.678);
  const uv = art.geometry.getAttribute("uv");
  [
    [0.073, 0.894],
    [0.94, 0.894],
    [0.073, 0.103],
    [0.94, 0.103],
  ].forEach(([x, y], i) => uv.setXY(i, x, y));
  for (const x of [-0.514, 0.514])
    for (const y of [-0.326, 0.326]) ball(jordan, chrome, x, y, 0.009, 0.007);
  contact(furniture, -0.54, 1.665, -1.098, 1.98, 1.13, 0.23, true);
  const jobs = object("jobs", jordan.position.x, 2.295, -1.09);
  const sheet = mesh(
    jobs,
    new T.PlaneGeometry(0.3, 0.444),
    new T.MeshBasicMaterial({ color: "#ffffff" }),
  );
  sheet.castShadow = false;
  surface(jobs, portrait, 0, 0, 0.001, 0.27, 0.414);
  const inscription = surface(jobs, ink, 0, 0, 0.0015, 0.3, 0.444);
  inscription.material.transparent = true;
  for (const [index, { slug, x, y, height, aspect }] of prints.entries()) {
    const print = object(slug, x, y, -1.089);
    const texture = textures.prints[index];
    surface(print, texture, 0, 0, 0, height * aspect, height);
  }
  const cool = buildRack(object("rack", 1.53, 0, -0.77));
  contact(furniture, 1.53, 0.002, -0.73, 1.77, 1.17, 0.49);
  const records = object("records", 1.777, 0.604, -0.716);
  const deck = object("deck", 1.284, 0.604, -0.7);
  contact(furniture, 1.284, 0.604, -0.7, 0.68, 0.49, 0.46);
  contact(furniture, 1.777, 0.604, -0.716, 0.62, 0.48, 0.49);
  const spin = vinyl(deck, records, wood, load);
  const lamp = group(world, -0.997, 0.75, -0.6);
  const orange = mat("#dc571d", 0.32, 0.19);
  rod(lamp, orange, [0, 0.002, 0], [0, 0.029, 0], 0.088, 0.078, 40);
  const joints: XYZ[] = [
    [0, 0.024, 0],
    [-0.101, 0.247, 0],
    [0.103, 0.411, 0],
  ];
  for (let i = 0; i < 3; i++) {
    const [x, y, z] = joints[i];
    rod(lamp, chrome, [x, y, -0.025], [x, y, 0.025], 0.017);
    if (i < 2)
      for (const offset of [-0.015, 0.015])
        rod(
          lamp,
          orange,
          [x + offset, y, 0],
          [joints[i + 1][0] + offset, joints[i + 1][1], 0],
          0.007,
        );
  }
  line(
    lamp,
    black,
    [
      [0, 0.018, 0],
      [-0.11, 0.235, -0.015],
      [0.074, 0.439, 0.003],
      [0.135, 0.39, 0],
    ],
    0.002,
  );
  const head = group(lamp, 0.14, 0.335, 0.01);
  head.rotation.z = 0.42;
  rod(head, orange, [0, -0.051, 0], [0, 0.04, 0], 0.084, 0.041, 40);
  rod(head, orange, [0, 0.039, 0], [0, 0.092, 0], 0.032, 0.026);
  const bulb = mat("#fff3cc");
  bulb.emissive.set("#ffbd64");
  ball(head, bulb, 0, -0.053, 0, 0.079, 0.009, 0.079);
  const light = new T.PointLight(0xffb968, 0.55, 0.96, 1.65);
  lamp.add(light);
  light.position.set(0.19, 0.234, 0.01);
  const cup = group(furniture, -0.75, 0.751, -0.57);
  const porcelain = mat("#fef4df", 0.27);
  const coffee = mat("#321507", 0.19);
  // A hollow ceramic wall leaves a visible band above the coffee.
  const cupProfile = [
    [0, 0],
    [0.04, 0],
    [0.042, 0.002],
    [0.046, 0.096],
    [0.0453, 0.0976],
    [0.0437, 0.0983],
    [0.0421, 0.0976],
    [0.0414, 0.096],
    [0.038, 0.008],
    [0, 0.008],
  ].map(([radius, height]) => new T.Vector2(radius, height));
  mesh(cup, new T.LatheGeometry(cupProfile, 64), porcelain);
  rod(cup, coffee, [0, 0.076, 0], [0, 0.078, 0], 0.0407, 0.0408, 64);
  line(
    cup,
    "#fef4df",
    [
      [-0.04, 0.079, 0],
      [-0.074, 0.079, 0],
      [-0.074, 0.035, 0],
      [-0.041, 0.023, 0],
    ],
    0.006,
  );
  const book = object("notebook", 0.411, 0.751, -0.59);
  book.rotation.y = 0.14;
  box(book, black, 0, 0.003, 0, 0.335, 0.006, 0.232, 0.003);
  const companyBounds = new T.Box3();
  const emailBounds = new T.Box3();
  const socialBounds = socials.map(() => new T.Box3());
  function mark(bounds: T.Box3, left: number, right: number, top: number, bottom: number) {
    // Convert the ink bounds to local coordinates on the curved left page.
    for (const u of [left, right]) {
      const t = 1 - u / 384;
      const h = 0.015 + 0.014 * (1 - t) * (1 - Math.exp(-12 * t));
      for (const v of [top, bottom])
        bounds.expandByPoint(
          new T.Vector3(-0.161 * t, h, 0.221 * (v / 540 - 0.5)),
        );
    }
  }
  // The two page blocks curl up from a shared sewn gutter.
  for (const side of [-1, 1]) {
    const paper = mat("#fff8e6", 0.9);
    paper.map = canvas(768, 1080, (c) => {
      c.scale(2, 2);
      c.fillStyle = "#fff";
      c.fillRect(0, 0, 384, 540);
      c.fillStyle = "#b9c5d3";
      for (let y = 54; y < 520; y += 21) c.fillRect(22, y, 340, 1);
      if (side === -1) {
        c.fillStyle = "#172d4c";
        c.font = 'italic 17px "Bradley Hand", "Segoe Print", cursive';
        const quote = "the best way to predict the future is to invent it";
        // Keep the same irregular pen strokes each time the room loads.
        const advances = Array.from(
          quote,
          (letter, i) =>
            c.measureText(letter).width * (1 + 0.105 * Math.sin(i * 4.7)) +
            (letter === " " ? 1.5 : 0),
        );
        c.save();
        c.translate(23, 102);
        c.scale(332 / advances.reduce((sum, w) => sum + w, 0), 1);
        let x = 0;
        for (let i = 0; i < quote.length; i++) {
          const drift =
            -i * 0.36 + 3.1 * Math.sin(i * 0.31) + 0.95 * Math.sin(i * 2.42);
          c.save();
          c.translate(x, drift);
          c.rotate(
            -0.04 + 0.105 * Math.cos(i * 0.31) + 0.094 * Math.sin(i * 1.8),
          );
          c.scale(1, 1 + 0.092 * Math.cos(i * 3.7));
          c.globalAlpha = 0.93 + 0.07 * Math.cos(i * 2.5);
          c.fillText(quote[i], 0, 0);
          c.restore();
          x += advances[i];
        }
        c.restore();
        c.strokeStyle = "#172d4c";
        c.lineWidth = 1.55;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(25, 127);
        c.bezierCurveTo(94, 123, 144, 130, 218, 125);
        c.quadraticCurveTo(286, 122, 351, 124);
        c.stroke();
        c.font = 'italic 18px "Bradley Hand", "Segoe Print", cursive';
        [...story, email].forEach((line, i) => {
          if (!line) return;
          const x = 26 + 2.2 * Math.sin(i * 7);
          const y = line === email ? 493 : 157 + i * 21 + Math.cos(i * 3);
          const at = line.indexOf(company);
          const advances = Array.from(
            line,
            (letter, k) =>
              c.measureText(letter).width *
              (1 + 0.044 * Math.sin(i * 5 + k * 2.6)),
          );
          const logoWidth = 78;
          const logoGap = 16;
          const scale =
            at < 0
              ? Math.min(1, 326 / advances.reduce((a, b) => a + b, 0))
              : Math.min(
                  1,
                  (356 - x - logoWidth - logoGap - 8) /
                    advances.slice(0, at).reduce((a, b) => a + b, 0),
                );
          let pen = x,
            left = x,
            right = x;
          for (let k = 0; k < line.length; k++) {
            if (k === at) {
              left = pen + logoGap;
              drawMetis(c, left, y, logoWidth);
              right = pen = left + logoWidth;
              k += company.length - 1;
              continue;
            }
            const phase = i * 4.76 + k;
            c.save();
            c.translate(
              pen,
              y + 1.02 * Math.sin(phase * 0.31) + 0.37 * Math.sin(phase * 1.89),
            );
            c.rotate(
              0.038 * Math.sin(phase * 1.56) + 0.018 * Math.cos(phase * 0.31),
            );
            c.scale(scale, 1 + 0.043 * Math.cos(phase * 3.1));
            c.globalAlpha = 0.945 + 0.055 * Math.sin(phase * 1.7);
            c.fillText(line[k], 0, 0);
            c.restore();
            pen += advances[k] * scale;
          }
          if (line === email) {
            left = x;
            right = pen;
          } else if (at < 0) return;
          const bounds = line === email ? emailBounds : companyBounds;
          mark(bounds, left - 4, right + 4, y - 22, y + 6);
        });
        socials.forEach(({ x, y, tilt, ink, sketch }, i) => {
          c.save();
          c.translate(x, y);
          c.rotate(tilt);
          c.translate(-14, -14);
          c.lineJoin = "round";
          c.lineWidth = 1.85;
          c.stroke(new Path2D(ink));
          c.globalAlpha = 0.62;
          c.lineWidth = 0.95;
          c.stroke(new Path2D(sketch));
          c.restore();
          mark(socialBounds[i], x - 20, x + 20, y - 20, y + 20);
        });
      }
    });
    if (side === 1) {
      const page = paper.map;
      new T.ImageLoader(textures.manager).load(
        "/textures/notebook.webp",
        (image) => {
          const c = page.image.getContext("2d");
          c.save();
          c.translate(116, 152);
          c.rotate(-0.087);
          c.shadowColor = "#21160655";
          c.shadowOffsetY = 4;
          c.shadowBlur = 9;
          c.fillStyle = "#fffcf6";
          c.fillRect(-79, -103, 158, 212);
          c.shadowColor = "transparent";
          c.drawImage(image, -72, -96, 144, 192);
          c.restore();
          page.needsUpdate = true;
        },
      );
    }
    box(book, cream, side * 0.082, 0.01, 0, 0.157, 0.009, 0.221, 0.003);
    const leaves = new T.PlaneGeometry(0.161, 0.221, 32, 1);
    leaves.rotateX(-Math.PI / 2);
    const pos = leaves.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = 0.5 + (side * pos.getX(i)) / 0.161;
      pos.setY(i, 0.015 + 0.014 * (1 - t) * (1 - Math.exp(-12 * t)));
    }
    leaves.computeVertexNormals();
    mesh(book, leaves, paper, side * 0.0805, 0, 0);
    for (const z of [-0.1105, 0.1105]) {
      const edge = leaves.clone();
      const attr = edge.attributes.position;
      for (let i = 0; i < attr.count; i++) {
        if (attr.getZ(i) > 0) attr.setY(i, 0.007);
        attr.setZ(i, z);
      }
      edge.computeVertexNormals();
      const pages = mat("#ede1c6");
      pages.side = T.DoubleSide;
      mesh(book, edge, pages, side * 0.0805, 0, 0);
    }
  }
  box(book, "#ae4033", -0.005, 0.014, 0.121, 0.009, 0.001, 0.043);
  // Parker Jotter in stainless steel with a gold arrow clip.
  const pen = group(book, 0.113, 0.0246, 0.003);
  pen.rotation.order = "YXZ";
  pen.rotation.y = -0.4;
  pen.rotation.x = -0.032;
  const steel = new T.MeshBasicMaterial({ vertexColors: true });
  const gold = mat("#dfad53", 0.26, 0.24);
  // Turn the barrel profile in millimetres. Soft longitudinal highlights
  // suggest brushed metal without a separate environment texture.
  const profile = [
    [-64, 3.9],
    [-63.6, 4.3],
    [-62, 4.55],
    [-43, 4.95],
    [-12, 5.25],
    [-6, 5.25],
    [-5.6, 5.05],
    [-5.25, 5.05],
    [-5, 5.23],
    [14, 4.96],
    [38, 4.18],
    [53, 3.1],
    [57, 2.6],
    [57.3, 2.35],
    [57.6, 2.45],
    [64, 1.25],
    [64.5, 0.95],
  ];
  const barrel = new T.LatheGeometry(
    profile.map(([z, r]) => new T.Vector2(r / 1000, z / 1000)),
    48,
  );
  barrel.rotateX(Math.PI / 2);
  const normal = barrel.getAttribute("normal");
  const tones = [];
  for (let i = 0; i < normal.count; i++) {
    const x = normal.getX(i);
    const shine =
      0.23 +
      0.45 * Math.exp(-Math.pow((x + 0.34) / 0.36, 2)) +
      0.35 * Math.exp(-Math.pow((x + 0.85) / 0.12, 2)) +
      0.48 * Math.exp(-Math.pow((x - 0.79) / 0.15, 2));
    tones.push(shine * 0.96, shine, shine * 1.04);
  }
  barrel.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
  mesh(pen, barrel, steel);
  rod(pen, chrome, [0, 0, -0.07], [0, 0, -0.0638], 0.0033, 0.0035, 32);
  rod(pen, gold, [0, 0, -0.064], [0, 0, -0.0628], 0.00445, 0.0046, 32);
  rod(pen, black, [0, 0, -0.00565], [0, 0, -0.00522], 0.00515, 0.00515, 32);
  rod(pen, chrome, [0, 0, 0.064], [0, 0, 0.0665], 0.00085, 0.00045);
  ball(pen, black, 0, 0, 0.0665, 0.00045);
  const clip = group(pen);
  clip.rotation.z = -0.32;
  box(clip, gold, 0, 0.0049, -0.061, 0.0038, 0.003, 0.004, 0.0006);
  box(clip, gold, 0, 0.0062, -0.044, 0.0023, 0.001, 0.037, 0.0004);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      box(
        clip,
        gold,
        side * 0.0014,
        0.0062,
        -0.06 + i * 0.0019,
        0.0015,
        0.00085,
        0.0027,
        0.0002,
      ).rotation.y = -side * 0.52;
    }
  }
  const arrow = new T.Shape();
  arrow.moveTo(-0.00255, 0.027);
  arrow.lineTo(0, 0.019);
  arrow.lineTo(0.00255, 0.027);
  arrow.closePath();
  mesh(clip, new T.ShapeGeometry(arrow), gold, 0, 0.0066, 0).rotation.x =
    -Math.PI / 2;
  contact(pen, 0.001, -0.0041, 0, 0.021, 0.16, 0.36);
  for (const [x, z, w, d] of [
    [book.position.x, book.position.z, 0.52, 0.36],
    [-0.75, -0.57, 0.21, 0.18],
    [-0.99, -0.6, 0.31, 0.29],
    [-0.44, -0.72, 0.62, 0.6],
  ])
    contact(furniture, x, 0.751, z, w, d, 0.4);
  const mac = object("projects", -0.454, 0.751, -0.72);
  mac.rotation.y = 0.29;
  box(mac, "#aea48e", 0, 0.014, 0, 0.231, 0.027, 0.226, 0.008);
  box(mac, "#cec4ae", 0, 0.179, -0.029, 0.235, 0.325, 0.206, 0.017);
  box(mac, cream, 0, 0.18, 0.088, 0.249, 0.337, 0.105, 0.014);
  box(mac, "#8b8170", 0, 0.218, 0.14, 0.21, 0.167, 0.014, 0.009);
  box(mac, "#242426", 0, 0.218, 0.147, 0.192, 0.146, 0.01, 0.009);
  box(mac, black, 0.057, 0.071, 0.142, 0.093, 0.007, 0.004, 0.002);
  box(mac, "#978971", 0.088, 0.071, 0.142, 0.032, 0.019, 0.002, 0.003);
  addBadge(mac);
  for (let i = 0; i < 8; i++)
    box(mac, "#655f53", -0.118, 0.065 + i * 0.008, -0.055, 0.002, 0.004, 0.104);
  // The idle display is the Finder window rendered by /projects/.
  surface(mac, finder, 0, 0.218, 0.1525, 0.177, 0.132);
  contact(mac, 0, 0.0007, 0, 0.41, 0.42, 0.65);
  const keyboardX = 0.038;
  const mouseX = keyboardX + 0.219;
  contact(mac, keyboardX, 0.0007, 0.311, 0.51, 0.211, 0.65);
  contact(mac, mouseX, 0.0007, 0.29, 0.126, 0.147, 0.62);
  const keyboard = group(mac, keyboardX, 0.008, 0.311);
  keyboard.rotation.y = 0.14;
  box(keyboard, cream, 0, 0, 0, 0.33, 0.02, 0.132, 0.006);
  box(keyboard, "#453f39", 0, 0.01, 0, 0.309, 0.002, 0.111);
  // All keys except the space bar share one rounded mesh.
  const key = box(keyboard, "#d5cbb4", 0, 0, 0, 0.019, 0.012, 0.018, 0.002);
  key.removeFromParent();
  const keys = new T.InstancedMesh(key.geometry, key.material, 14 * 5 - 8);
  keys.castShadow = keys.receiveShadow = true;
  const position = new T.Matrix4();
  let slot = 0;
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 14; i++) {
      if (j === 4 && i > 2 && i < 11) continue;
      keys.setMatrixAt(
        slot++,
        position.makeTranslation(
          -0.141 + i * 0.02165,
          0.017,
          -0.043 + j * 0.021,
        ),
      );
    }
  keyboard.add(keys);
  box(keyboard, cream, 0, 0.017, 0.042, 0.169, 0.012, 0.019, 0.002);
  box(mac, cream, mouseX, 0.018, 0.29, 0.063, 0.03, 0.092, 0.009);
  const mouseCord = line(
    mac,
    "#756d5e",
    [
      [mouseX, 0.013, 0.25],
      [0.195, 0.004, 0.168],
      [0.137, 0.005, 0.073],
      [0.105, 0.018, 0],
    ],
    0.003,
  );
  furniture.attach(mouseCord);
  const mini = object("mini", -0.162, 0.751, -0.78);
  buildMini(mini);
  for (const g of [mac, mini, lamp, book, map, jordan]) batch(g);
  // Invisible touch volumes follow the mesh in every camera view.
  const touch = new T.MeshBasicMaterial({ visible: false });
  const pad = box(book, touch, 0, 0.016, 0, 0.335, 0.07, 0.232);
  pad.castShadow = false;
  return {
    objects,
    companyBounds,
    emailBounds,
    socialBounds,
    spin,
    cool,
  };
}
