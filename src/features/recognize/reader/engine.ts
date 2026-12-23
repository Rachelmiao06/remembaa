// Runs the two models with onnxruntime-web (MIT), one thread, no graphics card: the same on a plain http page as on https.
import { InferenceSession, Tensor as OrtTensor, env } from "onnxruntime-web/wasm";
import type { Run } from "./lines";

export type Parts = { engine: ArrayBuffer; find: ArrayBuffer; read: ArrayBuffer };

export async function openEngine({ engine, find, read }: Parts): Promise<Run> {
  env.wasm.numThreads = 1;
  env.wasm.wasmBinary = engine;
  const open = (model: ArrayBuffer) => InferenceSession.create(new Uint8Array(model), { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
  const sessions = { find: await open(find), read: await open(read) };
  return async (which, input) => {
    const s = sessions[which];
    const out = (await s.run({ [s.inputNames[0]]: new OrtTensor("float32", input.data, input.dims) }))[s.outputNames[0]];
    return { data: out.data as Float32Array, dims: [...out.dims] };
  };
}
