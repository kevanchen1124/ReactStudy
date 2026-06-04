import { NextResponse } from "next/server";

export async function GET() {
  // 最小化 Route Handler 範例：回傳伺服器當下時間（JSON）。
  return NextResponse.json({
    now: new Date().toISOString()
  });
}
