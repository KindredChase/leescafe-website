import { dishImg } from "@/lib/images";

type Props = { slug: string; alt: string; sizes: string; eager?: boolean; className?: string };

/** 첫 화면(eager)은 그림을 다 푼 뒤에 그린다. 나중에 풀면 접시 없이 그림자만 먼저 보인다. */
export default function PlateImg({ slug, alt, sizes, eager, className }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...dishImg(slug)} alt={alt} sizes={sizes} loading={eager ? "eager" : "lazy"} decoding={eager ? "sync" : "async"} className={className} draggable={false} />;
}
