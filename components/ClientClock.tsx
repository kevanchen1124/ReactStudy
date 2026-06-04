"use client";

import { useState } from "react";

type TimeResponse = {
  now: string;
};

type ClientClockProps = {
  initialTime: string;
};

export function ClientClock({ initialTime }: ClientClockProps) {
  // 初始值來自 SSR，確保第一次畫面與伺服器輸出一致。
  const [time, setTime] = useState(initialTime);
  const [loading, setLoading] = useState(false);

  async function refreshFromApi() {
    // 按下按鈕後改由瀏覽器呼叫本機 API（CSR 行為）。
    setLoading(true);
    try {
      const response = await fetch("/api/time", { cache: "no-store" });
      const data = (await response.json()) as TimeResponse;
      setTime(data.now);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack">
      <p>Client fetched time: {time}</p>
      <button type="button" onClick={refreshFromApi} disabled={loading}>
        {loading ? "Refreshing..." : "Refresh via /api/time"}
      </button>
    </div>
  );
}
