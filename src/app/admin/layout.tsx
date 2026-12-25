import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = { title: "리스카페 관리자", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <main className="ad">{children}</main>;
}
