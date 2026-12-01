import Image, { type StaticImageData } from "next/image";

interface PhotoProps {
  src: StaticImageData;
  /** Empty for decorative photos (the default: names are always shown next to them). */
  alt?: string;
  sizes?: string;
  preload?: boolean;
  className?: string;
}

/** Fills its positioned parent with a cover-cropped photo and a blur-up placeholder. */
export function Photo({ src, alt = "", sizes = "(max-width: 430px) 100vw, 430px", preload, className = "" }: PhotoProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      placeholder="blur"
      preload={preload}
      className={`object-cover ${className}`}
    />
  );
}
