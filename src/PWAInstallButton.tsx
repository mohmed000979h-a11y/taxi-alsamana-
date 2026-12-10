import React, { useState } from 'react';
import { PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [guideMode, setGuideMode] = useState<'ios' | 'manual' | null>(null);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    if (isIOS) {
      setGuideMode('ios');
      return;
    }
    setGuideMode('manual');
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-l from-[#ffd447] via-[#ffc928] to-[#f59e0b] border-2 border-[#fff3b0]/90 text-[#09141f] font-black text-xs sm:text-sm shadow-[0_6px_24px_rgba(255,201,40,0.45)] flex items-center gap-1.5 cursor-pointer hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 transition-all whitespace-nowrap"
      >
        <span>📲 نزل اللعبة على شاشتك</span>
      </button>

      {guideMode === 'ios' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          dir="rtl"
          onClick={() => setGuideMode(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0b1723] border-2 border-[#ffc928] p-5 text-white shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/apple-touch-icon.png"
                  alt="تاكسي السماعنة 3D"
                  className="w-12 h-12 rounded-xl border-2 border-[#ffc928] shadow-md"
                />
                <div>
                  <h3 className="m-0 text-base font-black text-[#ffc928]">تاكسي السماعنة 3D</h3>
                  <p className="m-0 text-xs text-white/75">تثبيت اللعبة على آيفون وآيباد (Safari)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideMode(null)}
                aria-label="إغلاق"
                className="p-1.5 rounded-lg bg-white/10 text-white/80 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-white/95">
              <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="w-9 h-9 rounded-lg bg-[#ffc928]/20 border border-[#ffc928]/50 flex items-center justify-center shrink-0 text-[#ffc928]">
                  <Share className="w-5 h-5" />
                </div>
                <p className="m-0 leading-snug">
                  <span className="font-black text-[#ffc928]">١.</span> اضغط على زر{' '}
                  <strong className="text-white">المشاركة (Share ⬆️)</strong> في شريط متصفح Safari.
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="w-9 h-9 rounded-lg bg-[#ffc928]/20 border border-[#ffc928]/50 flex items-center justify-center shrink-0 text-[#ffc928]">
                  <PlusSquare className="w-5 h-5" />
                </div>
                <p className="m-0 leading-snug">
                  <span className="font-black text-[#ffc928]">٢.</span> مرّر للأسفل واختر{' '}
                  <strong className="text-white">إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="w-9 h-9 rounded-lg bg-[#ffc928]/20 border border-[#ffc928]/50 flex items-center justify-center shrink-0 text-[#ffc928]">
                  <Smartphone className="w-5 h-5" />
                </div>
                <p className="m-0 leading-snug">
                  <span className="font-black text-[#ffc928]">٣.</span> اضغط{' '}
                  <strong className="text-white">إضافة (Add)</strong> لتظهر الأيقونة الذهبية على شاشتك كتطبيق مستقل.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setGuideMode(null)}
              className="mt-4 w-full rounded-xl bg-gradient-to-l from-[#ffd447] to-[#ffc928] py-2.5 text-sm font-black text-[#09141f] cursor-pointer hover:brightness-105 transition-all"
            >
              فهمت، يلا بينا 🚖
            </button>
          </div>
        </div>
      )}

      {guideMode === 'manual' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          dir="rtl"
          onClick={() => setGuideMode(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0b1723] border-2 border-[#ffc928] p-5 text-white shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="تاكسي السماعنة 3D"
                  className="w-12 h-12 rounded-xl border-2 border-[#ffc928] shadow-md"
                />
                <div>
                  <h3 className="m-0 text-base font-black text-[#ffc928]">تثبيت تاكسي السماعنة 3D</h3>
                  <p className="m-0 text-xs text-white/75">تشغيل اللعبة كتطبيق مستقل</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideMode(null)}
                aria-label="إغلاق"
                className="p-1.5 rounded-lg bg-white/10 text-white/80 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 text-sm text-white/90 leading-relaxed space-y-2">
              {isInIframe ? (
                <p className="m-0">
                  افتح رابط اللعبة في تبويب متصفح مستقل (Chrome أو Edge أو Safari)، ثم اضغط على{' '}
                  <strong className="text-[#ffc928]">📲 نزل اللعبة على شاشتك</strong> أو أيقونة التثبيت في شريط العنوان.
                </p>
              ) : (
                <p className="m-0">
                  اضغط على أيقونة التثبيت <strong className="text-[#ffc928]">(⊕)</strong> في شريط العنوان بالأعلى، أو افتح قائمة المتصفح <strong className="text-[#ffc928]">(⋮)</strong> واختر{' '}
                  <strong className="text-white">تثبيت التطبيق / إضافة إلى الشاشة الرئيسية</strong>.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setGuideMode(null)}
              className="mt-4 w-full rounded-xl bg-gradient-to-l from-[#ffd447] to-[#ffc928] py-2.5 text-sm font-black text-[#09141f] cursor-pointer hover:brightness-105 transition-all"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </>
  );
};
