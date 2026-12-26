/** A small stand-in for the part of `idb` the app uses: values are copied like the real one, writes are all or nothing. */
export const phone = { stores: new Map<string, Map<string, unknown>>(), broken: false, puts: 0 };
export const newPhone = (): void => { phone.stores = new Map(); phone.broken = false; phone.puts = 0; };
const copy = <T,>(v: T): T => (v instanceof Blob ? v : structuredClone(v));
const sorted = (name: string) => [...(phone.stores.get(name) ?? new Map<string, unknown>())].sort(([a], [b]) => (a < b ? -1 : 1));
const check = () => { if (phone.broken) throw new DOMException('no room', 'QuotaExceededError'); };

export async function openDB(_name: string, _version: number, opt: { upgrade(d: unknown): void }) {
  if (!phone.stores.size) opt.upgrade({ createObjectStore: (n: string) => phone.stores.set(n, new Map()) });
  const one = {
    async getAllKeys(s: string) { return sorted(s).map(([k]) => k); },
    async getAll(s: string) { return sorted(s).map(([, v]) => copy(v)); },
    async get(s: string, k: string) { return copy(phone.stores.get(s)!.get(k)); },
    async put(s: string, v: unknown, k: string) { check(); phone.stores.get(s)!.set(k, copy(v)); },
    async delete(s: string, k: string) { phone.stores.get(s)!.delete(k); },
    transaction() {
      const jobs: (() => void)[] = [];
      return {
        objectStore: (s: string) => ({
          async put(v: unknown, k: string) { check(); phone.puts++; const c = copy(v); jobs.push(() => phone.stores.get(s)!.set(k, c)); },
          async delete(k: string) { jobs.push(() => phone.stores.get(s)!.delete(k)); },
        }),
        get done() { return Promise.resolve().then(() => { check(); jobs.forEach((j) => j()); }); },
      };
    },
  };
  return one;
}
