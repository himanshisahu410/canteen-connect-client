import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { useCart } from "../lib/cartStore";
import { useTheme } from "../lib/ThemeContext";

export default function AppHeader() {
  const { user, logout, isStaff, isAdmin } = useAuth();
  const { dark, toggle } = useTheme();
  const count = useCart((s) => s.count());
  const nav   = useNavigate();
  const path  = useLocation().pathname;

  const T = {
    bg:       dark ? "rgba(14,14,14,0.85)"   : "rgba(245,245,240,0.92)",
    border:   dark ? "rgba(255,255,255,0.06)": "rgba(0,0,0,0.08)",
    logo:     dark ? "#fff"                  : "#111",
    sub:      dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.35)",
    link:     dark ? "rgba(255,255,255,0.45)": "rgba(0,0,0,0.5)",
    mobBg:    dark ? "rgba(14,14,14,0.97)"   : "rgba(245,245,240,0.97)",
    mobLink:  dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.35)",
    toggleBg: dark ? "rgba(255,255,255,0.07)": "rgba(0,0,0,0.07)",
  };

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');`}</style>

      <header style={{
        fontFamily: "'Sora',sans-serif",
        background: T.bg,
        borderBottom: `1px solid ${T.border}`,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        position: "sticky", top: 0, zIndex: 40, padding: "12px 16px",
      }}>
        <div style={{ maxWidth: 1152, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>

          {/* Logo */}
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#ff6b35,#f7c59f)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🍛</div>
            <div>
              <div style={{ fontWeight: 800, color: T.logo, fontSize: 15, lineHeight: 1.2 }}>CampusBite</div>
              <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.1em", color: T.sub }}>Skip the queue</div>
            </div>
          </Link>

          {user && (
            <nav style={{ display: "flex", alignItems: "center", gap: 4 }}>

              {/* Desktop links */}
              <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                {[
                  { to: "/", label: "Menu" },
                  { to: "/orders", label: "Orders" },
                  { to: "/wallet", label: "Wallet" },

                  ...(isStaff || isAdmin
                    ? [{ to: "/staff", label: "Kitchen" }]
                    : []),

                  ...(isAdmin
                    ? [
                        { to: "/admin", label: "Analytics" },
                        { to: "/admin/menu", label: "Menu Mgr" },
                      ]
                    : []),
                ].map(({ to, label }) => (
                  <Link
                    key={to}
                    to={to}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 100,
                      fontSize: 13,
                      fontWeight: 600,
                      fontFamily: "'Sora',sans-serif",
                      textDecoration: "none",
                      transition: "all 0.2s",
                      color: path === to ? "#ff6b35" : T.link,
                      background:
                        path === to
                          ? "rgba(255,107,53,0.1)"
                          : "transparent",
                    }}
                  >
                    {label}
                  </Link>
                ))}
              </div>

              {/* Theme toggle */}
              <button
                onClick={toggle}
                title={dark ? "Light mode" : "Dark mode"}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 17,
                  background: T.toggleBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginLeft: 6,
                  transition: "all 0.2s",
                }}
              >
                {dark ? "☀️" : "🌙"}
              </button>

              {/* Cart */}
              <Link
                to="/cart"
                style={{
                  background: "linear-gradient(135deg,#ff6b35,#f7931e)",
                  borderRadius: 100,
                  padding: "7px 16px",
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: "'Sora',sans-serif",
                  color: "#1a0a00",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  textDecoration: "none",
                  marginLeft: 6,
                  boxShadow: "0 4px 12px rgba(255,107,53,0.35)",
                }}
              >
                🛒 Cart
                {count > 0 && (
                  <span
                    style={{
                      background: "#1a0a00",
                      color: "#ff6b35",
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    {count}
                  </span>
                )}
              </Link>

              {/* Logout */}
              <button
                onClick={() => {
                  logout();
                  nav("/login");
                }}
                style={{
                  padding: "6px 12px",
                  borderRadius: 100,
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: "'Sora',sans-serif",
                  color: T.link,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  marginLeft: 2,
                }}
              >
                ↪ Out
              </button>
            </nav>
          )}
        </div>
      </header>

      {/* Mobile bottom nav */}
      {user && (
        <nav
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 40,
            background: T.mobBg,
            borderTop: `1px solid ${T.border}`,
            backdropFilter: "blur(20px)",
            fontFamily: "'Sora',sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-around",
              padding: "8px 0",
              maxWidth: 448,
              margin: "0 auto",
            }}
          >
            {[
              { to: "/", label: "Menu", icon: "🍽️" },
              { to: "/orders", label: "Orders", icon: "📋" },
              { to: "/wallet", label: "Wallet", icon: "💰" },
              { to: "/cart", label: "Cart", icon: "🛒" },
            ].map(({ to, label, icon }) => (
              <Link
                key={to}
                to={to}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  padding: "6px 12px",
                  borderRadius: 12,
                  textDecoration: "none",
                  fontSize: 10,
                  fontWeight: 600,
                  color: path === to ? "#ff6b35" : T.mobLink,
                }}
              >
                <span style={{ fontSize: 22, position: "relative" }}>
                  {icon}

                  {to === "/cart" && count > 0 && (
                    <span
                      style={{
                        position: "absolute",
                        top: -4,
                        right: -8,
                        background: "#ff6b35",
                        color: "#fff",
                        width: 16,
                        height: 16,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 9,
                        fontWeight: 700,
                      }}
                    >
                      {count}
                    </span>
                  )}
                </span>

                {label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}