import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import "@/fonts.css";
import "@/index.css";
import App from "@/App";
import { authRoute } from "@/login/route";

// LOGIN-03a: /login, /register, /en/login and /en/register render the login design (separate chunk);
// every other path renders the homepage exactly as before.
const LoginApp = lazy(() => import("@/login/LoginApp"));
const auth = authRoute(window.location.pathname);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    {auth ? (
      <Suspense fallback={null}>
        <LoginApp lang={auth.lang} mode={auth.mode} />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
);
