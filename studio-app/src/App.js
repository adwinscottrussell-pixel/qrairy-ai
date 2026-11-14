import { Component } from "react";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { PageProvider } from "./context/PageContext";
import LandingPage from "./pages/LandingPage";
import StudioPage from "./pages/StudioPage";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { err: null };
  }
  static getDerivedStateFromError(err) {
    return { err };
  }
  render() {
    if (this.state.err) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-8 text-center"
          style={{ background: "var(--qr-bg)", color: "var(--qr-ink)" }}
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] mb-2 text-[var(--qr-sun)]">
              QRAIVY — something broke
            </p>
            <p className="text-sm opacity-70">{String(this.state.err?.message || "Unknown error")}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// E5.2: a data router (needed for the unsaved-changes guard on Back/Forward and in-app navigation). One /studio route
// stays mounted for the page list, the draft editor and its preview, so the sign-in state and the open draft survive
// moving between them; the child routes only name what is shown.
const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  {
    path: "/studio",
    element: <StudioPage />,
    children: [
      { index: true, element: null },
      { path: "pages/:slug", element: null },
      { path: "pages/:slug/preview", element: null },
      { path: "*", element: <Navigate to="/studio" replace /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export default function App() {
  return (
    <PageProvider>
      <ErrorBoundary>
        <RouterProvider router={router} />
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "var(--qr-surface2)",
              color: "var(--qr-ink)",
              border: "1px solid var(--qr-line)",
              borderRadius: "14px",
              fontSize: "13px",
            },
          }}
        />
      </ErrorBoundary>
    </PageProvider>
  );
}
