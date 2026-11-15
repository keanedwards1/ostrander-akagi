import Image from "next/image";
import { photo, type PhotoKey } from "@/content/photos";
import meta from "@/content/photo-meta.json";

type Meta = Record<string, { width: number; height: number; blur: string }>;

type Props = {
  k: PhotoKey;
  /** Responsive sizes hint. Always pass a realistic value. */
  sizes: string;
  className?: string;
  /** Fill the positioned parent (parent controls the aspect ratio). */
  fill?: boolean;
  /** Use for the single largest above-the-fold image only. */
  preload?: boolean;
  /** Override alt, e.g. "" when the image is decorative next to its own caption. */
  alt?: string;
  quality?: 70 | 80;
};

/** Every photograph on the site goes through here: alt, focus point and blur-up come from the manifest. */
export function Photo({ k, sizes, className, fill = true, preload = false, alt, quality = 70 }: Props) {
  const p = photo(k);
  const m = (meta as Meta)[k];
  const common = {
    src: `/images/${k}.jpg`,
    alt: alt ?? p.alt,
    sizes,
    quality,
    // Blur-up helps below the fold; on the preloaded hero it only adds an
    // expensive full-screen SVG filter paint before the real image (hurts LCP).
    ...(preload ? {} : { placeholder: "blur" as const, blurDataURL: m.blur }),
    className,
    style: { objectFit: "cover" as const, objectPosition: p.focus ?? "50% 50%" },
    ...(preload ? { preload: true, fetchPriority: "high" as const } : {}),
  };
  return fill ? (
    <Image {...common} alt={common.alt} fill />
  ) : (
    <Image {...common} alt={common.alt} width={m.width} height={m.height} />
  );
}

export const photoRatio = (k: PhotoKey) => {
  const m = (meta as Meta)[k];
  return m.width / m.height;
};
