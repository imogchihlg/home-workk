export const SUBJECTS = [
  'คณิตศาสตร์',
  'วิทยาศาสตร์',
  'ภาษาไทย',
  'ภาษาอังกฤษ',
  'สังคมศึกษา',
  'คอมพิวเตอร์',
  'ศิลปะและอื่นๆ',
] as const;

export type SubjectName = (typeof SUBJECTS)[number];

export enum PriorityLevel {
  URGENT = 'urgent',
  NORMAL = 'normal',
  LIGHT = 'light',
}

export enum ReminderPreset {
  MIN_15 = '15m',
  HOUR_1 = '1h',
  HOUR_3 = '3h',
  DAY_1 = '1d',
  CUSTOM = 'custom',
  NONE = 'none',
}

export type SoundTone = 'bell' | 'chime' | 'pulse';

export type ActiveTab = 'today' | 'all' | 'schedule' | 'settings';

export type StatusFilter = 'pending' | 'overdue' | 'today' | 'completed' | 'all';

export interface HomeworkItem {
  id: string;
  title: string;
  subject: SubjectName;
  note: string;
  dueAt: string; // ISO string
  remindAt: string | null; // ISO string or null
  reminderPreset: ReminderPreset;
  priority: PriorityLevel;
  completed: boolean;
  completedAt: string | null;
  notifiedAt: string | null;
  snoozedUntil: string | null;
  createdAt: string;
}

export interface ReminderSettings {
  soundEnabled: boolean;
  soundTone: SoundTone;
  browserNotifications: boolean;
  dailyCheckInEnabled: boolean;
  dailyCheckInTime: string; // HH:mm
  lastDailyCheckInDate: string | null; // YYYY-MM-DD
}
