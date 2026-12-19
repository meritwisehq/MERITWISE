"use client";

import React, { useEffect, useRef, useState } from "react";
import { BarChart3, Table2 } from "lucide-react";
import type { EChartsOption } from "echarts";
import { cn } from "@/lib/utils";

interface ChartPanelProps {
  title: string;
  subtitle?: string;
  option?: EChartsOption | null;
  emptyMessage?: string;
  tableHeaders?: readonly string[];
  tableRows?: readonly (readonly (string | number)[])[];
  className?: string;
  height?: number;
}

/**
 * Calm opaque Analytics ChartPanel dynamically importing ECharts (§03, §13).
 * Never bundles ECharts on public non-chart routes. Provides accessible table toggle
 * and honest zero/unavailable state (never fakes data).
 */
export function ChartPanel({
  title,
  subtitle,
  option,
  emptyMessage = "No verified data available for the selected range.",
  tableHeaders,
  tableRows,
  className,
  height = 280,
}: ChartPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    if (!option || showTable || !containerRef.current) return;
    let disposed = false;
    let instance: { dispose: () => void; resize: () => void; setOption: (o: EChartsOption) => void } | null = null;

    import("echarts").then((echarts) => {
      if (disposed || !containerRef.current) return;
      instance = echarts.init(containerRef.current);
      instance.setOption(option);
    });

    const onResize = () => instance?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      window.removeEventListener("resize", onResize);
      instance?.dispose();
    };
  }, [option, showTable]);

  const hasData = Boolean(option);

  return (
    <section className={cn("mw-surface rounded-[22px] p-5", className)}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[var(--mw-ink)]">{title}</h3>
          {subtitle && (
            <p className="text-[12px] text-[var(--mw-ink-muted)] mt-0.5">{subtitle}</p>
          )}
        </div>
        {tableHeaders && tableRows && tableRows.length > 0 && (
          <button
            type="button"
            onClick={() => setShowTable((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border border-[var(--mw-border)] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-surface-muted)] transition-colors"
          >
            {showTable ? <BarChart3 className="w-3.5 h-3.5" /> : <Table2 className="w-3.5 h-3.5" />}
            {showTable ? "Chart" : "Table"}
          </button>
        )}
      </div>

      {showTable && tableHeaders && tableRows ? (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${title} data table`}>
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-[var(--mw-border)] text-[var(--mw-ink-muted)]">
                {tableHeaders.map((h) => (
                  <th key={h} className="py-2 pr-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, idx) => (
                <tr key={idx} className="border-b border-[var(--mw-border)]/60 last:border-0">
                  {row.map((cell, ci) => (
                    <td key={ci} className="py-2 pr-4 tabular text-[var(--mw-ink)]">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : hasData ? (
        <div ref={containerRef} style={{ width: "100%", height }} aria-label={title} />
      ) : (
        <div
          style={{ height }}
          className="rounded-[16px] border border-dashed border-[var(--mw-border-strong)] flex items-center justify-center p-6 text-center text-[13px] text-[var(--mw-ink-muted)]"
        >
          {emptyMessage}
        </div>
      )}
    </section>
  );
}
