import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

// A new page started at the top in the original website. React Router keeps the old
// scroll position, so go back to the top whenever the page (path) changes.
export default function useScrollTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);
}
