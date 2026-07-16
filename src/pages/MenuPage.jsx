import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../lib/api";
import { useCart } from "../lib/cartStore";
import { useTheme } from "../lib/ThemeContext";
import AppHeader from "../components/AppHeader";

const CATEGORIES = ["All","Popular","Breakfast","Lunch","Snacks","Beverages","Combo Meals"];

export default function MenuPage() {
  const { dark } = useTheme();
  const [cat, setCat]         = useState("All");
  const [search, setSearch]   = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const add   = useCart((s) => s.add);
  const count = useCart((s) => s.count());
  const nav   = useNavigate();

  const T = {
    bg:      dark ? "#0e0e0e"                  : "#f5f5f0",
    card:    dark ? "rgba(255,255,255,0.04)"   : "#fff",
    cardBor: dark ? "rgba(255,255,255,0.08)"   : "rgba(0,0,0,0.07)",
    text:    dark ? "#fff"                     : "#111",
    sub:     dark ? "rgba(255,255,255,0.4)"    : "rgba(0,0,0,0.45)",
    pill:    dark ? "rgba(255,255,255,0.06)"   : "rgba(0,0,0,0.05)",
    pillBor: dark ? "rgba(255,255,255,0.08)"   : "rgba(0,0,0,0.1)",
    input:   dark ? "rgba(255,255,255,0.05)"   : "#fff",
    inputBor:dark ? "rgba(255,255,255,0.1)"    : "rgba(0,0,0,0.12)",
    heroBg:  dark ? "linear-gradient(135deg,#1a0800,#2d1200,#1a0500)" : "linear-gradient(135deg,#fff4ee,#ffe8d6)",
    heroBor: dark ? "rgba(255,107,53,0.15)"    : "rgba(255,107,53,0.2)",
  };

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["menu", cat, search, vegOnly],
    queryFn: async () => {
      const params = {};
      if (cat !== "All") params.category = cat;
      if (search)        params.search   = search;
      if (vegOnly)       params.veg      = true;
      const { data } = await api.get("/menu", { params });
      return data;
    },
  });

  const { data: specials = [] } = useQuery({
    queryKey: ["specials"],
    queryFn: async () => {
      const { data } = await api.get("/menu?category=Special");
      return data;
    },
  });

  return (
    <div style={{ fontFamily: "'Sora',sans-serif", background: T.bg, minHeight: "100vh", paddingBottom: 100 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');

        .menu-card {
          background: ${T.card};
          border: 1px solid ${T.cardBor};
          border-radius: 18px;
          overflow: hidden;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .menu-card:hover { transform: translateY(-3px); box-shadow: 0 10px 30px rgba(255,107,53,0.12); }

        .cat-pill {
          padding: 7px 14px; border-radius: 100px; font-size: 12px;
          font-weight: 600; font-family: 'Sora',sans-serif;
          white-space: nowrap; cursor: pointer; border: 1px solid transparent; transition: all 0.2s;
        }
        .cat-pill.active { background: #ff6b35; color: #fff; box-shadow: 0 4px 14px rgba(255,107,53,0.4); }
        .cat-pill.inactive { background: ${T.pill}; border-color: ${T.pillBor}; color: ${T.sub}; }

        .add-btn {
          background: linear-gradient(135deg,#ff6b35,#f7931e);
          border: none; border-radius: 10px; color: #1a0a00;
          font-weight: 700; font-size: 13px; font-family: 'Sora',sans-serif;
          padding: 8px 14px; cursor: pointer; white-space: nowrap;
          box-shadow: 0 4px 12px rgba(255,107,53,0.3);
          transition: transform 0.15s;
        }
        .add-btn:active { transform: scale(0.95); }

        .shimmer {
          background: linear-gradient(90deg, ${T.pill} 25%, ${T.pillBor} 50%, ${T.pill} 75%);
          background-size: 200% 100%; animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

        /* Menu grid — 1 col mobile, 2 col tablet, 3-4 col desktop */
        .menu-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }
        @media (min-width: 640px)  { .menu-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; } }
        @media (min-width: 900px)  { .menu-grid { grid-template-columns: repeat(3, 1fr); gap: 16px; } }
        @media (min-width: 1200px) { .menu-grid { grid-template-columns: repeat(4, 1fr); gap: 16px; } }

        /* Hero text responsive */
        .hero-title { font-size: 26px; }
        @media (min-width: 640px) { .hero-title { font-size: 34px; } }
        @media (min-width: 900px) { .hero-title { font-size: 40px; } }

        /* Hide scrollbar for category pills */
        .cat-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        .cat-scroll::-webkit-scrollbar { display: none; }
      `}</style>

      <AppHeader />

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "16px 12px" }}>

        {/* Hero */}
        <div style={{ background: T.heroBg, border: `1px solid ${T.heroBor}`, borderRadius: 20, padding: "18px 20px", marginBottom: 16, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -40, right: -40, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,107,53,0.1),transparent)", pointerEvents: "none" }} />
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 100, marginBottom: 10, background: "rgba(255,107,53,0.12)", color: "#ff6b35", border: "1px solid rgba(255,107,53,0.2)" }}>
            ✦ Pre-order, pick up, devour
          </span>
          <h1 className="hero-title" style={{ fontWeight: 800, color: T.text, lineHeight: 1.2, margin: 0 }}>
            Hot food,{" "}
            <span style={{ background: "linear-gradient(135deg,#ff6b35,#f7c59f)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              zero queue.
            </span>
          </h1>
          <p style={{ color: T.sub, marginTop: 8, fontSize: 13 }}>
            Reserve a pickup slot, pay with wallet, scan QR, eat.
          </p>
        </div>

        {/* Today's Special */}
        {specials.length > 0 && (
          <div style={{ background: dark ? "linear-gradient(135deg,#1a0800,#2d1500)" : "linear-gradient(135deg,#fff9e6,#fff3cc)", border: "1px solid rgba(251,191,36,0.3)", borderRadius: 18, padding: "14px 16px", marginBottom: 16, position: "relative", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 18 }}>⭐</span>
              <span style={{ color: "#fbbf24", fontWeight: 800, fontSize: 15 }}>Today's Special</span>
            </div>
            <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
              {specials.map((item) => (
                <div key={item.id} style={{ flexShrink: 0, width: 160, background: dark ? "rgba(255,255,255,0.05)" : "#fff", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 12, overflow: "hidden" }}>
                  {item.imageUrl && <img src={item.imageUrl} alt={item.name} style={{ width: "100%", height: 90, objectFit: "cover" }} loading="lazy" />}
                  <div style={{ padding: 8 }}>
                    <div style={{ color: T.text, fontWeight: 700, fontSize: 12 }}>{item.name}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
                      <span style={{ color: "#fbbf24", fontWeight: 800, fontSize: 13 }}>₹{item.price}</span>
                      <button onClick={() => {
                        add({ id: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl, isVeg: item.isVeg });
                        toast.success(`${item.name} added!`, { style: { background: "#1a0a00", color: "#fff", border: "1px solid rgba(255,107,53,0.3)" } });
                      }} style={{ background: "linear-gradient(135deg,#ff6b35,#f7931e)", border: "none", borderRadius: 6, padding: "4px 10px", color: "#1a0a00", fontWeight: 700, fontSize: 11, fontFamily: "'Sora',sans-serif", cursor: "pointer" }}>
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search + Veg */}
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <div style={{ position: "relative", flex: 1 }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, opacity: 0.4 }}>🔍</span>
            <input placeholder="Search dosa, biryani, chai…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", background: T.input, border: `1px solid ${T.inputBor}`, borderRadius: 12, padding: "10px 12px 10px 36px", color: T.text, fontFamily: "'Sora',sans-serif", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
          </div>
          <button onClick={() => setVegOnly(v => !v)} style={{
            padding: "10px 12px", borderRadius: 12, fontWeight: 600, fontSize: 12,
            fontFamily: "'Sora',sans-serif", cursor: "pointer", flexShrink: 0,
            background: vegOnly ? "rgba(74,222,128,0.1)" : T.pill,
            border: vegOnly ? "1px solid rgba(74,222,128,0.4)" : `1px solid ${T.pillBor}`,
            color: vegOnly ? "#4ade80" : T.sub,
          }}>🌿 Veg</button>
        </div>

        {/* Category pills */}
        <div className="cat-scroll" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 16 }}>
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`cat-pill ${cat===c ? "active" : "inactive"}`}>{c}</button>
          ))}
        </div>

        {/* Grid */}
        <div className="menu-grid">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="menu-card">
                  <div className="shimmer" style={{ height: 140 }} />
                  <div style={{ padding: 12 }}>
                    <div className="shimmer" style={{ height: 14, borderRadius: 8, marginBottom: 8, width: "60%" }} />
                    <div className="shimmer" style={{ height: 11, borderRadius: 8 }} />
                  </div>
                </div>
              ))
            : items.map((item) => (
                <div key={item.id} className="menu-card">
                  {/* Image */}
                  <div style={{ position: "relative", height: 130 }}>
                    {item.imageUrl
                      ? <img src={item.imageUrl} alt={item.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, background: "rgba(255,107,53,0.08)" }}>🍽️</div>
                    }
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(0,0,0,0.65) 0%,transparent 50%)" }} />
                    <div style={{ position: "absolute", top: 8, left: 8, display: "flex", gap: 4, flexWrap: "wrap" }}>
                      {item.isPopular && <span style={{ background: "#ff6b35", color: "#fff", fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 100 }}>POPULAR</span>}
                      {item.isSpecial && <span style={{ background: "#fbbf24", color: "#1a0a00", fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 100 }}>⭐</span>}
                    </div>
                    <span style={{ position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", color: item.isVeg ? "#4ade80" : "#f87171", fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 100 }}>
                      {item.isVeg ? "🌿" : "🍗"}
                    </span>
                    <span style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", color: "#fbbf24", fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 100 }}>
                      ⭐ {Number(item.rating).toFixed(1)}
                    </span>
                  </div>

                  {/* Info */}
                  <div style={{ padding: 12 }}>
                    <div style={{ fontWeight: 700, color: T.text, fontSize: 13, marginBottom: 2 }}>{item.name}</div>
                    <div style={{ color: T.sub, fontSize: 11, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical", marginBottom: 10 }}>
                      {item.description}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ fontSize: 17, fontWeight: 800, color: T.text }}>₹{item.price}</div>
                        <div style={{ fontSize: 10, color: T.sub }}>⏱ {item.prepTimeMin}m</div>
                      </div>
                      <button className="add-btn" onClick={() => {
                        add({ id: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl, isVeg: item.isVeg });
                        toast.success(`${item.name} added! 🎉`, { style: { background: "#1a0a00", color: "#fff", border: "1px solid rgba(255,107,53,0.3)", fontFamily: "'Sora',sans-serif" } });
                      }}>+ Add</button>
                    </div>
                  </div>
                </div>
              ))
          }
        </div>
      </div>

      {/* Floating cart button */}
      {count > 0 && (
        <div style={{ position: "fixed", bottom: 70, left: 0, right: 0, padding: "0 12px", zIndex: 30 }}>
          <div style={{ maxWidth: 420, margin: "0 auto" }}>
            <button onClick={() => nav("/cart")} style={{
              width: "100%", background: "rgba(20,20,20,0.95)", backdropFilter: "blur(20px)",
              border: "1px solid rgba(255,107,53,0.3)", borderRadius: 100,
              padding: "13px 20px", display: "flex", alignItems: "center", justifyContent: "space-between",
              cursor: "pointer", fontFamily: "'Sora',sans-serif",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#ff6b35", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{count}</div>
                <span style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{count} item{count>1?"s":""} in cart</span>
              </div>
              <span style={{ color: "#ff6b35", fontWeight: 700, fontSize: 14 }}>View cart →</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}