import Link from "next/link";
import { headers } from "next/headers";
import { getServerSnapshot } from "@/lib/serverData";
import { callLabTestApiFromServer } from "@/lib/labApi";

export default async function SSRLabPage() {
  // 在伺服器端讀取本次請求的 headers。
  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent") ?? "unknown";

  // 真實部署時，反向代理常把使用者來源 IP 放在這些欄位。
  const browserIpHeader =
    requestHeaders.get("x-forwarded-for") ?? requestHeaders.get("x-real-ip") ?? "unknown";

  // 取得 SSR 教學用資料。
  const snapshot = await getServerSnapshot("/ssr-lab");

  // 呼叫外部 API 也在伺服器端進行（Server-to-Server）。
  const labApiResult = await callLabTestApiFromServer({
    forwardedFor: browserIpHeader
  });

  return (
    <main className="container">
      <h1>SSR Lab</h1>
      <p className="muted">
        This page reads request headers and calls external API on the server.
      </p>

      <section className="card">
        {/* 這裡顯示 Next.js server 看到的請求資訊。 */}
        <p>Rendered at: {snapshot.renderedAt}</p>
        <p>{snapshot.message}</p>
        <p className="mono">User-Agent (first 80 chars): {userAgent.slice(0, 80)}</p>
        <p className="mono">Browser IP from headers: {browserIpHeader}</p>
      </section>

      <section className="card">
        <h2>Server-to-Server API call template</h2>
        {/* 外部 API 呼叫結果摘要。 */}
        <p className="mono">Target URL: {labApiResult.url}</p>
        <p className="mono">
          Called at (server time): {labApiResult.calledAt} | Status:{" "}
          {labApiResult.status === null ? "request failed" : labApiResult.status}
        </p>
        <p className="mono">TLS mode: {labApiResult.tlsMode}</p>
        <p className="mono">
          Forwarded header to API: X-Forwarded-For={browserIpHeader}
        </p>
        <p>
          {labApiResult.ok
            ? "API call succeeded. Response body is below."
            : "API call failed. Check error and TLS/certificate settings."}
        </p>
        {labApiResult.errorMessage ? (
          <p className="mono">Error: {labApiResult.errorMessage}</p>
        ) : null}
        {/* 顯示原始回應內容，方便教學與除錯。 */}
        <pre className="response-block">{labApiResult.bodyText || "(empty response)"}</pre>
      </section>

      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        <Link href="/login">Login</Link>
      </nav>
    </main>
  );
}
