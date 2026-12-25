"use client";

import React from "react";

export function parsePromptSections(
  preview: string
): { title: string; body: string }[] {
  const lines = preview.split("\n");
  const sections: { title: string; body: string }[] = [];
  let currentTitle = "Grounded Context";
  let buffer: string[] = [];

  for (const line of lines) {
    const headerMatch =
      line.match(/^#{1,3}\s+(.+)$/) || line.match(/^([A-Z][A-Z\s_]{2,}):\s*$/);
    if (headerMatch) {
      if (buffer.join("\n").trim()) {
        sections.push({ title: currentTitle, body: buffer.join("\n").trim() });
      }
      currentTitle = headerMatch[1].trim();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  if (buffer.join("\n").trim()) {
    sections.push({ title: currentTitle, body: buffer.join("\n").trim() });
  }
  return sections.length > 0 ? sections : [{ title: "Prompt Preview", body: preview }];
}

function formatEvidenceBody(body: string): string {
  const jsonStart = body.indexOf("{");
  if (jsonStart === -1) return body;
  const prefix = body.slice(0, jsonStart).trim();
  const rawJson = body.slice(jsonStart).trim();
  try {
    const parsed = JSON.parse(rawJson);
    const pretty = JSON.stringify(parsed, null, 2);
    return prefix ? `${prefix}\n\n${pretty}` : pretty;
  } catch {
    return body;
  }
}

export function EvidenceCard({ title, body }: { title: string; body: string }) {
  const formatted = formatEvidenceBody(body);
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101D35]">
          {title}
        </h3>
        <span className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700">
          VERIFIED
        </span>
      </div>
      <pre className="mt-2.5 max-h-80 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700">
        {formatted}
      </pre>
    </div>
  );
}
