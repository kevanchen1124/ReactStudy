import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="container">
      <h1>登入頁（教學範本）</h1>
      <p className="muted">
        這頁會呼叫 Next.js Server 端的 <code>/api/auth/login</code>，再由 server 代呼叫後端登入 API。
      </p>

      <section className="card">
        <h2>登入表單</h2>
        <LoginForm />
      </section>

      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/permission-lab">Permission Lab</Link>
      </nav>
    </main>
  );
}
