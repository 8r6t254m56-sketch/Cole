export interface CompressedImageResult {
  blob: Blob;
  ext: 'webp' | 'jpg';
  contentType: 'image/webp' | 'image/jpeg';
  width: number;
  height: number;
  sizeBytes: number;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * 利用浏览器 Canvas 将体态对比图智能压缩至 ~250KB 的高清 WebP（不支持 WebP 时自动回退 JPEG），
 * 兼顾放大看清体态参考线与节省 Supabase 免费版 1GB 存储空间。
 */
export async function compressPostureImage(
  file: File,
  targetBytes = 250 * 1024,
  maxDimension = 1800,
): Promise<CompressedImageResult> {
  const img = await loadImageElement(file);
  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  let width = Math.max(1, Math.round((img.naturalWidth || 1200) * scale));
  let height = Math.max(1, Math.round((img.naturalHeight || 1200) * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('CANVAS_UNSUPPORTED');
  }

  const drawResized = (w: number, h: number) => {
    canvas.width = w;
    canvas.height = h;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
  };

  drawResized(width, height);

  // 检测浏览器是否支持 WebP 编码
  const probeWebp = await canvasToBlob(canvas, 'image/webp', 0.85);
  const useWebp = Boolean(probeWebp && probeWebp.type === 'image/webp');
  const contentType: 'image/webp' | 'image/jpeg' = useWebp ? 'image/webp' : 'image/jpeg';
  const ext: 'webp' | 'jpg' = useWebp ? 'webp' : 'jpg';

  let bestBlob: Blob | null = useWebp ? probeWebp : await canvasToBlob(canvas, contentType, 0.86);

  // 第一轮：递减画质（0.82 -> 0.54）直到 <= targetBytes
  const qualities = [0.82, 0.76, 0.7, 0.64, 0.58, 0.52];
  for (const q of qualities) {
    if (bestBlob && bestBlob.size <= targetBytes) break;
    const candidate = await canvasToBlob(canvas, contentType, q);
    if (candidate) bestBlob = candidate;
  }

  // 第二轮：若原图分辨率极高仍超出 targetBytes，温和缩小尺寸再编码一次
  let shrinkStep = 0;
  while (bestBlob && bestBlob.size > targetBytes * 1.15 && shrinkStep < 2) {
    shrinkStep += 1;
    width = Math.max(720, Math.round(width * 0.8));
    height = Math.max(720, Math.round(height * 0.8));
    drawResized(width, height);
    const candidate = await canvasToBlob(canvas, contentType, 0.68);
    if (candidate) bestBlob = candidate;
  }

  if (!bestBlob) {
    throw new Error('IMAGE_COMPRESSION_FAILED');
  }

  return {
    blob: bestBlob,
    ext,
    contentType,
    width,
    height,
    sizeBytes: bestBlob.size,
  };
}
