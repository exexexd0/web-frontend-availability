import { AutoProcessor, AutoTokenizer, env, RawImage, SiglipTextModel, SiglipVisionModel, type ProgressInfo } from "@huggingface/transformers";

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = new URL("/models/", self.location.href).href;
if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.numThreads = 1;
  env.backends.onnx.wasm.wasmPaths = {
    mjs: new URL("/runtime/ort-wasm-simd-threaded.jsep.mjs", self.location.href).href,
    wasm: new URL("/runtime/ort-wasm-simd-threaded.jsep.wasm", self.location.href).href,
  };
}
const model = "Xenova/siglip-base-patch16-224";
const options = { device: "wasm", dtype: "q8", progress_callback: (data: ProgressInfo) => {
  if (data.status === "progress") self.postMessage({ progress: data.progress });
} } as const;
const loadText = () => Promise.all([AutoTokenizer.from_pretrained(model, options), SiglipTextModel.from_pretrained(model, options)]);
const loadVision = () => Promise.all([AutoProcessor.from_pretrained(model, options), SiglipVisionModel.from_pretrained(model, options)]);
let textReady: ReturnType<typeof loadText> | undefined;
let visionReady: ReturnType<typeof loadVision> | undefined;

self.addEventListener("message", async ({ data }: MessageEvent<{ id: number; texts: string[]; pixels: ImageData }>) => {
  try {
    const vectors: number[][] = [];
    if (data.texts.length) {
      const [tokenizer, encoder] = await (textReady ??= loadText().catch((error) => { textReady = undefined; throw error; }));
      for (let offset = 0; offset < data.texts.length; offset += 8) {
        const batch = data.texts.slice(offset, offset + 8);
        const input = tokenizer(batch, { padding: "max_length", truncation: true, max_length: 64 });
        const { pooler_output: result } = await encoder(input);
        const width = result.dims[1];
        for (let i = 0; i < batch.length; i++) vectors.push(Array.from(result.data.slice(i * width, (i + 1) * width) as Float32Array));
      }
    }
    const { data: pixels, width, height } = data.pixels;
    const image = new RawImage(pixels, width, height, 4);
    const [processor, encoder] = await (visionReady ??= loadVision().catch((error) => { visionReady = undefined; throw error; }));
    const { pooler_output: result } = await encoder(await processor(image));
    self.postMessage({ id: data.id, vectors, image: Array.from(result.data as Float32Array) });
  } catch (error) {
    self.postMessage({ id: data.id, error: error instanceof Error ? error.message : String(error) });
  }
});
