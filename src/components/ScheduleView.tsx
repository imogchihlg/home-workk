import React from 'react';
import { Calendar, Plus } from 'lucide-react';
import { HomeworkItem } from '../types/homework';
import { HomeworkListItem } from './HomeworkListItem';
import { isSameDay } from '../utils/dateFormat';

interface ScheduleViewProps {
  items: HomeworkItem[];
  nowMs: number;
  onToggleComplete: (id: string) => void;
  onEdit: (item: HomeworkItem) => void;
  onDelete: (id: string) => void;
  onSnooze: (id: string, minutes: number) => void;
  onStartFocus: (id: string) => void;
  onOpenAdd: () => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  items,
  nowMs,
  onToggleComplete,
  onEdit,
  onDelete,
  onSnooze,
  onStartFocus,
  onOpenAdd,
}) => {
  const now = new Date(nowMs);
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const nextWeekEnd = new Date(now);
  nextWeekEnd.setDate(now.getDate() + 7);
  nextWeekEnd.setHours(23, 59, 59, 999);

  const pending = items
    .filter((i) => !i.completed)
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

  const groups: { key: string; title: string; subtitle: string; list: HomeworkItem[] }[] = [
    { key: 'overdue', title: 'เลยกำหนดส่งแล้ว', subtitle: 'ควรรีบทำและส่งให้เร็วที่สุด', list: [] },
    { key: 'today', title: 'กำหนดส่งวันนี้', subtitle: 'งานที่ต้องส่งภายในวันนี้', list: [] },
    { key: 'tomorrow', title: 'กำหนดส่งพรุ่งนี้', subtitle: 'เตรียมทำล่วงหน้าคืนนี้', list: [] },
    { key: 'week', title: 'ภายใน 7 วันข้างหน้า', subtitle: 'วางแผนแบ่งเวลาทำล่วงหน้า', list: [] },
    { key: 'later', title: 'กำหนดส่งหลังจากนี้', subtitle: 'งานระยะยาวหรือสัปดาห์ถัดไป', list: [] },
  ];

  for (const item of pending) {
    const due = new Date(item.dueAt);
    if (due.getTime() < nowMs) {
      groups[0].list.push(item);
    } else if (isSameDay(due, now)) {
      groups[1].list.push(item);
    } else if (isSameDay(due, tomorrow)) {
      groups[2].list.push(item);
    } else if (due.getTime() <= nextWeekEnd.getTime()) {
      groups[3].list.push(item);
    } else {
      groups[4].list.push(item);
    }
  }

  const activeGroups = groups.filter((g) => g.list.length > 0);

  if (activeGroups.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
        <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <Calendar className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900">ไม่มีตารางส่งการบ้านค้างอยู่</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          คุณทำการบ้านที่บันทึกไว้ครบทั้งหมดแล้ว หากครูสั่งงานใหม่สามารถกดเพิ่มรายการเพื่อตั้งเวลาเตือนได้ทันที
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onOpenAdd}
            className="min-h-[44px] px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มการบ้านใหม่</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {activeGroups.map((group) => (
        <section key={group.key} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-baseline justify-between gap-4 bg-slate-50/50">
            <div>
              <h2
                className={`text-sm font-semibold ${
                  group.key === 'overdue' ? 'text-red-700' : 'text-slate-900'
                }`}
              >
                {group.title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{group.subtitle}</p>
            </div>
            <span className="text-xs font-medium font-mono-tabular text-slate-600 whitespace-nowrap">
              {group.list.length} รายการ
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {group.list.map((item) => (
              <HomeworkListItem
                key={item.id}
                item={item}
                nowMs={nowMs}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
                onSnooze={onSnooze}
                onStartFocus={onStartFocus}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
