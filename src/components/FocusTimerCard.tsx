import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { HomeworkItem, SoundTone } from '../types/homework';
import { playReminderSound } from '../utils/sound';

interface FocusTimerCardProps {
  pendingItems: HomeworkItem[];
  selectedHomeworkId: string | null;
  onSelectHomework: (id: string | null) => void;
  soundEnabled: boolean;
  soundTone: SoundTone;
  autoStartTrigger: number;
}

const DURATION_OPTIONS = [15, 25, 45] as const;

export const FocusTimerCard: React.FC<FocusTimerCardProps> = ({
  pendingItems,
  selectedHomeworkId,
  onSelectHomework,
  soundEnabled,
  soundTone,
  autoStartTrigger,
}) => {
  const [durationMinutes, setDurationMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [finishedBanner, setFinishedBanner] = useState<boolean>(false);

  useEffect(() => {
    if (autoStartTrigger > 0) {
      setDurationMinutes(25);
      setSecondsLeft(25 * 60);
      setIsRunning(true);
      setFinishedBanner(false);
    }
  }, [autoStartTrigger]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setFinishedBanner(true);
          if (soundEnabled) {
            playReminderSound(soundTone);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning, soundEnabled, soundTone]);

  const handleSelectDuration = (mins: number) => {
    setIsRunning(false);
    setFinishedBanner(false);
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setFinishedBanner(false);
    setSecondsLeft(durationMinutes * 60);
  };

  const minsText = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsText = String(secondsLeft % 60).padStart(2, '0');
  const activeHomework = pendingItems.find((item) => item.id === selectedHomeworkId) ?? null;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">จับเวลาโฟกัสทำการบ้าน</h2>
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
          {DURATION_OPTIONS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleSelectDuration(m)}
              className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                durationMinutes === m
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m} น.
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="focus-hw-select" className="sr-only">
          เลือกวิชาที่ต้องการโฟกัส
        </label>
        <select
          id="focus-hw-select"
          value={selectedHomeworkId ?? ''}
          onChange={(e) => onSelectHomework(e.target.value || null)}
          className="w-full px-3 py-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 truncate"
        >
          <option value="">เลือกการบ้านที่จะทำรอบนี้ (ไม่บังคับ)</option>
          {pendingItems.map((item) => (
            <option key={item.id} value={item.id}>
              {item.subject}: {item.title}
            </option>
          ))}
        </select>
      </div>

      <div className="py-3 text-center border-y border-slate-100">
        <div className="text-4xl font-semibold tracking-tight font-mono-tabular text-slate-900">
          {minsText}:{secsText}
        </div>
        {activeHomework && (
          <p className="text-xs text-slate-500 mt-1.5 truncate px-2">
            กำลังทำ: {activeHomework.title}
          </p>
        )}
        {finishedBanner && (
          <p className="text-xs font-medium text-emerald-700 mt-1.5">
            ครบเวลาโฟกัสแล้ว! พักสายตาสักครู่หรือทำข้อต่อไปได้เลย
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setFinishedBanner(false);
            if (secondsLeft === 0) {
              setSecondsLeft(durationMinutes * 60);
            }
            setIsRunning((prev) => !prev);
          }}
          className="flex-1 min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{isRunning ? 'พักชั่วคราว' : 'เริ่มจับเวลา'}</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="รีเซ็ตเวลา"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
