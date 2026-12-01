/** Safe localStorage helpers: never throw (private mode, blocked storage). */
export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep in-memory state only */
  }
}

export const STORAGE_KEYS = {
  age: "clubhop.ageConfirmed",
  joined: "clubhop.joinedClubs",
  reports: "clubhop.reports",
  saved: "clubhop.savedDeals",
  birthMonth: "clubhop.birthMonth",
  useLocation: "clubhop.useLocation",
  trip: "clubhop.trip",
  howItWorks: "clubhop.howItWorksDismissed",
} as const;
