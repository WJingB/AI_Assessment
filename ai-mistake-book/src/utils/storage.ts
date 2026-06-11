const PREFIX = 'ai-mistake-book:';

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      throw new Error('本地存储空间不足，请删除部分错题后重试');
    }
    throw err;
  }
}

export function removeKey(key: string): void {
  localStorage.removeItem(PREFIX + key);
}
