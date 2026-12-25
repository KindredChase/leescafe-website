import Awning from "@/components/site/Awning";
import Footer from "@/components/site/Footer";
import JsonLd from "@/components/site/JsonLd";
import Motion from "@/components/site/Motion";
import NoticeSlip from "@/components/site/NoticeSlip";
import { getShop, isNoticeActive } from "@/lib/dataLive";
import { orgLd, siteLd } from "@/lib/seo";
import "./site.css";

/* 관리자 화면에서 고친 값은 저장 즉시, 늦어도 5분 안에 반영된다. */
export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { branches, dishes, notices } = await getShop();
  const active = notices.filter((n) => isNoticeActive(n)).map(({ id, title, body, important, updatedAt }) => ({ id, title, body, important, updatedAt }));
  return (
    <>
      <a href="#main" className="skip">
        본문으로 건너뛰기
      </a>
      <JsonLd data={[orgLd(), siteLd()]} />
      <Awning />
      <NoticeSlip notices={active} />
      <Motion />
      <main id="main">{children}</main>
      <Footer branches={branches} coffee={dishes.find((d) => d.id === "drip-coffee")?.price ?? 5000} />
    </>
  );
}
