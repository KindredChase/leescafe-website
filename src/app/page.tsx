import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import BrandStory from "@/components/BrandStory";
import SignatureMenu from "@/components/SignatureMenu";
import SpaceMood from "@/components/SpaceMood";
import Locations from "@/components/Locations";
import NoticePopup from "@/components/NoticePopup";

import Footer from "@/components/Footer";
import { getLocations, getMenus, getNotices, isNoticeActive } from "@/lib/dataLive";

export const revalidate = 300;

export default async function Home() {
  const [locations, menus, notices] = await Promise.all([
    getLocations(),
    getMenus(),
    getNotices(),
  ]);
  const activeNotices = notices.filter((n) => isNoticeActive(n));

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <BrandStory />
        <SignatureMenu menus={menus} />
        <SpaceMood />
        <Locations locations={locations} />
      </main>
      <Footer />
      <NoticePopup notices={activeNotices} />
    </>
  );
}
