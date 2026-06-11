import type { MistakeItem } from '@/types';

const DB_NAME = 'ai-mistake-book-images-v1';
const STORE = 'blobs';

export function isDataUrl(url: string): boolean {
  return url.startsWith('data:');
}

function isBlobUrl(url: string): boolean {
  return url.startsWith('blob:');
}

export function isImageRef(url: string): boolean {
  return url.startsWith('idb://');
}

export function mistakeImageRef(
  userId: string,
  mistakeId: string,
  kind: 'question' | 'answer'
): string {
  return `idb://${userId}/${mistakeId}/${kind}`;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const comma = dataUrl.indexOf(',');
  const header = comma >= 0 ? dataUrl.slice(0, comma) : dataUrl;
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : '';
  const mime = header.match(/data:([^;]+)/)?.[1] ?? 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onerror = () => reject(req.error ?? new Error('IndexedDB 打开失败'));
      req.onsuccess = () => resolve(req.result);
    });
  }
  return dbPromise;
}

async function idbPut(key: string, blob: Blob): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.objectStore(STORE).put(blob, key);
  });
}

async function idbGet(key: string): Promise<Blob | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    tx.onerror = () => reject(tx.error);
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result as Blob | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.objectStore(STORE).delete(key);
  });
}

export async function saveImageDataUrl(ref: string, dataUrl: string): Promise<void> {
  await idbPut(ref, dataUrlToBlob(dataUrl));
}

const blobUrlCache = new Map<string, string>();

export async function resolveImageRef(ref: string): Promise<string> {
  if (!isImageRef(ref)) return ref;
  const cached = blobUrlCache.get(ref);
  if (cached) return cached;
  const blob = await idbGet(ref);
  if (!blob) return ref;
  const url = URL.createObjectURL(blob);
  blobUrlCache.set(ref, url);
  return url;
}

export async function deleteMistakeImages(userId: string, mistakeId: string): Promise<void> {
  for (const kind of ['question', 'answer'] as const) {
    const ref = mistakeImageRef(userId, mistakeId, kind);
    const cached = blobUrlCache.get(ref);
    if (cached) {
      URL.revokeObjectURL(cached);
      blobUrlCache.delete(ref);
    }
    await idbDelete(ref);
  }
}

export function stripMistakeForPersist(userId: string, mistake: MistakeItem): MistakeItem {
  const questionRef = mistakeImageRef(userId, mistake.id, 'question');
  const answerRef = mistakeImageRef(userId, mistake.id, 'answer');
  const useQuestionRef =
    isDataUrl(mistake.imageUrl) || isBlobUrl(mistake.imageUrl) || isImageRef(mistake.imageUrl);
  const useAnswerRef =
    !!mistake.userAnswerImageUrl &&
    (isDataUrl(mistake.userAnswerImageUrl) ||
      isBlobUrl(mistake.userAnswerImageUrl) ||
      isImageRef(mistake.userAnswerImageUrl));

  return {
    ...mistake,
    imageUrl: useQuestionRef ? questionRef : mistake.imageUrl,
    userAnswerImageUrl: useAnswerRef ? answerRef : mistake.userAnswerImageUrl,
  };
}

export async function persistMistakeImages(userId: string, mistakes: MistakeItem[]): Promise<void> {
  for (const mistake of mistakes) {
    if (isDataUrl(mistake.imageUrl)) {
      await saveImageDataUrl(mistakeImageRef(userId, mistake.id, 'question'), mistake.imageUrl);
    }
    if (mistake.userAnswerImageUrl && isDataUrl(mistake.userAnswerImageUrl)) {
      await saveImageDataUrl(
        mistakeImageRef(userId, mistake.id, 'answer'),
        mistake.userAnswerImageUrl
      );
    }
  }
}

export async function hydrateMistakesForDisplay(mistakes: MistakeItem[]): Promise<MistakeItem[]> {
  return Promise.all(
    mistakes.map(async (mistake) => ({
      ...mistake,
      imageUrl: isImageRef(mistake.imageUrl)
        ? await resolveImageRef(mistake.imageUrl)
        : mistake.imageUrl,
      userAnswerImageUrl:
        mistake.userAnswerImageUrl && isImageRef(mistake.userAnswerImageUrl)
          ? await resolveImageRef(mistake.userAnswerImageUrl)
          : mistake.userAnswerImageUrl,
    }))
  );
}

/** 将 localStorage 中的 base64 图片迁到 IndexedDB，并返回可展示的 blob URL */
export async function migrateMistakesOffLocalStorage(
  userId: string,
  mistakes: MistakeItem[]
): Promise<{ mistakes: MistakeItem[]; migrated: boolean }> {
  let migrated = false;
  for (const mistake of mistakes) {
    if (isDataUrl(mistake.imageUrl) || (mistake.userAnswerImageUrl && isDataUrl(mistake.userAnswerImageUrl))) {
      migrated = true;
      break;
    }
  }

  await persistMistakeImages(userId, mistakes);
  const stripped = mistakes.map((mistake) => stripMistakeForPersist(userId, mistake));
  const hydrated = await hydrateMistakesForDisplay(stripped);
  return { mistakes: hydrated, migrated };
}
