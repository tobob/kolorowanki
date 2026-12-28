/**
 * iOS: when to ask StoreKit for its review dialog (studio/docs/RATING-PROMPT-DESIGN-2026-12-28.md). Pure rules,
 * no React and no storage. No card and no question of our own (Apple 5.6.1); only from the grown-ups' area,
 * behind the parental gate. Android does not use this.
 */
export const MIN_DAYS_SINCE_FIRST_USE = 5;
export const MIN_USE_DAYS = 3;
export const MIN_AREA_ENTRIES = 2;
export const MIN_DAYS_BETWEEN_REQUESTS = 120;
/** The area has been on screen this long, untouched, before asking. */
export const PROMPT_DELAY_MS = 2000;

const DAY_MS = 24 * 60 * 60 * 1000;

export type ReviewPromptState = {
  /** First launch with this counter (ms since epoch), 0 = not yet. */
  firstUseAt: number;
  /** Local calendar day of the latest use, and how many different days there were. */
  lastUseDay: string;
  useDays: number;
  /** Passes through the parental gate into the grown-ups' area. */
  areaEntries: number;
  /** The latest request: when and in which app version. 0 / '' = never. */
  requestedAt: number;
  requestedVersion: string;
};

export const REVIEW_PROMPT_DEFAULTS: ReviewPromptState = {
  firstUseAt: 0,
  lastUseDay: '',
  useDays: 0,
  areaEntries: 0,
  requestedAt: 0,
  requestedVersion: '',
};

const localDay = (now: number) => {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** The app is in use now (launch or return to the foreground). */
export function recordUse(s: ReviewPromptState, now: number): ReviewPromptState {
  const day = localDay(now);
  return {
    ...s,
    firstUseAt: s.firstUseAt || now,
    lastUseDay: day,
    useDays: day === s.lastUseDay ? s.useDays : s.useDays + 1,
  };
}

export function recordAreaEntry(s: ReviewPromptState): ReviewPromptState {
  return { ...s, areaEntries: s.areaEntries + 1 };
}

export function shouldRequestReview(s: ReviewPromptState, now: number, version: string): boolean {
  if (!s.firstUseAt || now - s.firstUseAt < MIN_DAYS_SINCE_FIRST_USE * DAY_MS) return false;
  if (s.useDays < MIN_USE_DAYS || s.areaEntries < MIN_AREA_ENTRIES) return false;
  if (!s.requestedAt) return true;
  return now - s.requestedAt >= MIN_DAYS_BETWEEN_REQUESTS * DAY_MS && version !== s.requestedVersion;
}

export function recordRequest(s: ReviewPromptState, now: number, version: string): ReviewPromptState {
  return { ...s, requestedAt: now, requestedVersion: version };
}
