import { pipeline } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2";

let segmenterPromise;

async function getSegmenter(onProgress) {
  if (!segmenterPromise) {
    segmenterPromise = pipeline(
      "image-segmentation",
      "shozebDev/birefnet-lite-512-onnx",
      {
        device: "webgpu",
        dtype: "fp16",
        progress_callback: (event) => {
          if (event.status === "progress" && Number.isFinite(event.progress)) {
            onProgress?.(Math.round(event.progress));
          } else if (event.status === "downloading") {
            onProgress?.(0);
          }
        }
      }
    ).catch(async (error) => {
      // Some Android devices do not expose WebGPU. Retry with the WASM backend.
      segmenterPromise = null;
      if (error?.message?.toLowerCase().includes("webgpu") ||
          error?.message?.toLowerCase().includes("adapter") ||
          error?.message?.toLowerCase().includes("gpu")) {
        segmenterPromise = pipeline(
          "image-segmentation",
          "shozebDev/birefnet-lite-512-onnx",
          { device: "wasm", dtype: "fp32" }
        );
        return segmenterPromise;
      }
      throw error;
    });
  }
  return segmenterPromise;
}

export async function removeProductBackground(image, onProgress) {
  const segmenter = await getSegmenter(onProgress);
  const results = await segmenter(image);
  if (!Array.isArray(results) || !results.length || !results[0].mask) {
    throw new Error("لم يُرجع نموذج العزل قناعًا صالحًا.");
  }

  // The segmentation mask is returned as a grayscale RawImage.
  const mask = results[0].mask;
  const mw = mask.width;
  const mh = mask.height;
  const channels = mask.channels || Math.max(1, Math.round(mask.data.length / (mw * mh)));
  const source = document.createElement("canvas");
  source.width = image.naturalWidth || image.width;
  source.height = image.naturalHeight || image.height;
  const sourceCtx = source.getContext("2d", { willReadFrequently: true });
  sourceCtx.drawImage(image, 0, 0, source.width, source.height);

  const pixels = sourceCtx.getImageData(0, 0, source.width, source.height);
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = mw;
  maskCanvas.height = mh;
  const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
  const maskPixels = maskCtx.createImageData(mw, mh);

  for (let i = 0; i < mw * mh; i++) {
    const value = mask.data[i * channels] ?? 0;
    const alpha = value > 1 ? value : value * 255;
    const j = i * 4;
    maskPixels.data[j] = 255;
    maskPixels.data[j + 1] = 255;
    maskPixels.data[j + 2] = 255;
    maskPixels.data[j + 3] = Math.max(0, Math.min(255, alpha));
  }
  maskCtx.putImageData(maskPixels, 0, 0);

  const scaledMask = document.createElement("canvas");
  scaledMask.width = source.width;
  scaledMask.height = source.height;
  const scaledCtx = scaledMask.getContext("2d");
  scaledCtx.drawImage(maskCanvas, 0, 0, source.width, source.height);
  const alphaPixels = scaledCtx.getImageData(0, 0, source.width, source.height).data;

  for (let i = 0; i < source.width * source.height; i++) {
    pixels.data[i * 4 + 3] = alphaPixels[i * 4 + 3];
  }
  sourceCtx.putImageData(pixels, 0, 0);
  return source;
}
