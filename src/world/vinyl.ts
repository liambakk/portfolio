import * as T from "three";
import { box, group, rod, mat, canvas, surface, batch, mesh } from "./forms";

export const albums = [
  {
    src: "/audio/dark-fantasy.mp3",
    label: "My Beautiful Dark Twisted Fantasy",
    duration: 281,
    cover: "/textures/dark-fantasy.webp",
    title: "Dark Fantasy",
    artist: "Kanye West",
    color: "#ffd880",
    paper: "#aa172a",
  },
  {
    src: "/audio/shine-on-you-crazy-diamond.mp3",
    label: "Wish You Were Here · Radio version",
    duration: 209,
    cover: "/textures/wish-you-were-here.webp",
    title: "Shine On You Crazy Diamond",
    artist: "Pink Floyd",
    color: "#bc3828",
    paper: "#eee9dc",
  },
  {
    src: "/audio/yo-yo-ma-prelude.mp3",
    label: "J. S. Bach · Prélude in G Major, BWV 1007",
    duration: 149,
    cover: "/textures/six-evolutions.webp",
    title: "Cello Suite No. 1",
    artist: "Yo-Yo Ma",
    color: "#ffe4a2",
    paper: "#193836",
  },
  {
    src: "/audio/brothers-in-arms.mp3",
    label: "Brothers in Arms",
    duration: 299,
    cover: "/textures/brothers-in-arms.webp",
    title: "Brothers in Arms",
    artist: "Dire Straits",
    color: "#f8662c",
    paper: "#162740",
  },
];
export function vinyl(
  deck: T.Group,
  rack: T.Group,
  wood: T.Material,
  load: (url: string) => T.Texture,
) {
  const black = "#18181a",
    silver = mat("#c7c3bc", 0.31, 0.38);
  box(deck, wood, 0, 0.041, 0, 0.46, 0.072, 0.36, 0.009);
  box(deck, "#373534", 0, 0.079, 0, 0.452, 0.01, 0.35, 0.004);
  for (const x of [-0.17, 0.17])
    for (const z of [-0.135, 0.135])
      rod(deck, black, [x, 0, z], [x, 0.018, z], 0.023);
  const cylinder = (
    g: T.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    m: T.Material | string,
  ) => rod(g, m, [x, y, z], [x, y + h, z], r, r, 80);
  cylinder(deck, -0.042, 0.082, 0, 0.157, 0.02, silver);
  cylinder(deck, -0.042, 0.102, 0, 0.156, 0.005, black);
  cylinder(deck, 0.164, 0.084, -0.108, 0.036, 0.035, black);
  cylinder(deck, 0.164, 0.119, -0.108, 0.026, 0.012, silver);
  cylinder(deck, 0.174, 0.084, 0.129, 0.02, 0.014, silver);
  box(deck, "#e68538", 0.138, 0.087, 0.129, 0.008, 0.006, 0.018);
  box(deck, silver, -0.145, 0.043, 0.181, 0.116, 0.023, 0.002);
  for (let k = 0; k < 6; k++)
    box(deck, black, -0.19 + k * 0.008, 0.043, 0.183, 0.004, 0.012, 0.001);
  batch(deck);
  const disc = group(deck, -0.042, 0.108, 0);
  const texture = canvas(768, 768, (c) => {
    const fill = c.createConicGradient(0, 384, 384);
    [
      "#080809",
      "#373638",
      "#101011",
      "#0a0a0c",
      "#464647",
      "#0a0a0c",
      "#080809",
    ].forEach((color, i) => fill.addColorStop(i / 6, color));
    c.fillStyle = fill;
    c.fillRect(0, 0, 768, 768);
    for (let n = 130; n < 380; n += 3) {
      c.strokeStyle = n % 23 < 3 ? "#000b" : "#ffffff22";
      c.beginPath();
      c.arc(384, 384, n, 0, 2 * Math.PI);
      c.stroke();
    }
  });
  const record = mesh(
    disc,
    new T.CircleGeometry(0.151, 96),
    new T.MeshBasicMaterial({ map: texture }),
  );
  record.rotation.x = -Math.PI / 2;
  const label = mat(albums[0].color);
  cylinder(disc, 0, 0, 0, 0.046, 0.001, label);
  cylinder(disc, 0, 0.001, 0, 0.003, 0.01, silver);
  for (let i = 0; i < 3; i++)
    box(
      disc,
      black,
      0,
      0.0016,
      0.014 + i * 0.005,
      0.033 - i * 0.005,
      0.0005,
      0.002,
    );
  const arm = group(deck, 0.164, 0.137, -0.108);
  rod(arm, silver, [0, 0, -0.04], [0, 0, 0.143], 0.005);
  rod(arm, silver, [0, 0, 0.143], [-0.023, -0.006, 0.19], 0.005);
  rod(arm, black, [0, 0, -0.044], [0, 0, -0.014], 0.015);
  box(arm, black, -0.026, -0.012, 0.193, 0.019, 0.019, 0.04, 0.003).rotation.y =
    -0.45;
  box(arm, "#b74226", -0.03, -0.024, 0.201, 0.013, 0.008, 0.016);
  box(rack, black, 0, 0.026, -0.032, 0.385, 0.052, 0.292, 0.006);
  for (const s of [-1, 1])
    box(rack, black, s * 0.184, 0.069, -0.032, 0.016, 0.089, 0.294, 0.003);
  const stack = albums.map((album) => {
    const cover = group(rack);
    box(cover, album.paper, 0, 0, 0, 0.337, 0.337, 0.009, 0.002);
    surface(cover, load(album.cover), 0, 0, 0.005, 0.335, 0.335);
    return cover;
  });
  let angle = 0,
    first = true;
  return (
    index: number,
    elapsed: number,
    playing: boolean,
    dt: number,
    instant: boolean,
  ) => {
    const a = instant || first ? 1 : 1 - Math.exp(-dt * 10);
    first = false;
    stack.forEach((cover, i) => {
      const k = (i - index + stack.length) % stack.length;
      const dest = 0.049 - k * 0.056;

      cover.position.z += (dest - cover.position.z) * a;
      const lift = Math.sin(
        Math.PI * Math.min(1, Math.abs(cover.position.z - dest) / 0.168),
      );
      cover.position.y = 0.225 + 0.013 * k + 0.075 * lift;
      cover.rotation.x +=
        (-0.22 - k * 0.053 - 0.26 * lift - cover.rotation.x) * a;
      cover.rotation.z += ((k % 2 ? 1 : -1) * 0.024 * k - cover.rotation.z) * a;
    });
    label.color.set(albums[index].color);
    if (!instant) angle = (-elapsed * 2 * Math.PI) / 1.8;
    disc.rotation.y = angle;
    arm.rotation.y += ((playing ? -0.31 : 0.1) - arm.rotation.y) * a;
  };
}
