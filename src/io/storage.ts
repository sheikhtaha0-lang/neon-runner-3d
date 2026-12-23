import type { RecordStorage } from '../core/engine';
import type { PlayerRecord } from '../core/types';

const STORAGE_KEY = 'neon-runner-3d-record-v1';

export class LocalRecordStorage implements RecordStorage {
  private memoryFallback: PlayerRecord = { bestScore: 0, muted: false };

  load(): PlayerRecord {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return { ...this.memoryFallback };
      }
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...this.memoryFallback };
      }
      const parsed = JSON.parse(raw) as Partial<PlayerRecord>;
      const record: PlayerRecord = {
        bestScore:
          typeof parsed.bestScore === 'number' && Number.isFinite(parsed.bestScore)
            ? Math.max(0, Math.floor(parsed.bestScore))
            : 0,
        muted: Boolean(parsed.muted),
      };
      this.memoryFallback = { ...record };
      return record;
    } catch {
      return { ...this.memoryFallback };
    }
  }

  save(record: PlayerRecord): void {
    this.memoryFallback = {
      bestScore: Math.max(0, Math.floor(record.bestScore)),
      muted: Boolean(record.muted),
    };
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.memoryFallback));
      }
    } catch {
      // Gracefully fall back to in-memory record when storage is blocked
    }
  }
}
