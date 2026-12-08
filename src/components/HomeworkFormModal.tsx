import React, { useEffect, useState } from 'react';
import { X, BellRing } from 'lucide-react';
import {
  HomeworkItem,
  PriorityLevel,
  ReminderPreset,
  SUBJECTS,
  SubjectName,
} from '../types/homework';
import {
  combineLocalDateTime,
  computeRemindAtFromPreset,
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from '../utils/dateFormat';

interface HomeworkFormModalProps {
  isOpen: boolean;
  editingItem: HomeworkItem | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    subject: SubjectName;
    note: string;
    dueAt: string;
    remindAt: string | null;
    reminderPreset: ReminderPreset;
    priority: PriorityLevel;
  }) => void;
}

const PRESET_OPTIONS: { value: ReminderPreset; label: string }[] = [
  { value: ReminderPreset.MIN_15, label: 'ก่อน 15 นาที' },
  { value: ReminderPreset.HOUR_1, label: 'ก่อน 1 ชม.' },
  { value: ReminderPreset.HOUR_3, label: 'ก่อน 3 ชม.' },
  { value: ReminderPreset.DAY_1, label: 'ก่อน 1 วัน' },
  { value: ReminderPreset.CUSTOM, label: 'กำหนดเวลาเอง' },
  { value: ReminderPreset.NONE, label: 'ไม่เตือน' },
];

const PRIORITY_OPTIONS: { value: PriorityLevel; label: string }[] = [
  { value: PriorityLevel.URGENT, label: 'เร่งด่วน' },
  { value: PriorityLevel.NORMAL, label: 'ปกติ' },
  { value: PriorityLevel.LIGHT, label: 'เบาๆ' },
];

export const HomeworkFormModal: React.FC<HomeworkFormModalProps> = ({
  isOpen,
  editingItem,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectName>('คณิตศาสตร์');
  const [note, setNote] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('20:00');
  const [reminderPreset, setReminderPreset] = useState<ReminderPreset>(ReminderPreset.HOUR_1);
  const [customRemindDate, setCustomRemindDate] = useState('');
  const [customRemindTime, setCustomRemindTime] = useState('18:00');
  const [priority, setPriority] = useState<PriorityLevel>(PriorityLevel.NORMAL);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (editingItem) {
      const due = new Date(editingItem.dueAt);
      setTitle(editingItem.title);
      setSubject(editingItem.subject);
      setNote(editingItem.note);
      setDueDate(toLocalDateInputValue(due));
      setDueTime(toLocalTimeInputValue(due));
      setReminderPreset(editingItem.reminderPreset);
      setPriority(editingItem.priority);
      if (editingItem.remindAt) {
        const r = new Date(editingItem.remindAt);
        setCustomRemindDate(toLocalDateInputValue(r));
        setCustomRemindTime(toLocalTimeInputValue(r));
      } else {
        setCustomRemindDate(toLocalDateInputValue(due));
        setCustomRemindTime('18:00');
      }
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setTitle('');
      setSubject('คณิตศาสตร์');
      setNote('');
      setDueDate(toLocalDateInputValue(tomorrow));
      setDueTime('08:30');
      setReminderPreset(ReminderPreset.HOUR_1);
      setCustomRemindDate(toLocalDateInputValue(new Date()));
      setCustomRemindTime('18:30');
      setPriority(PriorityLevel.NORMAL);
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMsg('กรุณาระบุชื่อการบ้านหรืองานที่ต้องส่ง');
      return;
    }
    if (!dueDate || !dueTime) {
      setErrorMsg('กรุณาเลือกวันและเวลาที่ต้องส่ง');
      return;
    }

    const dueIso = combineLocalDateTime(dueDate, dueTime);
    let remindIso: string | null = null;

    if (reminderPreset === ReminderPreset.CUSTOM) {
      if (!customRemindDate || !customRemindTime) {
        setErrorMsg('กรุณาเลือกวันและเวลาที่ต้องการให้แจ้งเตือน');
        return;
      }
      remindIso = combineLocalDateTime(customRemindDate, customRemindTime);
    } else {
      remindIso = computeRemindAtFromPreset(dueIso, reminderPreset);
    }

    onSave({
      id: editingItem?.id,
      title: trimmedTitle,
      subject,
      note: note.trim(),
      dueAt: dueIso,
      remindAt: remindIso,
      reminderPreset,
      priority,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="homework-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 id="homework-modal-title" className="text-lg font-semibold text-slate-900">
            {editingItem ? 'แก้ไขรายการการบ้าน' : 'เพิ่มการบ้านใหม่'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700" role="alert">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="hw-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              ชื่องาน / การบ้าน
            </label>
            <input
              id="hw-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น แบบฝึกหัดคณิตศาสตร์ หน้า 42 ข้อ 1-10"
              maxLength={140}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="hw-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                รายวิชา
              </label>
              <select
                id="hw-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectName)}
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              >
                {SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700 mb-1.5">ระดับความสำคัญ</span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {PRIORITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPriority(opt.value)}
                    className={`min-h-[36px] px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      priority === opt.value
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="hw-due-date" className="block text-sm font-medium text-slate-700 mb-1.5">
                วันที่ต้องส่ง
              </label>
              <input
                id="hw-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
            <div>
              <label htmlFor="hw-due-time" className="block text-sm font-medium text-slate-700 mb-1.5">
                เวลาส่ง
              </label>
              <input
                id="hw-due-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <BellRing className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-slate-700">ตั้งเวลาเตือนกันลืม</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setReminderPreset(opt.value)}
                  className={`min-h-[40px] px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    reminderPreset === opt.value
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {reminderPreset === ReminderPreset.CUSTOM && (
              <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-100">
                <div>
                  <label htmlFor="hw-remind-date" className="block text-xs font-medium text-slate-600 mb-1">
                    วันที่ให้แจ้งเตือน
                  </label>
                  <input
                    id="hw-remind-date"
                    type="date"
                    value={customRemindDate}
                    onChange={(e) => setCustomRemindDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="hw-remind-time" className="block text-xs font-medium text-slate-600 mb-1">
                    เวลาให้แจ้งเตือน
                  </label>
                  <input
                    id="hw-remind-time"
                    type="time"
                    value={customRemindTime}
                    onChange={(e) => setCustomRemindTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="hw-note" className="block text-sm font-medium text-slate-700 mb-1.5">
              รายละเอียดเพิ่มเติม (ถ้ามี)
            </label>
            <textarea
              id="hw-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              maxLength={300}
              placeholder="เช่น ส่งใน Classroom, เตรียมอุปกรณ์วาดรูป"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกการบ้าน'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
