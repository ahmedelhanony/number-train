/** Root: loads the store, shows the current screen. Owner: APP. */
import { Suspense, useEffect } from 'react';
import { useApp } from './store';
import { SCREENS } from '../ui/screens';

export function App() {
  const { ready, load, route } = useApp();
  useEffect(() => { void load(); }, [load]);
  if (!ready) return null;
  const S = SCREENS[route.name];
  return <Suspense fallback={null}><S params={route.params as never} /></Suspense>;
}
