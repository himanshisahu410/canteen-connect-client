import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./lib/AuthContext";
import { ThemeProvider } from "./lib/ThemeContext";
import LoginPage from "./pages/LoginPage";
import MenuPage  from "./pages/MenuPage";
import { CartPage, OrdersPage, WalletPage, StaffPage } from "./pages/AllPages";
import AdminAnalyticsPage from "./pages/AdminAnalyticsPage";
import AdminMenuPage from "./pages/AdminMenuPage";

const queryClient = new QueryClient();

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#0e0e0e", color:"#fff", fontFamily:"Sora,sans-serif" }}>
      Loading…
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

function StaffRoute({ children }) {
  const { user, loading, isStaff, isAdmin } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isStaff && !isAdmin) return <Navigate to="/" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login"  element={<LoginPage />} />
      <Route path="/"       element={<PrivateRoute><MenuPage /></PrivateRoute>} />
      <Route path="/cart"   element={<PrivateRoute><CartPage /></PrivateRoute>} />
      <Route path="/orders" element={<PrivateRoute><OrdersPage /></PrivateRoute>} />
      <Route path="/wallet" element={<PrivateRoute><WalletPage /></PrivateRoute>} />
      <Route path="/staff"  element={<StaffRoute><StaffPage /></StaffRoute>} />
      // Admin routes:
<Route path="/admin"      element={<AdminRoute><AdminAnalyticsPage /></AdminRoute>} />
<Route path="/admin/menu" element={<AdminRoute><AdminMenuPage /></AdminRoute>} />
      <Route path="*"       element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
            <Toaster position="top-center"
              toastOptions={{
                style: { background:"#1a1a1a", color:"#fff", border:"1px solid rgba(255,107,53,0.3)", fontFamily:"Sora,sans-serif" }
              }}
            />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}