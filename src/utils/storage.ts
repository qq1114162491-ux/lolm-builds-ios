import type { CustomBuildRecord, SavedShareCode } from '../types/lolm';

const FAV_KEY = 'lolm_favorite_heroes_v1';
const CUSTOM_BUILDS_KEY = 'lolm_custom_builds_v1';
const SHARE_CODES_KEY = 'lolm_official_share_codes_v1';

export function loadShareCodes(): SavedShareCode[] {
  try {
    const raw = localStorage.getItem(SHARE_CODES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveShareCodes(list: SavedShareCode[]): void {
  try {
    localStorage.setItem(SHARE_CODES_KEY, JSON.stringify(list));
  } catch {
    // ignore storage error
  }
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    // ignore storage quota error
  }
}

export function loadCustomBuilds(): CustomBuildRecord[] {
  try {
    const raw = localStorage.getItem(CUSTOM_BUILDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomBuilds(records: CustomBuildRecord[]): void {
  try {
    localStorage.setItem(CUSTOM_BUILDS_KEY, JSON.stringify(records));
  } catch {
    // ignore storage quota error
  }
}
