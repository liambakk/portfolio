import * as T from "three";

export function mobileShimmer(canvas: HTMLCanvasElement, targets: T.Group[]) {
  const touch = matchMedia("(hover: none) and (pointer: coarse)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sweep = new T.Vector3(0, 0, -1);
  let elapsed = 0;
  let installed = false;

  function install() {
    // Isolate materials reused on decorative objects. Textures remain shared.
    const copies = new Map<T.Material, T.Material>();
    function highlight(source: T.Material) {
      if (!source.visible || (source.transparent && !source.depthWrite) ||
          source instanceof T.ShaderMaterial) return source;
      const existing = copies.get(source);
      if (existing) return existing;
      const material = source.clone();
      material.onBeforeCompile = (shader) => {
        shader.uniforms.roomSweep = { value: sweep };
        shader.fragmentShader = "uniform vec3 roomSweep;\n" + shader.fragmentShader.replace(
          "#include <colorspace_fragment>",
          `#include <colorspace_fragment>
          if (roomSweep.z > -0.5) {
            float x = gl_FragCoord.x - 0.28 * (gl_FragCoord.y - 0.5 * roomSweep.y);
            float d = abs(x / roomSweep.x - roomSweep.z);
            float glow = 0.23 * (1.0 - smoothstep(0.0, 0.105, d))
                       + 0.09 * (1.0 - smoothstep(0.0, 0.029, d));
            gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.995, 0.96), glow);
          }`,
        );
      };
      copies.set(source, material);
      return material;
    }
    for (const group of targets) group.traverse((node) => {
      if (node instanceof T.Mesh) {
        node.material = Array.isArray(node.material)
          ? node.material.map(highlight)
          : highlight(node.material);
      }
    });
    installed = true;
  }

  return (dt: number, active: boolean) => {
    if (!active || !touch.matches || reduced.matches) {
      elapsed = 0;
      sweep.z = -1;
      return;
    }
    if (!installed) install();
    // A single diagonal reflection crosses the room, then rests between passes.
    elapsed = (elapsed + dt) % 8;
    const position = (elapsed - 0.65) * 0.48 - 0.25;
    sweep.set(canvas.width, canvas.height, position < 1.25 ? position : -1);
  };
}
