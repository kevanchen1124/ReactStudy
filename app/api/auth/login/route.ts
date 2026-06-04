import { NextResponse } from "next/server";
import { loginByAuthApi } from "@/lib/authApi";
import type { AuthLoginData, LoginRequestPayload } from "@/lib/authTypes";

// 這支 Route Handler 需要 Node runtime（使用 node:http/node:https）。
export const runtime = "nodejs";

type LoginRouteSuccessResponse = {
  succeeded: true;
  data: {
    account: string;
    userName: string;
    menus: AuthLoginData["menus"];
    permissionVersion: number;
    accessTokenExpiresAt: string;
    refreshTokenExpiresAt: string;
  };
  messages: string[];
};

type LoginRouteErrorResponse = {
  succeeded: false;
  errorMessage: string;
  errorDetails: string[];
};

export async function POST(request: Request) {
  try {
    const rawBody = (await request.json()) as Partial<LoginRequestPayload>;
    const payload = normalizeLoginPayload(rawBody);

    if (!payload.secureaccount || !payload.securestring) {
      return NextResponse.json<LoginRouteErrorResponse>(
        {
          succeeded: false,
          errorMessage: "帳號與密碼不可為空。",
          errorDetails: []
        },
        { status: 400 }
      );
    }

    const apiResponse = await loginByAuthApi(payload);

    if (!apiResponse.succeeded || !apiResponse.data) {
      return NextResponse.json<LoginRouteErrorResponse>(
        {
          succeeded: false,
          errorMessage: apiResponse.error_message || "登入失敗，請確認帳密或權限。",
          errorDetails: apiResponse.error_description ?? []
        },
        { status: apiResponse.status_code || 401 }
      );
    }

    const response = NextResponse.json<LoginRouteSuccessResponse>({
      succeeded: true,
      data: {
        account: apiResponse.data.account,
        userName: apiResponse.data.userName,
        menus: apiResponse.data.menus,
        permissionVersion: apiResponse.data.permissionVersion,
        accessTokenExpiresAt: apiResponse.data.accessTokenExpiresAt,
        refreshTokenExpiresAt: apiResponse.data.refreshTokenExpiresAt
      },
      messages: apiResponse.messages ?? []
    });

    // 將 accessToken 與 refreshToken 寫入 Cookie（伺服器端設定）。
    setAuthCookies(response, apiResponse.data);
    return response;
  } catch (error) {
    return NextResponse.json<LoginRouteErrorResponse>(
      {
        succeeded: false,
        errorMessage: formatLoginError(error),
        errorDetails: []
      },
      { status: 500 }
    );
  }
}

function normalizeLoginPayload(raw: Partial<LoginRequestPayload>): LoginRequestPayload {
  return {
    secureaccount: String(raw.secureaccount ?? "").trim(),
    securestring: String(raw.securestring ?? ""),
    isauthusercheck: Boolean(raw.isauthusercheck)
  };
}

function setAuthCookies(response: NextResponse, data: AuthLoginData): void {
  const isProd = process.env.NODE_ENV === "production";
  const accessTokenExpires = safeParseDate(data.accessTokenExpiresAt);
  const refreshTokenExpires = safeParseDate(data.refreshTokenExpiresAt);

  response.cookies.set("accessToken", data.accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    expires: accessTokenExpires
  });

  response.cookies.set("refreshToken", data.refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    expires: refreshTokenExpires
  });
}

function safeParseDate(input: string): Date | undefined {
  const parsed = new Date(input);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function formatLoginError(error: unknown): string {
  if (!(error instanceof Error)) {
    return "登入流程發生未知錯誤。";
  }
  return error.message;
}
