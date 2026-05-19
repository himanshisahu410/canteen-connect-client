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
    <div style={{ fontFamily: "'Sora',sans-serif", background: T.bg, minHeight: "100vh", paddingBottom: 120 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');

        .menu-card {
          background: ${T.card};
          border: 1px solid ${T.cardBor};
          border-radius: 20px;
          overflow: hidden;
          transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
          cursor: pointer;
        }
        .menu-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255,107,53,0.3);
          box-shadow: 0 12px 40px rgba(255,107,53,0.12);
        }

        .cat-pill {
          padding: 8px 18px; border-radius: 100px; font-size: 13px;
          font-weight: 600; font-family: 'Sora',sans-serif;
          white-space: nowrap; cursor: pointer; border: 1px solid transparent;
          transition: all 0.2s;
        }
        .cat-pill.active {
          background: #ff6b35; color: #fff;
          box-shadow: 0 4px 16px rgba(255,107,53,0.4);
          border-color: transparent;
        }
        .cat-pill.inactive {
          background: ${T.pill}; border-color: ${T.pillBor}; color: ${T.sub};
        }
        .cat-pill.inactive:hover { border-color: rgba(255,107,53,0.4); color: #ff6b35; }

        .add-btn {
          background: linear-gradient(135deg,#ff6b35,#f7931e);
          border: none; border-radius: 10px; color: #1a0a00;
          font-weight: 700; font-size: 13px; font-family: 'Sora',sans-serif;
          padding: 8px 16px; cursor: pointer;
          box-shadow: 0 4px 12px rgba(255,107,53,0.35);
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .add-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(255,107,53,0.5); }
        .add-btn:active { transform: scale(0.96); }

        .shimmer {
          background: linear-gradient(90deg, ${T.pill} 25%, ${T.pillBor} 50%, ${T.pill} 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        ::-webkit-scrollbar { height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,107,53,0.3); border-radius: 4px; }
      `}</style>

      <AppHeader />

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>

        {/* Hero */}
        <div style={{
          background: T.heroBg, border: `1px solid ${T.heroBor}`,
          borderRadius: 24, padding: "24px 28px", marginBottom: 24, position: "relative", overflow: "hidden"
        }}>
          <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,107,53,0.12),transparent)", pointerEvents: "none" }} />
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 100, marginBottom: 12, background: "rgba(255,107,53,0.12)", color: "#ff6b35", border: "1px solid rgba(255,107,53,0.2)" }}>
            ✦ Pre-order, pick up, devour
          </span>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: T.text, lineHeight: 1.2, margin: 0 }}>
            Hot food,{" "}
            <span style={{ background: "linear-gradient(135deg,#ff6b35,#f7c59f)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              zero queue.
            </span>
          </h1>
          <p style={{ color: T.sub, marginTop: 8, fontSize: 14 }}>
            Reserve a pickup slot, pay with wallet, scan QR, eat. That's it.
          </p>
        </div>

        {specials.length > 0 && (
  <div style={{
    background: "linear-gradient(135deg,#1a0800,#2d1500)",
    border: "1px solid rgba(251,191,36,0.3)",
    borderRadius: 20, padding: "20px 24px", marginBottom: 20,
    position: "relative", overflow: "hidden",
  }}>
    <div style={{ position: "absolute", top: -30, right: -30, width: 150, height: 150, borderRadius: "50%", background: "radial-gradient(circle,rgba(251,191,36,0.15),transparent)", pointerEvents: "none" }} />
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
      <span style={{ fontSize: 20 }}>⭐</span>
      <span style={{ color: "#fbbf24", fontWeight: 800, fontSize: 16 }}>Today's Special</span>
    </div>
    <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
      {specials.map((item) => (
        <div key={item.id} style={{
          flexShrink: 0, width: 200,
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(251,191,36,0.2)",
          borderRadius: 14, overflow: "hidden",
        }}>
          {item.imageUrl && (
            <img src={item.imageUrl} alt={item.name} style={{ width: "100%", height: 100, objectFit: "cover" }} loading="lazy" />
          )}
          <div style={{ padding: 10 }}>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>{item.name}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
              <span style={{ color: "#fbbf24", fontWeight: 800 }}>₹{item.price}</span>
              <button onClick={() => {
                add({ id: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl, isVeg: item.isVeg });
                toast.success(`${item.name} added! 🎉`, {
                  style: { background: "#1a0a00", color: "#fff", border: "1px solid rgba(255,107,53,0.3)" }
                });
              }} style={{ background: "linear-gradient(135deg,#ff6b35,#f7931e)", border: "none", borderRadius: 8, padding: "5px 12px", color: "#1a0a00", fontWeight: 700, fontSize: 12, fontFamily: "'Sora',sans-serif", cursor: "pointer" }}>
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
        <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
          <div style={{ position: "relative", flex: 1 }}>
            <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16, opacity: 0.4 }}>🔍</span>
            <input
              placeholder="Search dosa, biryani, chai…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%", background: T.input, border: `1px solid ${T.inputBor}`,
                borderRadius: 14, padding: "12px 16px 12px 42px", color: T.text,
                fontFamily: "'Sora',sans-serif", fontSize: 14, outline: "none", boxSizing: "border-box",
              }}
            />
          </div>
          <button onClick={() => setVegOnly(v => !v)} style={{
            padding: "10px 18px", borderRadius: 14, fontWeight: 600, fontSize: 13,
            fontFamily: "'Sora',sans-serif", cursor: "pointer", whiteSpace: "nowrap",
            background: vegOnly ? "rgba(74,222,128,0.1)" : T.pill,
            border: vegOnly ? "1px solid rgba(74,222,128,0.4)" : `1px solid ${T.pillBor}`,
            color: vegOnly ? "#4ade80" : T.sub,
          }}>
            🌿 Veg
          </button>
        </div>

        {/* Category pills */}
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 24, scrollbarWidth: "none" }}>
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`cat-pill ${cat === c ? "active" : "inactive"}`}>{c}</button>
          ))}
        </div>

        {/* Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="menu-card">
                  <div className="shimmer" style={{ height: 176 }} />
                  <div style={{ padding: 16 }}>
                    <div className="shimmer" style={{ height: 16, borderRadius: 8, marginBottom: 8, width: "60%" }} />
                    <div className="shimmer" style={{ height: 12, borderRadius: 8, marginBottom: 6 }} />
                    <div className="shimmer" style={{ height: 12, borderRadius: 8, width: "40%" }} />
                  </div>
                </div>
              ))
            : items.map((item) => (
                <div key={item.id} className="menu-card">
                  {/* Image */}
                  <div style={{ position: "relative", height: 176 }}>
                    {item.imageUrl
                      ? <img src={item.imageUrl} alt={item.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, background: "rgba(255,107,53,0.08)" }}>🍽️</div>
                    }
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(0,0,0,0.7) 0%,transparent 50%)" }} />

                    {item.isPopular && (
                      <span style={{ position: "absolute", top: 10, left: 10, background: "#ff6b35", color: "#fff", fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 100 }}>POPULAR</span>
                    )}
                    <span style={{ position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", color: item.isVeg ? "#4ade80" : "#f87171", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 100 }}>
                      {item.isVeg ? "🌿 VEG" : "🍗 NON-VEG"}
                    </span>
                    <span style={{ position: "absolute", bottom: 10, left: 10, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", color: "#fbbf24", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 100 }}>
                      ⭐ {Number(item.rating).toFixed(1)}
                    </span>
                  </div>

                  {/* Info */}
                  <div style={{ padding: 16 }}>
                    <div style={{ fontWeight: 700, color: T.text, fontSize: 15 }}>{item.name}</div>
                    <div style={{ color: T.sub, fontSize: 12, marginTop: 4, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical" }}>
                      {item.description}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
                      <div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: T.text }}>₹{item.price}</div>
                        <div style={{ fontSize: 11, color: T.sub }}>⏱ {item.prepTimeMin} min</div>
                      </div>
                      <button className="add-btn" onClick={() => {
                        add({ id: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl, isVeg: item.isVeg });
                        toast.success(`${item.name} added! 🎉`, {
                          style: { background: "#1a0a00", color: "#fff", border: "1px solid rgba(255,107,53,0.3)", fontFamily: "'Sora',sans-serif" }
                        });
                      }}>+ Add</button>
                    </div>
                  </div>
                </div>
              ))
          }
        </div>
      </div>

      {/* Floating cart */}
      {count > 0 && (
        <div style={{ position: "fixed", bottom: 80, left: 0, right: 0, padding: "0 16px", zIndex: 30 }}>
          <div style={{ maxWidth: 400, margin: "0 auto" }}>
            <button onClick={() => nav("/cart")} style={{
              width: "100%", background: "rgba(20,20,20,0.95)", backdropFilter: "blur(20px)",
              border: "1px solid rgba(255,107,53,0.3)", borderRadius: 100,
              padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between",
              cursor: "pointer", fontFamily: "'Sora',sans-serif",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#ff6b35", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 }}>{count}</div>
                <span style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{count} item{count > 1 ? "s" : ""} in cart</span>
              </div>
              <span style={{ color: "#ff6b35", fontWeight: 700, fontSize: 14 }}>View cart →</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}