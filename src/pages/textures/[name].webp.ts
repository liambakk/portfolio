import sharp from "sharp";
import type { APIRoute } from "astro";

// Static build derivatives. Keep the originals for the full-page artwork.
const variants = [
  ["notebook", "liam.webp", 160, 89],
  ["about", "liam.webp", 900, 85],
  ["jobs", "jobs.png", 555, 91],
  ["jordan", "print.webp", 620, 86],
  ["spaceship", "spaceship.webp", 448, 86],
  ...[
    "dark-fantasy",
    "wish-you-were-here",
    "six-evolutions",
    "brothers-in-arms",
  ].map((name) => [name, "records/" + name + ".jpg", 512, 88] as const),
] as const;

export function getStaticPaths() {
  return variants.map(([name, source, width, quality]) => ({
    params: { name },
    props: { source, width, quality },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const image = sharp("public/images/" + props.source);
  // Trim the source scan once for both the room and the full portrait.
  if (props.source === "jobs.png")
    image.extract({ left: 153, top: 4, width: 555, height: 852 });
  const bytes = await image
    .resize({ width: props.width, withoutEnlargement: true })
    .webp({ quality: props.quality, effort: 5, smartSubsample: true })
    .toBuffer();
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": "image/webp" },
  });
};
