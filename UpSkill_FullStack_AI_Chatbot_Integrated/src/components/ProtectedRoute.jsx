import { Navigate, useLocation } from "react-router-dom";
import ApiState from "./ApiState.jsx";
import { useAuth } from "../context/AuthContext.jsx";

// Pages that show a student's own data need a valid login; otherwise go to the login screen.
export default function ProtectedRoute({ children }) {
  const { status, error, reload } = useAuth();
  const location = useLocation();
  if (status === "loading") return <main className="container"><ApiState loading text="Checking your session…" /></main>;
  if (status === "error") return <main className="container"><ApiState error={error} onRetry={reload} /></main>;
  if (status !== "authed") return <Navigate to={{ pathname: "/", hash: "login" }} state={{ from: location }} replace />;
  return children;
}
