import { useMemo, useSyncExternalStore } from "react";
import { Progress, pctOf, statsOf } from "../utils/progress.js";

// Re-renders the component whenever the saved progress changes.
export default function useProgress() {
  const raw = useSyncExternalStore(Progress.subscribe, Progress.raw, Progress.raw);
  return useMemo(() => {
    let data = {};
    try { data = JSON.parse(raw) || {}; } catch (e) { data = {}; }
    return { data, pct: (c) => pctOf(data, c), stats: statsOf(data) };
  }, [raw]);
}
