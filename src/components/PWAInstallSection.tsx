import React, { useState } from 'react';
import { Check, Copy, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`min-h-[44px] px-4 py-2 font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap ${
          compact ? 'w-full text-xs' : 'text-sm'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>ติดตั้งแอปลงเครื่อง</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`min-h-[44px] px-4 py-2 font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap ${
            compact ? 'w-full text-xs' : 'text-sm'
          }`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>วิธีติดตั้งบน iPhone / iPad</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h3 id="ios-install-title" className="text-lg font-semibold text-slate-900">
                  ติดตั้งบน iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="ปิดหน้าต่าง"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="text-sm text-slate-600 space-y-2.5 list-decimal list-inside">
                <li>เปิดหน้านี้ผ่านเบราว์เซอร์ <strong>Safari</strong></li>
                <li className="inline-flex items-center gap-1 flex-wrap">
                  <span>กดปุ่ม</span>
                  <Share className="w-4 h-4 text-blue-600 inline" />
                  <strong>แชร์ (Share)</strong>
                  <span>ที่แถบด้านล่าง</span>
                </li>
                <li>เลื่อนลงแล้วเลือก <strong>เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)</strong></li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                เข้าใจแล้ว
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowIOSGuide(true)}
        className={`min-h-[44px] px-4 py-2 font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap ${
          compact ? 'w-full text-xs' : 'text-sm'
        }`}
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span>วิธีสร้างไอคอนลงมือถือ (ฟรี)</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 id="install-guide-title" className="text-lg font-semibold text-slate-900">
                วิธีติดตั้งเป็นไอคอนแอป (ฟรี 100%)
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="ปิดหน้าต่าง"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <div>
                <p className="font-semibold text-slate-900">1. มือถือ Android (Chrome)</p>
                <p className="mt-0.5">
                  เปิดลิงก์แอปในแอป <strong>Chrome</strong> → กดปุ่มจุด 3 จุดมุมขวาบน → เลือก{' '}
                  <strong>เพิ่มลงในหน้าจอหลัก / ติดตั้งแอป</strong>
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">2. iPhone / iPad (Safari)</p>
                <p className="mt-0.5">
                  เปิดลิงก์ใน <strong>Safari</strong> → กดปุ่ม <strong>แชร์ (Share)</strong> → เลือก{' '}
                  <strong>เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)</strong>
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">3. คอมพิวเตอร์ (Chrome / Edge)</p>
                <p className="mt-0.5">
                  กดไอคอนรูปหน้าจอมีลูกศรลงที่ด้านขวาของช่องพิมพ์เว็บ (URL Bar) เพื่อติดตั้งเป็นแอป
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              เข้าใจแล้ว
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const PWAInstallSettingsCard: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [copied, setCopied] = useState(false);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-lg">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">ติดตั้งเป็นแอปลงเครื่อง (PWA)</h2>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {isInstalled
              ? 'กำลังเปิดใช้งานในโหมดแอปแบบติดตั้งบนเครื่องแล้ว สามารถใช้งานได้แม้ไม่มีอินเทอร์เน็ต'
              : 'ติดตั้งลงหน้าจอโฮมบนมือถือหรือคอมพิวเตอร์เพื่อเปิดใช้งานได้ทันทีและรองรับการใช้งานแบบออฟไลน์'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={install}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>ติดตั้งแอปทันที</span>
            </button>
          )}
          {!isInstalled && isIOS && <PWAInstallButton />}
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกลิงก์ให้เพื่อนโหลด'}</span>
          </button>
        </div>
      </div>

      {!isInstalled && (
        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
          <div>
            <p className="font-semibold text-slate-800">Android / Windows / Mac (Chrome, Edge)</p>
            <p className="mt-1 leading-relaxed">
              เปิดลิงก์ในเบราว์เซอร์หลัก แล้วกดปุ่ม &quot;ติดตั้งแอปทันที&quot; หรือกดไอคอนติดตั้งที่แถบที่อยู่เว็บไซต์ด้านบน
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-800">iPhone / iPad (Safari)</p>
            <p className="mt-1 leading-relaxed">
              เปิดลิงก์ใน Safari แตะปุ่มแชร์ แล้วเลือก &quot;เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)&quot;
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
