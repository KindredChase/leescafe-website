import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getLocations, getMenus, getNotices } from "@/lib/dataLive";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAuthenticated())) redirect("/admin/login");
  const [locations, menus, notices] = await Promise.all([
    getLocations(),
    getMenus(),
    getNotices(),
  ]);
  return <AdminClient locations={locations} menus={menus} notices={notices} />;
}
