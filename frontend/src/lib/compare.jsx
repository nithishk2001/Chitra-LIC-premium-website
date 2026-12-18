import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const MAX_COMPARE = 4;
const KEY = 'chitra.compare';
const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [ids, setIds] = useState(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v.slice(0, MAX_COMPARE) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  }, [ids]);

  const add = useCallback((id) => {
    let ok = true;
    setIds((cur) => {
      if (cur.includes(id)) return cur;
      if (cur.length >= MAX_COMPARE) {
        ok = false;
        return cur;
      }
      return [...cur, id];
    });
    return ok;
  }, []);
  const remove = useCallback((id) => setIds((cur) => cur.filter((x) => x !== id)), []);
  const clear = useCallback(() => setIds([]), []);
  const value = useMemo(() => ({ ids, add, remove, clear, has: (id) => ids.includes(id), full: ids.length >= MAX_COMPARE, setIds }), [ids, add, remove, clear]);
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
