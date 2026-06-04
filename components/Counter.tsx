"use client";

import { useState } from "react";

export function Counter() {
  // 這是前端狀態，會在 hydration 完成後於瀏覽器執行。
  const [count, setCount] = useState(0);

  return (
    <div className="stack">
      <p>Client counter: {count}</p>
      {/* 需要事件處理（onClick）時，就必須使用 Client Component。 */}
      <button type="button" onClick={() => setCount((prev) => prev + 1)}>
        +1
      </button>
    </div>
  );
}
