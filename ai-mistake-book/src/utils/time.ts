export function isPeakHour(date = new Date()): boolean {
  const h = date.getHours();
  const m = date.getMinutes();
  const minutes = h * 60 + m;
  const start = 21 * 60;
  const end = 22 * 60 + 30;
  return minutes >= start && minutes <= end;
}

export function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function isEveningReviewTime(date = new Date()): boolean {
  const h = date.getHours();
  const m = date.getMinutes();
  return h === 22 && m >= 30;
}

/** 演示用：可手动触发晚间复盘 */
export function shouldTriggerEveningReview(
  lastShownDate: string | null,
  forceDemo = false
): boolean {
  if (forceDemo) return true;
  const today = new Date().toISOString().slice(0, 10);
  if (lastShownDate === today) return false;
  return isEveningReviewTime();
}
