import { useQuery } from "@tanstack/react-query";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";
import api from "../lib/api";
import { useTheme } from "../lib/ThemeContext";
import AppHeader from "../components/AppHeader";
import { exportToPDF, exportToExcel } from "../lib/exportUtils";

const FONT   = "'Sora', sans-serif";
const ORANGE = "#ff6b35";
const COLORS = ["#ff6b35","#f7931e","#4ade80","#60a5fa","#f87171","#a78bfa"];

function useT() {
  const { dark } = useTheme();
  return {
    dark,
    bg:      dark ? "#0e0e0e"                  : "#f5f5f0",
    card:    dark ? "rgba(255,255,255,0.04)"   : "#fff",
    cardBor: dark ? "rgba(255,255,255,0.08)"   : "rgba(0,0,0,0.07)",
    text:    dark ? "#fff"                     : "#111",
    sub:     dark ? "rgba(255,255,255,0.4)"    : "rgba(0,0,0,0.4)",
    grid:    dark ? "rgba(255,255,255,0.06)"   : "rgba(0,0,0,0.06)",
    tooltip: dark ? "#1a1a1a"                  : "#fff",
    pill:    dark ? "rgba(255,255,255,0.06)"   : "rgba(0,0,0,0.05)",
    pillBor: dark ? "rgba(255,255,255,0.08)"   : "rgba(0,0,0,0.08)",
  };
}

function StatCard({ icon, label, value, sub, color = ORANGE }) {
  const T = useT();
  return (
    <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 16, padding: 20, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -20, right: -20, fontSize: 80, opacity: 0.05 }}>{icon}</div>
      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
      <div style={{ color: T.sub, fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{label}</div>
      <div style={{ color, fontSize: 26, fontWeight: 800 }}>{value}</div>
      {sub && <div style={{ color: T.sub, fontSize: 11, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const T = useT();

  const tooltipStyle = {
    contentStyle: { background: T.tooltip, border: `1px solid ${T.cardBor}`, borderRadius: 12, fontFamily: FONT, fontSize: 12 },
    labelStyle:   { color: T.text, fontWeight: 700 },
    itemStyle:    { color: T.sub },
  };

  const { data: summary } = useQuery({
    queryKey: ["analytics-summary"],
    queryFn: async () => { const { data } = await api.get("/analytics/summary"); return data; },
    refetchInterval: 30000,
  });

  const { data: revenue = [] } = useQuery({
    queryKey: ["analytics-revenue"],
    queryFn: async () => { const { data } = await api.get("/analytics/revenue?days=7"); return data; },
  });

  const { data: popular = [] } = useQuery({
    queryKey: ["analytics-popular"],
    queryFn: async () => { const { data } = await api.get("/analytics/popular"); return data; },
  });

  const { data: byStatus = [] } = useQuery({
    queryKey: ["analytics-status"],
    queryFn: async () => { const { data } = await api.get("/analytics/orders-by-status"); return data; },
  });

  const { data: peakHours = [] } = useQuery({
    queryKey: ["analytics-peak"],
    queryFn: async () => { const { data } = await api.get("/analytics/peak-hours"); return data; },
  });

  const { data: ratings } = useQuery({
    queryKey: ["analytics-ratings"],
    queryFn: async () => { const { data } = await api.get("/analytics/ratings"); return data; },
  });

  // ── PDF Export ───────────────────────────────────────────────
  const exportPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.setTextColor(255, 107, 53);
    doc.text("CampusBite — Analytics Report", 14, 20);

    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleDateString("en-IN")}`, 14, 28);

    doc.setFontSize(13);
    doc.setTextColor(0);
    doc.text("Summary", 14, 42);

    autoTable(doc, {
      startY: 46,
      head: [["Metric", "Value"]],
      body: [
        ["Total Orders",   summary?.totalOrders   ?? "—"],
        ["Today's Orders", summary?.todayOrders   ?? "—"],
        ["Total Revenue",  `Rs.${summary?.totalRevenue ?? 0}`],
        ["Today Revenue",  `Rs.${summary?.todayRevenue ?? 0}`],
        ["Students",       summary?.totalStudents  ?? "—"],
        ["Pending Orders", summary?.pendingOrders  ?? "—"],
        ["Avg Rating",     summary?.avgRating      ?? "—"],
      ],
      theme: "striped",
      headStyles: { fillColor: [255, 107, 53] },
    });

    doc.text("Popular Items", 14, doc.lastAutoTable.finalY + 14);
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 18,
      head: [["#", "Item Name", "Orders", "Revenue"]],
      body: popular.map((item, i) => [i+1, item.name, item.quantity, `Rs.${item.revenue}`]),
      theme: "striped",
      headStyles: { fillColor: [255, 107, 53] },
    });

    doc.text("Revenue - Last 7 Days", 14, doc.lastAutoTable.finalY + 14);
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 18,
      head: [["Date", "Orders", "Revenue"]],
      body: revenue.map(r => [r.date, r.orders, `Rs.${r.revenue}`]),
      theme: "striped",
      headStyles: { fillColor: [255, 107, 53] },
    });

    doc.save("CampusBite_Analytics.pdf");
    toast.success("PDF downloaded! 📄");
  };

  // ── Excel Export ─────────────────────────────────────────────
  const exportExcel = () => {
    const wb = XLSX.utils.book_new();

    const summaryData = [
      ["Metric", "Value"],
      ["Total Orders",   summary?.totalOrders   ?? 0],
      ["Today Orders",   summary?.todayOrders   ?? 0],
      ["Total Revenue",  summary?.totalRevenue  ?? 0],
      ["Today Revenue",  summary?.todayRevenue  ?? 0],
      ["Students",       summary?.totalStudents ?? 0],
      ["Pending Orders", summary?.pendingOrders ?? 0],
      ["Avg Rating",     summary?.avgRating     ?? 0],
      ["Total Ratings",  summary?.totalRatings  ?? 0],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryData), "Summary");

    const popularData = [
      ["Rank", "Item Name", "Orders", "Revenue (Rs.)"],
      ...popular.map((item, i) => [i+1, item.name, item.quantity, item.revenue]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(popularData), "Popular Items");

    const revenueData = [
      ["Date", "Orders", "Revenue (Rs.)"],
      ...revenue.map(r => [r.date, r.orders, r.revenue]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(revenueData), "Revenue");

    const peakData = [
      ["Time Slot", "Orders"],
      ...peakHours.map(p => [p.time, p.orders]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(peakData), "Peak Hours");

    XLSX.writeFile(wb, "CampusBite_Analytics.xlsx");
    toast.success("Excel downloaded! 📊");
  };

  return (
    <div style={{ fontFamily: FONT, background: T.bg, minHeight: "100vh", paddingBottom: 100 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');`}</style>
      <AppHeader />

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px" }}>

        <div style={{ marginBottom: 28, display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
  <div>
    <h2 style={{ color: T.text, fontSize: 26, fontWeight: 800, margin: 0 }}>Analytics Dashboard 📊</h2>
    <p style={{ color: T.sub, fontSize: 13, marginTop: 4 }}>Live canteen performance overview</p>
  </div>
  {/* Export Buttons */}
  <div style={{ display: "flex", gap: 10 }}>
    <button
      onClick={() => exportToPDF({ summary, revenue, popular, peakHours })}
      style={{ padding: "10px 18px", borderRadius: 12, border: "1px solid rgba(248,113,113,0.3)", background: "rgba(248,113,113,0.1)", color: "#f87171", fontWeight: 700, fontSize: 13, fontFamily: "'Sora',sans-serif", cursor: "pointer" }}>
      📄 Export PDF
    </button>
    <button
      onClick={() => exportToExcel({ summary, revenue, popular, peakHours })}
      style={{ padding: "10px 18px", borderRadius: 12, border: "1px solid rgba(74,222,128,0.3)", background: "rgba(74,222,128,0.1)", color: "#4ade80", fontWeight: 700, fontSize: 13, fontFamily: "'Sora',sans-serif", cursor: "pointer" }}>
      📊 Export Excel
    </button>
  </div>
</div>

        {/* Stat Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(155px,1fr))", gap: 14, marginBottom: 28 }}>
          <StatCard icon="📦" label="Total Orders"   value={summary?.totalOrders   ?? "—"} sub="All time" />
          <StatCard icon="🛒" label="Today's Orders"  value={summary?.todayOrders   ?? "—"} sub="Today" color="#60a5fa" />
          <StatCard icon="💰" label="Total Revenue"   value={`₹${summary?.totalRevenue ?? 0}`} sub="All time" color="#4ade80" />
          <StatCard icon="📅" label="Today Revenue"   value={`₹${summary?.todayRevenue ?? 0}`} sub="Today" color="#fbbf24" />
          <StatCard icon="🎓" label="Students"        value={summary?.totalStudents  ?? "—"} sub="Registered" color="#a78bfa" />
          <StatCard icon="⏳" label="Pending"         value={summary?.pendingOrders  ?? "—"} sub="In kitchen" color="#f87171" />
          <StatCard icon="⭐" label="Avg Rating"      value={summary?.avgRating ?? "—"} sub={`${summary?.totalRatings ?? 0} reviews`} color="#fbbf24" />
        </div>

        {/* Revenue Chart */}
        <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 20, padding: 24, marginBottom: 20 }}>
          <div style={{ color: T.text, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Revenue — Last 7 Days 📈</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenue}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={ORANGE} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={ORANGE} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.grid} />
              <XAxis dataKey="date" tick={{ fill: T.sub, fontSize: 11, fontFamily: FONT }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: T.sub, fontSize: 11, fontFamily: FONT }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
              <Tooltip {...tooltipStyle} formatter={v => [`₹${v}`,"Revenue"]} />
              <Area type="monotone" dataKey="revenue" stroke={ORANGE} strokeWidth={2.5} fill="url(#revGrad)" dot={{ fill: ORANGE, r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* 2 column */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 20, padding: 24 }}>
            <div style={{ color: T.text, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Popular Items 🍛</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={popular} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={T.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: T.sub, fontSize: 10, fontFamily: FONT }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fill: T.sub, fontSize: 10, fontFamily: FONT }} axisLine={false} tickLine={false}
                  tickFormatter={v => v.length > 14 ? v.substring(0,14)+"…" : v} />
                <Tooltip {...tooltipStyle} formatter={v => [v,"Orders"]} />
                <Bar dataKey="quantity" radius={[0,8,8,0]}>
                  {popular.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 20, padding: 24 }}>
            <div style={{ color: T.text, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Order Status 🍕</div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={byStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} innerRadius={40}
                  paddingAngle={3} label={({ status, percent }) => `${status} ${(percent*100).toFixed(0)}%`}
                  labelLine={false} fontSize={10} fontFamily={FONT}>
                  {byStatus.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} formatter={v => [v,"Orders"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Peak Hours */}
        <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 20, padding: 24, marginBottom: 20 }}>
          <div style={{ color: T.text, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Peak Hours ⏰</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={peakHours}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.grid} />
              <XAxis dataKey="time" tick={{ fill: T.sub, fontSize: 11, fontFamily: FONT }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: T.sub, fontSize: 11, fontFamily: FONT }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} formatter={v => [v,"Orders"]} />
              <Bar dataKey="orders" radius={[6,6,0,0]}>
                {peakHours.map((_,i) => <Cell key={i} fill={`rgba(255,107,53,${0.4+(i/Math.max(peakHours.length,1))*0.6})`} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Ratings */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 20, padding: 24 }}>
            <div style={{ color: T.text, fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Customer Ratings ⭐</div>
            <div style={{ color: T.sub, fontSize: 13, marginBottom: 20 }}>{ratings?.average ?? "—"} avg · {ratings?.total ?? 0} reviews</div>
            {!ratings?.distribution?.length ? (
              <p style={{ color: T.sub, textAlign: "center", padding: "20px 0" }}>No ratings yet</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[5,4,3,2,1].map(star => {
                  const found = ratings?.distribution?.find(d => d.stars === star);
                  const count = found?.count ?? 0;
                  const pct   = ratings?.total ? Math.round((count/ratings.total)*100) : 0;
                  return (
                    <div key={star} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ color: T.sub, fontSize: 12, width: 20 }}>{star}⭐</span>
                      <div style={{ flex: 1, height: 8, borderRadius: 100, background: T.pillBor, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: "#fbbf24", borderRadius: 100, transition: "width 0.5s" }} />
                      </div>
                      <span style={{ color: T.sub, fontSize: 11, width: 28, textAlign: "right" }}>{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 20, padding: 24 }}>
            <div style={{ color: T.text, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Recent Reviews 💬</div>
            {!ratings?.recent?.length ? (
              <p style={{ color: T.sub, textAlign: "center", padding: "20px 0" }}>No reviews yet</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {ratings.recent.map((r, i) => (
                  <div key={i} style={{ padding: "10px 14px", background: T.pill, border: `1px solid ${T.pillBor}`, borderRadius: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <span style={{ color: "#fbbf24", fontSize: 13 }}>{"⭐".repeat(r.stars)}</span>
                      <span style={{ color: T.sub, fontSize: 11 }}>{new Date(r.createdAt).toLocaleDateString("en-IN")}</span>
                    </div>
                    {r.review && <p style={{ color: T.text, fontSize: 13, margin: 0 }}>{r.review}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Popular Items Table */}
        <div style={{ background: T.card, border: `1px solid ${T.cardBor}`, borderRadius: 20, padding: 24 }}>
          <div style={{ color: T.text, fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Top Items by Revenue 💰</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {popular.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: i < popular.length-1 ? `1px solid ${T.cardBor}` : "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: `${COLORS[i%COLORS.length]}20`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: COLORS[i%COLORS.length], fontSize: 14 }}>{i+1}</div>
                  <div style={{ color: T.text, fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                </div>
                <div style={{ display: "flex", gap: 24 }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color: T.sub, fontSize: 11 }}>Orders</div>
                    <div style={{ color: T.text, fontWeight: 700 }}>{item.quantity}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color: T.sub, fontSize: 11 }}>Revenue</div>
                    <div style={{ color: "#4ade80", fontWeight: 700 }}>₹{item.revenue}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}