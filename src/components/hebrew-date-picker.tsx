import { useMemo } from "react";
import {
  hebrewFromGregorian, gregorianFromHebrew,
  hebrewMonthName, hebrewDayLetters, hebrewYearLetters,
  hebrewMonthsInYear, hebrewLastDayOfMonth, isHebrewLeap,
} from "@/lib/hebrew-calendar";

function toISO(d: Date) {
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  return `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * בורר תאריך עברי (יום / חודש / שנה) עם אותיות עבריות.
 * מקבל תאריך לועזי בפורמט ISO ומחזיר ISO בקריאה חזרה.
 */
export function HebrewDatePicker({
  value, onChange, className,
}: { value: string; onChange: (iso: string) => void; className?: string }) {
  const h = useMemo(() => {
    const [y, m, d] = value.split("-").map(Number);
    return hebrewFromGregorian(new Date(y, (m || 1) - 1, d || 1));
  }, [value]);

  // Order months in the Hebrew calendar sequence: Tishrei .. Elul.
  const months = useMemo(() => {
    const total = hebrewMonthsInYear(h.year);
    const order = [7, 8, 9, 10, 11, 12];
    if (total === 13) order.push(13);
    order.push(1, 2, 3, 4, 5, 6);
    return order.map((m) => ({ m, name: hebrewMonthName(m, h.year) }));
  }, [h.year]);

  const daysInMonth = hebrewLastDayOfMonth(h.month, h.year);
  const yearOptions = useMemo(() => {
    const cur = h.year;
    const arr: number[] = [];
    for (let y = cur - 5; y <= cur + 5; y++) arr.push(y);
    return arr;
  }, [h.year]);

  const setPart = (part: "y" | "m" | "d", val: number) => {
    let y = h.year, m = h.month, d = h.day;
    if (part === "y") {
      y = val;
      if (m === 13 && !isHebrewLeap(y)) m = 12;
    } else if (part === "m") {
      m = val;
    } else {
      d = val;
    }
    const maxD = hebrewLastDayOfMonth(m, y);
    if (d > maxD) d = maxD;
    onChange(toISO(gregorianFromHebrew(y, m, d)));
  };

  const selectCls =
    "rounded-md border border-input bg-card px-2 py-1.5 text-sm cursor-pointer";

  return (
    <div className={`flex items-center gap-1.5 ${className ?? ""}`}>
      <select value={h.day} onChange={(e) => setPart("d", +e.target.value)} className={selectCls}>
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
          <option key={d} value={d}>{hebrewDayLetters(d)}</option>
        ))}
      </select>
      <select value={h.month} onChange={(e) => setPart("m", +e.target.value)} className={selectCls}>
        {months.map((o) => (
          <option key={o.m} value={o.m}>{o.name}</option>
        ))}
      </select>
      <select value={h.year} onChange={(e) => setPart("y", +e.target.value)} className={selectCls}>
        {yearOptions.map((y) => (
          <option key={y} value={y}>{hebrewYearLetters(y)}</option>
        ))}
      </select>
    </div>
  );
}