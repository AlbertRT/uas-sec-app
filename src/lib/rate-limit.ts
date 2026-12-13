// Pembatas percobaan login di memori proses. Hilang saat server restart dan tidak dibagi
// antar instance: cukup untuk demo/tugas, ganti dengan Redis/DB untuk produksi.
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

type Entry = { count: number; first: number };
const g = globalThis as unknown as { __loginFailures?: Map<string, Entry> };
const store = (g.__loginFailures ??= new Map<string, Entry>());

function current(key: string): Entry | null {
    const e = store.get(key);
    if (!e) return null;
    if (Date.now() - e.first > WINDOW_MS) {
        store.delete(key);
        return null;
    }
    return e;
}

export const isLocked = (key: string) => (current(key)?.count ?? 0) >= MAX_FAILURES;

export function recordFailure(key: string) {
    const e = current(key);
    if (e) e.count += 1;
    else store.set(key, { count: 1, first: Date.now() });
}

export const clearFailures = (key: string) => void store.delete(key);