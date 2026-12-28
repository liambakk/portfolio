import { applePath } from "../apple";
import { folders } from "../projects";
export function GET() {
  const icons = folders
    .map(({ name }, i) => {
      return `<g transform="translate(${100 + (i % 3) * 158} ${153 + Math.floor(i / 3) * 103})">
      <path stroke="black" stroke-width="2.5" fill="#ccc" d="M-28 39V0H-9L-4 6H26V39Z"/>
      <path stroke="black" stroke-width="2.5" fill="white" d="M-28 11H29V41H-28Z"/>
      <path fill="none" stroke="black" stroke-width="1.5" d="M-24 37H25V15"/>
      <text y="65" text-anchor="middle">${name}</text></g>`;
    })
    .join("");
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1548" height="1149" viewBox="0 0 516 383" font-family="Arial,sans-serif" font-size="19" font-weight="bold" fill="#10110e">
    <defs>
      <pattern id="lines" width="4" height="5" patternUnits="userSpaceOnUse"><rect width="4" height="2"/></pattern>
      <radialGradient id="shade"><stop offset=".75" stop-opacity="0"/><stop offset="1" stop-opacity=".13"/></radialGradient>
    </defs>
    <rect width="516" height="383" fill="#90988f"/>
    <path d="M0 0H516V48H0Z" fill="#fafbf4" stroke="#111" stroke-width="2"/>
    <path d="${applePath}" transform="translate(27 9) scale(.029)" fill="#10110e"/>
    <text x="72" y="31">Finder</text><text x="400" y="31">List view</text>
    <rect x="20" y="68" width="480" height="299"/>
    <rect x="16" y="64" width="480" height="299" fill="#fafbf4" stroke="black" stroke-width="2"/>
    <rect x="53" y="70" width="436" height="22" fill="url(#lines)"/>
    <rect x="26" y="72" width="18" height="18" stroke="black" stroke-width="2" fill="none"/>
    <rect x="199" y="69" width="114" height="25" fill="#fafbf4"/>
    <text x="256" y="88" text-anchor="middle">Work</text>
    <rect x="16" y="98" width="126" height="40"/>
    <path d="M16 98H496M16 138H496M142 98V138M254 98V138" stroke="black" stroke-width="2"/>
    <text x="79" y="125" text-anchor="middle" fill="#fafbf4">Projects</text>
    <text x="198" y="125" text-anchor="middle">Papers</text>
    <text x="481" y="124" text-anchor="end" font-size="16">${folders.length} items</text>
    ${icons}
    <rect width="516" height="383" fill="url(#shade)"/>
  </svg>`,
    { headers: { "Content-Type": "image/svg+xml" } },
  );
}
