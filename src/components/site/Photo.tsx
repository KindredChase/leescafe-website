import { photoImg } from "@/lib/images";

type Props = { name: string; alt: string; sizes: string; eager?: boolean; className?: string };

export default function Photo({ name, alt, sizes, eager, className }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...photoImg(name)} alt={alt} sizes={sizes} loading={eager ? "eager" : "lazy"} decoding="async" className={className} />;
}
