import React from 'react';
import { BellRing, Check, Clock, Play, X } from 'lucide-react';
import { HomeworkItem } from '../types/homework';
import { formatThaiDateTimeLabel } from '../utils/dateFormat';

export interface ActiveReminderAlert {
  type: 'homework' | 'daily-checkin';
  homework?: HomeworkItem;
  pendingCount?: number;
}

interface ReminderAlertModalProps {
  alert: ActiveReminderAlert | null;
  onDismiss: () => void;
  onSnooze: (id: string, minutes: number) => void;
  onComplete: (id: string) => void;
  onStartFocus: (id: string) => void;
}

export const ReminderAlertModal: React.FC<ReminderAlertModalProps> = ({
  alert,
  onDismiss,
  onSnooze,
  onComplete,
  onStartFocus,
}) => {
  if (!alert) return null;

  if (alert.type === 'daily-checkin') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="daily-alert-title"
      >
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <h2 id="daily-alert-title" className="text-lg font-semibold text-slate-900">
                  ถึงเวลาเช็กการบ้านประจำวันแล้ว
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  ตอนนี้คุณมีการบ้านที่ยังไม่เสร็จ {alert.pendingCount ?? 0} รายการ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="ปิดการแจ้งเตือน"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onDismiss}
              className="min-h-[44px] px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              ไปดูรายการการบ้าน
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hw = alert.homework;
  if (!hw) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="hw-alert-title"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-amber-700">แจ้งเตือนเวลาทำการบ้าน</p>
              <h2 id="hw-alert-title" className="text-lg font-semibold text-slate-900 mt-0.5">
                {hw.title}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {hw.subject} <span aria-hidden="true">·</span> กำหนดส่ง {formatThaiDateTimeLabel(hw.dueAt)}
              </p>
              {hw.note && (
                <p className="text-sm text-slate-500 mt-2">{hw.note}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="ปิดการแจ้งเตือน"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              onStartFocus(hw.id);
              onDismiss();
            }}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            <span>เริ่มทำเลย (25 นาที)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onComplete(hw.id);
              onDismiss();
            }}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            <span>ทำเสร็จแล้ว</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onSnooze(hw.id, 15);
              onDismiss();
            }}
            className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>เลื่อนเตือน 15 นาที</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSnooze(hw.id, 60);
              onDismiss();
            }}
            className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
          >
            เลื่อนเตือน 1 ชม.
          </button>
        </div>
      </div>
    </div>
  );
};
