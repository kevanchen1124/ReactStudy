import "server-only";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";

// 外部 Lab API 呼叫結果模型（頁面會直接顯示這些欄位）。
export type LabApiCallResult = {
  ok: boolean;
  status: number | null;
  url: string;
  bodyText: string;
  errorMessage: string | null;
  calledAt: string;
  tlsMode: "strict" | "allow-self-signed";
};

// 可選參數：把上游觀察到的使用者 IP 轉發給下游 API。
type CallOptions = {
  forwardedFor?: string;
};

export async function callLabTestApiFromServer(
  options: CallOptions = {}
): Promise<LabApiCallResult> {
  // 以環境變數注入設定，避免把敏感資訊硬編碼在程式。
  const url = process.env.LAB_API_URL ?? "https://localhost:7166/api/Lab/LabTest";
  const systemCode = process.env.LAB_SYSTEM_CODE ?? "Dycor";
  const platformUuid = process.env.LAB_PLATFORM_UUID ?? "Roc10864108035";
  const allowSelfSigned = process.env.LAB_API_ALLOW_SELF_SIGNED === "true";

  try {
    // 依 API 文件組出 request headers。
    const outboundHeaders: Record<string, string> = {
      accept: "*/*",
      SYSTEM_CODE: systemCode,
      PLATFORM_UUID: platformUuid
    };

    // 僅在有值時才帶 X-Forwarded-For，避免送出無意義值。
    if (options.forwardedFor && options.forwardedFor !== "unknown") {
      outboundHeaders["X-Forwarded-For"] = options.forwardedFor;
    }

    // 實際送出 POST 請求（Node 原生 http/https）。
    const response = await postToLabApi({
      url,
      headers: outboundHeaders,
      body: "",
      allowSelfSigned
    });

    return {
      ok: response.ok,
      status: response.status,
      url,
      bodyText: response.bodyText,
      errorMessage: null,
      calledAt: new Date().toISOString(),
      tlsMode: allowSelfSigned ? "allow-self-signed" : "strict"
    };
  } catch (error) {
    // 即使失敗也回傳可顯示的結構，讓教學頁可直接看到錯誤原因。
    return {
      ok: false,
      status: null,
      url,
      bodyText: "",
      errorMessage: formatError(error),
      calledAt: new Date().toISOString(),
      tlsMode: allowSelfSigned ? "allow-self-signed" : "strict"
    };
  }
}

// postToLabApi 的輸入參數型別。
type PostToLabApiParams = {
  url: string;
  headers: Record<string, string>;
  body: string;
  allowSelfSigned: boolean;
};

async function postToLabApi(params: PostToLabApiParams): Promise<{
  status: number;
  ok: boolean;
  bodyText: string;
}> {
  const { url, headers, body, allowSelfSigned } = params;
  const parsedUrl = new URL(url);
  const isHttps = parsedUrl.protocol === "https:";

  // 僅允許 http/https，其他協定直接拒絕。
  if (!isHttps && parsedUrl.protocol !== "http:") {
    throw new Error(`Unsupported protocol: ${parsedUrl.protocol}`);
  }

  // 依協定選擇對應的 request 實作。
  const requestFn = isHttps ? httpsRequest : httpRequest;

  return new Promise((resolve, reject) => {
    // 組出 Node 原生 request 選項並送出 POST。
    const req = requestFn(
      {
        protocol: parsedUrl.protocol,
        hostname: parsedUrl.hostname,
        port: parsedUrl.port ? Number(parsedUrl.port) : isHttps ? 443 : 80,
        path: `${parsedUrl.pathname}${parsedUrl.search}`,
        method: "POST",
        headers,
        // 本機教學可允許自簽憑證；正式環境務必維持 strict。
        rejectUnauthorized: isHttps ? !allowSelfSigned : undefined
      },
      (res) => {
        const chunks: Buffer[] = [];

        // 串流接收資料塊。
        res.on("data", (chunk) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });

        // 收完後合併成 UTF-8 字串，回傳狀態碼與本文。
        res.on("end", () => {
          const bodyText = Buffer.concat(chunks).toString("utf-8");
          const status = res.statusCode ?? 0;

          resolve({
            status,
            ok: status >= 200 && status < 300,
            bodyText
          });
        });
      }
    );

    // 連線層錯誤（例如 TLS、DNS、連線被拒）會從這裡進來。
    req.on("error", reject);

    // 此 API 文件要求 POST + 空字串 body，因此直接寫入空字串。
    req.write(body);
    req.end();
  });
}

function formatError(error: unknown): string {
  // 統一錯誤格式，方便在 UI 一眼看出 code 與 cause。
  if (!(error instanceof Error)) {
    return "Unknown error";
  }

  const cause = error.cause;
  if (cause && typeof cause === "object") {
    const maybeCode = "code" in cause ? String((cause as { code?: unknown }).code) : null;
    const maybeMessage =
      "message" in cause ? String((cause as { message?: unknown }).message) : null;
    if (maybeCode || maybeMessage) {
      return `${error.message}${maybeCode ? ` | code=${maybeCode}` : ""}${
        maybeMessage ? ` | cause=${maybeMessage}` : ""
      }`;
    }
  }

  return error.message;
}
