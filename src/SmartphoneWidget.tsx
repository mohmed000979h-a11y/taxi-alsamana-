import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  MessageSquare,
  Briefcase,
  Music,
  Mic,
  MicOff,
  ChevronDown,
  ChevronUp,
  Volume2,
  Send,
  X,
} from 'lucide-react';
import { gameAudio } from './game/audio';
import { CLASSIC_EGYPTIAN_TRACKS, egyptianRadio, type RadioStateSnapshot } from './game/radio';

interface SmartphoneWidgetProps {
  isOpen: boolean;
  onToggle: () => void;
  radio: RadioStateSnapshot;
  missionTitle?: string;
  missionSub?: string;
  money: number;
}

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function toArabicDigits(num: number | string): string {
  return String(num).replace(/[0-9]/g, (d) => AR_DIGITS[parseInt(d, 10)]);
}

export const SmartphoneWidget: React.FC<SmartphoneWidgetProps> = ({
  isOpen,
  onToggle,
  radio,
  missionTitle,
  missionSub,
  money,
}) => {
  const [activeApp, setActiveApp] = useState<'home' | 'mic' | 'chat' | 'jobs' | 'radio'>('home');
  const [currentTime, setCurrentTime] = useState('٩:٤٠');
  const [micActive, setMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [chatMessages, setChatMessages] = useState<Array<{ sender: string; text: string; time: string; isMe?: boolean }>>([
    { sender: 'الأسطى فايز', text: 'طريق بحر البقر رايق يا رجالة ومفهوش زحمة!', time: '٩:٣٥' },
    { sender: 'دوندل البهلاوي', text: 'أنا واقف عند كوبري العمدة مستني زبون السفرية', time: '٩:٣٨' },
    { sender: 'محمد السيد', text: 'منورين سيرفر السماعنة، شغلوا التيربو بالـ Shift 😉', time: '٩:٣٩' },
  ]);
  const [customInput, setCustomInput] = useState('');

  // Update clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes();
      if (hours > 12) hours -= 12;
      if (hours === 0) hours = 12;
      const formatted = `${toArabicDigits(hours)}:${minutes < 10 ? '٠' : ''}${toArabicDigits(minutes)}`;
      setCurrentTime(formatted);
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  // Handle Live Mic / Voice Chat
  const toggleMic = async () => {
    if (micActive) {
      // Turn off
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
        mediaStreamRef.current = null;
      }
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      setMicActive(false);
      setMicLevel(0);
      gameAudio.micBeep(false);
    } else {
      // Turn on
      gameAudio.start();
      gameAudio.micBeep(true);
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaStreamRef.current = stream;
          const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new AC();
          audioContextRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          src.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
            const avg = sum / dataArray.length;
            setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
            animFrameRef.current = requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {
        // Fallback simulation level if mic permission denied
        setMicLevel(65);
      }
      setMicActive(true);
    }
  };

  const handleSendChat = (text: string) => {
    if (!text.trim()) return;
    const now = new Date();
    let hours = now.getHours();
    if (hours > 12) hours -= 12;
    const minutes = now.getMinutes();
    const timeStr = `${toArabicDigits(hours)}:${minutes < 10 ? '٠' : ''}${toArabicDigits(minutes)}`;
    setChatMessages((prev) => [
      ...prev,
      { sender: 'أنا (الأسطى)', text: text.trim(), time: timeStr, isMe: true },
    ]);
    setCustomInput('');
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed z-30 select-none touch-auto transition-all duration-200"
      style={{
        bottom: 'max(16px, env(safe-area-inset-bottom))',
        right: '12px',
        width: 'min(300px, calc(100vw - 24px))',
        height: 'min(540px, calc(100vh - 120px))',
      }}
    >
      {/* Phone Body (Sleek Egyptian iPhone Titanium Shell) */}
      <div className="relative w-full h-full rounded-[38px] p-2.5 bg-[#0a0c10] border-4 border-[#282d36] shadow-[0_16px_36px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
        {/* Dynamic Island Pill & Camera Notch */}
        <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-40 w-24 h-5 bg-black rounded-full flex items-center justify-between px-2 shadow-inner">
          <span className="w-2.5 h-2.5 rounded-full bg-[#111827] border border-blue-900/50" />
          <span className={`w-2 h-2 rounded-full ${micActive ? 'bg-red-500 animate-pulse' : 'bg-emerald-500/80'}`} />
        </div>

        {/* Screen Display */}
        <div
          className="relative w-full h-full rounded-[30px] overflow-hidden flex flex-col justify-between text-white"
          style={{
            background: 'linear-gradient(180deg, #f97316 0%, #d946ef 45%, #4f46e5 100%)',
          }}
        >
          {/* Top Status Bar */}
          <div className="flex items-center justify-between px-5 pt-2 text-[11px] font-bold z-30">
            <span className="tracking-wide">{currentTime}</span>
            <div className="flex items-center gap-1.5">
              <span>5G</span>
              <div className="w-5 h-2.5 rounded-sm border border-white/80 p-0.5 flex items-center">
                <div className="w-full h-full bg-white rounded-xs" />
              </div>
              <button
                type="button"
                onClick={onToggle}
                className="w-5 h-5 ml-1 rounded-full bg-black/40 hover:bg-black/70 flex items-center justify-center text-white/90"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Phone Main Screen Content */}
          <div className="flex-1 flex flex-col justify-start px-3 pt-6 pb-2 overflow-y-auto">
            {activeApp === 'home' && (
              <div className="flex flex-col items-center">
                {/* Big Digital Clock */}
                <div className="text-5xl font-black tracking-tight drop-shadow-md text-white mt-1">
                  {currentTime}
                </div>
                <div className="text-xs font-bold text-white/90 mt-0.5 drop-shadow">
                  الخميس — قرية السماعنة
                </div>

                {/* Live Notification Card */}
                <div className="w-full mt-5 bg-black/40 backdrop-blur-md border border-white/20 rounded-2xl p-2.5 shadow-lg text-right animate-fadeIn">
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-[#ffd54a] mb-1">
                    <span>💬 إشعار من أسطوات السماعنة</span>
                    <span className="text-white/60">الآن</span>
                  </div>
                  <div className="text-xs font-semibold text-white/95 leading-snug">
                    {chatMessages[chatMessages.length - 1]?.text || 'أهلاً بك في تاكسي السماعنة!'}
                  </div>
                </div>

                {/* Current Ride Widget */}
                {missionTitle && (
                  <div className="w-full mt-3 bg-black/40 backdrop-blur-md border border-white/20 rounded-2xl p-2.5 shadow-lg text-right">
                    <div className="text-[11px] font-extrabold text-[#2ee66b] mb-0.5">
                      💼 زبون الوردية
                    </div>
                    <div className="text-xs font-bold text-white truncate">{missionTitle}</div>
                    <div className="text-[10px] text-white/80 mt-0.5 truncate">{missionSub}</div>
                  </div>
                )}
              </div>
            )}

            {/* App 1: Voice Mic / Walkie-Talkie */}
            {activeApp === 'mic' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-2">
                <div className="text-lg font-black text-[#ffd54a] mb-1">🎙️ لاسلكي السماعنة</div>
                <div className="text-xs text-white/85 mb-4">تحدث مباشرة مع أصحابك في السيرفر</div>

                {/* Mic Pulse Button */}
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`w-24 h-24 rounded-full flex flex-col items-center justify-center text-white border-4 transition-all shadow-xl cursor-pointer ${
                    micActive
                      ? 'bg-red-600 border-white animate-pulse shadow-red-500/50'
                      : 'bg-[#18202c] border-[#ffd54a] hover:bg-[#232f40]'
                  }`}
                >
                  {micActive ? <Mic className="w-9 h-9" /> : <MicOff className="w-9 h-9 opacity-80" />}
                  <span className="text-[10px] font-extrabold mt-1">
                    {micActive ? 'شغال' : 'مكتوم'}
                  </span>
                </button>

                {/* Audio Wave Visualizer */}
                {micActive && (
                  <div className="flex items-end gap-1.5 h-8 mt-5">
                    {[30, 60, 90, 45, 80, 100, 70, 40, 65, 85].map((h, i) => (
                      <span
                        key={i}
                        className="w-1.5 rounded-full bg-emerald-400 transition-all duration-75"
                        style={{
                          height: `${Math.max(6, (h * (micLevel || 50)) / 100)}%`,
                        }}
                      />
                    ))}
                  </div>
                )}
                <div className="text-[11px] font-semibold text-white/90 mt-3">
                  {micActive ? 'صوتك مسموع الآن في القرية 🔊' : 'اضغط للبدء بالكلام'}
                </div>
              </div>
            )}

            {/* App 2: Chat & Messages */}
            {activeApp === 'chat' && (
              <div className="flex-1 flex flex-col justify-between text-right">
                <div className="text-sm font-black text-[#ffd54a] mb-2 pb-1 border-b border-white/20">
                  💬 شات أسطوات السماعنة
                </div>
                <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[220px]">
                  {chatMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded-xl text-xs max-w-[85%] ${
                        m.isMe
                          ? 'mr-auto bg-emerald-600 text-white rounded-bl-xs'
                          : 'ml-auto bg-black/50 text-white/95 rounded-br-xs'
                      }`}
                    >
                      <div className="font-extrabold text-[10px] text-[#ffe58f]">{m.sender}</div>
                      <div className="mt-0.5">{m.text}</div>
                      <div className="text-[9px] text-white/60 text-left mt-0.5">{m.time}</div>
                    </div>
                  ))}
                </div>

                {/* Quick Phrases Buttons */}
                <div className="flex gap-1 flex-wrap mt-2 pt-2 border-t border-white/20">
                  {['سلام عليكم يا رجالة', 'حد عايز توصيلة؟', 'أنا عند الكوبري', 'عااش يا أسطى'].map((txt) => (
                    <button
                      key={txt}
                      type="button"
                      onClick={() => handleSendChat(txt)}
                      className="px-2 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-[10px] font-bold cursor-pointer"
                    >
                      {txt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* App 3: Jobs / Missions */}
            {activeApp === 'jobs' && (
              <div className="flex-1 flex flex-col text-right">
                <div className="text-sm font-black text-[#ffd54a] mb-2 pb-1 border-b border-white/20">
                  💼 شغلانات وتوصيلات السماعنة
                </div>
                <div className="space-y-2 overflow-y-auto max-h-[260px] pr-1">
                  {[
                    { from: 'سوق السماعنة الكبير', to: 'كوبري العمدة', fare: '٤٥ ج.م', time: '٢ دقيقة' },
                    { from: 'مزلقان القطار', to: 'مستشفى السماعنة', fare: '٦٠ ج.م', time: '٣ دقائق' },
                    { from: 'شارع المدارس', to: 'طريق فاقوس', fare: '٧٥ ج.م', time: '٤ دقائق' },
                  ].map((job, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-black/45 border border-white/15">
                      <div className="flex items-center justify-between text-xs font-black">
                        <span className="text-[#2ee66b]">{job.fare}</span>
                        <span className="text-white">{job.from}</span>
                      </div>
                      <div className="text-[11px] text-white/80 mt-1">إلى: {job.to}</div>
                      <div className="text-[10px] text-sky-300 mt-0.5">⏱ الوقت المقدر: {job.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* App 4: Radio Player */}
            {activeApp === 'radio' && (
              <div className="flex-1 flex flex-col text-right">
                <div className="text-sm font-black text-[#ffd54a] mb-2 pb-1 border-b border-white/20">
                  🎵 راديو زمان والقرآن
                </div>
                <div className="p-2.5 rounded-xl bg-black/45 border border-white/15 mb-2">
                  <div className="text-xs font-bold text-white truncate">{radio.track.title}</div>
                  <div className="text-[11px] text-sky-300">{radio.track.artist}</div>
                  <div className="flex items-center justify-between mt-3">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.start();
                        egyptianRadio.togglePlay();
                      }}
                      className="px-3 py-1 rounded-lg bg-[#ffc928] text-black font-extrabold text-xs"
                    >
                      {radio.playing ? 'إيقاف ⏸' : 'تشغيل ▶'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.start();
                        egyptianRadio.nextTrack(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-white/20 text-white font-extrabold text-xs"
                    >
                      التالية ⏭
                    </button>
                  </div>
                </div>

                <div className="space-y-1 overflow-y-auto max-h-[160px] pr-1">
                  {CLASSIC_EGYPTIAN_TRACKS.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        gameAudio.start();
                        egyptianRadio.setStation(idx);
                      }}
                      className={`w-full text-right p-1.5 rounded-lg text-[11px] font-bold truncate ${
                        radio.trackIndex === idx ? 'bg-[#ffc928] text-black' : 'bg-black/30 text-white/80'
                      }`}
                    >
                      {t.category === 'quran' ? '🕌 ' : '🎵 '}
                      {t.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Dock Bar with 4 Iconic Apps */}
          <div className="mx-3 mb-3 p-1.5 rounded-[24px] bg-black/50 backdrop-blur-lg border border-white/25 flex items-center justify-around z-30 shadow-2xl">
            <button
              type="button"
              title="الرئيسية"
              onClick={() => setActiveApp('home')}
              className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center transition-transform active:scale-90 ${
                activeApp === 'home' ? 'bg-white/25 ring-2 ring-[#ffd54a]' : 'hover:bg-white/10'
              }`}
            >
              <span className="text-xl">🏠</span>
            </button>

            {/* 📞 التليفون / المايك */}
            <button
              type="button"
              title="اللاسلكي والمايك"
              onClick={() => setActiveApp('mic')}
              className={`w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-green-400 flex flex-col items-center justify-center transition-transform active:scale-90 shadow-md ${
                activeApp === 'mic' ? 'ring-2 ring-white scale-105' : ''
              }`}
            >
              <Phone className="w-5 h-5 text-white" />
            </button>

            {/* 💬 الرسائل */}
            <button
              type="button"
              title="الشات والرسائل"
              onClick={() => setActiveApp('chat')}
              className={`w-11 h-11 rounded-2xl bg-gradient-to-tr from-green-500 to-emerald-400 flex flex-col items-center justify-center transition-transform active:scale-90 shadow-md ${
                activeApp === 'chat' ? 'ring-2 ring-white scale-105' : ''
              }`}
            >
              <MessageSquare className="w-5 h-5 text-white" />
            </button>

            {/* 💼 شغلانات */}
            <button
              type="button"
              title="المهمات والشغلانات"
              onClick={() => setActiveApp('jobs')}
              className={`w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 flex flex-col items-center justify-center transition-transform active:scale-90 shadow-md ${
                activeApp === 'jobs' ? 'ring-2 ring-white scale-105' : ''
              }`}
            >
              <Briefcase className="w-5 h-5 text-white" />
            </button>

            {/* 🎵 الراديو */}
            <button
              type="button"
              title="الراديو والمزيكا"
              onClick={() => setActiveApp('radio')}
              className={`w-11 h-11 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 flex flex-col items-center justify-center transition-transform active:scale-90 shadow-md ${
                activeApp === 'radio' ? 'ring-2 ring-white scale-105' : ''
              }`}
            >
              <Music className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* iPhone Bottom Home Bar Indicator */}
          <div className="w-28 h-1 bg-white/70 rounded-full mx-auto mb-1.5" />
        </div>
      </div>
    </div>
  );
};
