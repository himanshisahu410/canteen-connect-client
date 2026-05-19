import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../lib/api";
import { useTheme } from "../lib/ThemeContext";
import AppHeader from "../components/AppHeader";

const FONT       = "'Sora', sans-serif";
const ORANGE     = "#ff6b35";
const CATEGORIES = ["Breakfast","Lunch","Snacks","Beverages","Combo Meals"];

// ── Cloudinary config ─────────────────────────────────────────
const CLOUD_NAME    = "ds5fvbeip";
const UPLOAD_PRESET = "Canteen_Upload";

function useT() {
  const { dark } = useTheme();
  return {
    dark,
    bg:       dark ? "#0e0e0e"                  : "#f5f5f0",
    card:     dark ? "rgba(255,255,255,0.04)"   : "#fff",
    cardBor:  dark ? "rgba(255,255,255,0.08)"   : "rgba(0,0,0,0.07)",
    text:     dark ? "#fff"                     : "#111",
    sub:      dark ? "rgba(255,255,255,0.4)"    : "rgba(0,0,0,0.45)",
    input:    dark ? "rgba(255,255,255,0.05)"   : "#f9f9f9",
    inputBor: dark ? "rgba(255,255,255,0.1)"    : "rgba(0,0,0,0.12)",
    pill:     dark ? "rgba(255,255,255,0.06)"   : "rgba(0,0,0,0.05)",
    pillBor:  dark ? "rgba(255,255,255,0.08)"   : "rgba(0,0,0,0.08)",
    overlay:  dark ? "rgba(0,0,0,0.85)"         : "rgba(0,0,0,0.5)",
  };
}

const EMPTY_FORM = {
  name: "", description: "", category: "Breakfast",
  price: "", prepTimeMin: 10, isVeg: true, isAvailable: true,
  isPopular: false, isSpecial: false, imageUrl: "", rating: 4.3,
};

function Field({ label, children }) {
  const T = useT();
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ color: T.sub, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

// ── Cloudinary Upload Button ──────────────────────────────────
function ImageUploader({ value, onChange }) {
  const T = useT();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Max 5MB check
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB!");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file",           file);
      formData.append("upload_preset",  UPLOAD_PRESET);
      formData.append("folder",         "canteen_menu");

      const res  = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: "POST",
        body:   formData,
      });
      const data = await res.json();

      if (data.secure_url) {
        onChange(data.secure_url);
        toast.success("Image uploaded! 🎉");
      } else {
        toast.error("Upload failed — check Cloudinary preset!");
      }
    } catch (err) {
      toast.error("Upload error: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {/* Image preview */}
      {value && (
        <div style={{ marginBottom: 10, borderRadius: 12, overflow: "hidden", height: 140, position: "relative" }}>
          <img src={value} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }}
            onError={(e) => e.target.style.display = "none"} />
          <button onClick={() => onChange("")}
            style={{ position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,0.6)", border: "none", borderRadius: "50%", width: 28, height: 28, color: "#f87171", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
            ×
          </button>
        </div>
      )}

      {/* Upload button */}
      <div style={{ display: "flex", gap: 8 }}>
        <label style={{
          flex: 1, padding: "10px 14px", borderRadius: 10, cursor: uploading ? "not-allowed" : "pointer",
          background: uploading ? T.pill : "rgba(255,107,53,0.1)",
          border: `1px solid ${uploading ? T.pillBor : "rgba(255,107,53,0.3)"}`,
          color: uploading ? T.sub : ORANGE, fontWeight: 600, fontSize: 13,
          fontFamily: FONT, textAlign: "center", display: "block",
        }}>
          {uploading ? "Uploading… ⏳" : "📁 Upload Image"}
          <input type="file" accept="image/*" onChange={handleFile} disabled={uploading}
            style={{ display: "none" }} />
        </label>

        {/* OR URL input */}
        <input
          type="text"
          placeholder="Or paste URL…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ flex: 2, background: T.input, border: `1px solid ${T.inputBor}`, borderRadius: 10, padding: "10px 14px", color: T.text, fontFamily: FONT, fontSize: 13, outline: "none" }}
        />
      </div>
    </div>
  );
}

// ── Menu Form Modal ───────────────────────────────────────────
function MenuFormModal({ item, onClose }) {
  const T      = useT();
  const qc     = useQueryClient();
  const isEdit = !!item?.id;

  const [form, setForm] = useState(item ? {
    name:        item.name,
    description: item.description ?? "",
    category:    item.category,
    price:       item.price,
    prepTimeMin: item.prepTimeMin,
    isVeg:       item.isVeg,
    isAvailable: item.isAvailable,
    isPopular:   item.isPopular,
    isSpecial:   item.isSpecial ?? false,
    imageUrl:    item.imageUrl ?? "",
    rating:      item.rating,
  } : { ...EMPTY_FORM });

  const [busy, setBusy] = useState(false);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const inputStyle = {
    width: "100%", background: T.input, border: `1px solid ${T.inputBor}`,
    borderRadius: 10, padding: "10px 14px", color: T.text,
    fontFamily: FONT, fontSize: 14, outline: "none", boxSizing: "border-box",
  };

  const submit = async () => {
    if (!form.name || !form.price) return toast.error("Name and price are required!");
    setBusy(true);
    try {
      const payload = {
        ...form,
        price:       Number(form.price),
        prepTimeMin: Number(form.prepTimeMin),
        rating:      Number(form.rating),
      };
      if (isEdit) {
        await api.put(`/menu/${item.id}`, payload);
        toast.success("Item updated! ✅");
      } else {
        await api.post("/menu", payload);
        toast.success("Item added! 🎉");
      }
      qc.invalidateQueries({ queryKey: ["admin-menu"] });
      qc.invalidateQueries({ queryKey: ["menu"] });
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to save");
    } finally { setBusy(false); }
  };

  return (
    <div onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 100, background: T.overlay, backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, overflowY: "auto" }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ background: T.dark ? "#1a1a1a" : "#fff", border: "1px solid rgba(255,107,53,0.2)", borderRadius: 24, padding: 28, maxWidth: 520, width: "100%", boxShadow: "0 24px 64px rgba(0,0,0,0.5)", maxHeight: "90vh", overflowY: "auto" }}>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h3 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>{isEdit ? "Edit Item ✏️" : "Add New Item ➕"}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: T.sub, fontSize: 22, cursor: "pointer" }}>×</button>
        </div>

        <Field label="Item Name *">
          <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Masala Dosa" style={inputStyle} />
        </Field>

        <Field label="Description">
          <textarea value={form.description} onChange={(e) => set("description", e.target.value)}
            placeholder="Short description…" rows={2} style={{ ...inputStyle, resize: "none" }} />
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Price (₹) *">
            <input type="number" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="0" style={inputStyle} />
          </Field>
          <Field label="Prep Time (min)">
            <input type="number" value={form.prepTimeMin} onChange={(e) => set("prepTimeMin", e.target.value)} style={inputStyle} />
          </Field>
        </div>

        <Field label="Category">
          <select value={form.category} onChange={(e) => set("category", e.target.value)}
            style={{ ...inputStyle, appearance: "none" }}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>

        {/* Cloudinary Image Upload */}
        <Field label="Image">
          <ImageUploader value={form.imageUrl} onChange={(url) => set("imageUrl", url)} />
        </Field>

        {/* Toggles */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginBottom: 20 }}>
          {[
            { key: "isVeg",       label: "🌿 Veg",      color: "#4ade80" },
            { key: "isPopular",   label: "🔥 Popular",  color: ORANGE    },
            { key: "isSpecial",   label: "⭐ Special",  color: "#fbbf24" },
            { key: "isAvailable", label: "✅ Available", color: "#60a5fa" },
          ].map(({ key, label, color }) => (
            <button key={key} type="button" onClick={() => set(key, !form[key])}
              style={{
                padding: "10px 6px", borderRadius: 12, fontWeight: 700, fontSize: 11, fontFamily: FONT, cursor: "pointer",
                border: form[key] ? `1.5px solid ${color}` : `1.5px solid ${T.pillBor}`,
                background: form[key] ? `${color}18` : T.pill,
                color: form[key] ? color : T.sub,
              }}>
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose}
            style={{ flex: 1, padding: "13px", borderRadius: 12, border: "none", background: T.dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)", color: T.sub, fontWeight: 600, fontFamily: FONT, cursor: "pointer" }}>
            Cancel
          </button>
          <button onClick={submit} disabled={busy}
            style={{ flex: 2, padding: "13px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#ff6b35,#f7931e)", color: "#1a0a00", fontWeight: 700, fontSize: 15, fontFamily: FONT, cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.7 : 1, boxShadow: "0 4px 16px rgba(255,107,53,0.35)" }}>
            {busy ? "Saving…" : isEdit ? "Save Changes ✅" : "Add Item 🎉"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete Confirm Modal ──────────────────────────────────────
function DeleteModal({ item, onClose }) {
  const T  = useT();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await api.delete(`/menu/${item.id}`);
      toast.success(`${item.name} deleted!`);
      qc.invalidateQueries({ queryKey: ["admin-menu"] });
      qc.invalidateQueries({ queryKey: ["menu"] });
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to delete");
    } finally { setBusy(false); }
  };

  return (
    <div onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 100, background: T.overlay, backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ background: T.dark ? "#1a1a1a" : "#fff", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 20, padding: 28, maxWidth: 360, width: "100%", textAlign: "center", boxShadow: "0 24px 64px rgba(0,0,0,0.5)" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🗑️</div>
        <h3 style={{ color: T.text, fontSize: 18, fontWeight: 800, margin: 0 }}>Delete Item?</h3>
        <p style={{ color: T.sub, fontSize: 14, marginTop: 8, marginBottom: 24 }}>
          Are you sure you want to delete <strong style={{ color: T.text }}>{item.name}</strong>? This cannot be undone.
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose}
            style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: T.dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)", color: T.sub, fontWeight: 600, fontFamily: FONT, cursor: "pointer" }}>
            Cancel
          </button>
          <button onClick={confirm} disabled={busy}
            style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid rgba(248,113,113,0.3)", background: "rgba(248,113,113,0.1)", color: "#f87171", fontWeight: 700, fontFamily: FONT, cursor: busy ? "not-allowed" : "pointer" }}>
            {busy ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN ADMIN MENU PAGE
// ═══════════════════════════════════════════════════════════════
export default function AdminMenuPage() {
  const T  = useT();
  const qc = useQueryClient();
  const [showAdd, setShowAdd]       = useState(false);
  const [editItem, setEditItem]     = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [search, setSearch]         = useState("");
  const [filterCat, setFilterCat]   = useState("All");

  const { data: menu = [], isLoading } = useQuery({
    queryKey: ["admin-menu"],
    queryFn: async () => { const { data } = await api.get("/menu"); return data; },
  });

  const filtered = menu.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = filterCat === "All" || item.category === filterCat;
    return matchSearch && matchCat;
  });

  const toggle = async (id) => {
    try {
      await api.patch(`/menu/${id}/toggle`);
      qc.invalidateQueries({ queryKey: ["admin-menu"] });
      toast.success("Updated!");
    } catch { toast.error("Failed"); }
  };

  return (
    <div style={{ fontFamily: FONT, background: T.bg, minHeight: "100vh", paddingBottom: 100 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');`}</style>
      <AppHeader />

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 16px" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 style={{ color: T.text, fontSize: 24, fontWeight: 800, margin: 0 }}>Menu Manager 🍽️</h2>
            <p style={{ color: T.sub, fontSize: 13, marginTop: 4 }}>{menu.length} items total</p>
          </div>
          <button onClick={() => setShowAdd(true)}
            style={{ background: "linear-gradient(135deg,#ff6b35,#f7931e)", border: "none", borderRadius: 12, padding: "12px 20px", color: "#1a0a00", fontWeight: 700, fontSize: 14, fontFamily: FONT, cursor: "pointer", boxShadow: "0 4px 16px rgba(255,107,53,0.35)" }}>
            ➕ Add New Item
          </button>
        </div>

        {/* Search + Filter */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <input placeholder="Search items…" value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 200, background: T.input, border: `1px solid ${T.inputBor}`, borderRadius: 12, padding: "10px 16px", color: T.text, fontFamily: FONT, fontSize: 14, outline: "none" }} />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["All", ...CATEGORIES].map(c => (
              <button key={c} onClick={() => setFilterCat(c)}
                style={{ padding: "8px 14px", borderRadius: 100, fontWeight: 600, fontSize: 12, fontFamily: FONT, cursor: "pointer", whiteSpace: "nowrap",
                  border: filterCat===c ? "1.5px solid #ff6b35" : `1.5px solid ${T.pillBor}`,
                  background: filterCat===c ? "rgba(255,107,53,0.1)" : T.pill,
                  color: filterCat===c ? ORANGE : T.sub }}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        {isLoading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
            {[1,2,3,4,5,6].map(i => <div key={i} style={{ height: 200, background: T.card, borderRadius: 16, opacity: 0.5 }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: T.sub }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <p>No items found</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
            {filtered.map((item) => (
              <div key={item.id} style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 18, overflow: "hidden" }}>
                <div style={{ position: "relative", height: 140 }}>
                  {item.imageUrl
                    ? <img src={item.imageUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, background: "rgba(255,107,53,0.08)" }}>🍽️</div>
                  }
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(0,0,0,0.6),transparent)" }} />
                  <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6 }}>
                    {item.isPopular && <span style={{ background: ORANGE, color: "#fff", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 100 }}>POPULAR</span>}
                    {item.isSpecial && <span style={{ background: "#fbbf24", color: "#1a0a00", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 100 }}>⭐ SPECIAL</span>}
                  </div>
                  <span style={{ position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)", color: item.isVeg ? "#4ade80" : "#f87171", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 100 }}>
                    {item.isVeg ? "🌿 VEG" : "🍗 NON-VEG"}
                  </span>
                </div>

                <div style={{ padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                    <div style={{ color: T.text, fontWeight: 700, fontSize: 14, flex: 1 }}>{item.name}</div>
                    <div style={{ color: ORANGE, fontWeight: 800, fontSize: 16, marginLeft: 8 }}>₹{item.price}</div>
                  </div>
                  <div style={{ color: T.sub, fontSize: 11, marginBottom: 10 }}>{item.category} · ⏱ {item.prepTimeMin} min · ⭐ {Number(item.rating).toFixed(1)}</div>

                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => toggle(item.id)}
                      style={{ flex: 1, padding: "7px", borderRadius: 10, fontWeight: 700, fontSize: 11, fontFamily: FONT, cursor: "pointer",
                        background: item.isAvailable ? "rgba(74,222,128,0.12)" : "rgba(248,113,113,0.12)",
                        border: item.isAvailable ? "1px solid rgba(74,222,128,0.3)" : "1px solid rgba(248,113,113,0.3)",
                        color: item.isAvailable ? "#4ade80" : "#f87171" }}>
                      {item.isAvailable ? "✅ Available" : "❌ Unavailable"}
                    </button>
                    <button onClick={() => setEditItem(item)}
                      style={{ padding: "7px 12px", borderRadius: 10, fontWeight: 700, fontSize: 11, fontFamily: FONT, cursor: "pointer", background: "rgba(255,107,53,0.1)", border: "1px solid rgba(255,107,53,0.2)", color: ORANGE }}>
                      ✏️
                    </button>
                    <button onClick={() => setDeleteItem(item)}
                      style={{ padding: "7px 12px", borderRadius: 10, fontWeight: 700, fontSize: 11, fontFamily: FONT, cursor: "pointer", background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)", color: "#f87171" }}>
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAdd    && <MenuFormModal onClose={() => setShowAdd(false)} />}
      {editItem   && <MenuFormModal item={editItem} onClose={() => setEditItem(null)} />}
      {deleteItem && <DeleteModal item={deleteItem} onClose={() => setDeleteItem(null)} />}
    </div>
  );
}