import { pins } from "./atlas";

// Single-stroke lettering keeps the pen marks identical on the wall and in the atlas.
const letters: Record<string, string> = {
  B:"M1 14L1 0C11 -1 10 6 2 7C13 5 12 14 1 14",
  G:"M10 2C2 -4 -4 15 5 14Q10 13 10 8L6 8",
  J:"M4 1L10 0M8 1C9 16 3 17 0 11",
  K:"M1 0L1 14M10 0L2 8L10 14",
  U:"M1 0Q-1 16 5 14Q10 14 10 0",
  V:"M0 0L5 14L11 0",
  Y:"M0 0L5 7L10 0M5 7L5 14",
  ",":"M1 13L0 17",
  "-":"M0 8L8 7",
  "“":"M1 4L3 0M6 4L8 0",
  "”":"M1 4L3 0M6 4L8 0",
  A: "M0 14L5 0L9 14M2 9L8 8",
  C: "M9 2C2 -4 -4 18 8 13",
  D: "M1 14L1 0Q15 4 1 14",
  E: "M9 0L1 1L1 14L9 13M1 7L7 6",
  F: "M1 14L1 1L10 0M1 7L7 6",
  H: "M1 0L0 14M9 0L8 14M1 8L8 7",
  I: "M4 1L3 14",
  L: "M1 0L1 14L9 13",
  M: "M0 14L1 0L5 9L10 0L10 14",
  N: "M0 14L1 0L9 14L10 0",
  O: "M6 0C-1 -1 -2 15 4 14C10 14 12 0 5 0",
  P: "M1 14L1 0C13 -1 10 7 1 8",
  R: "M1 14L1 0C12 -1 11 6 2 7L10 14",
  S: "M9 1C4 -2 -4 4 5 7S6 17 0 13",
  T: "M0 1L11 0M6 1L5 14",
  W: "M0 0L2 14L6 5L9 14L13 0",
};
function write(text: string, x: number, y: number, angle: number, size = 1, right = false) {
  let pen = 0;
  const paths = Array.from(text.toUpperCase(), (c, i) => {
    const path = letters[c];
    const glyph = path
      ? `<path transform="translate(${pen} ${Math.sin(i * 4) * 0.75}) rotate(${Math.cos(i * 3) * 3})" d="${path}"/>`
      : "";
    pen += c === " " ? 7 : c === "I" ? 8 : c === "W" ? 16 : 13;
    return glyph;
  }).join("");
  if (right) x -= pen * size;
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size}) skewX(-8)" stroke-width="2.65">${paths}</g>`;
}
export function marker() {
  const [cape, ams, london, sf] = pins;
  const pos = (p: typeof cape) => `${p.x} ${p.y}`;
  const art = `
 ${write("“Travel is fatal to prejudice,", 995, -36, -1, .78, true)}
 ${write("bigotry and narrow-mindedness”", 995, -16, -1, .78, true)}
 ${write("- Mark Twain", 995, 4, -2, .68, true)}
 <path stroke-width="3.8" stroke-dasharray="12 8 7 8 14 9 9 6" d="M${pos(cape)} C675 314 696 180 648 110 Q636 89 ${pos(ams)} M${pos(london)} C535 63 442 77 364 88 Q265 103 ${pos(sf)}"/>
 <path stroke-width="3.4" d="M${pos(ams)} Q622 62 ${pos(london)} M668 225l8 -12 7 13 M400 76l-15 9 16 5"/>
 <path stroke-width="2.5" d="M140 53 Q185 69 200 124 M542 38 Q599 44 612 69 M630 27 Q629 59 627 70 M526 447 Q583 421 607 377"/>
 ${[cape, sf]
   .map(
     (p, i) => `<g transform="translate(${pos(p)}) rotate(${i ? 16 : -10})">
 <path stroke-width="3.6" d="M6 -11C-12 -16 -19 7 -5 11C13 17 18 -9 4 -12Q-2 -14 -7 -10"/>
 <path stroke-width="4.4" d="M-4 -4L4 4M-4 4L4 -4"/></g>`,
   )
   .join("")}
 ${[london, ams].map((p) => `<path stroke-width="4.5" d="M${pos(p)}m-1 1q-1 -4 2 -2q2 3 -2 2"/>`).join("")}
 ${pins.map((p) => write(p.name, p.label[0], p.label[1], p.label[2])).join("")}
 `;
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
 <defs><g id="ink">${art}</g></defs>
 <use href="#ink" stroke="#fff9ee" opacity=".78" transform="translate(1 1.3)"/>
 <use href="#ink" stroke="#da361e"/>
 </g>`;
}
