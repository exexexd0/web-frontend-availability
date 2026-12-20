import { afterEach, describe, expect, it, vi } from "vitest";
import { cosine, eligibleComponents, rankMatches, search, type Component, threshold, topK } from "./search";

const description = (tail = "") =>
  ("High availability infrastructure component with redundant links, monitored health checks, and stable failover behavior. " + tail)
    .slice(0, 100);

function component(id: number, description_en = description()): Component {
  return {
    id,
    name: "Component " + id,
    description: "Описание компонента",
    description_en,
    image_url: "component.jpg",
    uptime_percent: 99,
    system_impact: 99,
    config_type: "cluster",
  };
}

describe("CLIP component search", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("calculates cosine similarity and handles zero vectors", () => {
    expect(cosine([1, 0], [1, 0])).toBe(1);
    expect(cosine([1, 0], [0, 1])).toBe(0);
    expect(cosine([0, 0], [1, 0])).toBe(0);
  });

  it("keeps only descriptions allowed for text embeddings", () => {
    const page = [component(1, description()), component(2, "too short"), component(3, "x".repeat(101))];
    expect(eligibleComponents(page).map((item) => item.id)).toEqual([1]);
  });

  it("filters by threshold, sorts by similarity and limits results to TopK", () => {
    const page = Array.from({ length: topK + 2 }, (_, index) => component(index + 1));
    const scores = new Map(page.map((item, index) => [item.id, threshold + index / 100]));
    scores.set(page[0].id, threshold - 0.001);
    const matches = rankMatches(page, scores);

    expect(matches).toHaveLength(topK);
    expect(matches.map((item) => item.id)).toEqual([7, 6, 5, 4, 3]);
    expect(matches.every((item) => (scores.get(item.id) ?? 0) >= threshold)).toBe(true);
  });

  it("embeds only current-page descriptions and reuses cached vectors on the next search", async () => {
    const requests: Array<{ texts: string[]; pixels: ImageData }> = [];
    class FakeWorker {
      private listeners = new Map<string, Set<(event: MessageEvent) => void>>();

      addEventListener(type: string, listener: (event: MessageEvent) => void) {
        const set = this.listeners.get(type) ?? new Set();
        set.add(listener);
        this.listeners.set(type, set);
      }

      removeEventListener(type: string, listener: (event: MessageEvent) => void) {
        this.listeners.get(type)?.delete(listener);
      }

      terminate() {}

      postMessage(data: { id: number; texts: string[]; pixels: ImageData }) {
        requests.push(data);
        const message = { data: {
          id: data.id,
          vectors: data.texts.map((_, index) => index === 0 ? [1, 0] : [0, 1]),
          image: [1, 0],
        } } as MessageEvent;
        queueMicrotask(() => this.listeners.get("message")?.forEach((listener) => listener(message)));
      }
    }

    vi.stubGlobal("Worker", FakeWorker);
    vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
    vi.stubGlobal("document", {
      createElement: () => ({
        width: 1,
        height: 1,
        getContext: () => ({ drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray([255, 255, 255, 255]), width: 1, height: 1 }) }),
      }),
    });

    const first = component(901, description("one"));
    const second = component(902, description("two"));
    const excluded = component(903, "short");
    const scores = await search({} as File, [first, second, excluded], () => {});

    expect(requests).toHaveLength(1);
    expect(requests[0].texts).toHaveLength(2);
    expect(scores.get(first.id)).toBe(1);
    expect(scores.get(second.id)).toBe(0);
    expect(scores.has(excluded.id)).toBe(false);

    const repeated = await search({} as File, [first, second], () => {});
    expect(requests[1].texts).toEqual([]);
    expect(repeated).toEqual(scores);

    const edited = { ...second, description_en: "A newly edited English description about redundant infrastructure nodes." };
    await search({} as File, [first, edited], () => {});
    expect(requests[2].texts).toEqual([edited.description_en]);
  });
});
