export const threshold = 0.06;
export const topK = 5;

export interface Component {
  id: number;
  name: string;
  description: string;
  description_en: string;
  image_url: string;
  uptime_percent: number | null;
  system_impact: number | null;
  config_type: string;
}

export function cosine(a: number[], b: number[]) {
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    aa += a[i] ** 2;
    bb += b[i] ** 2;
  }
  return aa && bb ? dot / Math.sqrt(aa * bb) : 0;
}

export function eligibleComponents(page: Component[]) {
  return page.filter((item) => item.description_en?.length >= 50 && item.description_en.length <= 100);
}

export function rankMatches(page: Component[], scores: Map<number, number>, min = threshold, limit = topK) {
  return page
    .filter((item) => (scores.get(item.id) ?? 0) >= min)
    .sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0))
    .slice(0, limit);
}

const key = (item: Component) => item.id + ":" + item.description_en;
const textEmbeddings = new Map<string, number[]>();
let worker: Worker | undefined;
let nextId = 0;

async function decode(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Не удалось открыть изображение");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return context.getImageData(0, 0, canvas.width, canvas.height);
  } finally { bitmap.close(); }
}

export async function search(file: File, page: Component[], progress: (pct: number) => void) {
  const pixels = await decode(file);
  const items = eligibleComponents(page);
  const missing = items.filter((item) => !textEmbeddings.has(key(item)));
  const active = worker ??= new Worker(new URL("./search.worker.ts", import.meta.url), { type: "module" });
  const id = ++nextId;
  const { vectors, image } = await new Promise<{ vectors: number[][]; image: number[] }>((resolve, reject) => {
    function clear() {
      active.removeEventListener("message", receive);
      active.removeEventListener("error", fail);
    }
    function fail(event: ErrorEvent) {
      clear();
      active.terminate();
      if (worker === active) worker = undefined;
      reject(new Error(event.message || "Не удалось запустить модель"));
    }
    function receive({ data }: MessageEvent) {
      if ("progress" in data) { progress(Number(data.progress) || 0); return; }
      if (data.id !== id) return;
      clear();
      if (data.error) reject(new Error(data.error));
      else resolve(data);
    }
    active.addEventListener("message", receive);
    active.addEventListener("error", fail);
    active.postMessage({ id, texts: missing.map((item) => item.description_en), pixels }, [pixels.data.buffer]);
  });
  missing.forEach((item, index) => textEmbeddings.set(key(item), vectors[index]));
  return new Map(items.map((item) => [item.id, cosine(image, textEmbeddings.get(key(item))!)]));
}
