import * as THREE from 'three';
import { FUEL_STATIONS, PLACES, WORLD, type FuelStationDef } from './rules';
import { MARKET_STALL_SIGNS, UniqueShopDeck, type ShopTuple } from './shopsData';
import { createVehicleBuilder, VEH, type BuiltVehicle, type VehicleType } from './vehicles';

export const MAIN_ROAD_END = WORLD.roadEnd;
export const MAIN_ROAD_LENGTH = MAIN_ROAD_END * 2;
export const BOUND_X = MAIN_ROAD_END - 12;
export const BOUND_Z = WORLD.boundZ;

export const SIDE_X = [-90, 20, 110];
export const BRIDGES = [
  { x: -780, name: 'كوبري المنشية — السماعنة' },
  { x: -550, name: 'كوبري الجبانة — السماعنة' },
  { x: -420, name: 'كوبري أبو عبد القادر — السماعنة' },
  { x: -285, name: 'كوبري الهندي — السماعنة' },
  { x: -152, name: 'كوبري العمدة — السماعنة' },
  { x: -90, name: 'كوبري الوحدة — السماعنة' },
  { x: 20, name: 'كوبري السماعنة الرئيسي' },
  { x: 110, name: 'كوبري المدارس — السماعنة' },
  { x: 164, name: 'كوبري الحصنة — السماعنة' },
  { x: 420, name: 'كوبري أبو شبانة — السماعنة' },
  { x: 550, name: 'كوبري شرق السماعنة' },
  { x: 780, name: 'كوبري عزبة السماعنة' },
];
export const DRAIN_BRIDGES = [
  { x: -780, name: 'كوبري المصرف الغربي — السماعنة' },
  { x: -550, name: 'كوبري مصرف الجبانة — السماعنة' },
  { x: -420, name: 'كوبري الغيط — السماعنة' },
  { x: -152, name: 'كوبري العمدة القبلي — السماعنة' },
  { x: -90, name: 'كوبري الجمعية — السماعنة' },
  { x: 20, name: 'كوبري الفرن — السماعنة' },
  { x: 110, name: 'كوبري المدرسة — السماعنة' },
  { x: 420, name: 'كوبري المصرف الشرقي — السماعنة' },
  { x: 780, name: 'كوبري شرق المصرف — السماعنة' },
];
export const BAHR_Z = 294;
export const BAHR_BRIDGES = [
  { x: -420, name: 'كوبري بحر البقر الغربي — السماعنة' },
  { x: 20, name: 'كوبري بحر البقر الرئيسي — السماعنة' },
  { x: 420, name: 'كوبري بحر البقر الشرقي — السماعنة' },
];
export const RAIL_Z = -151;
export const PITCHES = [
  { x: -35, z: 105, w: 46, d: 29, name: 'ملعب الوحدة — السماعنة' },
  { x: 132, z: -108, w: 44, d: 26, name: 'ملعب المحطة — السماعنة' },
];

/* ===== بحر السماعنة (منطقة سياحية كبيرة) ===== */
export const BEACH_ROAD_Z = 318; // كورنيش بحر السماعنة
export const BEACH_PROM_Z = 318; // ممشى الكورنيش
export const BEACH_SAND_Z = 347; // منتصف الشاطئ الرملي الذهبي
export const BEACH_SEA_Z = 452; // منتصف مياه البحر
export const BEACH_SEA_D = 184; // عمق البحر (360 ← 544)
export const BEACH_WATER_EDGE = 360; // خط الرمل/الماء

// كل شمسية على الشاطئ: كرسي استرخاء + طاولة صغيرة. مواضع ثابتة لاستخدامها في كشف الجلوس.
export interface BeachSpot {
  x: number;
  z: number;
  yaw: number;
}
export const BEACH_CHAIRS: ReadonlyArray<BeachSpot> = (() => {
  const out: BeachSpot[] = [];
  for (let x = -300; x <= 300; x += 40) out.push({ x, z: 343, yaw: 0 });
  for (let x = -280; x <= 300; x += 40) out.push({ x, z: 356, yaw: 0 });
  return out;
})();

// شبكة الطرق المخطّطة الجديدة (واسعة وطويلة) في الأراضي المفتوحة شرق وغرب القرية
export const BEACH_APPROACH_X = [-420, -152, -90, 20, 110, 420];

export interface RoadSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  w: number;
}

export interface ObstacleRect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export interface BuildingMapRect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  isMosque?: boolean;
  isMarket?: boolean;
  name?: string;
}

export interface MarketMapInfo {
  name: string;
  cx: number;
  cz: number;
  w: number;
  d: number;
  stalls: Array<{ x: number; z: number; w: number; d: number; color: string }>;
}

export interface CropCellMapInfo {
  cx: number;
  cz: number;
  w: number;
  d: number;
  color: string;
  stripe: string;
  spin: number;
}

export const roads: RoadSegment[] = [
  { x1: -MAIN_ROAD_END, z1: 0, x2: MAIN_ROAD_END, z2: 0, w: WORLD.roadWidth },
  // ===== شبكة الطرق المخطّطة الجديدة (واسعة وطويلة) =====
  // كورنيش بحر السماعنة — شارع واسع بطول الخريطة كامل
  { x1: -MAIN_ROAD_END, z1: BEACH_ROAD_Z, x2: MAIN_ROAD_END, z2: BEACH_ROAD_Z, w: 22 },
  // شوارع عرضية واسعة تربط القرية بكورنيش البحر
  ...BEACH_APPROACH_X.map((x) => ({ x1: x, z1: 260, x2: x, z2: BEACH_ROAD_Z, w: 14 })),
  // حلقتان طويلتان واسعتان حول القرية
  { x1: -MAIN_ROAD_END, z1: 260, x2: MAIN_ROAD_END, z2: 260, w: 20 },
  { x1: -MAIN_ROAD_END, z1: -260, x2: MAIN_ROAD_END, z2: -260, w: 20 },
  // طرق عرضية طويلة تصل أطراف القرية
  { x1: -1400, z1: 140, x2: 1400, z2: 140, w: 11 },
  { x1: -1400, z1: 200, x2: 1400, z2: 200, w: 10 },
  { x1: -1400, z1: -205, x2: 1400, z2: -205, w: 10 },
  // شوارع طولية واسعة في الأراضي الزراعية المفتوحة شرق وغرب القرية
  { x1: -1260, z1: -340, x2: -1260, z2: 340, w: 18 },
  { x1: 1260, z1: -340, x2: 1260, z2: 340, w: 18 },
  { x1: 1150, z1: 100, x2: MAIN_ROAD_END, z2: 100, w: 16 },
  { x1: 1150, z1: -100, x2: MAIN_ROAD_END, z2: -100, w: 16 },
  { x1: 1150, z1: 220, x2: MAIN_ROAD_END, z2: 220, w: 16 },
  { x1: -MAIN_ROAD_END, z1: 100, x2: -1150, z2: 100, w: 16 },
  { x1: -MAIN_ROAD_END, z1: -100, x2: -1150, z2: -100, w: 16 },
  { x1: -MAIN_ROAD_END, z1: 220, x2: -1150, z2: 220, w: 16 },
  // Central & Coptic/Omda north-south streets crossing canal, drain & Bahr El-Baqar bridges
  { x1: -152, z1: -260, x2: -152, z2: 260, w: 11 }, // شارع كوبري العمدة وسوق السماعنة
  { x1: -90, z1: -260, x2: -90, z2: 260, w: 11 },   // شارع كوبري الوحدة ومسجد الرحمن
  { x1: 20, z1: -260, x2: 20, z2: BEACH_ROAD_Z, w: 14 }, // شارع كوبري السماعنة وكوبري بحر البقر الرئيسي
  { x1: 110, z1: -260, x2: 110, z2: 260, w: 11 },   // شارع كوبري المدارس والوحدة الصحية
  { x1: 164, z1: -260, x2: 164, z2: 60, w: 14 },     // شارع كوبري الحصنة (يمتد لموقف قبري الحطنة)
  { x1: -285, z1: -140, x2: -285, z2: 6, w: 10 },   // شارع كوبري الهندي
  // Central village cross-streets
  { x1: 20, z1: -34, x2: 164, z2: -34, w: 11 },
  { x1: 20, z1: -130, x2: 164, z2: -130, w: 11 },
  { x1: -1400, z1: 140, x2: 1400, z2: 140, w: 11 },   // طريق الأحياء القبلي الأوسط
  // Neighborhood N-S streets between houses across outer bridges (including Bahr El-Baqar at -420 & 420)
  ...[-780, -550, -420, 420, 550, 780].map((x) => ({
    x1: x,
    z1: -260,
    x2: x,
    z2: x === -420 || x === 420 ? BEACH_ROAD_Z : 260,
    w: 11,
  })),
  // East-West streets woven right between front and back house rows!
  { x1: -1400, z1: 56, x2: -242, z2: 56, w: 10 },
  { x1: 218, z1: 56, x2: 1400, z2: 56, w: 10 },
  { x1: -1400, z1: -66, x2: -242, z2: -66, w: 10 },
  { x1: 218, z1: -66, x2: 1400, z2: -66, w: 10 },
  { x1: -780, z1: 200, x2: 780, z2: 200, w: 10 },
  { x1: -780, z1: -205, x2: 780, z2: -205, w: 10 },
];

export interface MarketShopper {
  root: THREE.Group;
  body: THREE.Group;
  legs: THREE.Group[];
  arms: THREE.Group[];
  mode: 'walk' | 'buy';
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  t: number;
  dir: number;
  speed: number;
  phase: number;
  baseYaw: number;
  downTimer: number;
  kx: number;
  ky: number;
  kz: number;
  vx: number;
  vy: number;
  vz: number;
  fallYaw: number;
  fallSide: number;
}

export interface NpcVehicle {
  root: THREE.Group;
  type: VehicleType;
  shadows: THREE.Object3D[];
  casting: boolean;
  tires: THREE.Mesh[];
  rad: number;
  x: number;
  z: number;
  axis: 'x' | 'z';
  laneCoord: number;
  laneOffset: number;
  laneMin: number;
  laneMax: number;
  wrap: boolean;
  dir: number;
  v: number;
  cruise: number;
  r: number;
  knocked: boolean;
  y: number;
  vx: number;
  vy: number;
  vz: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  respawnTimer: number;
}

export type SignalLightState = 'green' | 'yellow' | 'red';

export interface TrafficSignal {
  x: number;
  z: number;
  stopDistX: number;
  stopDistZ: number;
  phaseOffset: number;
  cycle: number;
  ewState: SignalLightState;
  nsState: SignalLightState;
  ewRed: THREE.MeshBasicMaterial;
  ewYellow: THREE.MeshBasicMaterial;
  ewGreen: THREE.MeshBasicMaterial;
  nsRed: THREE.MeshBasicMaterial;
  nsYellow: THREE.MeshBasicMaterial;
  nsGreen: THREE.MeshBasicMaterial;
}

export interface ParkedBike {
  root: THREE.Group;
  x: number;
  y: number;
  z: number;
  x0: number;
  z0: number;
  ry0: number;
  r: number;
  knocked: boolean;
  vx: number;
  vy: number;
  vz: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  respawnTimer: number;
}

export interface MovingCarSensor {
  x: number;
  z: number;
  fx: number;
  fz: number;
  speed: number;
  r: number;
}

export interface CarImpactSensor {
  active: boolean;
  x: number;
  z: number;
  fx: number;
  fz: number;
  speed: number;
  r: number;
  onHit: (x: number, z: number, hx: number, hz: number, speed: number) => void;
}

export interface Pedestrian {
  root: THREE.Group;
  body: THREE.Group;
  legs: THREE.Group[];
  arms: THREE.Group[];
  alongX: boolean;
  offset: number;
  low: number;
  high: number;
  distance: number;
  dir: number;
  speed: number;
  phase: number;
  downTimer: number;
  kx: number;
  ky: number;
  kz: number;
  vx: number;
  vy: number;
  vz: number;
  fallYaw: number;
  fallSide: number;
}

export interface BeachVisitor {
  root: THREE.Group;
  body: THREE.Group;
  legs: THREE.Group[];
  arms: THREE.Group[];
  mode: 'walk' | 'stand';
  ax: number;
  az: number;
  bx: number;
  bz: number;
  t: number;
  dir: number;
  speed: number;
  phase: number;
}

export interface MosqueWalker {
  root: THREE.Group;
  body: THREE.Group;
  legs: THREE.Group[];
  arms: THREE.Group[];
  waypoints: Array<[number, number]>;
  segIdx: number;
  t: number;
  dir: number;
  pauseTimer: number;
  speed: number;
  phase: number;
  downTimer: number;
  kx: number;
  ky: number;
  kz: number;
  vx: number;
  vy: number;
  vz: number;
  fallYaw: number;
  fallSide: number;
}

export interface FarmWorker {
  root: THREE.Group;
  body: THREE.Group;
  legs: THREE.Group[];
  arms: THREE.Group[];
  mode: 'hoe' | 'plant' | 'carry';
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  t: number;
  dir: number;
  speed: number;
  phase: number;
}

export interface PersonRig {
  root: THREE.Group;
  body: THREE.Group;
  legs: THREE.Group[];
  arms: THREE.Group[];
}

export interface MosqueInfo {
  name: string;
  cx: number;
  cz: number;
  w: number;
  d: number;
  facing: 'N' | 'S' | 'E' | 'W';
  doorX: number;
  doorZ: number;
  streetX: number;
  streetZ: number;
  qiblaYaw: number;
}

export interface MosqueWorshipper extends PersonRig {
  cx: number;
  cz: number;
  phaseOffset: number;
}

export interface PitchPlayer {
  rig: PersonRig;
  team: 0 | 1;
  isGK: boolean;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  yaw: number;
  phase: number;
  kickTimer: number;
  exitX: number;
  exitZ: number;
  exited: boolean;
}

export interface PitchMatch {
  cx: number;
  cz: number;
  w: number;
  d: number;
  group: THREE.Group;
  ball: THREE.Mesh;
  ballShadow: THREE.Mesh;
  bx: number;
  by: number;
  bz: number;
  bvx: number;
  bvy: number;
  bvz: number;
  kickCD: number;
  goalResetTimer: number;
  phase: 'playing' | 'leaving' | 'waiting' | 'arriving';
  timer: number;
  matchNum: number;
  players: PitchPlayer[];
}

function lerpPoseVal(a: number, b: number, t: number) {
  const s = t * t * (3 - 2 * t);
  return a + (b - a) * s;
}

export function applyPrayerPose(rig: PersonRig, cycleTime: number) {
  // 16-second Islamic prayer cycle: Qiyaam -> Ruku -> I'tidal -> Sujud -> Juloos -> Sujud -> Qiyaam
  const t = ((cycleTime % 16) + 16) % 16;
  // [bodyY, bodyRx, legRx, armRx, armRzAbs]
  const QIYAAM: [number, number, number, number, number] = [0, 0, 0, -0.92, 0.24];
  const RUKU: [number, number, number, number, number] = [0.29, 0.94, -0.94, -0.82, 0.05];
  const SUJUD: [number, number, number, number, number] = [-0.09, 1.38, 0.14, -0.46, 0.06];
  const JULOOS: [number, number, number, number, number] = [-0.44, 0.08, 1.42, -0.42, 0.06];

  let pA = QIYAAM;
  let pB = QIYAAM;
  let blend = 0;

  if (t < 3.6) {
    pA = QIYAAM;
    pB = QIYAAM;
  } else if (t < 4.3) {
    pA = QIYAAM;
    pB = RUKU;
    blend = (t - 3.6) / 0.7;
  } else if (t < 6.4) {
    pA = RUKU;
    pB = RUKU;
  } else if (t < 7.0) {
    pA = RUKU;
    pB = QIYAAM;
    blend = (t - 6.4) / 0.6;
  } else if (t < 8.1) {
    pA = QIYAAM;
    pB = QIYAAM;
  } else if (t < 8.85) {
    pA = QIYAAM;
    pB = SUJUD;
    blend = (t - 8.1) / 0.75;
  } else if (t < 10.9) {
    pA = SUJUD;
    pB = SUJUD;
  } else if (t < 11.5) {
    pA = SUJUD;
    pB = JULOOS;
    blend = (t - 10.9) / 0.6;
  } else if (t < 12.6) {
    pA = JULOOS;
    pB = JULOOS;
  } else if (t < 13.2) {
    pA = JULOOS;
    pB = SUJUD;
    blend = (t - 12.6) / 0.6;
  } else if (t < 15.2) {
    pA = SUJUD;
    pB = SUJUD;
  } else {
    pA = SUJUD;
    pB = QIYAAM;
    blend = (t - 15.2) / 0.8;
  }

  const by = lerpPoseVal(pA[0], pB[0], blend);
  const brx = lerpPoseVal(pA[1], pB[1], blend);
  const lrx = lerpPoseVal(pA[2], pB[2], blend);
  const arx = lerpPoseVal(pA[3], pB[3], blend);
  const arz = lerpPoseVal(pA[4], pB[4], blend);

  rig.body.position.set(0, by, 0);
  rig.body.rotation.set(brx, 0, 0);
  rig.legs[0].rotation.x = lrx;
  rig.legs[1].rotation.x = lrx;
  rig.arms[0].rotation.set(arx, 0, -arz);
  rig.arms[1].rotation.set(arx, 0, arz);
}

/** Relaxed beach-chair sitting / standing pose for the player character. */
export function applySittingPose(rig: PersonRig, sitting: boolean, idleTime = 0) {
  if (!sitting) {
    rig.body.position.set(0, 0, 0);
    rig.body.rotation.set(0, 0, 0);
    rig.legs[0].rotation.set(0, 0, 0);
    rig.legs[1].rotation.set(0, 0, 0);
    rig.arms[0].rotation.set(0, 0, 0);
    rig.arms[1].rotation.set(0, 0, 0);
    return;
  }
  const breathe = Math.sin(idleTime * 1.5) * 0.02;
  const sway = Math.sin(idleTime * 0.6) * 0.05;
  rig.body.position.set(0, -0.3 + breathe, 0);
  rig.body.rotation.set(0.05, sway * 0.5, 0);
  rig.legs[0].rotation.set(-1.42, 0, 0.08);
  rig.legs[1].rotation.set(-1.42, 0, -0.08);
  rig.arms[0].rotation.set(-0.42 + breathe, 0, -0.16);
  rig.arms[1].rotation.set(-0.42 + breathe, 0, 0.16);
}

export function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorldManager(scene: THREE.Scene) {
  const R = mulberry32(20260607);
  const rr = (a: number, b: number) => a + R() * (b - a);
  const rpick = <T>(arr: T[]): T => arr[Math.floor(R() * arr.length)];
  const shopDeck = new UniqueShopDeck(R);

  const obstacles: ObstacleRect[] = [];
  const buildingFootprints: ObstacleRect[] = [];
  const buildingGroups: Array<{ group: THREE.Group; cx: number; cz: number; shadows: THREE.Object3D[] }> = [];
  const bldgs: BuildingMapRect[] = [];
  const mosqueInfos: MosqueInfo[] = [];
  const markets: MarketMapInfo[] = [];
  const cropCellsForMap: CropCellMapInfo[] = [];
  const palmList: Array<{ x: number; z: number; h: number; s: number; r: number }> = [];
  const treeList: Array<{ x: number; z: number; h: number; s: number }> = [];
  const poleList: Array<{ x: number; z: number; ry: number; dx: number; dz: number }> = [];
  const streetLights: THREE.PointLight[] = [];
  const lampGlows = new THREE.Group();
  const lampBulb = new THREE.MeshBasicMaterial({ color: 0xffdf9f });
  scene.add(lampGlows);
  const windTime = { value: 0 };

  const parked: THREE.Group[] = [];
  const parkedBikes: ParkedBike[] = [];
  const NPCS: NpcVehicle[] = [];
  const pedestrians: Pedestrian[] = [];
  const beachVisitors: BeachVisitor[] = [];
  const marketShoppers: MarketShopper[] = [];
  const mosqueWalkers: MosqueWalker[] = [];
  const mosqueWorshippers: MosqueWorshipper[] = [];
  const farmWorkers: FarmWorker[] = [];
  const pitchMatches: PitchMatch[] = [];
  const trafficSignals: TrafficSignal[] = [];
  let signalClock = 0;
  const train = new THREE.Group();
  let trainDirection = 1;

  function addObs(cx: number, cz: number, w: number, d: number) {
    obstacles.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2 });
  }

  const matCache = new Map<string, THREE.MeshStandardMaterial>();
  function mat(color: number, opts?: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
    const key = color + '|' + (opts ? JSON.stringify(opts) : '');
    let m = matCache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, metalness: 0.06 }, opts || {}));
      matCache.set(key, m);
    }
    return m;
  }

  const boxGeoCache = new Map<string, THREE.BoxGeometry>();
  function getBoxGeo(w: number, h: number, d: number) {
    const k = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`;
    let g = boxGeoCache.get(k);
    if (!g) {
      g = new THREE.BoxGeometry(w, h, d);
      boxGeoCache.set(k, g);
    }
    return g;
  }

  const planeGeoCache = new Map<string, THREE.PlaneGeometry>();
  function getPlaneGeo(w: number, d: number) {
    const k = `${w.toFixed(3)}|${d.toFixed(3)}`;
    let g = planeGeoCache.get(k);
    if (!g) {
      g = new THREE.PlaneGeometry(w, d);
      planeGeoCache.set(k, g);
    }
    return g;
  }

  function box(
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent?: THREE.Object3D,
    shadow?: boolean
  ) {
    const o = new THREE.Mesh(getBoxGeo(w, h, d), m);
    o.position.set(x, y, z);
    if (shadow === true) o.castShadow = true;
    o.receiveShadow = true;
    (parent || scene).add(o);
    return o;
  }

  function plane(
    w: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent?: THREE.Object3D
  ) {
    const o = new THREE.Mesh(getPlaneGeo(w, d), m);
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, y, z);
    o.receiveShadow = true;
    (parent || scene).add(o);
    return o;
  }

  let lightFalloff: THREE.CanvasTexture | undefined;
  function glowTexture() {
    if (lightFalloff) return lightFalloff;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d')!;
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.32, 'rgba(255,255,255,.55)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    lightFalloff = new THREE.CanvasTexture(c);
    return lightFalloff;
  }

  const FONT = 'Cairo,Tahoma,Arial,sans-serif';
  function textCanvas(lines: string[], w: number, h: number, bg: string, fg: string, border?: string) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d')!;
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    if (border) {
      const lw = Math.max(4, h * 0.04);
      g.strokeStyle = border;
      g.lineWidth = lw;
      g.strokeRect(lw, lw, w - lw * 2, h - lw * 2);
    }
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    try {
      g.direction = 'rtl';
    } catch {
      // ignore
    }
    const n = lines.length;
    const lh = h / (n + 0.3);
    lines.forEach((t, i) => {
      let s = lh * 0.72;
      g.font = '800 ' + s + 'px ' + FONT;
      while (g.measureText(t).width > w * 0.9 && s > 10) {
        s -= 2;
        g.font = '800 ' + s + 'px ' + FONT;
      }
      g.fillText(t, w / 2, (i + 0.65) * lh + h * 0.02);
    });
    return c;
  }

  function textTex(lines: string[], w: number, h: number, bg: string, fg: string, border?: string) {
    const t = new THREE.CanvasTexture(
      textCanvas(Array.isArray(lines) ? lines : [lines], w, h, bg, fg, border)
    );
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  function textMat(lines: string[], w: number, h: number, bg: string, fg: string, border?: string) {
    return new THREE.MeshBasicMaterial({ map: textTex(lines, w, h, bg, fg, border) });
  }

  const vehicleBuilder = createVehicleBuilder({ mat, box, textTex, textMat, rpick });

  function facadeCanvas(wall: string, style: string) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = wall;
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 220; i++) {
      g.fillStyle = 'rgba(0,0,0,' + (Math.random() * 0.06).toFixed(3) + ')';
      g.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 4, 2 + Math.random() * 4);
    }
    g.fillStyle = 'rgba(0,0,0,0.2)';
    g.fillRect(0, 122, 128, 6);
    if (style === 'shutter') {
      g.fillStyle = '#3d2f22';
      g.fillRect(30, 20, 68, 76);
      g.fillStyle = '#3f7d6e';
      g.fillRect(33, 23, 30, 70);
      g.fillRect(65, 23, 30, 70);
      g.fillStyle = 'rgba(0,0,0,0.25)';
      for (let y = 27; y < 92; y += 6) {
        g.fillRect(33, y, 30, 2);
        g.fillRect(65, y, 30, 2);
      }
    } else if (style === 'balcony') {
      g.fillStyle = '#2b3a46';
      g.fillRect(34, 18, 60, 70);
      g.fillStyle = '#6fa2c4';
      g.fillRect(38, 22, 24, 62);
      g.fillRect(66, 22, 24, 62);
      g.fillStyle = '#333';
      g.fillRect(20, 92, 88, 5);
      for (let x = 22; x < 108; x += 8) g.fillRect(x, 92, 2, 22);
    } else if (style === 'arch') {
      g.fillStyle = '#1f6f5c';
      g.beginPath();
      g.moveTo(40, 104);
      g.lineTo(40, 52);
      g.arc(64, 52, 24, Math.PI, 0);
      g.lineTo(88, 104);
      g.closePath();
      g.fill();
      g.strokeStyle = '#d8c88a';
      g.lineWidth = 4;
      g.stroke();
    } else {
      g.fillStyle = '#2b3a46';
      g.fillRect(36, 22, 56, 64);
      g.fillStyle = '#8dbbd6';
      g.fillRect(40, 26, 22, 56);
      g.fillRect(66, 26, 22, 56);
      g.fillStyle = 'rgba(255,255,255,0.25)';
      g.fillRect(40, 26, 22, 12);
      g.fillRect(66, 26, 22, 12);
    }
    return c;
  }

  const baseFacade = new Map<string, THREE.CanvasTexture>();
  const facadeCache = new Map<string, THREE.CanvasTexture>();
  const facadeMatCache = new Map<string, THREE.MeshStandardMaterial>();
  function facadeTex(wall: string, style: string, rx: number, ry: number) {
    rx = Math.max(1, Math.round(rx));
    ry = Math.max(1, Math.round(ry));
    const key = wall + style + rx + 'x' + ry;
    let t = facadeCache.get(key);
    if (t) return t;
    const bk = wall + style;
    let b = baseFacade.get(bk);
    if (!b) {
      b = new THREE.CanvasTexture(facadeCanvas(wall, style));
      b.colorSpace = THREE.SRGBColorSpace;
      b.anisotropy = 8;
      b.wrapS = b.wrapT = THREE.RepeatWrapping;
      baseFacade.set(bk, b);
    }
    t = b.clone();
    t.needsUpdate = true;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    facadeCache.set(key, t);
    return t;
  }
  function facadeMat(wall: string, style: string, rx: number, ry: number) {
    rx = Math.max(1, Math.round(rx));
    ry = Math.max(1, Math.round(ry));
    const key = wall + '|' + style + '|' + rx + 'x' + ry;
    let m = facadeMatCache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        map: facadeTex(wall, style, rx, ry),
        roughness: 0.86,
        metalness: 0.04,
      });
      facadeMatCache.set(key, m);
    }
    return m;
  }

  const signCache = new Map<string, THREE.MeshBasicMaterial>();
  function signMat(name: string, bg: string) {
    const k = name + bg;
    let m = signCache.get(k);
    if (!m) {
      m = textMat([name], 512, 128, bg, '#ffffff', '#ffd54a');
      signCache.set(k, m);
    }
    return m;
  }

  const shopFrontCache: THREE.MeshStandardMaterial[] = [];
  function shopFrontMat(kind: number) {
    if (shopFrontCache[kind]) return shopFrontCache[kind];
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#262626';
    g.fillRect(0, 0, 256, 256);
    if (kind === 0) {
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#fff2c2');
      gr.addColorStop(1, '#c99a52');
      g.fillStyle = gr;
      g.fillRect(10, 12, 236, 214);
      g.fillStyle = 'rgba(60,40,20,.55)';
      for (let y = 70; y < 220; y += 48) g.fillRect(10, y, 236, 6);
      const cols = ['#d33', '#3a7', '#37c', '#ec3', '#a5c', '#fff'];
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 14; i++) {
          g.fillStyle = cols[(i * 3 + r * 5) % 6];
          g.fillRect(16 + i * 16, 34 + r * 48, 11, 28);
        }
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(0, 226, 256, 30);
    } else {
      g.fillStyle = '#8b9096';
      g.fillRect(8, 10, 240, 236);
      g.fillStyle = 'rgba(0,0,0,.28)';
      for (let y = 14; y < 244; y += 8) g.fillRect(8, y, 240, 3);
      g.fillStyle = '#303236';
      g.fillRect(8, 10, 240, 56);
      g.fillStyle = 'rgba(255,230,150,.45)';
      g.fillRect(20, 20, 216, 36);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const m = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0x2a2418,
      emissiveIntensity: 0.75,
      roughness: 0.5,
      metalness: 0.1,
    });
    shopFrontCache[kind] = m;
    return m;
  }

  const awnCache = new Map<string, THREE.MeshStandardMaterial>();
  function awningMat(col: string) {
    let m = awnCache.get(col);
    if (m) return m;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 32;
    const g = c.getContext('2d')!;
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#ffffff' : col;
      g.fillRect(i * 16, 0, 16, 32);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0.02 });
    awnCache.set(col, m);
    return m;
  }

  function roadHit(x: number, z: number, m: number) {
    for (const r of roads) {
      const hor = r.z1 === r.z2;
      const x0 = Math.min(r.x1, r.x2);
      const x1 = Math.max(r.x1, r.x2);
      const z0 = Math.min(r.z1, r.z2);
      const z1 = Math.max(r.z1, r.z2);
      const hw = r.w / 2 + 2.2 + m;
      if (hor) {
        if (x > x0 - m && x < x1 + m && Math.abs(z - r.z1) < hw) return true;
      } else {
        if (z > z0 - m && z < z1 + m && Math.abs(x - r.x1) < hw) return true;
      }
    }
    return false;
  }

  function freeObs(x: number, z: number, m: number) {
    for (const o of obstacles) {
      if (x > o.x0 - m && x < o.x1 + m && z > o.z0 - m && z < o.z1 + m) return false;
    }
    for (const f of buildingFootprints) {
      if (x > f.x0 - m && x < f.x1 + m && z > f.z0 - m && z < f.z1 + m) return false;
    }
    return true;
  }

  function inMarketBounds(x: number, z: number, m: number) {
    return markets.some(
      (mk) =>
        Math.abs(x - mk.cx) < mk.w / 2 + m && Math.abs(z - mk.cz) < mk.d / 2 + m
    );
  }

  function isFree(x: number, z: number, m: number) {
    if (Math.abs(x) > BOUND_X - 4 || Math.abs(z) > BOUND_Z - 4) return false;
    if (roadHit(x, z, m)) return false;
    if (inMarketBounds(x, z, m + 2)) return false;
    if (
      Math.abs(z - RAIL_Z) < 3 + m ||
      PITCHES.some((p) => Math.abs(x - p.x) < p.w / 2 + m && Math.abs(z - p.z) < p.d / 2 + m)
    )
      return false;
    if (z > -20 - m && z < -12 + m) return false;
    if (z > 162 - m && z < 168 + m) return false;
    return freeObs(x, z, m);
  }

  function rectBlocked(cx: number, cz: number, w: number, d: number, m: number) {
    if (roadHit(cx, cz, Math.max(w, d) * 0.45)) return true;
    const x0 = cx - w / 2 - m;
    const x1 = cx + w / 2 + m;
    const z0 = cz - d / 2 - m;
    const z1 = cz + d / 2 + m;
    for (const f of buildingFootprints) {
      if (x1 > f.x0 && x0 < f.x1 && z1 > f.z0 && z0 < f.z1) return true;
    }
    for (const o of obstacles) {
      if (x1 > o.x0 && x0 < o.x1 && z1 > o.z0 && z0 < o.z1) return true;
    }
    for (const mk of markets) {
      if (
        x1 > mk.cx - mk.w / 2 - 2 &&
        x0 < mk.cx + mk.w / 2 + 2 &&
        z1 > mk.cz - mk.d / 2 - 2 &&
        z0 < mk.cz + mk.d / 2 + 2
      ) {
        return true;
      }
    }
    return false;
  }

  const WALLS = [
    '#d9c59a',
    '#e3d4b0',
    '#c9b78c',
    '#e8d9a8',
    '#b9c8c4',
    '#d6b7a0',
    '#c4a484',
    '#e6ddc8',
    '#a9573a',
    '#bfc3c4',
    '#dfe8d2',
    '#e9c9c0',
  ];
  const STYLES = ['win', 'shutter', 'balcony'];
  const FACE: Record<'N' | 'S' | 'E' | 'W', { dx: number; dz: number; ry: number }> = {
    N: { dx: 0, dz: -1, ry: Math.PI },
    S: { dx: 0, dz: 1, ry: 0 },
    E: { dx: 1, dz: 0, ry: Math.PI / 2 },
    W: { dx: -1, dz: 0, ry: -Math.PI / 2 },
  };

  // Shared interior materials for ALL open/enterable houses, shops, and mosques!
  let houseFloorMat: THREE.MeshStandardMaterial | null = null;
  let mosqueFloorMat: THREE.MeshStandardMaterial | null = null;
  function getInteriorFloorMat(isMosque?: boolean): THREE.MeshStandardMaterial {
    if (isMosque) {
      if (!mosqueFloorMat) {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const g = c.getContext('2d')!;
        g.fillStyle = '#196f4a';
        g.fillRect(0, 0, 128, 128);
        g.fillStyle = '#1f8a5b';
        for (let y = 0; y < 128; y += 32) {
          g.fillRect(4, y + 3, 120, 26);
          g.strokeStyle = '#e6c35a';
          g.lineWidth = 2;
          g.strokeRect(6, y + 5, 116, 22);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        mosqueFloorMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
      }
      return mosqueFloorMat;
    }
    if (!houseFloorMat) {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g = c.getContext('2d')!;
      g.fillStyle = '#cbb799';
      g.fillRect(0, 0, 128, 128);
      g.strokeStyle = 'rgba(110,80,50,0.22)';
      g.lineWidth = 2;
      for (let i = 0; i <= 128; i += 32) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 128);
        g.stroke();
        g.beginPath();
        g.moveTo(0, i);
        g.lineTo(128, i);
        g.stroke();
      }
      // Woven center Egyptian carpet accent
      g.fillStyle = '#8b2f2f';
      g.fillRect(26, 26, 76, 76);
      g.strokeStyle = '#e7c46a';
      g.lineWidth = 3;
      g.strokeRect(30, 30, 68, 68);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      houseFloorMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 });
    }
    return houseFloorMat;
  }

  const lampGeo = new THREE.SphereGeometry(0.24, 8, 6);
  const chandGeo = new THREE.TorusGeometry(0.95, 0.07, 6, 14);
  const tankGeo = new THREE.CylinderGeometry(0.55, 0.55, 1.1, 10);
  const HAJJ_HOUSE_NAMES = [
    'بيت الحج محمد',
    'بيت الحج إبراهيم',
    'بيت الحج عبد الله',
    'بيت الحج حسن',
    'بيت الحج مصطفى',
    'بيت الحج أحمد',
    'بيت الحج محمود',
    'بيت الحج علي',
    'بيت الحج السيد',
    'بيت الحج سعيد',
    'بيت الحج فتحي',
    'بيت الحج رمضان',
    'بيت الحج شعبان',
    'بيت الحج حسين',
    'بيت الحج سالم',
    'بيت الحج عيسى',
    'بيت الحج عادل',
    'بيت الحج طارق',
    'بيت الحج ناصر',
    'بيت الحج جمال',
    'بيت الحج صلاح',
    'بيت الحج فوزي',
    'بيت الحج رضا',
    'بيت الحج كمال',
    'بيت الحج نبيل',
    'بيت الحج مختار',
    'بيت الحج زكي',
    'بيت الحج شريف',
  ];
  const hajjPlaqueMats = HAJJ_HOUSE_NAMES.map((n) => signMat(n, '#28485a'));

  function building(o: {
    cx: number;
    cz: number;
    w: number;
    d: number;
    facing: 'N' | 'S' | 'E' | 'W';
    floors: number;
    wall: string;
    style: string;
    shop?: ShopTuple | null;
    special?: boolean;
    isMosque?: boolean;
    name?: string;
  }) {
    const cx = o.cx;
    const cz = o.cz;
    const w = o.w;
    const d = o.d;
    const floors = o.floors;
    const F = FACE[o.facing];
    const gfH = 3.2;
    const totalH = floors * gfH;
    const fw = o.facing === 'N' || o.facing === 'S' ? w : d;
    const fd = o.facing === 'N' || o.facing === 'S' ? d : w;

    const bg = new THREE.Group();
    bg.position.set(cx, 0, cz);
    bg.rotation.y = F.ry;
    scene.add(bg);
    const shadows: THREE.Object3D[] = [];

    const wallT = 0.42;
    const doorW = o.isMosque ? Math.min(3.8, fw * 0.46) : Math.min(2.6, Math.max(1.9, fw * 0.34));
    const doorH = o.isMosque ? 3.05 : 2.55;
    const wingW = Math.max(0.6, (fw - doorW) / 2);

    const sideMat = facadeMat(o.wall, o.style, fd / 3.4, 1);
    const frontMat = facadeMat(o.wall, o.style, wingW / 2.8, 1);
    const innerMat = mat(o.isMosque ? 0xf5ecd6 : 0xe9dec8, { roughness: 0.85 });
    const roofM = mat(0x8d8a84, { roughness: 0.92 });

    // 1. Walkable Interior Floor & Ceiling Slab (so you can walk straight inside!)
    plane(fw - wallT, fd - wallT, getInteriorFloorMat(o.isMosque), 0, 0.04, 0, bg);
    box(fw, 0.14, fd, innerMat, 0, gfH - 0.07, 0, bg, false);

    // Warm interior ceiling lamp glow
    const lamp = new THREE.Mesh(
      lampGeo,
      new THREE.MeshBasicMaterial({ color: o.isMosque ? 0xffe8a3 : 0xffdf99 })
    );
    lamp.position.set(0, gfH - 0.3, 0);
    bg.add(lamp);

    // 2. Ground-Floor Hollow Perimeter Walls (Open Front Doorway!)
    const backZ = -fd / 2 + wallT / 2;
    const frontZ = fd / 2 - wallT / 2;
    shadows.push(box(fw, gfH, wallT, sideMat, 0, gfH / 2, backZ, bg, false));
    shadows.push(box(wallT, gfH, fd - wallT * 2, sideMat, -fw / 2 + wallT / 2, gfH / 2, 0, bg, false));
    shadows.push(box(wallT, gfH, fd - wallT * 2, sideMat, fw / 2 - wallT / 2, gfH / 2, 0, bg, false));

    // Front wall split around the open entrance
    const wingX = doorW / 2 + wingW / 2;
    shadows.push(box(wingW, gfH, wallT, frontMat, -wingX, gfH / 2, frontZ, bg, false));
    shadows.push(box(wingW, gfH, wallT, frontMat, wingX, gfH / 2, frontZ, bg, false));
    const lintelH = Math.max(0.25, gfH - doorH);
    box(doorW, lintelH, wallT, innerMat, 0, doorH + lintelH / 2, frontZ, bg, false);

    // Door jamb posts + ajar wooden/glass entrance frame
    const frameMat = mat(o.isMosque ? 0x1f6e53 : 0x5c3a21, { roughness: 0.65 });
    box(0.14, doorH, wallT + 0.08, frameMat, -doorW / 2, doorH / 2, frontZ, bg, false);
    box(0.14, doorH, wallT + 0.08, frameMat, doorW / 2, doorH / 2, frontZ, bg, false);
    box(0.1, doorH - 0.1, Math.min(1.1, doorW * 0.44), frameMat, -doorW / 2 + 0.12, (doorH - 0.1) / 2, frontZ - 0.65, bg, false);

    // Interior furnishings (fast, non-shadow-casting)
    if (o.isMosque) {
      // Mihrab prayer niche on back wall + wooden Minbar + chandelier
      box(2.2, 2.5, 0.25, mat(0x237d5e), 0, 1.25, backZ + 0.35, bg, false);
      box(1.6, 2.1, 0.3, mat(0xd9b441, { roughness: 0.3, metalness: 0.7 }), 0, 1.15, backZ + 0.37, bg, false);
      box(1.1, 1.5, 1.4, mat(0x6e4726), -1.8, 0.75, backZ + 1.0, bg, false);
      const chand = new THREE.Mesh(
        chandGeo,
        new THREE.MeshBasicMaterial({ color: 0xffdf80 })
      );
      chand.rotation.x = Math.PI / 2;
      chand.position.set(0, gfH - 0.45, 0);
      bg.add(chand);
    } else if (o.shop) {
      // Interior shop counter + shelves along back wall
      box(Math.min(3.4, fw * 0.46), 0.92, 0.72, mat(0x6f4b28), 0, 0.46, -fd * 0.12, bg, false);
      box(fw * 0.7, 1.9, 0.38, mat(0x8b6238), 0, 1.0, backZ + 0.48, bg, false);
    } else {
      // House interior seating sofa & low table
      box(Math.min(2.6, fw * 0.42), 0.55, 0.78, mat(0x7c362e), 0, 0.28, backZ + 0.75, bg, false);
      box(1.1, 0.35, 0.7, mat(0x6b4423), 0, 0.18, backZ + 1.85, bg, false);
    }

    // 3. Upper Stories (Floors >= 2) built as a single efficient box!
    if (floors > 1) {
      const upH = (floors - 1) * gfH;
      const upX = facadeMat(o.wall, o.style, fd / 3.4, floors - 1);
      const upZ = facadeMat(o.wall, o.style, fw / 3.4, floors - 1);
      const upper = new THREE.Mesh(
        getBoxGeo(fw, upH, fd),
        [upX, upX, roofM, roofM, upZ, upZ]
      );
      upper.position.set(0, gfH + upH / 2, 0);
      upper.receiveShadow = true;
      bg.add(upper);
      shadows.push(upper);
    }
    box(fw + 0.4, 0.22, fd + 0.4, mat(0x9c9a94, { roughness: 0.9 }), 0, totalH + 0.1, 0, bg, false);

    if (!o.special) {
      if (R() < 0.55) {
        const t = new THREE.Mesh(tankGeo, mat(0x1c1c1c, { roughness: 0.6 }));
        t.position.set(rr(-fw / 3, fw / 3), totalH + 0.75, rr(-fd / 3, fd / 3));
        bg.add(t);
      }
      if (R() < 0.32) {
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].forEach((s) =>
          box(0.35, 1.6, 0.35, mat(0x9c4a30), s[0] * (fw / 2 - 0.3), totalH + 1.0, s[1] * (fd / 2 - 0.3), bg, false)
        );
      }
    }

    // 4. Exterior Signage & "السماعنة" Village Identity
    const frontOutZ = fd / 2 + 0.06;
    if (o.shop) {
      const displayW = Math.max(1.1, wingW - 0.35);
      const sfMat = shopFrontMat(R() < 0.7 ? 0 : 1);
      [-wingX, wingX].forEach((wx) => {
        const sf = new THREE.Mesh(getPlaneGeo(displayW, 2.3), sfMat);
        sf.position.set(wx, 1.35, frontOutZ);
        bg.add(sf);
      });
      const labelText = o.shop[0].includes('السماعنة') ? o.shop[0] : `${o.shop[0]} — السماعنة`;
      const sw = Math.max(4.2, Math.min(7.2, fw - 0.8));
      const sh = sw / 4.2;
      const sg = new THREE.Mesh(getPlaneGeo(sw, sh), signMat(labelText, o.shop[1]));
      sg.position.set(0, 3.05 + sh / 2, frontOutZ + 0.03);
      bg.add(sg);
      const aw = new THREE.Mesh(getBoxGeo(Math.max(3, fw - 1.2), 0.08, 1.25), awningMat(o.shop[1]));
      aw.position.set(0, 2.75, frontOutZ + 0.62);
      aw.rotation.x = 0.28;
      bg.add(aw);
    } else if (!o.special && !o.name) {
      // Every residential house has a distinct "بيت الحج ..." doorway plaque!
      const pIdx = Math.abs(Math.round(cx * 3 + cz * 7)) % hajjPlaqueMats.length;
      const plaque = new THREE.Mesh(
        getPlaneGeo(Math.min(3.5, fw * 0.46), 0.62),
        hajjPlaqueMats[pIdx]
      );
      plaque.position.set(0, 2.86, frontOutZ + 0.03);
      bg.add(plaque);
    }

    // 5. Register 5 Thin Hollow Wall Colliders (leaving the front doorway completely open!)
    const addLocalWallObs = (lx: number, lz: number, lw: number, ld: number) => {
      const cosR = Math.cos(F.ry);
      const sinR = Math.sin(F.ry);
      const wx = cx + lx * cosR + lz * sinR;
      const wz = cz - lx * sinR + lz * cosR;
      const rot90 = o.facing === 'E' || o.facing === 'W';
      addObs(wx, wz, rot90 ? ld : lw, rot90 ? lw : ld);
    };
    addLocalWallObs(0, backZ, fw, wallT + 0.14);
    addLocalWallObs(-fw / 2 + wallT / 2, 0, wallT + 0.14, fd - wallT * 2);
    addLocalWallObs(fw / 2 - wallT / 2, 0, wallT + 0.14, fd - wallT * 2);
    addLocalWallObs(-wingX, frontZ, wingW, wallT + 0.14);
    addLocalWallObs(wingX, frontZ, wingW, wallT + 0.14);

    // Keep solid footprint for building overlap checks & minimap rendering
    buildingFootprints.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2 });
    buildingGroups.push({ group: bg, cx, cz, shadows });
    bldgs.push({
      x0: cx - w / 2,
      x1: cx + w / 2,
      z0: cz - d / 2,
      z1: cz + d / 2,
      isMosque: o.isMosque,
      name: o.name,
    });
    return bg;
  }

  function placeBuilding(
    cx: number,
    cz: number,
    w: number,
    d: number,
    facing: 'N' | 'S' | 'E' | 'W',
    opt?: { shopP?: number }
  ) {
    if (rectBlocked(cx, cz, w, d, 0.9)) return false;
    const shopP = opt && opt.shopP !== undefined ? opt.shopP : 0.35;
    const shop = R() < shopP ? shopDeck.next() : null;
    building({
      cx,
      cz,
      w,
      d,
      facing,
      floors: shop ? rpick([2, 2, 3]) : rpick([2, 3, 3, 4]),
      wall: rpick(WALLS),
      style: rpick(STYLES),
      shop,
    });
    return true;
  }

  function minaret(x: number, z: number, H: number) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    const cream = mat(0xefe6cf, { roughness: 0.8 });
    const green = mat(0x2f9a7e, { roughness: 0.45, metalness: 0.25 });
    const gold = mat(0xe6be46, { roughness: 0.22, metalness: 0.88 });
    const lowH = H * 0.72;
    box(2.3, lowH, 2.3, cream, 0, lowH / 2, 0, g, true);
    box(2.5, 0.35, 2.5, green, 0, lowH * 0.3, 0, g, false);
    box(2.5, 0.35, 2.5, green, 0, lowH * 0.62, 0, g, false);
    box(3.4, 0.4, 3.4, cream, 0, lowH + 0.2, 0, g, false);
    box(3.2, 0.7, 3.2, mat(0xcfc3a3), 0, lowH + 0.75, 0, g, false);
    const upH = H * 0.2;
    box(1.5, upH, 1.5, cream, 0, lowH + 0.4 + upH / 2, 0, g, true);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.3, H * 0.12, 8), green);
    cone.position.set(0, lowH + 0.4 + upH + H * 0.06, 0);
    cone.castShadow = true;
    g.add(cone);
    const topY = lowH + 0.4 + upH + H * 0.12;
    const cres = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 8, 20, Math.PI * 1.5), gold);
    cres.position.set(0, topY + 0.5, 0);
    cres.rotation.z = Math.PI * 0.75;
    g.add(cres);
    addObs(x, z, 2.6, 2.6);
  }

  function mosque(
    cx: number,
    cz: number,
    w: number,
    d: number,
    facing: 'N' | 'S' | 'E' | 'W',
    name: string,
    floors: number,
    minarets: Array<[number, number, number]>
  ) {
    const fullTitle = name.includes('السماعنة') ? name : `${name} — السماعنة`;
    building({ cx, cz, w, d, facing, floors, wall: '#efe6cf', style: 'arch', special: true, isMosque: true, name: fullTitle });
    const h = floors * 3.2;
    const r = Math.min(w, d) * 0.3;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.98, 1.6, 20), mat(0xe9dfc6));
    drum.position.set(cx, h + 0.9, cz);
    drum.castShadow = true;
    scene.add(drum);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(r, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(0x37a38a, { roughness: 0.4, metalness: 0.25 })
    );
    dome.position.set(cx, h + 1.7, cz);
    dome.castShadow = true;
    scene.add(dome);
    const gold = mat(0xe6be46, { roughness: 0.22, metalness: 0.88 });
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), gold);
    fin.position.set(cx, h + 1.7 + r + 0.2, cz);
    scene.add(fin);
    const cres = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 8, 18, Math.PI * 1.5), gold);
    cres.position.set(cx, h + 1.7 + r + 0.95, cz);
    cres.rotation.z = Math.PI * 0.75;
    scene.add(cres);
    minarets.forEach((p) => minaret(p[0], p[1], p[2]));
    const F = FACE[facing];
    const fd = facing === 'N' || facing === 'S' ? d : w;
    const dec = new THREE.Group();
    dec.position.set(cx + (F.dx * fd) / 2, 0, cz + (F.dz * fd) / 2);
    dec.rotation.y = F.ry;
    scene.add(dec);
    // Open Islamic arch crown above open mosque entrance (never covers the doorway!)
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.7, 0.35), mat(0x2a5d4f));
    archTop.position.set(0, 3.55, 0.08);
    dec.add(archTop);
    const ban = new THREE.Mesh(
      new THREE.PlaneGeometry(8.4, 1.6),
      textMat([fullTitle], 512, 110, '#1f7a5a', '#ffffff', '#e6c35a')
    );
    ban.position.set(0, 6.2, 0.08);
    dec.add(ban);

    mosqueInfos.push({
      name: fullTitle,
      cx,
      cz,
      w,
      d,
      facing,
      doorX: cx + (F.dx * fd) / 2,
      doorZ: cz + (F.dz * fd) / 2,
      streetX: cx + F.dx * (fd / 2 + 5.5),
      streetZ: cz + F.dz * (fd / 2 + 5.5),
      qiblaYaw: F.ry + Math.PI,
    });
  }

  function buildFuelStation(fs: FuelStationDef) {
    const F = FACE[fs.facing];
    const fw = fs.facing === 'N' || fs.facing === 'S' ? fs.w : fs.d;
    const fd = fs.facing === 'N' || fs.facing === 'S' ? fs.d : fs.w;

    const g = new THREE.Group();
    g.position.set(fs.cx, 0, fs.cz);
    g.rotation.y = F.ry;
    scene.add(g);

    const concreteMat = mat(0x9ca3af, { roughness: 0.85, metalness: 0.05 });
    const bayAsphMat = mat(0x2a2f36, { roughness: 0.72, metalness: 0.08 });
    const brandHex = Number.parseInt(fs.brandColor.replace('#', ''), 16) || 0xd97706;
    const accentMat = mat(brandHex, { roughness: 0.35, metalness: 0.25 });
    const steelMat = mat(0xd1d5db, { roughness: 0.28, metalness: 0.72 });
    const pumpBodyMat = mat(0xf3f4f6, { roughness: 0.3, metalness: 0.25 });
    const pumpScreenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const yellowStripe = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    // Paved forecourt & drive-through fueling lane extending toward the road (+Z local)
    plane(fw + 1.5, fd + 6.5, concreteMat, 0, 0.036, 2.2, g);
    plane(fw - 1.2, 5.4, bayAsphMat, 0, 0.042, 4.2, g);
    // Yellow safety lane border at pump pad
    plane(fw - 2.0, 0.22, yellowStripe, 0, 0.048, 6.7, g);
    plane(fw - 2.0, 0.22, yellowStripe, 0, 0.048, 1.8, g);

    // Back cashier / mini-mart kiosk
    const kioskW = Math.min(9.5, fw - 3);
    const kioskD = 3.2;
    const kioskZ = -fd / 2 + kioskD / 2 + 0.4;
    box(kioskW, 3.1, kioskD, mat(0xe5e7eb, { roughness: 0.78 }), 0, 1.55, kioskZ, g, false);
    box(kioskW + 0.2, 0.45, kioskD + 0.2, accentMat, 0, 3.15, kioskZ, g, false);
    const kioskSign = new THREE.Mesh(
      new THREE.PlaneGeometry(kioskW * 0.78, 0.9),
      textMat([fs.name, 'وقود · بنزين ٩٢ / ٩٥'], 512, 110, fs.brandColor, '#ffffff', '#ffd54a')
    );
    kioskSign.position.set(0, 2.45, kioskZ + kioskD / 2 + 0.04);
    g.add(kioskSign);

    // Tall illuminated station canopy over the pump island
    const canopyY = 4.65;
    const canopyW = fw - 1.4;
    const canopyD = 6.2;
    const canopyZ = 1.6;
    box(canopyW, 0.58, canopyD, mat(0xf8fafc, { roughness: 0.35 }), 0, canopyY, canopyZ, g, false);
    box(canopyW + 0.14, 0.42, canopyD + 0.14, accentMat, 0, canopyY + 0.36, canopyZ, g, false);

    // Illuminated underside glow strip under canopy
    box(canopyW - 2.2, 0.05, 1.4, new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), 0, canopyY - 0.3, canopyZ, g, false);

    // Canopy fascia Arabic signs (front facing road + both sides!)
    const mainCanopySign = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(11.5, canopyW - 1.2), 1.35),
      textMat([fs.name], 640, 110, fs.brandColor, '#ffffff', '#ffd54a')
    );
    mainCanopySign.position.set(0, canopyY + 0.18, canopyZ + canopyD / 2 + 0.1);
    g.add(mainCanopySign);

    [-1, 1].forEach((side) => {
      const sideSign = new THREE.Mesh(
        new THREE.PlaneGeometry(5.2, 1.0),
        textMat([fs.name], 512, 96, fs.brandColor, '#ffffff', '#ffd54a')
      );
      sideSign.position.set(side * (canopyW / 2 + 0.1), canopyY + 0.18, canopyZ);
      sideSign.rotation.y = (side * Math.PI) / 2;
      g.add(sideSign);
    });

    // 4 Canopy support pillars
    [
      [-canopyW / 2 + 0.9, canopyZ - canopyD / 2 + 0.6],
      [canopyW / 2 - 0.9, canopyZ - canopyD / 2 + 0.6],
      [-canopyW / 2 + 0.9, canopyZ + canopyD / 2 - 0.6],
      [canopyW / 2 - 0.9, canopyZ + canopyD / 2 - 0.6],
    ].forEach(([px, pz]) => box(0.38, canopyY - 0.25, 0.38, steelMat, px, (canopyY - 0.25) / 2, pz, g, false));

    // 2 Multi-part Fuel Dispensers on central island (leaving front lane 100% open to drive through!)
    const addLocalObs = (lx: number, lz: number, lw: number, ld: number) => {
      const cosR = Math.cos(F.ry);
      const sinR = Math.sin(F.ry);
      const wx = fs.cx + lx * cosR + lz * sinR;
      const wz = fs.cz - lx * sinR + lz * cosR;
      const rot90 = fs.facing === 'E' || fs.facing === 'W';
      addObs(wx, wz, rot90 ? ld : lw, rot90 ? lw : ld);
    };

    [-2.8, 2.8].forEach((dx) => {
      // Island plinth
      box(1.5, 0.22, 1.1, concreteMat, dx, 0.11, 0.8, g, false);
      // Dispenser cabinet
      box(0.82, 1.45, 0.56, pumpBodyMat, dx, 0.94, 0.8, g, false);
      box(0.86, 0.3, 0.6, accentMat, dx, 1.72, 0.8, g, false);
      // Digital price/liter screen + hose nozzle
      box(0.5, 0.26, 0.04, pumpScreenMat, dx, 1.28, 1.09, g, false);
      box(0.1, 0.55, 0.1, mat(0x18181b), dx + 0.46, 1.05, 0.8, g, false);
      addLocalObs(dx, 0.8, 1.2, 0.9);
    });
    addLocalObs(0, kioskZ, kioskW, kioskD);

    // Tall roadside pylon totem sign on the corner
    const totemX = fw / 2 - 0.9;
    const totemZ = canopyZ + canopyD / 2 + 0.9;
    box(0.45, 5.4, 0.45, steelMat, totemX, 2.7, totemZ, g, false);
    const totemFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 2.2),
      textMat(['⛽ بنزين', fs.name, '٩٢ · ٩٥'], 256, 280, fs.brandColor, '#ffffff', '#ffd54a')
    );
    totemFace.position.set(totemX, 4.1, totemZ + 0.26);
    g.add(totemFace);
    addLocalObs(totemX, totemZ, 0.8, 0.8);

    // Reserve full forecourt + entrance apron in buildingFootprints so no houses overlap it
    const padSpanX = fs.facing === 'N' || fs.facing === 'S' ? fs.w + 2 : fs.w + 8;
    const padSpanZ = fs.facing === 'N' || fs.facing === 'S' ? fs.d + 8 : fs.d + 2;
    buildingFootprints.push({
      x0: fs.cx - padSpanX / 2,
      x1: fs.cx + padSpanX / 2,
      z0: fs.cz - padSpanZ / 2,
      z1: fs.cz + padSpanZ / 2,
    });
    buildingGroups.push({ group: g, cx: fs.cx, cz: fs.cz, shadows: [] });
  }

  function waterTower(x: number, z: number) {
    const gray = mat(0xcfd3d6);
    [
      [-2.2, -2.2],
      [2.2, -2.2],
      [-2.2, 2.2],
      [2.2, 2.2],
    ].forEach((p) => box(0.5, 12, 0.5, gray, x + p[0], 6, z + p[1]));
    box(5.2, 0.3, 0.3, gray, x, 5, z - 2.2);
    box(5.2, 0.3, 0.3, gray, x, 5, z + 2.2);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 3.6, 20), mat(0xe3e6e8));
    tank.position.set(x, 13.8, z);
    tank.castShadow = true;
    scene.add(tank);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 0.7, 20), mat(0x2b7bb9));
    band.position.set(x, 13.8, z);
    scene.add(band);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.6, 20), mat(0x8a8f94));
    cone.position.set(x, 16.4, z);
    scene.add(cone);
    addObs(x, z, 6, 6);
  }

  function signBoard(
    x: number,
    z: number,
    ry: number,
    lines: string[],
    w: number,
    h: number,
    bg: string,
    fg: string
  ) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    scene.add(g);
    const px = w / 2 - 0.5;
    const gray = mat(0x555a60);
    box(0.25, h + 2.4, 0.25, gray, -px, (h + 2.4) / 2, 0, g);
    box(0.25, h + 2.4, 0.25, gray, px, (h + 2.4) / 2, 0, g);
    const b = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      textMat(lines, 512, Math.round((512 * h) / w), bg, fg, '#ffffff')
    );
    b.position.set(0, h / 2 + 2.4, 0.2);
    g.add(b);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(0x444a50));
    back.position.set(0, h / 2 + 2.4, 0.12);
    back.rotation.y = Math.PI;
    g.add(back);
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    addObs(x + -px * c, z - -px * s, 0.5, 0.5);
    addObs(x + px * c, z - px * s, 0.5, 0.5);
  }

  function namedHouse(
    x: number,
    z: number,
    w: number,
    d: number,
    facing: 'N' | 'S' | 'E' | 'W',
    name: string,
    wall: string,
    shop?: boolean,
    shopColor?: string
  ) {
    const labelText = name.includes('السماعنة') ? name : `${name} — السماعنة`;
    building({
      cx: x,
      cz: z,
      w,
      d,
      facing,
      floors: 2,
      wall,
      style: 'win',
      shop: shop ? [labelText, shopColor || '#813b2b'] : null,
      name: labelText,
    });
    if (shop) return;
    const side = FACE[facing];
    const depth = (side.dx ? w : d) / 2 + 0.1;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.76, 1.05), textMat([labelText], 384, 72, '#28485a', '#fff6d7', '#ffd54a'));
    label.position.set(x + side.dx * depth, 3.25, z + side.dz * depth);
    label.rotation.y = side.ry;
    scene.add(label);
  }

  /* =====================================================================
     Lifelike Articulated Person Builder (Pedestrians, Shoppers, Farmers, Mosque Walkers & Player)
     ===================================================================== */
  const personGeo = {
    torso: new THREE.CylinderGeometry(0.21, 0.25, 0.64, 10),
    galabiya: new THREE.CylinderGeometry(0.22, 0.34, 0.92, 10),
    neck: new THREE.CylinderGeometry(0.065, 0.075, 0.1, 8),
    head: new THREE.SphereGeometry(0.155, 12, 10),
    hair: new THREE.SphereGeometry(0.163, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hijab: new THREE.CylinderGeometry(0.165, 0.21, 0.32, 10),
    leg: new THREE.CylinderGeometry(0.075, 0.065, 0.66, 8),
    shoe: new THREE.BoxGeometry(0.14, 0.09, 0.23),
    arm: new THREE.CylinderGeometry(0.058, 0.048, 0.48, 8),
    hand: new THREE.SphereGeometry(0.055, 8, 6),
    eye: new THREE.SphereGeometry(0.022, 6, 4),
    bag: new THREE.BoxGeometry(0.22, 0.26, 0.14),
    hoePole: new THREE.CylinderGeometry(0.025, 0.025, 1.15, 6),
    hoeBlade: new THREE.BoxGeometry(0.24, 0.16, 0.04),
  };

  function makeRealisticPerson(
    rng: () => number,
    opts?: {
      galabiyaP?: number;
      hijabP?: number;
      robeColor?: number;
      headColor?: number;
      skinColor?: number;
      bag?: boolean;
      hoe?: boolean;
      shadow?: boolean;
    }
  ): PersonRig {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const isGalabiya = rng() < (opts?.galabiyaP ?? 0.45);
    const isHijab = !isGalabiya && rng() < (opts?.hijabP ?? 0.28);
    // Wider, more lifelike palettes: light/dark galabiyas, colourful shirts, varied pants & headwear
    const galabiyaCols = [0xf5efe0, 0xe9dfc6, 0xd9c9a6, 0xf2efe7, 0x3b5998, 0x2f7f5f, 0x7a5a3a, 0x8e3b46, 0x2a4d69, 0x5b3b6f, 0x4b5563, 0xb0b7bd];
    const shirtCols = [0x3b5998, 0x2563eb, 0xc0392b, 0x2f7f5f, 0x8e3b46, 0xd4a373, 0x6b7280, 0x0e7490, 0x7c3aed, 0xb45309, 0x1f2937, 0x0f766e];
    const skins = [0xe0ac82, 0xc68a5e, 0xa9714a, 0xefc7a0, 0xb87f52, 0xd79b6a];
    const pantsCols = [0x25303d, 0x4a3f35, 0x1f2430, 0x5b4636, 0x2b3a4a, 0x3a3a3a];
    const shoeCols = [0x1f2226, 0x2b2118, 0x3d2f22, 0x15171a];
    const hijabCols = [0x8c2f39, 0xf3f4f6, 0x1e40af, 0x166534, 0x6b21a8, 0xbe185d, 0x0e7490, 0x4b5563, 0xd97706];
    const capCols = [0xfafafa, 0xd8cdb8, 0x1e1e1e, 0xe2e8f0, 0x334155];
    const clothCol =
      opts?.robeColor ??
      (isGalabiya ? galabiyaCols : shirtCols)[Math.floor(rng() * (isGalabiya ? galabiyaCols.length : shirtCols.length))];
    const skinCol = opts?.skinColor ?? skins[Math.floor(rng() * skins.length)];
    const shirtMat = mat(clothCol);
    const skinMat = mat(skinCol);
    const pantsMat = mat(pantsCols[Math.floor(rng() * pantsCols.length)]);
    const shoeMat = mat(shoeCols[Math.floor(rng() * shoeCols.length)]);
    const headCoverMat = mat(
      opts?.headColor ??
        (isHijab
          ? hijabCols[Math.floor(rng() * hijabCols.length)]
          : isGalabiya
            ? capCols[Math.floor(rng() * capCols.length)]
            : 0x1b1612)
    );
    const eyeMat = mat(0x151515);

    // Natural body-size variation so the village crowd never looks cloned
    body.scale.set(0.94 + rng() * 0.12, 0.95 + rng() * 0.13, 0.94 + rng() * 0.12);

    if (isGalabiya) {
      const robe = new THREE.Mesh(personGeo.galabiya, shirtMat);
      robe.position.y = 0.86;
      if (opts?.shadow) robe.castShadow = true;
      body.add(robe);
    } else {
      const torso = new THREE.Mesh(personGeo.torso, shirtMat);
      torso.position.y = 1.04;
      if (opts?.shadow) torso.castShadow = true;
      body.add(torso);
    }

    const neck = new THREE.Mesh(personGeo.neck, skinMat);
    neck.position.y = 1.38;
    body.add(neck);

    const head = new THREE.Mesh(personGeo.head, skinMat);
    head.position.y = 1.53;
    body.add(head);

    // Eyes facing +Z so people look lifelike up close
    [-0.052, 0.052].forEach((ex) => {
      const eye = new THREE.Mesh(personGeo.eye, eyeMat);
      eye.position.set(ex, 1.545, 0.138);
      body.add(eye);
    });

    if (isHijab) {
      const scarf = new THREE.Mesh(personGeo.hijab, headCoverMat);
      scarf.position.y = 1.48;
      body.add(scarf);
    } else {
      const hair = new THREE.Mesh(personGeo.hair, headCoverMat);
      hair.position.y = 1.56;
      body.add(hair);
    }

    const legs: THREE.Group[] = [];
    const arms: THREE.Group[] = [];
    [-1, 1].forEach((side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.1, 0.72, 0);
      const lm = new THREE.Mesh(personGeo.leg, isGalabiya ? shirtMat : pantsMat);
      lm.position.y = -0.33;
      const sm = new THREE.Mesh(personGeo.shoe, shoeMat);
      sm.position.set(0, -0.68, 0.035);
      leg.add(lm, sm);
      body.add(leg);
      legs.push(leg);

      const arm = new THREE.Group();
      arm.position.set(side * 0.24, 1.3, 0);
      const am = new THREE.Mesh(personGeo.arm, shirtMat);
      am.position.y = -0.22;
      const hm = new THREE.Mesh(personGeo.hand, skinMat);
      hm.position.y = -0.46;
      arm.add(am, hm);

      if (opts?.bag && side === 1) {
        const bag = new THREE.Mesh(
          personGeo.bag,
          mat([0xe67e22, 0x27ae60, 0xc0392b, 0x2980b9, 0xd4ac0d][Math.floor(rng() * 5)])
        );
        bag.position.set(0, -0.5, 0.05);
        arm.add(bag);
      }
      if (opts?.hoe && side === 1) {
        const pole = new THREE.Mesh(personGeo.hoePole, mat(0x7c532d));
        pole.rotation.x = Math.PI / 2.4;
        pole.position.set(0, -0.45, 0.34);
        const blade = new THREE.Mesh(personGeo.hoeBlade, mat(0x525860));
        blade.position.set(0, -0.64, 0.85);
        arm.add(pole, blade);
      }
      body.add(arm);
      arms.push(arm);
    });

    return { root, body, legs, arms };
  }

  function spawnMarketPerson(
    mode: 'walk' | 'buy',
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    yaw = 0
  ) {
    const rig = makeRealisticPerson(R, {
      galabiyaP: 0.42,
      hijabP: 0.38,
      bag: mode === 'buy' || R() < 0.72,
      shadow: false,
    });
    scene.add(rig.root);
    rig.root.scale.setScalar(0.92 + R() * 0.16);
    rig.root.position.set(x0, 0, z0);
    rig.root.rotation.y = yaw;

    marketShoppers.push({
      ...rig,
      mode,
      x0,
      z0,
      x1,
      z1,
      t: R(),
      dir: R() < 0.5 ? 1 : -1,
      speed: 0.14 + R() * 0.1,
      phase: R() * Math.PI * 2,
      baseYaw: yaw,
      downTimer: 0,
      kx: x0,
      ky: 0,
      kz: z0,
      vx: 0,
      vy: 0,
      vz: 0,
      fallYaw: yaw,
      fallSide: 1,
    });
  }

  function buildBigMarket(opts: {
    name: string;
    subtitle: string;
    cx: number;
    cz: number;
    w: number;
    d: number;
    entranceSide: 'W' | 'E' | 'N' | 'S';
    stallOffsetIdx: number;
  }) {
    const { name, subtitle, cx, cz, w, d, entranceSide, stallOffsetIdx } = opts;

    // Courtyard paved tile texture
    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = tileCanvas.height = 128;
    const tg = tileCanvas.getContext('2d')!;
    tg.fillStyle = '#c2aa84';
    tg.fillRect(0, 0, 128, 128);
    tg.strokeStyle = 'rgba(90,70,45,0.22)';
    tg.lineWidth = 2;
    for (let i = 0; i <= 128; i += 32) {
      tg.beginPath();
      tg.moveTo(i, 0);
      tg.lineTo(i, 128);
      tg.stroke();
      tg.beginPath();
      tg.moveTo(0, i);
      tg.lineTo(128, i);
      tg.stroke();
    }
    const tileTex = new THREE.CanvasTexture(tileCanvas);
    tileTex.colorSpace = THREE.SRGBColorSpace;
    tileTex.anisotropy = 4;
    tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
    tileTex.repeat.set(Math.round(w / 4), Math.round(d / 4));
    plane(w, d, new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.84 }), cx, 0.025, cz);

    // Low perimeter curb with wide opening on entranceSide
    const wallMat = mat(0xd8c39e);
    const curbH = 0.85;
    if (entranceSide === 'W' || entranceSide === 'E') {
      box(w, curbH, 0.45, wallMat, cx, curbH / 2, cz - d / 2);
      box(w, curbH, 0.45, wallMat, cx, curbH / 2, cz + d / 2);
      const backX = entranceSide === 'W' ? cx + w / 2 : cx - w / 2;
      box(0.45, curbH, d, wallMat, backX, curbH / 2, cz);
      addObs(cx, cz - d / 2, w, 0.6);
      addObs(cx, cz + d / 2, w, 0.6);
      addObs(backX, cz, 0.6, d);
    } else {
      box(0.45, curbH, d, wallMat, cx - w / 2, curbH / 2, cz);
      box(0.45, curbH, d, wallMat, cx + w / 2, curbH / 2, cz);
      const backZ = entranceSide === 'N' ? cz + d / 2 : cz - d / 2;
      box(w, curbH, 0.45, wallMat, cx, curbH / 2, backZ);
      addObs(cx - w / 2, cz, 0.6, d);
      addObs(cx + w / 2, cz, 0.6, d);
      addObs(cx, backZ, w, 0.6);
    }

    // Grand Market Entrance Archway + Bilingual/Arabic Banner
    const archGroup = new THREE.Group();
    const archX =
      entranceSide === 'W' ? cx - w / 2 : entranceSide === 'E' ? cx + w / 2 : cx;
    const archZ =
      entranceSide === 'N' ? cz - d / 2 : entranceSide === 'S' ? cz + d / 2 : cz;
    const archRy =
      entranceSide === 'W'
        ? -Math.PI / 2
        : entranceSide === 'E'
          ? Math.PI / 2
          : entranceSide === 'N'
            ? Math.PI
            : 0;
    archGroup.position.set(archX, 0, archZ);
    archGroup.rotation.y = archRy;
    scene.add(archGroup);

    const pillarMat = mat(0xb85d38);
    [-6.2, 6.2].forEach((px) => {
      box(0.9, 5.2, 0.9, pillarMat, px, 2.6, 0, archGroup);
      box(1.15, 0.4, 1.15, mat(0xf3d478), px, 5.3, 0, archGroup);
    });
    box(13.6, 1.5, 0.6, mat(0x1b4d3e), 0, 5.3, 0, archGroup);
    const frontSign = new THREE.Mesh(
      new THREE.PlaneGeometry(12.6, 1.8),
      textMat([name, subtitle], 768, 128, '#14532d', '#ffd54a', '#ffffff')
    );
    frontSign.position.set(0, 5.35, 0.34);
    archGroup.add(frontSign);
    const backSign = new THREE.Mesh(
      new THREE.PlaneGeometry(12.6, 1.8),
      textMat([name], 512, 96, '#14532d', '#ffd54a', '#ffffff')
    );
    backSign.position.set(0, 5.35, -0.34);
    backSign.rotation.y = Math.PI;
    archGroup.add(backSign);

    // Warm string lights hanging across the archway
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe484 });
    for (let bx = -5; bx <= 5; bx += 1.25) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), bulbMat);
      bulb.position.set(bx, 4.25 - Math.cos(bx * 0.25) * 0.25, 0.35);
      archGroup.add(bulb);
    }

    // Build 12 colorful Market Stalls around perimeter + central island stalls
    const stallWood = mat(0x6e4726);
    const stallClothColors = ['#c0392b', '#1b7f3b', '#d35400', '#1f6fb5', '#7e22ce', '#b45309'];
    const goodsColors = [
      [0xd9381e, 0x2e8b57, 0xf39c12], // tomatoes, watermelons, oranges
      [0xf1c40f, 0xe67e22, 0x8e44ad], // spices, mangoes, eggplant
      [0xf4e8c1, 0xd4ac0d, 0x7d6608], // rice/grain sacks, cheese
      [0x2980b9, 0xc0392b, 0x27ae60], // fabrics & clothes
    ];

    const stallsForMap: MarketMapInfo['stalls'] = [];

    const makeStall = (sx: number, sz: number, ry: number, idx: number) => {
      const g = new THREE.Group();
      g.position.set(sx, 0, sz);
      g.rotation.y = ry;
      scene.add(g);

      const clothCol = stallClothColors[(idx + stallOffsetIdx) % stallClothColors.length];
      const signPair = MARKET_STALL_SIGNS[(idx + stallOffsetIdx) % MARKET_STALL_SIGNS.length];
      const uniqueStallTitle = `${signPair[0]} (${name.replace(' الكبير', '').replace(' المركزي', '')})`;

      // Wooden counter table + crates
      box(4.6, 0.88, 1.5, stallWood, 0, 0.44, 0.25, g);
      // Support poles
      [
        [-2.2, -0.7],
        [2.2, -0.7],
        [-2.2, 1.0],
        [2.2, 1.0],
      ].forEach(([px, pz]) => box(0.12, 2.75, 0.12, stallWood, px, 1.375, pz, g));

      // Sloped striped canopy roof
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(5.1, 0.1, 2.5),
        awningMat(clothCol)
      );
      canopy.position.set(0, 2.78, 0.18);
      canopy.rotation.x = 0.14;
      canopy.castShadow = true;
      g.add(canopy);

      // Hanging sign
      const sg = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 0.65),
        signMat(uniqueStallTitle, signPair[1])
      );
      sg.position.set(0, 2.38, 1.38);
      g.add(sg);

      // Produce crates / goods on counter
      const palette = goodsColors[idx % goodsColors.length];
      for (let c = -1.6; c <= 1.6; c += 0.8) {
        box(0.68, 0.24, 0.65, mat(0x9b6b3c), c, 0.98, 0.28, g);
        const itemColor = palette[Math.abs(Math.round(c * 3)) % palette.length];
        for (let k = 0; k < 3; k++) {
          const item = new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 8, 6),
            mat(itemColor)
          );
          item.position.set(c + (k - 1) * 0.18, 1.18, 0.28 + ((k % 2) - 0.5) * 0.16);
          g.add(item);
        }
      }

      // Vendor behind stall
      vehicleBuilder.addDriver(g, 0, 0.65, -0.85, 1.08);

      // Shoppers standing & buying right in front of the stall!
      const forwardX = Math.sin(ry);
      const forwardZ = Math.cos(ry);
      const rightX = Math.cos(ry);
      const rightZ = -Math.sin(ry);
      const buyCount = idx % 2 === 0 ? 2 : 1;
      for (let b = 0; b < buyCount; b++) {
        const lat = (b - (buyCount - 1) * 0.5) * 1.45 + rr(-0.2, 0.2);
        const bx = sx + forwardX * 1.95 + rightX * lat;
        const bz = sz + forwardZ * 1.95 + rightZ * lat;
        spawnMarketPerson('buy', bx, bz, bx, bz, ry + Math.PI);
      }

      // Collision rect for the stall
      const rot90 = Math.abs(Math.sin(ry)) > 0.7;
      const cw = rot90 ? 2.2 : 5.0;
      const cd = rot90 ? 5.0 : 2.2;
      addObs(sx, sz, cw, cd);
      stallsForMap.push({ x: sx, z: sz, w: cw, d: cd, color: clothCol });
    };

    // Place rows of stalls along North & South inside the market
    let stallIdx = 0;
    const northZ = cz - d / 2 + 4.2;
    const southZ = cz + d / 2 - 4.2;
    for (let x = cx - w / 2 + 8; x <= cx + w / 2 - 8; x += 9.2) {
      makeStall(x, northZ, 0, stallIdx++);
      makeStall(x, southZ, Math.PI, stallIdx++);
    }
    // Back-side stalls opposite entrance
    if (entranceSide === 'W' || entranceSide === 'E') {
      const bx = entranceSide === 'W' ? cx + w / 2 - 4.2 : cx - w / 2 + 4.2;
      const bry = entranceSide === 'W' ? -Math.PI / 2 : Math.PI / 2;
      for (let z = cz - 8; z <= cz + 8; z += 8) {
        makeStall(bx, z, bry, stallIdx++);
      }
    }

    // Walking shoppers strolling across the market aisles carrying bags!
    for (let i = 0; i < 8; i++) {
      const laneZ = cz + rr(-d * 0.24, d * 0.24);
      const xStart = cx - w * 0.34 + rr(0, 4);
      const xEnd = cx + w * 0.34 - rr(0, 4);
      spawnMarketPerson('walk', xStart, laneZ, xEnd, laneZ, Math.PI / 2);
    }
    for (let i = 0; i < 4; i++) {
      const laneX = cx + rr(-w * 0.25, w * 0.25);
      const zStart = cz - d * 0.24;
      const zEnd = cz + d * 0.24;
      spawnMarketPerson('walk', laneX, zStart, laneX, zEnd, 0);
    }

    // Register market for Map rendering
    markets.push({ name, cx, cz, w, d, stalls: stallsForMap });
    bldgs.push({
      x0: cx - w / 2,
      x1: cx + w / 2,
      z0: cz - d / 2,
      z1: cz + d / 2,
      isMarket: true,
      name,
    });
  }

  function isCarApproachingWalker(wx: number, wz: number, cars?: MovingCarSensor[]) {
    if (!cars || cars.length === 0) return false;
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i];
      const dx = wx - c.x;
      const dz = wz - c.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > 144) continue;
      if (d2 < (c.r + 2.3) * (c.r + 2.3)) return true;
      if (c.speed > 0.6) {
        const ahead = dx * c.fx + dz * c.fz;
        const side = Math.abs(dx * c.fz - dz * c.fx);
        if (ahead > -1.0 && ahead < 11.5 && side < c.r + 1.9) return true;
      }
    }
    return false;
  }

  function updateMarketShoppers(
    dt: number,
    px?: number,
    pz?: number,
    cars?: MovingCarSensor[],
    impact?: CarImpactSensor
  ) {
    for (const s of marketShoppers) {
      if (s.downTimer > 0) {
        s.downTimer -= dt;
        s.vy -= 18 * dt;
        s.kx += s.vx * dt;
        s.kz += s.vz * dt;
        s.ky += s.vy * dt;
        if (s.ky <= 0.14) {
          s.ky = 0.14;
          s.vy = 0;
          s.vx *= Math.max(0, 1 - 6.5 * dt);
          s.vz *= Math.max(0, 1 - 6.5 * dt);
        }
        s.root.position.set(s.kx, s.ky, s.kz);
        s.root.rotation.set(s.fallSide * (Math.PI / 2 - 0.08), s.fallYaw, 0);
        s.legs[0].rotation.x = 0.25;
        s.legs[1].rotation.x = -0.25;
        s.arms[0].rotation.x = -0.35;
        s.arms[1].rotation.x = 0.28;
        if (s.downTimer <= 0) {
          s.root.rotation.set(0, s.baseYaw, 0);
          s.legs[0].rotation.x = 0;
          s.legs[1].rotation.x = 0;
          s.arms[0].rotation.x = 0;
          s.arms[1].rotation.x = 0;
        }
        continue;
      }

      const cx = s.mode === 'buy' ? s.x0 : s.x0 + (s.x1 - s.x0) * s.t;
      const cz = s.mode === 'buy' ? s.z0 : s.z0 + (s.z1 - s.z0) * s.t;
      if (px !== undefined && pz !== undefined) {
        const vis = Math.abs(cx - px) < 155 && Math.abs(cz - pz) < 155;
        if (s.root.visible !== vis) s.root.visible = vis;
        if (!vis) continue;
      }

      if (impact && impact.active && impact.speed > 3.2) {
        const dx = cx - impact.x;
        const dz = cz - impact.z;
        const dist = Math.hypot(dx, dz);
        if (dist < impact.r + 0.55) {
          const ad = dist || 1;
          const hx = (dx / ad) * 0.5 + impact.fx * 0.5;
          const hz = (dz / ad) * 0.5 + impact.fz * 0.5;
          const hl = Math.hypot(hx, hz) || 1;
          s.downTimer = 11.0;
          s.kx = cx;
          s.ky = 0.16;
          s.kz = cz;
          s.vx = (hx / hl) * Math.min(14, 3.8 + impact.speed * 0.52);
          s.vz = (hz / hl) * Math.min(14, 3.8 + impact.speed * 0.52);
          s.vy = Math.min(6.2, 2.2 + impact.speed * 0.24);
          s.fallYaw = Math.atan2(hx, hz);
          s.fallSide = Math.random() < 0.5 ? 1 : -1;
          impact.onHit(cx, cz, hx / hl, hz / hl, impact.speed);
          continue;
        }
      }

      if (s.mode === 'buy') {
        s.phase += dt * 3.4;
        // Subtle nodding, weight shifting, and hand-gesturing while bargaining/buying
        s.body.position.y = Math.abs(Math.sin(s.phase * 0.5)) * 0.025;
        s.arms[0].rotation.x = -0.55 + Math.sin(s.phase) * 0.28;
        s.arms[1].rotation.x = -0.35 + Math.cos(s.phase * 0.8) * 0.2;
        s.root.rotation.y = s.baseYaw + Math.sin(s.phase * 0.4) * 0.18;
      } else {
        if (isCarApproachingWalker(cx, cz, cars)) {
          s.body.position.y = 0;
          s.legs[0].rotation.x = 0;
          s.legs[1].rotation.x = 0;
          s.arms[0].rotation.x = -0.1;
          s.arms[1].rotation.x = -0.1;
          continue;
        }
        s.t += s.dir * s.speed * dt;
        if (s.t >= 1) {
          s.t = 1;
          s.dir = -1;
        } else if (s.t <= 0) {
          s.t = 0;
          s.dir = 1;
        }
        const x = s.x0 + (s.x1 - s.x0) * s.t;
        const z = s.z0 + (s.z1 - s.z0) * s.t;
        s.root.position.set(x, 0, z);
        const dx = (s.x1 - s.x0) * s.dir;
        const dz = (s.z1 - s.z0) * s.dir;
        s.root.rotation.y = Math.atan2(dx, dz);
        s.phase += dt * 7.5;
        const stride = Math.sin(s.phase);
        s.body.position.y = Math.abs(stride) * 0.032;
        s.legs[0].rotation.x = stride * 0.52;
        s.legs[1].rotation.x = -stride * 0.52;
        s.arms[0].rotation.x = -stride * 0.35;
        s.arms[1].rotation.x = stride * 0.35;
      }
    }
  }

  function buildPitches() {
    const turf = document.createElement('canvas');
    turf.width = 512;
    turf.height = 320;
    const ctx = turf.getContext('2d')!;
    for (let stripe = 0; stripe < 8; stripe++) {
      ctx.fillStyle = stripe % 2 ? '#397c42' : '#4e9452';
      ctx.fillRect(stripe * 64, 0, 64, 320);
    }
    ctx.strokeStyle = '#eaf4dc';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 488, 296);
    ctx.beginPath();
    ctx.moveTo(256, 12);
    ctx.lineTo(256, 308);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 160, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(12, 95, 64, 130);
    ctx.strokeRect(436, 95, 64, 130);
    const turfTex = new THREE.CanvasTexture(turf);
    turfTex.colorSpace = THREE.SRGBColorSpace;
    turfTex.anisotropy = 4;
    const grass = new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.92 });
    const goal = mat(0xe4e9e6);
    const trim = mat(0x9e9276);
    PITCHES.forEach(({ x, z, w, d, name }) => {
      plane(w + 2, d + 2, trim, x, 0.017, z);
      plane(w, d, grass, x, 0.022, z);
      [-1, 1].forEach((side) => {
        const line = x + side * (w / 2 - 1.1);
        [-3.5, 3.5].forEach((post) => box(0.15, 2.45, 0.15, goal, line, 1.225, z + post));
        box(0.15, 0.15, 7.15, goal, line, 2.45, z);
        box(1.9, 0.08, 7.15, goal, line + side * 0.9, 0.08, z);
      });
      signBoard(x + w / 2 - 6, z - d / 2 - 1.3, Math.PI, [name], 8, 1.5, '#205746', '#ffffff');
      [-1, 1].forEach((side) => {
        const benchZ = z + side * (d / 2 + 0.9);
        box(6, 0.15, 0.62, mat(0x497b73), x - 5, 0.62, benchZ);
        [-2.5, 2.5].forEach((leg) => box(0.2, 0.62, 0.48, trim, x - 5 + leg, 0.31, benchZ));
      });
    });
  }

  function buildRailway() {
    const steel = mat(0x9aa7b0);
    const wood = mat(0x50463e);
    const ballast = mat(0x626b70);
    plane(MAIN_ROAD_LENGTH, 3.8, ballast, 0, 0.068, RAIL_Z);
    const count = Math.floor(MAIN_ROAD_LENGTH / 1.8);
    const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.12, 2.85), wood, count);
    const timber = new THREE.Object3D();
    for (let index = 0; index < count; index++) {
      timber.position.set(-MAIN_ROAD_END + index * 1.8 + 0.9, 0.104, RAIL_Z);
      timber.updateMatrix();
      sleepers.setMatrixAt(index, timber.matrix);
    }
    sleepers.receiveShadow = true;
    sleepers.computeBoundingSphere();
    scene.add(sleepers);
    [-0.9, 0.9].forEach((offset) => box(MAIN_ROAD_LENGTH, 0.1, 0.13, steel, 0, 0.19, RAIL_Z + offset, scene, false));
    [-2, 2].forEach((offset) => box(8, 0.035, 0.35, mat(0xf2c260), 20, 0.09, RAIL_Z + offset, scene, false));
    signBoard(26, RAIL_Z + 5, 0, ['مزلقان القطار'], 4.8, 1.2, '#9d412d', '#ffffff');
    namedHouse(133, -140, 22, 9, 'S', 'محطة السماعنة', '#e0c5a0');
    box(47, 0.35, 2.2, ballast, 133, 0.175, RAIL_Z + 2.9);
    box(47, 0.035, 0.13, mat(0xf2c260), 133, 0.372, RAIL_Z + 1.88, scene, false);
    box(27, 0.18, 2.3, mat(0x3c677a), 133, 3.15, RAIL_Z + 3.15);
    [-12, -4, 4, 12].forEach((offset) => box(0.16, 3.05, 0.18, steel, 133 + offset, 1.525, RAIL_Z + 3.75));

    const blue = mat(0x275471);
    const cream = mat(0xe7d8b7);
    const frame = mat(0x202936);
    const glass = mat(0x293c51);
    [0, -10.5, -21.5, -32.5].forEach((x, index) => {
      const engine = index === 0;
      const length = engine ? 9.8 : 10.6;
      box(length, 0.34, 2.72, frame, x, 0.74, 0, train);
      box(length, 1.86, 2.8, engine ? blue : cream, x, 1.75, 0, train);
      box(length + 0.08, 0.26, 2.86, frame, x, 2.82, 0, train);
      [-1, 1].forEach((side) => {
        box(length, 0.36, 0.035, blue, x, 1.28, side * 1.42, train, false);
        const windows = engine ? [2.5, 3.75] : [-3.9, -2.3, -0.7, 0.9, 2.5, 4.1];
        windows.forEach((offset) => box(1.16, 0.61, 0.03, glass, x + offset, 2.02, side * 1.42, train, false));
        [-3.35, 3.35].forEach((offset) => {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 10), frame);
          wheel.rotation.x = Math.PI / 2;
          wheel.position.set(x + offset, 0.49, side * 0.99);
          train.add(wheel);
        });
      });
    });
    const trainLamp = new THREE.MeshBasicMaterial({ color: 0xffe9b0 });
    [-0.8, 0.8].forEach((offset) => box(0.05, 0.27, 0.36, trainLamp, 4.93, 1.43, offset, train, false));
    box(0.05, 0.64, 1.9, glass, 4.94, 2.06, 0, train, false);
    train.position.set(55, 0, RAIL_Z);
    scene.add(train);
  }

  function updateTrain(dt: number) {
    const limit = MAIN_ROAD_END + 46;
    train.position.x += trainDirection * 17 * dt;
    if (Math.abs(train.position.x) >= limit) {
      train.position.x = Math.max(-limit, Math.min(limit, train.position.x));
      trainDirection *= -1;
      train.rotation.y = trainDirection > 0 ? 0 : Math.PI;
    }
  }

  function windMesh(mesh: THREE.InstancedMesh, weight: string, movement: string) {
    const applyWind = (material: THREE.Material) => {
      material.onBeforeCompile = (shader) => {
        shader.uniforms.windTime = windTime;
        shader.vertexShader =
          'uniform float windTime;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `
          #include <begin_vertex>
          float phase = dot(instanceMatrix[3].xz, vec2(0.062, 0.043));
          float breeze = sin(windTime * 1.7 + phase) * 0.70 + sin(windTime * 2.8 + phase * 1.6) * 0.30;
          float flex = ${weight};
          transformed += ${movement} * breeze * flex;
        `
          );
      };
      material.customProgramCacheKey = () => weight + movement;
    };
    applyWind(mesh.material as THREE.Material);
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      side: (mesh.material as THREE.Material).side,
    });
    applyWind(mesh.customDepthMaterial);
  }

  function buildPigeonTower(x: number, z: number) {
    if (!freeObs(x, z, 2.5) || inMarketBounds(x, z, 3)) return;
    const mud = mat(0xc8b288);
    const white = mat(0xf2ead6);
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.1, 6.2, 12), mud);
    dome.position.set(x, 3.1, z);
    dome.castShadow = true;
    scene.add(dome);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.45, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), white);
    cap.position.set(x, 6.1, z);
    cap.castShadow = true;
    scene.add(cap);
    // Wooden perch sticks around tower
    for (let ring = 0; ring < 3; ring++) {
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2;
        const py = 4.2 + ring * 0.7;
        const stick = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.9), mat(0x6b4728));
        stick.position.set(x + Math.sin(ang) * 1.65, py, z + Math.cos(ang) * 1.65);
        stick.rotation.y = ang;
        scene.add(stick);
      }
    }
    addObs(x, z, 3.8, 3.8);
  }

  function buildVillageExpansion() {
    const benchWood = mat(0x7a5a3a);
    const benchSteel = mat(0x444a50);
    const bench = (x: number, z: number) => {
      if (!freeObs(x, z, 2) || inMarketBounds(x, z, 3)) return;
      box(3.2, 0.15, 0.65, benchWood, x, 0.6, z);
      box(3.2, 0.65, 0.12, benchWood, x, 0.97, z + 0.3);
      [-1.2, 1.2].forEach((dx) => box(0.12, 0.6, 0.5, benchSteel, x + dx, 0.3, z));
      addObs(x, z, 3.2, 0.7);
      const seated = new THREE.Group();
      seated.position.set(x, 0.62, z);
      seated.rotation.y = Math.PI;
      vehicleBuilder.addDriver(seated, 0, 0, 0, 1.2);
      scene.add(seated);
    };

    // Cemeteries placed first so neighborhood house loops never overlap their walls/plots
    [
      [-590, 85, 'مقابر غرب السماعنة'] as const,
      [590, -92, 'مقابر شرق السماعنة'] as const,
    ].forEach(([x, z, name]) => {
      plane(58, 42, mat(0xb2a47a), x, 0.015, z);
      for (let row = 0; row < 4; row++)
        for (let col = 0; col < 6; col++) {
          const tx = x - 22 + col * 8.5;
          const tz = z - 14 + row * 8;
          box(3.6, 0.6, 2.1, mat(0xc9c9c2), tx, 0.3, tz);
          box(0.24, 1.1, 2.1, mat(0xe3d4b0), tx - 1.7, 0.8, tz);
        }
      [-1, 1].forEach((side) => {
        box(0.4, 1.5, 42, mat(0xd9c59a), x + side * 29, 0.75, z);
        addObs(x + side * 29, z, 0.4, 42);
      });
      signBoard(x, z > 0 ? z - 23 : z + 23, z > 0 ? Math.PI : 0, [name], 9, 1.6, '#28485a', '#ffffff');
      addObs(x, z, 57, 41);
    });

    // 1. Dense continuous residential houses & shops along the entire West & East Main Road + cross streets (z=56 & z=-66)!
    const mainCorridors: Array<[number, number]> = [
      [-1140, -245],
      [220, 1140],
    ];
    mainCorridors.forEach(([startX, endX]) => {
      // South side front ribbon (facing main road) + second & third rows flanking z=56!
      for (let x = startX; x < endX; ) {
        const w = rr(10, 14);
        const d = rr(10, 13);
        const cx = x + w / 2;
        if (Math.abs(cx + 285) > 16) {
          placeBuilding(cx, 18 + d / 2, w, d, 'N', { shopP: 0.45 });
          // Row facing z=56 North side
          placeBuilding(cx + rr(-1.5, 1.5), 44, rr(10, 14), 10, 'S', { shopP: 0.25 });
          // Row facing z=56 South side (deep houses in front of orchards)
          if (R() < 0.85) {
            placeBuilding(cx + rr(-1.5, 1.5), 69, rr(10, 14), 11, 'N', { shopP: 0.2 });
          }
        }
        if (R() < 0.25) bench(cx + w / 2 + 2, 11.5);
        x += w + rr(2.2, 5.5);
      }
      // North side ribbon (facing canal & flanking z=-66!)
      for (let x = startX; x < endX; ) {
        const w = rr(10, 14);
        const d = rr(10, 13);
        const cx = x + w / 2;
        placeBuilding(cx, -27 - d / 2, w, d, 'S', { shopP: 0.34 });
        placeBuilding(cx + rr(-1.5, 1.5), -54, rr(10, 14), 10, 'N', { shopP: 0.2 });
        if (R() < 0.82) {
          placeBuilding(cx + rr(-1.5, 1.5), -79, rr(10, 14), 11, 'S', { shopP: 0.16 });
        }
        x += w + rr(2.5, 6);
      }
    });

    // 2. Bustling neighborhoods along West & East side roads (front & back of houses!)
    [-780, -550, -420, 420, 550, 780].forEach((x) => {
      for (let z = 28; z < 246; z += 19) {
        if (Math.abs(z - 56) < 12 || Math.abs(z - 140) < 13 || Math.abs(z - 165) < 13 || Math.abs(z - 200) < 12) continue;
        [-1, 1].forEach((side) => {
          const w = rr(11, 15);
          const d = rr(10, 13);
          placeBuilding(x + side * (11 + w / 2), z, w, d, side > 0 ? 'W' : 'E', { shopP: 0.3 });
          if (R() < 0.72) {
            placeBuilding(x + side * (30 + w / 2), z + rr(-2, 2), rr(11, 14), rr(10, 13), side > 0 ? 'E' : 'W', {
              shopP: 0.15,
            });
          }
        });
      }
      for (let z = -34; z > -246; z -= 19) {
        if (Math.abs(z + 66) < 12 || Math.abs(z - RAIL_Z) < 16 || Math.abs(z + 205) < 12) continue;
        [-1, 1].forEach((side) => {
          const w = rr(11, 15);
          const d = rr(10, 13);
          placeBuilding(x + side * (11 + w / 2), z, w, d, side > 0 ? 'W' : 'E', { shopP: 0.28 });
          if (R() < 0.65) {
            placeBuilding(x + side * (30 + w / 2), z + rr(-2, 2), rr(10, 14), rr(10, 12), side > 0 ? 'E' : 'W', {
              shopP: 0.12,
            });
          }
        });
      }
    });

    // 3. Dense houses lining BOTH sides of z=140, z=200, z=260, z=-205, z=-260!
    for (let x = -760; x < 760; x += 21) {
      if ([-780, -550, -420, -152, -90, 20, 110, 420, 550, 780].some((rx) => Math.abs(x - rx) < 16)) continue;
      if (Math.abs(x) > 220 && R() < 0.78) {
        placeBuilding(x, 126, rr(10, 14), 10, 'S', { shopP: 0.24 });
        placeBuilding(x + 3, 152, rr(10, 14), 9, 'N', { shopP: 0.2 });
      }
      placeBuilding(x, 184, rr(11, 14), 11, 'S', { shopP: 0.22 });
      placeBuilding(x + 3, 217, rr(11, 14), 11, 'N', { shopP: 0.2 });
      placeBuilding(x, 243, rr(11, 14), 10, 'S', { shopP: 0.25 });
      placeBuilding(x + 4, 279, rr(12, 15), 11, 'N', { shopP: 0.22 });
    }
    for (let x = -760; x < 760; x += 22) {
      if ([-780, -550, -420, -152, -90, 20, 110, 164, 420, 550, 780].some((rx) => Math.abs(x - rx) < 16)) continue;
      placeBuilding(x, -184, rr(11, 14), 10, 'S', { shopP: 0.22 });
      placeBuilding(x + 3, -222, rr(11, 14), 10, 'N', { shopP: 0.18 });
      placeBuilding(x, -242, rr(11, 14), 10, 'N', { shopP: 0.22 });
      placeBuilding(x + 4, -279, rr(12, 15), 11, 'S', { shopP: 0.2 });
    }

    // Also fill central north blocks (x=-195..0 north of canal along شارع كوبري العمدة & الوحدة)
    for (let z = -34; z > -134; z -= 18) {
      [-1, 1].forEach((side) => {
        placeBuilding(-152 + side * 14, z, 11, 10, side > 0 ? 'W' : 'E', { shopP: 0.28 });
        placeBuilding(-90 + side * 14, z, 11, 10, side > 0 ? 'W' : 'E', { shopP: 0.26 });
      });
    }

    // Neighborhood street-name boards on the main-highway SIDEWALK, clear of all driving lanes
    signBoard(-141, 10.4, Math.PI, ['شارع كوبري العمدة', 'السماعنة'], 6.6, 1.7, '#14532d', '#ffd54a');
    signBoard(-539, 10.4, Math.PI, ['حي سوق الجبانة', 'السماعنة'], 6.6, 1.7, '#1f6fb5', '#ffffff');
    signBoard(561, -10.0, 0, ['حي شرق السماعنة', 'السماعنة'], 6.6, 1.7, '#1f6fb5', '#ffffff');
    signBoard(431, 10.4, Math.PI, ['شارع أبو شبانة — السماعنة'], 6.8, 1.7, '#28485a', '#ffd54a');

    // Authentic Egyptian Pigeon Towers beside countryside estates
    [
      [-310, 95],
      [-460, 175],
      [-650, -98],
      [310, -98],
      [460, 172],
      [640, 92],
      [-850, 105],
      [860, -95],
    ].forEach(([px, pz]) => buildPigeonTower(px, pz));
  }

  function buildPalms() {
    if (!palmList.length) return;
    const trunks = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.2, 0.34, 1, 7),
      mat(0x7a6040, { roughness: 0.92 }),
      palmList.length
    );
    const fg = new THREE.BoxGeometry(3.4, 0.05, 0.83, 6, 1, 1);
    fg.translate(1.7, 0, 0);
    const points = fg.attributes.position;
    for (let index = 0; index < points.count; index++) {
      const reach = points.getX(index) / 3.4;
      points.setZ(index, points.getZ(index) * (0.22 + 0.78 * Math.sin(Math.PI * reach)));
      points.setY(index, points.getY(index) + Math.sin(Math.PI * reach) * 0.18 - reach * reach * 0.36);
    }
    fg.computeVertexNormals();
    const NF = 9;
    const fr = new THREE.InstancedMesh(
      fg,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, side: THREE.DoubleSide }),
      palmList.length * NF
    );
    windMesh(fr, 'pow(clamp(position.x / 3.4, 0.0, 1.0), 1.7)', 'vec3(0.0, 0.27, 0.12)');
    const P = new THREE.Object3D();
    const F = new THREE.Object3D();
    const T = new THREE.Object3D();
    P.add(F);
    const col = new THREE.Color();
    palmList.forEach((p, i) => {
      T.position.set(p.x, p.h / 2, p.z);
      T.scale.set(p.s, p.h, p.s);
      T.rotation.set(0, 0, 0);
      T.updateMatrix();
      trunks.setMatrixAt(i, T.matrix);
      P.position.set(p.x, p.h, p.z);
      P.rotation.set(0, p.r, 0);
      P.scale.setScalar(p.s);
      for (let k = 0; k < NF; k++) {
        F.rotation.set(0, (k * Math.PI * 2) / NF + R() * 0.3, -(0.25 + R() * 0.4), 'YZX');
        P.updateMatrixWorld(true);
        fr.setMatrixAt(i * NF + k, F.matrixWorld);
        col.setHSL(0.26 + R() * 0.06, 0.5, 0.27 + R() * 0.1);
        fr.setColorAt(i * NF + k, col);
      }
    });
    trunks.castShadow = true;
    fr.castShadow = false;
    trunks.receiveShadow = true;
    trunks.computeBoundingSphere();
    fr.computeBoundingSphere();
    scene.add(trunks);
    scene.add(fr);
  }

  function buildTrees() {
    if (!treeList.length) return;
    const tr = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.2, 0.3, 1, 6),
      mat(0x5e4630, { roughness: 0.92 }),
      treeList.length
    );
    const cr = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0.02 }),
      treeList.length * 3
    );
    windMesh(cr, 'clamp((position.y + 1.0) * 0.65, 0.16, 1.0)', 'vec3(0.09, 0.016, 0.06)');
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    treeList.forEach((t, i) => {
      d.rotation.set(0, 0, 0);
      d.position.set(t.x, t.h / 2, t.z);
      d.scale.set(t.s, t.h, t.s);
      d.updateMatrix();
      tr.setMatrixAt(i, d.matrix);
      const hue = 0.24 + R() * 0.07;
      const lightness = 0.25 + R() * 0.1;
      [
        [-1.05, 0.9, 0.2, 1.58],
        [1.02, 0.85, -0.27, 1.62],
        [0.1, 1.82, -0.05, 1.81],
      ].forEach(([x, y, z, size], layer) => {
        d.position.set(t.x + x * t.s, t.h + y * t.s, t.z + z * t.s);
        d.scale.set(size * t.s, size * 0.94 * t.s, size * t.s);
        d.rotation.y = layer * 0.85 + i;
        d.updateMatrix();
        cr.setMatrixAt(i * 3 + layer, d.matrix);
        cr.setColorAt(i * 3 + layer, col.setHSL(hue + layer * 0.009, 0.52, lightness + layer * 0.027));
      });
    });
    tr.castShadow = true;
    cr.castShadow = true;
    tr.computeBoundingSphere();
    cr.computeBoundingSphere();
    scene.add(tr);
    scene.add(cr);
  }

  function buildPoles() {
    if (!poleList.length) return;
    const pm = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.07, 0.1, 6.4, 6),
      mat(0x4c5258, { roughness: 0.45, metalness: 0.65 }),
      poleList.length
    );
    const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.14, 1.2), lampBulb, poleList.length);
    const poolMaterial = new THREE.MeshBasicMaterial({
      map: glowTexture(),
      color: 0xffaa51,
      opacity: 0.24,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(22, 14), poolMaterial, poleList.length);
    const haloMaterial = new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0xffb864,
      opacity: 0.73,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const d = new THREE.Object3D();
    poleList.forEach((p, i) => {
      d.rotation.set(0, 0, 0);
      d.position.set(p.x, 3.2, p.z);
      d.updateMatrix();
      pm.setMatrixAt(i, d.matrix);
      d.rotation.y = p.ry;
      d.position.set(p.x + p.dx * 0.48, 6.42, p.z + p.dz * 0.48);
      d.updateMatrix();
      hm.setMatrixAt(i, d.matrix);
      const halo = new THREE.Sprite(haloMaterial);
      halo.scale.set(3.1, 3.1, 1);
      halo.position.set(p.x + p.dx * 0.8, 6.32, p.z + p.dz * 0.8);
      lampGlows.add(halo);
      d.rotation.set(-Math.PI / 2, 0, 0);
      d.rotateZ(p.ry);
      d.position.set(p.x + p.dx * 3, 0.094, p.z + p.dz * 3);
      d.updateMatrix();
      pools.setMatrixAt(i, d.matrix);
    });
    pm.castShadow = false;
    pm.computeBoundingSphere();
    hm.computeBoundingSphere();
    pools.computeBoundingSphere();
    scene.add(pm, hm);
    lampGlows.add(pools);
    for (let index = 0; index < 4; index++) {
      const light = new THREE.PointLight(0xffc179, 0, 29, 1.6);
      streetLights.push(light);
      scene.add(light);
    }
  }

  /* =====================================================================
     بحر السماعنة — Large seaside tourist area: a wide animated blue sea,
     a long golden sand beach, the corniche promenade, colourful umbrellas
     with loungers & side tables, a big glowing entrance sign, and visitors.
     ===================================================================== */
  function buildBeach() {
    const brng = mulberry32(770021);

    // ---- Sea: wide blue animated water with light rolling waves & reflections ----
    const seaMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a7ad0,
      roughness: 0.08,
      metalness: 0.32,
      clearcoat: 0.95,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.7,
    });
    seaMat.onBeforeCompile = (shader) => {
      shader.uniforms.waterTime = windTime;
      shader.vertexShader =
        'uniform float waterTime;\n' +
        shader.vertexShader
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
      transformed.z += sin(position.x * 0.16 + waterTime * 1.1) * 0.13 + sin(position.y * 0.5 + position.x * 0.05 - waterTime * 1.7) * 0.075;`
          )
          .replace(
            '#include <beginnormal_vertex>',
            `#include <beginnormal_vertex>
      objectNormal = normalize(vec3(-0.021*cos(position.x*0.16+waterTime*1.1), -0.038*cos(position.y*0.5+position.x*0.05-waterTime*1.7), 1.0));`
          );
    };
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(MAIN_ROAD_LENGTH, BEACH_SEA_D, 420, 20), seaMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, 0.032, BEACH_SEA_Z);
    sea.receiveShadow = true;
    scene.add(sea);
    // Foam line where the water meets the golden sand
    plane(
      MAIN_ROAD_LENGTH,
      1.1,
      new THREE.MeshBasicMaterial({ color: 0xf2fbff, transparent: true, opacity: 0.55 }),
      0,
      0.036,
      BEACH_WATER_EDGE - 0.6
    );
    plane(
      MAIN_ROAD_LENGTH,
      0.5,
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32 }),
      0,
      0.037,
      BEACH_WATER_EDGE + 0.9
    );

    // ---- Long golden sand beach + damp strip at the waterline ----
    const sandTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d')!;
      g.fillStyle = '#e7cf9c';
      g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 2400; i++) {
        g.fillStyle = brng() < 0.5 ? 'rgba(211,186,136,0.5)' : 'rgba(247,233,193,0.45)';
        g.fillRect(brng() * 128, brng() * 128, 1 + brng() * 2, 1 + brng() * 2);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(180, 5);
      t.anisotropy = 8;
      return t;
    })();
    plane(
      MAIN_ROAD_LENGTH,
      21,
      new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.97, metalness: 0.02 }),
      0,
      0.021,
      BEACH_SAND_Z
    );
    plane(MAIN_ROAD_LENGTH, 4.4, mat(0xcdb076, { roughness: 0.99 }), 0, 0.026, 357.8);

    // ---- Corniche promenade ("ممشى الكورنيش") between the road and the sand ----
    const pavTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d')!;
      g.fillStyle = '#c3b49a';
      g.fillRect(0, 0, 128, 128);
      g.strokeStyle = 'rgba(90,78,58,0.25)';
      g.lineWidth = 2;
      for (let i = 0; i <= 128; i += 32) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 128);
        g.stroke();
        g.beginPath();
        g.moveTo(0, i);
        g.lineTo(128, i);
        g.stroke();
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(400, 2);
      t.anisotropy = 8;
      return t;
    })();
    plane(MAIN_ROAD_LENGTH, 8, new THREE.MeshStandardMaterial({ map: pavTex, roughness: 0.9 }), 0, 0.05, BEACH_PROM_Z + 17);
    box(MAIN_ROAD_LENGTH, 0.3, 0.5, mat(0xd8d2c4, { roughness: 0.85 }), 0, 0.15, BEACH_PROM_Z + 21.1);

    // ---- White corniche balustrade (open at the wide beach entrances) ----
    const entries = [-600, -300, 0, 300, 600];
    const postPos: number[] = [];
    for (let x = -MAIN_ROAD_END + 6; x <= MAIN_ROAD_END - 6; x += 4) {
      if (entries.some((e) => Math.abs(x - e) < 7)) continue;
      postPos.push(x);
    }
    if (postPos.length) {
      const postMat = mat(0xf1efe6, { roughness: 0.82 });
      const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 1.05, 0.34), postMat, postPos.length);
      const rail = new THREE.InstancedMesh(new THREE.BoxGeometry(3.7, 0.16, 0.26), postMat, postPos.length);
      const M = new THREE.Object3D();
      postPos.forEach((x, i) => {
        M.position.set(x, 0.52, BEACH_PROM_Z + 22.2);
        M.rotation.set(0, 0, 0);
        M.updateMatrix();
        posts.setMatrixAt(i, M.matrix);
        M.position.set(x, 1.0, BEACH_PROM_Z + 22.2);
        M.updateMatrix();
        rail.setMatrixAt(i, M.matrix);
      });
      posts.computeBoundingSphere();
      rail.computeBoundingSphere();
      posts.receiveShadow = rail.receiveShadow = true;
      scene.add(posts, rail);
    }

    // ---- Colourful umbrellas + loungers + side tables on the beach ----
    const umbrellaCols = [0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6, 0x8b5cf6, 0xec4899, 0x14b8a6, 0xf97316];
    const N = BEACH_CHAIRS.length;
    const poleM = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.06, 0.06, 2.7, 6),
      mat(0x8b8f96, { metalness: 0.5, roughness: 0.4 }),
      N
    );
    const canopy = new THREE.InstancedMesh(
      new THREE.ConeGeometry(2.5, 0.95, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 }),
      N
    );
    const seat = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 0.13, 1.9), mat(0xf3f4f6), N);
    const seatFrame = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.68, 0.34, 1.6),
      mat(0x9aa0a6, { metalness: 0.4, roughness: 0.5 }),
      N
    );
    const back = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 0.12, 0.8), mat(0xf3f4f6), N);
    const tableTop = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 10), mat(0xe8d9b5), N);
    const tableLeg = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), mat(0x7c7f85), N);
    const T = new THREE.Object3D();
    const icolor = new THREE.Color();
    BEACH_CHAIRS.forEach((c, i) => {
      T.position.set(c.x, 1.35, c.z);
      T.rotation.set(0, 0, 0);
      T.updateMatrix();
      poleM.setMatrixAt(i, T.matrix);
      T.position.set(c.x, 2.6, c.z);
      T.updateMatrix();
      canopy.setMatrixAt(i, T.matrix);
      icolor.setHex(umbrellaCols[i % umbrellaCols.length]);
      canopy.setColorAt(i, icolor);
      T.position.set(c.x, 0.4, c.z);
      T.updateMatrix();
      seat.setMatrixAt(i, T.matrix);
      T.position.set(c.x, 0.19, c.z);
      T.updateMatrix();
      seatFrame.setMatrixAt(i, T.matrix);
      T.position.set(c.x, 0.6, c.z - 0.82);
      T.rotation.set(-0.75, 0, 0);
      T.updateMatrix();
      back.setMatrixAt(i, T.matrix);
      T.rotation.set(0, 0, 0);
      T.position.set(c.x + 1.35, 0.6, c.z - 0.45);
      T.updateMatrix();
      tableTop.setMatrixAt(i, T.matrix);
      T.position.set(c.x + 1.35, 0.3, c.z - 0.45);
      T.updateMatrix();
      tableLeg.setMatrixAt(i, T.matrix);
    });
    [poleM, canopy, seat, seatFrame, back, tableTop, tableLeg].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.receiveShadow = true;
      m.computeBoundingSphere();
      scene.add(m);
    });
    if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true;

    // ---- Palm trees lining the corniche & the beach ----
    const addBeachPalm = (x: number, z: number) => {
      if (freeObs(x, z, 0.6) && !roadHit(x, z, 1.5) && !inMarketBounds(x, z, 2)) {
        palmList.push({ x, z, h: brng() * 3.6 + 6.2, s: 0.85 + brng() * 0.35, r: brng() * 6.28 });
        addObs(x, z, 0.9, 0.9);
      }
    };
    for (let x = -MAIN_ROAD_END + 20; x <= MAIN_ROAD_END - 20; x += 26) addBeachPalm(x, BEACH_PROM_Z + 15.4);
    for (let x = -280; x <= 320; x += 40) addBeachPalm(x, 341.5);

    // ---- Big glowing "بحر السماعنة 🏖️" entrance sign ----
    const buildBeachGate = (x: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, BEACH_PROM_Z + 16.4);
      g.rotation.y = Math.PI;
      scene.add(g);
      const steel = mat(0x123a63, { metalness: 0.4, roughness: 0.45 });
      const GW = 24;
      const GH = 6.2;
      box(1.25, 15, 1.25, steel, -GW / 2, 7.5, 0, g, true);
      box(1.25, 15, 1.25, steel, GW / 2, 7.5, 0, g, true);
      box(GW + 3, 0.9, 1.5, steel, 0, 15.4, 0, g);
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(GW, GH),
        textMat(['بحر السماعنة 🏖️', 'شاطئ الكورنيش — السماعنة · الشرقية'], 1024, 266, '#0b4a8f', '#ffffff', '#ffd54a')
      );
      panel.position.set(0, 12.1, 0.66);
      g.add(panel);
      const backing = new THREE.Mesh(new THREE.PlaneGeometry(GW, GH), mat(0x0a3560));
      backing.position.set(0, 12.1, 0.5);
      backing.rotation.y = Math.PI;
      g.add(backing);
      const neon = new THREE.Mesh(new THREE.BoxGeometry(GW + 2.4, 0.4, 0.34), lampBulb);
      neon.position.set(0, 15.25, 0.8);
      g.add(neon);
      const glow = new THREE.PointLight(0x7fd0ff, 1.5, 130, 2);
      glow.position.set(x, 12, BEACH_PROM_Z + 14.5);
      scene.add(glow);
      addObs(x - GW / 2, BEACH_PROM_Z + 16.4, 1.9, 1.9);
      addObs(x + GW / 2, BEACH_PROM_Z + 16.4, 1.9, 1.9);
    };
    buildBeachGate(20);
    signBoard(-420, BEACH_PROM_Z + 13.6, Math.PI, ['بحر السماعنة 🏖️', 'شاطئ وممشى الكورنيش'], 9, 2.6, '#0b4a8f', '#ffffff');
    signBoard(420, BEACH_PROM_Z + 13.6, Math.PI, ['بحر السماعنة 🏖️', 'شاطئ وممشى الكورنيش'], 9, 2.6, '#0b4a8f', '#ffffff');

    // ---- Beach visitors: strolling the promenade & sand, gazing at the sea ----
    const vrand = mulberry32(880042);
    const pushVisitor = (mode: 'walk' | 'stand', ax: number, az: number, bx: number, bz: number) => {
      const rig = makeRealisticPerson(vrand, { galabiyaP: 0.26, hijabP: 0.42, bag: false, shadow: false });
      scene.add(rig.root);
      rig.root.scale.setScalar(0.9 + vrand() * 0.2);
      const t = vrand();
      rig.root.position.set(ax + (bx - ax) * t, 0, az + (bz - az) * t);
      rig.root.rotation.y = mode === 'walk' ? Math.atan2(bx - ax, bz - az) : 0;
      beachVisitors.push({
        ...rig,
        mode,
        ax,
        az,
        bx,
        bz,
        t,
        dir: vrand() < 0.5 ? -1 : 1,
        speed: 0.65 + vrand() * 0.6,
        phase: vrand() * Math.PI * 2,
      });
    };
    for (let x = -560; x <= 560; x += 96) {
      pushVisitor('walk', x - 34, BEACH_PROM_Z + 16 + (vrand() - 0.5) * 3.4, x + 34, BEACH_PROM_Z + 16 + (vrand() - 0.5) * 3.4);
    }
    for (let x = -260; x <= 260; x += 88) {
      pushVisitor('walk', x - 26, BEACH_SAND_Z + (vrand() - 0.5) * 6, x + 26, BEACH_SAND_Z + (vrand() - 0.5) * 6);
    }
    for (let x = -520; x <= 520; x += 118) pushVisitor('stand', x, 357.4, x, 357.6);
  }

  function updateBeachVisitors(dt: number, px?: number, pz?: number) {
    for (let i = 0; i < beachVisitors.length; i++) {
      const v = beachVisitors[i];
      const walking = v.mode === 'walk';
      const cx = walking ? v.ax + (v.bx - v.ax) * v.t : v.ax;
      const cz = walking ? v.az + (v.bz - v.az) * v.t : v.az;
      if (px !== undefined && pz !== undefined) {
        const vis = Math.abs(cx - px) < 185 && Math.abs(cz - pz) < 185;
        if (v.root.visible !== vis) v.root.visible = vis;
        if (!vis) continue;
      }
      v.phase += dt * (walking ? 6.6 : 1.5);
      if (walking) {
        const dist = Math.hypot(v.bx - v.ax, v.bz - v.az) || 1;
        v.t += (v.dir * v.speed * dt) / dist;
        if (v.t >= 1) {
          v.t = 1;
          v.dir = -1;
        } else if (v.t <= 0) {
          v.t = 0;
          v.dir = 1;
        }
        const x = v.ax + (v.bx - v.ax) * v.t;
        const z = v.az + (v.bz - v.az) * v.t;
        v.root.position.set(x, 0, z);
        v.root.rotation.y = Math.atan2((v.bx - v.ax) * v.dir, (v.bz - v.az) * v.dir);
        const st = Math.sin(v.phase);
        v.body.position.y = Math.abs(st) * 0.03;
        v.legs[0].rotation.x = st * 0.5;
        v.legs[1].rotation.x = -st * 0.5;
        v.arms[0].rotation.x = -st * 0.33;
        v.arms[1].rotation.x = st * 0.33;
      } else {
        v.root.rotation.y = Math.sin(v.phase * 0.35) * 0.3;
        v.body.position.y = Math.abs(Math.sin(v.phase)) * 0.012;
        v.legs[0].rotation.x = 0;
        v.legs[1].rotation.x = 0;
        v.arms[0].rotation.x = -0.08 + Math.sin(v.phase * 0.7) * 0.06;
        v.arms[1].rotation.x = -0.08 - Math.sin(v.phase * 0.7) * 0.06;
      }
    }
  }

  function buildWorld() {
    // Rich textured Nile Delta grass & earth ground (never flat uniform color)
    const groundC = document.createElement('canvas');
    groundC.width = groundC.height = 256;
    const gg = groundC.getContext('2d')!;
    gg.fillStyle = '#6f8e3d';
    gg.fillRect(0, 0, 256, 256);
    const gRng = mulberry32(4419);
    for (let i = 0; i < 4200; i++) {
      const gx = gRng() * 256;
      const gy = gRng() * 256;
      gg.fillStyle =
        gRng() < 0.42
          ? 'rgba(130, 168, 64, 0.25)'
          : gRng() < 0.75
            ? 'rgba(72, 102, 34, 0.22)'
            : 'rgba(122, 98, 62, 0.16)';
      gg.fillRect(gx, gy, 2 + gRng() * 3, 2 + gRng() * 3);
    }
    const groundTex = new THREE.CanvasTexture(groundC);
    groundTex.colorSpace = THREE.SRGBColorSpace;
    groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.repeat.set(340, 210);
    groundTex.anisotropy = 8;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(4000, 2400),
      new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.94, metalness: 0.02 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    plane(400, 216, mat(0xb2a47a, { roughness: 0.94 }), -5, 0.006, 60);

    const cropDefs: Array<[string, string]> = [
      ['#5d9b2e', '#4a8523'],
      ['#86b845', '#6fa238'],
      ['#7a5c3c', '#654a2e'],
      ['#cdb94f', '#b6a23d'],
      ['#3f8a3a', '#2f742e'],
      ['#6aa63a', '#8fcf55'],
    ];
    const cropTex = cropDefs.map((d) => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d')!;
      g.fillStyle = d[0];
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = d[1];
      for (let k = 0; k < 64; k += 8) g.fillRect(0, k, 64, 3);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(5, 5);
      return t;
    });
    const cells: Array<Array<{ cx: number; cz: number; w: number; d: number; spin: number }>> = cropDefs.map(() => []);
    for (let z0 = -410; z0 < 410; z0 += 28) {
      for (let x0 = -1160; x0 < 1160; x0 += 38) {
        const w = rr(31, 36);
        const d = rr(22, 25);
        const cx = x0 + 19 + rr(-1.2, 1.2);
        const cz = z0 + 14 + rr(-1.2, 1.2);
        const inVillage = cx + w / 2 > -215 && cx - w / 2 < 205 && cz + d / 2 > -55 && cz - d / 2 < 170;
        const onMain = cz + d / 2 > -14 && cz - d / 2 < 14;
        const nearExpRoad =
          Math.abs(cz - 260) < 16 ||
          Math.abs(cz + 260) < 16 ||
          Math.abs(cz - 200) < 13 ||
          Math.abs(cz + 205) < 13 ||
          Math.abs(cz - 140) < 13 ||
          (Math.abs(cx) > 220 && (Math.abs(cz - 56) < 13 || Math.abs(cz + 66) < 13)) ||
          [-780, -550, -420, -152, -90, 20, 110, 164, 420, 550, 780].some((rx) => Math.abs(cx - rx) < 18);
        if (
          inVillage ||
          onMain ||
          nearExpRoad ||
          Math.abs(cz - RAIL_Z) < 14 ||
          Math.abs(cz + 16) < 15 ||
          Math.abs(cz - 165) < 12 ||
          cz + d / 2 > 303 ||
          Math.abs(cz - BAHR_Z) < 22
        )
          continue;
        const idx = Math.floor(R() * cropDefs.length);
        const spin = R() < 0.5 ? 0 : Math.PI / 2;
        cells[idx].push({ cx, cz, w, d, spin });
        cropCellsForMap.push({ cx, cz, w, d, color: cropDefs[idx][0], stripe: cropDefs[idx][1], spin });
      }
    }
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const dm = new THREE.Object3D();
    cells.forEach((list, i) => {
      if (!list.length) return;
      const im = new THREE.InstancedMesh(
        unitPlane,
        new THREE.MeshStandardMaterial({ map: cropTex[i], roughness: 0.94, metalness: 0.02 }),
        list.length
      );
      list.forEach((c, k) => {
        dm.position.set(c.cx, 0.012, c.cz);
        dm.rotation.set(-Math.PI / 2, 0, c.spin);
        dm.scale.set(c.w, c.d, 1);
        dm.updateMatrix();
        im.setMatrixAt(k, dm.matrix);
      });
      im.receiveShadow = true;
      im.computeBoundingSphere();
      scene.add(im);
    });
    dm.scale.set(1, 1, 1);

    // Roads with sharp anisotropic sRGB asphalt texture
    const asphaltCanvas = document.createElement('canvas');
    asphaltCanvas.width = asphaltCanvas.height = 256;
    const ag = asphaltCanvas.getContext('2d')!;
    // Realistic dark-grey worn asphalt base with subtle faded patches
    ag.fillStyle = '#2b2e32';
    ag.fillRect(0, 0, 256, 256);
    const grain = mulberry32(8731);
    for (let i = 0; i < 26; i++) {
      ag.fillStyle = grain() < 0.5 ? 'rgba(70,74,80,.16)' : 'rgba(16,17,19,.2)';
      const px = grain() * 256;
      const py = grain() * 256;
      ag.beginPath();
      ag.ellipse(px, py, 12 + grain() * 26, 8 + grain() * 18, grain() * Math.PI, 0, Math.PI * 2);
      ag.fill();
    }
    for (let i = 0; i < 12000; i++) {
      ag.fillStyle = grain() < 0.5 ? 'rgba(220,224,230,.09)' : 'rgba(0,0,0,.13)';
      ag.fillRect(grain() * 256, grain() * 256, 1.2, 1.2);
    }
    const asphaltTexture = new THREE.CanvasTexture(asphaltCanvas);
    asphaltTexture.colorSpace = THREE.SRGBColorSpace;
    asphaltTexture.wrapS = THREE.RepeatWrapping;
    asphaltTexture.wrapT = THREE.RepeatWrapping;
    asphaltTexture.repeat.set(120, 2);
    asphaltTexture.anisotropy = 8;
    const asph = new THREE.MeshStandardMaterial({
      map: asphaltTexture,
      roughness: 0.58,
      metalness: 0.12,
      envMapIntensity: 0.55,
    });
    const shoul = mat(0x9a8a64, { roughness: 0.94 });
    const sidewalkMat = mat(0xb6b0a2, { roughness: 0.88 });
    // Crisp, clearly visible road markings: bright white lane lines + warm yellow centre line
    const lineW = new THREE.MeshBasicMaterial({ color: 0xe6ecf4 });
    const centerLineW = new THREE.MeshBasicMaterial({ color: 0xf5c542 });

    roads.forEach((r, i) => {
      const hor = r.z1 === r.z2;
      const len = hor ? Math.abs(r.x2 - r.x1) : Math.abs(r.z2 - r.z1);
      const cx = (r.x1 + r.x2) / 2;
      const cz = (r.z1 + r.z2) / 2;
      plane(hor ? len : r.w + 3.4, hor ? r.w + 3.4 : len, shoul, cx, 0.03, cz);
      plane(hor ? len : r.w, hor ? r.w : len, asph, cx, 0.04 + i * 0.002, cz);
    });
    // Paved pedestrian sidewalks ("الرصيف") along both sides of the main village highway
    plane(MAIN_ROAD_LENGTH, 2.4, sidewalkMat, 0, 0.046, 10.2);
    plane(MAIN_ROAD_LENGTH, 1.8, sidewalkMat, 0, 0.046, -9.9);

    function segs(lo: number, hi: number, gaps: Array<[number, number]>) {
      const out: Array<[number, number]> = [];
      let a = lo;
      gaps
        .slice()
        .sort((p, q) => p[0] - q[0])
        .forEach((g) => {
          if (g[0] > a) out.push([a, g[0]]);
          a = Math.max(a, g[1]);
        });
      if (a < hi) out.push([a, hi]);
      return out;
    }

    const ALL_SOUTH_JUNCTIONS = [...SIDE_X, -152, -285, -780, -550, -420, 420, 550, 780];
    segs(-MAIN_ROAD_END, MAIN_ROAD_END, ALL_SOUTH_JUNCTIONS.map((s) => [s - 4.8, s + 4.8])).forEach((s) =>
      plane(s[1] - s[0], 0.18, lineW, (s[0] + s[1]) / 2, 0.06, 8.6)
    );
    segs(-MAIN_ROAD_END, MAIN_ROAD_END, BRIDGES.map((b) => [b.x - 4.8, b.x + 4.8])).forEach((s) =>
      plane(s[1] - s[0], 0.18, lineW, (s[0] + s[1]) / 2, 0.06, -8.6)
    );

    const dashH: Array<[number, number]> = [];
    const dashV: Array<[number, number]> = [];
    const dashCenter: Array<[number, number]> = [];
    for (let x = -MAIN_ROAD_END + 8; x < MAIN_ROAD_END - 8; x += 8) {
      if (ALL_SOUTH_JUNCTIONS.some((s) => Math.abs(x - s) < 7)) continue;
      dashCenter.push([x, 0]);
    }
    for (let z = 16; z < 128; z += 8) {
      SIDE_X.forEach((sx) => dashV.push([sx, z]));
      dashV.push([-152, z]);
    }
    for (let z = -18; z > -171; z -= 8) if (Math.abs(z - RAIL_Z) > 5) dashV.push([20, z]);
    for (let z = -18; z > -124; z -= 8) dashV.push([164, z]);
    for (let x = -MAIN_ROAD_END + 8; x < MAIN_ROAD_END - 8; x += 10) {
      if (ALL_SOUTH_JUNCTIONS.some((s) => Math.abs(x - s) < 8)) continue;
      dashH.push([x, 4.4]);
      dashH.push([x, -4.4]);
    }

    const dh = new THREE.InstancedMesh(new THREE.BoxGeometry(3.4, 0.02, 0.2), lineW, dashH.length);
    dashH.forEach((p, i) => {
      dm.position.set(p[0], 0.07, p[1]);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      dh.setMatrixAt(i, dm.matrix);
    });
    dh.computeBoundingSphere();
    scene.add(dh);

    // Bold yellow centre line dividing the two directions of the main highway
    const dc = new THREE.InstancedMesh(new THREE.BoxGeometry(3.6, 0.02, 0.26), centerLineW, dashCenter.length);
    dashCenter.forEach((p, i) => {
      dm.position.set(p[0], 0.076, p[1]);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      dc.setMatrixAt(i, dm.matrix);
    });
    dc.computeBoundingSphere();
    scene.add(dc);

    const dv = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.02, 3.4), lineW, dashV.length);
    dashV.forEach((p, i) => {
      dm.position.set(p[0], 0.07, p[1]);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      dv.setMatrixAt(i, dm.matrix);
    });
    dv.computeBoundingSphere();
    scene.add(dv);

    // ---- موقف قبري الحطنة — parking lot beside كوبري الحصنة (شارع x=164) ----
    {
      const pcx = 194;
      const pcz = 34;
      const pw = 36;
      const pd = 30;
      plane(pw + 2.6, pd + 2.6, shoul, pcx, 0.031, pcz);
      plane(pw, pd, asph, pcx, 0.053, pcz);
      // Painted parking bays: two facing rows with a middle aisle
      for (let i = 0; i <= 6; i++) {
        const bx = pcx - pw / 2 + 2.4 + i * 5.4;
        plane(0.2, 5.2, lineW, bx, 0.061, pcz - 10.4);
        plane(0.2, 5.2, lineW, bx, 0.061, pcz + 10.4);
      }
      plane(pw - 4.8, 0.2, lineW, pcx, 0.061, pcz - 7.8);
      plane(pw - 4.8, 0.2, lineW, pcx, 0.061, pcz + 7.8);
      signBoard(
        pcx - pw / 2 - 0.7,
        pcz,
        -Math.PI / 2,
        ['موقف قبري الحطنة', 'انتظار ومواقف سيارات — كوبري الحصنة'],
        12,
        2.6,
        '#0e2f52',
        '#ffd54a'
      );
      const bayPool: VehicleType[] = ['taxi', 'mercedes', 'gclass', 'peugeot', 'micro', 'pickup', 'taxi', 'mercedes'];
      const baySpots: Array<[number, number]> = [
        [pcx - 11.4, pcz - 10.4],
        [pcx - 6.0, pcz - 10.4],
        [pcx - 0.6, pcz - 10.4],
        [pcx + 4.8, pcz - 10.4],
        [pcx - 8.7, pcz + 10.4],
        [pcx - 3.3, pcz + 10.4],
        [pcx + 2.1, pcz + 10.4],
      ];
      baySpots.forEach(([bx, bz], i) => {
        const t = bayPool[i % bayPool.length];
        const m = buildAnyNpcModel(t);
        m.group.position.set(bx, 0, bz);
        m.group.rotation.y = bz < pcz ? Math.PI : 0;
        scene.add(m.group);
        parked.push(m.group);
        addObs(bx, bz, 2.2, t === 'micro' ? 5.4 : 4.6);
      });
      addObs(pcx, pcz, pw, pd);
    }

    // Canal + Bridges + Drain + Drain Bridges + Bahr El-Baqar (Vibrant Blue Rippling Water)
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c7ed6,
      roughness: 0.09,
      metalness: 0.25,
      clearcoat: 0.92,
      clearcoatRoughness: 0.07,
      envMapIntensity: 1.4,
    });
    waterMat.onBeforeCompile = (shader) => {
      shader.uniforms.waterTime = windTime;
      shader.vertexShader =
        'uniform float waterTime;\n' +
        shader.vertexShader
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
      transformed.z += sin(position.x * 1.25 + waterTime * 1.6) * 0.055 + sin(position.y * 3.2 + position.x * .24 - waterTime * 2.1) * .035;`
          )
          .replace(
            '#include <beginnormal_vertex>',
            `#include <beginnormal_vertex>
      objectNormal = normalize(vec3(-.069*cos(position.x*1.25+waterTime*1.6), -.112*cos(position.y*3.2+position.x*.24-waterTime*2.1), 1.0));`
          );
    };
    const canal = new THREE.Mesh(new THREE.PlaneGeometry(MAIN_ROAD_LENGTH, 6, 260, 4), waterMat);
    canal.rotation.x = -Math.PI / 2;
    canal.position.set(0, 0.035, -16);
    canal.receiveShadow = true;
    scene.add(canal);
    plane(MAIN_ROAD_LENGTH, 1.6, mat(0x7a6a48, { roughness: 0.94 }), 0, 0.025, -12.2);
    plane(MAIN_ROAD_LENGTH, 1.6, mat(0x7a6a48, { roughness: 0.94 }), 0, 0.025, -19.8);
    segs(-MAIN_ROAD_END, MAIN_ROAD_END, BRIDGES.map((b) => [b.x - 4.3, b.x + 4.3])).forEach(([left, right]) =>
      addObs((left + right) / 2, -16, right - left, 6)
    );

    const concrete = mat(0xc9c9c2);
    BRIDGES.forEach(({ x, name }) => {
      const label = textMat([name], 512, 92, '#1f6fb5', '#ffffff', '#ffd54a');
      [-1, 1].forEach((side) => {
        const railX = x + side * 4.55;
        box(0.55, 0.95, 7.8, concrete, railX, 0.5, -16);
        box(0.75, 1.35, 0.75, concrete, railX, 0.7, -19.8);
        box(0.75, 1.35, 0.75, concrete, railX, 0.7, -12.2);
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.85), label);
        pl.position.set(x + side * 4.2, 0.65, -16);
        pl.rotation.y = (-side * Math.PI) / 2;
        scene.add(pl);
      });
      // Overhead Bridge Sign Arch so players immediately read "كوبري العمدة — السماعنة" while driving!
      signBoard(x + 5.8, -11.4, 0, [name], 6.4, 1.45, '#14532d', '#ffd54a');
    });

    const drainMat = waterMat.clone();
    drainMat.color.setHex(0x228be6);
    drainMat.onBeforeCompile = waterMat.onBeforeCompile;
    plane(MAIN_ROAD_LENGTH, 4, drainMat, 0, 0.02, 165);
    plane(MAIN_ROAD_LENGTH, 1.4, mat(0x7a6a48), 0, 0.025, 162.7);
    plane(MAIN_ROAD_LENGTH, 1.4, mat(0x7a6a48), 0, 0.025, 167.3);
    segs(-MAIN_ROAD_END, MAIN_ROAD_END, DRAIN_BRIDGES.map((b) => [b.x - 4.3, b.x + 4.3])).forEach(([left, right]) =>
      addObs((left + right) / 2, 165, right - left, 4)
    );
    DRAIN_BRIDGES.forEach(({ x, name }) => {
      const label = textMat([name], 512, 92, '#1f6fb5', '#ffffff', '#ffd54a');
      [-1, 1].forEach((side) => {
        const railX = x + side * 4.55;
        box(0.5, 0.9, 5.8, concrete, railX, 0.45, 165);
        box(0.7, 1.25, 0.7, concrete, railX, 0.65, 162.1);
        box(0.7, 1.25, 0.7, concrete, railX, 0.65, 167.9);
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.78), label);
        pl.position.set(x + side * 4.24, 0.62, 165);
        pl.rotation.y = (-side * Math.PI) / 2;
        scene.add(pl);
      });
      signBoard(x + 5.8, 161.2, 0, [name], 6.4, 1.35, '#1f6fb5', '#ffffff');
    });

    // Bahr El-Baqar (بحر البقر) wide blue river & bridges!
    const bahrMat = waterMat.clone();
    bahrMat.color.setHex(0x1668c4);
    bahrMat.onBeforeCompile = waterMat.onBeforeCompile;
    const bahrRiver = new THREE.Mesh(new THREE.PlaneGeometry(MAIN_ROAD_LENGTH, 14, 260, 4), bahrMat);
    bahrRiver.rotation.x = -Math.PI / 2;
    bahrRiver.position.set(0, 0.032, BAHR_Z);
    bahrRiver.receiveShadow = true;
    scene.add(bahrRiver);
    plane(MAIN_ROAD_LENGTH, 2.2, mat(0x7a6a48, { roughness: 0.94 }), 0, 0.025, BAHR_Z - 7.8);
    plane(MAIN_ROAD_LENGTH, 2.2, mat(0x7a6a48, { roughness: 0.94 }), 0, 0.025, BAHR_Z + 7.8);
    segs(-MAIN_ROAD_END, MAIN_ROAD_END, BAHR_BRIDGES.map((b) => [b.x - 4.8, b.x + 4.8])).forEach(([left, right]) =>
      addObs((left + right) / 2, BAHR_Z, right - left, 14)
    );
    BAHR_BRIDGES.forEach(({ x, name }) => {
      const label = textMat([name], 512, 92, '#0c4a6e', '#ffffff', '#ffd54a');
      [-1, 1].forEach((side) => {
        const railX = x + side * 5.1;
        box(0.6, 1.05, 16.0, concrete, railX, 0.52, BAHR_Z);
        box(0.8, 1.45, 0.8, concrete, railX, 0.72, BAHR_Z - 7.8);
        box(0.8, 1.45, 0.8, concrete, railX, 0.72, BAHR_Z + 7.8);
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 1.05), label);
        pl.position.set(x + side * 4.75, 0.7, BAHR_Z);
        pl.rotation.y = (-side * Math.PI) / 2;
        scene.add(pl);
      });
      signBoard(x + 7.5, BAHR_Z - 9.2, Math.PI, ['بحر البقر — السماعنة', name], 8.2, 2.2, '#0c4a6e', '#ffd54a');
    });
    [-152, -70, 110, 260, -260].forEach((sx) => {
      signBoard(sx, BAHR_Z - 9.4, Math.PI, ['بحر البقر', 'السماعنة — الشرقية'], 7.4, 2.0, '#0c4a6e', '#ffffff');
    });

    // Big Open-Air Markets FIRST so roads & plazas remain unobstructed!
    buildBigMarket({
      name: 'سوق الجبانة الكبير',
      subtitle: 'خضار · فاكهة · عطارة · ملابس — أسعار الجملة',
      cx: -508,
      cz: 84,
      w: 56,
      d: 44,
      entranceSide: 'W',
      stallOffsetIdx: 0,
    });
    buildBigMarket({
      name: 'سوق السماعنة المركزي',
      subtitle: 'السوق العمومي لقرية السماعنة — فاقوس',
      cx: -194,
      cz: 88,
      w: 52,
      d: 42,
      entranceSide: 'E',
      stallOffsetIdx: 5,
    });
    buildBigMarket({
      name: 'سوق شرق السماعنة',
      subtitle: 'سوق الفلاحين والمحاصيل والأسماك',
      cx: 508,
      cz: -92,
      w: 56,
      d: 44,
      entranceSide: 'E',
      stallOffsetIdx: 9,
    });

    // Mosques & Landmarks
    mosque(34, -105, 18, 26, 'W', 'المسجد الكبير', 4, [
      [27, -94.5, 26],
      [27, -115.5, 26],
    ]);
    mosque(-77, 59, 12, 22, 'W', 'مسجد الرحمن', 3, [[-82.5, 49.5, 21]]);
    mosque(-120, -33, 14, 18, 'S', 'مسجد التقوى', 3, [[-113.8, -25.8, 21]]);
    mosque(90, -52, 19, 18, 'S', 'جامع الحصنة', 3, [[82, -45, 24]]);
    mosque(181, -71, 16, 20, 'W', 'الجامع الشرقي', 3, [[175, -63, 23]]);
    mosque(-113, 60, 16, 20, 'E', 'جامع الأطوال', 3, [[-107, 53, 25]]);

    // Gas Stations placed across ALL roads first so no houses block their forecourts!
    FUEL_STATIONS.forEach(buildFuelStation);

    PLACES.filter((p) => p.houseX !== undefined).forEach((p) =>
      namedHouse(
        p.houseX!,
        p.houseZ!,
        p.shop ? 16 : 18,
        p.shop ? 12 : 14,
        'N',
        p.n,
        p.shop ? '#d9c59a' : '#b9c8c4',
        p.shop,
        p.market ? '#15803d' : p.shop ? '#1f6fb5' : undefined
      )
    );
    // Featured Shops & Hajj Houses requested along Main Street ("محل الشرقية" then houses + "محل اشكر")
    namedHouse(-26, 16.5, 13, 10, 'N', 'محل الشرقية', '#e2cfa3', true, '#1f6fb5');
    namedHouse(-12, 16.5, 11, 10, 'N', 'بيت الحج إبراهيم', '#d5c8b0');
    namedHouse(2, 16.5, 11, 10, 'N', 'بيت الحج عبد الله', '#cbd7cc');
    namedHouse(36, 16.5, 11, 10, 'N', 'بيت الحج مصطفى', '#dfd1b4');
    namedHouse(50, 16.5, 11, 10, 'N', 'بيت الحج حسن', '#c9d6cc');
    namedHouse(65, 16.5, 13, 10, 'N', 'محل اشكر', '#d9c59a', true, '#d97706');
    namedHouse(80, 16.5, 11, 10, 'N', 'بيت الحج محمود', '#e0c29e');
    namedHouse(94, 16.5, 11, 10, 'N', 'بيت الحج سعيد', '#d3ab81');

    buildVillageExpansion();
    namedHouse(98, -25, 12, 6, 'N', 'بيت أبو اشريف', '#d3ab81');
    namedHouse(84, -25, 12, 6, 'N', 'بيت الحاج سالم أبو شبانة', '#dfc6a2');
    namedHouse(70, -25, 12, 6, 'N', 'بيت أبو هكشة', '#c9d6cc');
    namedHouse(56, -25, 12, 6, 'N', 'بيت أحمد أولاد احميد', '#e0c29e');
    namedHouse(42, -25, 12, 6, 'N', 'بيت محمود أبو نجاح', '#d4d0c2');
    namedHouse(121, -25, 10, 6, 'N', 'بيت أبو ياسين', '#c6ced0');
    namedHouse(140, -25, 13, 6, 'N', 'قهوة عبودا', '#dcc5a4', true);
    namedHouse(181, -103, 14, 11, 'W', 'بيت أبو جلااه', '#d1b58b');

    const L = (cx: number, cz: number, w: number, d: number, f: 'N' | 'S' | 'E' | 'W', name: string, col: string, fl?: number) => {
      if (!rectBlocked(cx, cz, w, d, 0.5))
        building({ cx, cz, w, d, facing: f, floors: fl || 2, wall: '#e3d4b0', style: 'win', shop: [name, col], name });
    };
    L(124, 80, 14, 18, 'W', 'الوحدة الصحية بالسماعنة', '#1c7ed6', 2);
    L(33, 95, 12, 11, 'W', 'مخبز البلد', '#b5651d', 2);
    L(96, 122, 14, 16, 'E', 'مدرسة السماعنة الإعدادية', '#1d4e89', 3);
    L(-77, 121, 12, 14, 'W', 'الجمعية الزراعية', '#2e7d32', 2);
    L(-35, 128, 12, 10, 'S', 'قهوة البلد', '#7a2f2f', 2);
    waterTower(-35, 60);
    buildPitches();
    buildRailway();

    // Bus Stop
    box(4.6, 0.16, 2.2, mat(0x2b6cb0), -40, 2.7, 8);
    [
      [-42.1, 7.2],
      [-37.9, 7.2],
      [-42.1, 8.8],
      [-37.9, 8.8],
    ].forEach((p) => {
      box(0.14, 2.6, 0.14, mat(0x444), p[0], 1.3, p[1]);
      addObs(p[0], p[1], 0.4, 0.4);
    });
    box(3.4, 0.12, 0.9, mat(0x7a5a3a), -40, 0.5, 8.5);
    const stopSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.9),
      textMat(['موقف السماعنة'], 512, 128, '#1f6fb5', '#ffffff', '#ffd54a')
    );
    stopSign.position.set(-40, 3.35, 6.95);
    stopSign.rotation.y = Math.PI;
    scene.add(stopSign);

    signBoard(-232, 10.4, Math.PI, ['أهلاً بكم في الشرقية', 'قرية السماعنة', 'مركز فاقوس'], 9, 3.6, '#0e6b3b', '#ffffff');
    signBoard(57.2, 10.4, Math.PI, ['أهلاً بكم في الشرقية', 'اشكر — السماعنة'], 4.2, 1.3, '#0e6b3b', '#ffd54a');
    signBoard(205, -10.0, 0, ['طريق فاقوس', '↑'], 8, 3.2, '#0e6b3b', '#ffffff');

    box(14, 3, 0.4, mat(0xe8dcc0), -60, 1.5, -9);
    box(14.4, 0.25, 0.7, mat(0xb9ad92), -60, 3.1, -9);
    addObs(-60, -9, 14.4, 0.7);
    const wallTxt = new THREE.Mesh(
      new THREE.PlaneGeometry(13, 2.4),
      textMat(['تصميم وتطوير', 'محمد السيد'], 1024, 256, '#efe4c8', '#b3261e', '#b3261e')
    );
    wallTxt.position.set(-60, 1.6, -8.78);
    scene.add(wallTxt);

    const smc = document.createElement('canvas');
    smc.width = 1024;
    smc.height = 256;
    const smg = smc.getContext('2d')!;
    smg.textAlign = 'center';
    smg.textBaseline = 'middle';
    try {
      smg.direction = 'rtl';
    } catch {
      // ignore
    }
    smg.font = '800 170px ' + FONT;
    smg.lineWidth = 14;
    smg.strokeStyle = 'rgba(0,0,0,.55)';
    smg.strokeText('محمد السيد', 512, 135);
    smg.fillStyle = '#ffffff';
    smg.fillText('محمد السيد', 512, 135);
    const startMark = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 2.25),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(smc), transparent: true, depthWrite: false })
    );
    startMark.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
    startMark.position.set(-60, 0.09, 0);
    scene.add(startMark);

    // Regular village buildings set cleanly back behind the 2.4m sidewalk!
    for (let x = -205; x < 190; ) {
      const w = rr(9, 14);
      const d = rr(10, 14);
      const cx = x + w / 2;
      if (![...SIDE_X, -152].some((s) => Math.abs(cx - s) < w / 2 + 8)) {
        placeBuilding(cx, 11.4 + d / 2, w, d, 'N', { shopP: 0.55 });
      }
      x += w + rr(0.4, 2.2);
    }
    for (let x = -205; x < 190; ) {
      const w = rr(9, 14);
      const d = rr(10, 14);
      const cx = x + w / 2;
      if (Math.abs(cx - 20) >= w / 2 + 8 && R() < 0.8) {
        placeBuilding(cx, -24 - d / 2, w, d, 'S', { shopP: 0.3 });
      }
      x += w + rr(0.4, 3);
    }
    SIDE_X.forEach((sx) => {
      [-1, 1].forEach((side) => {
        let z = 26;
        while (z < 128) {
          const dz = rr(9, 14);
          const wx = rr(9, 13);
          placeBuilding(sx + side * (7 + wx / 2), z + dz / 2, wx, dz, side > 0 ? 'W' : 'E', { shopP: 0.4 });
          z += dz + rr(0.5, 2.5);
        }
      });
    });
    [-1, 1].forEach((side) => {
      let z = -44;
      const zEnd = side > 0 ? -86 : -120;
      while (z > zEnd) {
        const dz = rr(9, 13);
        const wx = rr(9, 12);
        placeBuilding(20 + side * (7 + wx / 2), z - dz / 2, wx, dz, side > 0 ? 'W' : 'E', { shopP: 0.25 });
        z -= dz + rr(0.8, 3);
      }
    });
    for (let x = -84; x < 104; ) {
      const w = rr(9, 13);
      const d = rr(7, 9);
      placeBuilding(x + w / 2, 148 + d / 2, w, d, 'N', { shopP: 0.5 });
      x += w + rr(0.5, 2);
    }
    for (let x = -80; x < 100; ) {
      const w = rr(9, 13);
      const d = rr(8, 11);
      if (!SIDE_X.some((s) => Math.abs(x + w / 2 - s) < w / 2 + 9)) {
        placeBuilding(x + w / 2, 133 - d / 2, w, d, 'S', { shopP: 0.3 });
      }
      x += w + rr(0.5, 2.5);
    }
    for (let x = 53; x < 151; x += 15) {
      placeBuilding(x, -46, 10, 8, 'S', { shopP: 0.15 });
      placeBuilding(x, -65, 11, 10, 'N', { shopP: 0.1 });
      if (x < 103) placeBuilding(x, -114, 10, 10, 'N', { shopP: 0.15 });
    }
    for (let z = -49; z > -124; z -= 14) {
      placeBuilding(201, z, 12, 10, 'W', { shopP: 0.1 });
      if (z > -91) placeBuilding(151, z, 10, 8, 'E', { shopP: 0.15 });
    }

    // Palms, Trees, Poles
    const addPalm = (x: number, z: number) => {
      if (freeObs(x, z, 0.6) && !inMarketBounds(x, z, 2) && !roadHit(x, z, 1.5)) {
        palmList.push({ x, z, h: rr(6.2, 9.8), s: rr(0.85, 1.2), r: R() * 6.28 });
        addObs(x, z, 0.9, 0.9);
      }
    };
    for (let x = -312; x < 312; x += rr(9, 14)) {
      if (BRIDGES.every((b) => Math.abs(x - b.x) > 8)) addPalm(x, -10.8);
    }
    for (let x = -312; x < 312; x += rr(8, 13)) {
      if (BRIDGES.every((b) => Math.abs(x - b.x) > 9)) addPalm(x, -21.6);
    }
    for (let x = -312; x < 312; x += rr(12, 18)) {
      addPalm(x, 161);
      addPalm(x + 5, 169.2);
    }
    for (let x = 196; x < 316; x += rr(10, 15)) {
      addPalm(x, 8.8);
      addPalm(x + 4, -8.8);
    }
    for (let x = -316; x < -206; x += rr(10, 15)) {
      addPalm(x, 8.8);
      addPalm(x + 4, -8.8);
    }
    for (let i = 0; i < 110; i++) {
      const cx = rr(-300, 300);
      const cz = rr(-185, 185);
      if (!isFree(cx, cz, 3)) continue;
      const n = 2 + Math.floor(R() * 5);
      for (let k = 0; k < n; k++) {
        const x = cx + rr(-9, 9);
        const z = cz + rr(-9, 9);
        if (isFree(x, z, 1.5)) addPalm(x, z);
      }
    }

    const addTree = (x: number, z: number) => {
      if (freeObs(x, z, 0.85) && !inMarketBounds(x, z, 2.5) && !roadHit(x, z, 1.6)) {
        treeList.push({ x, z, h: rr(3.1, 4.4), s: rr(0.95, 1.42) });
        addObs(x, z, 0.85, 0.85);
      }
    };
    SIDE_X.forEach((sx) => {
      for (let z = 30; z < 136; z += rr(14, 19)) {
        addTree(sx - 5.3, z);
        addTree(sx + 5.3, z + rr(3, 8));
      }
    });
    for (let z = -50; z > -120; z -= rr(14, 19)) {
      addTree(14.7, z);
      addTree(25.3, z - 5);
      addTree(169.3, z);
    }

    // Lush Dense Trees Behind ALL Houses & In Countryside Orchards (zero empty gaps!)
    for (let x = -1140; x <= 1140; x += rr(9, 13)) {
      // Orchards directly behind South & North residential ribbons
      if (Math.abs(x) > 225) {
        addTree(x + rr(-2, 2), rr(80, 96));
        addTree(x + rr(-2, 2), rr(98, 120));
        addTree(x + rr(-2, 2), rr(-92, -110));
        addTree(x + rr(-2, 2), rr(-115, -135));
      }
      // Lush green belt behind Ring roads & agricultural fields (clearing Bahr El-Baqar at z=294)
      if (R() < 0.72) addTree(x + rr(-3, 3), rr(308, 336));
      if (R() < 0.72) addTree(x + rr(-3, 3), rr(-292, -330));
      if (R() < 0.6) addPalm(x + rr(-4, 4), rr(344, 395));
      if (R() < 0.6) addPalm(x + rr(-4, 4), rr(-340, -395));
    }
    // Additional orchard clusters scattered across the entire valley
    for (let i = 0; i < 420; i++) {
      const x = rr(-1150, 1150);
      const z = rr(-395, 395);
      if (Math.abs(z - BAHR_Z) > 12 && isFree(x, z, 2.1)) addTree(x, z);
    }
    for (let i = 0; i < 240; i++) {
      const x = rr(-1150, 1150);
      const z = rr(-395, 395);
      if (Math.abs(z - BAHR_Z) > 12 && isFree(x, z, 1.8)) addPalm(x, z);
    }

    const addPole = (x: number, z: number, ry: number) => {
      if (!freeObs(x, z, 0.65) || inMarketBounds(x, z, 1)) return;
      poleList.push({ x, z, ry, dx: Math.sin(ry), dz: Math.cos(ry) });
      addObs(x, z, 0.4, 0.4);
    };
    for (let x = -BOUND_X + 18; x < BOUND_X - 18; x += 26) {
      if (!ALL_SOUTH_JUNCTIONS.some((s) => Math.abs(x - s) < 6)) addPole(x, 9.0, Math.PI);
      if (BRIDGES.every((b) => Math.abs(x + 13 - b.x) > 6)) addPole(x + 13, -9.0, 0);
    }
    SIDE_X.forEach((sx) => {
      for (let z = 24; z < 132; z += 26) addPole(sx + 5.5, z, -Math.PI / 2);
    });
    for (let z = -47; z > -174; z -= 25) {
      if (Math.abs(z - RAIL_Z) > 5) addPole(14.5, z, Math.PI / 2);
      if (z > -124) addPole(169.5, z, -Math.PI / 2);
    }
    for (let x = 42; x < 155; x += 26) {
      addPole(x, -39.5, 0);
      addPole(x, -135.5, 0);
    }
    for (let x = -66; x < 104; x += 26) addPole(x, 145.5, Math.PI);

    // Realistic shop ad-boards lining BOTH sidewalks of the main village highway.
    // Every board sits on the sidewalk (north z=+10.4 / south z=-10.0) — never inside the driving lanes
    // (main road carriageway is between z=-9 and z=+9) or across the side-street junctions.
    const villageAds: Array<[string, string, string, string]> = [
      ['سوبر ماركت السماعنة', 'بقالة وجملة — توصيل داخل القرية', '#b91c1c', '#ffffff'],
      ['مخبز أبو خليل', 'خبز بلدي وفطير طازج يومياً', '#b45309', '#fff7e6'],
      ['مواصلات السماعنة', 'موقف الميكروباص — فاقوس', '#0e6b3b', '#ffd54a'],
      ['ورشة الحدادة', 'حدادة ولحام وأبواب وشبابيك', '#334155', '#ffe082'],
      ['عيادة د. سمير', 'باطنة وأطفال — بالحجز المسبق', '#1d4ed8', '#ffffff'],
      ['صيدلية النور', 'خدمة ٢٤ ساعة — أدوية طبية', '#047857', '#ecfdf5'],
      ['مطعم وكشري السماعنة', 'مشويات وأسماك وطواجن', '#9b2226', '#ffe082'],
      ['أحمد للخضار والفاكهة', 'خضار وفاكهة بالجملة', '#16a34a', '#ffffff'],
      ['مكتب تموين القرية', 'بطاقات التموين والخبز المدعّم', '#4338ca', '#ffffff'],
      ['ملابس العيد', 'ملابس وأحذية — تخفيضات', '#be185d', '#ffffff'],
      ['مغسلة وكهرباء سيارات', 'زيت وبنشر وخدمة سريعة', '#0e7490', '#ffffff'],
      ['حلاق أبو يوسف', 'حلاقة وكوافير — رجالي', '#7c3aed', '#ffffff'],
    ];
    const adAvoid = [
      -780, -720, -550, -515, -420, -350, -285, -232, -178, -152, -133, -90, -70, -55, -40,
      20, 57, 110, 164, 205, 262, 420, 550, 600, 780,
    ];
    const adSlots: number[] = [];
    for (let adX = -330; adX <= 330; adX += 30) {
      if (adAvoid.some((j) => Math.abs(adX - j) < 16)) continue;
      adSlots.push(adX);
    }
    adSlots.forEach((adX, idx) => {
      const ad = villageAds[idx % villageAds.length];
      const north = idx % 2 === 0;
      signBoard(adX, north ? 10.4 : -10.0, north ? Math.PI : 0, [ad[0], ad[1]], 6.4, 1.7, ad[2], ad[3]);
    });

    buildBeach();
    buildPalms();
    buildTrees();
    buildPoles();
    buildTrafficSignals();
  }

  function buildTrafficSignals() {
    const signalSpecs: Array<{ x: number; z: number; stopDistX: number; stopDistZ: number; offset: number }> = [
      { x: -550, z: 0, stopDistX: 9.0, stopDistZ: 12.2, offset: 0 },
      { x: -420, z: 0, stopDistX: 9.0, stopDistZ: 12.2, offset: 3.2 },
      { x: -152, z: 0, stopDistX: 9.0, stopDistZ: 12.2, offset: 6.4 },
      { x: -90, z: 0, stopDistX: 9.0, stopDistZ: 12.2, offset: 1.6 },
      { x: 20, z: 0, stopDistX: 9.0, stopDistZ: 12.2, offset: 4.8 },
      { x: 110, z: 0, stopDistX: 9.0, stopDistZ: 12.2, offset: 8.0 },
      { x: 420, z: 0, stopDistX: 9.0, stopDistZ: 12.2, offset: 2.4 },
      { x: 550, z: 0, stopDistX: 9.0, stopDistZ: 12.2, offset: 5.6 },
      { x: -152, z: 140, stopDistX: 8.8, stopDistZ: 8.8, offset: 4.0 },
      { x: 20, z: 140, stopDistX: 8.8, stopDistZ: 8.8, offset: 7.2 },
      { x: 110, z: 140, stopDistX: 8.8, stopDistZ: 8.8, offset: 1.0 },
    ];

    const poleMat = mat(0x1e2530, { metalness: 0.55, roughness: 0.4 });
    const collarMat = mat(0xf59e0b, { roughness: 0.45 });
    const boxMat = mat(0x11161d, { roughness: 0.65 });
    const stopLineMat = mat(0xffffff, { roughness: 0.7 });
    const postGeo = new THREE.CylinderGeometry(0.11, 0.14, 5.2, 8);
    const collarGeo = new THREE.CylinderGeometry(0.155, 0.155, 0.55, 8);
    const armGeo = new THREE.BoxGeometry(2.3, 0.13, 0.13);
    const headGeo = new THREE.BoxGeometry(0.42, 1.18, 0.42);
    const hoodGeo = new THREE.BoxGeometry(0.32, 0.08, 0.18);
    const lensGeo = new THREE.CircleGeometry(0.115, 10);

    const addHead = (
      parent: THREE.Group,
      hx: number,
      hy: number,
      hz: number,
      rMat: THREE.MeshBasicMaterial,
      yMat: THREE.MeshBasicMaterial,
      gMat: THREE.MeshBasicMaterial
    ) => {
      const head = new THREE.Group();
      head.position.set(hx, hy, hz);
      const body = new THREE.Mesh(headGeo, boxMat);
      head.add(body);

      const mats = [rMat, yMat, gMat];
      const ys = [0.34, 0, -0.34];
      for (let i = 0; i < 3; i++) {
        // Front (+Z) & Back (-Z) lenses so traffic approaching from either direction sees clearly
        const fLens = new THREE.Mesh(lensGeo, mats[i]);
        fLens.position.set(0, ys[i], 0.215);
        const bLens = new THREE.Mesh(lensGeo, mats[i]);
        bLens.position.set(0, ys[i], -0.215);
        bLens.rotation.y = Math.PI;

        const fHood = new THREE.Mesh(hoodGeo, boxMat);
        fHood.position.set(0, ys[i] + 0.11, 0.27);
        const bHood = new THREE.Mesh(hoodGeo, boxMat);
        bHood.position.set(0, ys[i] + 0.11, -0.27);
        head.add(fLens, bLens, fHood, bHood);
      }
      parent.add(head);
    };

    for (const sp of signalSpecs) {
      const ewRed = new THREE.MeshBasicMaterial({ color: 0x3b0b0b });
      const ewYellow = new THREE.MeshBasicMaterial({ color: 0x3a2b06 });
      const ewGreen = new THREE.MeshBasicMaterial({ color: 0x16f565 });
      const nsRed = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
      const nsYellow = new THREE.MeshBasicMaterial({ color: 0x3a2b06 });
      const nsGreen = new THREE.MeshBasicMaterial({ color: 0x083418 });

      // Crisp white asphalt stop lines for both axes
      const ewHalfSpan = sp.z === 0 ? 7.6 : 4.4;
      const nsHalfSpan = 4.4;
      [-1, 1].forEach((dir) => {
        const stopEW = new THREE.Mesh(new THREE.PlaneGeometry(0.45, ewHalfSpan * 2), stopLineMat);
        stopEW.rotation.x = -Math.PI / 2;
        stopEW.position.set(sp.x + dir * sp.stopDistX, 0.068, sp.z);
        scene.add(stopEW);

        const stopNS = new THREE.Mesh(new THREE.PlaneGeometry(nsHalfSpan * 2, 0.45), stopLineMat);
        stopNS.rotation.x = -Math.PI / 2;
        stopNS.position.set(sp.x, 0.068, sp.z + dir * sp.stopDistZ);
        scene.add(stopNS);
      });

      // Two diagonal sidewalk-corner cantilevered traffic light poles per intersection
      const cornerZ = sp.z === 0 ? 10.1 : 6.5;
      const corners: Array<{ px: number; pz: number; rotY: number }> = [
        { px: sp.x - 6.5, pz: sp.z + cornerZ, rotY: 0 },
        { px: sp.x + 6.5, pz: sp.z - cornerZ, rotY: Math.PI },
      ];

      for (const c of corners) {
        const pole = new THREE.Group();
        pole.position.set(c.px, 0, c.pz);
        pole.rotation.y = c.rotY;

        const post = new THREE.Mesh(postGeo, poleMat);
        post.position.y = 2.6;
        const collar = new THREE.Mesh(collarGeo, collarMat);
        collar.position.y = 1.05;
        const arm = new THREE.Mesh(armGeo, poleMat);
        arm.position.set(1.05, 4.95, 0);
        pole.add(post, collar, arm);

        // E-W signal head rotated 90 deg so lenses face East/West traffic; N-S signal head faces North/South traffic
        const ewHeadWrap = new THREE.Group();
        ewHeadWrap.rotation.y = Math.PI / 2;
        addHead(ewHeadWrap, 0, 4.75, 1.35, ewRed, ewYellow, ewGreen);
        pole.add(ewHeadWrap);

        addHead(pole, 2.05, 4.75, 0, nsRed, nsYellow, nsGreen);

        scene.add(pole);
        addObs(c.px, c.pz, 0.45, 0.45);
      }

      trafficSignals.push({
        x: sp.x,
        z: sp.z,
        stopDistX: sp.stopDistX,
        stopDistZ: sp.stopDistZ,
        phaseOffset: sp.offset,
        cycle: 18.4,
        ewState: 'green',
        nsState: 'red',
        ewRed,
        ewYellow,
        ewGreen,
        nsRed,
        nsYellow,
        nsGreen,
      });
    }

    updateTrafficSignals(0);
  }

  function updateTrafficSignals(dt: number) {
    signalClock += dt;
    for (let i = 0; i < trafficSignals.length; i++) {
      const s = trafficSignals[i];
      const t = (signalClock + s.phaseOffset) % s.cycle;
      let ew: SignalLightState = 'red';
      let ns: SignalLightState = 'red';
      if (t < 7.5) {
        ew = 'green';
        ns = 'red';
      } else if (t < 9.2) {
        ew = 'yellow';
        ns = 'red';
      } else if (t < 16.7) {
        ew = 'red';
        ns = 'green';
      } else {
        ew = 'red';
        ns = 'yellow';
      }

      if (ew !== s.ewState) {
        s.ewState = ew;
        s.ewRed.color.setHex(ew === 'red' ? 0xff2a2a : 0x3b0b0b);
        s.ewYellow.color.setHex(ew === 'yellow' ? 0xffc300 : 0x3a2b06);
        s.ewGreen.color.setHex(ew === 'green' ? 0x16f565 : 0x083418);
      }
      if (ns !== s.nsState) {
        s.nsState = ns;
        s.nsRed.color.setHex(ns === 'red' ? 0xff2a2a : 0x3b0b0b);
        s.nsYellow.color.setHex(ns === 'yellow' ? 0xffc300 : 0x3a2b06);
        s.nsGreen.color.setHex(ns === 'green' ? 0x16f565 : 0x083418);
      }
    }
  }

  function buildAnyNpcModel(type: VehicleType): BuiltVehicle {
    if (type === 'taxi') return vehicleBuilder.buildTaxi(rpick([0xd99000, 0xc88200, 0xeceff3]));
    if (type === 'mercedes') {
      return vehicleBuilder.buildMercedes(rpick([0x11151c, 0x9aa4b0, 0xebeff4, 0x16263d, 0x4a1621]));
    }
    if (type === 'gclass') {
      return vehicleBuilder.buildGClass(rpick([0x181b20, 0x364432, 0x8f98a2, 0xe8ebee]));
    }
    if (type === 'peugeot') {
      return vehicleBuilder.buildPeugeot(rpick([0x285673, 0x6b2025, 0xc5b28e, 0x244f38]));
    }
    if (type === 'micro') {
      // Realistic white / ivory microbus bodies, each with its own bold colour stripe
      const body = rpick([0xf3f0e8, 0xece7db, 0xf8f6ef, 0xded9cb, 0xf0ecdf]);
      const stripe = rpick([0x174a8c, 0x1d4ed8, 0x9b2226, 0xc2410c, 0x166534, 0x0e7490, 0x6d28d9, 0xb45309]);
      return vehicleBuilder.buildMicro(body, stripe);
    }
    if (type === 'moto') return vehicleBuilder.buildMoto();
    if (type === 'pickup') {
      return vehicleBuilder.buildPickup(rpick([0xf2f2f2, 0xeceff3, 0xd8dde2, 0xdfe3e8, 0xcfd6dd]));
    }
    return vehicleBuilder.buildTuk();
  }

  function spawnNPCs() {
    const NPC_WRAP_X = BOUND_X - 6;
    const NPC_LAP = NPC_WRAP_X * 2;
    const pool: VehicleType[] = [
      'taxi',
      'taxi',
      'mercedes',
      'mercedes',
      'gclass',
      'peugeot',
      'micro',
      'pickup',
      'tuk',
      'moto',
      'moto',
    ];

    const addNpcOnRoute = (
      type: VehicleType,
      axis: 'x' | 'z',
      x: number,
      z: number,
      laneMin: number,
      laneMax: number,
      dir: number,
      wrap: boolean,
      laneOffset: number
    ) => {
      const model = buildAnyNpcModel(type);
      const shadows: THREE.Object3D[] = [];
      model.group.traverse((obj) => {
        if (obj.castShadow) {
          shadows.push(obj);
          obj.castShadow = false;
        }
      });
      // Per-vehicle cruising speed so the traffic flows naturally with varied, sensible speeds
      const baseSpeed =
        type === 'mercedes' || type === 'gclass'
          ? rr(9.5, 13)
          : type === 'moto' || type === 'tuk'
            ? rr(6.2, 9.2)
            : rr(7.5, 11);
      const cruise = baseSpeed * rr(0.86, 1.12);
      const root = new THREE.Group();
      root.position.set(x, 0, z);
      root.rotation.y =
        axis === 'x' ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : dir > 0 ? 0 : Math.PI;
      root.add(model.group);
      scene.add(root);
      NPCS.push({
        root,
        type,
        shadows,
        casting: false,
        tires: model.tires,
        rad: model.rad,
        x,
        z,
        axis,
        laneCoord: axis === 'x' ? z : x,
        laneOffset,
        laneMin,
        laneMax,
        wrap,
        dir,
        v: cruise,
        cruise,
        r: VEH[type].r,
        knocked: false,
        y: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        spinX: 0,
        spinY: 0,
        spinZ: 0,
        respawnTimer: 0,
      });
    };

    // 1. Main highway traffic (two clearly-separated lanes per direction, strictly inside the
    //    carriageway, clear of the parked cars & sidewalks, evenly spaced around the loop)
    const mainCarsPerLane = 28;
    [1, -1].forEach((dir) => {
      for (let index = 0; index < mainCarsPerLane; index++) {
        const type = rpick<VehicleType>(pool);
        // Evenly spaced starts with gentle jitter keep a safe following distance between cars
        const x = -NPC_WRAP_X + (dir > 0 ? 37 : 20) + (index * NPC_LAP) / mainCarsPerLane + rr(-4, 4);
        const offset = index % 2 ? 2.4 : 5.2; // inner lane / outer lane — distinct, both within ±9
        const z = dir * offset;
        addNpcOnRoute(type, 'x', x, z, -NPC_WRAP_X, NPC_WRAP_X, dir, true, offset);
      }
    });

    // 2. Cars driving on streets BETWEEN THE HOUSES & across bridges (right-hand lane!)
    const nsHouseStreets: Array<{ x: number; min: number; max: number }> = [
      { x: -780, min: -244, max: 244 },
      { x: -550, min: -244, max: 244 },
      { x: -420, min: -244, max: 320 }, // crosses Bahr El-Baqar West Bridge
      { x: -152, min: -244, max: 244 }, // شارع كوبري العمدة وسوق السماعنة
      { x: -90, min: -244, max: 244 },  // شارع كوبري الوحدة
      { x: 20, min: -244, max: 320 },   // شارع كوبري السماعنة وكوبري بحر البقر الرئيسي
      { x: 110, min: -244, max: 244 },  // شارع كوبري المدارس
      { x: 164, min: -244, max: -8 },   // شارع كوبري الحصنة
      { x: 420, min: -244, max: 320 },  // crosses Bahr El-Baqar East Bridge
      { x: 550, min: -244, max: 244 },
      { x: 780, min: -244, max: 244 },
    ];
    nsHouseStreets.forEach((st, idx) => {
      for (let k = 0; k < 2; k++) {
        const dir = k === 0 ? 1 : -1;
        const laneOffset = 2.1;
        const laneX = st.x - dir * laneOffset;
        const z = st.min + ((idx * 67 + k * 140) % (st.max - st.min));
        addNpcOnRoute(rpick(pool), 'z', laneX, z, st.min, st.max, dir, false, laneOffset);
      }
    });

    const ewHouseStreets: Array<{ z: number; min: number; max: number }> = [
      { z: 56, min: -1080, max: -255 },
      { z: 56, min: 230, max: 1080 },
      { z: -66, min: -1080, max: -255 },
      { z: -66, min: 230, max: 1080 },
      { z: 140, min: -760, max: 760 },
      { z: 200, min: -760, max: 760 },
      { z: -205, min: -760, max: 760 },
      { z: 260, min: -780, max: 780 },
      { z: -260, min: -780, max: 780 },
    ];
    ewHouseStreets.forEach((st) => {
      const span = Math.max(40, st.max - st.min - 70);
      for (let k = 0; k < 3; k++) {
        const dir = k % 2 === 0 ? 1 : -1;
        const laneOffset = 2.1;
        const laneZ = st.z + dir * laneOffset;
        const x = st.min + 35 + ((k + 0.5) * span) / 3 + rr(-10, 10);
        addNpcOnRoute(rpick(pool), 'x', x, laneZ, st.min, st.max, dir, false, laneOffset);
      }
    });
  }

  function spawnParked() {
    const V = [
      [-90, 6, 144],
      [20, 6, 144],
      [110, 6, 144],
      [20, -177, -6],
      [164, -134, -6],
    ];
    const avoid = [0, 56, -66, 140, -34, -130, -151];
    const pool: VehicleType[] = ['taxi', 'mercedes', 'mercedes', 'gclass', 'peugeot', 'micro', 'pickup', 'tuk', 'moto'];
    V.forEach(([sx, z0, z1]) => {
      [-1, 1].forEach((side) => {
        for (let z = z0 + 12; z < z1 - 8; z += rr(12, 17)) {
          if (avoid.some((a) => Math.abs(z - a) < 12) || (z > -22 && z < -10)) continue;
          if (R() < 0.3) continue;
          const t = rpick<VehicleType>(pool);
          const m = buildAnyNpcModel(t);
          const x = sx + side * 4.2;
          const ry = side > 0 ? 0 : Math.PI;
          m.group.position.set(x, 0, z);
          m.group.rotation.y = ry;
          scene.add(m.group);
          if (t === 'moto') {
            parkedBikes.push({
              root: m.group,
              x,
              y: 0,
              z,
              x0: x,
              z0: z,
              ry0: ry,
              r: VEH.moto.r,
              knocked: false,
              vx: 0,
              vy: 0,
              vz: 0,
              spinX: 0,
              spinY: 0,
              spinZ: 0,
              respawnTimer: 0,
            });
          } else {
            parked.push(m.group);
            addObs(x, z, 2.0, t === 'micro' ? 5.2 : 4.5);
          }
        }
      });
    });

    for (let x = -MAIN_ROAD_END + 20; x < MAIN_ROAD_END - 20; x += rr(15, 22)) {
      if (
        [...SIDE_X, -152, -285, -780, -550, -420, 420, 550, 780].some((s) => Math.abs(x - s) < 12) ||
        BRIDGES.some((b) => Math.abs(x - b.x) < 12) ||
        Math.abs(x + 70) < 12 ||
        R() < 0.34
      )
        continue;
      const z = 7.9;
      const t = rpick<VehicleType>(['mercedes', 'mercedes', 'gclass', 'peugeot', 'taxi', 'tuk', 'moto', 'moto']);
      const m = buildAnyNpcModel(t);
      const ry = Math.PI / 2;
      m.group.position.set(x, 0, z);
      m.group.rotation.y = ry;
      scene.add(m.group);
      if (t === 'moto') {
        parkedBikes.push({
          root: m.group,
          x,
          y: 0,
          z,
          x0: x,
          z0: z,
          ry0: ry,
          r: VEH.moto.r,
          knocked: false,
          vx: 0,
          vy: 0,
          vz: 0,
          spinX: 0,
          spinY: 0,
          spinZ: 0,
          respawnTimer: 0,
        });
      } else {
        parked.push(m.group);
        addObs(x, z, 4.5, 2.0);
      }
    }
  }

  function spawnPedestrians() {
    const random = mulberry32(20260618);

    const makeWalker = (alongX: boolean, offset: number, low: number, high: number, distance: number) => {
      const rig = makeRealisticPerson(random, {
        galabiyaP: 0.48,
        hijabP: 0.3,
        bag: random() < 0.28,
        shadow: false,
      });
      scene.add(rig.root);
      rig.root.scale.setScalar(0.92 + random() * 0.2);
      pedestrians.push({
        ...rig,
        alongX,
        offset,
        low,
        high,
        distance,
        dir: random() < 0.5 ? -1 : 1,
        speed: 1.05 + random() * 0.65,
        phase: random() * Math.PI * 2,
        downTimer: 0,
        kx: alongX ? distance : offset,
        ky: 0,
        kz: alongX ? offset : distance,
        vx: 0,
        vy: 0,
        vz: 0,
        fallYaw: 0,
        fallSide: 1,
      });
    };

    const walkway = (alongX: boolean, offset: number, start: number, end: number, densitySpacing = 22) => {
      const populate = (low: number, high: number) => {
        if (high - low < 8) return;
        const count = Math.max(1, Math.ceil((high - low) / densitySpacing));
        for (let index = 0; index < count; index++) {
          makeWalker(alongX, offset, low, high, low + ((high - low) * (index + 0.25 + random() * 0.5)) / count);
        }
      };
      let low = start;
      for (let mark = start; mark <= end; mark += 0.6) {
        if (freeObs(alongX ? mark : offset, alongX ? offset : mark, 0.42)) continue;
        populate(low, mark - 0.6);
        low = mark + 0.6;
      }
      populate(low, end);
    };

    // Pedestrians strictly walk on SIDEWALKS ("الرصيف") off the asphalt lanes!
    const junctions = [-780, -550, -420, -285, -235, -152, ...SIDE_X, 205, 420, 550, 780];
    junctions.slice(1).forEach((end, index) => {
      walkway(true, 10.25, junctions[index] + 6.5, end - 6.5, 20);
      walkway(true, -9.95, junctions[index] + 6.5, end - 6.5, 24);
    });
    // Sidewalk pedestrians along N-S village streets (asphalt width 11 -> +/-5.5, sidewalk +/-6.25)
    [-550, -420, -152, -90, 20, 110, 420, 550].forEach((sx) => {
      walkway(false, sx - 6.25, -230, 230, 24);
      walkway(false, sx + 6.25, -230, 230, 26);
    });
    // Sidewalks along E-W neighborhood cross streets (z=56, z=-66, z=140, z=200)
    walkway(true, 56 + 6.1, -950, -255, 28);
    walkway(true, 56 + 6.1, 235, 950, 28);
    walkway(true, -66 - 6.1, -950, -255, 30);
    walkway(true, -66 - 6.1, 235, 950, 30);
    walkway(true, 146.3, -520, 520, 22);
    walkway(true, 206.3, -520, 520, 28);

    // 2. Worshippers actively walking INTO & OUT OF every Mosque's open doorway + Congregation Praying INSIDE every Mosque!
    mosqueInfos.forEach((m, mi) => {
      for (let k = 0; k < 6; k++) {
        const rig = makeRealisticPerson(random, {
          galabiyaP: 0.78,
          hijabP: 0.12,
          headColor: k % 2 === 0 ? 0xfafafa : 0xdfd6bc,
          shadow: false,
        });
        scene.add(rig.root);
        rig.root.scale.setScalar(0.92 + random() * 0.16);
        const lat = (k - 2.5) * 0.45;
        const inX = m.cx + (m.cx === m.doorX ? lat : (m.cx - m.doorX) * 0.45);
        const inZ = m.cz + (m.cz === m.doorZ ? lat : (m.cz - m.doorZ) * 0.45);
        const startX = m.streetX + (k % 2 === 0 ? 10 : -10) * (m.doorX === m.cx ? 1 : 0);
        const startZ = m.streetZ + (k % 2 === 0 ? 10 : -10) * (m.doorZ === m.cz ? 1 : 0);
        mosqueWalkers.push({
          ...rig,
          waypoints: [
            [startX, startZ],
            [m.streetX, m.streetZ],
            [m.doorX + (m.cx === m.doorX ? lat * 0.5 : 0), m.doorZ + (m.cz === m.doorZ ? lat * 0.5 : 0)],
            [inX, inZ],
          ],
          segIdx: (k + mi) % 3,
          t: random(),
          dir: k % 2 === 0 ? 1 : -1,
          pauseTimer: 0,
          speed: 1.35 + random() * 0.35,
          phase: random() * Math.PI * 2,
          downTimer: 0,
          kx: startX,
          ky: 0,
          kz: startZ,
          vx: 0,
          vy: 0,
          vz: 0,
          fallYaw: 0,
          fallSide: 1,
        });
      }

      // Stationary praying congregation rows inside the mosque facing the Mihrab (Qibla)!
      const F = FACE[m.facing];
      const fw = m.facing === 'N' || m.facing === 'S' ? m.w : m.d;
      const fd = m.facing === 'N' || m.facing === 'S' ? m.d : m.w;
      const cosR = Math.cos(F.ry);
      const sinR = Math.sin(F.ry);
      const placeInMosque = (lx: number, lz: number, headCol: number, robeCol?: number, delay = 0) => {
        const wx = m.cx + lx * cosR + lz * sinR;
        const wz = m.cz - lx * sinR + lz * cosR;
        const rig = makeRealisticPerson(random, {
          galabiyaP: 0.9,
          hijabP: 0.0,
          robeColor: robeCol,
          headColor: headCol,
          shadow: false,
        });
        rig.root.position.set(wx, 0.04, wz);
        rig.root.rotation.y = m.qiblaYaw;
        scene.add(rig.root);
        mosqueWorshippers.push({
          ...rig,
          cx: wx,
          cz: wz,
          phaseOffset: delay + mi * 2.1,
        });
      };

      // Imam near the Mihrab + 2 neat congregation rows behind him
      placeInMosque(0, -fd * 0.3, 0xffffff, 0xf6f3ea, 0);
      const cols = fw >= 15 ? [-3.4, -1.7, 0, 1.7, 3.4] : [-2.2, -0.75, 0.75, 2.2];
      [-fd * 0.1, fd * 0.08].forEach((rowZ, rIdx) => {
        cols.forEach((colX, cIdx) => {
          placeInMosque(colX, rowZ, (rIdx + cIdx) % 2 === 0 ? 0xfafafa : 0xd9cfb8, undefined, 0.18 + cIdx * 0.04);
        });
      });
    });

    // 3. Animated Egyptian Farmers working in the fields ("ناس بتزرع وبتشتغل")!
    const fieldTargets = cropCellsForMap.filter((_, i) => i % 9 === 0).slice(0, 62);
    fieldTargets.forEach((cell, idx) => {
      const mode: FarmWorker['mode'] = idx % 3 === 0 ? 'hoe' : idx % 3 === 1 ? 'plant' : 'carry';
      const rig = makeRealisticPerson(random, {
        galabiyaP: 0.82,
        hijabP: 0.1,
        robeColor: [0x6e5a44, 0x3f5e7a, 0x8b6c4c, 0x4c6b47, 0xd8c9a8][idx % 5],
        headColor: [0xf7f2e2, 0xd8cba8, 0x2a241d][idx % 3],
        hoe: mode === 'hoe',
        bag: mode === 'carry',
        shadow: false,
      });
      scene.add(rig.root);
      rig.root.scale.setScalar(0.95 + random() * 0.14);
      const x0 = cell.cx + (random() - 0.5) * cell.w * 0.55;
      const z0 = cell.cz + (random() - 0.5) * cell.d * 0.55;
      const x1 = mode === 'carry' ? cell.cx + (random() - 0.5) * cell.w * 0.65 : x0;
      const z1 = mode === 'carry' ? cell.cz + (random() - 0.5) * cell.d * 0.65 : z0;
      rig.root.position.set(x0, 0, z0);
      rig.root.rotation.y = random() * Math.PI * 2;
      farmWorkers.push({
        ...rig,
        mode,
        x0,
        z0,
        x1,
        z1,
        t: random(),
        dir: 1,
        speed: 0.18 + random() * 0.1,
        phase: random() * Math.PI * 2,
      });
    });

    // 4. Football Matches inside Village Pitches (5 minutes play -> leave -> 1 minute wait -> new squad arrives)
    const ballC = document.createElement('canvas');
    ballC.width = 128;
    ballC.height = 64;
    const bg2d = ballC.getContext('2d')!;
    bg2d.fillStyle = '#f8fafc';
    bg2d.fillRect(0, 0, 128, 64);
    bg2d.fillStyle = '#18181b';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        if ((r + c) % 2 === 0) {
          bg2d.beginPath();
          bg2d.arc(11 + c * 21, 11 + r * 21, 5.8, 0, Math.PI * 2);
          bg2d.fill();
        }
      }
    }
    const ballTex = new THREE.CanvasTexture(ballC);
    ballTex.colorSpace = THREE.SRGBColorSpace;
    ballTex.anisotropy = 4;
    const ballGeo = new THREE.SphereGeometry(0.24, 14, 10);
    const ballMat = new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.45, metalness: 0.05 });
    const ballShadowGeo = new THREE.CircleGeometry(0.26, 12);
    const ballShadowMat = new THREE.MeshBasicMaterial({
      color: 0x0a140c,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    PITCHES.forEach((pitch, pIdx) => {
      const mGroup = new THREE.Group();
      scene.add(mGroup);
      const ball = new THREE.Mesh(ballGeo, ballMat);
      ball.position.set(pitch.x, 0.24, pitch.z);
      mGroup.add(ball);

      const ballShadow = new THREE.Mesh(ballShadowGeo, ballShadowMat);
      ballShadow.rotation.x = -Math.PI / 2;
      ballShadow.position.set(pitch.x, 0.032, pitch.z);
      mGroup.add(ballShadow);

      const pm: PitchMatch = {
        cx: pitch.x,
        cz: pitch.z,
        w: pitch.w,
        d: pitch.d,
        group: mGroup,
        ball,
        ballShadow,
        bx: pitch.x,
        by: 0.24,
        bz: pitch.z,
        bvx: 2.2 * (pIdx === 0 ? 1 : -1),
        bvy: 0,
        bvz: 1.1,
        kickCD: 0,
        goalResetTimer: 0,
        phase: 'playing',
        timer: pIdx === 0 ? 0 : 75, // Start active at kick-off / mid-match so pitches are lively right away!
        matchNum: pIdx,
        players: [],
      };
      spawnPitchSquad(pm, false);
      pitchMatches.push(pm);
    });
  }

  const SQUAD_KITS: Array<{ a: number; b: number; gka: number; gkb: number }> = [
    { a: 0xdc2626, b: 0x2563eb, gka: 0xfacc15, gkb: 0x10b981 },
    { a: 0x16a34a, b: 0xf59e0b, gka: 0x0ea5e9, gkb: 0x9333ea },
    { a: 0xf1f5f9, b: 0x7c3aed, gka: 0xef4444, gkb: 0x14b8a6 },
    { a: 0x0284c7, b: 0xea580c, gka: 0xfde047, gkb: 0xbe123c },
    { a: 0x9f1239, b: 0x0f766e, gka: 0x38bdf8, gkb: 0xeab308 },
  ];

  function spawnPitchSquad(pm: PitchMatch, spawnAtGate: boolean) {
    // Clear previous squad groups before spawning the new arriving team
    for (let i = 0; i < pm.players.length; i++) {
      pm.group.remove(pm.players[i].rig.root);
    }
    pm.players.length = 0;

    const kit = SQUAD_KITS[pm.matchNum % SQUAD_KITS.length];
    const mRng = mulberry32(918273 + pm.matchNum * 1337 + Math.round(pm.cx * 7));
    const hw = pm.w * 0.5;
    const hd = pm.d * 0.5;

    // 6 slots per team: 1 Goalkeeper + 2 Defenders + 2 Midfielders + 1 Striker
    const slots: Array<{ team: 0 | 1; isGK: boolean; fx: number; fz: number }> = [
      // Team 0 (left side -> attacks +X)
      { team: 0, isGK: true, fx: -hw + 2.2, fz: 0 },
      { team: 0, isGK: false, fx: -hw * 0.55, fz: -hd * 0.44 },
      { team: 0, isGK: false, fx: -hw * 0.55, fz: hd * 0.44 },
      { team: 0, isGK: false, fx: -hw * 0.22, fz: -hd * 0.36 },
      { team: 0, isGK: false, fx: -hw * 0.22, fz: hd * 0.36 },
      { team: 0, isGK: false, fx: -hw * 0.08, fz: 0 },
      // Team 1 (right side -> attacks -X)
      { team: 1, isGK: true, fx: hw - 2.2, fz: 0 },
      { team: 1, isGK: false, fx: hw * 0.55, fz: -hd * 0.44 },
      { team: 1, isGK: false, fx: hw * 0.55, fz: hd * 0.44 },
      { team: 1, isGK: false, fx: hw * 0.22, fz: -hd * 0.36 },
      { team: 1, isGK: false, fx: hw * 0.22, fz: hd * 0.36 },
      { team: 1, isGK: false, fx: hw * 0.08, fz: 0 },
    ];

    const gateBaseX = pm.cx + 4;
    const gateBaseZ = pm.cz + hd + 5.2;

    slots.forEach((s, idx) => {
      const shirtCol = s.isGK ? (s.team === 0 ? kit.gka : kit.gkb) : s.team === 0 ? kit.a : kit.b;
      const rig = makeRealisticPerson(mRng, {
        galabiyaP: 0,
        hijabP: 0,
        robeColor: shirtCol,
        headColor: [0x151210, 0x2a1f16, 0x3b2a1d][Math.floor(mRng() * 3)],
        shadow: false,
      });
      rig.root.scale.setScalar(0.92 + mRng() * 0.12);
      pm.group.add(rig.root);

      const homeX = pm.cx + s.fx;
      const homeZ = pm.cz + s.fz;
      const exitX = gateBaseX + ((idx % 4) - 1.5) * 1.6;
      const exitZ = gateBaseZ + Math.floor(idx / 4) * 1.4;
      const startX = spawnAtGate ? exitX : homeX;
      const startZ = spawnAtGate ? exitZ : homeZ;
      const yaw = s.team === 0 ? Math.PI / 2 : -Math.PI / 2;

      rig.root.position.set(startX, 0.025, startZ);
      rig.root.rotation.y = yaw;
      rig.root.visible = true;

      pm.players.push({
        rig,
        team: s.team,
        isGK: s.isGK,
        homeX,
        homeZ,
        x: startX,
        z: startZ,
        yaw,
        phase: mRng() * Math.PI * 2,
        kickTimer: 0,
        exitX,
        exitZ,
        exited: false,
      });
    });
  }

  function updateMosqueAndFarmWorkers(
    dt: number,
    px?: number,
    pz?: number,
    cars?: MovingCarSensor[],
    impact?: CarImpactSensor
  ) {
    for (const mw of mosqueWalkers) {
      if (mw.downTimer > 0) {
        mw.downTimer -= dt;
        mw.vy -= 18 * dt;
        mw.kx += mw.vx * dt;
        mw.kz += mw.vz * dt;
        mw.ky += mw.vy * dt;
        if (mw.ky <= 0.14) {
          mw.ky = 0.14;
          mw.vy = 0;
          mw.vx *= Math.max(0, 1 - 6.5 * dt);
          mw.vz *= Math.max(0, 1 - 6.5 * dt);
        }
        mw.root.position.set(mw.kx, mw.ky, mw.kz);
        mw.root.rotation.set(mw.fallSide * (Math.PI / 2 - 0.08), mw.fallYaw, 0);
        mw.legs[0].rotation.x = 0.25;
        mw.legs[1].rotation.x = -0.25;
        mw.arms[0].rotation.x = -0.35;
        mw.arms[1].rotation.x = 0.28;
        if (mw.downTimer <= 0) {
          mw.root.rotation.set(0, 0, 0);
          mw.legs[0].rotation.x = 0;
          mw.legs[1].rotation.x = 0;
          mw.arms[0].rotation.x = 0;
          mw.arms[1].rotation.x = 0;
        }
        continue;
      }

      if (px !== undefined && pz !== undefined) {
        const ref = mw.waypoints[0];
        const vis = Math.abs(ref[0] - px) < 155 && Math.abs(ref[1] - pz) < 155;
        if (mw.root.visible !== vis) mw.root.visible = vis;
        if (!vis) continue;
      }
      if (mw.pauseTimer > 0) {
        mw.pauseTimer -= dt;
        mw.body.position.y = 0;
        mw.legs[0].rotation.x = 0;
        mw.legs[1].rotation.x = 0;
        mw.arms[0].rotation.x = -0.15;
        mw.arms[1].rotation.x = -0.15;
        continue;
      }
      const p0 = mw.waypoints[mw.segIdx];
      const p1 = mw.waypoints[mw.segIdx + 1];
      const curX = p0[0] + (p1[0] - p0[0]) * mw.t;
      const curZ = p0[1] + (p1[1] - p0[1]) * mw.t;
      if (impact && impact.active && impact.speed > 3.2) {
        const dx = curX - impact.x;
        const dz = curZ - impact.z;
        const dist = Math.hypot(dx, dz);
        if (dist < impact.r + 0.55) {
          const ad = dist || 1;
          const hx = (dx / ad) * 0.5 + impact.fx * 0.5;
          const hz = (dz / ad) * 0.5 + impact.fz * 0.5;
          const hl = Math.hypot(hx, hz) || 1;
          mw.downTimer = 11.0;
          mw.kx = curX;
          mw.ky = 0.16;
          mw.kz = curZ;
          mw.vx = (hx / hl) * Math.min(14, 3.8 + impact.speed * 0.52);
          mw.vz = (hz / hl) * Math.min(14, 3.8 + impact.speed * 0.52);
          mw.vy = Math.min(6.2, 2.2 + impact.speed * 0.24);
          mw.fallYaw = Math.atan2(hx, hz);
          mw.fallSide = Math.random() < 0.5 ? 1 : -1;
          impact.onHit(curX, curZ, hx / hl, hz / hl, impact.speed);
          continue;
        }
      }
      if (isCarApproachingWalker(curX, curZ, cars)) {
        mw.body.position.y = 0;
        mw.legs[0].rotation.x = 0;
        mw.legs[1].rotation.x = 0;
        mw.arms[0].rotation.x = -0.08;
        mw.arms[1].rotation.x = -0.08;
        continue;
      }
      const segLen = Math.max(1, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]));
      mw.t += (mw.dir * mw.speed * dt) / segLen;
      if (mw.t >= 1) {
        if (mw.segIdx < mw.waypoints.length - 2) {
          mw.segIdx++;
          mw.t = 0;
        } else {
          mw.t = 1;
          mw.dir = -1;
          mw.pauseTimer = 3.5 + (mw.phase % 3); // Pause inside the mosque
        }
      } else if (mw.t <= 0) {
        if (mw.segIdx > 0) {
          mw.segIdx--;
          mw.t = 1;
        } else {
          mw.t = 0;
          mw.dir = 1;
        }
      }
      const x = p0[0] + (p1[0] - p0[0]) * mw.t;
      const z = p0[1] + (p1[1] - p0[1]) * mw.t;
      mw.root.position.set(x, 0, z);
      const dx = (p1[0] - p0[0]) * mw.dir;
      const dz = (p1[1] - p0[1]) * mw.dir;
      if (Math.hypot(dx, dz) > 0.01) mw.root.rotation.y = Math.atan2(dx, dz);
      mw.phase += dt * 7.2;
      const st = Math.sin(mw.phase);
      mw.body.position.y = Math.abs(st) * 0.032;
      mw.legs[0].rotation.x = st * 0.52;
      mw.legs[1].rotation.x = -st * 0.52;
      mw.arms[0].rotation.x = -st * 0.38;
      mw.arms[1].rotation.x = st * 0.38;
    }

    for (const mw of mosqueWorshippers) {
      if (px !== undefined && pz !== undefined) {
        const vis = Math.abs(mw.cx - px) < 120 && Math.abs(mw.cz - pz) < 120;
        if (mw.root.visible !== vis) mw.root.visible = vis;
        if (!vis) continue;
      }
      applyPrayerPose(mw, windTime.value + mw.phaseOffset);
    }

    for (const fw of farmWorkers) {
      if (px !== undefined && pz !== undefined) {
        const vis = Math.abs(fw.x0 - px) < 155 && Math.abs(fw.z0 - pz) < 155;
        if (fw.root.visible !== vis) fw.root.visible = vis;
        if (!vis) continue;
      }
      if (fw.mode === 'hoe') {
        fw.phase += dt * 3.6;
        const swing = Math.sin(fw.phase);
        fw.body.rotation.x = 0.22 + Math.max(0, swing) * 0.35;
        fw.arms[0].rotation.x = -0.8 + swing * 0.7;
        fw.arms[1].rotation.x = -0.9 + swing * 0.85;
      } else if (fw.mode === 'plant') {
        fw.phase += dt * 2.5;
        const bend = 0.55 + Math.sin(fw.phase) * 0.28;
        fw.body.rotation.x = bend;
        fw.body.position.y = -0.18;
        fw.arms[0].rotation.x = -0.9 - Math.sin(fw.phase * 2) * 0.25;
        fw.arms[1].rotation.x = -0.9 + Math.sin(fw.phase * 2) * 0.25;
      } else {
        fw.t += fw.dir * fw.speed * dt;
        if (fw.t >= 1) {
          fw.t = 1;
          fw.dir = -1;
        } else if (fw.t <= 0) {
          fw.t = 0;
          fw.dir = 1;
        }
        const x = fw.x0 + (fw.x1 - fw.x0) * fw.t;
        const z = fw.z0 + (fw.z1 - fw.z0) * fw.t;
        fw.root.position.set(x, 0, z);
        const dx = (fw.x1 - fw.x0) * fw.dir;
        const dz = (fw.z1 - fw.z0) * fw.dir;
        if (Math.hypot(dx, dz) > 0.01) fw.root.rotation.y = Math.atan2(dx, dz);
        fw.phase += dt * 6.5;
        const st = Math.sin(fw.phase);
        fw.body.position.y = Math.abs(st) * 0.03;
        fw.legs[0].rotation.x = st * 0.48;
        fw.legs[1].rotation.x = -st * 0.48;
        fw.arms[0].rotation.x = -st * 0.3;
        fw.arms[1].rotation.x = -0.4;
      }
    }
  }

  function updatePitchMatches(
    dt: number,
    px?: number,
    pz?: number,
    playerTouch?: { active: boolean; x: number; z: number; fx: number; fz: number; speed: number; r: number }
  ) {
    const MATCH_PLAY_SECONDS = 300; // 5 minutes
    const MATCH_WAIT_SECONDS = 60; // 1 minute rest before new squad arrives

    for (let pi = 0; pi < pitchMatches.length; pi++) {
      const pm = pitchMatches[pi];
      const hw = pm.w * 0.5;
      const hd = pm.d * 0.5;
      const near = px === undefined || pz === undefined || (Math.abs(pm.cx - px) < 175 && Math.abs(pm.cz - pz) < 175);
      if (pm.group.visible !== near) pm.group.visible = near;

      pm.timer += dt;
      pm.kickCD = Math.max(0, pm.kickCD - dt);

      if (pm.phase === 'playing') {
        if (pm.timer >= MATCH_PLAY_SECONDS) {
          pm.phase = 'leaving';
          pm.timer = 0;
          pm.bvx = 0;
          pm.bvy = 0;
          pm.bvz = 0;
          pm.ball.visible = false;
          pm.ballShadow.visible = false;
          continue;
        }

        pm.ball.visible = true;
        pm.ballShadow.visible = true;

        // Ball physics on turf (gravity, bounce, friction & goal reset)
        if (pm.goalResetTimer > 0) {
          pm.goalResetTimer -= dt;
          if (pm.goalResetTimer <= 0) {
            pm.bx = pm.cx;
            pm.by = 0.24;
            pm.bz = pm.cz;
            pm.bvx = (Math.random() < 0.5 ? -1 : 1) * 1.8;
            pm.bvy = 0;
            pm.bvz = (Math.random() - 0.5) * 2.2;
          }
        } else {
          pm.bx += pm.bvx * dt;
          pm.bz += pm.bvz * dt;
          if (pm.by > 0.24 || pm.bvy !== 0) {
            pm.bvy -= 17 * dt;
            pm.by += pm.bvy * dt;
            if (pm.by <= 0.24) {
              pm.by = 0.24;
              if (pm.bvy < -1.2) pm.bvy = Math.abs(pm.bvy) * 0.42;
              else pm.bvy = 0;
            }
          }
          const damp = Math.exp((pm.by > 0.26 ? -0.35 : -1.45) * dt);
          pm.bvx *= damp;
          pm.bvz *= damp;

          // Goal mouth vs boundary lines
          const inGoalMouth = Math.abs(pm.bz - pm.cz) < 3.4;
          if (Math.abs(pm.bx - pm.cx) > hw - 1.3) {
            if (inGoalMouth) {
              pm.bx = pm.cx + Math.sign(pm.bx - pm.cx) * (hw - 0.4);
              pm.bvx *= -0.25;
              pm.bvz *= 0.25;
              pm.goalResetTimer = 0.9;
            } else {
              pm.bx = pm.cx + Math.sign(pm.bx - pm.cx) * (hw - 1.3);
              pm.bvx = -pm.bvx * 0.72;
            }
          }
          if (Math.abs(pm.bz - pm.cz) > hd - 1.2) {
            pm.bz = pm.cz + Math.sign(pm.bz - pm.cz) * (hd - 1.2);
            pm.bvz = -pm.bvz * 0.72;
          }

          // Allow the player (on foot or driving on pitch) to kick/nudge the soccer ball!
          if (playerTouch && playerTouch.active && pm.kickCD <= 0) {
            const pdx = pm.bx - playerTouch.x;
            const pdz = pm.bz - playerTouch.z;
            const pd = Math.hypot(pdx, pdz);
            if (pd < playerTouch.r + 0.55) {
              const ad = pd || 1;
              const spd = Math.max(4.5, Math.min(14, playerTouch.speed * 1.15 + 4.5));
              pm.bvx = (pdx / ad) * spd + playerTouch.fx * 2.5;
              pm.bvz = (pdz / ad) * spd + playerTouch.fz * 2.5;
              pm.bvy = Math.min(4.5, 1.5 + spd * 0.2);
              pm.kickCD = 0.28;
            }
          }
        }

        pm.ball.position.set(pm.bx, pm.by, pm.bz);
        pm.ball.rotation.z -= pm.bvx * dt * 2.5;
        pm.ball.rotation.x += pm.bvz * dt * 2.5;
        pm.ballShadow.position.set(pm.bx, 0.032, pm.bz);
        const shScale = Math.max(0.45, 1 - (pm.by - 0.24) * 0.2);
        pm.ballShadow.scale.setScalar(shScale);

        if (!near) continue;

        // Identify closest outfield chaser per team so 1 player per team presses the ball
        let chaser0 = -1;
        let best0 = Infinity;
        let chaser1 = -1;
        let best1 = Infinity;
        for (let i = 0; i < pm.players.length; i++) {
          const p = pm.players[i];
          if (p.isGK) continue;
          const d = Math.hypot(p.x - pm.bx, p.z - pm.bz);
          if (p.team === 0 && d < best0) {
            best0 = d;
            chaser0 = i;
          } else if (p.team === 1 && d < best1) {
            best1 = d;
            chaser1 = i;
          }
        }

        const shiftX = (pm.bx - pm.cx) * 0.34;
        const shiftZ = (pm.bz - pm.cz) * 0.34;

        for (let i = 0; i < pm.players.length; i++) {
          const p = pm.players[i];
          const isChaser = i === chaser0 || i === chaser1;
          let tx = p.homeX + shiftX;
          let tz = p.homeZ + shiftZ;
          let moveSpd = 3.1;

          if (p.isGK) {
            tx = p.homeX;
            tz = pm.cz + Math.max(-3.0, Math.min(3.0, pm.bz - pm.cz));
            moveSpd = 3.8;
          } else if (isChaser && pm.goalResetTimer <= 0) {
            tx = pm.bx;
            tz = pm.bz;
            moveSpd = 5.4;
          } else {
            tx = Math.max(pm.cx - hw + 2.4, Math.min(pm.cx + hw - 2.4, tx));
            tz = Math.max(pm.cz - hd + 2.0, Math.min(pm.cz + hd - 2.0, tz));
          }

          const dx = tx - p.x;
          const dz = tz - p.z;
          const dist = Math.hypot(dx, dz);

          if (dist > 0.25) {
            const step = Math.min(dist, moveSpd * dt);
            p.x += (dx / dist) * step;
            p.z += (dz / dist) * step;
            p.yaw = Math.atan2(dx, dz);
            p.phase += step * 5.2;
          } else {
            // Face the ball when holding formation
            p.yaw = Math.atan2(pm.bx - p.x, pm.bz - p.z);
          }

          // Kick ball when chaser or goalkeeper intercepts it!
          const distBall = Math.hypot(pm.bx - p.x, pm.bz - p.z);
          if (distBall < (p.isGK ? 1.35 : 0.88) && pm.by < 1.25 && pm.kickCD <= 0 && pm.goalResetTimer <= 0) {
            pm.kickCD = 0.58;
            p.kickTimer = 0.3;
            const oppGoalX = p.team === 0 ? pm.cx + hw - 1.1 : pm.cx - hw + 1.1;
            const toGoalX = oppGoalX - pm.bx;
            const toGoalZ = pm.cz + (Math.sin(pm.timer * 7 + i) * 3.1) - pm.bz;
            const gl = Math.hypot(toGoalX, toGoalZ) || 1;
            const kickPower = p.isGK ? 12.5 : 8.2 + (i % 3) * 1.8;
            pm.bvx = (toGoalX / gl) * kickPower;
            pm.bvz = (toGoalZ / gl) * kickPower + (Math.sin(pm.timer * 11 + i) * 2.2);
            pm.bvy = p.isGK ? 3.8 : 1.5 + (i % 2) * 1.4;
            p.yaw = Math.atan2(pm.bvx, pm.bvz);
          }

          p.rig.root.position.set(p.x, 0.025, p.z);
          p.rig.root.rotation.y = p.yaw;

          if (p.kickTimer > 0) {
            p.kickTimer = Math.max(0, p.kickTimer - dt);
            const kAng = Math.sin((p.kickTimer / 0.3) * Math.PI) * 1.15;
            p.rig.legs[0].rotation.x = -kAng;
            p.rig.legs[1].rotation.x = 0.25;
            p.rig.arms[0].rotation.x = 0.4;
            p.rig.arms[1].rotation.x = -0.5;
            p.rig.body.position.y = 0.05;
          } else if (dist > 0.25) {
            const st = Math.sin(p.phase);
            p.rig.body.position.y = Math.abs(st) * 0.045;
            p.rig.legs[0].rotation.x = st * 0.68;
            p.rig.legs[1].rotation.x = -st * 0.68;
            p.rig.arms[0].rotation.x = -st * 0.54;
            p.rig.arms[1].rotation.x = st * 0.54;
          } else {
            p.rig.body.position.y = 0;
            p.rig.legs[0].rotation.x = 0;
            p.rig.legs[1].rotation.x = 0;
            p.rig.arms[0].rotation.x = 0;
            p.rig.arms[1].rotation.x = 0;
          }
        }
      } else if (pm.phase === 'leaving') {
        let stillLeaving = 0;
        for (let i = 0; i < pm.players.length; i++) {
          const p = pm.players[i];
          if (p.exited) continue;
          const dx = p.exitX - p.x;
          const dz = p.exitZ - p.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.7) {
            p.exited = true;
            p.rig.root.visible = false;
            continue;
          }
          stillLeaving++;
          const step = Math.min(d, 3.8 * dt);
          p.x += (dx / d) * step;
          p.z += (dz / d) * step;
          p.yaw = Math.atan2(dx, dz);
          p.phase += step * 5.0;
          if (near) {
            p.rig.root.position.set(p.x, 0.025, p.z);
            p.rig.root.rotation.y = p.yaw;
            const st = Math.sin(p.phase);
            p.rig.body.position.y = Math.abs(st) * 0.036;
            p.rig.legs[0].rotation.x = st * 0.55;
            p.rig.legs[1].rotation.x = -st * 0.55;
            p.rig.arms[0].rotation.x = -st * 0.42;
            p.rig.arms[1].rotation.x = st * 0.42;
          }
        }
        if (stillLeaving === 0 || pm.timer >= 11) {
          for (let i = 0; i < pm.players.length; i++) pm.players[i].rig.root.visible = false;
          pm.phase = 'waiting';
          pm.timer = 0;
        }
      } else if (pm.phase === 'waiting') {
        // Pitch rests empty for 1 full minute (60s) before the new group arrives
        if (pm.timer >= MATCH_WAIT_SECONDS) {
          pm.matchNum++;
          spawnPitchSquad(pm, true);
          pm.phase = 'arriving';
          pm.timer = 0;
        }
      } else if (pm.phase === 'arriving') {
        let stillArriving = 0;
        for (let i = 0; i < pm.players.length; i++) {
          const p = pm.players[i];
          const dx = p.homeX - p.x;
          const dz = p.homeZ - p.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.35) {
            stillArriving++;
            const step = Math.min(d, 3.9 * dt);
            p.x += (dx / d) * step;
            p.z += (dz / d) * step;
            p.yaw = Math.atan2(dx, dz);
            p.phase += step * 5.0;
            if (near) {
              p.rig.root.position.set(p.x, 0.025, p.z);
              p.rig.root.rotation.y = p.yaw;
              const st = Math.sin(p.phase);
              p.rig.body.position.y = Math.abs(st) * 0.036;
              p.rig.legs[0].rotation.x = st * 0.55;
              p.rig.legs[1].rotation.x = -st * 0.55;
              p.rig.arms[0].rotation.x = -st * 0.42;
              p.rig.arms[1].rotation.x = st * 0.42;
            }
          } else {
            p.yaw = p.team === 0 ? Math.PI / 2 : -Math.PI / 2;
            p.rig.root.rotation.y = p.yaw;
            p.rig.body.position.y = 0;
            p.rig.legs[0].rotation.x = 0;
            p.rig.legs[1].rotation.x = 0;
            p.rig.arms[0].rotation.x = 0;
            p.rig.arms[1].rotation.x = 0;
          }
        }
        if (stillArriving === 0 || pm.timer >= 10) {
          pm.bx = pm.cx;
          pm.by = 0.24;
          pm.bz = pm.cz;
          pm.bvx = 2.0 * (pm.matchNum % 2 === 0 ? 1 : -1);
          pm.bvy = 0;
          pm.bvz = 1.0;
          pm.ball.position.set(pm.bx, pm.by, pm.bz);
          pm.ball.visible = true;
          pm.ballShadow.visible = true;
          pm.phase = 'playing';
          pm.timer = 0;
        }
      }
    }
  }

  return {
    obstacles,
    buildingGroups,
    bldgs,
    mosqueInfos,
    markets,
    cropCellsForMap,
    palmList,
    treeList,
    poleList,
    streetLights,
    lampGlows,
    lampBulb,
    windTime,
    parked,
    parkedBikes,
    NPCS,
    pedestrians,
    beachVisitors,
    trafficSignals,
    train,
    vehicleBuilder,
    makeRealisticPerson,
    glowTexture,
    textTex,
    textMat,
    buildWorld,
    spawnNPCs,
    spawnParked,
    spawnPedestrians,
    updateTrain,
    updateTrafficSignals,
    updateMarketShoppers,
    updateMosqueAndFarmWorkers,
    updatePitchMatches,
    updateBeachVisitors,
  };
}
