import Link from "next/link";
import { Counter } from "@/components/Counter";
import { ClientClock } from "@/components/ClientClock";
import { getServerSnapshot } from "@/lib/serverData";

export default async function HomePage() {
  // App Router 的 page 預設是 Server Component，這段會在伺服器執行。
  const snapshot = await getServerSnapshot("/");

  return (
    <main className="container">
      <h1>Next.js + React SSR Study (TypeScript)</h1>
      <p className="muted">
        This page is a Server Component by default in the App Router.
      </p>

      <section className="card">
        <h2>Server-rendered data</h2>
        {/* 下方資料是在伺服器先算好，再連同 HTML 一起回傳給瀏覽器。 */}
        <p>Rendered at: {snapshot.renderedAt}</p>
        <p>{snapshot.message}</p>
        <ul>
          {snapshot.checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Client-only interactivity</h2>
        {/* 這兩個元件有互動邏輯，所以要用 Client Component。 */}
        <Counter />
        <ClientClock initialTime={snapshot.renderedAt} />
      </section>

      <nav className="nav">
        {/* hydration 後由 Next <Link> 接手前端路由切換，不會整頁重載。 */}
        <Link href="/about">About</Link>
        <Link href="/ssr-lab">SSR Lab</Link>
        <Link href="/login">Login</Link>
        <Link href="/permission-lab">Permission Lab</Link>
      </nav>
    </main>
  );
}
