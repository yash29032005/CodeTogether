import React, { Suspense, lazy } from "react";
import { Navigate, Route, Routes, useParams, useSearchParams } from "react-router-dom";
import Navbar from "./Components/Navbar";
import Firstpage from "./Pages/Firstpage";
import VerifyEmailPage from "./Pages/VerifyEmailPage";
import { useAnalytics } from "./Utils/analytics";

// The workspace carries Monaco and the visualizer; load it only when the user
// actually enters it so the landing page stays light.
const Editorpage = lazy(() => import("./Pages/Editorpage"));
// Blog and analytics stay out of the landing bundle too.
const BlogPage = lazy(() => import("./Pages/BlogPage"));
const BlogPostPage = lazy(() => import("./Pages/BlogPostPage"));
const AnalyticsPage = lazy(() => import("./Pages/AnalyticsPage"));

function LegacyPracticeRedirect() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const next = new URLSearchParams(searchParams);
  if (id) next.set("problem", id);
  const query = next.toString();
  return <Navigate to={`/editor${query ? `?${query}` : ""}`} replace />;
}

function WorkspaceFallback() {
  return (
    <main className="grid h-dvh place-items-center bg-[#07090d] text-white">
      <div className="text-center">
        <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400" />
        <p className="mt-4 text-sm text-slate-400">Opening your workspace…</p>
      </div>
    </main>
  );
}

export default function App() {
  useAnalytics();
  return (
    <Routes>
      <Route
        path="/"
        element={
          <>
            <Navbar />
            <Firstpage />
          </>
        }
      />
      <Route
        path="/editor"
        element={
          <Suspense fallback={<WorkspaceFallback />}>
            <Editorpage />
          </Suspense>
        }
      />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route
        path="/blog"
        element={
          <Suspense fallback={<WorkspaceFallback />}>
            <BlogPage />
          </Suspense>
        }
      />
      <Route
        path="/blog/:slug"
        element={
          <Suspense fallback={<WorkspaceFallback />}>
            <BlogPostPage />
          </Suspense>
        }
      />
      <Route
        path="/analytics"
        element={
          <Suspense fallback={<WorkspaceFallback />}>
            <AnalyticsPage />
          </Suspense>
        }
      />

      {/* Practice is no longer a separate product flow. Old links land in
          the same unified workspace as Start Coding. */}
      <Route path="/practice" element={<LegacyPracticeRedirect />} />
      <Route path="/practice/:id" element={<LegacyPracticeRedirect />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
