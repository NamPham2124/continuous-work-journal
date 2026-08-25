import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, startOfWeek, endOfWeek, getISOWeek, getYear, getMonth } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string | Date, formatPattern: string = "dd/MM/yyyy"): string {
  try {
    const d = typeof dateStr === "string" ? parseISO(dateStr) : dateStr;
    return format(d, formatPattern);
  } catch {
    return String(dateStr);
  }
}

export function getTodayString(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function getWeekRange(date: Date = new Date()): {
  weekNumber: number;
  year: number;
  startDate: string;
  endDate: string;
  month: number;
} {
  const weekStart = startOfWeek(date, { weekStartsOn: 1 }); // Monday
  const weekEnd = endOfWeek(date, { weekStartsOn: 1 }); // Sunday
  const weekNumber = getISOWeek(date);
  const year = getYear(date);
  const month = getMonth(date) + 1; // 1-12

  return {
    weekNumber,
    year,
    month,
    startDate: format(weekStart, "yyyy-MM-dd"),
    endDate: format(weekEnd, "yyyy-MM-dd"),
  };
}

export function getMonthNames(monthNum: number): string {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  return months[monthNum - 1] || `Month ${monthNum}`;
}

export function getVietnameseDayOfWeek(dateStr: string): string {
  try {
    const d = parseISO(dateStr);
    const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    return days[d.getDay()];
  } catch {
    return "";
  }
}
