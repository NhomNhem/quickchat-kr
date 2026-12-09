import type { PinnedPhrase } from './types';

const STORAGE_KEY = 'mp-companion-pinned-phrases';

/**
 * Local adapter for the first prototype.
 * Replace it with a user-scoped Supabase repository after accounts are enabled.
 */
export const pinnedPhraseRepository = {
  list(): PinnedPhrase[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(value) ? value as PinnedPhrase[] : [];
    } catch {
      return [];
    }
  },
  save(items: PinnedPhrase[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  },
};