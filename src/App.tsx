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
} from 'lucide-react';
import { gameAudio } from './game/audio';
import { SamaanaGameEngine, type HudSnapshot } from './game/engine';
import { CLASSIC_EGYPTIAN_TRACKS, egyptianRadio, type RadioStateSnapshot } from './game/radio';
import { LOCS } from './game/rules';
import { VEH, type VehicleType } from './game/vehicles';

const AR = (n: number) => Math.round(n).toLocaleString('ar-EG');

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
  roomCode: '',
  playerName: 'أسطى',
  villageName: 'السماعنة',
  joinNotice: '',
  micOn: false,
  voiceStatus: 'off',
  voiceLevel: 0,
  gaugeStyle: 0,
  rain: false,
  drifting: false,
  waypointActive: false,
  waypointDist: 0,
  waypointBearing: 0,
  waypointName: '',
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
  canSit: false,
  isSitting: false,
  chairName: '',
  mouseLocked: false,
  boosting: false,
  loadError: null,
};

export default function App() {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const bigMapRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SamaanaGameEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [radio, setRadio] = useState<RadioStateSnapshot>(() => egyptianRadio.getSnapshot());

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

  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return localStorage.getItem('samaana_player_name') || '';
    } catch {
      return '';
    }
  });
  const [nameConfirmed, setNameConfirmed] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem('samaana_player_name'));
    } catch {
      return false;
    }
  });
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [mapFilter, setMapFilter] = useState<'all' | 'market' | 'landmark'>('all');
  const [activeKeys, setActiveKeys] = useState<Record<string, boolean>>({});
  const [isPortrait, setIsPortrait] = useState<boolean>(
    () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth
  );
  const [isSmallPhone, setIsSmallPhone] = useState<boolean>(
    () => typeof window !== 'undefined' && window.innerWidth < 700
  );
  const [hudCollapsed, setHudCollapsed] = useState(false);
  // الاتصال بالإنترنت: اللعبة تعمل بالكامل بدون إنترنت بعد أول زيارة (Service Worker).
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
      setIsSmallPhone(window.innerWidth < 700);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  useEffect(() => {
    return egyptianRadio.subscribe(setRadio);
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

  const bindTouchKey = (k: 'up' | 'down' | 'left' | 'right' | 'brake' | 'boost') => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      setActiveKeys((prev) => ({ ...prev, [k]: true }));
      engineRef.current?.setTouchControl(k, 1);
    },
    onPointerUp: () => {
      setActiveKeys((prev) => ({ ...prev, [k]: false }));
      engineRef.current?.setTouchControl(k, 0);
    },
    onPointerCancel: () => {
      setActiveKeys((prev) => ({ ...prev, [k]: false }));
      engineRef.current?.setTouchControl(k, 0);
    },
    onLostPointerCapture: () => {
      setActiveKeys((prev) => ({ ...prev, [k]: false }));
      engineRef.current?.setTouchControl(k, 0);
    },
  });

  const confirmName = (raw?: string) => {
    const name = (raw ?? playerName).trim().replace(/\s+/g, ' ');
    if (name.length < 2) return;
    setPlayerName(name);
    engineRef.current?.setPlayerName(name);
    try {
      localStorage.setItem('samaana_player_name', name);
    } catch {
      // ignore
    }
    setNameConfirmed(true);
  };

  const copyRoomCode = async (code: string) => {
    if (!code) return;
    const text = `تعالى العب تاكسي السماعنة معايا 🚕\nكود الغرفة: ${code}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'تاكسي السماعنة', text });
        return;
      }
    } catch {
      // ignore — fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(text);
      engineRef.current?.showToast('📋 تم نسخ كود الغرفة — ابعته لأصحابك', 2000);
    } catch {
      engineRef.current?.showToast(`كود الغرفة: ${code}`, 3000);
    }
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
      <canvas ref={glCanvasRef} id="gl" className="fixed inset-0 w-full h-full block" />

      {/* Loading Screen */}
      {hud.screen === 'loading' && (
        <div
          id="loading"
          className="fixed inset-0 z-50 flex items-center justify-center text-center"
          style={{ background: 'linear-gradient(#1b3a4b, #0d1b24)' }}
        >
          <div className="text-xl font-bold px-6">
            {!hud.loadError && (
              <div className="w-14 h-14 border-[6px] border-white/25 border-t-[#ffc928] rounded-full mx-auto mb-4 spin-loader" />
            )}
            <div id="loadTxt">
              {hud.loadError
                ? `حدث خطأ أثناء التحميل: ${hud.loadError}`
                : 'جاري تحميل قرية السماعنة والأسواق…'}
            </div>
          </div>
        </div>
      )}

      {/* Landscape Orientation Notice (phones held in portrait) */}
      {isPortrait && (
        <div
          id="rotateNotice"
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center text-center p-8 gap-4"
          style={{ background: 'linear-gradient(#132537, #070d14)' }}
        >
          <div className="text-6xl rotate-anim">📱</div>
          <div className="text-2xl font-extrabold text-[#ffc928]">لف الموبايل بالعرض</div>
          <p className="m-0 text-base opacity-90 max-w-[280px] leading-relaxed">
            اللعبة بتشتغل أحسن في وضع الشاشة العرضي (Landscape). لف جهازك بالعرض عشان تبدأ القيادة 🚕
          </p>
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
                    if (!mapDragRef.current.multiTouch && mapDragRef.current.moved < 6) {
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
                <span className="text-sky-400">📍 المؤشر المحدد</span>
                <span className="text-[#2ee66b]">● راكب / سوق</span>
                <span className="text-[#ff6b6b]">● الوجهة</span>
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
          {/* 3D Waypoint guidance: red arrow + remaining distance (meters) */}
          {hud.waypointActive && (
            <div
              id="wpChip"
              dir="rtl"
              className="absolute left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2a0505]/95 border-2 border-red-500 text-red-50 font-extrabold shadow-2xl pointer-events-none"
              style={{ top: 'max(3.1rem, calc(env(safe-area-inset-top) + 2.4rem))' }}
            >
              <span
                className="inline-block text-red-400"
                style={{ transform: `rotate(${hud.waypointBearing}deg)`, fontSize: '20px', lineHeight: 1 }}
                aria-hidden="true"
              >
                ▲
              </span>
              <span className="text-sm sm:text-base" dir="ltr">
                {AR(hud.waypointDist)} م
              </span>
              <span className="text-xs sm:text-sm opacity-85 hidden sm:inline max-w-[180px] truncate">
                {hud.waypointName}
              </span>
            </div>
          )}

          {/* Drift indicator badge */}
          {hud.drifting && !hud.onFoot && (
            <div
              id="driftBadge"
              dir="rtl"
              className="absolute bottom-[32%] left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-xl bg-orange-600/90 border-2 border-orange-300 text-white text-lg sm:text-2xl font-extrabold shadow-2xl drift-badge pointer-events-none"
            >
              🌀 تفحيط!
            </div>
          )}

          {/* Player Identity Badge (player name + village name) */}
          <div
            id="idBadge"
            className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#0c161e]/85 border border-[#ffc928]/50 text-xs sm:text-sm font-extrabold text-[#ffe5a3] whitespace-nowrap"
          >
            🚖 {hud.villageName} · 🧑‍✈️ {hud.playerName}
          </div>

          {/* Offline Mode Badge (اللعب الفردي يعمل بالكامل بدون إنترنت) */}
          {!isOnline && (
            <div
              id="offlineBadge"
              dir="rtl"
              title="الإنترنت مقطوع — كل المهام واللعب الفردي تعمل بشكل طبيعي"
              className="absolute top-[46px] left-1/2 -translate-x-1/2 z-30 px-2.5 py-0.5 rounded-full bg-[#3a2a05]/90 border border-[#ffc928]/60 text-[11px] sm:text-xs font-bold text-[#ffe5a3] whitespace-nowrap pointer-events-none"
            >
              📴 وضع بدون إنترنت
            </div>
          )}

          {/* Live Join Notice (a new player entered the room) */}
          {hud.joinNotice && (
            <div
              id="joinNotice"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[130px] z-40 px-5 py-3 rounded-2xl bg-[#0f2a17]/95 border-2 border-emerald-400 text-emerald-50 text-base sm:text-xl font-extrabold text-center shadow-2xl max-w-[88vw] join-notice-pop"
            >
              {hud.joinNotice}
            </div>
          )}
          {/* Top-Left Circular Minimap + Quick Map/Pause Buttons */}
          <div
            id="mapWrap"
            onClick={() => engineRef.current?.toggleMap()}
            title="اضغط لفتح الخريطة الكبيرة"
            className="absolute top-3 left-3 w-[108px] h-[108px] sm:w-[144px] sm:h-[144px] md:w-[164px] md:h-[164px] rounded-full border-[3px] border-white/85 overflow-hidden bg-[#3b5a2c] pointer-events-auto cursor-pointer"
            style={{ boxShadow: '0 4px 18px rgba(0,0,0,0.5)' }}
          >
            <canvas ref={minimapRef} id="map" width={344} height={344} className="w-full h-full block" />
          </div>

          <div className="absolute left-3 top-[128px] sm:top-[164px] md:top-[184px] flex items-center gap-2">
            <button
              id="bPause"
              type="button"
              aria-label="إيقاف مؤقت"
              onClick={(e) => {
                e.stopPropagation();
                engineRef.current?.pauseGame();
              }}
              className="tb sm"
            >
              <Pause className="w-5 h-5" />
            </button>
            <button
              id="bMap"
              type="button"
              aria-label="فتح الخريطة"
              onClick={() => engineRef.current?.toggleMap()}
              className="tb sm"
            >
              🗺
            </button>
          </div>

          {hud.onlineHudText && (
            <div
              id="onlineHUD"
              className="absolute left-3 top-[186px] sm:top-[228px] md:top-[248px] max-w-[180px] bg-[#0c161e]/85 border border-white/20 rounded-lg px-2.5 py-1 text-xs font-bold"
            >
              {hud.onlineHudText}
            </div>
          )}

          {/* Top-Right Money, Rides, Speed & Day/Night Toggle */}
          <div
            id="money"
            className="absolute top-3 right-3 bg-[#0c161e]/85 border border-white/15 px-3 py-2 md:px-4 md:py-2.5 rounded-xl text-right min-w-[116px] sm:min-w-[148px]"
          >
            <div id="moneyTxt" className="text-lg sm:text-2xl font-extrabold text-[#ffc928] leading-tight tabular-nums">
              {AR(hud.money)} ج.م
            </div>
            <div id="ridesTxt" className="text-xs sm:text-sm opacity-90 tabular-nums">
              الرحلات: {AR(hud.rides)}
            </div>
            <div id="speedTxt" className="text-sm sm:text-lg font-bold mt-0.5 tabular-nums flex items-center justify-end gap-1.5">
              {hud.boosting && (
                <span className="text-[11px] font-extrabold text-[#ff9f1c] bg-amber-500/20 border border-amber-400/50 rounded px-1.5 py-0.5">
                  ⚡ تيربو
                </span>
              )}
              <span>{AR(hud.speedKmh)} كم/س</span>
            </div>

            {/* Fuel Progress Bar */}
            <div className="mt-1.5" title="مستوى البنزين في المركبة">
              <div className="flex items-center justify-between text-[11px] font-bold mb-0.5">
                <span className={hud.fuel <= 15 ? 'text-red-300' : 'text-[#ffe5a3]'}>⛽ البنزين</span>
                <span className="tabular-nums text-white/95">{AR(hud.fuel)}٪</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden border border-white/15">
                <div
                  className="h-full transition-[width] duration-150"
                  style={{
                    width: `${Math.max(0, Math.min(100, hud.fuel))}%`,
                    backgroundColor:
                      hud.fuel > 40 ? '#2ee66b' : hud.fuel > 18 ? '#ffc928' : '#ef4444',
                  }}
                />
              </div>
              {hud.nearGasStation && (
                <div className="text-[10px] font-extrabold text-amber-300 mt-0.5 truncate">
                  ⛽ تموين: {hud.nearGasStation}
                </div>
              )}
              {!hud.onFoot && hud.fuel <= 12 && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.emergencyRefuel()}
                  className="mt-1.5 w-full py-1 px-2 rounded-lg bg-amber-500 text-[#1f1200] font-extrabold text-[11px] cursor-pointer pointer-events-auto hover:bg-amber-400"
                >
                  ⛽ جركن طوارئ
                </button>
              )}
            </div>

            <button
              id="timeBtn"
              type="button"
              aria-label="تبديل الليل والنهار"
              aria-pressed={hud.isNight}
              onClick={() => engineRef.current?.toggleTime()}
              className="mt-1.5 w-full min-h-[28px] px-2 py-1 rounded-lg border border-white/30 bg-white/10 text-[#ffe5a3] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer pointer-events-auto hover:bg-white/20"
            >
              {hud.isNight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{hud.isNight ? 'ليل' : 'نهار'}</span>
            </button>
          </div>

          {/* Small-Phone Collapsed HUD Icon */}
          {isSmallPhone && hudCollapsed && (
            <button
              id="hudExpand"
              type="button"
              onClick={() => setHudCollapsed(false)}
              title="فتح شريط الأدوات"
              className="absolute top-2.5 left-1/2 -translate-x-1/2 z-30 w-9 h-9 rounded-full bg-[#0c161e]/92 border border-white/30 text-[#ffc928] text-lg flex items-center justify-center cursor-pointer pointer-events-auto"
            >
              ⚙️
            </button>
          )}

          {/* Top-Center Stack: Utility Strip (Touch + Mouse Lock + Radio) above Mission Banner (never overlaps) */}
          <div className={`absolute top-2.5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 w-[calc(100vw-244px)] sm:w-[calc(100vw-340px)] lg:w-[min(860px,calc(100vw-340px))] pointer-events-none z-20 ${
            isSmallPhone && hudCollapsed ? 'hidden' : ''
          }`}>
            {/* Utility Strip: Touch Controls Toggle + Mouse Lock + Continuous Classic Egyptian Radio */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 w-full pointer-events-auto">
              {isSmallPhone && (
                <button
                  type="button"
                  onClick={() => setHudCollapsed(true)}
                  title="تصغير شريط الأدوات"
                  className="min-h-[32px] px-2 py-1 rounded-lg border border-white/30 bg-[#0c161e]/88 text-white/90 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  🔽 تصغير
                </button>
              )}
              {/* Small Top Button to Manually Show/Hide Touch Controls */}
              <button
                id="bTouchToggle"
                type="button"
                onClick={toggleTouchControls}
                title="إظهار أو إخفاء أزرار اللمس"
                className={`min-h-[32px] px-2 sm:px-2.5 py-1 rounded-lg border text-[11px] sm:text-xs font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                  showTouchControls
                    ? 'bg-[#ffc928] text-[#221600] border-[#ffe58f]'
                    : 'bg-[#0c161e]/88 text-white/90 border-white/30 hover:bg-[#162736]'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="hidden sm:inline">
                  {showTouchControls ? 'إخفاء أزرار اللمس' : 'إظهار أزرار اللمس'}
                </span>
                <span className="sm:hidden">{showTouchControls ? 'إخفاء اللمس' : 'إظهار اللمس'}</span>
              </button>

              {/* Desktop Mouse Lock Toggle (Also toggled by pressing key 2) */}
              <button
                id="bMouseLock"
                type="button"
                onClick={() => engineRef.current?.toggleMouseLock()}
                title="قفل أو فك قفل الماوس للنظر 360 درجة (زر 2)"
                className={`hidden md:flex min-h-[32px] px-2.5 py-1 rounded-lg border text-xs font-extrabold items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                  hud.mouseLocked
                    ? 'bg-[#2ee66b] text-[#052912] border-[#a7f3d0]'
                    : 'bg-[#0c161e]/88 text-white/90 border-white/30 hover:bg-[#162736]'
                }`}
              >
                {hud.mouseLocked ? <Lock className="w-3.5 h-3.5 shrink-0" /> : <Mouse className="w-3.5 h-3.5 shrink-0" />}
                <span>{hud.mouseLocked ? 'الماوس مقفول (2)' : 'قفل الماوس (2)'}</span>
              </button>

              {/* Continuous Real Egyptian Radio (Quran Radio Egypt & Egyptian Vocal Songs) */}
              <div className="min-h-[32px] px-2 py-1 rounded-lg bg-[#0c161e]/90 border border-white/25 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
                <button
                  type="button"
                  aria-label={radio.playing ? 'إيقاف البث' : 'تشغيل البث'}
                  onClick={() => {
                    gameAudio.start();
                    egyptianRadio.togglePlay();
                  }}
                  className="w-6 h-6 rounded-full bg-[#ffc928]/20 border border-[#ffc928]/60 text-[#ffc928] flex items-center justify-center cursor-pointer hover:bg-[#ffc928]/35 shrink-0"
                >
                  {radio.playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>

                {/* Quick Category Pills: Quran Radio vs Modern Egyptian Songs */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.start();
                      egyptianRadio.setCategory('quran');
                    }}
                    title="إذاعة القرآن الكريم"
                    className={`px-1.5 py-0.5 rounded font-extrabold cursor-pointer transition-colors ${
                      radio.track.category === 'quran'
                        ? 'bg-emerald-500 text-[#042116]'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    🕌 قرآن
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.start();
                      egyptianRadio.setCategory('songs');
                    }}
                    title="أغاني مصرية"
                    className={`px-1.5 py-0.5 rounded font-extrabold cursor-pointer transition-colors ${
                      radio.track.category === 'songs'
                        ? 'bg-[#ffc928] text-[#221600]'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    🎵 أغاني
                  </button>
                </div>

                <div className="flex items-center gap-1 max-w-[92px] sm:max-w-[140px] lg:max-w-[220px] truncate">
                  <Music className="w-3.5 h-3.5 text-[#ffc928] shrink-0 hidden sm:block" />
                  <span className="font-extrabold text-[#ffe5a3] truncate">
                    {radio.track.title}
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="المحطة التالية"
                  title="المحطة التالية"
                  onClick={() => {
                    gameAudio.start();
                    egyptianRadio.nextTrack(true);
                  }}
                  className="w-6 h-6 rounded-full bg-white/10 border border-white/25 text-white flex items-center justify-center cursor-pointer hover:bg-white/20 shrink-0"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-1 shrink-0" title="التحكم في الصوت">
                  <Volume2 className="w-3.5 h-3.5 text-sky-300" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(radio.volume * 100)}
                    aria-label="صوت الراديو"
                    onChange={(e) => {
                      gameAudio.start();
                      egyptianRadio.setVolume(Number(e.target.value) / 100);
                    }}
                    className="radio-slider w-12 sm:w-14 lg:w-20"
                  />
                </div>
              </div>
            </div>

            {/* Mission Banner (Flows cleanly below top utility strip on sm+, anchored below side HUDs on small phones) */}
            <div
              id="mission"
              className={`max-sm:absolute max-sm:top-[168px] max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:w-[calc(100vw-24px)] sm:static sm:translate-x-0 sm:w-auto sm:max-w-[min(540px,100%)] bg-[#0c161e]/86 px-3.5 py-2 rounded-xl text-center border-b-4 ${
                hud.isDest ? 'border-b-[#ff4d4d]' : 'border-b-[#2ee66b]'
              }`}
            >
              <div id="mTitle" className="text-sm sm:text-lg font-extrabold leading-snug">
                {hud.missionTitle}
              </div>
              <div id="mSub" className="text-xs sm:text-sm opacity-95 mt-0.5">
                {hud.missionSub}
              </div>
              {hud.missionBubble && (
                <div id="mBubble" className="text-xs sm:text-sm mt-1.5 px-2.5 py-1 rounded-lg bg-white/15">
                  💬 {hud.missionBubble}
                </div>
              )}
              {hud.selectedPin && (
                <div className="mt-1 flex items-center justify-center gap-1.5 text-xs text-sky-300 font-bold">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    مؤشر الخريطة: {hud.selectedPin.name} (
                    {AR(Math.hypot(hud.selectedPin.x - hud.playerX, hud.selectedPin.z - hud.playerZ))} م)
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Toast Notification */}
          <div
            id="toast"
            className={`absolute top-[36%] left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0a1218]/90 border border-white/20 px-5 py-3 rounded-2xl text-lg sm:text-2xl font-extrabold text-center max-w-[88vw] leading-relaxed transition-opacity duration-200 ${
              hud.toastVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {hud.toastText}
          </div>

          {/* Left Touch Steering Controls — Always shown on touch devices or when toggled on! */}
          {showTouchControls && (
            <div
              id="tcL"
              dir="ltr"
              className="absolute left-3 sm:left-5 flex gap-2 sm:gap-4"
              style={{
                bottom: 'max(16px, env(safe-area-inset-bottom))',
                left: 'max(0.75rem, env(safe-area-inset-left))',
              }}
            >
              <button
                type="button"
                aria-label="يسار"
                className={`tb ${activeKeys.left ? 'on' : ''}`}
                {...bindTouchKey('left')}
              >
                ◀
              </button>
              <button
                type="button"
                aria-label="يمين"
                className={`tb ${activeKeys.right ? 'on' : ''}`}
                {...bindTouchKey('right')}
              >
                ▶
              </button>
            </div>
          )}

          {/* Right Action & Touch Pedal Controls */}
          <div
            id="tcR"
            dir="ltr"
            className="absolute right-3 sm:right-5 flex flex-col gap-2.5 sm:gap-3 items-end"
            style={{
              bottom: 'max(16px, env(safe-area-inset-bottom))',
              right: 'max(0.75rem, env(safe-area-inset-right))',
            }}
          >
            {hud.onFoot && (
              <div
                dir="rtl"
                className="px-2.5 py-1 rounded-lg bg-emerald-950/90 border border-emerald-400/50 text-emerald-100 text-[11px] sm:text-xs font-extrabold pointer-events-none"
              >
                🚶 ماشي على رجلك · ادخل البيوت والمساجد
              </div>
            )}

            {/* Mosque Prayer Action Button — appears when entering / standing inside a mosque */}
            {hud.onFoot && (hud.canPray || hud.isPraying) && (
              <button
                id="bPray"
                type="button"
                dir="rtl"
                onClick={() => engineRef.current?.togglePray()}
                className={`pointer-events-auto px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-extrabold cursor-pointer shadow-lg transition-colors ${
                  hud.isPraying
                    ? 'bg-amber-400 text-[#221500] border-amber-200 hover:bg-amber-300'
                    : 'bg-emerald-500 text-[#032015] border-emerald-200 hover:bg-emerald-400'
                }`}
              >
                {hud.isPraying
                  ? '🧍 قيام / إنهاء الصلاة (G)'
                  : `🕌 صلِّ في ${hud.mosqueName || 'المسجد'} (G)`}
              </button>
            )}

            {/* Beach Chair Sitting Action Button — appears near any umbrella chair at بحر السماعنة */}
            {hud.onFoot && (hud.canSit || hud.isSitting) && (
              <button
                id="bSit"
                type="button"
                dir="rtl"
                onClick={() => engineRef.current?.toggleSit()}
                className={`pointer-events-auto px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-extrabold cursor-pointer shadow-lg transition-colors ${
                  hud.isSitting
                    ? 'bg-amber-400 text-[#221500] border-amber-200 hover:bg-amber-300'
                    : 'bg-sky-500 text-[#04202e] border-sky-200 hover:bg-sky-400'
                }`}
              >
                {hud.isSitting ? '🚶 قيام' : '🪑 جلوس على الكرسي'}
              </button>
            )}

            <div className="flex gap-2 sm:gap-2.5 items-center flex-wrap justify-end">
              <button
                id="bFoot"
                type="button"
                dir="rtl"
                aria-label={hud.onFoot ? 'ركوب العربية' : 'النزول والمشي'}
                onClick={() => engineRef.current?.toggleFootMode()}
                className={`tb wide tb-foot !px-3 font-extrabold ${
                  hud.onFoot ? '!bg-emerald-500 !text-[#031d13] !border-emerald-200' : ''
                }`}
              >
                {hud.onFoot ? '🚕 ركوب' : '🚶 نزول'}
              </button>
              {!hud.onFoot && (
                <button
                  id="bHorn"
                  type="button"
                  aria-label="بوري"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {
                      // ignore
                    }
                    setActiveKeys((p) => ({ ...p, horn: true }));
                    engineRef.current?.hornOn();
                  }}
                  onPointerUp={() => {
                    setActiveKeys((p) => ({ ...p, horn: false }));
                    engineRef.current?.hornOff();
                  }}
                  onPointerCancel={() => {
                    setActiveKeys((p) => ({ ...p, horn: false }));
                    engineRef.current?.hornOff();
                  }}
                  onLostPointerCapture={() => {
                    setActiveKeys((p) => ({ ...p, horn: false }));
                    engineRef.current?.hornOff();
                  }}
                  className={`tb sm ${activeKeys.horn ? 'on' : ''}`}
                >
                  📯
                </button>
              )}
              <button
                id="bCam"
                type="button"
                aria-label="تغيير الكاميرا"
                onClick={() => engineRef.current?.cycleCam()}
                className="tb sm"
              >
                🎥
              </button>
              <button
                id="bCamReset"
                type="button"
                dir="rtl"
                aria-label="إعادة ضبط الكاميرا"
                title="🔄 إعادة ضبط الكاميرا خلف السيارة"
                onClick={() => engineRef.current?.resetCamera()}
                className="tb sm"
              >
                🔄
              </button>
              <button
                id="bMute"
                type="button"
                aria-label="كتم أو تشغيل صوت اللعبة"
                onClick={() => engineRef.current?.toggleMute()}
                className="tb sm"
              >
                {hud.muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>

              {/* Voice Microphone (talk with friends in the room) */}
              <button
                id="bMic"
                type="button"
                dir="rtl"
                aria-label="مايكروفون التحدث"
                title="تحدث مع أصحابك في الغرفة"
                onClick={() => engineRef.current?.toggleMic()}
                className={`tb sm relative overflow-hidden ${
                  hud.micOn ? '!bg-emerald-500 !text-[#031d13] !border-emerald-200' : ''
                }`}
              >
                {hud.micOn ? '🎤' : '🎙️'}
                {hud.micOn && (
                  <span
                    className="absolute bottom-0 left-0 right-0 bg-emerald-300/70 transition-[height] duration-75"
                    style={{ height: `${Math.min(100, hud.voiceLevel * 1.6)}%` }}
                  />
                )}
              </button>

              {/* Gauge Style Cycler */}
              <button
                id="bGauge"
                type="button"
                dir="rtl"
                aria-label="تغيير شكل العدادات"
                title="تغيير شكل عدادات السرعة والبنزين"
                onClick={() => engineRef.current?.cycleGauge()}
                className="tb sm"
              >
                🎛️
              </button>

              {/* Rain On/Off Toggle */}
              <button
                id="bRain"
                type="button"
                dir="rtl"
                aria-label="تشغيل أو إيقاف الأمطار"
                aria-pressed={hud.rain}
                title="تشغيل / إيقاف الأمطار (N)"
                onClick={() => engineRef.current?.toggleRain()}
                className={`tb sm ${hud.rain ? '!bg-sky-500 !text-white !border-sky-200 rain-active' : ''}`}
              >
                🌧️
              </button>

              {/* Mark Mission Waypoint on the map */}
              <button
                id="bWaypoint"
                type="button"
                dir="rtl"
                aria-label="وضع علامة مسار"
                title="ضع علامة مسار (Waypoint) على الخريطة"
                onClick={() => engineRef.current?.markMissionWaypoint()}
                className="tb sm"
              >
                📍
              </button>
            </div>

            {/* Driving / Walking Touch Pedals — Always shown on touchscreens regardless of screen size! */}
            {showTouchControls && (
              <div id="tcPedals" className="grid grid-cols-2 gap-2 sm:gap-2.5">
                <button
                  type="button"
                  aria-label={hud.onFoot ? 'جري' : 'دريفت — فرامل اليد'}
                  className={`tb pedal tb-drift font-extrabold ${activeKeys.brake ? 'on drift-on' : ''}`}
                  {...bindTouchKey('brake')}
                >
                  {hud.onFoot ? 'جري' : 'دريفت'}
                </button>
                {!hud.onFoot ? (
                  <button
                    type="button"
                    aria-label="تيربو — تسريع قوي"
                    className={`tb pedal tb-turbo font-extrabold ${activeKeys.boost || hud.boosting ? 'on' : ''}`}
                    {...bindTouchKey('boost')}
                  >
                    تيربو
                  </button>
                ) : (
                  <span aria-hidden="true" />
                )}
                <button
                  type="button"
                  aria-label={hud.onFoot ? 'مشي للخلف' : 'رجوع للخلف'}
                  className={`tb pedal tb-back font-extrabold ${activeKeys.down ? 'on' : ''}`}
                  {...bindTouchKey('down')}
                >
                  رجوع
                </button>
                <button
                  type="button"
                  aria-label={hud.onFoot ? 'مشي للأمام' : 'بنزين وتسارع'}
                  className={`tb pedal tb-gas font-extrabold ${activeKeys.up ? 'on' : ''}`}
                  {...bindTouchKey('up')}
                >
                  {hud.onFoot ? 'تقدّم' : 'بنزين'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {hud.screen === 'pause' && (
        <div
          id="pauseOv"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#060c14]/80 p-4"
        >
          <div className="bg-[#0e1a24] border-2 border-white/25 rounded-2xl p-6 text-center w-full max-w-[360px]">
            <div className="text-2xl font-extrabold text-[#ffc928] mb-4">⏸ اللعبة متوقفة</div>
            <button
              id="pResume"
              type="button"
              onClick={() => engineRef.current?.resumeGame()}
              className="block w-full my-2 py-3 rounded-xl font-extrabold text-lg text-[#2a1a00] cursor-pointer"
              style={{ background: 'linear-gradient(#ffd54a, #ff9f1c)' }}
            >
              ▶ استكمال القيادة
            </button>
            <button
              id="pChange"
              type="button"
              onClick={() => engineRef.current?.openMenu()}
              className="block w-full my-2 py-3 rounded-xl font-extrabold text-lg text-[#2a1a00] cursor-pointer"
              style={{ background: 'linear-gradient(#ffd54a, #ff9f1c)' }}
            >
              🚕 تغيير المركبة
            </button>

            {/* Radio Station & Volume Control */}
            <div className="mt-4 pt-3 border-t border-white/15 text-right">
              <div className="flex items-center justify-between text-sm font-bold mb-1.5">
                <span className="flex items-center gap-1.5 text-[#ffe5a3]">
                  <Music className="w-4 h-4 text-[#ffc928]" />
                  الراديو والقرآن ({AR(Math.round(radio.volume * 100))}٪)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.start();
                      egyptianRadio.togglePlay();
                    }}
                    className="px-2 py-0.5 rounded bg-white/10 text-xs font-bold cursor-pointer"
                  >
                    {radio.playing ? 'إيقاف' : 'تشغيل'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.start();
                      egyptianRadio.nextTrack(true);
                    }}
                    className="px-2 py-0.5 rounded bg-white/10 text-xs font-bold cursor-pointer"
                  >
                    التالية ⏭
                  </button>
                </div>
              </div>
              <div className="text-xs text-sky-300 mb-2">
                📻 {radio.track.title} · {radio.track.artist}
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-[116px] overflow-y-auto mb-2 pr-0.5">
                {CLASSIC_EGYPTIAN_TRACKS.map((tr, idx) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => {
                      gameAudio.start();
                      egyptianRadio.setStation(idx);
                    }}
                    className={`text-right px-2 py-1 rounded text-[11px] font-bold truncate cursor-pointer border ${
                      radio.trackIndex === idx
                        ? 'bg-[#ffc928] text-[#221600] border-[#ffe58f]'
                        : 'bg-white/5 text-white/85 border-white/15 hover:bg-white/15'
                    }`}
                  >
                    {tr.category === 'quran' ? '🕌 ' : '🎵 '}
                    {tr.title}
                  </button>
                ))}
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

            {/* Game SFX Volume */}
            <div className="mt-4 text-right">
              <div className="text-sm font-bold mb-1.5">🔊 صوت المحرك والمؤثرات ({AR(hud.sfxVol)}٪)</div>
              <input
                id="pVol"
                type="range"
                min={0}
                max={100}
                value={hud.sfxVol}
                onChange={(e) => engineRef.current?.setSfxVolume(Number(e.target.value) / 100)}
                className="radio-slider w-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Name Entry Gate — أي اسم يكفي، بدون شرط الاسم الثلاثي */}
      {hud.screen === 'menu' && !nameConfirmed && (
        <div
          id="nameGate"
          className="fixed inset-0 z-20 flex items-center justify-center p-4"
          style={{ background: 'linear-gradient(#0f2233, #070d14)' }}
        >
          <div className="w-full max-w-[440px] bg-[#0e1a24]/95 border-2 border-[#ffc928]/50 rounded-2xl p-6 text-center shadow-2xl">
            <div className="text-5xl mb-2">🚖</div>
            <h1
              className="m-0 font-extrabold text-[#ffc928]"
              style={{ fontSize: 'clamp(24px, 5vw, 36px)' }}
            >
              تاكسي السماعنة
            </h1>
            <p className="mt-1 mb-4 text-sm opacity-90">
              قرية السماعنة — مركز فاقوس — محافظة الشرقية
            </p>
            <label className="block text-right text-sm font-bold mb-1.5 text-[#ffe5a3]">
              اسمك إيه يا أسطى؟
            </label>
            <input
              autoFocus
              aria-label="اسم اللاعب"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirmName();
              }}
              placeholder="اكتب اسمك هنا..."
              maxLength={20}
              className="w-full font-extrabold text-center text-lg border-2 border-white/30 focus:border-[#ffc928] rounded-xl px-3 py-3 bg-white/10 text-white outline-none"
            />
            <p className="mt-1.5 mb-3 text-[11px] opacity-70">
              حرفين على الأقل — أي اسم أو كنية تكفي للدخول فوراً
            </p>
            <button
              type="button"
              onClick={() => confirmName()}
              disabled={playerName.trim().length < 2}
              className={`w-full rounded-xl text-xl font-extrabold py-3 text-[#2a1a00] shadow-lg transition-opacity ${
                playerName.trim().length < 2 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:brightness-105'
              }`}
              style={{ background: 'linear-gradient(#ffd54a, #ff9f1c)' }}
            >
              يلا بينا ▶
            </button>
          </div>
        </div>
      )}

      {/* Main Vehicle Selection Menu */}
      {hud.screen === 'menu' && nameConfirmed && (
        <div
          id="menu"
          className="fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 overflow-auto touch-pan-y"
          style={{
            background:
              'linear-gradient(to bottom, rgba(8,18,26,0.85), rgba(8,18,26,0.12) 38%, rgba(8,18,26,0.12) 52%, rgba(8,18,26,0.92))',
          }}
        >
          <div className="text-center">
            <h1
              className="m-0 font-extrabold text-[#ffc928]"
              style={{ fontSize: 'clamp(28px, 5vw, 48px)', textShadow: '0 3px 12px rgba(0,0,0,0.6)' }}
            >
              🚖 تاكسي السماعنة
            </h1>
            <p className="mt-1 mb-0 opacity-95" style={{ fontSize: 'clamp(14px, 2.2vw, 19px)' }}>
              قرية السماعنة — مركز فاقوس — محافظة الشرقية
            </p>
            <div className="mt-1.5 flex items-center justify-center gap-2">
              <span
                className="font-extrabold text-emerald-300"
                style={{ fontSize: 'clamp(18px, 3vw, 28px)', textShadow: '0 2px 10px rgba(0,0,0,0.6)' }}
              >
                🧑‍✈️ {hud.playerName || playerName || 'أسطى'}
              </span>
              <button
                type="button"
                title="تغيير الاسم"
                onClick={() => setNameConfirmed(false)}
                className="text-xs font-bold px-2 py-0.5 rounded-lg border border-white/30 bg-white/10 text-white/90 cursor-pointer hover:bg-white/20"
              >
                ✏️ تغيير
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 mt-4">
            <div id="cards" className="flex gap-2 sm:gap-2.5 flex-wrap justify-center max-w-[1080px]">
              {(Object.keys(VEH) as VehicleType[]).map((k) => {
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

            {/* Room / World & Wedding Mode Controls */}
            <div
              id="roomControls"
              className="flex flex-col gap-2.5 justify-center items-center bg-[#0e1a24]/95 border border-white/25 p-3 rounded-xl max-w-[820px] w-full"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-extrabold text-[#ffe5a3]">🌐 اللعب الجماعي</span>
                <label className="flex gap-1.5 items-center text-sm font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hud.wedding}
                    onChange={(e) => engineRef.current?.setWeddingDesired(e.target.checked)}
                    className="w-5 h-5 accent-[#ffc928]"
                  />
                  زفة العريس بالمكنة
                </label>
              </div>

              <div className="flex flex-wrap gap-2 justify-center items-center w-full">
                <button
                  type="button"
                  onClick={() => {
                    engineRef.current?.joinPublicWorld(playerName || 'أسطى');
                    engineRef.current?.showToast('🌐 دخلت العالم المشترك — كل اللاعبين معاك', 2200);
                  }}
                  className="border border-emerald-400/60 rounded-md bg-emerald-500/20 text-emerald-100 px-3 py-1.5 font-extrabold text-sm cursor-pointer hover:bg-emerald-500/35"
                >
                  🌐 عالم مشترك
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const code = engineRef.current?.createRoom(playerName || 'أسطى');
                    if (code) {
                      setRoomCodeInput(code);
                      engineRef.current?.showToast(`🚕 غرفة جديدة: ${code}`, 2600);
                    }
                  }}
                  className="border border-[#ffc928]/60 rounded-md bg-[#ffc928]/20 text-[#ffe5a3] px-3 py-1.5 font-extrabold text-sm cursor-pointer hover:bg-[#ffc928]/35"
                >
                  ➕ إنشاء غرفة
                </button>

                <div className="flex items-center gap-1.5 border border-white/25 rounded-md bg-white/5 px-2 py-1">
                  <input
                    aria-label="كود الغرفة"
                    placeholder="كود الغرفة"
                    value={roomCodeInput}
                    onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                    maxLength={8}
                    dir="ltr"
                    className="w-[110px] font-bold text-sm bg-transparent text-white outline-none text-center tracking-widest"
                  />
                  <button
                    type="button"
                    onClick={() => engineRef.current?.joinRoom(roomCodeInput, playerName || 'أسطى')}
                    className="border border-white/30 rounded bg-white/15 text-white px-2.5 py-1 font-bold text-xs cursor-pointer hover:bg-white/25"
                  >
                    دخول
                  </button>
                </div>

                {hud.roomCode && (
                  <button
                    type="button"
                    onClick={() => copyRoomCode(hud.roomCode)}
                    className="border border-sky-400/60 rounded-md bg-sky-500/20 text-sky-100 px-3 py-1.5 font-bold text-sm cursor-pointer hover:bg-sky-500/35"
                    title="نسخ كود الغرفة ومشاركته"
                  >
                    📋 كودك: <span dir="ltr" className="font-extrabold tracking-widest">{hud.roomCode}</span> · نسخ/مشاركة
                  </button>
                )}

                {hud.onlineConnected && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.leaveOnline()}
                    className="border border-white/30 rounded-md bg-white/10 text-white px-3 py-1.5 font-bold text-sm cursor-pointer hover:bg-white/20"
                  >
                    🚪 خروج / لعب فردي
                  </button>
                )}
              </div>

              <div id="roomStatus" role="status" className="text-xs text-center text-[#ffc928] font-bold">
                {hud.roomStatus}
              </div>

              {!isOnline && (
                <div
                  id="offlineMenuNote"
                  dir="rtl"
                  className="text-[11px] text-center font-bold text-[#ffe5a3] bg-[#3a2a05]/80 border border-[#ffc928]/50 rounded-lg px-2 py-1"
                >
                  📴 وضع بدون إنترنت — يمكنك الدخول واللعب الفردي وتنفيذ المهام بشكل طبيعي تماماً.
                </div>
              )}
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
    </div>
  );
}
