import { Navigate, useParams } from "react-router-dom";

// Legacy route kept only so old problem links land in the unified workspace.
export default function PracticeWorkspace() {
  const { id } = useParams();
  return <Navigate to={`/editor${id ? `?problem=${encodeURIComponent(id)}` : ""}`} replace />;
}
