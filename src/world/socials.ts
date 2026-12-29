// Pen paths in a 28-unit square, positioned in left-page coordinates.
export const socials = [
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/liambakker/",
    x: 43, y: 430, tilt: -0.085,
    ink: "M3 1 Q15 0 25 1.1 Q27.6 1.2 27 5 L26.7 25 Q26.4 27.5 23 27 Q14 26.3 3 27.2 Q.7 27 1 23 L.6 4 Q1 1 3 1Z",
    paper: "M5 10.6 L9.2 10.4 9 23 5.1 23.2Z M4.7 6.4 C4.6 3.3 9.5 3 9.5 6.3 C9.6 9.3 4.8 9.6 4.7 6.4Z M11.5 10.7 L15.3 10.5 15.2 12.3 C18.4 8 23.8 10 23.4 15.8 L23.7 22.8 19.6 23 19.5 16 C19.3 12.2 15.4 13 15.5 16.4 L15.4 23.2 11.6 23Z",
    sketch: "M.4 18 L1.7 .3 20 .6 M25.7 2 L27.9 8 M28 15 L26 27.6 9 26 M-1 23 L3 18 M3 28 L6 25",
  },
  {
    name: "X",
    url: "https://x.com/liambakk",
    x: 102, y: 431, tilt: 0.065,
    ink: "M.6 1.6 L9.7 1 Q12.7 6 16 10 L23.6 1.2 27.3 .6 17.6 12.3 Q22.8 20.4 27.8 26.6 L18.5 27 11.7 17.4 4 26.9 .5 27.4 10.1 15 Q4.8 8.3 .6 1.6Z",
    paper: "M5.2 3.7 L8.5 3.6 23.3 24.4 19.8 24.1Z",
    sketch: "M-.4 .8 Q7.6 10.3 11 16 M16 9 L25.8 -.3 M2 28 L12 16 M13 6 L28 27.6 M18 26 L25.5 26.9",
  },
  {
    name: "GitHub",
    url: "https://github.com/liambakk",
    x: 161, y: 429, tilt: -0.075,
    ink: "M10.3 27.2 C-4.4 23 -2.4 1.2 13 .5 C29 -.6 33 21.9 17.8 27 Q18.4 20.6 16.4 19.5 C23 18.8 24 13 21.4 9.5 Q22 7.6 21.5 5.3 Q19.7 5.3 17 7 Q14 6.1 11 7.1 Q8 5.2 6.5 5.5 Q5.9 7.6 6.6 9.6 C3.7 14.7 6.6 18.9 11.6 19.4 L10.6 21.4 C7.3 22.6 7.6 18.8 4.9 19.4 Q6.1 20 7.1 22.1 Q8 24 10.4 23.4 Z",
    paper: "",
    sketch: "M-.3 16 Q-.1 2.1 12.5 -.2 M17 .3 Q28 2 28 15 M19.5 26.9 Q26.4 23.7 27.6 17 M9 27 Q4 25 2 20 M4 7 L9 2",
  },
];

export function drawSocial(c: CanvasRenderingContext2D, icon: typeof socials[number]) {
  const outline = new Path2D(icon.ink);
  c.save();
  c.translate(icon.x, icon.y);
  c.rotate(icon.tilt);
  c.translate(-14, -14);
  c.fillStyle = c.strokeStyle = "#172d4c";
  c.lineJoin = c.lineCap = "round";
  c.lineWidth = 0.85;
  c.stroke(outline);
  c.globalAlpha = 0.68;
  c.stroke(new Path2D(icon.sketch));

  // Overlapping diagonal pen passes with uneven pressure and spacing.
  c.clip(outline);
  c.globalAlpha = 0.46;
  c.fill(outline);
  for (let i = 0; i < 42; i++) {
    const y = i * 1.45 + 0.45 * Math.sin(i * 3.3 + icon.x);
    c.globalAlpha = 0.76 + 0.2 * Math.sin(i * 2.6);
    c.lineWidth = 1.13 + 0.36 * Math.cos(i * 4.7);
    c.beginPath();
    c.moveTo(-1, y);
    c.quadraticCurveTo(12, y - 10 + Math.sin(i), 30, y - 30 + Math.cos(i));
    c.stroke();
  }
  c.globalAlpha = 1;
  c.fillStyle = "#fff";
  c.fill(new Path2D(icon.paper));
  c.restore();
}
