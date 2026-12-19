import { Navigate } from "react-router-dom";

// Legacy route kept only so old links land in the unified workspace.
export default function PracticePage() {
  return <Navigate to="/editor" replace />;
}
