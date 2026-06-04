import "server-only";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import type { AuthLoginApiResponse, LoginRequestPayload } from "./authTypes";
export type {
  LoginRequestPayload,
  PermissionButton,
  PermissionMenu,
  AuthLoginData,
  AuthLoginApiResponse
} from "./authTypes";

// 由 Next.js Server 端呼叫後端登入 API。
export async function loginByAuthApi(
  payload: LoginRequestPayload
): Promise<AuthLoginApiResponse> {
  const url = process.env.AUTH_API_URL ?? "https://localhost:7166/api/Authenticate/Login";
  const systemCode = process.env.AUTH_SYSTEM_CODE ?? "DycorWeb";
  const platformUuid = process.env.AUTH_PLATFORM_UUID ?? "Roc10864108035";
  const allowSelfSigned = process.env.AUTH_API_ALLOW_SELF_SIGNED === "true";

  const response = await postJsonToAuthApi({
    url,
    headers: {
      accept: "text/plain",
      SYSTEM_CODE: systemCode,
      PLATFORM_UUID: platformUuid,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    allowSelfSigned
  });

  const parsed = tryParseJson(response.bodyText);
  if (!parsed) {
    throw new Error("登入 API 回傳非 JSON，無法解析。");
  }

  return parsed as AuthLoginApiResponse;
}

type PostJsonToAuthApiParams = {
  url: string;
  headers: Record<string, string>;
  body: string;
  allowSelfSigned: boolean;
};

// 使用 Node 原生 http/https 發送請求，並支援本機自簽憑證教學模式。
async function postJsonToAuthApi(params: PostJsonToAuthApiParams): Promise<{
  status: number;
  bodyText: string;
}> {
  const { url, headers, body, allowSelfSigned } = params;
  const parsedUrl = new URL(url);
  const isHttps = parsedUrl.protocol === "https:";

  if (!isHttps && parsedUrl.protocol !== "http:") {
    throw new Error(`不支援的協定：${parsedUrl.protocol}`);
  }

  const requestFn = isHttps ? httpsRequest : httpRequest;

  return new Promise((resolve, reject) => {
    const req = requestFn(
      {
        protocol: parsedUrl.protocol,
        hostname: parsedUrl.hostname,
        port: parsedUrl.port ? Number(parsedUrl.port) : isHttps ? 443 : 80,
        path: `${parsedUrl.pathname}${parsedUrl.search}`,
        method: "POST",
        headers,
        // 僅限本機開發可開啟；正式環境應維持 true（也就是不要忽略憑證）。
        rejectUnauthorized: isHttps ? !allowSelfSigned : undefined
      },
      (res) => {
        const chunks: Buffer[] = [];

        res.on("data", (chunk) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });

        res.on("end", () => {
          resolve({
            status: res.statusCode ?? 0,
            bodyText: Buffer.concat(chunks).toString("utf-8")
          });
        });
      }
    );

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

function tryParseJson(input: string): unknown | null {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}
