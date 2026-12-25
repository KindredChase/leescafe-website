import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAuthenticated()) redirect("/admin");
  return (
    <div className="ad-login ad-card">
      <h1>
        <span lang="en">Lees</span> 관리자
      </h1>
      <LoginForm />
    </div>
  );
}
