import { PUBLIC_API_BASE, recordAnalytics } from "@/lib/publicApiService";

function triggerSaveAs(url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function downloadPng(slug: string, scale = 1) {
  await recordAnalytics(slug, "download");
  // download=1 → 后端以 Content-Disposition: attachment 流式返回，浏览器直接另存为
  triggerSaveAs(`${PUBLIC_API_BASE}/patterns/${slug}/download/png?scale=${scale}&download=1`);
}

export async function downloadPdf(slug: string, scale = 1) {
  await recordAnalytics(slug, "download");
  triggerSaveAs(`${PUBLIC_API_BASE}/patterns/${slug}/download/pdf?scale=${scale}&download=1`);
}
