import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Settings,
  Sparkles,
  Undo2,
} from 'lucide-react';
import {
  ActiveTab,
  HomeworkItem,
  PriorityLevel,
  ReminderPreset,
  ReminderSettings,
  SUBJECTS,
  StatusFilter,
  SubjectName,
} from './types/homework';
import {
  createSampleHomework,
  loadHomeworkList,
  loadReminderSettings,
  saveHomeworkList,
  saveReminderSettings,
} from './utils/storage';
import {
  formatCountdownText,
  formatThaiDateTimeLabel,
  formatThaiWeekdayLabel,
  isSameDay,
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from './utils/dateFormat';
import { playReminderSound, sendBrowserNotification } from './utils/sound';
import { HomeworkListItem } from './components/HomeworkListItem';
import { HomeworkFormModal } from './components/HomeworkFormModal';
import { ActiveReminderAlert, ReminderAlertModal } from './components/ReminderAlertModal';
import { FocusTimerCard } from './components/FocusTimerCard';
import { ScheduleView } from './components/ScheduleView';
import { SettingsView } from './components/SettingsView';
import { PWAInstallButton } from './components/PWAInstallSection';
import { OfflineIndicator } from './components/OfflineIndicator';
import { usePWAInstall } from './hooks/usePWAInstall';

const NAV_TABS: { id: ActiveTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'today', label: 'ภาพรวมวันนี้', shortLabel: 'วันนี้', icon: BookOpen },
  { id: 'all', label: 'งานทั้งหมด', shortLabel: 'ทั้งหมด', icon: CheckCircle2 },
  { id: 'schedule', label: 'ตารางส่งงาน', shortLabel: 'ตารางส่ง', icon: Calendar },
  { id: 'settings', label: 'ตั้งค่าเตือน', shortLabel: 'ตั้งค่า', icon: Settings },
];

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'pending', label: 'ค้างส่ง' },
  { id: 'overdue', label: 'เลยกำหนด' },
  { id: 'today', label: 'ส่งวันนี้' },
  { id: 'completed', label: 'เสร็จแล้ว' },
  { id: 'all', label: 'ทั้งหมด' },
];

export default function App() {
  const [homeworkList, setHomeworkList] = useState<HomeworkItem[]>(() => loadHomeworkList());
  const [settings, setSettings] = useState<ReminderSettings>(() => loadReminderSettings());
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending');
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<HomeworkItem | null>(null);
  const [activeAlert, setActiveAlert] = useState<ActiveReminderAlert | null>(null);

  const [focusHomeworkId, setFocusHomeworkId] = useState<string | null>(null);
  const [focusAutoStartTrigger, setFocusAutoStartTrigger] = useState<number>(0);
  const { isInstalled } = usePWAInstall();

  const [undoState, setUndoState] = useState<{
    message: string;
    previousList: HomeworkItem[];
  } | null>(null);

  // Sync homework & settings to localStorage
  useEffect(() => {
    saveHomeworkList(homeworkList);
  }, [homeworkList]);

  useEffect(() => {
    saveReminderSettings(settings);
  }, [settings]);

  // Real-time clock & reminder check loop (every 10 seconds)
  useEffect(() => {
    const tick = () => {
      const currentMs = Date.now();
      setNowMs(currentMs);
    };
    const timer = window.setInterval(tick, 10000);
    return () => window.clearInterval(timer);
  }, []);

  // Trigger due reminders & daily check-in when time arrives
  useEffect(() => {
    if (activeAlert) return;

    const nowDate = new Date(nowMs);

    // 1. Check homework-specific reminder or snooze
    const dueHomework = homeworkList.find((item) => {
      if (item.completed) return false;
      if (item.snoozedUntil) {
        return new Date(item.snoozedUntil).getTime() <= nowMs;
      }
      if (item.remindAt && !item.notifiedAt) {
        return new Date(item.remindAt).getTime() <= nowMs;
      }
      return false;
    });

    if (dueHomework) {
      const triggeredAt = new Date(nowMs).toISOString();
      setHomeworkList((prev) =>
        prev.map((hw) =>
          hw.id === dueHomework.id
            ? { ...hw, notifiedAt: triggeredAt, snoozedUntil: null }
            : hw
        )
      );
      setActiveAlert({ type: 'homework', homework: dueHomework });
      if (settings.soundEnabled) {
        playReminderSound(settings.soundTone);
      }
      if (settings.browserNotifications) {
        sendBrowserNotification(
          `ถึงเวลาทำการบ้าน: ${dueHomework.title}`,
          `${dueHomework.subject} · กำหนดส่ง ${formatThaiDateTimeLabel(dueHomework.dueAt, nowDate)}`
        );
      }
      return;
    }

    // 2. Check daily check-in reminder
    if (settings.dailyCheckInEnabled) {
      const todayDateStr = toLocalDateInputValue(nowDate);
      const currentHHMM = toLocalTimeInputValue(nowDate);
      const pendingCount = homeworkList.filter((i) => !i.completed).length;

      if (
        pendingCount > 0 &&
        settings.lastDailyCheckInDate !== todayDateStr &&
        currentHHMM >= settings.dailyCheckInTime
      ) {
        setSettings((prev) => ({ ...prev, lastDailyCheckInDate: todayDateStr }));
        setActiveAlert({ type: 'daily-checkin', pendingCount });
        if (settings.soundEnabled) {
          playReminderSound(settings.soundTone);
        }
        if (settings.browserNotifications) {
          sendBrowserNotification(
            'ถึงเวลาเช็กการบ้านประจำวันแล้ว',
            `คุณมีการบ้านที่ยังไม่เสร็จ ${pendingCount} รายการ`
          );
        }
      }
    }
  }, [nowMs, homeworkList, settings, activeAlert]);

  // Auto-hide undo toast after 6 seconds
  useEffect(() => {
    if (!undoState) return;
    const t = window.setTimeout(() => setUndoState(null), 6000);
    return () => window.clearTimeout(t);
  }, [undoState]);

  const nowDate = useMemo(() => new Date(nowMs), [nowMs]);

  const stats = useMemo(() => {
    let overdue = 0;
    let dueToday = 0;
    let pending = 0;
    let completed = 0;

    for (const item of homeworkList) {
      if (item.completed) {
        completed++;
        continue;
      }
      pending++;
      const due = new Date(item.dueAt);
      if (due.getTime() < nowMs) {
        overdue++;
      }
      if (isSameDay(due, nowDate)) {
        dueToday++;
      }
    }

    return { overdue, dueToday, pending, completed };
  }, [homeworkList, nowMs, nowDate]);

  const pendingItems = useMemo(
    () =>
      homeworkList
        .filter((i) => !i.completed)
        .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()),
    [homeworkList]
  );

  const nextReminderItem = useMemo(() => {
    const withReminder = pendingItems
      .filter((item) => {
        const effective = item.snoozedUntil || item.remindAt;
        return effective !== null && new Date(effective).getTime() > nowMs;
      })
      .sort((a, b) => {
        const tA = new Date(a.snoozedUntil || a.remindAt || '').getTime();
        const tB = new Date(b.snoozedUntil || b.remindAt || '').getTime();
        return tA - tB;
      });
    return withReminder[0] ?? null;
  }, [pendingItems, nowMs]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = homeworkList.filter((item) => {
      if (activeTab === 'today') {
        if (item.completed) return false;
        const due = new Date(item.dueAt);
        const isOverdue = due.getTime() < nowMs;
        const isDueToday = isSameDay(due, nowDate);
        const isUrgent = item.priority === PriorityLevel.URGENT;
        const remindToday =
          item.remindAt !== null && isSameDay(new Date(item.remindAt), nowDate);
        if (!isOverdue && !isDueToday && !isUrgent && !remindToday) {
          return false;
        }
      } else if (activeTab === 'all') {
        if (statusFilter === 'pending' && item.completed) return false;
        if (statusFilter === 'completed' && !item.completed) return false;
        if (statusFilter === 'overdue') {
          if (item.completed || new Date(item.dueAt).getTime() >= nowMs) return false;
        }
        if (statusFilter === 'today') {
          if (item.completed || !isSameDay(new Date(item.dueAt), nowDate)) return false;
        }
      }

      if (subjectFilter !== 'ALL' && item.subject !== subjectFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.subject} ${item.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    });
  }, [homeworkList, activeTab, statusFilter, subjectFilter, searchQuery, nowMs, nowDate]);

  const handleSaveHomework = useCallback(
    (data: {
      id?: string;
      title: string;
      subject: SubjectName;
      note: string;
      dueAt: string;
      remindAt: string | null;
      reminderPreset: ReminderPreset;
      priority: PriorityLevel;
    }) => {
      if (data.id) {
        setHomeworkList((prev) =>
          prev.map((item) =>
            item.id === data.id
              ? {
                  ...item,
                  title: data.title,
                  subject: data.subject,
                  note: data.note,
                  dueAt: data.dueAt,
                  remindAt: data.remindAt,
                  reminderPreset: data.reminderPreset,
                  priority: data.priority,
                  notifiedAt: null,
                  snoozedUntil: null,
                }
              : item
          )
        );
      } else {
        const newItem: HomeworkItem = {
          id: `hw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: data.title,
          subject: data.subject,
          note: data.note,
          dueAt: data.dueAt,
          remindAt: data.remindAt,
          reminderPreset: data.reminderPreset,
          priority: data.priority,
          completed: false,
          completedAt: null,
          notifiedAt: null,
          snoozedUntil: null,
          createdAt: new Date().toISOString(),
        };
        setHomeworkList((prev) => [newItem, ...prev]);
      }
    },
    []
  );

  const handleToggleComplete = useCallback(
    (id: string) => {
      setHomeworkList((prev) => {
        const target = prev.find((i) => i.id === id);
        if (!target) return prev;
        const nextCompleted = !target.completed;
        if (nextCompleted) {
          setUndoState({
            message: `ทำเสร็จแล้ว: ${target.title}`,
            previousList: prev,
          });
        }
        return prev.map((item) =>
          item.id === id
            ? {
                ...item,
                completed: nextCompleted,
                completedAt: nextCompleted ? new Date().toISOString() : null,
              }
            : item
        );
      });
    },
    []
  );

  const handleDeleteHomework = useCallback((id: string) => {
    setHomeworkList((prev) => {
      const target = prev.find((i) => i.id === id);
      if (!target) return prev;
      setUndoState({
        message: `ลบรายการ "${target.title}" แล้ว`,
        previousList: prev,
      });
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const handleSnoozeHomework = useCallback((id: string, minutes: number) => {
    const nextIso = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    setHomeworkList((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, snoozedUntil: nextIso, notifiedAt: null }
          : item
      )
    );
  }, []);

  const handleStartFocus = useCallback((id: string) => {
    setFocusHomeworkId(id);
    setFocusAutoStartTrigger((prev) => prev + 1);
    if (activeTab === 'schedule' || activeTab === 'settings') {
      setActiveTab('today');
    }
  }, [activeTab]);

  const handleUpdateSettings = useCallback((patch: Partial<ReminderSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleTestAlert = useCallback(() => {
    if (settings.soundEnabled) {
      playReminderSound(settings.soundTone);
    }
    const sample = pendingItems[0] ?? {
      id: 'preview-test',
      title: 'ตัวอย่างการแจ้งเตือนทำการบ้าน (ทดสอบ)',
      subject: 'คณิตศาสตร์' as SubjectName,
      note: 'ระบบเตือนพร้อมเสียงและปุ่มเลื่อนเตือนทำงานปกติ',
      dueAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      remindAt: new Date().toISOString(),
      reminderPreset: ReminderPreset.HOUR_1,
      priority: PriorityLevel.URGENT,
      completed: false,
      completedAt: null,
      notifiedAt: null,
      snoozedUntil: null,
      createdAt: new Date().toISOString(),
    };
    setActiveAlert({ type: 'homework', homework: sample });
  }, [pendingItems, settings.soundEnabled, settings.soundTone]);

  const handleClearCompleted = useCallback(() => {
    setHomeworkList((prev) => {
      setUndoState({
        message: 'ล้างรายการที่ทำเสร็จแล้วทั้งหมด',
        previousList: prev,
      });
      return prev.filter((item) => !item.completed);
    });
  }, []);

  const handleLoadSamples = useCallback(() => {
    const samples = createSampleHomework(new Date());
    setHomeworkList((prev) => {
      const existingIds = new Set(prev.map((i) => i.id));
      const fresh = samples.filter((s) => !existingIds.has(s.id));
      if (fresh.length === 0) {
        return samples.map((s) => ({
          ...s,
          id: `${s.id}-${Date.now()}`,
        }));
      }
      return [...fresh, ...prev];
    });
    setActiveTab('today');
  }, []);

  const nextReminderText = nextReminderItem
    ? formatCountdownText(nextReminderItem.snoozedUntil || nextReminderItem.remindAt || '', nowMs).label
    : null;

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900 pb-24 md:pb-12">
      {/* Top Bar Contract: 3-zone, 1-row */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('today');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            ไม่ลืมส่ง
          </a>

          <nav className="hidden md:flex items-center gap-6" aria-label="เมนูหลัก">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-blue-600 border-blue-600'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setIsFormOpen(true);
              }}
              className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มการบ้าน</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* Page Heading + Date Context */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {formatThaiWeekdayLabel(nowDate)} <span aria-hidden="true">·</span> เวลา {toLocalTimeInputValue(nowDate)} น.
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
              {activeTab === 'today' && 'โฟกัสการบ้านวันนี้และงานใกล้ส่ง'}
              {activeTab === 'all' && 'รายการการบ้านทั้งหมด'}
              {activeTab === 'schedule' && 'ตารางกำหนดส่งเรียงตามวัน'}
              {activeTab === 'settings' && 'ตั้งค่าการแจ้งเตือนและเสียง'}
            </h1>
          </div>

          {activeTab !== 'settings' && stats.overdue > 0 && (
            <div className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3.5 py-2 rounded-lg">
              <span>มีงานเลยกำหนด {stats.overdue} รายการที่ต้องรีบเคลียร์</span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  setStatusFilter('overdue');
                }}
                className="underline font-semibold hover:text-red-900 whitespace-nowrap"
              >
                ดูรายการ
              </button>
            </div>
          )}
        </div>

        {/* Metrics Strip (Full-Width Row) */}
        {activeTab !== 'settings' && (
          <section aria-label="สรุปสถานะการบ้าน" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
              <p className="text-xs font-medium text-slate-500">เลยกำหนดส่ง</p>
              <p
                className={`text-2xl font-bold font-mono-tabular mt-1 ${
                  stats.overdue > 0 ? 'text-red-600' : 'text-slate-900'
                }`}
              >
                {stats.overdue}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {stats.overdue > 0 ? 'ควรทำเป็นอันดับแรก' : 'ไม่มีงานค้างส่งช้า'}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
              <p className="text-xs font-medium text-slate-500">ส่งภายในวันนี้</p>
              <p
                className={`text-2xl font-bold font-mono-tabular mt-1 ${
                  stats.dueToday > 0 ? 'text-amber-600' : 'text-slate-900'
                }`}
              >
                {stats.dueToday}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">รายการที่ครบกำหนดวันนี้</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
              <p className="text-xs font-medium text-slate-500">กำลังค้างทำทั้งหมด</p>
              <p className="text-2xl font-bold font-mono-tabular text-slate-900 mt-1">
                {stats.pending}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">งานที่ยังไม่ทำเครื่องหมายเสร็จ</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
              <p className="text-xs font-medium text-slate-500">ทำเสร็จแล้ว</p>
              <p className="text-2xl font-bold font-mono-tabular text-emerald-700 mt-1">
                {stats.completed}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">รายการที่บันทึกว่าเรียบร้อย</p>
            </div>
          </section>
        )}

        {/* Active View Content */}
        {activeTab === 'settings' ? (
          <SettingsView
            settings={settings}
            completedCount={stats.completed}
            onUpdateSettings={handleUpdateSettings}
            onTestAlert={handleTestAlert}
            onClearCompleted={handleClearCompleted}
            onLoadSamples={handleLoadSamples}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left / Main Column */}
            <div className="lg:col-span-8 space-y-4">
              {activeTab === 'schedule' ? (
                <ScheduleView
                  items={homeworkList}
                  nowMs={nowMs}
                  onToggleComplete={handleToggleComplete}
                  onEdit={(item) => {
                    setEditingItem(item);
                    setIsFormOpen(true);
                  }}
                  onDelete={handleDeleteHomework}
                  onSnooze={handleSnoozeHomework}
                  onStartFocus={handleStartFocus}
                  onOpenAdd={() => {
                    setEditingItem(null);
                    setIsFormOpen(true);
                  }}
                />
              ) : (
                <>
                  {/* Filter & Search Toolbar */}
                  <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="ค้นหาชื่อการบ้าน, วิชา หรือโน้ต..."
                          aria-label="ค้นหาการบ้าน"
                          className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                        />
                      </div>

                      <select
                        value={subjectFilter}
                        onChange={(e) => setSubjectFilter(e.target.value)}
                        aria-label="กรองตามรายวิชา"
                        className="px-3 py-2 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="ALL">ทุกวิชา</option>
                        {SUBJECTS.map((subj) => (
                          <option key={subj} value={subj}>
                            {subj}
                          </option>
                        ))}
                      </select>
                    </div>

                    {activeTab === 'all' && (
                      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                        {STATUS_FILTERS.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setStatusFilter(f.id)}
                            className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                              statusFilter === f.id
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Homework List Surface */}
                  <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-4">
                      <h2 className="text-sm font-semibold text-slate-900">
                        {activeTab === 'today' ? 'รายการที่ต้องดูแลตอนนี้' : 'รายการการบ้าน'}
                      </h2>
                      <span className="text-xs font-medium font-mono-tabular text-slate-500">
                        {filteredList.length} รายการ
                      </span>
                    </div>

                    {filteredList.length === 0 ? (
                      <div className="px-6 py-12 text-center space-y-3">
                        <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <h3 className="text-base font-semibold text-slate-900">
                          {homeworkList.length === 0
                            ? 'ยังไม่มีรายการการบ้านในระบบ'
                            : activeTab === 'today'
                              ? 'วันนี้ไม่มีการบ้านด่วนค้างส่งแล้ว'
                              : 'ไม่พบการบ้านตามเงื่อนไขที่เลือก'}
                        </h3>
                        <p className="text-sm text-slate-500 max-w-md mx-auto">
                          {homeworkList.length === 0
                            ? 'เริ่มจดการบ้านชิ้นแรกพร้อมตั้งเวลาเตือน เพื่อไม่ให้ลืมทำก่อนถึงกำหนดส่ง'
                            : 'ลองกดเพิ่มการบ้านใหม่ หรือสลับไปดูหน้า "งานทั้งหมด" เพื่อตรวจสอบงานสัปดาห์หน้า'}
                        </p>
                        <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(null);
                              setIsFormOpen(true);
                            }}
                            className="min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <Plus className="w-4 h-4" />
                            <span>เพิ่มการบ้าน</span>
                          </button>
                          {activeTab === 'today' && stats.pending > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTab('all');
                                setStatusFilter('pending');
                              }}
                              className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                            >
                              ดูงานทั้งหมด ({stats.pending})
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {filteredList.map((item) => (
                          <HomeworkListItem
                            key={item.id}
                            item={item}
                            nowMs={nowMs}
                            onToggleComplete={handleToggleComplete}
                            onEdit={(hw) => {
                              setEditingItem(hw);
                              setIsFormOpen(true);
                            }}
                            onDelete={handleDeleteHomework}
                            onSnooze={handleSnoozeHomework}
                            onStartFocus={handleStartFocus}
                          />
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>

            {/* Right Sidebar */}
            <aside className="lg:col-span-4 space-y-4">
              {/* Next Upcoming Reminder */}
              <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BellRing className="w-4 h-4 text-blue-600" />
                    <h2 className="text-sm font-semibold text-slate-900">การแจ้งเตือนถัดไป</h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleTestAlert}
                    className="text-xs font-medium text-blue-600 hover:text-blue-800 whitespace-nowrap"
                  >
                    ทดสอบเตือน
                  </button>
                </div>

                {nextReminderItem ? (
                  <div className="pt-1 space-y-1.5">
                    <p className="text-sm font-semibold text-slate-900 leading-snug">
                      {nextReminderItem.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {nextReminderItem.subject} <span aria-hidden="true">·</span> เตือนเวลา{' '}
                      <span className="font-mono-tabular text-slate-700">
                        {formatThaiDateTimeLabel(
                          nextReminderItem.snoozedUntil || nextReminderItem.remindAt || '',
                          nowDate
                        )}
                      </span>
                    </p>
                    <p className="text-xs font-medium text-blue-700 font-mono-tabular flex items-center gap-1.5 pt-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>จะแจ้งเตือนในอีก {nextReminderText?.replace('เหลือ ', '')}</span>
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 leading-relaxed">
                    ยังไม่มีเวลาเตือนที่ตั้งไว้ล่วงหน้าในขณะนี้ คุณสามารถตั้งเวลาเตือนตอนเพิ่มหรือแก้ไขการบ้านแต่ละวิชาได้
                  </p>
                )}

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600">
                    เตือนเช็กการบ้านทุกวัน:
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="font-medium font-mono-tabular text-slate-900 hover:text-blue-600 whitespace-nowrap"
                  >
                    {settings.dailyCheckInEnabled ? `${settings.dailyCheckInTime} น.` : 'ปิดอยู่'}
                  </button>
                </div>
              </section>

              {/* Focus Timer Widget */}
              <FocusTimerCard
                pendingItems={pendingItems}
                selectedHomeworkId={focusHomeworkId}
                onSelectHomework={setFocusHomeworkId}
                soundEnabled={settings.soundEnabled}
                soundTone={settings.soundTone}
                autoStartTrigger={focusAutoStartTrigger}
              />

              {/* Compact Install Prompt Card when not running as installed app */}
              {!isInstalled && (
                <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-900">ทำเป็นไอคอนแอปบนมือถือ (ฟรี)</p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    เพิ่มลงหน้าจอโฮมเพื่อเปิดใช้งานได้ทันทีเหมือนแอปทั่วไปและใช้แบบออฟไลน์ได้
                  </p>
                  <PWAInstallButton compact />
                </section>
              )}
            </aside>
          </div>
        )}
      </main>

      <OfflineIndicator />

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="แถบนำทางมือถือ"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 h-16"
      >
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="whitespace-nowrap">{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Undo Toast */}
      {undoState && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 max-w-sm"
        >
          <span className="text-xs sm:text-sm truncate">{undoState.message}</span>
          <button
            type="button"
            onClick={() => {
              setHomeworkList(undoState.previousList);
              setUndoState(null);
            }}
            className="min-h-[36px] px-2.5 py-1 text-xs font-semibold text-blue-300 hover:text-blue-200 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>ย้อนกลับ</span>
          </button>
        </div>
      )}

      {/* Add / Edit Homework Modal */}
      <HomeworkFormModal
        isOpen={isFormOpen}
        editingItem={editingItem}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveHomework}
      />

      {/* Live Reminder Alert Dialog */}
      <ReminderAlertModal
        alert={activeAlert}
        onDismiss={() => setActiveAlert(null)}
        onSnooze={handleSnoozeHomework}
        onComplete={(id) => {
          if (id === 'preview-test') return;
          handleToggleComplete(id);
        }}
        onStartFocus={(id) => {
          if (id === 'preview-test') return;
          handleStartFocus(id);
        }}
      />
    </div>
  );
}
