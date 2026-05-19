import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

// ── PDF Export ────────────────────────────────────────────────
export function exportToPDF({ summary, revenue, popular, peakHours }) {
  const doc  = new jsPDF();
  const date = new Date().toLocaleDateString("en-IN");

  doc.setFontSize(20);
  doc.setTextColor(255, 107, 53);
  doc.text("CampusBite — Analytics Report", 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on: ${date}`, 14, 28);

  // Summary
  doc.setFontSize(13);
  doc.setTextColor(0, 0, 0);
  doc.text("Summary", 14, 40);
  autoTable(doc, {
    startY: 44,
    head: [["Metric", "Value"]],
    body: [
      ["Total Orders",   summary?.totalOrders   ?? "—"],
      ["Today's Orders", summary?.todayOrders    ?? "—"],
      ["Total Revenue",  `Rs.${summary?.totalRevenue ?? 0}`],
      ["Today Revenue",  `Rs.${summary?.todayRevenue ?? 0}`],
      ["Students",       summary?.totalStudents  ?? "—"],
      ["Avg Rating",     `${summary?.avgRating   ?? "—"} stars`],
    ],
    headStyles: { fillColor: [255, 107, 53] },
    alternateRowStyles: { fillColor: [255, 245, 240] },
  });

  // Revenue
  doc.text("Revenue — Last 7 Days", 14, doc.lastAutoTable.finalY + 14);
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 18,
    head: [["Date", "Revenue (Rs.)", "Orders"]],
    body: revenue.map(r => [r.date, `Rs.${r.revenue}`, r.orders]),
    headStyles: { fillColor: [255, 107, 53] },
    alternateRowStyles: { fillColor: [255, 245, 240] },
  });

  // Popular Items
  doc.text("Popular Items", 14, doc.lastAutoTable.finalY + 14);
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 18,
    head: [["#", "Item Name", "Orders", "Revenue (Rs.)"]],
    body: popular.map((p, i) => [i + 1, p.name, p.quantity, `Rs.${p.revenue}`]),
    headStyles: { fillColor: [255, 107, 53] },
    alternateRowStyles: { fillColor: [255, 245, 240] },
  });

  // Peak Hours
  if (peakHours.length > 0) {
    doc.text("Peak Hours", 14, doc.lastAutoTable.finalY + 14);
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 18,
      head: [["Time Slot", "Orders"]],
      body: peakHours.map(p => [p.time, p.orders]),
      headStyles: { fillColor: [255, 107, 53] },
      alternateRowStyles: { fillColor: [255, 245, 240] },
    });
  }

  doc.save(`CampusBite_Report_${date.replace(/\//g, "-")}.pdf`);
}

// ── Excel Export ──────────────────────────────────────────────
export function exportToExcel({ summary, revenue, popular, peakHours }) {
  const wb   = XLSX.utils.book_new();
  const date = new Date().toLocaleDateString("en-IN");

  // Summary sheet
  const wsSummary = XLSX.utils.aoa_to_sheet([
    ["CampusBite Analytics Report"],
    [`Generated: ${date}`],
    [],
    ["Metric", "Value"],
    ["Total Orders",   summary?.totalOrders   ?? "—"],
    ["Today's Orders", summary?.todayOrders    ?? "—"],
    ["Total Revenue",  summary?.totalRevenue   ?? 0],
    ["Today Revenue",  summary?.todayRevenue   ?? 0],
    ["Students",       summary?.totalStudents  ?? "—"],
    ["Pending Orders", summary?.pendingOrders  ?? "—"],
    ["Avg Rating",     summary?.avgRating      ?? "—"],
    ["Total Reviews",  summary?.totalRatings   ?? "—"],
  ]);
  XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

  // Revenue sheet
  const wsRevenue = XLSX.utils.aoa_to_sheet([
    ["Date", "Revenue (Rs.)", "Orders"],
    ...revenue.map(r => [r.date, r.revenue, r.orders]),
  ]);
  XLSX.utils.book_append_sheet(wb, wsRevenue, "Revenue");

  // Popular Items sheet
  const wsPopular = XLSX.utils.aoa_to_sheet([
    ["Rank", "Item Name", "Total Orders", "Total Revenue (Rs.)"],
    ...popular.map((p, i) => [i + 1, p.name, p.quantity, p.revenue]),
  ]);
  XLSX.utils.book_append_sheet(wb, wsPopular, "Popular Items");

  // Peak Hours sheet
  const wsPeak = XLSX.utils.aoa_to_sheet([
    ["Time Slot", "Orders"],
    ...peakHours.map(p => [p.time, p.orders]),
  ]);
  XLSX.utils.book_append_sheet(wb, wsPeak, "Peak Hours");

  XLSX.writeFile(wb, `CampusBite_Report_${date.replace(/\//g, "-")}.xlsx`);
}