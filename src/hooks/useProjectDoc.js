import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

// Loads and auto-saves one project by its own record id, so a person can keep
// as many projects as they like.
export default function useProjectDoc(id, initial) {
  const [data, setData] = useState(initial);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef({ timer: null, pending: null, chain: Promise.resolve() });

  useEffect(() => {
    let active = true;
    const r = ref.current;
    setData(initial);
    setLoaded(false);
    if (!id) {
      setLoaded(true);
      return () => {
        active = false;
      };
    }
    (async () => {
      const doc = await base44.entities.PlannerDoc.get(id).catch(() => null);
      if (!active) return;
      if (doc) setData({ ...initial, ...(doc.data || {}) });
      setLoaded(true);
    })();
    return () => {
      active = false;
      clearTimeout(r.timer);
      if (r.pending) r.pending();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const update = (next) => {
    setData(next);
    const r = ref.current;
    clearTimeout(r.timer);
    const save = () => {
      r.pending = null;
      r.chain = r.chain.then(() => base44.entities.PlannerDoc.update(id, { data: next }));
    };
    r.pending = save;
    r.timer = setTimeout(save, 700);
  };

  return [data, update, loaded];
}