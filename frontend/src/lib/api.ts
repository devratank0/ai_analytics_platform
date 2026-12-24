import type {
  AIPromptResponse,
  BusinessKPIResponse,
  CleanResponse,
  HealthResponse,
  ProfileResponse,
} from "./types";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

async function postFile<T>(path: string, file: File, query?: Record<string, string | boolean>): Promise<T> {
  const url = new URL(`${API_BASE}${path}`);
  if (query) {
    Object.entries(query).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  }
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(url.toString(), { method: "POST", body: form });
  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${detail}`);
  }
  return res.json() as Promise<T>;
}

export const analyticsApi = {
  health: async (): Promise<HealthResponse> => {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error(`Health check failed (${res.status})`);
    return res.json() as Promise<HealthResponse>;
  },

  profile: (file: File) => postFile<ProfileResponse>("/api/v1/profile", file),

  clean: (file: File, options?: { fillMissing?: boolean; primaryKey?: string }) =>
    postFile<CleanResponse>("/api/v1/clean", file, {
      fill_missing: options?.fillMissing ?? true,
      ...(options?.primaryKey ? { primary_key: options.primaryKey } : {}),
    }),

  businessKpis: (file: File) => postFile<BusinessKPIResponse>("/api/v1/business-kpis", file),

  aiPrompt: (file: File, question: string) =>
    postFile<AIPromptResponse>("/api/v1/ai-prompt", file, { question }),

  downloadExcel: async (file: File): Promise<Blob> => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE}/api/v1/export/excel`, { method: "POST", body: form });
    if (!res.ok) throw new Error(`Excel export failed (${res.status})`);
    return res.blob();
  },

  downloadPdf: async (file: File): Promise<Blob> => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE}/api/v1/export/pdf`, { method: "POST", body: form });
    if (!res.ok) throw new Error(`PDF export failed (${res.status})`);
    return res.blob();
  },
};
