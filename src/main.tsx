
  import { createRoot } from "react-dom/client";
  import { BrowserRouter, Routes, Route } from "react-router-dom";
  import App from "./app/App.tsx";
  import AdminPageStandalone from "./app/admin/AdminPageStandalone.tsx";
  import AdminLogin from "./app/admin/AdminLogin.tsx";
  import { ProtectedAdminRoute } from "./app/components/ProtectedAdminRoute.tsx";
  import { AuthCallback } from "./app/components/AuthCallback.tsx";
  import "./styles/index.css";

  createRoot(document.getElementById("root")!).render(
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route 
          path="/admin" 
          element={
            <ProtectedAdminRoute>
              <AdminPageStandalone />
            </ProtectedAdminRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
  