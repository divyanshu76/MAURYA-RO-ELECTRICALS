import "server-only";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

export type PhotoCategory = "electrical" | "lighting" | "plumbing" | "ro" | "shop";

export interface Photo {
  src: string;
  alt: string;
  category: PhotoCategory;
  width: number;
  height: number;
}

const IMAGE = /\.(jpe?g|png|webp|avif)$/i;

/** Turns "kitchen-wiring-ratanpura.jpg" into "Kitchen wiring ratanpura". */
function altFromFilename(file: string): string {
  const words = file.replace(IMAGE, "").replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Reads real photographs from public/photos/<category> at build time. */
export async function getPhotos(...categories: PhotoCategory[]): Promise<Photo[]> {
  const files = categories.flatMap((category) => {
    const dir = path.join(process.cwd(), "public", "photos", category);
    if (!existsSync(dir)) return [];
    return readdirSync(dir).filter((file) => IMAGE.test(file)).sort().map((file) => ({ category, file, full: path.join(dir, file) }));
  });
  return Promise.all(
    files.map(async ({ category, file, full }) => {
      const { width = 1600, height = 1200, orientation = 1 } = await sharp(full).metadata();
      const turned = orientation >= 5; // phone photos stored sideways
      return {
        src: `/photos/${category}/${encodeURIComponent(file)}`,
        alt: altFromFilename(file),
        category,
        width: turned ? height : width,
        height: turned ? width : height,
      };
    }),
  );
}
