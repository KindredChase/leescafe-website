import data from "./images.json";

type Size = { w: number; h: number };
const dish = data.dish as Record<string, Size>;
const photo = data.photo as Record<string, Size>;

/** 음식 사진을 다시 내보내면 하나 올린다. 브라우저가 /dish/를 30일 저장해서, 주소가 같으면 옛 사진이 계속 보인다. */
const DISH_V = "?v=2";

/** 오려낸 음식. 480 · 960 두 크기는 '긴 변' 기준이라 실제 폭으로 srcset을 만든다. */
export const dishImg = (slug: string) => {
  const { w, h } = dish[slug];
  const k = 480 / Math.max(w, h);
  return {
    src: `/dish/${slug}-960.webp${DISH_V}`,
    srcSet: `/dish/${slug}-480.webp${DISH_V} ${Math.round(w * k)}w, /dish/${slug}-960.webp${DISH_V} ${w}w`,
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
