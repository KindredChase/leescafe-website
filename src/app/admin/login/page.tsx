import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAuthenticated()) redirect("/admin");
  return (
    <main className="min-h-screen bg-cream-100 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm rounded-[18px] bg-cream-50 p-8 shadow-[var(--shadow-md)]">
        <h1
          className="text-forest-800 mb-2"
          style={{ fontFamily: "var(--font-display)", fontSize: "28px", letterSpacing: "-0.02em" }}
        >
          리스카페 관리자
        </h1>
        <p className="text-[14px] text-fg-muted mb-7">비밀번호를 입력해 주세요.</p>
        <LoginForm />
        <p className="mt-6 text-center">
          <a
            href="/"
            className="text-[13px] text-fg-muted underline-offset-4 hover:underline hover:text-forest-700"
          >
            ← 사이트로 돌아가기
          </a>
        </p>
      </div>
    </main>
  );
}
