import { useCallback, useEffect, useRef, useState } from "react";

// Runs an async function (an API call) and tracks { data, loading, error }.
// `deps` decide when it runs again; `enabled: false` waits (e.g. until an id is known).
export default function useAsync(fn, deps, { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const run = useRef(0);

  const load = useCallback(() => {
    const id = ++run.current;
    setState((s) => ({ data: s.data, loading: true, error: null }));
    fn().then(
      (data) => { if (id === run.current) setState({ data, loading: false, error: null }); },
      (err) => { if (id === run.current) setState({ data: null, loading: false, error: err.message || "Something went wrong." }); }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (!enabled) { setState({ data: null, loading: false, error: null }); return undefined; }
    load();
    return () => { run.current++; }; // ignore answers that arrive after unmount / dependency change
  }, [load, enabled]);

  return { ...state, reload: load };
}
