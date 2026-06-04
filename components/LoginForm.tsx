"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { PermissionMenu } from "@/lib/authTypes";

type LoginRouteSuccessResponse = {
  succeeded: true;
  data: {
    account: string;
    userName: string;
    menus: PermissionMenu[];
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

type LoginRouteResponse = LoginRouteSuccessResponse | LoginRouteErrorResponse;

type LoginFormState = {
  secureaccount: string;
  securestring: string;
  isauthusercheck: boolean;
};

export function LoginForm() {
  const router = useRouter();

  // 提供教學用預設值，讓你可直接按登入測試流程。
  const [form, setForm] = useState<LoginFormState>({
    secureaccount: "SuperU",
    securestring: "1qaz@WSX",
    isauthusercheck: false
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const canSubmit = useMemo(() => {
    return form.secureaccount.trim().length > 0 && form.securestring.length > 0 && !loading;
  }, [form.secureaccount, form.securestring, loading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const result = (await response.json()) as LoginRouteResponse;
      if (!response.ok || !result.succeeded) {
        const message = result.succeeded
          ? "登入失敗。"
          : `${result.errorMessage}${
              result.errorDetails.length > 0 ? `（${result.errorDetails.join(" / ")}）` : ""
            }`;
        setErrorMessage(message);
        return;
      }

      // 依需求：將權限資料寫入 localStorage（token 已由伺服器寫入 cookie）。
      localStorage.setItem("auth.permissions", JSON.stringify(result.data.menus));
      localStorage.setItem("auth.permissionVersion", String(result.data.permissionVersion));
      localStorage.setItem(
        "auth.profile",
        JSON.stringify({
          account: result.data.account,
          userName: result.data.userName
        })
      );
      window.dispatchEvent(new Event("permission-storage-updated"));

      setSuccessMessage("登入成功，已寫入 Cookie（Token）與 localStorage（權限）。");

      // 重新整理路由快取並導向權限頁，方便立即檢查 localStorage。
      router.refresh();
      router.push("/permission-lab");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "登入發生未知錯誤。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-card">
      <label className="form-row">
        <span>secureaccount</span>
        <input
          type="text"
          value={form.secureaccount}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              secureaccount: event.target.value
            }))
          }
          autoComplete="username"
        />
      </label>

      <label className="form-row">
        <span>securestring</span>
        <input
          type="password"
          value={form.securestring}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              securestring: event.target.value
            }))
          }
          autoComplete="current-password"
        />
      </label>

      <label className="form-check">
        <input
          type="checkbox"
          checked={form.isauthusercheck}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              isauthusercheck: event.target.checked
            }))
          }
        />
        <span>isauthusercheck</span>
      </label>

      <button type="submit" disabled={!canSubmit}>
        {loading ? "登入中..." : "登入"}
      </button>

      {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
      {successMessage ? <p className="ok-text">{successMessage}</p> : null}
    </form>
  );
}
