import React from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  Clock,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react';
import { HomeworkItem, PriorityLevel } from '../types/homework';
import { formatCountdownText, formatThaiDateTimeLabel } from '../utils/dateFormat';

interface HomeworkListItemProps {
  item: HomeworkItem;
  nowMs: number;
  onToggleComplete: (id: string) => void;
  onEdit: (item: HomeworkItem) => void;
  onDelete: (id: string) => void;
  onSnooze: (id: string, minutes: number) => void;
  onStartFocus: (id: string) => void;
}

const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  [PriorityLevel.URGENT]: 'เร่งด่วน',
  [PriorityLevel.NORMAL]: 'ปกติ',
  [PriorityLevel.LIGHT]: 'เบาๆ',
};

export const HomeworkListItem: React.FC<HomeworkListItemProps> = ({
  item,
  nowMs,
  onToggleComplete,
  onEdit,
  onDelete,
  onSnooze,
  onStartFocus,
}) => {
  const countdown = formatCountdownText(item.dueAt, nowMs);
  const effectiveRemindAt = item.snoozedUntil || item.remindAt;

  return (
    <article className="px-5 py-4 hover:bg-slate-50/70 transition-colors">
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          onClick={() => onToggleComplete(item.id)}
          aria-label={item.completed ? `ยกเลิกการทำเสร็จ: ${item.title}` : `ทำเสร็จแล้ว: ${item.title}`}
          className={`min-h-[44px] min-w-[44px] -ml-2 -mt-1.5 flex items-center justify-center rounded-lg transition-colors shrink-0 ${
            item.completed ? 'text-emerald-600' : 'text-slate-400 hover:text-blue-600'
          }`}
        >
          <span
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
              item.completed
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : countdown.isOverdue
                  ? 'border-red-400 bg-white'
                  : 'border-slate-300 bg-white'
            }`}
          >
            {item.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
          </span>
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3
              className={`text-base font-medium leading-snug ${
                item.completed ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {item.title}
            </h3>

            {item.completed ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
                <Check className="w-3.5 h-3.5" />
                <span>เสร็จแล้ว</span>
              </span>
            ) : (
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium font-mono-tabular whitespace-nowrap shrink-0 ${
                  countdown.isOverdue
                    ? 'text-red-600'
                    : countdown.isUrgentSoon
                      ? 'text-amber-700'
                      : 'text-slate-600'
                }`}
              >
                {countdown.isOverdue ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                <span>{countdown.label}</span>
              </span>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{item.subject}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">กำหนดส่ง {formatThaiDateTimeLabel(item.dueAt)}</span>
            {effectiveRemindAt && !item.completed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-blue-700 tabular-nums">
                  <Bell className="w-3 h-3" />
                  <span>
                    {item.snoozedUntil ? 'เลื่อนเตือน' : 'เตือน'} {formatThaiDateTimeLabel(effectiveRemindAt)}
                  </span>
                </span>
              </>
            )}
            {item.priority === PriorityLevel.URGENT && !item.completed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-red-600">{PRIORITY_LABELS[item.priority]}</span>
              </>
            )}
          </div>

          {item.note && (
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.note}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {!item.completed && (
              <>
                <button
                  type="button"
                  onClick={() => onStartFocus(item.id)}
                  className="min-h-[36px] px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>จับเวลาทำ</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSnooze(item.id, 15)}
                  className="min-h-[36px] px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>เตือนอีก 15 น.</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onEdit(item)}
              className="min-h-[36px] px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>แก้ไข</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="min-h-[36px] px-2.5 py-1 text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>ลบ</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
