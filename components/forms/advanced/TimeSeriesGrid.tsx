"use client"

import React, { useMemo } from "react"
import { Plus, Trash2, CalendarRange } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface TimeSeriesRow {
  id: string
  label: string
  unit: string
  values: Record<string, string>
}

interface TimeSeriesGridProps {
  title: string
  description: string
  baseYear: number
  numberOfYears: number
  rows: TimeSeriesRow[]
  onChange: (rows: TimeSeriesRow[]) => void
  defaultRows?: Array<{ label: string; unit: string }>
}

export function TimeSeriesGrid({
  title,
  description,
  baseYear,
  numberOfYears,
  rows,
  onChange,
  defaultRows = [
    { label: "Local Inflation Path", unit: "%" },
    { label: "USD Price / Escalation Deck", unit: "%" },
    { label: "Production Ramp-Up Curve", unit: "%" },
    { label: "Train 1 Start / Utilisation", unit: "%" },
  ],
}: TimeSeriesGridProps) {
  const displayYears = useMemo(() => {
    const start = Number.isFinite(baseYear) && baseYear > 1900 ? baseYear : 2025
    const count = Math.min(Math.max(Number(numberOfYears) || 5, 1), 10)
    return Array.from({ length: count }, (_, idx) => String(start + idx))
  }, [baseYear, numberOfYears])

  const handleLoadDefaults = () => {
    const seeded: TimeSeriesRow[] = defaultRows.map((d, idx) => ({
      id: `ts-${idx}-${Date.now()}`,
      label: d.label,
      unit: d.unit,
      values: Object.fromEntries(displayYears.map((y) => [y, ""])),
    }))
    onChange(seeded)
  }

  const handleAddRow = () => {
    onChange([
      ...rows,
      {
        id: `ts-${Date.now()}`,
        label: "Custom Driver",
        unit: "%",
        values: Object.fromEntries(displayYears.map((y) => [y, ""])),
      },
    ])
  }

  const handleRemoveRow = (id: string) => {
    onChange(rows.filter((r) => r.id !== id))
  }

  const handleUpdateMeta = (id: string, field: "label" | "unit", value: string) => {
    onChange(rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  const handleUpdateCell = (id: string, year: string, value: string) => {
    onChange(
      rows.map((r) =>
        r.id === id ? { ...r, values: { ...(r.values || {}), [year]: value } } : r,
      ),
    )
  }

  return (
    <div className="pt-6 border-t border-border mt-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <CalendarRange className="w-4 h-4 text-primary" />
            {title}
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
              Year-by-Year Grid
            </span>
          </h4>
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          {rows.length === 0 && (
            <Button type="button" onClick={handleLoadDefaults} variant="outline" size="sm" className="text-xs h-8">
              Load Default Drivers
            </Button>
          )}
          <Button type="button" onClick={handleAddRow} variant="outline" size="sm" className="gap-1.5 text-xs h-8">
            <Plus className="w-3.5 h-3.5" />
            Add Driver Row
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-secondary/10 px-4 py-6 text-center text-xs text-muted-foreground">
          No year-by-year overrides configured yet. Click &ldquo;Load Default Drivers&rdquo; to enter annual inflation paths, price decks, ramp-up curves, or per-train profiles.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-xs">
            <thead className="bg-muted/50 text-muted-foreground uppercase">
              <tr>
                <th className="px-3 py-2 text-left font-medium min-w-[200px]">Driver</th>
                <th className="px-2 py-2 text-left font-medium w-20">Unit</th>
                {displayYears.map((yr) => (
                  <th key={yr} className="px-2 py-2 text-right font-medium min-w-[82px] tabular-nums">
                    {yr}
                  </th>
                ))}
                <th className="px-2 py-2 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-muted/20">
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.label}
                      onChange={(e) => handleUpdateMeta(row.id, "label", e.target.value)}
                      className="w-full rounded border border-border/70 bg-background px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.unit}
                      onChange={(e) => handleUpdateMeta(row.id, "unit", e.target.value)}
                      className="w-16 rounded border border-border/70 bg-background px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
                    />
                  </td>
                  {displayYears.map((yr) => (
                    <td key={yr} className="px-1.5 py-1.5 text-right">
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="—"
                        value={row.values?.[yr] ?? ""}
                        onChange={(e) => handleUpdateCell(row.id, yr, e.target.value)}
                        className="w-full rounded border border-border/70 bg-background px-2 py-1 text-right text-xs tabular-nums text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.id)}
                      aria-label={`Remove ${row.label}`}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
