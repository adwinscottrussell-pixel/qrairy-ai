import { Component } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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

export default function App() {
  return (
    <PageProvider>
      <ErrorBoundary>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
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
