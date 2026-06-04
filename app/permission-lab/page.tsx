"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { PermissionMenu } from "@/lib/authTypes";

type StoredProfile = {
  account: string;
  userName: string;
};

export default function PermissionLabPage() {
  // 使用 useSyncExternalStore 讀取 localStorage，避免 effect 內同步 setState。
  const snapshot = useSyncExternalStore(
    subscribeStorage,
    readStorageSnapshot,
    createEmptySnapshot
  );
  const menus = snapshot.menus;
  const profile = snapshot.profile;
  const permissionVersion = snapshot.permissionVersion;

  return (
    <main className="container">
      <h1>Permission Lab</h1>
      <p className="muted">
        此頁用來檢查登入後存入 localStorage 的權限資料（menus + permissionVersion）。
      </p>

      <section className="card">
        <p>Account: {profile?.account ?? "(empty)"}</p>
        <p>User Name: {profile?.userName ?? "(empty)"}</p>
        <p>Permission Version: {permissionVersion}</p>
        <p>Menu Count: {menus.length}</p>
      </section>

      <section className="card">
        <h2>Menus 預覽（前 10 筆）</h2>
        <pre className="response-block">
          {JSON.stringify(menus.slice(0, 10), null, 2) || "(empty)"}
        </pre>
      </section>

      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/login">Login</Link>
      </nav>
    </main>
  );
}

type PermissionSnapshot = {
  menus: PermissionMenu[];
  profile: StoredProfile | null;
  permissionVersion: string;
};

// useSyncExternalStore 需要「可重用的 snapshot 參考」，
// 若每次都回傳新物件，React 會判定狀態不停改變而進入無限更新。
const EMPTY_SNAPSHOT: PermissionSnapshot = {
  menus: [],
  profile: null,
  permissionVersion: "(empty)"
};

let cachedRawMenus: string | null = null;
let cachedRawProfile: string | null = null;
let cachedRawVersion: string | null = null;
let cachedSnapshot: PermissionSnapshot = EMPTY_SNAPSHOT;

function createEmptySnapshot(): PermissionSnapshot {
  return EMPTY_SNAPSHOT;
}

function readStorageSnapshot(): PermissionSnapshot {
  if (typeof window === "undefined") {
    return EMPTY_SNAPSHOT;
  }

  const rawMenus = localStorage.getItem("auth.permissions");
  const rawProfile = localStorage.getItem("auth.profile");
  const rawVersion = localStorage.getItem("auth.permissionVersion");

  // 若 localStorage 原始內容未改變，回傳同一個快取物件，避免無限重渲染。
  if (
    rawMenus === cachedRawMenus &&
    rawProfile === cachedRawProfile &&
    rawVersion === cachedRawVersion
  ) {
    return cachedSnapshot;
  }

  cachedRawMenus = rawMenus;
  cachedRawProfile = rawProfile;
  cachedRawVersion = rawVersion;
  cachedSnapshot = {
    menus: parseMenus(rawMenus),
    profile: parseProfile(rawProfile),
    permissionVersion: rawVersion ?? "(empty)"
  };
  return cachedSnapshot;
}

function subscribeStorage(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  // 權限寫入發生在同一個分頁時，主動觸發一次通知更新畫面。
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener("permission-storage-updated", handler as EventListener);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("permission-storage-updated", handler as EventListener);
  };
}

function parseMenus(raw: string | null): PermissionMenu[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as PermissionMenu[]) : [];
  } catch {
    return [];
  }
}

function parseProfile(raw: string | null): StoredProfile | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    const candidate = parsed as Partial<StoredProfile>;
    if (typeof candidate.account !== "string" || typeof candidate.userName !== "string") {
      return null;
    }
    return {
      account: candidate.account,
      userName: candidate.userName
    };
  } catch {
    return null;
  }
}
