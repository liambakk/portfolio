export const email = "liam@bakk3r.com";
export const company = "Metis";
export const companyUrl = "https://metis.inc";
export const story = [
  "I’m Liam, originally from South",
  "Africa and now in the Bay.",
  "",
  "I’ve spent years building products,",
  "from Chrome extensions to platforms",
  "that change how people work in some",
  "of the world’s most critical industries.",
  "",
  "Currently I’m the founder and CEO of Metis,",
  "where we’re building the intelligence",
  "layer for enterprise AI.",
];

// Hand-traced from the five rows and letterforms of https://metis.inc/metis.svg.
export function drawMetis(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.026);
  c.transform(width / 574, 0, -0.008, 0.135, 0, -15);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = 12;
  c.stroke(
    new Path2D(
      "M28 8 Q67 6 114 9 M17 34 Q66 32 127 34 M5 59 Q73 57 140 60 M17 83 Q40 85 61 83 M83 84 L127 83 M31 109 L61 109 M84 109 L114 108",
    ),
  );
  c.lineWidth = 13;
  c.stroke(
    new Path2D(
      "M193 110 L195 7 L202 7 Q224 62 241 109 L247 109 L287 6 L293 7 L292 111 M320 71 Q355 69 382 70 C385 18 312 16 319 79 Q324 126 378 99 M426 14 Q422 55 424 93 Q424 114 444 107 M409 41 L444 39 M471 39 L469 108 M471 6 L472 10 M553 47 C543 23 498 32 501 54 C505 76 558 61 554 91 C551 115 508 117 499 96",
    ),
  );
  c.globalAlpha = 0.48;
  c.lineWidth = 4;
  c.stroke(
    new Path2D(
      "M191 114 L199 9 M246 111 L290 3 M322 73 L380 67 M423 13 L427 92 M13 36 L119 32",
    ),
  );
  c.restore();
}
