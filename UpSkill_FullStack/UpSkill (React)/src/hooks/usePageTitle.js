import { useEffect } from "react";

// Sets the browser tab title (each original HTML page had its own <title>)
export default function usePageTitle(title) {
  useEffect(() => { document.title = title; }, [title]);
}
