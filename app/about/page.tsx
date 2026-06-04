import Link from "next/link";
import { getServerSnapshot } from "@/lib/serverData";

export default async function AboutPage() {
  // /about 路由資料同樣在伺服器端先取得。
  const snapshot = await getServerSnapshot("/about");

  return (
    <main className="container">
      <h1>About SSR in Next.js</h1>
      <p className="muted">
        Reload this route and check View Source: content is already in HTML.
      </p>

      <section className="card">
        {/* 首次載入時，這段內容已經存在於 HTML 原始碼中。 */}
        <p>Rendered at: {snapshot.renderedAt}</p>
        <p>{snapshot.message}</p>
      </section>

      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/ssr-lab">SSR Lab</Link>
        <Link href="/login">Login</Link>
      </nav>
    </main>
  );
}
