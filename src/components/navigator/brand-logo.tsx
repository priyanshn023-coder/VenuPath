import logo480 from "@/assets/dmart-logo-480.webp";
import logo960 from "@/assets/dmart-logo-960.webp";

type BrandLogoProps = {
  alt?: string;
  className?: string;
  sizes?: string;
};

export function BrandLogo({
  alt = "DMart Navigator",
  className,
  sizes = "(max-width: 768px) 220px, 400px",
}: BrandLogoProps) {
  return (
    <img
      src={logo960}
      srcSet={`${logo480} 480w, ${logo960} 960w`}
      sizes={sizes}
      width={1423}
      height={561}
      alt={alt}
      className={className}
      decoding="async"
    />
  );
}
