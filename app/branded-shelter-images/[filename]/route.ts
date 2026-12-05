import path from "node:path";
import sharp from "sharp";
import logoPositions from "@/config/shelter-image-logos.json";
import { BRAND_LOGO } from "@/config/brand";

const placements: Record<string, number[][]> = logoPositions;
const publicDir = path.join(process.cwd(), "public");

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(placements).map((filename) => ({ filename }));
}

export async function GET(_request: Request, { params }: { params: { filename: string } }) {
  const { filename } = params;
  if (!Object.hasOwn(placements, filename)) return new Response(null, { status: 404 });

  const overlays = await Promise.all(placements[filename].map(async ([left, top, width, height]) => {
    const input = await sharp(path.join(publicDir, BRAND_LOGO))
      .resize(width, height, { fit: "contain", background: "#fff" })
      .flatten({ background: "#fff" })
      .png()
      .toBuffer();
    return { input, left, top };
  }));

  const jpeg = await sharp(path.join(publicDir, "images", "shelter-plans", filename))
    .composite(overlays)
    .jpeg({ quality: 94, chromaSubsampling: "4:4:4" })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
