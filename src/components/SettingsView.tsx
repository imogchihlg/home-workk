import React, { useState } from 'react';
import { Bell, BellRing, Check, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import { ReminderSettings, SoundTone } from '../types/homework';
import { playReminderSound } from '../utils/sound';
import { PWAInstallSettingsCard } from './PWAInstallSection';

interface SettingsViewProps {
  settings: ReminderSettings;
  completedCount: number;
  onUpdateSettings: (patch: Partial<ReminderSettings>) => void;
  onTestAlert: () => void;
  onClearCompleted: () => void;
  onLoadSamples: () => void;
}

const TONE_OPTIONS: { value: SoundTone; label: string; desc: string }[] = [
  { value: 'bell', label: 'ระฆังเรียน', desc: 'เสียงใสชัดเจน เตือนสั้น 2 จังหวะ' },
  { value: 'chime', label: 'ทำนองนุ่มนวล', desc: 'โน้ตไล่ระดับ ฟังสบายไม่ตกใจ' },
  { value: 'pulse', label: 'เตือนเร่งด่วน', desc: 'จังหวะกระชับ เหมาะกับงานใกล้ส่ง' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  completedCount,
  onUpdateSettings,
  onTestAlert,
  onClearCompleted,
  onLoadSamples,
}) => {
  const [notifStatus, setNotifStatus] = useState<string>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });
  const [feedbackText, setFeedbackText] = useState<string>('');

  const handleRequestNotification = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifStatus('unsupported');
      setFeedbackText('เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือนนอกหน้าเว็บ แต่ระบบเตือนในแอปพร้อมเสียงยังคงทำงานได้เต็มที่');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifStatus(result);
      if (result === 'granted') {
        onUpdateSettings({ browserNotifications: true });
        setFeedbackText('เปิดการแจ้งเตือนผ่านเบราว์เซอร์เรียบร้อยแล้ว');
      } else {
        onUpdateSettings({ browserNotifications: false });
        setFeedbackText('ไม่ได้รับอนุญาตแจ้งเตือนจากเบราว์เซอร์ คุณยังสามารถใช้หน้าต่างเตือนและเสียงเตือนในแอปได้');
      }
    } catch {
      setFeedbackText('ไม่สามารถขอสิทธิ์แจ้งเตือนได้ในหน้าต่างฝังตัวนี้ กรุณาใช้เสียงและการเตือนในแอป');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PWAInstallSettingsCard />
      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">เสียงเตือนเมื่อถึงเวลาทำการบ้าน</h2>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              เล่นเสียงเตือนอัตโนมัติเมื่อถึงเวลาที่ตั้งไว้หรือเมื่อหมดเวลาโฟกัส
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`min-h-[44px] px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              settings.soundEnabled
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {settings.soundEnabled ? 'เปิดเสียงเตือน' : 'ปิดเสียงอยู่'}
          </button>
        </div>

        <div className="p-5 space-y-3">
          <span className="block text-sm font-medium text-slate-700">เลือกรูปแบบเสียงเตือน (คลิกเพื่อทดลองฟัง)</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TONE_OPTIONS.map((tone) => {
              const selected = settings.soundTone === tone.value;
              return (
                <button
                  key={tone.value}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ soundTone: tone.value });
                    playReminderSound(tone.value);
                  }}
                  className={`p-3.5 text-left rounded-xl border transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{tone.label}</span>
                    {selected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{tone.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">ทดสอบระบบเตือนตอนนี้</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              จำลองหน้าต่างแจ้งเตือนและเสียงเพื่อให้แน่ใจว่าพร้อมใช้งานบนอุปกรณ์ของคุณ
            </p>
          </div>
          <button
            type="button"
            onClick={onTestAlert}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <BellRing className="w-4 h-4" />
            <span>ทดสอบแจ้งเตือน</span>
          </button>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">เตือนเช็กการบ้านประจำวัน</h2>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              ช่วยเตือนให้เปิดดูรายการการบ้านทุกเย็น แม้ไม่ได้ตั้งเตือนรายวิชาไว้
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="daily-checkin-time" className="sr-only">
              เวลาเตือนเช็กการบ้านประจำวัน
            </label>
            <input
              id="daily-checkin-time"
              type="time"
              value={settings.dailyCheckInTime}
              onChange={(e) => onUpdateSettings({ dailyCheckInTime: e.target.value })}
              disabled={!settings.dailyCheckInEnabled}
              className="px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg bg-white text-slate-900 disabled:opacity-50"
            />
            <button
              type="button"
              role="switch"
              aria-checked={settings.dailyCheckInEnabled}
              onClick={() => onUpdateSettings({ dailyCheckInEnabled: !settings.dailyCheckInEnabled })}
              className={`min-h-[44px] px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                settings.dailyCheckInEnabled
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {settings.dailyCheckInEnabled ? 'เปิดใช้งาน' : 'ปิดอยู่'}
            </button>
          </div>
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-lg">
            <h3 className="text-sm font-semibold text-slate-900">การแจ้งเตือนผ่านเบราว์เซอร์ (Browser Notification)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              สถานะปัจจุบัน:{' '}
              <span className="font-medium text-slate-700">
                {notifStatus === 'granted'
                  ? 'อนุญาตแล้ว'
                  : notifStatus === 'denied'
                    ? 'ถูกบล็อกในเบราว์เซอร์'
                    : notifStatus === 'unsupported'
                      ? 'ไม่รองรับในเบราว์เซอร์นี้'
                      : 'ยังไม่ได้ขออนุญาต'}
              </span>
            </p>
            {feedbackText && <p className="text-xs text-blue-700 mt-1.5">{feedbackText}</p>}
          </div>
          <button
            type="button"
            onClick={handleRequestNotification}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            ขออนุญาตแจ้งเตือน
          </button>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">จัดการข้อมูลในเครื่อง</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            ข้อมูลการบ้านทั้งหมดถูกบันทึกไว้อัตโนมัติในเบราว์เซอร์เครื่องนี้
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onClearCompleted}
            disabled={completedCount === 0}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>ล้างงานที่เสร็จแล้ว ({completedCount})</span>
          </button>
          <button
            type="button"
            onClick={onLoadSamples}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>เพิ่มตัวอย่างการบ้าน</span>
          </button>
        </div>
      </section>
    </div>
  );
};
