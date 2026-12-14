import useScrollTop from "../hooks/useScrollTop.js";

// Starts every new page at the top (like opening a separate HTML page did)
export default function ScrollToTop() {
  useScrollTop();
  return null;
}
