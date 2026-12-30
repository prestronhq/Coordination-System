"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileDown, Sheet } from "lucide-react";

interface SectorStat {
  sectorKey: string;
  sectorName: string;
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  needs_correction: number;
  avgApprovalHours: number | null;
}

interface Props {
  period: string;
  label: string;
  sectorStats: SectorStat[];
  totals: { total: number; pending: number; approved: number; rejected: number; needs_correction: number };
}

export function ReportExporter({ period, label, sectorStats, totals }: Props) {
  const [busy, setBusy] = useState<"pdf" | "excel" | null>(null);
  const [error, setError] = useState("");

  // The PDF and Excel code is only downloaded when someone exports, so a slow phone is not held up by it
  async function run(kind: "pdf" | "excel", job: () => Promise<void>) {
    setError("");
    setBusy(kind);
    try {
      await job();
    } catch {
      setError("The file could not be made. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  async function exportPDF() {
    const { default: jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.setTextColor(18, 52, 155);
    doc.text("Lira District Sector Coordination Platform", 14, 20);
    doc.setFontSize(13);
    doc.setTextColor(60, 60, 60);
    doc.text(`Sector Performance Report — ${label}`, 14, 30);
    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    doc.text(`Generated: ${new Date().toLocaleString("en-UG")}`, 14, 38);

    // Summary
    doc.setFontSize(11);
    doc.setTextColor(18, 52, 155);
    doc.text("Summary", 14, 50);
    autoTable(doc, {
      startY: 54,
      head: [["Total", "Published", "Waiting", "Needs correction", "Rejected"]],
      body: [[totals.total, totals.approved, totals.pending, totals.needs_correction, totals.rejected]],
      theme: "grid",
      headStyles: { fillColor: [18, 52, 155] },
    });

    // Sector breakdown
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(11);
    doc.setTextColor(18, 52, 155);
    doc.text("Sector Breakdown", 14, finalY);

    autoTable(doc, {
      startY: finalY + 4,
      head: [["Sector", "Total", "Published", "Waiting", "Needs correction", "Rejected", "Avg review time"]],
      body: sectorStats.map((r) => [
        r.sectorName,
        r.total,
        r.approved,
        r.pending,
        r.needs_correction,
        r.rejected,
        r.avgApprovalHours !== null
          ? r.avgApprovalHours < 24
            ? `${r.avgApprovalHours}h`
            : `${Math.round(r.avgApprovalHours / 24)}d`
          : "—",
      ]),
      theme: "striped",
      headStyles: { fillColor: [18, 52, 155] },
    });

    doc.save(`lira-report-${period}-${Date.now()}.pdf`);
  }

  async function exportExcel() {
    const XLSX = await import("xlsx");

    const wb = XLSX.utils.book_new();

    // Summary sheet
    const summaryData = [
      ["Lira District Sector Coordination Platform"],
      [`Report Period: ${label}`],
      [`Generated: ${new Date().toLocaleString("en-UG")}`],
      [],
      ["Summary"],
      ["Total Submissions", "Published", "Waiting", "Needs correction", "Rejected"],
      [totals.total, totals.approved, totals.pending, totals.needs_correction, totals.rejected],
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, ws1, "Summary");

    // Sector details sheet
    const sectorData = [
      ["Sector", "Total", "Published", "Waiting", "Needs correction", "Rejected", "Avg review time (hours)"],
      ...sectorStats.map((r) => [
        r.sectorName,
        r.total,
        r.approved,
        r.pending,
        r.needs_correction,
        r.rejected,
        r.avgApprovalHours ?? "N/A",
      ]),
    ];
    const ws2 = XLSX.utils.aoa_to_sheet(sectorData);
    XLSX.utils.book_append_sheet(wb, ws2, "Sector Performance");

    XLSX.writeFile(wb, `lira-report-${period}-${Date.now()}.xlsx`);
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => run("pdf", exportPDF)} disabled={busy !== null}>
          <FileDown aria-hidden className="size-5" />
          {busy === "pdf" ? "Making PDF…" : "Export PDF"}
        </Button>
        <Button variant="outline" onClick={() => run("excel", exportExcel)} disabled={busy !== null}>
          <Sheet aria-hidden className="size-5" />
          {busy === "excel" ? "Making Excel file…" : "Export Excel"}
        </Button>
      </div>
      <p role="alert" className="mt-2 font-semibold text-rejected empty:hidden">
        {error}
      </p>
    </div>
  );
}
