#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")/.."
model=Xenova/siglip-base-patch16-224
destination="public/models/$model"
mkdir -p "$destination/onnx" public/runtime
for file in config.json tokenizer.json tokenizer_config.json preprocessor_config.json special_tokens_map.json \
  onnx/text_model_quantized.onnx onnx/vision_model_quantized.onnx; do
  if [[ ! -s "$destination/$file" ]]; then
    curl -fLsS --retry 2 "https://huggingface.co/$model/resolve/main/$file" -o "$destination/$file.part"
    mv -- "$destination/$file.part" "$destination/$file"
  fi
done
cp -- node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.{mjs,wasm} public/runtime/
