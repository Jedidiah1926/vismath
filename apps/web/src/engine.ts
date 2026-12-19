import init, * as wasm from "./wasm/engine.js";

let ready: Promise<typeof wasm> | null = null;
/** Rust 엔진(wasm)을 한 번만 로드합니다. */
export function loadEngine() {
  return (ready ??= init().then(() => wasm));
}
