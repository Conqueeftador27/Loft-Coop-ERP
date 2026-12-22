// Per-role navigation preferences (favorites, recently visited, expanded groups).
// Persisted in the browser; in production these would live on the user's profile.

export type NavPrefs = { favorites: string[]; recent: string[]; openGroups: string[] }

const DEFAULT: NavPrefs = { favorites: [], recent: [], openGroups: ['workspace'] }
const KEY = (roleId: string) => `loft-nav-prefs-${roleId}`

export function loadNavPrefs(roleId: string): NavPrefs {
  if (typeof window === 'undefined') return DEFAULT
  try {
    const raw = window.localStorage.getItem(KEY(roleId))
    if (!raw) return DEFAULT
    const parsed = JSON.parse(raw) as Partial<NavPrefs>
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      recent: Array.isArray(parsed.recent) ? parsed.recent : [],
      openGroups: Array.isArray(parsed.openGroups) && parsed.openGroups.length ? parsed.openGroups : DEFAULT.openGroups,
    }
  } catch {
    return DEFAULT
  }
}

export function saveNavPrefs(roleId: string, prefs: NavPrefs) {
  try {
    window.localStorage.setItem(KEY(roleId), JSON.stringify(prefs))
  } catch {
    // storage unavailable
  }
}

export function pushRecent(prefs: NavPrefs, path: string, max = 8): NavPrefs {
  return { ...prefs, recent: [path, ...prefs.recent.filter((p) => p !== path)].slice(0, max) }
}

export function toggleFavorite(prefs: NavPrefs, path: string): NavPrefs {
  return {
    ...prefs,
    favorites: prefs.favorites.includes(path) ? prefs.favorites.filter((p) => p !== path) : [path, ...prefs.favorites],
  }
}

export function toggleOpenGroup(prefs: NavPrefs, groupId: string): NavPrefs {
  return {
    ...prefs,
    openGroups: prefs.openGroups.includes(groupId) ? prefs.openGroups.filter((g) => g !== groupId) : [...prefs.openGroups, groupId],
  }
}
