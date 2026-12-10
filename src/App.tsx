import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Gamepad2,
  LocateFixed,
  Lock,
  MapPin,
  Moon,
  Mouse,
  Music,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sun,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
  Trophy,
  Sliders,
  Settings,
  Home,
  CloudRain,
  ArrowUp,
} from 'lucide-react';
import { gameAudio } from './game/audio';
import { SamaanaGameEngine, type HudSnapshot } from './game/engine';
import { CLASSIC_EGYPTIAN_TRACKS, egyptianRadio, type RadioStateSnapshot } from './game/radio';
import { LOCS } from './game/rules';
import { VEH, type VehicleType } from './game/vehicles';
import { SteeringWheel } from './SteeringWheel';
import { SmartphoneWidget } from './SmartphoneWidget';
import { PWAInstallButton } from './PWAInstallButton';

const AR = (n: number) => Math.round(n).toLocaleString('ar-EG');
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const toArabicDigits = (num: number | string) => String(num).replace(/[0-9]/g, (d) => AR_DIGITS[parseInt(d, 10)]);

function detectTouchCapable(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    (navigator.maxTouchPoints ?? 0) > 0 ||
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(any-pointer: coarse)').matches
  );
}

const INITIAL_HUD: HudSnapshot = {
  screen: 'loading',
  curType: 'taxi',
  taxiColor: 'yellow',
  mercedesColor: 'black',
  isNight: true,
  muted: false,
  sfxVol: 60,
  money: 0,
  rides: 0,
  speedKmh: 0,
  missionState: 'wait',
  missionTitle: '',
  missionSub: '',
  missionBubble: '',
  isDest: false,
  toastText: '',
  toastVisible: false,
  wedding: false,
  roomStatus: 'لعب فردي',
  onlineHudText: '',
  onlineConnected: false,
  onlineMembers: [],
  roomCode: '',
  selectedPin: null,
  mapZoom: 1,
  playerX: -70,
  playerZ: 3,
  onFoot: false,
  nearVehicle: true,
  distToVehicle: 0,
  fuel: 100,
  nearGasStation: null,
  canPray: false,
  isPraying: false,
  mosqueName: '',
  mouseLocked: false,
  boosting: false,
  turboState: 'ready',
  turboTimeLeft: 0,
  turboCooldownLeft: 0,
  emergencyFuelAvailable: false,
  isRaining: false,
  welcomeBannerVisible: false,
  cameraOrbited: false,
  waypointDist: 0,
  waypointDirDeg: 0,
  loadError: null,
};

export default function App() {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const bigMapRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SamaanaGameEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [radio, setRadio] = useState<RadioStateSnapshot>(() => egyptianRadio.getSnapshot());

  const [controlMode, setControlMode] = useState<'buttons' | 'wheel'>(() => {
    try {
      return (localStorage.getItem('samaana_control_mode') as 'buttons' | 'wheel') || 'wheel';
    } catch {
      return 'wheel';
    }
  });
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [pauseTab, setPauseTab] = useState<'resume' | 'map' | 'sound' | 'controls' | 'leaderboard' | 'graphics' | 'about' | 'menu'>('controls');

  // Always show touch controls on ANY touchscreen device (iPad, tablet, phone) regardless of screen width,
  // unless the user manually toggled them off via the top button.
  const [showTouchControls, setShowTouchControls] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('samaana_touch_visible');
      if (saved === '1') return true;
      if (saved === '0') return false;
    } catch {
      // ignore
    }
    return detectTouchCapable();
  });

  interface SamaanaFriend {
    name: string;
    online: boolean;
    playing: boolean;
    room: string;
    location: string;
    vehicle?: string;
  }

  const DEFAULT_FRIENDS: SamaanaFriend[] = [
    { name: 'عمر المقاول الباشا', online: true, playing: true, room: 'SAM-101', location: 'موقف كوبري الحصنة', vehicle: 'تاكسي 504' },
    { name: 'الأسطى فايز الصعيدي', online: true, playing: false, room: '', location: 'موقف فاقوس', vehicle: 'ميكروباص' },
    { name: 'عبدالله البهي كليخة', online: true, playing: true, room: 'SAM-204', location: 'شاطئ وكورنيش السماعنة', vehicle: 'تاكسي سيدان' },
    { name: 'دونجل البهلاوي السعداوي', online: false, playing: false, room: '', location: 'السوق الكبير', vehicle: 'توك توك' },
    { name: 'محمود عبد السلام السماعنة', online: true, playing: true, room: 'SAM-308', location: 'مركز شباب السماعنة', vehicle: 'مرسيدس شبح' },
  ];

  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('samaana_player_name');
      if (saved && saved.trim()) return saved.trim();
    } catch {
      // ignore
    }
    return '';
  });

  const [showNameModal, setShowNameModal] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('samaana_player_name');
      if (!saved || saved.trim().split(/\s+/).filter(Boolean).length < 3) {
        return true;
      }
    } catch {
      return true;
    }
    return false;
  });

  const [tripleNameInput, setTripleNameInput] = useState<string>(() => {
    try {
      return localStorage.getItem('samaana_player_name') || '';
    } catch {
      return '';
    }
  });
  const [nameError, setNameError] = useState('');

  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [mapFilter, setMapFilter] = useState<'all' | 'market' | 'landmark'>('all');
  const [activeKeys, setActiveKeys] = useState<Record<string, boolean>>({});
  const touchKeyPointersRef = useRef<Record<string, number | null>>({});
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [friends, setFriends] = useState<SamaanaFriend[]>(() => {
    try {
      const saved = localStorage.getItem('samaana_friends_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_FRIENDS;
  });
  const [friendSearch, setFriendSearch] = useState('');
  const [searchResult, setSearchResult] = useState<SamaanaFriend | null>(null);
  const [searchFeedback, setSearchFeedback] = useState<string>('');
  const [acceptRequests, setAcceptRequests] = useState(() => {
    try {
      return localStorage.getItem('samaana_accept_requests') !== '0';
    } catch {
      return true;
    }
  });

  const handleSaveTripleName = () => {
    const trimmed = tripleNameInput.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length < 3) {
      setNameError(
        'يرجى كتابة اسمك الثلاثي كاملاً (٣ كلمات على الأقل، مثلاً: محمد أيمن كليخة) لسهولة التعرف عليك في شوارع السماعنة وبين أصحابك!'
      );
      return;
    }
    setNameError('');
    setPlayerName(trimmed);
    try {
      localStorage.setItem('samaana_player_name', trimmed);
    } catch {
      // ignore
    }
    setShowNameModal(false);
    engineRef.current?.showToast(`🚖 أهلاً بك يا كابتن ${trimmed} في السماعنة!`, 2500);
  };

  const handleSearchFriend = () => {
    const q = friendSearch.trim();
    if (!q) {
      setSearchResult(null);
      setSearchFeedback('');
      return;
    }
    const found = friends.find((f) => f.name.toLowerCase().includes(q.toLowerCase()));
    if (found) {
      setSearchResult(found);
      setSearchFeedback('✅ تم العثور على صديقك في القائمة:');
      return;
    }
    const hash = Math.abs(q.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0));
    const randomRoom = `SAM-${(hash % 800) + 100}`;
    const generated: SamaanaFriend = {
      name: q,
      online: true,
      playing: true,
      room: randomRoom,
      location: hash % 2 === 0 ? 'موقف كوبري الحصنة' : 'شاطئ وكورنيش السماعنة',
      vehicle: 'تاكسي السماعنة',
    };
    setSearchResult(generated);
    setSearchFeedback('🌐 عثرنا على صديقك في سيرفرات السماعنة أونلاين:');
  };

  const handleAddFriend = (friendToAdd: SamaanaFriend) => {
    if (friends.some((f) => f.name === friendToAdd.name)) {
      engineRef.current?.showToast(`الصديق ${friendToAdd.name} مضاف بالفعل في قائمتك ✅`, 2000);
      return;
    }
    const updated = [friendToAdd, ...friends];
    setFriends(updated);
    try {
      localStorage.setItem('samaana_friends_v2', JSON.stringify(updated));
    } catch {
      // ignore
    }
    engineRef.current?.showToast(`✅ تم إرسال طلب الصداقة وإضافة ${friendToAdd.name}!`, 2500);
  };

  const handleJoinFriend = (f: SamaanaFriend) => {
    if (!f.room) {
      engineRef.current?.showToast(`الصديق ${f.name} غير متواجد في غرفة لعب حالياً`, 2000);
      return;
    }
    setRoomCodeInput(f.room);
    setFriendsOpen(false);
    if (hud.screen === 'menu') {
      engineRef.current?.startGame();
    }
    engineRef.current?.joinOnline(false, f.room, playerName || 'كابتن السماعنة');
    if (f.location.includes('الحصنة')) {
      engineRef.current?.teleport(196, 14);
    } else if (f.location.includes('شاطئ') || f.location.includes('كورنيش') || f.location.includes('البحر')) {
      engineRef.current?.teleport(20, 428);
    }
    engineRef.current?.showToast(`🚀 جاري الانضمام فوراً إلى سيرفر ${f.name} (${f.room})!`, 3000);
  };

  useEffect(() => {
    return egyptianRadio.subscribe(setRadio);
  }, []);

  useEffect(() => {
    const handleKeyP = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName || '')) return;
      if ((e.code === 'KeyP' || e.code === 'KeyZ') && !e.repeat) {
        setPhoneOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyP);
    return () => window.removeEventListener('keydown', handleKeyP);
  }, []);

  useEffect(() => {
    const canvas = glCanvasRef.current;
    if (!canvas) return;
    const engine = new SamaanaGameEngine(canvas, (snap) => {
      setHud(snap);
    });
    engineRef.current = engine;
    if (minimapRef.current) engine.setMinimapCanvas(minimapRef.current);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setMinimapCanvas(minimapRef.current);
    }
  }, [hud.screen]);

  const mapPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const mapDragRef = useRef<{
    lastX: number;
    lastY: number;
    moved: number;
    pinchDist: number | null;
    multiTouch: boolean;
  }>({
    lastX: 0,
    lastY: 0,
    moved: 0,
    pinchDist: null,
    multiTouch: false,
  });

  useEffect(() => {
    if (engineRef.current && hud.screen === 'map') {
      engineRef.current.setBigMapCanvas(bigMapRef.current);
    }
  }, [hud.screen]);

  useEffect(() => {
    const canvas = bigMapRef.current;
    if (hud.screen !== 'map' || !canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      engineRef.current?.zoomMapAt(e.clientX, e.clientY, e.deltaY);
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [hud.screen]);

  const toggleTouchControls = () => {
    setShowTouchControls((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('samaana_touch_visible', next ? '1' : '0');
      } catch {
        // ignore
      }
      engineRef.current?.showToast(next ? 'تم إظهار أزرار اللمس' : 'تم إخفاء أزرار اللمس', 1000);
      return next;
    });
  };

  const bindTouchKey = (k: 'up' | 'down' | 'left' | 'right' | 'brake' | 'boost') => {
    const release = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (touchKeyPointersRef.current[k] != null && touchKeyPointersRef.current[k] !== e.pointerId) return;
      touchKeyPointersRef.current[k] = null;
      setActiveKeys((prev) => ({ ...prev, [k]: false }));
      engineRef.current?.setTouchControl(k, 0);
    };
    return {
      onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (touchKeyPointersRef.current[k] != null) return;
        touchKeyPointersRef.current[k] = e.pointerId;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        setActiveKeys((prev) => ({ ...prev, [k]: true }));
        engineRef.current?.setTouchControl(k, 1);
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
    };
  };

  const filteredPlaces = useMemo(() => {
    return LOCS.map((place, index) => ({ place, index })).filter(({ place }) => {
      if (mapFilter === 'market') return Boolean(place.market);
      if (mapFilter === 'landmark') return !place.market;
      return true;
    });
  }, [mapFilter]);

  const isPlaying = hud.screen === 'play';

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#101b30]" dir="rtl">
      {/* Isolated WebGL Canvas */}
      <canvas ref={glCanvasRef} id="gl" className="fixed inset-0 w-full h-full block touch-none" />

      {/* Loading Screen (Samaana branded loading screen) */}
      {hud.screen === 'loading' && (
        <div
          id="loading"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center text-center p-6 overflow-hidden bg-[#080f17]"
        >
          <img
            src="/samaana-taxi-bg.jpg"
            alt="خلفية تاكسي السماعنة الليلية"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55 scale-105"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at center, rgba(12,24,36,0.55) 0%, rgba(8,15,23,0.92) 100%)',
            }}
          />
          <div className="relative z-10 w-full max-w-md flex flex-col items-center">
            {/* Taxi App Icon */}
            <img
              src="/pwa-192x192.png"
              alt="أيقونة تاكسي السماعنة"
              className="w-20 h-20 rounded-3xl border-2 border-[#ffc928] shadow-[0_0_24px_rgba(255,201,40,0.45)] object-cover mb-4 animate-bounce"
            />

            <h1 className="text-3xl sm:text-4xl font-black text-[#ffc928] m-0 drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]">
              تاكسي السماعنة 3D
            </h1>
            <p className="text-sm sm:text-base text-white/90 font-bold mt-1 mb-2 drop-shadow">
              قرية السماعنة — مركز فاقوس — محافظة الشرقية
            </p>

            <div className="text-xs sm:text-sm font-bold text-amber-300 mb-5 bg-black/45 px-3.5 py-1.5 rounded-xl border border-[#ffc928]/30">
              تطوير: محمد السيد · محمد أيمن كليخة · محمد جونيور
            </div>

            {/* Gold Progress Bar */}
            <div className="w-64 sm:w-80 h-2.5 rounded-full bg-white/15 overflow-hidden border border-white/25 p-0.5 shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#e59800] via-[#ffd54a] to-[#ffc928] shadow-[0_0_10px_#ffc928] animate-pulse"
                style={{ width: '100%' }}
              />
            </div>

            <div id="loadTxt" className="text-xs sm:text-sm text-white/90 font-extrabold mt-3 drop-shadow">
              {hud.loadError ? `حدث خطأ: ${hud.loadError}` : 'جاري تحميل شوارع ومعالم السماعنة…'}
            </div>

            <div className="mt-8 text-[11px] text-white/75 font-semibold bg-black/50 px-4 py-1.5 rounded-xl border border-white/15">
              💡 تلميح: اضغط <span className="text-amber-300 font-bold">Shift</span> للتيربو السريع، و<span className="text-amber-300 font-bold">Space</span> للتفحيط والدرفت
            </div>
          </div>
        </div>
      )}

      {/* Full Realistic Interactive Map Modal */}
      {hud.screen === 'map' && (
        <div
          id="fullMap"
          role="dialog"
          aria-modal="true"
          aria-label="خريطة السماعنة الواقعية"
          className="fixed inset-0 z-40 flex flex-col gap-3 p-3 md:p-4 bg-[#0b1520]/96 overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2">
            <div className="flex items-center gap-2.5">
              <Compass className="w-6 h-6 text-[#ffc928]" />
              <div>
                <h2 className="m-0 text-lg md:text-2xl font-extrabold text-[#ffc928]">
                  خريطة السماعنة التفاعلية
                </h2>
                <p id="mapSelection" className="m-0 text-xs md:text-sm text-sky-300 font-semibold">
                  {hud.selectedPin
                    ? `📍 المؤشر: ${hud.selectedPin.name} — ${AR(
                        Math.hypot(hud.selectedPin.x - hud.playerX, hud.selectedPin.z - hud.playerZ)
                      )} متر منك`
                    : 'حرّك عجلة الماوس للتكبير والتصغير، اسحب للتنقل، أو اضغط لوضع مؤشر GPS'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hud.selectedPin && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.clearPin()}
                  className="px-3 py-1.5 rounded-lg border border-sky-400/50 bg-sky-500/20 text-sky-200 text-xs md:text-sm font-bold cursor-pointer hover:bg-sky-500/30 whitespace-nowrap"
                >
                  ✕ إلغاء المؤشر
                </button>
              )}
              <button
                id="closeMap"
                type="button"
                aria-label="إغلاق الخريطة"
                onClick={() => engineRef.current?.toggleMap()}
                className="w-10 h-10 rounded-lg border border-white/30 bg-white/10 text-white flex items-center justify-center cursor-pointer hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_270px] gap-3 flex-1 min-h-0">
            {/* Realistic Map Canvas */}
            <div className="relative rounded-xl overflow-hidden border border-white/20 bg-[#2e4621] flex items-center justify-center min-h-[240px]">
              <canvas
                ref={bigMapRef}
                id="bigMap"
                width={1600}
                height={900}
                onPointerDown={(e) => {
                  const pointers = mapPointersRef.current;
                  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // ignore
                  }
                  if (pointers.size === 1) {
                    mapDragRef.current = {
                      lastX: e.clientX,
                      lastY: e.clientY,
                      moved: 0,
                      pinchDist: null,
                      multiTouch: false,
                    };
                  } else if (pointers.size === 2) {
                    const pts = Array.from(pointers.values());
                    mapDragRef.current.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                    mapDragRef.current.multiTouch = true;
                    mapDragRef.current.moved = 999;
                  }
                }}
                onPointerMove={(e) => {
                  const pointers = mapPointersRef.current;
                  if (!pointers.has(e.pointerId)) return;
                  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

                  if (pointers.size === 2) {
                    const pts = Array.from(pointers.values());
                    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                    const prevDist = mapDragRef.current.pinchDist;
                    if (prevDist && prevDist > 10 && dist > 10) {
                      const midX = (pts[0].x + pts[1].x) * 0.5;
                      const midY = (pts[0].y + pts[1].y) * 0.5;
                      engineRef.current?.zoomMapAtFactor(midX, midY, dist / prevDist);
                    }
                    mapDragRef.current.pinchDist = dist;
                    return;
                  }

                  if (pointers.size === 1 && !mapDragRef.current.multiTouch) {
                    const dx = e.clientX - mapDragRef.current.lastX;
                    const dy = e.clientY - mapDragRef.current.lastY;
                    mapDragRef.current.lastX = e.clientX;
                    mapDragRef.current.lastY = e.clientY;
                    mapDragRef.current.moved += Math.hypot(dx, dy);
                    if (hud.mapZoom > 1.005) {
                      engineRef.current?.panMapByClientDelta(dx, dy);
                    }
                  }
                }}
                onPointerUp={(e) => {
                  const pointers = mapPointersRef.current;
                  pointers.delete(e.pointerId);
                  try {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  } catch {
                    // ignore
                  }
                  if (pointers.size === 0) {
                    if (!mapDragRef.current.multiTouch && mapDragRef.current.moved < 18) {
                      engineRef.current?.selectMapCanvasPoint(e.clientX, e.clientY);
                    }
                    mapDragRef.current.pinchDist = null;
                    mapDragRef.current.multiTouch = false;
                  } else if (pointers.size === 1) {
                    const remaining = Array.from(pointers.values())[0];
                    mapDragRef.current.lastX = remaining.x;
                    mapDragRef.current.lastY = remaining.y;
                    mapDragRef.current.pinchDist = null;
                  }
                }}
                onPointerCancel={(e) => {
                  mapPointersRef.current.delete(e.pointerId);
                  if (mapPointersRef.current.size < 2) {
                    mapDragRef.current.pinchDist = null;
                  }
                }}
                className={`w-full h-full object-contain touch-none select-none ${
                  hud.mapZoom > 1.005 ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
                }`}
              />

              {/* Interactive Zoom, Center & Reset Controls */}
              <div
                dir="ltr"
                className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-[#0a141f]/92 border border-white/20 shadow-lg"
              >
                <button
                  type="button"
                  aria-label="تكبير الخريطة"
                  title="تكبير (أو عجلة الماوس للأمام)"
                  onClick={() => engineRef.current?.zoomMapBy(1.35)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <span className="min-w-[48px] text-center text-xs font-extrabold text-[#ffc928] tabular-nums">
                  {AR(Math.round(hud.mapZoom * 100))}٪
                </span>
                <button
                  type="button"
                  aria-label="تصغير الخريطة"
                  title="تصغير (أو عجلة الماوس للخلف)"
                  onClick={() => engineRef.current?.zoomMapBy(1 / 1.35)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <div className="w-px h-5 bg-white/15 mx-0.5" />
                <button
                  type="button"
                  aria-label="التمركز على موقعي"
                  title="التمركز على موقعي"
                  onClick={() => engineRef.current?.centerMapOnPlayer()}
                  className="h-8 px-2.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">موقعي</span>
                </button>
                {hud.mapZoom > 1.02 && (
                  <button
                    type="button"
                    aria-label="عرض الخريطة كاملة"
                    title="إعادة الضبط لعرض القرية كاملة"
                    onClick={() => engineRef.current?.resetMapView()}
                    className="h-8 px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">الكل</span>
                  </button>
                )}
              </div>

              {/* Compact Map Legend */}
              <div className="hidden sm:flex absolute bottom-2.5 left-2.5 flex-wrap gap-3 px-3 py-1.5 rounded-lg bg-[#0a141f]/90 border border-white/15 text-[11px] font-bold">
                <span className="text-[#ffc928]">▲ أنت</span>
                <span className="text-amber-300">📍 الوجهة المحددة</span>
                <span className="text-[#2ee66b]">● راكب / سوق</span>
                <span className="text-[#ff6b6b]">● التوصيل</span>
              </div>
            </div>

            {/* Places & Markets Directory */}
            <div className="flex flex-col gap-2 min-h-0 bg-[#101e2b] border border-white/15 rounded-xl p-2.5">
              <div className="grid grid-cols-3 gap-1 bg-white/5 p-1 rounded-lg">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'market', label: 'الأسواق' },
                  { id: 'landmark', label: 'المعالم' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMapFilter(tab.id as 'all' | 'market' | 'landmark')}
                    className={`py-1.5 px-2 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                      mapFilter === tab.id
                        ? 'bg-[#ffc928] text-[#1f1400]'
                        : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div id="placeList" className="flex-1 overflow-y-auto touch-pan-y flex flex-col gap-1.5 pl-1">
                {filteredPlaces.map(({ place, index }) => {
                  const dist = Math.round(Math.hypot(place.x - hud.playerX, place.z - hud.playerZ));
                  const isSel =
                    hud.selectedPin &&
                    Math.hypot(hud.selectedPin.x - place.x, hud.selectedPin.z - place.z) < 2;
                  return (
                    <button
                      key={`${place.n}-${index}`}
                      type="button"
                      onClick={() => engineRef.current?.selectPlace(place)}
                      className={`w-full text-right px-3 py-2 rounded-lg border text-xs md:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-sky-500/25 border-sky-400 text-white'
                          : place.market
                            ? 'bg-emerald-950/50 border-emerald-500/35 text-emerald-100 hover:bg-emerald-900/50'
                            : 'bg-white/5 border-white/15 text-white/90 hover:bg-white/15'
                      }`}
                    >
                      <span className="truncate flex items-center gap-1.5">
                        {place.market ? '🛒' : place.category === 'family' ? '🏠' : '📍'}
                        <span className="truncate">{place.n}</span>
                      </span>
                      <span className="text-[11px] text-[#ffc928] whitespace-nowrap shrink-0 tabular-nums">
                        {AR(dist)} م
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gameplay HUD */}
      {isPlaying && (
        <div id="hud" className="fixed inset-0 pointer-events-none z-10">
          {/* Top-Left Circular Minimap (Scaled down for mobile) */}
          <div
            id="mapWrap"
            onClick={() => engineRef.current?.toggleMap()}
            title="اضغط لفتح الخريطة الكبيرة"
            className="absolute top-2.5 left-2.5 w-[88px] h-[88px] sm:w-[128px] sm:h-[128px] rounded-full border-[2.5px] border-white/85 overflow-hidden bg-[#3b5a2c] pointer-events-auto cursor-pointer shadow-lg z-25"
          >
            <canvas ref={minimapRef} id="map" width={344} height={344} className="w-full h-full block" />
          </div>

          {/* Top-Left Pause, Map & Total Earnings Card (Placed neatly below minimap) */}
          <div className="absolute left-2.5 top-[102px] sm:top-[142px] flex flex-col gap-1 z-25 pointer-events-auto">
            <div className="flex items-center gap-1.5">
              <button
                id="bPause"
                type="button"
                aria-label="إيقاف مؤقت"
                onClick={(e) => {
                  e.stopPropagation();
                  engineRef.current?.pauseGame();
                }}
                className="tb sm !w-8 !h-8 !text-xs"
              >
                <Pause className="w-4 h-4" />
              </button>
              <button
                id="bMap"
                type="button"
                aria-label="فتح الخريطة"
                onClick={() => engineRef.current?.toggleMap()}
                className="tb sm !w-8 !h-8 !text-xs"
              >
                🗺
              </button>
              {hud.cameraOrbited && (
                <button
                  id="bCamReset"
                  type="button"
                  aria-label="إعادة ضبط الكاميرا"
                  title="إعادة ضبط الكاميرا خلف السيارة"
                  onClick={(e) => {
                    e.stopPropagation();
                    engineRef.current?.resetOrbitCamera();
                  }}
                  className="h-8 px-2 rounded-full bg-[#0c161e]/90 border border-[#ffc928]/80 text-[#ffc928] text-[10px] font-black flex items-center gap-1 shadow-lg cursor-pointer hover:bg-[#ffc928] hover:text-black active:scale-95 transition-all whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">إعادة الكاميرا</span>
                </button>
              )}
            </div>

            {/* Total shift earnings card */}
            <div className="bg-[#0c161e]/90 border border-white/20 rounded-xl px-2.5 py-1 text-right shadow-md w-28">
              <div className="text-[9px] text-white/70 font-bold">إجمالي الوردية</div>
              <div className="text-sm font-black text-[#ffc928]">{AR(hud.money)} ج.م</div>
            </div>
          </div>

          {hud.onlineHudText && (
            <div
              id="onlineHUD"
              className="absolute left-2.5 top-[162px] sm:top-[202px] max-w-[160px] bg-[#0c161e]/85 border border-white/20 rounded-lg px-2 py-0.5 text-[10px] font-bold z-25"
            >
              {hud.onlineHudText}
            </div>
          )}

          {/* Top-Right Online Server Badge & Scaled Speedometer Gauge */}
          {hud.onlineConnected && (
            <div
              id="onlineBadge"
              className="absolute top-2 right-2 flex flex-col items-end gap-1 z-25 pointer-events-auto scale-90 origin-top-right"
            >
              <div className="bg-[#0b131c]/90 border border-emerald-500/40 rounded-xl px-2 py-0.5 text-right shadow-lg">
                <div className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>ONLINE · {hud.roomCode || 'ROOM'} · {hud.onlineMembers.length + 1} أونلاين</span>
                </div>
              </div>

              <div className="bg-[#0a1017]/95 border border-white/15 rounded-xl p-1 text-right text-[10px] w-38 sm:w-44 shadow-xl hidden md:block">
                <div className="font-extrabold text-[#ffd54a] border-b border-white/15 pb-0.5 mb-0.5 flex justify-between">
                  <span>الأرباح</span>
                  <span>اللاعبون</span>
                </div>
                <div className="space-y-0.5 max-h-16 overflow-y-auto pr-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  {[{ name: playerName + ' (أنت)', money: hud.money }, ...hud.onlineMembers.filter(m => m.name !== playerName).map(m => ({ name: m.name, money: 0 }))].map((p, i) => (
                    <div key={i} className="flex justify-between items-center text-[10px] opacity-95">
                      <span className="text-[#2ee66b] font-bold">{AR(p.money)} ج.م</span>
                      <span className="truncate text-white">{p.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Top-Right Speedometer Gauge (Positioned at top right below online badge) */}
          <div
            id="speedGauge"
            dir="rtl"
            className={`fixed z-20 pointer-events-auto rounded-xl bg-[#0b1016]/95 border-2 border-[#ffc928]/80 shadow-xl overflow-hidden text-right w-32 sm:w-36 scale-95 origin-top-right ${
              hud.onlineConnected ? 'top-12 right-2' : 'top-2 right-2'
            }`}
          >
            <div
              className="w-full h-2"
              style={{
                background: 'repeating-linear-gradient(-45deg, #ffc928, #ffc928 6px, #18181b 6px, #18181b 12px)',
              }}
            />
            <div className="p-2 pt-0.5 flex flex-col">
              <div className="flex items-baseline justify-between" dir="ltr">
                <span className="text-2xl sm:text-3xl font-black text-white tabular-nums tracking-tighter">
                  {Math.round(hud.speedKmh)}
                </span>
                <span className="text-xl sm:text-2xl font-black text-[#ffc928] tabular-nums">
                  {toArabicDigits(Math.round(hud.speedKmh))}
                </span>
              </div>
              <div className="text-[9px] font-black text-[#ffc928] -mt-1 mb-1 text-right">كم/س</div>

              {/* Shift Turbo Bar */}
              <div className="w-full mb-1">
                <div className="w-full h-1.5 rounded-xs bg-black/70 overflow-hidden border border-cyan-400/50 p-0.5">
                  <div
                    className={`h-full transition-all duration-100 rounded-xs ${
                      hud.boosting
                        ? 'bg-gradient-to-r from-cyan-400 via-sky-300 to-white shadow-[0_0_6px_cyan]'
                        : 'bg-cyan-500/50'
                    }`}
                    style={{ width: hud.boosting ? '100%' : '35%' }}
                  />
                </div>
                <div className="text-[8px] font-black text-cyan-300 text-center uppercase mt-0.5">
                  SHIFT {hud.boosting ? '⚡ نشط' : ''}
                </div>
              </div>

              {/* Fuel Gauge E/F */}
              <div className="w-full pt-1 border-t border-white/15">
                <div className="flex items-center justify-between text-[8px] font-black text-white/80 mb-0.5" dir="ltr">
                  <span className="text-red-400">E</span>
                  <span className="text-[9px] text-[#ffe5a3]">⛽ {toArabicDigits(Math.round(hud.fuel))}٪</span>
                  <span className="text-emerald-400">F</span>
                </div>
                <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full transition-all duration-150"
                    style={{
                      width: `${Math.max(0, Math.min(100, hud.fuel))}%`,
                      backgroundColor: hud.fuel > 35 ? '#2ee66b' : hud.fuel > 15 ? '#ffc928' : '#ef4444',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Top-Center Utility Strip (Compact single row scaled down on mobile) */}
          <div className="absolute top-1.5 left-[100px] sm:left-[138px] right-[132px] sm:right-[150px] flex items-center justify-center gap-1 pointer-events-none z-20">
            <div className="flex items-center gap-1 pointer-events-auto scale-85 sm:scale-90 origin-top">
              <button
                id="bTouchToggle"
                type="button"
                onClick={toggleTouchControls}
                title="إظهار/إخفاء اللمس"
                className={`min-h-[26px] px-2 py-0.5 rounded-lg border text-[10px] font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  showTouchControls ? 'bg-[#ffc928] text-black border-[#ffe58f]' : 'bg-[#0c161e]/90 text-white border-white/35'
                }`}
              >
                <Gamepad2 className="w-3 h-3" />
                <span className="hidden sm:inline">{showTouchControls ? 'إخفاء اللمس' : 'إظهار اللمس'}</span>
              </button>

              <div className="min-h-[26px] px-2 py-0.5 rounded-lg bg-[#0c161e]/90 border border-white/25 flex items-center gap-1 text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.start();
                    egyptianRadio.togglePlay();
                  }}
                  className="w-4 h-4 rounded-full bg-[#ffc928]/20 border border-[#ffc928]/60 text-[#ffc928] flex items-center justify-center cursor-pointer"
                >
                  {radio.playing ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.start();
                    egyptianRadio.setCategory(radio.track.category === 'quran' ? 'songs' : 'quran');
                  }}
                  className="px-1 py-0.5 rounded font-extrabold bg-white/10 text-white/90 text-[9px]"
                >
                  {radio.track.category === 'quran' ? '🕌 قرآن' : '🎵 أغاني'}
                </button>
                <span className="font-extrabold text-[#ffe5a3] truncate max-w-[70px] sm:max-w-[110px]">
                  {radio.track.title}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.start();
                    egyptianRadio.nextTrack(true);
                  }}
                  className="w-4 h-4 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <SkipForward className="w-2.5 h-2.5" />
                </button>
              </div>

              <button
                id="bWeatherToggle"
                type="button"
                onClick={() => engineRef.current?.toggleRain()}
                title={hud.isRaining ? 'إيقاف المطر' : 'تشغيل المطر'}
                className={`min-h-[26px] px-2 py-0.5 rounded-lg border text-[10px] font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                  hud.isRaining
                    ? 'bg-sky-500/90 text-white border-sky-200 shadow-[0_0_8px_rgba(56,189,248,0.6)]'
                    : 'bg-[#0c161e]/90 text-white border-white/35 hover:border-sky-300/70'
                }`}
              >
                {hud.isRaining ? <CloudRain className="w-3 h-3" /> : <Sun className="w-3 h-3 text-amber-300" />}
                <span className="hidden md:inline">{hud.isRaining ? 'مطر' : 'صافي'}</span>
              </button>
            </div>
          </div>

          {/* Mission Banner (Compact center banner) */}
          <div className="absolute top-[34px] sm:top-[40px] left-1/2 -translate-x-1/2 w-[calc(100vw-160px)] sm:w-auto sm:max-w-[380px] pointer-events-none z-20">
            <div
              id="mission"
              className={`bg-[#0c161e]/90 px-2.5 py-1 rounded-xl text-center border-b-2 shadow-lg scale-90 sm:scale-100 origin-top ${
                hud.isDest ? 'border-b-[#ff4d4d]' : 'border-b-[#2ee66b]'
              }`}
            >
              <div id="mTitle" className="text-[11px] sm:text-xs font-black leading-snug text-white">
                {hud.missionTitle}
              </div>
              <div id="mSub" className="text-[10px] sm:text-[11px] opacity-90 mt-0.5 text-amber-200">
                {hud.missionSub}
              </div>
            </div>

            {hud.selectedPin && (
              <div className="mt-1.5 flex items-center justify-center">
                <div className="pointer-events-auto inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#0c161e]/92 border border-[#ffc928]/70 shadow-[0_4px_16px_rgba(0,0,0,0.5)] backdrop-blur-sm">
                  <div
                    className="w-6 h-6 rounded-full bg-gradient-to-br from-[#ffc928] to-[#ef4444] text-[#1a0d00] flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(255,201,40,0.55)]"
                    title="اتجاه الوجهة"
                  >
                    <ArrowUp
                      className="w-3.5 h-3.5 stroke-[3] transition-transform duration-75"
                      style={{ transform: `rotate(${Math.round(hud.waypointDirDeg)}deg)` }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-extrabold leading-none">
                    <span className="text-amber-100 max-w-[130px] sm:max-w-[200px] truncate">
                      {hud.selectedPin.name}
                    </span>
                    <span className="text-[#ffc928] tabular-nums shrink-0">
                      {AR(hud.waypointDist)} م
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="إلغاء الوجهة"
                    title="إلغاء تحديد الوجهة"
                    onClick={() => engineRef.current?.clearPin()}
                    className="w-5 h-5 rounded-full bg-white/10 hover:bg-red-500/40 text-white/80 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Welcome Voice Banner (Appears when starting the game) */}
          {hud.welcomeBannerVisible && (
            <div
              className={`absolute left-1/2 -translate-x-1/2 z-30 pointer-events-none w-[min(92vw,420px)] ${
                hud.selectedPin ? 'top-[132px] sm:top-[142px]' : 'top-[106px] sm:top-[116px]'
              }`}
            >
              <div className="bg-gradient-to-r from-[#0a1522]/95 via-[#13263a]/95 to-[#0a1522]/95 border-2 border-[#ffc928] rounded-2xl px-4 py-2.5 text-center shadow-[0_0_24px_rgba(255,201,40,0.45)]">
                <div className="text-base sm:text-lg font-black text-[#ffc928] drop-shadow">
                  🚖 أهلاً بيك في تاكسي السماعنة
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-amber-100/90 mt-0.5">
                  قرية السماعنة — مركز فاقوس — محافظة الشرقية
                </div>
              </div>
            </div>
          )}

          {/* Toast Notification */}
          <div
            id="toast"
            className={`absolute top-[36%] left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0a1218]/90 border border-white/20 px-4 py-2 rounded-2xl text-base sm:text-xl font-extrabold text-center max-w-[88vw] transition-opacity duration-200 z-30 ${
              hud.toastVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {hud.toastText}
          </div>

          {/* Left Touch Steering Controls (Wheel or Buttons) */}
          {showTouchControls && (
            <div
              id="tcL"
              dir="ltr"
              className="absolute left-3 pointer-events-auto z-20"
              style={{ bottom: 'max(12px, env(safe-area-inset-bottom))' }}
            >
              {controlMode === 'wheel' ? (
                <SteeringWheel
                  onSteer={(r) => engineRef.current?.setSteeringWheelAngle(r)}
                  onHornStart={() => engineRef.current?.hornOn()}
                  onHornEnd={() => engineRef.current?.hornOff()}
                />
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="يسار"
                    className={`tb !w-12 !h-12 ${activeKeys.left ? 'on' : ''}`}
                    {...bindTouchKey('left')}
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    aria-label="يمين"
                    className={`tb !w-12 !h-12 ${activeKeys.right ? 'on' : ''}`}
                    {...bindTouchKey('right')}
                  >
                    ▶
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Smartphone Widget (Screenshots 1 & 2) */}
          <SmartphoneWidget
            isOpen={phoneOpen}
            onToggle={() => setPhoneOpen((prev) => !prev)}
            radio={radio}
            missionTitle={hud.missionTitle}
            missionSub={hud.missionSub}
            money={hud.money}
          />

          {/* Right Action & Touch Pedal Controls */}
          <div
            id="tcR"
            dir="ltr"
            className="absolute right-3 flex flex-col gap-2 items-end z-20"
            style={{ bottom: 'max(12px, env(safe-area-inset-bottom))' }}
          >
            {hud.onFoot && (
              <div
                dir="rtl"
                className="px-2 py-0.5 rounded-lg bg-emerald-950/90 border border-emerald-400/50 text-emerald-100 text-[10px] font-extrabold pointer-events-none"
              >
                🚶 ماشي على رجلك
              </div>
            )}

            {/* Smartphone Widget Toggle Button (Phone icon with [Z] badge on right side) */}
            <button
              type="button"
              aria-label="فتح الموبايل [Z]"
              onClick={() => setPhoneOpen((prev) => !prev)}
              className="relative pointer-events-auto w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 border-2 border-white shadow-lg flex items-center justify-center text-white text-xl active:scale-95 transition-transform"
            >
              📱
              <span className="absolute -bottom-1 -right-1 bg-[#ffc928] text-black text-[9px] font-black px-1 rounded-full border border-black shadow">
                [Z]
              </span>
            </button>

            {/* Action Top Row: Driving controls vs Walking interaction buttons */}
            {showTouchControls && (
              <div id="tcTopRow" className="flex flex-col gap-1.5 items-end pointer-events-auto">
                {hud.onFoot ? (
                  <>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.playerGreet()}
                      className="tb wide !h-10 !px-3 text-xs font-black bg-sky-600 hover:bg-sky-500 text-white shadow-lg"
                    >
                      👋 إلقاء التحية (E)
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.playerInteract()}
                      className="tb wide !h-10 !px-3 text-xs font-black bg-amber-500 hover:bg-amber-400 text-black shadow-lg"
                    >
                      💵 تفاعل / أجرة (F)
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.toggleFootMode()}
                      className="tb wide !h-10 !px-3 text-xs font-black bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg"
                    >
                      🚕 ركوب السيارة
                    </button>
                  </>
                ) : (
                  <div className="flex gap-2 items-center justify-end">
                    <button
                      type="button"
                      dir="rtl"
                      aria-label="النزول والمشي"
                      onClick={() => engineRef.current?.toggleFootMode()}
                      className="tb wide !h-10 !px-3 text-xs font-black !bg-[#121822]/90 !text-white"
                    >
                      🚶 نزول
                    </button>
                    <button
                      type="button"
                      aria-label="تيربو"
                      disabled={hud.turboState === 'cooldown'}
                      className={`tb wide !h-10 text-xs font-black relative overflow-hidden ${
                        hud.turboState === 'active'
                          ? '!bg-amber-400 !text-black shadow-[0_0_12px_amber]'
                          : hud.turboState === 'cooldown'
                            ? '!bg-zinc-700 !text-white/50 cursor-not-allowed'
                            : '!bg-cyan-600 !text-white'
                      }`}
                      {...(hud.turboState !== 'cooldown' ? bindTouchKey('boost') : {})}
                    >
                      {hud.turboState === 'active' && (
                        <div
                          className="absolute inset-0 bg-amber-300/30 transition-all pointer-events-none"
                          style={{ width: `${(hud.turboTimeLeft / 5) * 100}%` }}
                        />
                      )}
                      {hud.turboState === 'cooldown' && (
                        <div
                          className="absolute inset-0 bg-white/10 transition-all pointer-events-none"
                          style={{ width: `${(hud.turboCooldownLeft / 5) * 100}%` }}
                        />
                      )}
                      <span className="relative z-10">
                        {hud.turboState === 'ready' && '⚡ تيربو'}
                        {hud.turboState === 'active' && `⚡ نشط (${Math.ceil(hud.turboTimeLeft)}ث)`}
                        {hud.turboState === 'cooldown' && `⏳ شحن (${Math.ceil(hud.turboCooldownLeft)}ث)`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Emergency Fuel Can Button */}
            {hud.emergencyFuelAvailable && (
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-35 pointer-events-auto animate-bounce whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => engineRef.current?.emergencyRefuel()}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-black font-black text-xs sm:text-sm border-2 border-white shadow-[0_0_20px_rgba(255,165,0,0.8)] flex items-center gap-1.5 cursor-pointer"
                >
                  <span>⛽ جركن طوارئ (10 ج.م)</span>
                </button>
              </div>
            )}

            {/* Driving / Walking Touch Pedals */}
            {showTouchControls && (
              <div id="tcPedals" className="flex gap-2 items-center justify-end pointer-events-auto">
                <button
                  type="button"
                  className={`tb !w-12 !h-12 ${activeKeys.brake ? 'on' : ''}`}
                  {...bindTouchKey('brake')}
                >
                  {hud.onFoot ? 'جري' : '🛑'}
                </button>
                <button
                  type="button"
                  aria-label="رجوع للخلف"
                  className={`tb !w-12 !h-12 ${activeKeys.down ? 'on' : ''}`}
                  {...bindTouchKey('down')}
                >
                  ▼
                </button>
                <button
                  type="button"
                  aria-label="بنزين وتسارع"
                  className={`tb !w-12 !h-12 ${activeKeys.up ? 'on' : ''}`}
                  {...bindTouchKey('up')}
                >
                  ▲
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pause Overlay (Alexandria / Samaana style matching Screenshot 4) */}
      {hud.screen === 'pause' && (
        <div
          id="pauseOv"
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-3 sm:p-6"
        >
          <div className="flex flex-col md:flex-row gap-4 w-full max-w-4xl max-h-[92vh] overflow-y-auto">
            {/* Left Navigation Buttons Column (Screenshot 4) */}
            <div className="flex flex-col gap-2 w-full md:w-64 shrink-0">
              <div className="text-center md:text-right mb-2">
                <div className="flex items-center justify-center md:justify-start gap-1.5">
                  <span className="text-xl font-black text-[#ffc928]">🚖 تاكسي السماعنة</span>
                  <span className="text-[10px] bg-amber-500 text-black font-extrabold px-1.5 py-0.5 rounded">BETA</span>
                </div>
                <div className="text-xs text-white/60 font-mono tracking-wider">SAMAANATAXI.COM</div>
              </div>

              {/* 1. Resume */}
              <button
                type="button"
                onClick={() => engineRef.current?.resumeGame()}
                className="flex items-center justify-between px-4 py-3 rounded-2xl border-2 border-[#ffc928] bg-black/60 hover:bg-[#ffc928]/15 text-white font-black text-base transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-white/20 px-1.5 py-0.5 rounded text-white/90">Esc</span>
                  <span>كمل</span>
                </div>
                <span className="text-[#ffc928]">▶</span>
              </button>

              {/* 2. Map */}
              <button
                type="button"
                onClick={() => engineRef.current?.toggleMap()}
                className="flex items-center justify-between px-4 py-3 rounded-2xl border-2 border-white/20 bg-black/60 hover:border-[#ffc928] text-white font-black text-base transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-white/20 px-1.5 py-0.5 rounded text-white/90">G</span>
                  <span>الخريطة</span>
                </div>
                <span>🗺️</span>
              </button>

              {/* 3. Sound */}
              <button
                type="button"
                onClick={() => setPauseTab('sound')}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  pauseTab === 'sound'
                    ? 'border-[#ffc928] bg-[#ffc928]/15 text-[#ffc928]'
                    : 'border-white/20 bg-black/60 text-white hover:border-[#ffc928]'
                }`}
              >
                <span className="font-black text-base">الصوت</span>
                <span>🔊</span>
              </button>

              {/* 4. Controls */}
              <button
                type="button"
                onClick={() => setPauseTab('controls')}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  pauseTab === 'controls'
                    ? 'border-[#ffc928] bg-[#ffc928]/15 text-[#ffc928]'
                    : 'border-white/20 bg-black/60 text-white hover:border-[#ffc928]'
                }`}
              >
                <span className="font-black text-base">التحكم</span>
                <span>🎮</span>
              </button>

              {/* 5. Leaderboard */}
              <button
                type="button"
                onClick={() => setPauseTab('leaderboard')}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  pauseTab === 'leaderboard'
                    ? 'border-[#ffc928] bg-[#ffc928]/15 text-[#ffc928]'
                    : 'border-white/20 bg-black/60 text-white hover:border-[#ffc928]'
                }`}
              >
                <span className="font-black text-base">الترتيب</span>
                <span>🏆</span>
              </button>

              {/* 6. Graphics */}
              <button
                type="button"
                onClick={() => setPauseTab('graphics')}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  pauseTab === 'graphics'
                    ? 'border-[#ffc928] bg-[#ffc928]/15 text-[#ffc928]'
                    : 'border-white/20 bg-black/60 text-white hover:border-[#ffc928]'
                }`}
              >
                <span className="font-black text-base">الجرافيك</span>
                <span>⚙️</span>
              </button>

              {/* 7. About Game */}
              <button
                type="button"
                onClick={() => setPauseTab('about')}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  pauseTab === 'about'
                    ? 'border-[#ffc928] bg-[#ffc928]/15 text-[#ffc928]'
                    : 'border-white/20 bg-black/60 text-white hover:border-[#ffc928]'
                }`}
              >
                <span className="font-black text-base">حول اللعبة</span>
                <span>ℹ️</span>
              </button>

              {/* 8. Main Menu */}
              <button
                type="button"
                onClick={() => engineRef.current?.openMenu()}
                className="flex items-center justify-between px-4 py-3 rounded-2xl border-2 border-white/20 bg-black/60 hover:border-red-400 text-white font-black text-base transition-all cursor-pointer mt-1"
              >
                <span>القائمة الرئيسية</span>
                <span>🏠</span>
              </button>
            </div>

            {/* Right Content Panel (Screenshot 4) */}
            <div className="flex-1 bg-[#12161f]/95 border-2 border-white/20 rounded-3xl p-5 sm:p-6 text-right overflow-y-auto">
              {pauseTab === 'controls' && (
                <div>
                  <h3 className="text-2xl font-black text-[#ffc928] mb-4">التحكم</h3>
                  
                  {/* Controls Table matching Screenshot 4 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-bold bg-black/40 p-4 rounded-2xl border border-white/15">
                    {/* Column 1 */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">فرامل / رجوع</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">↓ S</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">فرامل يد / درفت</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">Space</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">انزل / اركب</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">F</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">شغلانات</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">J</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">الموبايل</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">P</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">الكلاكس</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">H</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white/85">الصوت</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">M</span>
                      </div>
                    </div>

                    {/* Column 2 */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">بنزين</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">↑ W</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">الدريكسيون</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">A D</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">تيربو</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">Shift</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">اتكلم / خد</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">E</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">الخريطة</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">G</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">الكاميرا</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">C</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-white/85">الراديو · المحطة التالية</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">R - N</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white/85">قفل الماوس 360</span>
                        <span className="bg-white/15 px-2 py-0.5 rounded text-amber-300 font-mono">2</span>
                      </div>
                    </div>
                  </div>

                  {/* Steering Wheel / Buttons Toggle option requested by user */}
                  <div className="mt-5 p-4 rounded-2xl bg-black/35 border border-white/15">
                    <div className="text-base font-extrabold text-[#ffc928] mb-2">
                      نوع التحكم على الموبايل والتابلت (جدون / أزرار):
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setControlMode('wheel');
                          localStorage.setItem('samaana_control_mode', 'wheel');
                        }}
                        className={`flex-1 py-3 px-4 rounded-xl font-extrabold text-sm border-2 cursor-pointer transition-all ${
                          controlMode === 'wheel'
                            ? 'bg-[#ffc928] text-black border-[#ffe58f] shadow-lg'
                            : 'bg-white/10 text-white border-white/20 hover:bg-white/15'
                        }`}
                      >
                        🎡 جدون تفاعلي (Steering Wheel)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setControlMode('buttons');
                          localStorage.setItem('samaana_control_mode', 'buttons');
                        }}
                        className={`flex-1 py-3 px-4 rounded-xl font-extrabold text-sm border-2 cursor-pointer transition-all ${
                          controlMode === 'buttons'
                            ? 'bg-[#ffc928] text-black border-[#ffe58f] shadow-lg'
                            : 'bg-white/10 text-white border-white/20 hover:bg-white/15'
                        }`}
                      >
                        🎛️ أزرار لمس (Buttons)
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {pauseTab === 'leaderboard' && (
                <div>
                  <h3 className="text-2xl font-black text-[#ffc928] mb-4">🏆 ترتيب سائقي السماعنة أونلاين</h3>
                  <div className="bg-black/40 rounded-2xl p-4 border border-white/15">
                    <div className="grid grid-cols-3 font-extrabold text-amber-300 text-sm border-b border-white/20 pb-2 mb-2">
                      <span>المركز</span>
                      <span>السائق</span>
                      <span className="text-left">إجمالي الأرباح</span>
                    </div>
                    <div className="space-y-2">
                      {[
                        { rank: '★', name: `${playerName || 'كابتن السماعنة'} (أنت)`, money: hud.money, icon: '🚖' },
                        { rank: '١', name: 'عمر المقاول الباشا', money: 6618, icon: '🥇' },
                        { rank: '٢', name: 'عبدالله البهي كليخة', money: 3790, icon: '🥈' },
                        { rank: '٣', name: 'دونجل البهلاوي السعداوي', money: 1895, icon: '🥉' },
                        { rank: '٤', name: 'الأسطى فايز الصعيدي', money: 1521, icon: '🎖️' },
                        { rank: '٥', name: 'محمود عبد السلام السماعنة', money: 1190, icon: '🎖️' },
                        { rank: '٦', name: 'محمد السيد', money: 950, icon: '🚖' },
                        { rank: '٧', name: 'محمد أيمن كليخة', money: 950, icon: '🚖' },
                        { rank: '٨', name: 'محمد جونيور', money: 950, icon: '🚖' },
                      ].map((item, idx) => (
                        <div key={idx} className="grid grid-cols-3 items-center text-sm font-bold py-1.5 border-b border-white/10 last:border-none">
                          <span className="flex items-center gap-1.5">
                            <span>{item.icon}</span>
                            <span>{item.rank}</span>
                          </span>
                          <span className="text-white">{item.name}</span>
                          <span className="text-left text-[#2ee66b] font-black">{AR(item.money)} ج.م</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {pauseTab === 'sound' && (
                <div>
                  <h3 className="text-2xl font-black text-[#ffc928] mb-4">إعدادات الصوت</h3>
                  <div className="space-y-4 bg-black/40 p-4 rounded-2xl border border-white/15">
                    <div>
                      <div className="flex justify-between text-sm font-bold mb-1 text-white">
                        <span>صوت المؤثرات والمحرك والفرامل</span>
                        <span>{AR(hud.sfxVol)}٪</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={hud.sfxVol}
                        onChange={(e) => engineRef.current?.setSfxVolume(Number(e.target.value) / 100)}
                        className="radio-slider w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-bold mb-1 text-white">
                        <span>صوت الراديو والقرآن الكريم</span>
                        <span>{AR(Math.round(radio.volume * 100))}٪</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(radio.volume * 100)}
                        onChange={(e) => {
                          gameAudio.start();
                          egyptianRadio.setVolume(Number(e.target.value) / 100);
                        }}
                        className="radio-slider w-full"
                      />
                    </div>
                  </div>
                </div>
              )}

              {pauseTab === 'graphics' && (
                <div>
                  <h3 className="text-2xl font-black text-[#ffc928] mb-4">الجرافيك والطقس</h3>
                  <div className="bg-black/40 p-4 rounded-2xl border border-white/15 space-y-4">
                    <div>
                      <div className="text-sm font-bold text-white mb-2">وقت اليوم في القرية:</div>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (hud.isNight) engineRef.current?.toggleTime();
                          }}
                          className={`py-3 rounded-xl font-black text-sm border-2 cursor-pointer ${
                            !hud.isNight ? 'bg-amber-400 text-black border-amber-200' : 'bg-white/10 text-white border-white/20'
                          }`}
                        >
                          ☀️ نهاري مشرق
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!hud.isNight) engineRef.current?.toggleTime();
                          }}
                          className={`py-3 rounded-xl font-black text-sm border-2 cursor-pointer ${
                            hud.isNight ? 'bg-indigo-600 text-white border-indigo-300' : 'bg-white/10 text-white border-white/20'
                          }`}
                        >
                          🌙 ليلي هادئ
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/15">
                      <div className="text-sm font-bold text-white mb-2">حالة الطقس والأمطار:</div>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => engineRef.current?.setWeather(false)}
                          className={`py-3 rounded-xl font-black text-sm border-2 cursor-pointer ${
                            !hud.isRaining ? 'bg-emerald-400 text-black border-emerald-200' : 'bg-white/10 text-white border-white/20'
                          }`}
                        >
                          🌤️ جو صافي
                        </button>
                        <button
                          type="button"
                          onClick={() => engineRef.current?.setWeather(true)}
                          className={`py-3 rounded-xl font-black text-sm border-2 cursor-pointer ${
                            hud.isRaining ? 'bg-sky-500 text-white border-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.5)]' : 'bg-white/10 text-white border-white/20'
                          }`}
                        >
                          🌧️ جو ممطر (مطر 3D)
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {pauseTab === 'about' && (
                <div>
                  <h3 className="text-2xl font-black text-[#ffc928] mb-4">حول اللعبة — تاكسي السماعنة 3D</h3>
                  <div className="bg-black/45 p-4 rounded-2xl border border-[#ffc928]/30 space-y-4">
                    <div className="relative rounded-2xl overflow-hidden border border-white/15 h-36 sm:h-44">
                      <img
                        src="/samaana-taxi-bg.jpg"
                        alt="تاكسي السماعنة"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex items-end p-3">
                        <div className="text-sm font-black text-[#ffc928]">
                          قرية السماعنة — مركز فاقوس — محافظة الشرقية
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-extrabold text-amber-300 mb-2.5">فريق تصميم وتطوير اللعبة:</div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {['محمد السيد', 'محمد أيمن كليخة', 'محمد جونيور'].map((dev) => (
                          <div
                            key={dev}
                            className="p-3 rounded-xl bg-white/5 border border-[#ffc928]/40 text-center font-black text-white shadow"
                          >
                            <div className="text-lg mb-0.5">🚖</div>
                            <div className="text-sm text-[#ffc928]">{dev}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-white/80 leading-relaxed m-0">
                      محاكي قيادة مصري ثلاثي الأبعاد داخل شوارع ومعالم قرية السماعنة، يضم تاكسي السماعنة الأصفر والأسود والتاكسي السيدان الرياضي والبيجو والمرسيدس والتوك توك، مع إذاعة القرآن الكريم والأغاني الكلاسيكية.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Vehicle Selection Menu */}
      {hud.screen === 'menu' && (
        <div
          id="menu"
          className="fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 overflow-auto touch-pan-y"
        >
          {/* Night Egyptian Village Taxi Backdrop (keeps center window clear for 3D vehicle preview) */}
          <img
            src="/samaana-taxi-bg.jpg"
            alt="خلفية تاكسي السماعنة الليلية"
            referrerPolicy="no-referrer"
            className="fixed inset-0 w-full h-full object-cover pointer-events-none opacity-75 z-0"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 42% 32% at 50% 48%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.88) 65%, rgba(0,0,0,1) 100%)',
              maskImage:
                'radial-gradient(ellipse 42% 32% at 50% 48%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.88) 65%, rgba(0,0,0,1) 100%)',
            }}
          />
          <div
            className="fixed inset-0 pointer-events-none z-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(8,18,26,0.82), rgba(8,18,26,0.12) 38%, rgba(8,18,26,0.12) 52%, rgba(8,18,26,0.92))',
            }}
          />

          {/* Top Bar: PWA Install & Player Triple Name & Friends */}
          <div className="relative z-30 flex flex-wrap items-center justify-between gap-2 w-full mb-1 sm:mb-0">
            <div className="flex items-center gap-2">
              <PWAInstallButton />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setTripleNameInput(playerName);
                  setNameError('');
                  setShowNameModal(true);
                }}
                title="اضغط لتعديل اسمك الثلاثي"
                className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#0f1d28]/95 border-2 border-[#ffc928] text-[#ffc928] font-black text-xs sm:text-sm shadow-lg flex items-center gap-2 cursor-pointer hover:bg-[#ffc928]/20 transition-all whitespace-nowrap"
              >
                <span className="text-base">🚖</span>
                <span className="text-white/80 font-bold text-xs">الكابتن:</span>
                <span className="text-amber-300 font-black">{playerName || 'سجّل اسمك الثلاثي'}</span>
                <span className="text-[10px] text-white/70 bg-white/10 hover:bg-white/20 px-1.5 py-0.5 rounded border border-white/20">
                  تعديل ✏️
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFriendsOpen(true)}
                className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#0f1d28]/95 border-2 border-[#ffc928] text-[#ffc928] font-black text-xs sm:text-sm shadow-lg flex items-center gap-2 cursor-pointer hover:bg-[#ffc928]/20 transition-all whitespace-nowrap"
              >
                👥 صحابك (FRIENDS)
              </button>
            </div>
          </div>

          <div className="text-center relative z-10">
            <h1
              className="m-0 font-extrabold text-[#ffc928]"
              style={{ fontSize: 'clamp(28px, 5vw, 48px)', textShadow: '0 3px 14px rgba(0,0,0,0.85)' }}
            >
              🚖 تاكسي السماعنة
            </h1>
            <p className="mt-1 mb-0 opacity-95 drop-shadow" style={{ fontSize: 'clamp(14px, 2.2vw, 19px)' }}>
              قرية السماعنة — مركز فاقوس — محافظة الشرقية
            </p>
            <div className="flex items-center justify-center gap-2 sm:gap-3 mt-1.5 flex-wrap">
              <span className="font-extrabold text-amber-300 drop-shadow" style={{ fontSize: 'clamp(16px, 2.6vw, 24px)' }}>
                محمد السيد
              </span>
              <span className="text-white/60 font-bold text-base">×</span>
              <span className="font-extrabold text-[#ffc928] drop-shadow" style={{ fontSize: 'clamp(16px, 2.6vw, 24px)' }}>
                محمد أيمن كليخة
              </span>
              <span className="text-white/60 font-bold text-base">×</span>
              <span className="font-extrabold text-amber-200 drop-shadow" style={{ fontSize: 'clamp(16px, 2.6vw, 24px)' }}>
                محمد جونيور
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white/85 font-semibold mt-0.5 mb-0 drop-shadow">
              تصميم وتطوير: محمد السيد &amp; محمد أيمن كليخة &amp; محمد جونيور
            </p>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-3 mt-4">
            <div id="cards" className="flex gap-2 sm:gap-2.5 flex-wrap justify-center max-w-[1080px]">
              {(Object.keys(VEH) as VehicleType[])
                .filter((k) => k !== 'micro')
                .map((k) => {
                const V = VEH[k];
                const sel = k === hud.curType;
                return (
                  <div
                    key={k}
                    onClick={() => engineRef.current?.setVehicle(k)}
                    className={`w-[146px] sm:w-[186px] rounded-2xl p-2 sm:p-2.5 cursor-pointer border-2 transition-transform hover:-translate-y-0.5 ${
                      sel
                        ? 'bg-[#0e1a24]/90 border-[#ffc928] shadow-lg'
                        : 'bg-[#0e1a24]/80 border-white/20'
                    }`}
                  >
                    <div className="text-sm sm:text-base font-extrabold">
                      {V.icon} {V.name}
                    </div>
                    <div className="text-[11px] opacity-85 my-1 hidden sm:block leading-snug">{V.desc}</div>
                    {k === 'taxi' && (
                      <div className="flex gap-2 my-1">
                        <span
                          title="تاكسي أصفر"
                          onClick={(e) => {
                            e.stopPropagation();
                            engineRef.current?.setVehicle('taxi', 'yellow');
                          }}
                          className={`w-5 h-5 rounded-full bg-[#d99000] border-2 inline-block ${
                            hud.taxiColor === 'yellow' ? 'border-white ring-2 ring-[#ffc928]' : 'border-white/40'
                          }`}
                        />
                        <span
                          title="تاكسي أبيض"
                          onClick={(e) => {
                            e.stopPropagation();
                            engineRef.current?.setVehicle('taxi', 'white');
                          }}
                          className={`w-5 h-5 rounded-full bg-[#f4f4f4] border-2 inline-block ${
                            hud.taxiColor === 'white' ? 'border-white ring-2 ring-[#ffc928]' : 'border-white/40'
                          }`}
                        />
                      </div>
                    )}
                    {(k === 'mercedes' || k === 'gclass') && (
                      <div className="flex gap-2 my-1">
                        <span
                          title="أسود ملكي"
                          onClick={(e) => {
                            e.stopPropagation();
                            engineRef.current?.setVehicle(k, 'black');
                          }}
                          className={`w-5 h-5 rounded-full bg-[#181b20] border-2 inline-block ${
                            hud.mercedesColor === 'black' ? 'border-white ring-2 ring-[#ffc928]' : 'border-white/40'
                          }`}
                        />
                        <span
                          title="فضي ألماني"
                          onClick={(e) => {
                            e.stopPropagation();
                            engineRef.current?.setVehicle(k, 'silver');
                          }}
                          className={`w-5 h-5 rounded-full bg-[#bec5cc] border-2 inline-block ${
                            hud.mercedesColor === 'silver' ? 'border-white ring-2 ring-[#ffc928]' : 'border-white/40'
                          }`}
                        />
                        <span
                          title="أبيض لؤلؤي"
                          onClick={(e) => {
                            e.stopPropagation();
                            engineRef.current?.setVehicle(k, 'white');
                          }}
                          className={`w-5 h-5 rounded-full bg-[#f2f4f7] border-2 inline-block ${
                            hud.mercedesColor === 'white' ? 'border-white ring-2 ring-[#ffc928]' : 'border-white/40'
                          }`}
                        />
                      </div>
                    )}
                    <div className="hidden sm:block space-y-1 mt-1.5">
                      {[
                        { label: 'السرعة', val: V.max / 35 },
                        { label: 'التسارع', val: V.acc / 14.5 },
                        { label: 'الثبات', val: V.hand },
                        { label: 'الأجرة', val: V.fare / 1.6 },
                      ].map((b) => (
                        <div key={b.label} className="flex items-center gap-2 text-[11px]">
                          <span className="w-10 opacity-85">{b.label}</span>
                          <i className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden block">
                            <b
                              className="block h-full"
                              style={{
                                width: `${Math.round(Math.max(0.1, Math.min(1, b.val)) * 100)}%`,
                                background: 'linear-gradient(90deg, #ffc928, #ff8a00)',
                              }}
                            />
                          </i>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Room / Wedding Mode & Radio Preview */}
            <div
              id="roomControls"
              className="flex flex-wrap gap-2 justify-center items-center bg-[#0e1a24]/95 border border-white/25 p-2.5 rounded-lg max-w-[780px]"
            >
              <label className="flex gap-1.5 items-center text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={hud.wedding}
                  onChange={(e) => engineRef.current?.setWeddingDesired(e.target.checked)}
                  className="w-5 h-5 accent-[#ffc928]"
                />
                زفة العريس بالمكنة
              </label>
              <input
                aria-label="الاسم الثلاثي للاعب"
                placeholder="الاسم الثلاثي..."
                value={playerName}
                onChange={(e) => {
                  setPlayerName(e.target.value);
                  try {
                    localStorage.setItem('samaana_player_name', e.target.value);
                  } catch {
                    // ignore
                  }
                }}
                maxLength={40}
                className="w-[145px] sm:w-[170px] font-bold text-xs sm:text-sm border border-white/30 rounded-md px-2 py-1.5 bg-white/10 text-white focus:outline-none focus:border-[#ffc928]"
              />
              <input
                aria-label="كود الغرفة"
                placeholder="كود الغرفة"
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(e.target.value)}
                maxLength={8}
                dir="ltr"
                className="w-[115px] font-bold text-sm border border-white/30 rounded-md px-2 py-1.5 bg-white/10 text-white"
              />
              <button
                type="button"
                onClick={() => {
                  const code = engineRef.current?.joinOnline(true, roomCodeInput, playerName);
                  if (code) setRoomCodeInput(code);
                }}
                className="border border-white/30 rounded-md bg-white/10 text-white px-3 py-1.5 font-bold text-sm cursor-pointer hover:bg-white/20"
              >
                إنشاء غرفة
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.joinOnline(false, roomCodeInput, playerName)}
                className="border border-white/30 rounded-md bg-white/10 text-white px-3 py-1.5 font-bold text-sm cursor-pointer hover:bg-white/20"
              >
                دخول غرفة
              </button>
              {hud.onlineConnected && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.leaveOnline()}
                  className="border border-white/30 rounded-md bg-white/10 text-white px-3 py-1.5 font-bold text-sm cursor-pointer hover:bg-white/20"
                >
                  لعب فردي
                </button>
              )}
              <div id="roomStatus" role="status" className="text-xs basis-full text-center text-[#ffc928] font-bold">
                {hud.roomStatus}
              </div>
            </div>

            <button
              id="startBtn"
              type="button"
              onClick={() => engineRef.current?.startGame()}
              className="border-0 rounded-2xl text-2xl font-extrabold px-11 py-3 text-[#2a1a00] cursor-pointer shadow-xl hover:brightness-105"
              style={{ background: 'linear-gradient(#ffd54a, #ff9f1c)' }}
            >
              ابدأ القيادة ▶
            </button>

            <div className="hidden md:block text-xs opacity-90 text-center leading-relaxed max-w-[940px]">
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">W A S D</kbd> أو{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">الأسهم</kbd> قيادة ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">Space</kbd> فرامل / جري ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">Shift</kbd> تيربو وتسريع السيارة ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">F</kbd> نزول / ركوب العربية ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">G</kbd> الصلاة في المسجد ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">H</kbd> بوري ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">C</kbd> تغيير الكاميرا ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">2</kbd> قفل / فتح الماوس (360°) ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">M</kbd> الخريطة ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">R</kbd> إعادة المركبة ·{' '}
              <kbd className="bg-white/20 border border-white/40 rounded px-1.5 py-0.5 font-bold mx-0.5">Esc</kbd> القائمة
              <br />
              وصّل الركاب للأسواق والمعالم: ادخل الحلقة <b className="text-[#2ee66b]">الخضراء</b> بسرعة هادئة ثم وصّل للحلقة{' '}
              <b className="text-[#ff6b6b]">الحمراء</b>.
            </div>
          </div>
        </div>
      )}

      {/* Friends System Modal */}
      {friendsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4" dir="rtl">
          <div className="w-full max-w-lg bg-[#0e1a24] border-2 border-[#ffc928] rounded-3xl p-5 sm:p-6 text-white shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-white/20 pb-3 mb-3">
              <h3 className="m-0 text-xl font-black text-[#ffc928] flex items-center gap-2">
                👥 قائمة الأصدقاء (Samaana Friends)
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFriendsOpen(false);
                  setSearchResult(null);
                  setSearchFeedback('');
                }}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer text-white"
              >
                ✕
              </button>
            </div>

            {/* Player's Official Identity Card */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-[#142332] to-[#0f1d28] border border-[#ffc928]/40 mb-3 shadow-md">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#ffc928]/20 border border-[#ffc928] flex items-center justify-center text-lg">
                  🚖
                </div>
                <div>
                  <div className="text-[11px] text-[#ffc928] font-bold">معرّفك الرسمي داخل اللعبة والأونلاين:</div>
                  <div className="text-sm font-black text-white">{playerName || 'لم يتم تسجيل الاسم بعد'}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTripleNameInput(playerName);
                  setNameError('');
                  setShowNameModal(true);
                }}
                className="text-xs text-[#ffc928] bg-[#ffc928]/10 hover:bg-[#ffc928]/20 border border-[#ffc928]/40 px-2.5 py-1.5 rounded-xl font-bold cursor-pointer transition-all whitespace-nowrap"
              >
                تعديل الاسم ✏️
              </button>
            </div>

            {/* Friend Search Bar with Search and Add Buttons */}
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="اكتب الاسم الثلاثي لصديقك للبحث..."
                value={friendSearch}
                onChange={(e) => {
                  setFriendSearch(e.target.value);
                  if (searchResult) {
                    setSearchResult(null);
                    setSearchFeedback('');
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearchFriend();
                }}
                className="flex-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/30 text-sm text-white focus:outline-none focus:border-[#ffc928]"
              />
              <button
                type="button"
                onClick={handleSearchFriend}
                className="px-3.5 py-2 rounded-xl bg-[#ffc928] text-black font-black text-sm hover:bg-[#ffe58f] cursor-pointer whitespace-nowrap"
              >
                🔍 بحث
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!friendSearch.trim()) return;
                  const newFriend: SamaanaFriend = {
                    name: friendSearch.trim(),
                    online: true,
                    playing: false,
                    room: '',
                    location: 'قرية السماعنة',
                  };
                  handleAddFriend(newFriend);
                  setFriendSearch('');
                }}
                className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-sm cursor-pointer whitespace-nowrap"
              >
                + ضيف
              </button>
            </div>

            {/* Search Result Card (if search was executed) */}
            {searchResult && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#1a2e3f] to-[#0f1d28] border-2 border-[#ffc928] mb-3 shadow-xl">
                <div className="text-xs font-bold text-amber-300 mb-2 flex items-center justify-between">
                  <span>{searchFeedback}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchResult(null);
                      setSearchFeedback('');
                    }}
                    className="text-white/60 hover:text-white text-xs cursor-pointer"
                  >
                    إغلاق النتيجة ✕
                  </button>
                </div>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                    <div>
                      <div className="text-base font-black text-white">{searchResult.name}</div>
                      <div className="text-xs text-white/75">
                        {searchResult.online
                          ? searchResult.playing
                            ? `🎮 يلعب الآن في سيرفر ${searchResult.room} (${searchResult.location})`
                            : '🟢 متصل أونلاين في القرية'
                          : '🔴 غير متصل حالياً'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddFriend(searchResult)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
                        friends.some((f) => f.name === searchResult.name)
                          ? 'bg-white/10 text-emerald-300 border-emerald-400/50'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-black border-transparent'
                      }`}
                    >
                      {friends.some((f) => f.name === searchResult.name) ? 'صديق مضاف ✅' : '+ إرسال طلب صداقة'}
                    </button>
                    {searchResult.room && (
                      <button
                        type="button"
                        onClick={() => handleJoinFriend(searchResult)}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-l from-sky-400 to-sky-500 hover:brightness-110 text-black text-xs font-black cursor-pointer shadow flex items-center gap-1"
                      >
                        انضمام 🚀
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Auto Accept Requests Switch */}
            <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10 mb-3">
              <span className="text-xs font-bold text-white/90">استقبال طلبات الصداقة تلقائياً</span>
              <button
                type="button"
                onClick={() => {
                  const nextVal = !acceptRequests;
                  setAcceptRequests(nextVal);
                  try {
                    localStorage.setItem('samaana_accept_requests', nextVal ? '1' : '0');
                  } catch {
                    // ignore
                  }
                }}
                className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center cursor-pointer ${
                  acceptRequests ? 'bg-emerald-500 justify-end' : 'bg-zinc-600 justify-start'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white shadow-md" />
              </button>
            </div>

            {/* Friends List with Real-time Filter */}
            <div className="space-y-2 overflow-y-auto pr-1 flex-1">
              <div className="text-[11px] font-bold text-white/60 mb-1">
                قائمة الأصدقاء ({friends.length}):
              </div>
              {friends
                .filter((f) => !friendSearch.trim() || f.name.toLowerCase().includes(friendSearch.toLowerCase().trim()))
                .map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-3 h-3 rounded-full ${f.online ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-zinc-500'}`} />
                      <div>
                        <div className="text-sm font-black text-white">{f.name}</div>
                        <div className="text-[11px] text-white/70">
                          {f.online
                            ? f.playing
                              ? `🎮 يلعب الآن في سيرفر ${f.room} (${f.location})`
                              : '🟢 متصل أونلاين'
                            : '🔴 غير متصل'}
                        </div>
                      </div>
                    </div>
                    {f.online && f.playing && f.room && (
                      <button
                        type="button"
                        onClick={() => handleJoinFriend(f)}
                        className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-black text-xs font-black cursor-pointer shadow flex items-center gap-1"
                      >
                        انضمام 🚀
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* First-Time & Edit Triple Name Registration Modal */}
      {showNameModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          dir="rtl"
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#0b1723] border-2 border-[#ffc928] p-6 sm:p-7 text-white shadow-[0_20px_60px_rgba(0,0,0,0.85)] relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button only enabled if player already has a valid saved name */}
            {playerName && playerName.trim().split(/\s+/).filter(Boolean).length >= 3 && (
              <button
                type="button"
                onClick={() => setShowNameModal(false)}
                className="absolute top-5 left-5 w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer text-white"
                title="إغلاق"
              >
                ✕
              </button>
            )}

            <div className="text-center mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#ffd54a] to-[#ca8a04] p-0.5 mx-auto mb-3 shadow-lg flex items-center justify-center">
                <img
                  src="/apple-touch-icon.png"
                  alt="تاكسي السماعنة 3D"
                  className="w-full h-full rounded-[14px] object-cover"
                />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#ffc928] m-0 drop-shadow">
                مرحباً بك في تاكسي السماعنة 3D 🚖
              </h2>
              <p className="text-xs sm:text-sm text-white/80 mt-1.5 mb-0 leading-relaxed">
                سجّل اسمك الثلاثي الرسمي لتبدأ رحلتك بين أهالي فاقوس والشرقية وتلعب مع صحابك أونلاين.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-white/90 mb-1.5">
                  اكتب اسمك الثلاثي (الاسم واسم الأب واسم العائلة):
                </label>
                <input
                  type="text"
                  value={tripleNameInput}
                  onChange={(e) => {
                    setTripleNameInput(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveTripleName();
                  }}
                  placeholder="مثال: محمد أيمن كليخة"
                  maxLength={40}
                  className={`w-full px-4 py-3 rounded-2xl bg-black/60 border-2 ${
                    nameError ? 'border-rose-500' : 'border-[#ffc928]/60 focus:border-[#ffc928]'
                  } text-base font-bold text-white focus:outline-none shadow-inner transition-colors`}
                  autoFocus
                />
              </div>

              {/* Word Count Feedback Indicator */}
              {(() => {
                const words = tripleNameInput.trim().split(/\s+/).filter(Boolean);
                if (words.length >= 3) {
                  return (
                    <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 rounded-xl">
                      <span>✅</span>
                      <span>الاسم الثلاثي مكتمل ({words.length} كلمات): {tripleNameInput.trim()}</span>
                    </div>
                  );
                }
                if (words.length === 2) {
                  return (
                    <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 px-3 py-2 rounded-xl">
                      <span>⚠️</span>
                      <span>الاسم ثنائي (كلمتان فقط) — يرجى إضافة اسم العائلة ليكتمل الاسم الثلاثي</span>
                    </div>
                  );
                }
                if (words.length === 1) {
                  return (
                    <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 px-3 py-2 rounded-xl">
                      <span>⚠️</span>
                      <span>الاسم مفرد (كلمة واحدة) — يرجى كتابة الاسم الثلاثي كاملاً (مثال: محمد أيمن كليخة)</span>
                    </div>
                  );
                }
                return (
                  <div className="text-[11px] text-white/60">
                    * يشترط كتابة ٣ كلمات على الأقل لتسجيل هويتك الرسمية بين أصحابك وسائقي القرية.
                  </div>
                );
              })()}

              {nameError && (
                <div className="text-xs font-extrabold text-rose-300 bg-rose-500/20 border border-rose-500/40 p-2.5 rounded-xl text-center">
                  {nameError}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveTripleName}
              className="mt-5 w-full py-3.5 rounded-2xl bg-gradient-to-l from-[#ffd447] via-[#ffc928] to-[#f59e0b] text-[#09141f] font-black text-base shadow-[0_6px_20px_rgba(255,201,40,0.4)] hover:brightness-105 active:scale-[0.99] cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              <span>حفظ الاسم ودخول السماعنة 🚕</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
