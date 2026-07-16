import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";
import api from "../lib/api";
import { useCart } from "../lib/cartStore";
import { useTheme } from "../lib/ThemeContext";
import { useOrderHub } from "../hooks/useOrderHub";
import AppHeader from "../components/AppHeader";

function useT() {
  const { dark } = useTheme();
  return {
    dark,
    bg:       dark ? "#0e0e0e"                  : "#f5f5f0",
    card:     dark ? "rgba(255,255,255,0.04)"   : "#fff",
    cardBor:  dark ? "rgba(255,255,255,0.08)"   : "rgba(0,0,0,0.07)",
    text:     dark ? "#fff"                     : "#111",
    sub:      dark ? "rgba(255,255,255,0.4)"    : "rgba(0,0,0,0.45)",
    input:    dark ? "rgba(255,255,255,0.05)"   : "#fff",
    inputBor: dark ? "rgba(255,255,255,0.1)"    : "rgba(0,0,0,0.12)",
    pill:     dark ? "rgba(255,255,255,0.06)"   : "rgba(0,0,0,0.05)",
    pillBor:  dark ? "rgba(255,255,255,0.08)"   : "rgba(0,0,0,0.08)",
    overlay:  dark ? "rgba(0,0,0,0.85)"         : "rgba(0,0,0,0.6)",
  };
}

const FONT   = "'Sora', sans-serif";
const ORANGE = "#ff6b35";

const OrangeBtn = ({ children, onClick, disabled, style = {} }) => (
  <button onClick={onClick} disabled={disabled}
    style={{
      background: "linear-gradient(135deg,#ff6b35,#f7931e)",
      border: "none", borderRadius: 12, color: "#1a0a00",
      fontWeight: 700, fontSize: 14, fontFamily: FONT,
      padding: "12px 20px", cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.6 : 1,
      boxShadow: "0 4px 16px rgba(255,107,53,0.35)",
      ...style,
    }}>
    {children}
  </button>
);

// ── Star Rating Component ─────────────────────────────────────
function StarRating({ value, onChange, size = 28 }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1,2,3,4,5].map((star) => (
        <button key={star} type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: size, padding: 2, transition: "transform 0.1s", transform: hover >= star ? "scale(1.2)" : "scale(1)" }}>
          {(hover || value) >= star ? "⭐" : "☆"}
        </button>
      ))}
    </div>
  );
}

// ── Rating Modal ──────────────────────────────────────────────
function RatingModal({ order, onClose, onSubmit }) {
  const T = useT();
  const [stars, setStars]   = useState(0);
  const [review, setReview] = useState("");
  const [busy, setBusy]     = useState(false);

  const submit = async () => {
    if (!stars) return toast.error("Please select a rating!");
    setBusy(true);
    try {
      await api.post("/ratings", { orderId: order.id, stars, review });
      toast.success("Rating submitted! ⭐");
      onSubmit();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to submit");
    } finally { setBusy(false); }
  };

  return (
    <div onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 100, background: T.overlay, backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ background: T.dark ? "#1a1a1a" : "#fff", border: "1px solid rgba(255,107,53,0.2)", borderRadius: 24, padding: 28, maxWidth: 380, width: "100%", boxShadow: "0 24px 64px rgba(0,0,0,0.5)" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>⭐</div>
          <h3 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Rate your order</h3>
          <p style={{ color: T.sub, fontSize: 13, marginTop: 6 }}>Order #{order.id} · {order.items?.map(i => i.name).join(", ")}</p>
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
          <StarRating value={stars} onChange={setStars} size={36} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <textarea placeholder="Write a review (optional)…" value={review} onChange={(e) => setReview(e.target.value)} rows={3}
            style={{ width: "100%", background: T.input, border: `1px solid ${T.inputBor}`, borderRadius: 12, padding: "12px 16px", color: T.text, fontFamily: FONT, fontSize: 14, outline: "none", resize: "none", boxSizing: "border-box" }} />
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose}
            style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: T.dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)", color: T.sub, fontWeight: 600, fontFamily: FONT, cursor: "pointer" }}>
            Cancel
          </button>
          <OrangeBtn onClick={submit} disabled={busy || !stars} style={{ flex: 1, padding: "12px", borderRadius: 12 }}>
            {busy ? "Submitting…" : "Submit ⭐"}
          </OrangeBtn>
        </div>
      </div>
    </div>
  );
}

// AllPages.jsx mein sirf CartPage replace karo — baaki sab same rahega

// ═══════════════════════════════════════════════════════════════
// CART PAGE — Mobile Responsive Fix
// ═══════════════════════════════════════════════════════════════
export function CartPage() {
  const T = useT();
  const { items, remove, updateQty, total, clear } = useCart();
  const nav = useNavigate();
  const [slotId, setSlotId]             = useState(null);
  const [busy, setBusy]                 = useState(false);
  const [instructions, setInstructions] = useState({});

  const { data: slots = [] } = useQuery({
    queryKey: ["slots"],
    queryFn: async () => { const { data } = await api.get("/slots/available"); return data; },
  });

  const { data: wallet } = useQuery({
    queryKey: ["wallet"],
    queryFn: async () => { const { data } = await api.get("/wallet"); return data; },
  });

  const placeOrder = async () => {
    if (!slotId) return toast.error("Please select a pickup slot!");
    setBusy(true);
    try {
      await api.post("/orders", {
        slotId, paymentMethod: "wallet",
        items: items.map((i) => ({ menuItemId: i.id, quantity: i.qty, specialNote: instructions[i.id] || null })),
      });
      clear(); setInstructions({});
      toast.success("Order placed! 🎉");
      nav("/orders");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Order failed");
    } finally { setBusy(false); }
  };

  if (items.length === 0) return (
    <div style={{ background: T.bg, minHeight: "100vh", fontFamily: FONT, paddingBottom: 80 }}>
      <AppHeader />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 16px", textAlign: "center" }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>🛒</div>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 700, margin: 0 }}>Cart is empty</h2>
        <p style={{ color: T.sub, marginTop: 8, fontSize: 14 }}>Add some delicious items from the menu!</p>
        <OrangeBtn onClick={() => nav("/")} style={{ marginTop: 20 }}>Browse Menu</OrangeBtn>
      </div>
    </div>
  );

  return (
    <div style={{ background: T.bg, minHeight: "100vh", fontFamily: FONT, paddingBottom: 100 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');

        .cart-item {
          background: ${T.card};
          border: 1px solid ${T.cardBor};
          border-radius: 16px;
          padding: 12px;
          margin-bottom: 10px;
        }

        .cart-item-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: nowrap;
        }

        .cart-item-img {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          overflow: hidden;
          flex-shrink: 0;
        }

        .cart-item-info {
          flex: 1;
          min-width: 0;
        }

        .cart-item-name {
          color: ${T.text};
          font-weight: 700;
          font-size: 13px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .cart-item-price {
          color: #ff6b35;
          font-weight: 700;
          font-size: 14px;
          margin-top: 2px;
        }

        .qty-controls {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }

        .qty-btn {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: none;
          font-size: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .qty-num {
          font-weight: 700;
          min-width: 18px;
          text-align: center;
          font-size: 14px;
          color: ${T.text};
        }

        .remove-btn {
          background: none;
          border: none;
          color: #f87171;
          font-size: 18px;
          cursor: pointer;
          padding: 2px;
          flex-shrink: 0;
          line-height: 1;
        }

        .special-input {
          width: 100%;
          background: ${T.input};
          border: 1px solid ${T.inputBor};
          border-radius: 8px;
          padding: 7px 10px;
          color: ${T.text};
          font-family: 'Sora', sans-serif;
          font-size: 12px;
          outline: none;
          margin-top: 8px;
          box-sizing: border-box;
        }

        .slot-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }

        @media (max-width: 400px) {
          .slot-grid { grid-template-columns: repeat(2, 1fr); }
        }

        .slot-btn {
          padding: 8px 4px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          font-family: 'Sora', sans-serif;
          text-align: center;
          transition: all 0.2s;
        }

        .section-card {
          background: ${T.card};
          border: 1px solid ${T.cardBor};
          border-radius: 16px;
          padding: 14px;
          margin-bottom: 12px;
        }

        .section-title {
          color: ${T.text};
          font-weight: 700;
          font-size: 14px;
          margin-bottom: 10px;
        }
      `}</style>

      <AppHeader />

      <div style={{ maxWidth: 600, margin: "0 auto", padding: "16px 12px" }}>
        <h2 style={{ color: T.text, fontSize: 22, fontWeight: 800, marginBottom: 14 }}>Your Cart 🛒</h2>

        {/* Items */}
        {items.map((item) => (
          <div key={item.id} className="cart-item">
            <div className="cart-item-row">
              <div className="cart-item-img">
                {item.imageUrl
                  ? <img src={item.imageUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : <div style={{ width: "100%", height: "100%", background: "rgba(255,107,53,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🍽️</div>
                }
              </div>
              <div className="cart-item-info">
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-price">₹{item.price * item.qty}</div>
              </div>
              <div className="qty-controls">
                <button className="qty-btn" onClick={() => updateQty(item.id, item.qty-1)}
                  style={{ background: T.pill, border: `1px solid ${T.pillBor}`, color: T.text }}>−</button>
                <span className="qty-num">{item.qty}</span>
                <button className="qty-btn" onClick={() => updateQty(item.id, item.qty+1)}
                  style={{ background: "rgba(255,107,53,0.15)", border: "1px solid rgba(255,107,53,0.3)", color: "#ff6b35" }}>+</button>
              </div>
              <button className="remove-btn" onClick={() => remove(item.id)}>×</button>
            </div>
            <input
              className="special-input"
              type="text"
              placeholder="Special instructions (e.g. less spicy)…"
              value={instructions[item.id] || ""}
              onChange={(e) => setInstructions(prev => ({ ...prev, [item.id]: e.target.value }))}
            />
          </div>
        ))}

        {/* Slot picker */}
        <div className="section-card">
          <div className="section-title">Pick Pickup Slot ⏰</div>
          {slots.length === 0 ? (
            <p style={{ color: T.sub, fontSize: 13, textAlign: "center", padding: "10px 0" }}>
              No slots available. Please try again later.
            </p>
          ) : (
            <div className="slot-grid">
              {slots.slice(0, 12).map((s) => (
                <button key={s.id} onClick={() => setSlotId(s.id)} className="slot-btn"
                  style={{
                    border: slotId===s.id ? "1.5px solid #ff6b35" : `1.5px solid ${T.pillBor}`,
                    background: slotId===s.id ? "rgba(255,107,53,0.1)" : T.pill,
                    color: slotId===s.id ? "#ff6b35" : T.sub,
                  }}>
                  {s.slotTime?.substring(0,5)}<br />
                  <span style={{ fontSize: 10, opacity: 0.6 }}>{s.availableCount} left</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="section-card">
          <div style={{ display: "flex", justifyContent: "space-between", color: T.sub, fontSize: 13, marginBottom: 8 }}>
            <span>Subtotal</span><span>₹{total()}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", color: T.text, fontWeight: 800, fontSize: 17, borderTop: `1px solid ${T.cardBor}`, paddingTop: 10 }}>
            <span>Total</span><span>₹{total()}</span>
          </div>
          {wallet && (
            <div style={{ color: wallet.balance < total() ? "#f87171" : "#4ade80", fontSize: 12, marginTop: 8, fontWeight: 600 }}>
              Wallet: ₹{wallet.balance} {wallet.balance < total() ? "⚠️ Insufficient!" : "✓"}
            </div>
          )}
        </div>

        <OrangeBtn
          onClick={placeOrder}
          disabled={!slotId || busy || (wallet && wallet.balance < total())}
          style={{ width: "100%", fontSize: 15, padding: "14px" }}>
          {busy ? "Placing…" : "Place Order 🚀"}
        </OrangeBtn>
      </div>
    </div>
  );
}
// ═══════════════════════════════════════════════════════════════
// ORDERS PAGE — QR + Ratings + SignalR
// ═══════════════════════════════════════════════════════════════
export function OrdersPage() {
  const T = useT();
  const queryClient                       = useQueryClient();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [ratingOrder, setRatingOrder]     = useState(null);

  const statusStyle = {
    received:  { bg: "rgba(59,130,246,0.12)",  color: "#60a5fa", icon: "📥" },
    preparing: { bg: "rgba(251,191,36,0.12)",  color: "#fbbf24", icon: "👨‍🍳" },
    ready:     { bg: "rgba(74,222,128,0.12)",  color: "#4ade80", icon: "✅" },
    completed: { bg: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)", icon: "🎉" },
    cancelled: { bg: "rgba(248,113,113,0.12)", color: "#f87171", icon: "❌" },
  };

  const handleStatusUpdate = useCallback((data) => {
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    const icons = { preparing:"👨‍🍳", ready:"✅", completed:"🎉", cancelled:"❌" };
    toast(data.message, { icon: icons[data.status] ?? "📦", style: { background:"#1a0a00", color:"#fff", border:"1px solid rgba(255,107,53,0.3)", fontFamily: FONT }, duration: 5000 });
  }, [queryClient]);

  const { connected } = useOrderHub({ onOrderStatusUpdated: handleStatusUpdate });

  const { data: orders = [], isLoading, refetch } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => { const { data } = await api.get("/orders/mine"); return data; },
    refetchInterval: connected ? false : 15000,
  });

  const { data: myRatings = [] } = useQuery({
    queryKey: ["my-ratings"],
    queryFn: async () => { const { data } = await api.get("/ratings/my"); return data; },
  });

  const ratedOrderIds = new Set(myRatings.map(r => r.orderId));

  return (
    <div style={{ background: T.bg, minHeight: "100vh", fontFamily: FONT, paddingBottom: 100 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');`}</style>
      <AppHeader />
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "24px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ color: T.text, fontSize: 24, fontWeight: 800, margin: 0 }}>My Orders 📋</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: connected ? "#4ade80" : T.sub }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: connected ? "#4ade80" : T.sub, boxShadow: connected ? "0 0 8px #4ade80" : "none" }} />
            {connected ? "Live" : "Polling"}
          </div>
        </div>

        {isLoading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1,2,3].map(i => <div key={i} style={{ height: 100, background: T.card, borderRadius: 16, opacity: 0.5 }} />)}
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: T.sub }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>📭</div>
            <p style={{ fontSize: 15 }}>No orders yet. Go order something delicious!</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {orders.map((o) => {
              const s            = statusStyle[o.status] ?? statusStyle.completed;
              const canShowQR    = ["received","preparing","ready"].includes(o.status);
              const canRate      = o.status === "completed" && !ratedOrderIds.has(o.id);
              const alreadyRated = o.status === "completed" && ratedOrderIds.has(o.id);
              return (
                <div key={o.id} style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 18, padding: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div>
                      <div style={{ color: T.text, fontWeight: 700, fontSize: 15 }}>Order #{o.id}</div>
                      <div style={{ color: T.sub, fontSize: 12, marginTop: 3 }}>🕐 {o.slotTime?.substring(0,5)} &nbsp;·&nbsp; {new Date(o.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div>
                    </div>
                    <span style={{ background: s.bg, color: s.color, fontSize: 11, fontWeight: 700, padding: "5px 12px", borderRadius: 100, textTransform: "capitalize" }}>{s.icon} {o.status}</span>
                  </div>
                  <div style={{ color: T.sub, fontSize: 13, marginBottom: 12, lineHeight: 1.6 }}>
                    {o.items?.map((i) => (
                      <div key={i.id}>{i.name} ×{i.quantity}{i.specialNote && <span style={{ color: ORANGE, fontSize: 11 }}> · {i.specialNote}</span>}</div>
                    ))}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <div style={{ color: ORANGE, fontWeight: 800, fontSize: 18 }}>₹{o.totalAmount}</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      {canShowQR && (
                        <button onClick={() => setSelectedOrder(o)}
                          style={{ display: "flex", alignItems: "center", gap: 6, background: "linear-gradient(135deg,#ff6b35,#f7931e)", border: "none", borderRadius: 10, padding: "8px 14px", color: "#1a0a00", fontWeight: 700, fontSize: 13, fontFamily: FONT, cursor: "pointer" }}>
                          📱 QR
                        </button>
                      )}
                      {canRate && (
                        <button onClick={() => setRatingOrder(o)}
                          style={{ background: "rgba(251,191,36,0.15)", border: "1px solid rgba(251,191,36,0.3)", borderRadius: 10, padding: "8px 14px", color: "#fbbf24", fontWeight: 700, fontSize: 13, fontFamily: FONT, cursor: "pointer" }}>
                          ⭐ Rate
                        </button>
                      )}
                      {alreadyRated && <span style={{ color: "#4ade80", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center" }}>⭐ Rated</span>}
                    </div>
                  </div>
                  <div style={{ marginTop: 12, display: "flex", gap: 4 }}>
                    {["received","preparing","ready","completed"].map((step, i) => {
                      const steps = ["received","preparing","ready","completed"];
                      return <div key={step} style={{ flex: 1, height: 3, borderRadius: 4, background: i <= steps.indexOf(o.status) ? ORANGE : T.pillBor, transition: "background 0.3s" }} />;
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QR Modal */}
      {selectedOrder && (
        <div onClick={() => setSelectedOrder(null)} style={{ position: "fixed", inset: 0, zIndex: 100, background: T.overlay, backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: T.dark ? "#1a1a1a" : "#fff", border: "1px solid rgba(255,107,53,0.2)", borderRadius: 24, padding: 32, maxWidth: 360, width: "100%", textAlign: "center", boxShadow: "0 24px 64px rgba(0,0,0,0.5)" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📱</div>
            <h3 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Your Pickup QR</h3>
            <p style={{ color: T.sub, fontSize: 13, marginTop: 6, marginBottom: 20 }}>Show this at the counter to collect your order</p>
            <div style={{ display: "inline-flex", padding: 16, background: "#fff", borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.1)", marginBottom: 20 }}>
              <QRCodeSVG value={selectedOrder.qrToken} size={180} bgColor="#ffffff" fgColor="#1a0a00" level="H" />
            </div>
            <div style={{ background: T.dark ? "rgba(255,255,255,0.04)" : "#f5f5f0", border: `1px solid ${T.cardBor}`, borderRadius: 12, padding: 14, marginBottom: 20, textAlign: "left" }}>
              {[["Order",`#${selectedOrder.id}`],["Slot",selectedOrder.slotTime?.substring(0,5)],["Amount",`₹${selectedOrder.totalAmount}`],["Status",selectedOrder.status]].map(([label,value],i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: i<3 ? 8 : 0 }}>
                  <span style={{ color: T.sub, fontSize: 12 }}>{label}</span>
                  <span style={{ color: i===2 ? ORANGE : T.text, fontWeight: 700, fontSize: 13, textTransform: "capitalize" }}>{value}</span>
                </div>
              ))}
            </div>
            <div style={{ background: "rgba(255,107,53,0.08)", border: "1px solid rgba(255,107,53,0.15)", borderRadius: 8, padding: "8px 12px", marginBottom: 20 }}>
              <div style={{ color: T.sub, fontSize: 10, marginBottom: 2 }}>Token</div>
              <div style={{ color: ORANGE, fontSize: 11, fontWeight: 600, wordBreak: "break-all", fontFamily: "monospace" }}>{selectedOrder.qrToken}</div>
            </div>
            <button onClick={() => setSelectedOrder(null)} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "none", background: T.dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)", color: T.sub, fontWeight: 600, fontSize: 14, fontFamily: FONT, cursor: "pointer" }}>Close</button>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {ratingOrder && (
        <RatingModal order={ratingOrder} onClose={() => setRatingOrder(null)}
          onSubmit={() => { queryClient.invalidateQueries({ queryKey: ["my-ratings"] }); refetch(); }} />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// STAFF PAGE
// ═══════════════════════════════════════════════════════════════
export function StaffPage() {
  const T = useT();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("received");

  const handleNewOrder = useCallback((data) => {
    queryClient.invalidateQueries({ queryKey: ["staff-orders"] });
    toast(data.message, { icon: "🍛", style: { background: "#1a0a00", color: "#fff", border: "1px solid rgba(255,107,53,0.3)", fontFamily: FONT }, duration: 6000 });
    try { new Audio("https://www.soundjay.com/buttons/sounds/button-09a.mp3").play(); } catch {}
  }, [queryClient]);

  const handleOrderUpdated = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["staff-orders"] });
  }, [queryClient]);

  const { connected } = useOrderHub({ onNewOrder: handleNewOrder, onOrderUpdated: handleOrderUpdated });

  const { data: orders = [], refetch } = useQuery({
    queryKey: ["staff-orders", status],
    queryFn: async () => { const { data } = await api.get(`/orders/all?status=${status}`); return data; },
    refetchInterval: connected ? false : 10000,
  });

  const nextStatus = { received:"preparing", preparing:"ready", ready:"completed" };
  const nextLabel  = { received:"Start Preparing 👨‍🍳", preparing:"Mark Ready ✅", ready:"Completed 🎉" };
  const tabColor   = { received:"#60a5fa", preparing:"#fbbf24", ready:"#4ade80", completed:"rgba(255,255,255,0.3)" };

  const updateStatus = async (id, s) => {
    try { await api.patch(`/orders/${id}/status`, { status: s }); toast.success("Updated!"); refetch(); }
    catch { toast.error("Failed"); }
  };

  return (
    <div style={{ background: T.bg, minHeight: "100vh", fontFamily: FONT, paddingBottom: 100 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');`}</style>
      <AppHeader />
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "24px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ color: T.text, fontSize: 24, fontWeight: 800, margin: 0 }}>Kitchen Dashboard 👨‍🍳</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: connected ? "#4ade80" : T.sub }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: connected ? "#4ade80" : T.sub, boxShadow: connected ? "0 0 8px #4ade80" : "none" }} />
            {connected ? "Live" : "Polling"}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 20, overflowX: "auto", paddingBottom: 4 }}>
          {["received","preparing","ready","completed"].map((s) => (
            <button key={s} onClick={() => setStatus(s)}
              style={{ padding: "8px 18px", borderRadius: 100, fontWeight: 700, fontSize: 13, fontFamily: FONT, cursor: "pointer", whiteSpace: "nowrap", border: status===s ? `1.5px solid ${tabColor[s]}` : `1.5px solid ${T.pillBor}`, background: status===s ? `${tabColor[s]}18` : T.pill, color: status===s ? tabColor[s] : T.sub }}>
              {s.charAt(0).toUpperCase()+s.slice(1)} {status===s && `(${orders.length})`}
            </button>
          ))}
        </div>
        {orders.length===0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: T.sub }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>✅</div>
            <p>No {status} orders</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {orders.map((o) => (
              <div key={o.id} style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 16, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ color: T.text, fontWeight: 700 }}>Order #{o.id}</span>
                  <span style={{ color: T.sub, fontSize: 13 }}>Slot: {o.slotTime?.substring(0,5)}</span>
                </div>
                <div style={{ color: T.sub, fontSize: 13, marginBottom: 12 }}>
                  {o.items?.map((i) => (
                    <div key={i.id}>• {i.name} ×{i.quantity}{i.specialNote && <span style={{ color: ORANGE, fontSize: 11 }}> · {i.specialNote}</span>}</div>
                  ))}
                </div>
                {nextStatus[status] && (
                  <OrangeBtn onClick={() => updateStatus(o.id, nextStatus[status])} style={{ fontSize: 13, padding: "9px 16px" }}>
                    {nextLabel[status]}
                  </OrangeBtn>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// WALLET PAGE
// ═══════════════════════════════════════════════════════════════
export function WalletPage() {
  const T = useT();
  const [amount, setAmount] = useState("");

  const { data: wallet, refetch } = useQuery({
    queryKey: ["wallet"],
    queryFn: async () => { const { data } = await api.get("/wallet"); return data; },
  });

  const topup = async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) return toast.error("Enter valid amount");
    try {
      await api.post("/wallet/topup", { amount: Number(amount) });
      toast.success(`₹${amount} added! 💰`);
      setAmount(""); refetch();
    } catch (err) { toast.error(err.response?.data?.message ?? "Topup failed"); }
  };

  return (
    <div style={{ background: T.bg, minHeight: "100vh", fontFamily: FONT, paddingBottom: 100 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');`}</style>
      <AppHeader />
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "24px 16px" }}>
        <h2 style={{ color: T.text, fontSize: 24, fontWeight: 800, marginBottom: 20 }}>My Wallet 💰</h2>
        <div style={{ background: "linear-gradient(135deg,#1a0800,#2d1200)", border: "1px solid rgba(255,107,53,0.2)", borderRadius: 20, padding: 28, textAlign: "center", marginBottom: 16, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,107,53,0.15),transparent)", pointerEvents: "none" }} />
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginBottom: 6 }}>Available Balance</div>
          <div style={{ color: "#fff", fontSize: 52, fontWeight: 800, lineHeight: 1 }}>₹{wallet?.balance ?? "—"}</div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginTop: 10 }}>🏆 {wallet?.loyaltyPoints ?? 0} loyalty points</div>
        </div>
        <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 16, padding: 16, marginBottom: 16 }}>
          <div style={{ color: T.text, fontWeight: 700, marginBottom: 12 }}>Add Money</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 12 }}>
            {[100,200,500].map((a) => (
              <button key={a} onClick={() => setAmount(String(a))}
                style={{ padding: "10px", borderRadius: 12, fontWeight: 700, fontSize: 14, fontFamily: FONT, cursor: "pointer", border: amount===String(a) ? "1.5px solid #ff6b35" : `1.5px solid ${T.pillBor}`, background: amount===String(a) ? "rgba(255,107,53,0.1)" : T.pill, color: amount===String(a) ? ORANGE : T.sub }}>
                ₹{a}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input type="number" placeholder="Custom amount" value={amount} onChange={(e) => setAmount(e.target.value)}
              style={{ flex: 1, background: T.input, border: `1px solid ${T.inputBor}`, borderRadius: 12, padding: "12px 16px", color: T.text, fontFamily: FONT, fontSize: 14, outline: "none" }} />
            <OrangeBtn onClick={topup} style={{ padding: "12px 20px", borderRadius: 12 }}>Add</OrangeBtn>
          </div>
        </div>
        <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 16, padding: 16 }}>
          <div style={{ color: T.text, fontWeight: 700, marginBottom: 12 }}>Transactions</div>
          {!wallet?.transactions?.length ? (
            <p style={{ color: T.sub, fontSize: 13, textAlign: "center", padding: "20px 0" }}>No transactions yet</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {wallet.transactions.map((t, i) => (
                <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: i < wallet.transactions.length-1 ? `1px solid ${T.cardBor}` : "none" }}>
                  <div>
                    <div style={{ color: T.text, fontWeight: 600, fontSize: 13, textTransform: "capitalize" }}>{t.type.replace("_"," ")}</div>
                    <div style={{ color: T.sub, fontSize: 11, marginTop: 2 }}>{new Date(t.createdAt).toLocaleDateString("en-IN")}</div>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: 15, color: t.amount > 0 ? "#4ade80" : "#f87171" }}>
                    {t.amount > 0 ? "+" : ""}₹{Math.abs(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}