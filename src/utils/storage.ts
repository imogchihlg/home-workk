import { HomeworkItem, PriorityLevel, ReminderPreset, ReminderSettings } from '../types/homework';

const HOMEWORK_KEY = 'mailuemsong_homework_v1';
const SETTINGS_KEY = 'mailuemsong_settings_v1';
const SEEDED_KEY = 'mailuemsong_seeded_v1';

export const DEFAULT_SETTINGS: ReminderSettings = {
  soundEnabled: true,
  soundTone: 'bell',
  browserNotifications: false,
  dailyCheckInEnabled: true,
  dailyCheckInTime: '18:30',
  lastDailyCheckInDate: null,
};

export function createSampleHomework(now: Date = new Date()): HomeworkItem[] {
  const todayEvening = new Date(now);
  todayEvening.setHours(20, 0, 0, 0);
  if (todayEvening.getTime() < now.getTime() + 30 * 60 * 1000) {
    todayEvening.setTime(now.getTime() + 2 * 60 * 60 * 1000);
  }

  const remindSoon = new Date(now.getTime() + 45 * 60 * 1000);

  const tomorrowMorning = new Date(now);
  tomorrowMorning.setDate(now.getDate() + 1);
  tomorrowMorning.setHours(8, 30, 0, 0);

  const tomorrowRemind = new Date(now);
  tomorrowRemind.setHours(19, 0, 0, 0);
  if (tomorrowRemind.getTime() <= now.getTime()) {
    tomorrowRemind.setDate(tomorrowRemind.getDate() + 1);
  }

  const inThreeDays = new Date(now);
  inThreeDays.setDate(now.getDate() + 3);
  inThreeDays.setHours(16, 0, 0, 0);

  const remindInTwoDays = new Date(inThreeDays.getTime() - 24 * 60 * 60 * 1000);

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  yesterday.setHours(17, 0, 0, 0);

  return [
    {
      id: 'sample-math-1',
      title: 'แบบฝึกหัดคณิตศาสตร์ บทที่ 4 หน้า 42 ข้อ 1–10',
      subject: 'คณิตศาสตร์',
      note: 'แสดงวิธีทำลงสมุดให้ครบทุกข้อ ครูเก็บคะแนนต้นคาบ',
      dueAt: todayEvening.toISOString(),
      remindAt: remindSoon.toISOString(),
      reminderPreset: ReminderPreset.CUSTOM,
      priority: PriorityLevel.URGENT,
      completed: false,
      completedAt: null,
      notifiedAt: null,
      snoozedUntil: null,
      createdAt: now.toISOString(),
    },
    {
      id: 'sample-eng-2',
      title: 'เขียนเรียงความภาษาอังกฤษ My Dream Career (150 คำ)',
      subject: 'ภาษาอังกฤษ',
      note: 'ส่งไฟล์ PDF ในระบบห้องเรียนออนไลน์ ก่อนคาบเช้า',
      dueAt: tomorrowMorning.toISOString(),
      remindAt: tomorrowRemind.toISOString(),
      reminderPreset: ReminderPreset.CUSTOM,
      priority: PriorityLevel.NORMAL,
      completed: false,
      completedAt: null,
      notifiedAt: null,
      snoozedUntil: null,
      createdAt: now.toISOString(),
    },
    {
      id: 'sample-sci-3',
      title: 'สรุปผลการทดลองเรื่องวงจรไฟฟ้าและวาดแผนภาพ',
      subject: 'วิทยาศาสตร์',
      note: 'แนบตารางบันทึกค่ากระแสไฟฟ้าที่ได้จากห้องแล็บ',
      dueAt: inThreeDays.toISOString(),
      remindAt: remindInTwoDays.toISOString(),
      reminderPreset: ReminderPreset.DAY_1,
      priority: PriorityLevel.NORMAL,
      completed: false,
      completedAt: null,
      notifiedAt: null,
      snoozedUntil: null,
      createdAt: now.toISOString(),
    },
    {
      id: 'sample-thai-4',
      title: 'คัดลายมือและวิเคราะห์ข้อคิดจากบทประพันธ์',
      subject: 'ภาษาไทย',
      note: 'ส่งเรียบร้อยแล้วในคาบเรียน',
      dueAt: yesterday.toISOString(),
      remindAt: null,
      reminderPreset: ReminderPreset.NONE,
      priority: PriorityLevel.LIGHT,
      completed: true,
      completedAt: yesterday.toISOString(),
      notifiedAt: null,
      snoozedUntil: null,
      createdAt: yesterday.toISOString(),
    },
  ];
}

export function loadHomeworkList(): HomeworkItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HOMEWORK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    const alreadySeeded = window.localStorage.getItem(SEEDED_KEY);
    if (!alreadySeeded) {
      const initial = createSampleHomework();
      window.localStorage.setItem(HOMEWORK_KEY, JSON.stringify(initial));
      window.localStorage.setItem(SEEDED_KEY, '1');
      return initial;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveHomeworkList(items: HomeworkItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HOMEWORK_KEY, JSON.stringify(items));
    window.localStorage.setItem(SEEDED_KEY, '1');
  } catch {
    // ignore quota errors gracefully
  }
}

export function loadReminderSettings(): ReminderSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveReminderSettings(settings: ReminderSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}
