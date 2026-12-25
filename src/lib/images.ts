import data from "./images.json";

type Size = { w: number; h: number };
const dish = data.dish as Record<string, Size>;
const photo = data.photo as Record<string, Size>;

/** 오려낸 음식. 480 · 960 두 크기는 '긴 변' 기준이라 실제 폭으로 srcset을 만든다. */
export const dishImg = (slug: string) => {
  const { w, h } = dish[slug];
  const k = 480 / Math.max(w, h);
  return {
    src: `/dish/${slug}-960.webp`,
    srcSet: `/dish/${slug}-480.webp ${Math.round(w * k)}w, /dish/${slug}-960.webp ${w}w`,
    width: w,
    height: h,
  };
};

export const photoImg = (name: string) => {
  const { w, h } = photo[name];
  return {
    src: `/photo/${name}-1080.webp`,
    srcSet: `/photo/${name}-560.webp 560w, /photo/${name}-1080.webp ${w}w`,
    width: w,
    height: h,
  };
};
