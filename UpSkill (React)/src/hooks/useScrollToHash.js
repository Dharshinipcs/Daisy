import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// In the original website the browser scrolled to the element named in the URL hash
// (e.g. lessons.html#c1-s3, home.html#login). React Router does not do that by itself,
// so this hook repeats it after every route / hash change.
export default function useScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) el.scrollIntoView();
  }, [pathname, hash]);
}
