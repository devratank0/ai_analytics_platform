"use client";

import React from "react";

export function StatusBadge({ status }: { status: string }) {
  const s = status.toUpperCase();
  const styles =
    s === "PASS" || s === "APPROVED"
      ? "bg-teal-50 text-teal-700 border-teal-200"
      : s === "FAIL" || s === "ERROR"
      ? "bg-red-50 text-red-700 border-red-200"
      : "bg-amber-50 text-amber-700 border-amber-200";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}
    >
      {status}
    </span>
  );
}
