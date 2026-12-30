import banner640 from "@/assets/dmart-banner-640.webp";
import banner1024 from "@/assets/dmart-banner-1024.webp";
import banner1600 from "@/assets/dmart-banner-1600.webp";

export const OG_IMAGE = "/dmart-banner-og.jpg";

const BANNER_SRC_SET = `${banner640} 640w, ${banner1024} 1024w, ${banner1600} 1600w`;
const BANNER_SIZES = "(max-width: 900px) 100vw, (max-width: 1400px) 1000px, 1500px";

export function HeroBannerImage({ alt, priority = false }: { alt: string; priority?: boolean }) {
  return (
    <img
      src={banner1024}
      srcSet={BANNER_SRC_SET}
      sizes={BANNER_SIZES}
      width={1600}
      height={552}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
    />
  );
}
