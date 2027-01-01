import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
/** Loads on focus and on demand. Keeps old data on screen while refreshing. Ignores responses that arrive out of order. */
export function useLoad<T>(fn: () => Promise<T>, deps: readonly unknown[]) {
  const [data, setData] = useState<T>(); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  const turn = useRef(0);
  const run = useCallback(async () => {
    const t = ++turn.current; setLoading(true);
    try { const d = await fn(); if (t === turn.current) { setData(d); setError(''); } }
    catch (e) { if (t === turn.current) setError((e as Error).message); }
    finally { if (t === turn.current) setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/use-memo
  }, deps);
  useFocusEffect(useCallback(() => { void run(); return () => { turn.current++; }; }, [run]));
  return { data, error, loading, reload: run };
}
