import { ReminderPreset } from '../types/homework';

const thaiDateFormatter = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
});

const thaiWeekdayFormatter = new Intl.DateTimeFormat('th-TH', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const thaiTimeFormatter = new Intl.DateTimeFormat('th-TH', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function toLocalDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toLocalTimeInputValue(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${min}`;
}

export function combineLocalDateTime(dateStr: string, timeStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
  return dt.toISOString();
}

export function computeRemindAtFromPreset(dueIso: string, preset: ReminderPreset): string | null {
  if (preset === ReminderPreset.NONE) return null;
  const dueMs = new Date(dueIso).getTime();
  if (Number.isNaN(dueMs)) return null;

  const offsets: Record<Exclude<ReminderPreset, ReminderPreset.CUSTOM | ReminderPreset.NONE>, number> = {
    [ReminderPreset.MIN_15]: 15 * 60 * 1000,
    [ReminderPreset.HOUR_1]: 60 * 60 * 1000,
    [ReminderPreset.HOUR_3]: 3 * 60 * 60 * 1000,
    [ReminderPreset.DAY_1]: 24 * 60 * 60 * 1000,
  };

  if (preset === ReminderPreset.CUSTOM) {
    return new Date(dueMs - 60 * 60 * 1000).toISOString();
  }

  return new Date(dueMs - offsets[preset]).toISOString();
}

export function formatThaiDateTimeLabel(iso: string, now: Date = new Date()): string {
  const target = new Date(iso);
  if (Number.isNaN(target.getTime())) return '-';

  const timeText = `${thaiTimeFormatter.format(target)} น.`;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (isSameDay(target, now)) {
    return `วันนี้ ${timeText}`;
  }
  if (isSameDay(target, tomorrow)) {
    return `พรุ่งนี้ ${timeText}`;
  }
  if (isSameDay(target, yesterday)) {
    return `เมื่อวาน ${timeText}`;
  }

  return `${thaiDateFormatter.format(target)} ${timeText}`;
}

export function formatThaiWeekdayLabel(date: Date): string {
  return thaiWeekdayFormatter.format(date);
}

export function formatCountdownText(iso: string, nowMs: number): {
  label: string;
  isOverdue: boolean;
  isUrgentSoon: boolean;
} {
  const targetMs = new Date(iso).getTime();
  const diffMs = targetMs - nowMs;

  if (diffMs < 0) {
    const absMin = Math.floor(Math.abs(diffMs) / 60000);
    if (absMin < 60) {
      return { label: `เลยกำหนด ${Math.max(1, absMin)} นาที`, isOverdue: true, isUrgentSoon: true };
    }
    const absHours = Math.floor(absMin / 60);
    if (absHours < 24) {
      return { label: `เลยกำหนด ${absHours} ชม.`, isOverdue: true, isUrgentSoon: true };
    }
    const absDays = Math.floor(absHours / 24);
    return { label: `เลยกำหนด ${absDays} วัน`, isOverdue: true, isUrgentSoon: true };
  }

  const totalMin = Math.floor(diffMs / 60000);
  if (totalMin < 60) {
    return {
      label: `เหลือ ${Math.max(1, totalMin)} นาที`,
      isOverdue: false,
      isUrgentSoon: true,
    };
  }
  const totalHours = Math.floor(totalMin / 60);
  const remMin = totalMin % 60;
  if (totalHours < 24) {
    return {
      label: remMin > 0 ? `เหลือ ${totalHours} ชม. ${remMin} น.` : `เหลือ ${totalHours} ชม.`,
      isOverdue: false,
      isUrgentSoon: totalHours <= 4,
    };
  }
  const totalDays = Math.floor(totalHours / 24);
  return {
    label: `เหลือ ${totalDays} วัน`,
    isOverdue: false,
    isUrgentSoon: false,
  };
}
