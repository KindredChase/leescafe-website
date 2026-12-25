import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getShop } from "@/lib/dataLive";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAuthenticated())) redirect("/admin/login");
  return <AdminClient {...await getShop()} />;
}
