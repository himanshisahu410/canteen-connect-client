import { create } from "zustand";

export const useCart = create((set, get) => ({
  items: [],

  add: (item) => {
    const items = get().items;
    const existing = items.find((i) => i.id === item.id);
    if (existing) {
      set({ items: items.map((i) => i.id === item.id ? { ...i, qty: i.qty + 1 } : i) });
    } else {
      set({ items: [...items, { ...item, qty: 1 }] });
    }
  },

  remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),

  updateQty: (id, qty) => {
    if (qty <= 0) {
      set({ items: get().items.filter((i) => i.id !== id) });
    } else {
      set({ items: get().items.map((i) => i.id === id ? { ...i, qty } : i) });
    }
  },

  clear: () => set({ items: [] }),

  count:  () => get().items.reduce((s, i) => s + i.qty, 0),
  total:  () => get().items.reduce((s, i) => s + i.price * i.qty, 0),
}));