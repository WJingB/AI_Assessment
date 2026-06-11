import { DEMO_ENTRY_IMAGE } from '@/constants/images';

/** 将本地图片转为 data URL，供展示与多模态 API 使用 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** 解析用户上传图片；非有效图片文件时返回 undefined */
export async function resolveUploadImageUrl(file?: File): Promise<string | undefined> {
  if (!file || file.size === 0) return undefined;
  if (!file.type.startsWith('image/')) return undefined;
  try {
    return await fileToDataUrl(file);
  } catch {
    return undefined;
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** 转为 data URL，供火山方舟视觉 API 读取（不支持 localhost / blob 外链） */
export async function ensureLlmImageUrl(url: string): Promise<string> {
  if (url.startsWith('data:')) return url;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`无法读取图片（${res.status}）`);
  }
  return blobToDataUrl(await res.blob());
}

/** 录入页「演示图片」：加载项目内固定资源，保证与详情展示一致 */
export async function loadDemoEntryFile(): Promise<File> {
  const res = await fetch(DEMO_ENTRY_IMAGE);
  const blob = await res.blob();
  return new File([blob], 'demo-entry.png', { type: blob.type || 'image/png' });
}
