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
    bg:       dark ? "rgba(14,14,14,0.92)"   : "rgba(245,245,240,0.95)",
    border:   dark ? "rgba(255,255,255,0.06)": "rgba(0,0,0,0.08)",
    logo:     dark ? "#fff"                  : "#111",
    sub:      dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.35)",
    link:     dark ? "rgba(255,255,255,0.55)": "rgba(0,0,0,0.55)",
    mobBg:    dark ? "rgba(14,14,14,0.97)"   : "rgba(245,245,240,0.97)",
    mobLink:  dark ? "rgba(255,255,255,0.35)": "rgba(0,0,0,0.4)",
    toggleBg: dark ? "rgba(255,255,255,0.08)": "rgba(0,0,0,0.07)",
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');

        /* Hide desktop nav on mobile */
        .hdr-desktop { display: none; }
        @media (min-width: 768px) { .hdr-desktop { display: flex; } }

        /* Mobile: show only logo + theme + cart icon */
        .hdr-mobile-right { display: flex; align-items: center; gap: 6px; }
        @media (min-width: 768px) { .hdr-mobile-right { display: none; } }

        .nav-lnk {
          padding: 5px 12px; border-radius: 100px; font-size: 12px;
          font-weight: 600; font-family: 'Sora',sans-serif;
          transition: all 0.2s; text-decoration: none; white-space: nowrap;
        }

        .cart-btn-desk {
          background: linear-gradient(135deg,#ff6b35,#f7931e);
          border-radius: 100px; padding: 7px 14px; font-size: 12px;
          font-weight: 700; font-family: 'Sora',sans-serif; color: #1a0a00;
          display: flex; align-items: center; gap: 5px; text-decoration: none;
          box-shadow: 0 4px 12px rgba(255,107,53,0.35); white-space: nowrap;
        }

        .theme-btn-hdr {
          width: 32px; height: 32px; border-radius: 50%; border: none;
          cursor: pointer; font-size: 15px; display: flex; align-items: center;
          justify-content: center; flex-shrink: 0;
        }

        .logout-btn-hdr {
          padding: 5px 8px; border-radius: 100px; font-size: 11px;
          font-weight: 600; font-family: 'Sora',sans-serif;
          background: none; border: none; cursor: pointer; white-space: nowrap;
        }

        /* Mobile cart icon button */
        .mob-cart-btn {
          position: relative; background: linear-gradient(135deg,#ff6b35,#f7931e);
          border: none; border-radius: 50%; width: 36px; height: 36px;
          display: flex; align-items: center; justify-content: center;
          font-size: 16px; cursor: pointer; flex-shrink: 0;
          text-decoration: none;
        }
        .mob-cart-badge {
          position: absolute; top: -4px; right: -4px;
          background: #fff; color: #ff6b35; width: 18px; height: 18px;
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          font-size: 10px; font-weight: 800; font-family: 'Sora',sans-serif;
        }

        /* Bottom nav */
        .mob-bottom-nav {
          position: fixed; bottom: 0; left: 0; right: 0; z-index: 40;
          backdrop-filter: blur(20px); font-family: 'Sora',sans-serif;
        }
        .mob-nav-item {
          display: flex; flex-direction: column; align-items: center;
          gap: 2px; padding: 6px 0; text-decoration: none;
          font-size: 10px; font-weight: 600; transition: color 0.2s;
          flex: 1;
        }
      `}</style>

      <header style={{
        fontFamily: "'Sora',sans-serif",
        background: T.bg,
        borderBottom: `1px solid ${T.border}`,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        position: "sticky", top: 0, zIndex: 40,
        padding: "10px 12px",
      }}>
        <div style={{ maxWidth: 1152, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>

          {/* Logo */}
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#ff6b35,#f7c59f)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>🍛</div>
            <div>
              <div style={{ fontWeight: 800, color: T.logo, fontSize: 14, lineHeight: 1.2 }}>CampusBite</div>
              <div style={{ fontSize: 8, textTransform: "uppercase", letterSpacing: "0.1em", color: T.sub }}>Skip the queue</div>
            </div>
          </Link>

          {/* ── DESKTOP NAV ── */}
          {user && (
            <nav className="hdr-desktop" style={{ alignItems: "center", gap: 2, flex: 1, justifyContent: "flex-end" }}>
              {[
                { to: "/",       label: "Menu"     },
                { to: "/orders", label: "Orders"   },
                { to: "/wallet", label: "Wallet"   },
                ...(isStaff||isAdmin ? [{ to:"/staff", label:"Kitchen" }] : []),
                ...(isAdmin          ? [{ to:"/admin",  label:"Analytics" }] : []),
                ...(isAdmin          ? [{ to:"/admin/menu", label:"Menu Mgr" }] : []),
              ].map(({ to, label }) => (
                <Link key={to} to={to} className="nav-lnk" style={{
                  color: path===to ? "#ff6b35" : T.link,
                  background: path===to ? "rgba(255,107,53,0.1)" : "transparent",
                }}>
                  {label}
                </Link>
              ))}

              {/* Theme toggle */}
              <button onClick={toggle} className="theme-btn-hdr"
                style={{ background: T.toggleBg, marginLeft: 4 }}>
                {dark ? "☀️" : "🌙"}
              </button>

              {/* Cart */}
              <Link to="/cart" className="cart-btn-desk" style={{ marginLeft: 6 }}>
                🛒 Cart
                {count > 0 && (
                  <span style={{ background: "#1a0a00", color: "#ff6b35", width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700 }}>
                    {count}
                  </span>
                )}
              </Link>

              {/* Logout */}
              <button onClick={() => { logout(); nav("/login"); }} className="logout-btn-hdr"
                style={{ color: T.link, marginLeft: 2 }}>
                ↪ Out
              </button>
            </nav>
          )}

          {/* ── MOBILE RIGHT SIDE ── */}
          {user && (
            <div className="hdr-mobile-right">
              <button onClick={toggle} className="theme-btn-hdr"
                style={{ background: T.toggleBg }}>
                {dark ? "☀️" : "🌙"}
              </button>
              <Link to="/cart" className="mob-cart-btn">
                🛒
                {count > 0 && <span className="mob-cart-badge">{count}</span>}
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* ── MOBILE BOTTOM NAV ── */}
      {user && (
        <nav className="mob-bottom-nav" style={{
          background: T.mobBg,
          borderTop: `1px solid ${T.border}`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-around", padding: "6px 0 8px", maxWidth: 500, margin: "0 auto" }}>
            {[
              { to: "/",       label: "Menu",   icon: "🍽️" },
              { to: "/orders", label: "Orders", icon: "📋" },
              { to: "/wallet", label: "Wallet", icon: "💰" },
              { to: "/cart",   label: "Cart",   icon: "🛒" },
              ...(isStaff||isAdmin ? [{ to:"/staff", label:"Kitchen", icon:"👨‍🍳" }] : []),
              ...(isAdmin ? [{ to:"/admin", label:"Admin", icon:"📊" }] : []),
            ].map(({ to, label, icon }) => (
              <Link key={to} to={to} className="mob-nav-item"
                style={{ color: path===to ? "#ff6b35" : T.mobLink }}>
                <span style={{ fontSize: 20, position: "relative" }}>
                  {icon}
                  {to==="/cart" && count>0 && (
                    <span style={{ position:"absolute", top:-4, right:-6, background:"#ff6b35", color:"#fff", width:15, height:15, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:8, fontWeight:800 }}>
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