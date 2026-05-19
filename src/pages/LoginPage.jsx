import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import toast from "react-hot-toast";

export default function LoginPage() {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [mode, setMode]         = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [role, setRole]         = useState("Student");
  const [busy, setBusy]         = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "login") {
        await login(email, password);
        toast.success("Welcome back! 🎉");
      } else {
        await register(fullName, email, password, role);
        toast.success("Account created! 🎉");
      }
      nav("/");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ fontFamily: "'Sora',sans-serif", minHeight: "100vh", display: "flex", overflow: "hidden", background: "#0e0e0e" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&display=swap');

        * { box-sizing: border-box; }

        .food-float { animation: floatUp 10s ease-in-out infinite; }
        .food-float:nth-child(1) { animation-duration: 12s; animation-delay: 0s; }
        .food-float:nth-child(2) { animation-duration: 14s; animation-delay: -3s; }
        .food-float:nth-child(3) { animation-duration: 10s; animation-delay: -6s; }
        .food-float:nth-child(4) { animation-duration: 16s; animation-delay: -9s; }
        .food-float:nth-child(5) { animation-duration: 11s; animation-delay: -2s; }
        .food-float:nth-child(6) { animation-duration: 13s; animation-delay: -5s; }
        .food-float:nth-child(7) { animation-duration: 15s; animation-delay: -8s; }
        .food-float:nth-child(8) { animation-duration: 9s;  animation-delay: -1s; }

        @keyframes floatUp {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25%  { transform: translateY(-22px) rotate(8deg); }
          50%  { transform: translateY(-10px) rotate(-5deg); }
          75%  { transform: translateY(-18px) rotate(4deg); }
        }

        .input-field {
          width: 100%;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 14px 16px;
          color: #fff;
          font-family: 'Sora',sans-serif;
          font-size: 14px;
          outline: none;
          transition: border 0.2s, background 0.2s;
          box-sizing: border-box;
        }
        .input-field::placeholder { color: rgba(255,255,255,0.3); }
        .input-field:focus {
          border-color: #ff6b35;
          background: rgba(255,107,53,0.05);
        }

        .sign-btn {
          width: 100%;
          background: linear-gradient(135deg, #ff6b35, #f7c59f);
          border: none;
          border-radius: 12px;
          padding: 15px;
          color: #1a0a00;
          font-weight: 700;
          font-size: 15px;
          font-family: 'Sora',sans-serif;
          cursor: pointer;
          box-shadow: 0 4px 24px rgba(255,107,53,0.4);
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .sign-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(255,107,53,0.55);
        }
        .sign-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .tab-btn {
          flex: 1;
          padding: 10px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          font-family: 'Sora',sans-serif;
          cursor: pointer;
          transition: all 0.2s;
        }

        .role-btn {
          flex: 1;
          padding: 12px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 600;
          font-family: 'Sora',sans-serif;
          cursor: pointer;
          transition: all 0.2s;
        }

        .stat-pill {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 100px;
          padding: 8px 18px;
        }
      `}</style>

      {/* ── LEFT PANEL ── */}
      <div style={{
        display: "none",
        width: "50%",
        position: "relative",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 48,
        background: "linear-gradient(145deg,#1a0a00 0%,#2d1500 50%,#0e0e0e 100%)",
      }} className="left-panel">

        <style>{`
          @media (min-width: 1024px) { .left-panel { display: flex !important; } }
        `}</style>

        {/* Glow */}
        <div style={{ position: "absolute", top: "30%", left: "20%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,107,53,0.12),transparent)", pointerEvents: "none" }} />

        {/* Floating emojis */}
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
          {[
            { e:"🍛", top:"15%", left:"20%", size:"3rem" },
            { e:"🍕", top:"30%", left:"70%", size:"2.5rem" },
            { e:"🧆", top:"55%", left:"15%", size:"2rem"  },
            { e:"🍜", top:"70%", left:"65%", size:"2.8rem" },
            { e:"🥗", top:"20%", left:"55%", size:"2.2rem" },
            { e:"🍔", top:"80%", left:"35%", size:"2rem"  },
            { e:"🧇", top:"45%", left:"45%", size:"1.8rem" },
            { e:"🍱", top:"10%", left:"80%", size:"2.3rem" },
          ].map((f, i) => (
            <div key={i} className="food-float" style={{
              position: "absolute", top: f.top, left: f.left,
              fontSize: f.size, filter: "drop-shadow(0 4px 12px rgba(255,107,53,0.3))",
              userSelect: "none",
            }}>{f.e}</div>
          ))}
        </div>

        {/* Logo */}
        <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#ff6b35,#f7c59f)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🍛</div>
          <div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 18 }}>CampusBite</div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em" }}>Skip the queue</div>
          </div>
        </div>

        {/* Hero text */}
        <div style={{ position: "relative", zIndex: 1 }}>
          <h1 style={{ fontSize: 56, fontWeight: 800, color: "#fff", lineHeight: 1.15, margin: 0 }}>
            Hot food,<br />
            <span style={{ background: "linear-gradient(135deg,#ff6b35,#f7c59f)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              zero queue.
            </span>
          </h1>
          <p style={{ marginTop: 16, fontSize: 16, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>
            Pre-order from your canteen, reserve a<br />pickup slot, and skip the line with a QR code.
          </p>

          {/* Stats */}
          <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
            {[["2k+","orders/day"],["15min","avg pickup"],["4.8★","rating"]].map(([val, label]) => (
              <div key={label} className="stat-pill">
                <span style={{ color: "#fff", fontWeight: 700, fontSize: 18 }}>{val}</span>
                <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 120, background: "linear-gradient(to top,#0e0e0e,transparent)", pointerEvents: "none" }} />
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "#0e0e0e" }}>
        <div style={{ width: "100%", maxWidth: 440 }}>

          {/* Mobile logo */}
          <div style={{ textAlign: "center", marginBottom: 32, display: "block" }} className="mobile-logo">
            <style>{`@media (min-width: 1024px) { .mobile-logo { display: none !important; } }`}</style>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🍛</div>
            <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, margin: 0 }}>CampusBite</h1>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginTop: 4 }}>Skip the queue, order ahead</p>
          </div>

          {/* Card */}
          <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 28 }}>

            {/* Tab toggle */}
            <div style={{ display: "flex", background: "rgba(255,255,255,0.06)", borderRadius: 12, padding: 4, marginBottom: 24 }}>
              {["login","register"].map((m) => (
                <button key={m} onClick={() => setMode(m)} className="tab-btn"
                  style={{
                    background: mode === m ? "linear-gradient(135deg,#ff6b35,#f7931e)" : "transparent",
                    color: mode === m ? "#fff" : "rgba(255,255,255,0.4)",
                  }}>
                  {m === "login" ? "Sign in" : "Sign up"}
                </button>
              ))}
            </div>

            {/* Heading */}
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ color: "#fff", fontSize: 22, fontWeight: 700, margin: 0 }}>
                {mode === "login" ? "Welcome back" : "Create account"}
              </h2>
              <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginTop: 4 }}>
                {mode === "login" ? "Sign in to order from your canteen." : "Join your campus canteen community."}
              </p>
            </div>

            <form onSubmit={submit}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

                {mode === "register" && (
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="input-field"
                  />
                )}

                <input
                  type="email"
                  placeholder="College Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="input-field"
                />

                <div style={{ position: "relative" }}>
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="input-field"
                    style={{ paddingRight: 44 }}
                  />
                  <button type="button" onClick={() => setShowPass(v => !v)}
                    style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 18, opacity: 0.4 }}>
                    {showPass ? "🙈" : "👁️"}
                  </button>
                </div>

                {mode === "register" && (
                  <div style={{ display: "flex", gap: 10 }}>
                    {[["Student","🎓"],["Staff","👨‍🍳"]].map(([r, icon]) => (
                      <button type="button" key={r} onClick={() => setRole(r)} className="role-btn"
                        style={{
                          border: role === r ? "1.5px solid #ff6b35" : "1.5px solid rgba(255,255,255,0.08)",
                          background: role === r ? "rgba(255,107,53,0.1)" : "transparent",
                          color: role === r ? "#ff6b35" : "rgba(255,255,255,0.4)",
                        }}>
                        {icon} {r}
                      </button>
                    ))}
                  </div>
                )}

                <button type="submit" disabled={busy} className="sign-btn" style={{ marginTop: 8 }}>
                  {busy ? "Please wait…" : mode === "login" ? "Sign in →" : "Create Account →"}
                </button>
              </div>
            </form>
          </div>

          <p style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", fontSize: 12, marginTop: 20 }}>
            By continuing you agree to our Terms & Privacy.
          </p>
        </div>
      </div>
    </div>
  );
}