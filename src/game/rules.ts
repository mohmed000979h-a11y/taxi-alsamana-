export const WORLD = Object.freeze({
  roadEnd: 1800,
  roadWidth: 18,
  boundZ: 540,
  roomLimit: 2,
  netHz: 8,
});

export interface PlaceDef {
  n: string;
  x: number;
  z: number;
  houseX?: number;
  houseZ?: number;
  shop?: boolean;
  market?: boolean;
  category?: 'market' | 'landmark' | 'family' | 'road';
}

export interface FuelStationDef {
  name: string;
  cx: number;
  cz: number;
  w: number;
  d: number;
  facing: 'N' | 'S' | 'E' | 'W';
  padX: number;
  padZ: number;
  brandColor: string;
}

export const FUEL_STATIONS: FuelStationDef[] = [
  { name: 'بنزينة اشكر', cx: -178, cz: 21, w: 16, d: 11, facing: 'N', padX: -178, padZ: 12.4, brandColor: '#d97706' },
  { name: 'بنزينة اسكر', cx: 262, cz: 21, w: 16, d: 11, facing: 'N', padX: 262, padZ: 12.4, brandColor: '#0e7490' },
  { name: 'بنزينة كوبري العمدة — السماعنة', cx: -133, cz: 100, w: 11, d: 16, facing: 'W', padX: -142.5, padZ: 100, brandColor: '#15803d' },
  { name: 'بنزينة سوق الجبانة — السماعنة', cx: -515, cz: 21, w: 16, d: 11, facing: 'N', padX: -515, padZ: 12.4, brandColor: '#b91c1c' },
  { name: 'بنزينة المنشية — السماعنة', cx: -720, cz: 21, w: 16, d: 11, facing: 'N', padX: -720, padZ: 12.4, brandColor: '#1d4ed8' },
  { name: 'بنزينة شرق السماعنة', cx: 600, cz: 21, w: 16, d: 11, facing: 'N', padX: 600, padZ: 12.4, brandColor: '#047857' },
  { name: 'بنزينة بحر البقر — السماعنة', cx: 60, cz: 243, w: 16, d: 11, facing: 'S', padX: 60, padZ: 251.5, brandColor: '#0369a1' },
  { name: 'بنزينة طريق الأحياء القبلي', cx: 260, cz: 122, w: 16, d: 11, facing: 'S', padX: 260, padZ: 130.5, brandColor: '#b45309' },
  { name: 'بنزينة الحي الشمالي الغربي', cx: -350, cz: -84, w: 16, d: 11, facing: 'S', padX: -350, padZ: -75.5, brandColor: '#15803d' },
  { name: 'بنزينة المحطة — الشمال', cx: -55, cz: -223, w: 16, d: 11, facing: 'S', padX: -55, padZ: -214.5, brandColor: '#1e40af' },
  { name: 'بنزينة مدخل السماعنة الغربي', cx: -1280, cz: 21, w: 16, d: 11, facing: 'N', padX: -1280, padZ: 12.4, brandColor: '#15803d' },
  { name: 'بنزينة بوابة فاقوس الشرقية', cx: 1280, cz: 21, w: 16, d: 11, facing: 'N', padX: 1280, padZ: 12.4, brandColor: '#b45309' },
];

export const PLACES: PlaceDef[] = [
  { n: 'بيت عيلة أبو عبد القادر', x: -420, z: 3, houseX: -420, houseZ: 25, category: 'family' },
  { n: 'بيت أبو شبانة', x: 420, z: 3, houseX: 420, houseZ: 25, category: 'family' },
  { n: 'محل علي أبو الهندي', x: -285, z: 3, houseX: -285, houseZ: 25, shop: true, category: 'landmark' },
  { n: 'سوبر ماركت علي أبو الهمدي', x: -262, z: 9, houseX: -262, houseZ: 21, shop: true, market: true, category: 'market' },
  { n: 'سوبر ماركت كوبري الحصنة', x: 164, z: 7, houseX: 164, houseZ: 19, shop: true, market: true, category: 'market' },
  { n: 'محل محمد السيد الزري', x: 132, z: 9, houseX: 132, houseZ: 19, shop: true, category: 'landmark' },
  { n: 'دكان الظري', x: 164, z: -34, houseX: 181, houseZ: -31, shop: true, category: 'landmark' },
  { n: 'قصر الأفراح', x: -780, z: 3, houseX: -800, houseZ: 30, shop: true, category: 'landmark' },
  { n: 'سوق الجبانة الكبير', x: -550, z: 82, market: true, category: 'market' },
  { n: 'سوق السماعنة المركزي', x: -152, z: 88, market: true, category: 'market' },
  { n: 'سوق شرق السماعنة', x: 550, z: -92, market: true, category: 'market' },
  { n: 'مقابر غرب السماعنة', x: -550, z: 65, category: 'landmark' },
  { n: 'مقابر شرق السماعنة', x: 550, z: -92, category: 'landmark' },
  { n: 'عزبة النخيل — السماعنة', x: 1100, z: 250, category: 'landmark' },
  { n: 'حي الفردوس الغربي — السماعنة', x: -1100, z: -250, category: 'landmark' },
  { n: 'حارة الهدى — السماعنة', x: -660, z: 112, category: 'road' },
  { n: 'بوابة السماعنة الشرقية', x: 1450, z: 3, category: 'road' },
  { n: 'بوابة السماعنة الغربية', x: -1450, z: 3, category: 'road' },
  { n: 'آخر طريق فاقوس', x: 1680, z: 3, category: 'road' },
  { n: 'مدخل السماعنة الغربي', x: -1680, z: 3, category: 'road' },
];

export const LOCS: PlaceDef[] = [
  { n: 'موقف السماعنة', x: -40, z: 3, category: 'landmark' },
  { n: 'موقف كوبري الحصنة', x: 196, z: 14, category: 'landmark' },
  { n: 'كورنيش وشاطئ البحر', x: 20, z: 428, category: 'landmark' },
  { n: 'شاطئ السماعنة الغربي', x: -420, z: 428, category: 'landmark' },
  { n: 'كافيتريا الكورنيش — السماعنة', x: 420, z: 428, shop: true, category: 'landmark' },
  { n: 'كوبري العمدة — السماعنة', x: -152, z: -16, category: 'landmark' },
  { n: 'كوبري السماعنة الرئيسي', x: 20, z: -16, category: 'landmark' },
  { n: 'كوبري الحصنة — السماعنة', x: 164, z: -16, category: 'landmark' },
  { n: 'كوبري الوحدة — السماعنة', x: -90, z: -16, category: 'landmark' },
  { n: 'كوبري الجبانة — السماعنة', x: -550, z: -16, category: 'landmark' },
  { n: 'كوبري شرق السماعنة', x: 550, z: -16, category: 'landmark' },
  { n: 'كوبري العمدة القبلي — السماعنة', x: -152, z: 165, category: 'landmark' },
  { n: 'بحر البقر — السماعنة', x: 20, z: 280, category: 'landmark' },
  { n: 'كوبري بحر البقر الغربي', x: -420, z: 280, category: 'landmark' },
  { n: 'المسجد الكبير — السماعنة', x: 20, z: -105, category: 'landmark' },
  { n: 'مسجد الرحمن — السماعنة', x: -90, z: 59, category: 'landmark' },
  { n: 'مسجد التقوى — السماعنة', x: -120, z: -20, category: 'landmark' },
  { n: 'جامع الحصنة — السماعنة', x: 90, z: -38, category: 'landmark' },
  { n: 'الجامع الشرقي — السماعنة', x: 164, z: -71, category: 'landmark' },
  { n: 'جامع الأطوال — السماعنة', x: -98, z: 60, category: 'landmark' },
  { n: 'بيت أبو شريف', x: 98, z: -34, category: 'family' },
  { n: 'بيت الحاج سالم أبو شبانة', x: 84, z: -34, category: 'family' },
  { n: 'بيت أبو هكشة', x: 70, z: -34, category: 'family' },
  { n: 'بيت أحمد أولاد احميد', x: 56, z: -34, category: 'family' },
  { n: 'بيت محمود أبو نجاح', x: 42, z: -34, category: 'family' },
  { n: 'محل الشرقية — السماعنة', x: -26, z: 9, category: 'landmark' },
  { n: 'محل اشكر — السماعنة', x: 65, z: 9, category: 'landmark' },
  { n: 'طريق فاقوس — السماعنة', x: 235, z: 3, category: 'road' },
  { n: 'الوحدة الصحية بالسماعنة', x: 110, z: 80, category: 'landmark' },
  { n: 'مخبز السماعنة البلدي', x: 20, z: 95, category: 'landmark' },
  { n: 'مدخل قرية السماعنة', x: -235, z: 3, category: 'road' },
  { n: 'مدرسة السماعنة', x: 110, z: 120, category: 'landmark' },
  { n: 'الجمعية الزراعية بالسماعنة', x: -90, z: 120, category: 'landmark' },
  { n: 'قهوة السماعنة', x: -35, z: 140, category: 'landmark' },
  { n: 'محطة السماعنة', x: 133, z: -130, category: 'landmark' },
  ...FUEL_STATIONS.map((fs) => ({
    n: fs.name,
    x: fs.padX,
    z: fs.padZ,
    category: 'landmark' as const,
  })),
  ...PLACES,
];

export const WEDDING_STOPS = [0, 1, 4];
export const JOBS = [
  'توصيل ركاب',
  'توصيل طلبات المحلات',
  'توصيل أهل البلد',
  'مشوار السوق',
  'زيارة العيلة',
];

export function weddingReward(completed: number): number {
  return completed === WEDDING_STOPS.length ? 150 : 0;
}

export function validRoom(code: unknown): code is string {
  return typeof code === 'string' && /^[A-Z0-9]{4,8}$/.test(code);
}

export type VehicleId = 'taxi' | 'micro' | 'tuk' | 'moto' | 'mercedes' | 'gclass' | 'peugeot';

export interface NetPlayerPacket {
  kind: 'state';
  id: string;
  x: number;
  z: number;
  th: number;
  v?: number;
  type: VehicleId;
  color?: string;
}

export function validPlayer(p: unknown): p is NetPlayerPacket {
  if (!p || typeof p !== 'object') return false;
  const o = p as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    o.id.length <= 64 &&
    typeof o.x === 'number' &&
    Number.isFinite(o.x) &&
    Math.abs(o.x) <= WORLD.roadEnd &&
    typeof o.z === 'number' &&
    Number.isFinite(o.z) &&
    Math.abs(o.z) <= WORLD.boundZ &&
    typeof o.th === 'number' &&
    Number.isFinite(o.th) &&
    ['taxi', 'micro', 'tuk', 'moto', 'mercedes', 'gclass', 'peugeot'].includes(String(o.type))
  );
}

export interface NetMissionPacket {
  kind: 'mission';
  st: 'wait' | 'toPickup' | 'toDest';
  pick: number | null;
  dest: number | null;
  money: number;
  rides: number;
  t?: number;
  limit?: number;
  phrase?: string;
  wedding?: boolean;
  weddingStep?: number;
  jobIndex?: number;
}

export function validMission(m: unknown, placeCount: number): m is NetMissionPacket {
  if (!m || typeof m !== 'object') return false;
  const o = m as Record<string, unknown>;
  return (
    ['wait', 'toPickup', 'toDest'].includes(String(o.st)) &&
    [o.pick, o.dest].every(
      (i) => i === null || (typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < placeCount)
    ) &&
    typeof o.money === 'number' &&
    Number.isFinite(o.money) &&
    o.money >= 0 &&
    typeof o.rides === 'number' &&
    Number.isInteger(o.rides) &&
    o.rides >= 0
  );
}
