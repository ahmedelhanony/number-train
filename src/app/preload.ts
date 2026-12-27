/** Loads the other screens quietly after the first one, so that going to a screen never waits for the net. Owner: APP. */
const SCREENS = Object.values(import.meta.glob('../ui/screens/*.tsx'));
let started = false;
export function loadScreens(): () => void {
  if (started) return () => undefined; started = true;
  let live = true; const wait = (ms: number) => new Promise((r) => { setTimeout(r, ms); });
  void (async () => { await wait(1500); for (const load of SCREENS) { if (!live) return; await load().catch(() => undefined); await wait(60); } })();
  return () => { live = false; started = false; };
}
