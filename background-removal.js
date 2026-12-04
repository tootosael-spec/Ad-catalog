import * as ort from "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/esm/ort.min.js";

const MODEL_URL = "https://huggingface.co/edgetools/u2netp/resolve/25dee37ab19c5b6ad64ba6578eba63f1ae07720c/u2netp.onnx";
const MODEL_CACHE = "ad-catalog-local-model-v1";
let sessionPromise;

async function loadModel(onProgress) {
  ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;

  let bytes;
  const cache = "caches" in window ? await caches.open(MODEL_CACHE).catch(() => null) : null;
  const cached = cache ? await cache.match(MODEL_URL).catch(() => null) : null;

  if (cached) {
    bytes = await cached.arrayBuffer();
    onProgress?.(100);
  } else {
    const response = await fetch(MODEL_URL);
    if (!response.ok) throw new Error("تعذر تنزيل نموذج العزل.");
    const total = Number(response.headers.get("content-length")) || 4574861;
    if (!response.body) {
      bytes = await response.arrayBuffer();
      onProgress?.(100);
    } else {
      const reader = response.body.getReader();
      const chunks = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;
        onProgress?.(Math.min(99, Math.round(received / total * 100)));
      }
      bytes = new Uint8Array(received);
      let offset = 0;
      for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.length;
      }
      if (cache) {
        const copy = new Response(bytes.slice(), {
          headers: { "Content-Type": "application/octet-stream", "Content-Length": String(bytes.length) }
        });
        await cache.put(MODEL_URL, copy).catch(() => {});
      }
      onProgress?.(100);
    }
  }

  return ort.InferenceSession.create(bytes, {
    executionProviders: ["wasm"],
    graphOptimizationLevel: "all"
  });
}

async function getSession(onProgress) {
  if (!sessionPromise) {
    sessionPromise = loadModel(onProgress).catch(error => {
      sessionPromise = null;
      throw error;
    });
  }
  return sessionPromise;
}

export async function removeProductBackground(image, onProgress) {
  const session = await getSession(onProgress);
  const inputCanvas = document.createElement("canvas");
  inputCanvas.width = 320;
  inputCanvas.height = 320;
  const inputCtx = inputCanvas.getContext("2d", { willReadFrequently: true });
  inputCtx.drawImage(image, 0, 0, 320, 320);
  const inputPixels = inputCtx.getImageData(0, 0, 320, 320).data;
  const input = new Float32Array(3 * 320 * 320);
  const mean = [0.485, 0.456, 0.406];
  const std = [0.229, 0.224, 0.225];
  const plane = 320 * 320;

  let maxPixel = 0;
  for (let j = 0; j < inputPixels.length; j += 4) {
    maxPixel = Math.max(maxPixel, inputPixels[j] / 255, inputPixels[j + 1] / 255, inputPixels[j + 2] / 255);
  }
  maxPixel = Math.max(1e-6, maxPixel);
  for (let i = 0; i < plane; i++) {
    const p = i * 4;
    const r = (inputPixels[p] / 255) / maxPixel;
    const g = (inputPixels[p + 1] / 255) / maxPixel;
    const bl = (inputPixels[p + 2] / 255) / maxPixel;
    input[i] = (r - mean[0]) / std[0];
    input[plane + i] = (g - mean[1]) / std[1];
    input[plane * 2 + i] = (bl - mean[2]) / std[2];
  }

  const tensor = new ort.Tensor("float32", input, [1, 3, 320, 320]);
  const result = await session.run({ "input.1": tensor });
  const output = result[session.outputNames[0]].data;
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < plane; i++) {
    if (output[i] < min) min = output[i];
    if (output[i] > max) max = output[i];
  }
  const range = Math.max(1e-8, max - min);

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = 320;
  maskCanvas.height = 320;
  const maskCtx = maskCanvas.getContext("2d");
  const maskImage = maskCtx.createImageData(320, 320);
  for (let i = 0; i < plane; i++) {
    const alpha = Math.max(0, Math.min(255, ((output[i] - min) / range) * 255));
    const p = i * 4;
    maskImage.data[p] = 255;
    maskImage.data[p + 1] = 255;
    maskImage.data[p + 2] = 255;
    maskImage.data[p + 3] = alpha;
  }
  maskCtx.putImageData(maskImage, 0, 0);

  const sourceWidth = image.naturalWidth || image.width;
  const sourceHeight = image.naturalHeight || image.height;
  // The ad canvas is 1080px wide; cap the cutout to protect mobile memory.
  const scale = Math.min(1, 1600 / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));
  const outputCanvas = document.createElement("canvas");
  outputCanvas.width = width;
  outputCanvas.height = height;
  const outputCtx = outputCanvas.getContext("2d", { willReadFrequently: true });
  outputCtx.drawImage(image, 0, 0, width, height);
  const original = outputCtx.getImageData(0, 0, width, height);

  const fullMask = document.createElement("canvas");
  fullMask.width = width;
  fullMask.height = height;
  const fullMaskCtx = fullMask.getContext("2d", { willReadFrequently: true });
  fullMaskCtx.imageSmoothingEnabled = true;
  fullMaskCtx.imageSmoothingQuality = "high";
  fullMaskCtx.drawImage(maskCanvas, 0, 0, width, height);
  const alphaData = fullMaskCtx.getImageData(0, 0, width, height).data;

  for (let i = 0; i < width * height; i++) {
    original.data[i * 4 + 3] = alphaData[i * 4 + 3];
  }
  outputCtx.putImageData(original, 0, 0);
  return outputCanvas;
}
