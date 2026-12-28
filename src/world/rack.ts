import nvidia from "./nvidia.svg?raw";
import * as T from "three";
import {
  batch,
  box,
  canvas,
  group,
  line,
  mat,
  mesh,
  rod,
  surface,
} from "./forms";

// A shallow, front-facing chassis. The deck and record bin sit at y = .604.
export function buildRack(rack: T.Group) {
  const graphite = mat("#191a1b", 0.42, 0.23),
    black = mat("#050607", 0.7),
    alloy = mat("#aaa69b", 0.32, 0.24),
    slate = mat("#313235", 0.47, 0.18),
    cable = mat("#101113", 0.52);
  const green = mat("#aefb52"),
    light = mat("#fff6df");
  green.emissive.set("#90ff34");
  light.emissive.set("#fff7e6");
  const body = group(rack);
  // Recessed toe kick, continuous rounded shell and a narrow reveal around the glass.
  box(body, black, 0, 0.024, 0, 0.914, 0.048, 0.462, 0.009);
  box(body, graphite, 0, 0.32, -0.23, 1.02, 0.568, 0.08, 0.025);
  for (const y of [0.063, 0.577]) {
    box(body, graphite, 0, y, 0, 1.02, 0.054, 0.54, 0.017);
    box(
      body,
      black,
      0,
      y === 0.063 ? 0.089 : 0.551,
      0,
      0.973,
      0.012,
      0.53,
      0.004,
    );
  }
  for (const s of [-1, 1]) {
    box(body, graphite, s * 0.487, 0.32, -0.01, 0.046, 0.529, 0.513, 0.012);
    box(body, black, s * 0.461, 0.32, 0.023, 0.025, 0.47, 0.49, 0.004);
    box(body, slate, s * 0.489, 0.32, 0.255, 0.041, 0.513, 0.022, 0.009);
    for (const y of [0.111, 0.529]) {
      rod(
        body,
        black,
        [s * 0.489, y, 0.264],
        [s * 0.489, y, 0.268],
        0.007,
        0.007,
        24,
      );
      rod(
        body,
        slate,
        [s * 0.489, y, 0.268],
        [s * 0.489, y, 0.269],
        0.005,
        0.005,
        6,
      );
    }
    for (let i = 0; i < 34; i++)
      box(body, black, s * 0.51, 0.32, -0.2 + i * 0.0125, 0.002, 0.428, 0.006);

    for (let i = 0; i < 5; i++) {
      const x = s * (0.377 + i * 0.011);
      line(
        body,
        cable,
        [
          [s * 0.36, 0.324 + i * 0.01, 0.105],
          [x, 0.291 + i * 0.012, 0.12],
          [x, 0.21, 0.105],
          [x, 0.164, 0.05],
          [x, 0.15, -0.15],
        ],
        0.0048,
      );
    }
    box(body, slate, s * 0.398, 0.239, 0.106, 0.064, 0.012, 0.039, 0.002);
  }
  // A machined faceplate with two curved cutouts and directional brushed highlights.
  const card = group(body, 0, 0.35, 0.124);
  box(card, black, 0, 0, 0, 0.772, 0.296, 0.13, 0.026);
  const face = canvas(1536, 592, (c) => {
    const finish = c.createLinearGradient(0, 0, 1536, 370);
    [
      "#736e67",
      "#ede7d8",
      "#a7a196",
      "#625e57",
      "#c3bdae",
      "#fff9eb",
      "#878178",
    ].forEach((color, i) => finish.addColorStop(i / 6, color));
    c.beginPath();
    c.roundRect(1, 1, 1534, 590, 56);
    c.clip();
    c.fillStyle = finish;
    c.fillRect(0, 0, 1536, 592);
    c.strokeStyle = "#fff9";
    c.lineWidth = 5;
    c.stroke();
    for (let i = 0; i < 592; i += 3) {
      c.fillStyle = "#20160012";
      c.fillRect(0, i, 1536, 1);
    }
    for (let side = 0; side < 2; side++) {
      c.save();
      if (side) {
        c.translate(1536, 0);
        c.scale(-1, 1);
      }
      c.beginPath();
      c.moveTo(68, 28);
      c.lineTo(477, 28);
      c.bezierCurveTo(555, 28, 569, 74, 632, 145);
      c.bezierCurveTo(743, 270, 743, 322, 632, 447);
      c.bezierCurveTo(569, 518, 555, 564, 477, 564);
      c.lineTo(68, 564);
      c.arcTo(28, 564, 28, 524, 40);
      c.arcTo(28, 28, 68, 28, 40);
      c.closePath();
      c.strokeStyle = "#524e49";
      c.stroke();
      c.clip();
      c.fillStyle = "#101112";
      c.fillRect(0, 0, 768, 592);
      for (let i = -150; i < 820; i += 10) {
        c.fillStyle = "#363739";
        c.fillRect(i, 0, 4, 592);
      }
      c.restore();
    }
    for (let side = 0; side < 2; side++) {
      c.save();
      if (side) {
        c.translate(0, 592);
        c.scale(1, -1);
      }
      c.beginPath();
      c.moveTo(559, 27);
      c.lineTo(977, 27);
      c.lineTo(768, 275);
      c.closePath();
      c.clip();
      c.fillStyle = "#141515";
      c.fillRect(0, 0, 1536, 280);
      for (let i = 27; i < 275; i += 9) {
        c.fillStyle = "#424242";
        c.fillRect(500, i, 535, 3);
      }
      c.restore();
    }
  });
  surface(card, face, 0, 0, 0.068, 0.768, 0.296).material.alphaTest = 0.5;
  for (const x of [-0.224, 0.224]) {
    rod(card, black, [x, 0, 0.069], [x, 0, 0.072], 0.129, 0.129, 80);
    mesh(card, new T.TorusGeometry(0.123, 0.003, 8, 80), graphite, x, 0, 0.077);
    mesh(card, new T.TorusGeometry(0.126, 0.0008, 6, 80), alloy, x, 0, 0.077);
  }
  // NVIDIA eye from Simple Icons (https://simpleicons.org/icons/nvidia.svg).
  box(body, black, 0, 0.521, 0.164, 0.87, 0.049, 0.018, 0.006);
  const emblem = canvas(576, 384, (c) => {
    c.scale(24, 24);
    c.translate(0, -4);
    c.fillStyle = "#ffffff";
    c.fill(new Path2D(nvidia.match(/ d="([^"]+)"/)![1]));
  });
  // Preserve fractional coverage of the fine lines at small projected sizes.
  emblem.colorSpace = T.NoColorSpace;
  const logo = mesh(
    body,
    new T.PlaneGeometry(0.051, 0.034),
    new T.MeshBasicMaterial({
      alphaMap: emblem,
      transparent: true,
      depthWrite: false,
    }),
    0,
    0.521,
    0.175,
  );
  logo.castShadow = logo.receiveShadow = false;
  // Soft falloff inside the enclosure without additional dynamic lights.
  const liner = canvas(512, 256, (c) => {
    const shade = c.createLinearGradient(0, 0, 0, 256);
    shade.addColorStop(0, "#54504a");
    shade.addColorStop(0.26, "#191919");
    shade.addColorStop(1, "#060708");
    c.fillStyle = shade;
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#07070899";
    for (let x = 0; x < 512; x += 5) c.fillRect(x, 0, 2, 256);
  });
  surface(body, liner, 0, 0.36, 0.033, 0.912, 0.39);
  // Recessed light washes the top edge. The three lower cassettes sit flush.
  box(body, light, 0, 0.549, 0.193, 0.81, 0.002, 0.004);
  const grille = canvas(512, 96, (c) => {
    c.fillStyle = "#202122";
    c.fillRect(0, 0, 512, 96);
    for (let x = 14; x < 492; x += 10) {
      c.fillStyle = "#424345";
      c.beginPath();
      c.roundRect(x, 15, 6, 68, 3);
      c.fill();
      c.fillStyle = "#060708";
      c.beginPath();
      c.roundRect(x, 14, 6, 67, 3);
      c.fill();
    }
  });
  box(body, black, 0, 0.14, 0.123, 0.918, 0.106, 0.25, 0.006);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.27 - 0.04;
    box(body, graphite, x, 0.142, 0.244, 0.266, 0.083, 0.028, 0.006);
    surface(body, grille, x - 0.013, 0.142, 0.259, 0.222, 0.057);
    box(body, green, x + 0.113, 0.142, 0.26, 0.005, 0.019, 0.002, 0.001);
  }
  rod(
    body,
    slate,
    [0.405, 0.142, 0.248],
    [0.405, 0.142, 0.259],
    0.026,
    0.026,
    48,
  );
  mesh(
    body,
    new T.TorusGeometry(0.021, 0.0014, 8, 48),
    light,
    0.405,
    0.142,
    0.26,
  );
  rod(
    body,
    graphite,
    [0.405, 0.142, 0.258],
    [0.405, 0.142, 0.262],
    0.019,
    0.019,
    48,
  );
  batch(body);
  const rotors = [-0.224, 0.224].map((x) => {
    const rotor = group(rack, x, 0.35, 0.207);
    // The swept blades pitch towards the hub, catching light as they turn.
    const blade = new T.PlaneGeometry(1, 1, 5, 9);
    const p = blade.getAttribute("position");
    for (let j = 0; j < p.count; j++) {
      const u = p.getX(j),
        v = p.getY(j) + 0.5;
      const r = 0.029 + 0.084 * v;
      const a = 0.58 * v * v + u * (0.77 - 0.29 * v);
      p.setXYZ(
        j,
        r * Math.sin(a),
        r * Math.cos(a),
        u * (0.008 + 0.013 * v) + 0.005 * Math.cos(u * 4),
      );
    }
    blade.computeVertexNormals();
    const paint = mat("#323436", 0.38, 0.24);
    paint.side = T.DoubleSide;
    for (let i = 0; i < 11; i++)
      mesh(rotor, blade, paint).rotation.z = (i * Math.PI * 2) / 11;
    rod(rotor, graphite, [0, 0, -0.005], [0, 0, 0.014], 0.036, 0.036, 48);
    rod(rotor, black, [0, 0, 0.014], [0, 0, 0.016], 0.031, 0.031, 48);
    box(rotor, alloy, 0, 0.022, 0.017, 0.012, 0.002, 0.001);
    batch(rotor);
    rotor.traverse((o) => {
      o.castShadow = false;
    });
    return rotor;
  });
  // View-dependent window reflections without a second render of the room.
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 coord; varying vec3 eye;
    void main(){coord=uv;vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;
    gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 coord; varying vec3 eye;
    void main(){
      vec3 v=normalize(eye);
      float x=coord.x+.17*coord.y-.13*v.x;
      float edge=min(min(coord.x,1.-coord.x),.44*min(coord.y,1.-coord.y));
      float pane=1.-smoothstep(.0,.005,edge);
      float reflection=(smoothstep(.04,.25,x)-smoothstep(.27,.275,x))*.085
        +(smoothstep(.286,.289,x)-smoothstep(.30,.305,x))*.055
        +smoothstep(.78,1.36,x)*.055;
      float fresnel=pow(1.-abs(v.z),3.);
      gl_FragColor=vec4(.82,.91,.99,.018+.24*pane+reflection+.38*fresnel);
    }`,
  });
  const pane = mesh(
    rack,
    new T.PlaneGeometry(0.931, 0.461),
    glass,
    0,
    0.32,
    0.265,
  );
  pane.renderOrder = 1;
  pane.castShadow = pane.receiveShadow = false;
  let time = 0;
  return (dt: number) => {
    time += dt;
    rotors.forEach((fan, i) => {
      fan.rotation.z = -time * (7.3 + i * 0.35);
    });
    green.emissiveIntensity = 0.65 + 0.35 * Math.sin(time * 3);
  };
}
