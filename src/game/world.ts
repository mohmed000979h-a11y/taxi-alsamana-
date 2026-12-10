import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FUEL_STATIONS, PLACES, WORLD, type FuelStationDef } from './rules';
import { MARKET_STALL_SIGNS, UniqueShopDeck, type ShopTuple } from './shopsData';
import { createVehicleBuilder, VEH, type BuiltVehicle, type VehicleType } from './vehicles';

export const MAIN_ROAD_END = WORLD.roadEnd;
export const MAIN_ROAD_LENGTH = MAIN_ROAD_END * 2;
export const BOUND_X = MAIN_ROAD_END - 12;
export const BOUND_Z = WORLD.boundZ;

export const SIDE_X = [-90, 20, 110];
export const BRIDGES = [
  { x: -1450, name: 'كوبري بوابة الغرب — السماعنة' },
  { x: -1100, name: 'كوبري عزبة الفلاحين — السماعنة' },
  { x: -960, name: 'كوبري النخيل الغربي — السماعنة' },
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
  { x: 960, name: 'كوبري النخيل الشرقي — السماعنة' },
  { x: 1100, name: 'كوبري بستان فاقوس — السماعنة' },
  { x: 1450, name: 'كوبري بوابة الشرق — السماعنة' },
];
export const DRAIN_BRIDGES = [
  { x: -1450, name: 'كوبري مصرف البوابة الغربية' },
  { x: -1100, name: 'كوبري مصرف الفلاحين' },
  { x: -960, name: 'كوبري مصرف النخيل الغربي' },
  { x: -780, name: 'كوبري المصرف الغربي — السماعنة' },
  { x: -550, name: 'كوبري مصرف الجبانة — السماعنة' },
  { x: -420, name: 'كوبري الغيط — السماعنة' },
  { x: -152, name: 'كوبري العمدة القبلي — السماعنة' },
  { x: -90, name: 'كوبري الجمعية — السماعنة' },
  { x: 20, name: 'كوبري الفرن — السماعنة' },
  { x: 110, name: 'كوبري المدرسة — السماعنة' },
  { x: 420, name: 'كوبري المصرف الشرقي — السماعنة' },
  { x: 550, name: 'كوبري مصرف شرق السماعنة' },
  { x: 780, name: 'كوبري شرق المصرف — السماعنة' },
  { x: 960, name: 'كوبري مصرف النخيل الشرقي' },
  { x: 1100, name: 'كوبري مصرف بستان فاقوس' },
  { x: 1450, name: 'كوبري مصرف البوابة الشرقية' },
];
export const BAHR_Z = 294;
export const BAHR_BRIDGES = [
  { x: -1450, name: 'كوبري بحر البقر — البوابة الغربية' },
  { x: -1100, name: 'كوبري بحر البقر — الفلاحين' },
  { x: -960, name: 'كوبري بحر البقر — النخيل الغربي' },
  { x: -780, name: 'كوبري بحر البقر — المنشية' },
  { x: -550, name: 'كوبري بحر البقر — الجبانة' },
  { x: -420, name: 'كوبري بحر البقر الغربي — السماعنة' },
  { x: 20, name: 'كوبري بحر البقر الرئيسي — السماعنة' },
  { x: 420, name: 'كوبري بحر البقر الشرقي — السماعنة' },
  { x: 550, name: 'كوبري بحر البقر — الشرق' },
  { x: 780, name: 'كوبري بحر البقر — العزبة' },
  { x: 960, name: 'كوبري بحر البقر — النخيل الشرقي' },
  { x: 1100, name: 'كوبري بحر البقر — بستان فاقوس' },
  { x: 1450, name: 'كوبري بحر البقر — البوابة الشرقية' },
];
export const RAIL_Z = -151;
export const PITCHES = [
  { x: -35, z: 105, w: 46, d: 29, name: 'ملعب الوحدة — السماعنة' },
  { x: 132, z: -108, w: 44, d: 26, name: 'ملعب المحطة — السماعنة' },
];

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
  // Central & Coptic/Omda north-south streets crossing canal, drain & Bahr El-Baqar bridges
  { x1: -152, z1: -345, x2: -152, z2: 260, w: 11 }, // شارع كوبري العمدة وسوق السماعنة
  { x1: -90, z1: -345, x2: -90, z2: 260, w: 11 },   // شارع كوبري الوحدة ومسجد الرحمن
  { x1: 20, z1: -345, x2: 20, z2: 432, w: 13 },     // شارع كوبري السماعنة وكوبري بحر البقر الرئيسي وصولاً للكورنيش
  { x1: 110, z1: -345, x2: 110, z2: 260, w: 11 },   // شارع كوبري المدارس والوحدة الصحية
  { x1: 164, z1: -260, x2: 164, z2: 6, w: 13 },     // شارع كوبري الحصنة
  { x1: -285, z1: -140, x2: -285, z2: 6, w: 10 },   // شارع كوبري الهندي
  // Central village cross-streets
  { x1: 20, z1: -34, x2: 164, z2: -34, w: 11 },
  { x1: 20, z1: -130, x2: 164, z2: -130, w: 11 },
  { x1: -1450, z1: 140, x2: 1450, z2: 140, w: 11 }, // طريق الأحياء القبلي الأوسط الممدود
  // Extended N-S neighborhood avenues crossing all 3 waterways & outer rings
  ...[-1450, -1100, -960, -780, -550, -420, 420, 550, 780, 960, 1100, 1450].map((x) => ({
    x1: x,
    z1: -345,
    x2: x,
    z2: 365,
    w: 11,
  })),
  // East-West streets woven right between front and back house rows across the expanded village!
  { x1: -1680, z1: 56, x2: -242, z2: 56, w: 10 },
  { x1: 218, z1: 56, x2: 1680, z2: 56, w: 10 },
  { x1: -1680, z1: -66, x2: -242, z2: -66, w: 10 },
  { x1: 218, z1: -66, x2: 1680, z2: -66, w: 10 },
  { x1: -1450, z1: 200, x2: 1450, z2: 200, w: 10 },
  { x1: -1450, z1: -205, x2: 1450, z2: -205, w: 10 },
  // Outer village ring roads & far northern/southern avenues
  { x1: -1480, z1: 260, x2: 1480, z2: 260, w: 14 },
  { x1: -1480, z1: -260, x2: 1480, z2: -260, w: 14 },
  { x1: -1460, z1: 365, x2: 1460, z2: 365, w: 12 },
  { x1: -1460, z1: -345, x2: 1460, z2: -345, w: 12 },
  // Paved Coastal Corniche Boulevard & wide connector roads ("طريق الكورنيش وشاطئ السماعنة")
  { x1: -760, z1: 428, x2: 760, z2: 428, w: 16 },
  { x1: -420, z1: 365, x2: -420, z2: 432, w: 12 },
  { x1: 420, z1: 365, x2: 420, z2: 432, w: 12 },
  // Narrow connecting side streets & alleys ("أزقة وشوارع جانبية") weaving between house blocks
  { x1: -234, z1: 56, x2: -234, z2: 140, w: 7.5 },
  { x1: -345, z1: 0, x2: -345, z2: 140, w: 8 },
  { x1: -660, z1: 0, x2: -660, z2: 140, w: 8 },
  { x1: -660, z1: -345, x2: -660, z2: -66, w: 8 },
  { x1: 310, z1: 0, x2: 310, z2: 140, w: 8 },
  { x1: 310, z1: -345, x2: 310, z2: -66, w: 8 },
  { x1: 660, z1: 0, x2: 660, z2: 140, w: 8 },
  { x1: 660, z1: -345, x2: 660, z2: -66, w: 8 },
  { x1: -1450, z1: 112, x2: -545, z2: 112, w: 7.5 },
  { x1: -468, z1: 112, x2: -234, z2: 112, w: 7.5 },
  { x1: 218, z1: 112, x2: 1450, z2: 112, w: 7.5 },
  { x1: -1450, z1: -126, x2: -242, z2: -126, w: 7.5 },
  { x1: 218, z1: -126, x2: 1450, z2: -126, w: 7.5 },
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
  stuckTime: number;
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
  const marketShoppers: MarketShopper[] = [];
  const mosqueWalkers: MosqueWalker[] = [];
  const mosqueWorshippers: MosqueWorshipper[] = [];
  const farmWorkers: FarmWorker[] = [];
  const pitchMatches: PitchMatch[] = [];
  const trafficSignals: TrafficSignal[] = [];
  interface ResidentSpot {
    x: number;
    y: number;
    z: number;
    yaw: number;
    pose: 'sit' | 'stand';
    hasChair: boolean;
    hasTable: boolean;
    hasTea: boolean;
    isTracksuit: boolean;
    shirtHex: number;
    pantsHex: number;
    skinHex: number;
    hairHex: number;
    chairHex: number;
    phase: number;
    talkSpeed: number;
  }
  const residentSpots: ResidentSpot[] = [];
  let livingUpdateFn: ((dt: number, px: number, pz: number) => void) | null = null;
  let innerRoomMatHouse: THREE.MeshStandardMaterial | null = null;
  let innerRoomMatMosque: THREE.MeshStandardMaterial | null = null;
  let signalClock = 0;
  let asphaltMat: THREE.MeshStandardMaterial | null = null;
  const seaVessels: Array<{
    root: THREE.Group;
    x: number;
    z: number;
    dir: number;
    speed: number;
    phase: number;
    bobAmp: number;
    rollAmp: number;
    limitX: number;
  }> = [];
  let seaFoamMesh: THREE.Mesh | null = null;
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

  function drawWindowSilhouette(g: CanvasRenderingContext2D, ox: number, variant: number, isEmissive: boolean) {
    if (isEmissive) {
      // Warm glowing interior room behind glass
      const gr = g.createLinearGradient(ox + 34, 20, ox + 34, 90);
      gr.addColorStop(0, variant === 0 ? '#ffd77a' : '#ffbf5e');
      gr.addColorStop(1, variant === 0 ? '#e88b2a' : '#c96f1e');
      g.fillStyle = gr;
      g.fillRect(ox + 38, 24, 52, 62);
    } else {
      // Daylight tinted warm room glass
      const gr = g.createLinearGradient(ox + 34, 20, ox + 34, 90);
      gr.addColorStop(0, variant === 0 ? '#9cc2d4' : '#b7ab8e');
      gr.addColorStop(1, variant === 0 ? '#6e8c9c' : '#8a724d');
      g.fillStyle = gr;
      g.fillRect(ox + 38, 24, 52, 62);
    }

    // Subtle curtain drapes on window edges
    g.fillStyle = isEmissive ? 'rgba(90, 35, 12, 0.42)' : 'rgba(40, 28, 20, 0.28)';
    g.fillRect(ox + 38, 24, 8, 62);
    g.fillRect(ox + 82, 24, 8, 62);

    // Lifelike human silhouette sitting or standing inside the room!
    g.fillStyle = isEmissive ? 'rgba(32, 18, 10, 0.78)' : 'rgba(24, 28, 34, 0.42)';
    if (variant === 0) {
      // Standing person looking near the window
      g.beginPath();
      g.arc(ox + 56, 46, 6.5, 0, Math.PI * 2);
      g.fill();
      g.fillRect(ox + 48, 54, 16, 32);
    } else {
      // Seated person at a table inside the room
      g.beginPath();
      g.arc(ox + 68, 54, 6, 0, Math.PI * 2);
      g.fill();
      g.fillRect(ox + 60, 61, 16, 25);
      // Warm table lamp glow silhouette
      g.fillRect(ox + 44, 69, 14, 17);
    }

    // Window center mullion crossbar
    g.fillStyle = isEmissive ? '#22150c' : '#2b3a46';
    g.fillRect(ox + 62, 24, 4, 62);
    g.fillRect(ox + 38, 53, 52, 3);
  }

  function facadeCanvas(wall: string, style: string) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = wall;
    g.fillRect(0, 0, 256, 128);
    if (style === 'brick') {
      g.fillStyle = 'rgba(255,244,230,0.22)';
      for (let row = 0; row < 128; row += 16) {
        g.fillRect(0, row, 256, 2);
        const shift = (row / 16) % 2 === 0 ? 0 : 16;
        for (let col = shift; col < 256; col += 32) {
          g.fillRect(col, row, 2, 16);
        }
      }
      g.fillStyle = 'rgba(0,0,0,0.08)';
      for (let row = 4; row < 128; row += 16) {
        g.fillRect((row * 7) % 190, row, 24, 9);
      }
    }
    for (let i = 0; i < 360; i++) {
      g.fillStyle = 'rgba(0,0,0,' + (Math.random() * 0.055).toFixed(3) + ')';
      g.fillRect(Math.random() * 256, Math.random() * 128, 2 + Math.random() * 4, 2 + Math.random() * 4);
    }
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(0, 122, 256, 6);

    [0, 128].forEach((ox, idx) => {
      if (style === 'shutter') {
        g.fillStyle = '#3d2f22';
        g.fillRect(ox + 30, 20, 68, 74);
        drawWindowSilhouette(g, ox, idx, false);
        g.fillStyle = '#2d7a64';
        g.fillRect(ox + 20, 22, 14, 70);
        g.fillRect(ox + 94, 22, 14, 70);
      } else if (style === 'balcony') {
        g.fillStyle = '#2b3a46';
        g.fillRect(ox + 34, 18, 60, 70);
        drawWindowSilhouette(g, ox, idx, false);
        g.fillStyle = '#262b30';
        g.fillRect(ox + 20, 92, 88, 5);
        for (let x = 22; x < 108; x += 8) g.fillRect(ox + x, 92, 2, 22);
      } else if (style === 'arch') {
        g.fillStyle = '#1f6f5c';
        g.beginPath();
        g.moveTo(ox + 40, 102);
        g.lineTo(ox + 40, 52);
        g.arc(ox + 64, 52, 24, Math.PI, 0);
        g.lineTo(ox + 88, 102);
        g.closePath();
        g.fill();
        g.strokeStyle = '#d8c88a';
        g.lineWidth = 4;
        g.stroke();
        drawWindowSilhouette(g, ox, idx, false);
      } else if (style === 'brick') {
        g.fillStyle = '#e8dfd1';
        g.fillRect(ox + 32, 18, 64, 72);
        g.fillStyle = '#243442';
        g.fillRect(ox + 36, 22, 56, 64);
        drawWindowSilhouette(g, ox, idx, false);
      } else {
        g.fillStyle = '#2b3a46';
        g.fillRect(ox + 36, 22, 56, 64);
        drawWindowSilhouette(g, ox, idx, false);
      }
    });
    return c;
  }

  function facadeEmissiveCanvas(style: string) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = '#000000';
    g.fillRect(0, 0, 256, 128);
    // Tile 2 windows: first bright warm room with standing silhouette, second cozy amber room with seated silhouette
    [0, 128].forEach((ox, idx) => {
      if (style === 'arch' && idx === 1) {
        // Keep a few secondary arch windows softly dim for natural realism
        g.fillStyle = '#5a3a18';
        g.fillRect(ox + 40, 30, 48, 56);
        return;
      }
      drawWindowSilhouette(g, ox, idx, true);
    });
    return c;
  }

  const baseFacade = new Map<string, THREE.CanvasTexture>();
  const baseFacadeEmissive = new Map<string, THREE.CanvasTexture>();
  const facadeCache = new Map<string, THREE.CanvasTexture>();
  const facadeEmissiveCache = new Map<string, THREE.CanvasTexture>();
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
  function facadeEmissiveTex(style: string, rx: number, ry: number) {
    rx = Math.max(1, Math.round(rx));
    ry = Math.max(1, Math.round(ry));
    const key = style + rx + 'x' + ry;
    let t = facadeEmissiveCache.get(key);
    if (t) return t;
    let b = baseFacadeEmissive.get(style);
    if (!b) {
      b = new THREE.CanvasTexture(facadeEmissiveCanvas(style));
      b.colorSpace = THREE.SRGBColorSpace;
      b.anisotropy = 4;
      b.wrapS = b.wrapT = THREE.RepeatWrapping;
      baseFacadeEmissive.set(style, b);
    }
    t = b.clone();
    t.needsUpdate = true;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    facadeEmissiveCache.set(key, t);
    return t;
  }
  function facadeMat(wall: string, style: string, rx: number, ry: number) {
    rx = Math.max(1, Math.round(rx / 2));
    ry = Math.max(1, Math.round(ry));
    const key = wall + '|' + style + '|' + rx + 'x' + ry;
    let m = facadeMatCache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        map: facadeTex(wall, style, rx, ry),
        emissive: new THREE.Color(0xffb84d),
        emissiveMap: facadeEmissiveTex(style, rx, ry),
        emissiveIntensity: 0.3,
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
    if (x > 177 - m && x < 215 + m && z > 11 - m && z < 39 + m) return false;
    if (z > 416 - m) return false; // Keep random village foliage off the Corniche, beach & sea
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
    '#e6d5b8', // warm limestone beige
    '#d9c19c', // desert beige
    '#cbb48c', // sandstone beige
    '#f4df9d', // light sunlit yellow
    '#edd07d', // warm ochre yellow
    '#b5543a', // classic Egyptian red brick
    '#c86b4b', // terracotta brick
    '#9e442f', // deep clay brick
    '#f5f2eb', // clean chalk white
    '#eae4d8', // warm off-white
    '#c3c7ca', // cool plaster grey
    '#aeb4b9', // stone grey
    '#c7ddd2', // soft sage mint
  ];
  const STYLES = ['win', 'shutter', 'balcony', 'brick', 'arch'];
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
    if (!innerRoomMatMosque) {
      innerRoomMatMosque = new THREE.MeshStandardMaterial({
        color: 0xf5ecd6,
        emissive: new THREE.Color(0xffb84d),
        emissiveIntensity: 0.12,
        roughness: 0.85,
      });
    }
    if (!innerRoomMatHouse) {
      innerRoomMatHouse = new THREE.MeshStandardMaterial({
        color: 0xe9dec8,
        emissive: new THREE.Color(0xffb84d),
        emissiveIntensity: 0.12,
        roughness: 0.85,
      });
    }
    const innerMat = o.isMosque ? innerRoomMatMosque : innerRoomMatHouse;
    const roofM = mat(0x8d8a84, { roughness: 0.92 });

    // Helper to convert building-local coordinates to world space for InstancedMesh resident placement
    const cosR = Math.cos(F.ry);
    const sinR = Math.sin(F.ry);
    const toWorldXZ = (lx: number, lz: number): [number, number] => [
      cx + lx * cosR + lz * sinR,
      cz - lx * sinR + lz * cosR,
    ];
    const addSpot = (
      lx: number,
      ly: number,
      lz: number,
      localYaw: number,
      pose: 'sit' | 'stand',
      hasChair: boolean,
      hasTable: boolean,
      hasTea: boolean,
      guardRoad = false
    ) => {
      if (residentSpots.length >= 460) return;
      const [wx, wz] = toWorldXZ(lx, lz);
      if (guardRoad && roadHit(wx, wz, 1.35)) return;
      const isTrk = pose === 'sit' ? R() < 0.42 : R() < 0.35;
      const shirtPool = [0x124734, 0x182b49, 0xf2ece0, 0x3b5998, 0x7a5a3a, 0x8e3b46, 0x2a4d69];
      const skinPool = [0xe0ac82, 0xc68a5e, 0xa9714a, 0xefc7a0];
      const shirtHex = isTrk ? (R() < 0.55 ? 0x124734 : 0x182b49) : shirtPool[Math.floor(R() * shirtPool.length)];
      residentSpots.push({
        x: wx,
        y: ly,
        z: wz,
        yaw: F.ry + localYaw,
        pose,
        hasChair,
        hasTable,
        hasTea,
        isTracksuit: isTrk,
        shirtHex,
        pantsHex: isTrk ? shirtHex : R() < 0.5 ? 0x25303d : 0x4a3f35,
        skinHex: skinPool[Math.floor(R() * skinPool.length)],
        hairHex: 0x191410,
        chairHex: R() < 0.5 ? 0x7c512f : 0x1f4e78,
        phase: R() * Math.PI * 2,
        talkSpeed: 1.5 + R() * 1.4,
      });
    };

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

    // Interior furnishings + Instanced human activity inside shops, cafes & homes!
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
      // Shopkeeper standing behind the counter facing customers
      addSpot(0, 0.04, -fd * 0.12 - 0.64, 0, 'stand', false, false, false);
      if (fw >= 7.5 && Math.abs(Math.round(cx + cz)) % 2 === 0) {
        addSpot(fw * 0.19, 0.04, fd * 0.12, Math.PI - 0.35, 'stand', false, false, false);
      }
      if (o.shop[0].includes('قهوة')) {
        // Sidewalk Baladi cafe chairs & tables right outside the coffee shop
        addSpot(-wingX * 0.72, 0.04, fd / 2 + 1.35, 0.35, 'sit', true, true, true, true);
        addSpot(wingX * 0.72, 0.04, fd / 2 + 1.35, -0.35, 'sit', true, false, true, true);
      }
    } else {
      // House interior seating sofa & low table
      box(Math.min(2.6, fw * 0.42), 0.55, 0.78, mat(0x7c362e), 0, 0.28, backZ + 0.75, bg, false);
      box(1.1, 0.35, 0.7, mat(0x6b4423), 0, 0.18, backZ + 1.85, bg, false);
      if (!o.special && Math.abs(Math.round(cx * 7 + cz)) % 2 === 0) {
        // Family sitting inside the warmly lit living room
        addSpot(-0.52, 0.04, backZ + 1.02, 0.18, 'sit', false, false, true);
        addSpot(0.52, 0.04, backZ + 1.02, -0.18, 'sit', false, false, false);
      }
      // Front porch / mastaba chair beside the front doorway on residential streets
      if (!o.special && Math.abs(Math.round(cx * 5 + cz * 3)) % 2 === 0) {
        const sideSign = Math.round(cx) % 2 === 0 ? 1 : -1;
        const pxLocal = sideSign * Math.min(fw * 0.36, wingX);
        addSpot(pxLocal, 0.04, fd / 2 + 0.75, -sideSign * 0.22, 'sit', true, true, true, true);
      }
    }

    // 3. Upper Stories (Floors >= 2) + 3D Projecting Egyptian Balconies & Rooftop Details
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

      // 3D Upper-Floor Projecting Balconies ("بلكونات") on residential fronts + Seated Residents!
      if (!o.isMosque && (o.style === 'balcony' || (!o.special && Math.abs(Math.round(cx * 3 + cz)) % 3 === 0))) {
        const balcW = Math.min(fw * 0.62, 5.2);
        const slabMat = mat(0xd8d3c8, { roughness: 0.85 });
        const railMat = mat(0x282d33, { metalness: 0.45, roughness: 0.4 });
        const startFl = o.shop ? 2 : 1;
        for (let fl = startFl; fl < floors; fl++) {
          const by = fl * gfH + 0.08;
          const bz = fd / 2 + 0.44;
          box(balcW, 0.16, 0.9, slabMat, 0, by, bz, bg, false);
          box(balcW, 0.08, 0.08, railMat, 0, by + 0.85, bz + 0.4, bg, false);
          box(0.08, 0.85, 0.9, railMat, -balcW / 2 + 0.04, by + 0.42, bz, bg, false);
          box(0.08, 0.85, 0.9, railMat, balcW / 2 - 0.04, by + 0.42, bz, bg, false);
          // Populate balcony chairs with neighbors chatting and drinking tea
          if (balcW >= 3.2 && fl === startFl) {
            addSpot(-0.82, by + 0.08, bz - 0.06, 0.28, 'sit', true, true, true);
            addSpot(0.82, by + 0.08, bz - 0.06, -0.28, 'sit', true, false, true);
          } else if (fl === startFl || Math.abs(Math.round(cx + fl)) % 2 === 0) {
            addSpot(0, by + 0.08, bz - 0.06, 0.06, 'sit', true, false, true);
          }
        }
      }
    }
    box(fw + 0.4, 0.22, fd + 0.4, mat(0x9c9a94, { roughness: 0.9 }), 0, totalH + 0.1, 0, bg, false);

    if (!o.special) {
      // Rooftop parapet trim for architectural character
      if (R() < 0.68) {
        const paraMat = mat(0x88847c, { roughness: 0.92 });
        box(fw + 0.36, 0.48, 0.18, paraMat, 0, totalH + 0.34, fd / 2 + 0.11, bg, false);
        box(fw + 0.36, 0.48, 0.18, paraMat, 0, totalH + 0.34, -fd / 2 - 0.11, bg, false);
      }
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
    const gray = mat(0x3a3f45, { metalness: 0.8, roughness: 0.3 });
    const pillarH = h + 4.2; // High clearance so signs never obstruct road or vehicles
    box(0.3, pillarH, 0.3, gray, -px, pillarH / 2, 0, g);
    box(0.3, pillarH, 0.3, gray, px, pillarH / 2, 0, g);
    const b = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      textMat(lines, 512, Math.round((512 * h) / w), bg, fg, '#ffffff')
    );
    b.position.set(0, h / 2 + 4.2, 0.2);
    g.add(b);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(0x282c32));
    back.position.set(0, h / 2 + 4.2, 0.12);
    back.rotation.y = Math.PI;
    g.add(back);
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    addObs(x + -px * c, z - -px * s, 0.6, 0.6);
    addObs(x + px * c, z - px * s, 0.6, 0.6);
  }

  function officialEgyptianSign(
    x: number,
    z: number,
    ry: number,
    headline: string,
    subline: string,
    w = 9.2,
    h = 3.2
  ) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    scene.add(g);

    const steel = mat(0x28303a, { metalness: 0.75, roughness: 0.28 });
    const baseConcrete = mat(0xcbd2d9, { roughness: 0.85 });
    const px = w / 2 - 0.8;
    const clearH = 3.6;
    // Sidewalk concrete plinth bases
    box(0.85, 0.35, 0.85, baseConcrete, -px, 0.18, 0, g);
    box(0.85, 0.35, 0.85, baseConcrete, px, 0.18, 0, g);
    box(0.28, clearH + h, 0.28, steel, -px, (clearH + h) / 2, 0, g);
    box(0.28, clearH + h, 0.28, steel, px, (clearH + h) / 2, 0, g);

    // Official canvas artwork with Egyptian Tricolor Ribbon (Red / White + Eagle Seal / Black)
    const cw = 768;
    const ch = Math.round((cw * h) / w);
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const cg = canvas.getContext('2d')!;
    cg.fillStyle = '#0c4a2e';
    cg.fillRect(0, 0, cw, ch);

    // Top Egyptian tricolor band
    const bandH = Math.round(ch * 0.17);
    const stripeH = Math.round(bandH / 3);
    cg.fillStyle = '#ce1126';
    cg.fillRect(0, 0, cw, stripeH);
    cg.fillStyle = '#ffffff';
    cg.fillRect(0, stripeH, cw, stripeH);
    cg.fillStyle = '#111827';
    cg.fillRect(0, stripeH * 2, cw, bandH - stripeH * 2);
    // Gold eagle crest dot in center white band
    cg.fillStyle = '#d4af37';
    cg.beginPath();
    cg.arc(cw / 2, stripeH * 1.5, Math.max(5, stripeH * 0.36), 0, Math.PI * 2);
    cg.fill();

    // Gold official border
    cg.strokeStyle = '#e5b842';
    cg.lineWidth = 8;
    cg.strokeRect(4, bandH + 4, cw - 8, ch - bandH - 8);

    cg.textAlign = 'center';
    cg.textBaseline = 'middle';
    try {
      cg.direction = 'rtl';
    } catch {
      // ignore
    }
    const bodyY = bandH + (ch - bandH) * 0.42;
    cg.fillStyle = '#ffd858';
    cg.font = `900 ${Math.round(ch * 0.26)}px ${FONT}`;
    cg.fillText(headline, cw / 2, bodyY);

    cg.fillStyle = '#ffffff';
    cg.font = `700 ${Math.round(ch * 0.16)}px ${FONT}`;
    cg.fillText(subline, cw / 2, bandH + (ch - bandH) * 0.77);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const faceMat = new THREE.MeshBasicMaterial({ map: tex });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
    front.position.set(0, clearH + h / 2, 0.2);
    g.add(front);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
    back.position.set(0, clearH + h / 2, -0.2);
    back.rotation.y = Math.PI;
    g.add(back);

    const c = Math.cos(ry);
    const s = Math.sin(ry);
    addObs(x + -px * c, z - -px * s, 0.85, 0.85);
    addObs(x + px * c, z - px * s, 0.85, 0.85);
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
    beard: new THREE.CylinderGeometry(0.156, 0.125, 0.135, 10, 1, false, -Math.PI * 0.44, Math.PI * 0.88),
    chinBeard: new THREE.BoxGeometry(0.13, 0.055, 0.075),
    hijab: new THREE.CylinderGeometry(0.165, 0.21, 0.32, 10),
    leg: new THREE.CylinderGeometry(0.075, 0.065, 0.66, 8),
    shoe: new THREE.BoxGeometry(0.145, 0.095, 0.235),
    arm: new THREE.CylinderGeometry(0.058, 0.048, 0.48, 8),
    hand: new THREE.SphereGeometry(0.055, 8, 6),
    eye: new THREE.SphereGeometry(0.022, 6, 4),
    zipper: new THREE.BoxGeometry(0.032, 0.56, 0.03),
    chestBand: new THREE.BoxGeometry(0.36, 0.055, 0.39),
    armStripe: new THREE.BoxGeometry(0.024, 0.44, 0.045),
    legStripe: new THREE.BoxGeometry(0.024, 0.62, 0.045),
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
      shoeColor?: number;
      tracksuit?: boolean;
      beard?: boolean;
      bag?: boolean;
      hoe?: boolean;
      shadow?: boolean;
    }
  ): PersonRig {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const isGalabiya = rng() < (opts?.galabiyaP ?? 0.42);
    const isHijab = !isGalabiya && rng() < (opts?.hijabP ?? 0.26);
    const isTracksuit = !isGalabiya && !isHijab && (opts?.tracksuit || rng() < 0.38);
    const hasBeard = !isHijab && (opts?.beard || (!isGalabiya && rng() < 0.45));

    const robes = [0xf5efe0, 0x3b5998, 0x7a5a3a, 0x124734, 0x8e3b46, 0x4b5563, 0xd4a373, 0x1f3a5c, 0x2a4d69];
    const trackColors = [0x124734, 0x182b49, 0x262930, 0x5c1d24, 0x1a4d3a];
    const skins = [0xe0ac82, 0xc68a5e, 0xa9714a, 0xefc7a0];
    const clothCol =
      opts?.robeColor ??
      (isTracksuit ? trackColors[Math.floor(rng() * trackColors.length)] : robes[Math.floor(rng() * robes.length)]);
    const skinCol = opts?.skinColor ?? skins[Math.floor(rng() * skins.length)];
    const shirtMat = mat(clothCol);
    const skinMat = mat(skinCol);
    const pantsMat = mat(isTracksuit ? clothCol : rng() < 0.5 ? 0x25303d : 0x4a3f35);
    const shoeMat = mat(opts?.shoeColor ?? (isTracksuit ? 0xf3f5f7 : 0x1f2226));
    const stripeMat = mat(0xf4f6f8, { roughness: 0.45 });
    const headCoverMat = mat(
      opts?.headColor ??
        (isHijab
          ? [0x8c2f39, 0xf3f4f6, 0x1e40af, 0x166534, 0x6b21a8][Math.floor(rng() * 5)]
          : isGalabiya
            ? [0xfafafa, 0xd8cdb8, 0x1e1e1e][Math.floor(rng() * 3)]
            : 0x191410)
    );
    const eyeMat = mat(0x151515);
    const beardMat = mat(0x181310);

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
      if (isTracksuit) {
        const band = new THREE.Mesh(personGeo.chestBand, stripeMat);
        band.position.set(0, 1.24, 0.02);
        body.add(band);
        const zip = new THREE.Mesh(personGeo.zipper, stripeMat);
        zip.position.set(0, 1.04, 0.22);
        body.add(zip);
      }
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
      if (hasBeard) {
        const beard = new THREE.Mesh(personGeo.beard, beardMat);
        beard.position.set(0, 1.47, 0.008);
        const chin = new THREE.Mesh(personGeo.chinBeard, beardMat);
        chin.position.set(0, 1.43, 0.115);
        body.add(beard, chin);
      }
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
      if (isTracksuit) {
        const ls = new THREE.Mesh(personGeo.legStripe, stripeMat);
        ls.position.set(side * 0.068, -0.33, 0);
        leg.add(ls);
      }
      body.add(leg);
      legs.push(leg);

      const arm = new THREE.Group();
      arm.position.set(side * 0.24, 1.3, 0);
      const am = new THREE.Mesh(personGeo.arm, shirtMat);
      am.position.y = -0.22;
      const hm = new THREE.Mesh(personGeo.hand, skinMat);
      hm.position.y = -0.46;
      arm.add(am, hm);
      if (isTracksuit) {
        const as = new THREE.Mesh(personGeo.armStripe, stripeMat);
        as.position.set(side * 0.048, -0.22, 0);
        arm.add(as);
      }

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
      // Instanced seated villagers chatting and drinking tea on sidewalk bench
      [-0.68, 0.68].forEach((dx, idx) => {
        if (residentSpots.length >= 460) return;
        const sh = R() < 0.5 ? 0x124734 : 0x3b5998;
        residentSpots.push({
          x: x + dx,
          y: 0.16,
          z,
          yaw: Math.PI + (idx === 0 ? 0.25 : -0.25),
          pose: 'sit',
          hasChair: false,
          hasTable: idx === 0,
          hasTea: true,
          isTracksuit: sh === 0x124734,
          shirtHex: sh,
          pantsHex: sh === 0x124734 ? sh : 0x25303d,
          skinHex: 0xc68a5e,
          hairHex: 0x191410,
          chairHex: 0x7c512f,
          phase: R() * Math.PI * 2,
          talkSpeed: 1.7 + R(),
        });
      });
    };

    // Street-side Baladi Cafe seating clusters ("مقاهي بلدية") along village sidewalks & plazas
    [
      { cx: 140, cz: -20.5, yaw: 0 },
      { cx: -35, cz: 134.5, yaw: Math.PI },
      { cx: -248, cz: 13.8, yaw: Math.PI },
      { cx: 78, cz: 13.8, yaw: Math.PI },
      { cx: -102, cz: 46, yaw: Math.PI / 2 },
    ].forEach((cafe) => {
      if (!freeObs(cafe.cx, cafe.cz, 2.2) || roadHit(cafe.cx, cafe.cz, 1.8)) return;
      const cc = Math.cos(cafe.yaw);
      const ss = Math.sin(cafe.yaw);
      [-1.05, 1.05].forEach((lx, idx) => {
        if (residentSpots.length >= 460) return;
        const rx = cafe.cx + lx * cc;
        const rz = cafe.cz - lx * ss;
        const sh = idx === 0 ? 0x124734 : rpick([0x182b49, 0x7a5a3a, 0xf2ece0, 0x3b5998]);
        residentSpots.push({
          x: rx,
          y: 0.04,
          z: rz,
          yaw: cafe.yaw + (lx > 0 ? -Math.PI / 2.2 : Math.PI / 2.2),
          pose: 'sit',
          hasChair: true,
          hasTable: idx === 0,
          hasTea: true,
          isTracksuit: sh === 0x124734 || sh === 0x182b49,
          shirtHex: sh,
          pantsHex: sh === 0x124734 || sh === 0x182b49 ? sh : 0x25303d,
          skinHex: rpick([0xe0ac82, 0xc68a5e, 0xa9714a]),
          hairHex: 0x191410,
          chairHex: 0x7c512f,
          phase: R() * Math.PI * 2,
          talkSpeed: 1.6 + R() * 1.1,
        });
      });
      addObs(cafe.cx, cafe.cz, 2.6, 1.2);
    });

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
      [-1660, -245],
      [220, 1660],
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
          // Row facing z=56 South side (deep houses in front of alleys & orchards)
          if (R() < 0.86) {
            placeBuilding(cx + rr(-1.5, 1.5), 69, rr(10, 14), 11, 'N', { shopP: 0.22 });
          }
          // Cozy alley-facing homes flanking z=112
          if (Math.abs(cx) > 250 && R() < 0.72) {
            placeBuilding(cx + rr(-1.5, 1.5), 98, rr(10, 13), 10, 'S', { shopP: 0.18 });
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
        if (R() < 0.84) {
          placeBuilding(cx + rr(-1.5, 1.5), -79, rr(10, 14), 11, 'S', { shopP: 0.18 });
        }
        if (Math.abs(cx) > 250 && R() < 0.72) {
          placeBuilding(cx + rr(-1.5, 1.5), -110, rr(10, 13), 10, 'S', { shopP: 0.16 });
        }
        x += w + rr(2.5, 6);
      }
    });

    // 2. Bustling neighborhoods along extended West & East side avenues (front & back of houses!)
    const outerSideXs = [-1450, -1100, -960, -780, -550, -420, 420, 550, 780, 960, 1100, 1450];
    outerSideXs.forEach((x) => {
      for (let z = 28; z < 350; z += 19) {
        if (
          Math.abs(z - 56) < 12 ||
          Math.abs(z - 112) < 11 ||
          Math.abs(z - 140) < 13 ||
          Math.abs(z - 165) < 13 ||
          Math.abs(z - 200) < 12 ||
          Math.abs(z - 260) < 14 ||
          Math.abs(z - BAHR_Z) < 16
        )
          continue;
        [-1, 1].forEach((side) => {
          const w = rr(11, 15);
          const d = rr(10, 13);
          placeBuilding(x + side * (11 + w / 2), z, w, d, side > 0 ? 'W' : 'E', { shopP: 0.3 });
          if (R() < 0.68) {
            placeBuilding(x + side * (30 + w / 2), z + rr(-2, 2), rr(11, 14), rr(10, 13), side > 0 ? 'E' : 'W', {
              shopP: 0.15,
            });
          }
        });
      }
      for (let z = -34; z > -330; z -= 19) {
        if (
          Math.abs(z + 66) < 12 ||
          Math.abs(z + 126) < 11 ||
          Math.abs(z - RAIL_Z) < 16 ||
          Math.abs(z + 205) < 12 ||
          Math.abs(z + 260) < 14
        )
          continue;
        [-1, 1].forEach((side) => {
          const w = rr(11, 15);
          const d = rr(10, 13);
          placeBuilding(x + side * (11 + w / 2), z, w, d, side > 0 ? 'W' : 'E', { shopP: 0.28 });
          if (R() < 0.64) {
            placeBuilding(x + side * (30 + w / 2), z + rr(-2, 2), rr(10, 14), rr(10, 12), side > 0 ? 'E' : 'W', {
              shopP: 0.12,
            });
          }
        });
      }
    });

    // 3. Dense houses lining BOTH sides of z=140, z=200, z=260, z=365, z=-205, z=-260, z=-345!
    const allNsCrossX = [-1450, -1100, -960, -780, -660, -550, -420, -152, -90, 20, 110, 310, 420, 550, 660, 780, 960, 1100, 1450];
    for (let x = -1420; x < 1420; x += 21) {
      if (allNsCrossX.some((rx) => Math.abs(x - rx) < 16)) continue;
      if (Math.abs(x) > 220 && R() < 0.78) {
        placeBuilding(x, 126, rr(10, 14), 10, 'S', { shopP: 0.24 });
        placeBuilding(x + 3, 152, rr(10, 14), 9, 'N', { shopP: 0.2 });
      }
      placeBuilding(x, 184, rr(11, 14), 11, 'S', { shopP: 0.22 });
      placeBuilding(x + 3, 217, rr(11, 14), 11, 'N', { shopP: 0.2 });
      placeBuilding(x, 243, rr(11, 14), 10, 'S', { shopP: 0.25 });
      placeBuilding(x + 4, 276, rr(12, 15), 10, 'N', { shopP: 0.22 });
      if (R() < 0.65) {
        placeBuilding(x, 349, rr(11, 14), 10, 'S', { shopP: 0.2 });
        placeBuilding(x + 3, 381, rr(11, 14), 10, 'N', { shopP: 0.16 });
      }
    }
    for (let x = -1420; x < 1420; x += 22) {
      if ([...allNsCrossX, 164].some((rx) => Math.abs(x - rx) < 16)) continue;
      placeBuilding(x, -184, rr(11, 14), 10, 'S', { shopP: 0.22 });
      placeBuilding(x + 3, -222, rr(11, 14), 10, 'N', { shopP: 0.18 });
      placeBuilding(x, -242, rr(11, 14), 10, 'N', { shopP: 0.22 });
      placeBuilding(x + 4, -279, rr(12, 15), 11, 'S', { shopP: 0.2 });
      if (R() < 0.65) {
        placeBuilding(x, -329, rr(11, 14), 10, 'S', { shopP: 0.18 });
        placeBuilding(x + 3, -361, rr(11, 14), 10, 'N', { shopP: 0.14 });
      }
    }

    // Also fill central north blocks (x=-195..0 north of canal along شارع كوبري العمدة & الوحدة)
    for (let z = -34; z > -134; z -= 18) {
      [-1, 1].forEach((side) => {
        placeBuilding(-152 + side * 14, z, 11, 10, side > 0 ? 'W' : 'E', { shopP: 0.28 });
        placeBuilding(-90 + side * 14, z, 11, 10, side > 0 ? 'W' : 'E', { shopP: 0.26 });
      });
    }

    // Neighborhood street arch banners bearing "السماعنة"
    signBoard(-1450, 14, 0, ['بوابة السماعنة الغربية', 'قرية السماعنة'], 8.2, 1.9, '#14532d', '#ffd54a');
    signBoard(-1100, 14, 0, ['حي الفلاحين — السماعنة'], 7.8, 1.8, '#1f6fb5', '#ffffff');
    signBoard(-152, 12, 0, ['شارع كوبري العمدة', 'السماعنة'], 7.6, 1.8, '#14532d', '#ffd54a');
    signBoard(-550, 14, 0, ['حي سوق الجبانة', 'السماعنة'], 7.6, 1.8, '#1f6fb5', '#ffffff');
    signBoard(550, -14, Math.PI, ['حي شرق السماعنة'], 7.6, 1.8, '#1f6fb5', '#ffffff');
    signBoard(420, 14, 0, ['شارع أبو شبانة — السماعنة'], 7.8, 1.8, '#28485a', '#ffd54a');
    signBoard(1100, 14, 0, ['عزبة النخيل — السماعنة'], 7.8, 1.8, '#14532d', '#ffd54a');
    signBoard(1450, -14, Math.PI, ['بوابة السماعنة الشرقية', 'طريق فاقوس'], 8.2, 1.9, '#1f6fb5', '#ffffff');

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
      [-1180, 175],
      [1180, -175],
      [-1360, -98],
      [1360, 98],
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
    groundTex.repeat.set(470, 175);
    groundTex.anisotropy = 8;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(5600, 2046),
      new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.94, metalness: 0.02 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, -577);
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
    const allNsRoadsForCrop = [
      -1450, -1100, -960, -780, -660, -550, -420, -345, -285, -234, -152, -90, 20, 110, 164, 310, 420, 550, 660, 780,
      960, 1100, 1450,
    ];
    for (let z0 = -510; z0 < 510; z0 += 28) {
      for (let x0 = -1740; x0 < 1740; x0 += 38) {
        const w = rr(31, 36);
        const d = rr(22, 25);
        const cx = x0 + 19 + rr(-1.2, 1.2);
        const cz = z0 + 14 + rr(-1.2, 1.2);
        const inVillage = cx + w / 2 > -215 && cx - w / 2 < 205 && cz + d / 2 > -55 && cz - d / 2 < 170;
        const onMain = cz + d / 2 > -14 && cz - d / 2 < 14;
        const nearExpRoad =
          Math.abs(cz - 365) < 15 ||
          Math.abs(cz + 345) < 15 ||
          Math.abs(cz - 260) < 16 ||
          Math.abs(cz + 260) < 16 ||
          Math.abs(cz - 200) < 13 ||
          Math.abs(cz + 205) < 13 ||
          Math.abs(cz - 140) < 13 ||
          Math.abs(cz - 112) < 10 ||
          Math.abs(cz + 126) < 10 ||
          (Math.abs(cx) > 220 && (Math.abs(cz - 56) < 13 || Math.abs(cz + 66) < 13)) ||
          allNsRoadsForCrop.some((rx) => Math.abs(cx - rx) < 18);
        if (
          inVillage ||
          onMain ||
          nearExpRoad ||
          cz + d / 2 > 406 ||
          Math.abs(cz - RAIL_Z) < 14 ||
          Math.abs(cz + 16) < 15 ||
          Math.abs(cz - 165) < 12 ||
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
    ag.fillStyle = '#33373b';
    ag.fillRect(0, 0, 256, 256);
    const grain = mulberry32(8731);
    for (let i = 0; i < 8500; i++) {
      ag.fillStyle = grain() < 0.5 ? 'rgba(235,235,235,.07)' : 'rgba(0,0,0,.1)';
      ag.fillRect(grain() * 256, grain() * 256, 1.3, 1.3);
    }
    const asphaltTexture = new THREE.CanvasTexture(asphaltCanvas);
    asphaltTexture.colorSpace = THREE.SRGBColorSpace;
    asphaltTexture.wrapS = THREE.RepeatWrapping;
    asphaltTexture.wrapT = THREE.RepeatWrapping;
    asphaltTexture.repeat.set(120, 2);
    asphaltTexture.anisotropy = 8;
    const asph = new THREE.MeshStandardMaterial({
      map: asphaltTexture,
      roughness: 0.68,
      metalness: 0.08,
    });
    asphaltMat = asph;
    const shoul = mat(0x9a8a64, { roughness: 0.94 });
    const sidewalkMat = mat(0xb6b0a2, { roughness: 0.88 });
    const lineW = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const lineYellow = new THREE.MeshBasicMaterial({ color: 0xf5c518 });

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

    const ALL_SOUTH_JUNCTIONS = [
      ...SIDE_X,
      -1450, -1100, -960, -780, -660, -550, -420, -345, -285, -152, 310, 420, 550, 660, 780, 960, 1100, 1450,
    ];
    // Continuous yellow edge lines along both sides of the main village highway
    segs(-MAIN_ROAD_END, MAIN_ROAD_END, ALL_SOUTH_JUNCTIONS.map((s) => [s - 5.6, s + 5.6])).forEach((s) =>
      plane(s[1] - s[0], 0.18, lineYellow, (s[0] + s[1]) / 2, 0.062, 8.6)
    );
    segs(-MAIN_ROAD_END, MAIN_ROAD_END, BRIDGES.map((b) => [b.x - 5.6, b.x + 5.6])).forEach((s) =>
      plane(s[1] - s[0], 0.18, lineYellow, (s[0] + s[1]) / 2, 0.062, -8.6)
    );

    const dashH: Array<[number, number]> = [];
    const dashV: Array<[number, number]> = [];
    for (let x = -MAIN_ROAD_END + 8; x < MAIN_ROAD_END - 8; x += 8) {
      if (ALL_SOUTH_JUNCTIONS.some((s) => Math.abs(x - s) < 7)) continue;
      dashH.push([x, 0]);
    }
    for (let x = -MAIN_ROAD_END + 8; x < MAIN_ROAD_END - 8; x += 10) {
      if (ALL_SOUTH_JUNCTIONS.some((s) => Math.abs(x - s) < 8)) continue;
      dashH.push([x, 4.4]);
      dashH.push([x, -4.4]);
    }

    // Add continuous yellow side edge lines & dashed white centerlines on ALL secondary & ring roads
    roads.forEach((r, idx) => {
      if (idx === 0) return; // Main highway handled above
      const hor = r.z1 === r.z2;
      const edgeOff = r.w * 0.5 - 0.36;
      if (hor) {
        const xLo = Math.min(r.x1, r.x2);
        const xHi = Math.max(r.x1, r.x2);
        const gaps: Array<[number, number]> = [];
        roads.forEach((other) => {
          if (other.x1 !== other.x2) {
            const ozLo = Math.min(other.z1, other.z2);
            const ozHi = Math.max(other.z1, other.z2);
            if (r.z1 >= ozLo - 2 && r.z1 <= ozHi + 2 && other.x1 >= xLo - 1 && other.x1 <= xHi + 1) {
              gaps.push([other.x1 - other.w * 0.5 - 0.8, other.x1 + other.w * 0.5 + 0.8]);
            }
          }
        });
        const edgeSegs = segs(xLo + 1.5, xHi - 1.5, gaps);
        edgeSegs.forEach((s) => {
          if (s[1] - s[0] > 1.2) {
            plane(s[1] - s[0], 0.15, lineYellow, (s[0] + s[1]) / 2, 0.062 + idx * 0.002, r.z1 + edgeOff);
            plane(s[1] - s[0], 0.15, lineYellow, (s[0] + s[1]) / 2, 0.062 + idx * 0.002, r.z1 - edgeOff);
          }
        });
        for (let x = xLo + 6; x < xHi - 6; x += 8) {
          if (gaps.some((g) => x >= g[0] - 1.5 && x <= g[1] + 1.5)) continue;
          dashH.push([x, r.z1]);
        }
      } else {
        const zLo = Math.min(r.z1, r.z2);
        const zHi = Math.max(r.z1, r.z2);
        const gaps: Array<[number, number]> = [[RAIL_Z - 5, RAIL_Z + 5]];
        roads.forEach((other) => {
          if (other.z1 !== other.z2) {
            const oxLo = Math.min(other.x1, other.x2);
            const oxHi = Math.max(other.x1, other.x2);
            if (r.x1 >= oxLo - 2 && r.x1 <= oxHi + 2 && other.z1 >= zLo - 1 && other.z1 <= zHi + 1) {
              gaps.push([other.z1 - other.w * 0.5 - 0.8, other.z1 + other.w * 0.5 + 0.8]);
            }
          }
        });
        const edgeSegs = segs(zLo + 1.5, zHi - 1.5, gaps);
        edgeSegs.forEach((s) => {
          if (s[1] - s[0] > 1.2) {
            plane(0.15, s[1] - s[0], lineYellow, r.x1 + edgeOff, 0.062 + idx * 0.002, (s[0] + s[1]) / 2);
            plane(0.15, s[1] - s[0], lineYellow, r.x1 - edgeOff, 0.062 + idx * 0.002, (s[0] + s[1]) / 2);
          }
        });
        for (let z = zLo + 6; z < zHi - 6; z += 8) {
          if (gaps.some((g) => z >= g[0] - 1.5 && z <= g[1] + 1.5)) continue;
          dashV.push([r.x1, z]);
        }
      }
    });

    const dh = new THREE.InstancedMesh(new THREE.BoxGeometry(3.4, 0.02, 0.2), lineW, dashH.length);
    dashH.forEach((p, i) => {
      dm.position.set(p[0], 0.072, p[1]);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      dh.setMatrixAt(i, dm.matrix);
    });
    dh.computeBoundingSphere();
    scene.add(dh);

    const dv = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.02, 3.4), lineW, dashV.length);
    dashV.forEach((p, i) => {
      dm.position.set(p[0], 0.072, p[1]);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      dv.setMatrixAt(i, dm.matrix);
    });
    dv.computeBoundingSphere();
    scene.add(dv);

    // Wide white pedestrian zebra crosswalks at major village intersections
    const crosswalksEW: Array<[number, number]> = [];
    const crosswalksNS: Array<[number, number]> = [];
    const majorIntersections: Array<{ x: number; z: number; mainZ: boolean }> = [
      ...[-1450, -1100, -960, -780, -550, -420, -152, -90, 20, 110, 420, 550, 780, 960, 1100, 1450].map((x) => ({
        x,
        z: 0,
        mainZ: true,
      })),
      ...[-420, -152, 20, 110, 420, 960, 1100].map((x) => ({ x, z: 140, mainZ: false })),
      { x: 20, z: -34, mainZ: false },
      { x: 164, z: -34, mainZ: false },
      { x: 20, z: -130, mainZ: false },
      { x: 164, z: -130, mainZ: false },
    ];
    majorIntersections.forEach((ix) => {
      const halfRoadZ = ix.mainZ ? 8.2 : 4.8;
      const halfRoadX = 4.8;
      // Stripes across East & West approaches (bars aligned along X)
      for (const sideX of [-1, 1]) {
        const cx = ix.x + sideX * (halfRoadX + 2.0);
        for (let dz = -halfRoadZ + 1.0; dz <= halfRoadZ - 1.0; dz += 1.45) {
          crosswalksEW.push([cx, ix.z + dz]);
        }
      }
      // Stripes across North & South approaches (bars aligned along Z)
      for (const sideZ of [-1, 1]) {
        // Avoid painting over the canal on the North side of main road unless it's a bridge
        if (ix.mainZ && sideZ < 0 && BRIDGES.every((b) => Math.abs(b.x - ix.x) > 4)) continue;
        const cz = ix.z + sideZ * (halfRoadZ + 2.0);
        for (let dx = -halfRoadX + 1.0; dx <= halfRoadX - 1.0; dx += 1.45) {
          crosswalksNS.push([ix.x + dx, cz]);
        }
      }
    });
    if (crosswalksEW.length > 0) {
      const zebraEW = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, 0.022, 0.58), lineW, crosswalksEW.length);
      crosswalksEW.forEach((p, i) => {
        dm.position.set(p[0], 0.072, p[1]);
        dm.rotation.set(0, 0, 0);
        dm.updateMatrix();
        zebraEW.setMatrixAt(i, dm.matrix);
      });
      zebraEW.computeBoundingSphere();
      scene.add(zebraEW);
    }
    if (crosswalksNS.length > 0) {
      const zebraNS = new THREE.InstancedMesh(new THREE.BoxGeometry(0.58, 0.022, 2.3), lineW, crosswalksNS.length);
      crosswalksNS.forEach((p, i) => {
        dm.position.set(p[0], 0.072, p[1]);
        dm.rotation.set(0, 0, 0);
        dm.updateMatrix();
        zebraNS.setMatrixAt(i, dm.matrix);
      });
      zebraNS.computeBoundingSphere();
      scene.add(zebraNS);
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
    segs(
      -MAIN_ROAD_END,
      MAIN_ROAD_END,
      BRIDGES.map((b) => {
        const hw = b.x === 164 ? 6.4 : 4.3;
        return [b.x - hw, b.x + hw] as [number, number];
      })
    ).forEach(([left, right]) => addObs((left + right) / 2, -16, right - left, 6));

    const concrete = mat(0xc9c9c2);
    BRIDGES.forEach(({ x, name }) => {
      const isHosna = x === 164;
      const hw = isHosna ? 6.55 : 4.55;
      const label = textMat([name], 512, 92, isHosna ? '#14532d' : '#1f6fb5', '#ffffff', '#ffd54a');
      if (isHosna) {
        // Wide reinforced concrete bridge deck & stone abutment shoulders for كوبري الحصنة
        box(12.6, 0.14, 7.9, mat(0x2a2f36, { roughness: 0.72 }), x, 0.018, -16);
        box(13.8, 0.22, 8.2, concrete, x, 0.005, -16);
        [-13.0, -19.0].forEach((lz) => {
          poleList.push({ x: x - 6.75, z: lz, ry: -Math.PI / 2, dx: 1, dz: 0 });
          poleList.push({ x: x + 6.75, z: lz, ry: Math.PI / 2, dx: -1, dz: 0 });
        });
      }
      [-1, 1].forEach((side) => {
        const railX = x + side * hw;
        box(0.55, 0.98, 8.0, concrete, railX, 0.5, -16);
        box(0.75, 1.38, 0.75, concrete, railX, 0.7, -19.8);
        box(0.75, 1.38, 0.75, concrete, railX, 0.7, -12.2);
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.85), label);
        pl.position.set(x + side * (hw - 0.35), 0.65, -16);
        pl.rotation.y = (-side * Math.PI) / 2;
        scene.add(pl);
      });
      // Overhead Bridge Sign Arch so players immediately read bridge names while driving!
      signBoard(x + (isHosna ? 7.6 : 5.8), -11.4, 0, [name], 6.4, 1.45, '#14532d', '#ffd54a');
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

    // Famous "موقف كوبري الحصنة" Taxi & Microbus Terminal directly beside كوبري الحصنة (x=196, z=24)
    {
      const tx = 196;
      const tz = 24;
      const tw = 34;
      const td = 26;
      buildingFootprints.push({ x0: tx - tw / 2 - 1, x1: tx + tw / 2 + 1, z0: 10.5, z1: tz + td / 2 + 1 });

      // Tarmac plaza floor flush to Main Street (z=9..37)
      plane(tw, td + 2, mat(0x282d33, { roughness: 0.72 }), tx, 0.032, tz);
      plane(tw - 2, 4, mat(0x282d33, { roughness: 0.72 }), tx, 0.032, 10.5);
      // Concrete sidewalk aprons & yellow/black perimeter curbs (open on North entrance facing road)
      const curbGold = mat(0xf5c542, { roughness: 0.6 });
      const steelM = mat(0x2d3748, { metalness: 0.65, roughness: 0.35 });
      const canopyRoof = mat(0x14532d, { roughness: 0.55 });
      const trimGold = mat(0xffc928, { roughness: 0.4 });
      const lightStrip = new THREE.MeshBasicMaterial({ color: 0xffe49e });

      // Perimeter low curbs on West, East & South
      box(0.45, 0.24, td, curbGold, tx - tw / 2 + 0.25, 0.12, tz + 1);
      box(0.45, 0.24, td, curbGold, tx + tw / 2 - 0.25, 0.12, tz + 1);
      box(tw, 0.24, 0.45, curbGold, tx, 0.12, tz + td / 2 + 0.75);
      addObs(tx - tw / 2 + 0.25, tz + 1, 0.6, td);
      addObs(tx + tw / 2 - 0.25, tz + 1, 0.6, td);
      addObs(tx, tz + td / 2 + 0.75, tw, 0.6);

      // Painted yellow parking bay lines for microbuses & taxis
      [-14.5, -10.0, -5.5, 5.5, 10.0, 14.5].forEach((ox) => {
        plane(0.22, 6.4, curbGold, tx + ox, 0.04, 28.5);
      });
      plane(12, 0.22, curbGold, tx - 10.0, 0.04, 25.3);
      plane(10, 0.22, curbGold, tx + 10.0, 0.04, 25.3);

      // Main South Passenger Waiting Canopy (مظلة الانتظار الرئيسية)
      box(18, 0.22, 4.4, canopyRoof, tx - 1, 3.35, 33.8);
      box(18.3, 0.14, 4.6, trimGold, tx - 1, 3.22, 33.8);
      box(14, 0.08, 0.35, lightStrip, tx - 1, 3.16, 33.5);
      [-9, -3, 3, 7].forEach((px) => {
        box(0.28, 3.25, 0.28, steelM, tx + px, 1.62, 35.4);
        addObs(tx + px, 35.4, 0.45, 0.45);
      });
      // Concrete passenger waiting platform & benches under main canopy
      plane(18, 4.2, mat(0xb8afa0, { roughness: 0.85 }), tx - 1, 0.06, 33.8);
      [-5.5, 0, 5.2].forEach((bx) => {
        box(3.2, 0.14, 0.75, mat(0x7c512f), tx - 1 + bx, 0.48, 34.0);
        [-1.2, 1.2].forEach((lx) => box(0.16, 0.46, 0.6, steelM, tx - 1 + bx + lx, 0.23, 34.0));
      });

      // East Side Waiting Canopy
      box(4.0, 0.22, 9.6, canopyRoof, tx + 13.8, 3.2, 20.0);
      box(4.2, 0.14, 9.8, trimGold, tx + 13.8, 3.08, 20.0);
      box(0.32, 0.08, 7.5, lightStrip, tx + 13.4, 3.02, 20.0);
      [-3.8, 3.8].forEach((pz) => {
        box(0.24, 3.1, 0.24, steelM, tx + 15.2, 1.55, 20.0 + pz);
        addObs(tx + 15.2, 20.0 + pz, 0.4, 0.4);
      });
      plane(3.6, 9.4, mat(0xb8afa0, { roughness: 0.85 }), tx + 13.8, 0.06, 20.0);
      box(0.75, 0.14, 4.4, mat(0x7c512f), tx + 14.1, 0.48, 20.0);

      // Overhead Illuminated Terminal Portal Sign spanning entrance (cars pass effortlessly underneath)
      box(0.4, 6.2, 0.4, steelM, tx - 8.5, 3.1, 12.2);
      box(0.4, 6.2, 0.4, steelM, tx + 8.5, 3.1, 12.2);
      addObs(tx - 8.5, 12.2, 0.65, 0.65);
      addObs(tx + 8.5, 12.2, 0.65, 0.65);
      box(17.6, 1.85, 0.36, mat(0x0f291e), tx, 5.4, 12.2);
      const archFaceMat = textMat(
        ['موقف كوبري الحصنة', 'خط السماعنة / فاقوس'],
        1024,
        240,
        '#14532d',
        '#ffffff',
        '#ffd54a'
      );
      const archFront = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 1.7), archFaceMat);
      archFront.position.set(tx, 5.4, 12.01);
      archFront.rotation.y = Math.PI;
      scene.add(archFront);
      const archBack = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 1.7), archFaceMat);
      archBack.position.set(tx, 5.4, 12.39);
      scene.add(archBack);

      // Roadside iconic sign right near the bridge corner
      signBoard(tx - 13.5, 12.4, Math.PI, ['موقف كوبري الحصنة - خط السماعنة / فاقوس'], 8.6, 1.7, '#14532d', '#ffd54a');

      // Regularly Parked Microbuses & Taxis inside marked bays (central pickup zone remains wide open!)
      const terminalFleet: Array<{ type: VehicleType; x: number; z: number; ry: number }> = [
        { type: 'micro', x: tx - 12.2, z: 21.5, ry: Math.PI },
        { type: 'micro', x: tx - 12.2, z: 28.8, ry: Math.PI },
        { type: 'micro', x: tx - 7.7, z: 28.8, ry: Math.PI },
        { type: 'taxi', x: tx + 7.7, z: 28.8, ry: Math.PI },
        { type: 'taxi', x: tx + 12.2, z: 28.8, ry: Math.PI },
      ];
      terminalFleet.forEach((v) => {
        const m = buildAnyNpcModel(v.type);
        m.group.position.set(v.x, 0, v.z);
        m.group.rotation.y = v.ry;
        scene.add(m.group);
        parked.push(m.group);
        addObs(v.x, v.z, 2.0, v.type === 'micro' ? 5.2 : 4.5);
      });

      // Seated waiting passengers under the canopies (InstancedMesh residentSpots)
      [-6.5, -5.2, -1.2, 0.2, 4.0, 5.4].forEach((bx, idx) => {
        if (residentSpots.length >= 460) return;
        const sh = idx % 3 === 0 ? 0x124734 : rpick([0x182b49, 0xf2ece0, 0x3b5998, 0x7a5a3a]);
        residentSpots.push({
          x: tx - 1 + bx,
          y: 0.06,
          z: 33.7,
          yaw: Math.PI,
          pose: 'sit',
          hasChair: false,
          hasTable: false,
          hasTea: idx % 2 === 0,
          isTracksuit: sh === 0x124734 || sh === 0x182b49,
          shirtHex: sh,
          pantsHex: sh === 0x124734 || sh === 0x182b49 ? sh : 0x25303d,
          skinHex: rpick([0xe0ac82, 0xc68a5e, 0xa9714a]),
          hairHex: 0x191410,
          chairHex: 0x7c512f,
          phase: R() * Math.PI * 2,
          talkSpeed: 1.5 + R() * 1.1,
        });
      });

      // Standing passengers waiting along the terminal pickup curb with bags
      [
        [tx - 3.5, 16.5, Math.PI],
        [tx + 2.2, 16.2, Math.PI],
        [tx + 12.2, 18.8, -Math.PI / 2],
        [tx + 12.2, 22.0, -Math.PI / 2],
      ].forEach(([px, pz, yaw]) => {
        const rig = makeRealisticPerson(R, { galabiyaP: 0.35, hijabP: 0.35, bag: true, shadow: false });
        rig.root.position.set(px, 0, pz);
        rig.root.rotation.y = yaw;
        scene.add(rig.root);
        marketShoppers.push({
          ...rig,
          mode: 'buy',
          x0: px,
          z0: pz,
          x1: px,
          z1: pz,
          t: 0,
          dir: 1,
          speed: 0,
          phase: R() * Math.PI * 2,
          baseYaw: yaw,
          downTimer: 0,
          kx: px,
          ky: 0,
          kz: pz,
          vx: 0,
          vy: 0,
          vz: 0,
          fallYaw: yaw,
          fallSide: 1,
        });
      });

      // 4 Tall Terminal Floodlights for bright night visibility
      [
        { x: tx - 15.8, z: 13.5, ry: -Math.PI / 2, dx: 1, dz: 0 },
        { x: tx + 15.8, z: 13.5, ry: Math.PI / 2, dx: -1, dz: 0 },
        { x: tx - 15.8, z: 35.5, ry: -Math.PI / 2, dx: 1, dz: 0 },
        { x: tx + 15.8, z: 35.5, ry: Math.PI / 2, dx: -1, dz: 0 },
      ].forEach((lp) => poleList.push(lp));
    }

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

    // Road signs positioned strictly on sidewalks (z=14.5 / z=-14.5 / avenue shoulders) to keep roads 100% unobstructed
    officialEgyptianSign(-1435, 14.5, -Math.PI / 2, 'أهلاً بكم في السماعنة', 'تحيا مصر — البوابة الغربية لمركز فاقوس', 9.6, 3.4);
    officialEgyptianSign(-232, 14.5, -Math.PI / 2, 'أهلاً بكم في السماعنة', 'تحيا مصر — قرية السماعنة — مركز فاقوس', 9.4, 3.4);
    officialEgyptianSign(28, -23.5, 0, 'تحيا مصر', 'أهلاً بكم في السماعنة — بالعمل نبني الوطن', 8.8, 3.1);
    officialEgyptianSign(760, 14.5, Math.PI, 'تحيا مصر — السماعنة ترحب بكم', 'الشرقية — مركز فاقوس — قودوا بأمان', 9.2, 3.2);
    officialEgyptianSign(1435, 14.5, Math.PI / 2, 'أهلاً بكم في السماعنة', 'تحيا مصر — البوابة الشرقية لطريق فاقوس', 9.6, 3.4);
    officialEgyptianSign(28, 248, Math.PI, 'أهلاً بكم في السماعنة', 'تحيا مصر — طريق بحر البقر الدائري', 8.8, 3.1);
    signBoard(57.2, 14.5, Math.PI, ['أهلاً بكم في الشرقية', 'اشكر — السماعنة'], 5.2, 1.5, '#0e6b3b', '#ffd54a');
    signBoard(219, 14.5, -Math.PI / 2, ['طريق فاقوس', '↑'], 8, 3.2, '#0e6b3b', '#ffffff');

    // Giant Egyptian Highway Billboard (تحيا مصر — أهلاً بكم في السماعنة) strictly on the wide sidewalk
    const bbGroup = new THREE.Group();
    bbGroup.position.set(-110, 0, 15.2);
    bbGroup.rotation.y = Math.PI;
    scene.add(bbGroup);
    const bbPillars = mat(0x22262c, { metalness: 0.85, roughness: 0.25 });
    // Dual steel pillars (8.5m high clearance)
    box(0.5, 8.5, 0.5, bbPillars, -4.5, 4.25, 0, bbGroup);
    box(0.5, 8.5, 0.5, bbPillars, 4.5, 4.25, 0, bbGroup);
    box(10.8, 0.35, 0.5, bbPillars, 0, 5.8, 0, bbGroup);
    box(10.8, 0.35, 0.5, bbPillars, 0, 8.2, 0, bbGroup);
    // Large white billboard face
    const bbFaceGeo = new THREE.PlaneGeometry(10.5, 4.2);
    const bbMat = textMat(
      ['تحيا مصر', 'أهلاً بكم في قرية السماعنة — مركز فاقوس', 'تصميم: محمد السيد × محمد أيمن كليخة × محمد جونيور'],
      1024,
      410,
      '#ffffff',
      '#991b1b',
      '#d97706'
    );
    const bbMesh = new THREE.Mesh(bbFaceGeo, bbMat);
    bbMesh.position.set(0, 7.2, 0.3);
    bbGroup.add(bbMesh);
    const bbBack = new THREE.Mesh(bbFaceGeo, mat(0x181a1f));
    bbBack.position.set(0, 7.2, -0.3);
    bbBack.rotation.y = Math.PI;
    bbGroup.add(bbBack);
    // Spotlights on top of billboard
    [-3.8, 0, 3.8].forEach((lx) => {
      box(0.25, 0.25, 0.8, bbPillars, lx, 9.4, 0.4, bbGroup);
      box(0.3, 0.2, 0.15, mat(0xffebb0), lx, 9.4, 0.8, bbGroup);
    });
    addObs(-110, 15.2, 10.5, 1.2);

    // Wall tribute and credits on the sidewalk
    box(16, 3.2, 0.4, mat(0xe8dcc0), -60, 1.6, -14.5);
    box(16.4, 0.25, 0.7, mat(0xb9ad92), -60, 3.25, -14.5);
    addObs(-60, -14.5, 16.4, 0.7);
    const wallTxt = new THREE.Mesh(
      new THREE.PlaneGeometry(15, 2.5),
      textMat(['تصميم وتطوير', 'محمد السيد & محمد أيمن كليخة'], 1024, 256, '#efe4c8', '#b3261e', '#b3261e')
    );
    wallTxt.position.set(-60, 1.6, -14.28);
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
    smg.font = '800 110px ' + FONT;
    smg.lineWidth = 12;
    smg.strokeStyle = 'rgba(0,0,0,.6)';
    smg.strokeText('محمد السيد × محمد أيمن كليخة', 512, 135);
    smg.fillStyle = '#ffc928';
    smg.fillText('محمد السيد × محمد أيمن كليخة', 512, 135);
    const startMark = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 2.5),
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

    // Palms, Trees, Poles — Rich Egyptian foliage lining all highways, waterways, alleys & squares
    const addPalm = (x: number, z: number) => {
      if (freeObs(x, z, 0.6) && !inMarketBounds(x, z, 2) && !roadHit(x, z, 1.5)) {
        palmList.push({ x, z, h: rr(6.2, 10.2), s: rr(0.85, 1.24), r: R() * 6.28 });
        addObs(x, z, 0.9, 0.9);
      }
    };
    for (let x = -1720; x < 1720; x += rr(10, 15)) {
      if (BRIDGES.every((b) => Math.abs(x - b.x) > 8)) addPalm(x, -10.8);
      if (BRIDGES.every((b) => Math.abs(x - b.x) > 9)) addPalm(x, -21.6);
    }
    for (let x = -1700; x < 1700; x += rr(13, 19)) {
      if (DRAIN_BRIDGES.every((b) => Math.abs(x - b.x) > 8)) {
        addPalm(x, 161);
        addPalm(x + 5, 169.2);
      }
      if (BAHR_BRIDGES.every((b) => Math.abs(x - b.x) > 9)) {
        addPalm(x, BAHR_Z - 10.2);
        addPalm(x + 6, BAHR_Z + 10.2);
      }
    }
    for (let x = 216; x < 1740; x += rr(12, 17)) {
      if (!roadHit(x, 12.2, 0.8)) addPalm(x, 12.2);
      if (!roadHit(x + 5, -9.2, 0.8)) addPalm(x + 5, -9.2);
    }
    for (let x = -1740; x < -225; x += rr(12, 17)) {
      if (!roadHit(x, 12.2, 0.8)) addPalm(x, 12.2);
      if (!roadHit(x + 5, -9.2, 0.8)) addPalm(x + 5, -9.2);
    }
    for (let i = 0; i < 160; i++) {
      const cx = rr(-520, 520);
      const cz = rr(-260, 260);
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
        treeList.push({ x, z, h: rr(3.1, 4.5), s: rr(0.95, 1.44) });
        addObs(x, z, 0.85, 0.85);
      }
    };
    SIDE_X.forEach((sx) => {
      for (let z = 30; z < 136; z += rr(13, 18)) {
        addTree(sx - 5.3, z);
        addTree(sx + 5.3, z + rr(3, 8));
      }
    });
    [-1450, -1100, -960, -780, -550, -420, 420, 550, 780, 960, 1100, 1450].forEach((sx) => {
      for (let z = 24; z < 340; z += rr(18, 25)) {
        if (Math.abs(z - BAHR_Z) < 15) continue;
        addTree(sx - 7.8, z);
        addTree(sx + 7.8, z + 8);
      }
      for (let z = -34; z > -330; z -= rr(18, 25)) {
        if (Math.abs(z - RAIL_Z) < 12) continue;
        addTree(sx - 7.8, z);
        addTree(sx + 7.8, z - 8);
      }
    });
    for (let z = -50; z > -120; z -= rr(14, 19)) {
      addTree(14.7, z);
      addTree(25.3, z - 5);
      addTree(169.3, z);
    }

    // Lush Dense Trees Behind ALL Houses, Around Outer Rings & Across Nile Delta Orchards
    for (let x = -1720; x <= 1720; x += rr(10, 14)) {
      if (Math.abs(x) > 225) {
        addTree(x + rr(-2, 2), rr(80, 96));
        addTree(x + rr(-2, 2), rr(122, 132));
        addTree(x + rr(-2, 2), rr(-92, -110));
        addTree(x + rr(-2, 2), rr(-134, -142));
      }
      if (R() < 0.72) addTree(x + rr(-3, 3), rr(312, 344));
      if (R() < 0.72) addTree(x + rr(-3, 3), rr(-292, -328));
      if (R() < 0.65) addPalm(x + rr(-4, 4), rr(388, 412));
      if (R() < 0.65) addPalm(x + rr(-4, 4), rr(-372, -465));
    }
    // Additional dense shade tree & palm groves across the entire expanded map
    for (let i = 0; i < 740; i++) {
      const x = rr(-1740, 1740);
      const z = rr(-505, 412);
      if (Math.abs(z - BAHR_Z) > 12 && isFree(x, z, 2.0)) addTree(x, z);
    }
    for (let i = 0; i < 420; i++) {
      const x = rr(-1740, 1740);
      const z = rr(-505, 412);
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

    buildBeachAndCorniche();
    buildPalms();
    buildTrees();
    buildPoles();
    buildTrafficSignals();
    buildLivingResidents();
  }

  function buildBeachAndCorniche() {
    // 1. Procedural Warm Golden Sand Beach Texture ("الشاطئ الرملي الذهبي")
    const sandC = document.createElement('canvas');
    sandC.width = sandC.height = 256;
    const sg = sandC.getContext('2d')!;
    sg.fillStyle = '#e6c882';
    sg.fillRect(0, 0, 256, 256);
    const sRng = mulberry32(9917);
    for (let i = 0; i < 4800; i++) {
      const sx = sRng() * 256;
      const sy = sRng() * 256;
      sg.fillStyle =
        sRng() < 0.45
          ? 'rgba(255, 244, 206, 0.28)'
          : sRng() < 0.82
            ? 'rgba(205, 166, 94, 0.24)'
            : 'rgba(176, 138, 76, 0.16)';
      sg.fillRect(sx, sy, 2 + sRng() * 3, 1.5 + sRng() * 2);
    }
    const sandTex = new THREE.CanvasTexture(sandC);
    sandTex.colorSpace = THREE.SRGBColorSpace;
    sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping;
    sandTex.repeat.set(220, 12);
    sandTex.anisotropy = 8;
    const sandMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.94, metalness: 0.02 });

    // Dry golden beach apron (z = 436..482) + wet shore edge
    const beachApron = new THREE.Mesh(new THREE.PlaneGeometry(5600, 48), sandMat);
    beachApron.rotation.x = -Math.PI / 2;
    beachApron.position.set(0, 0.044, 460);
    beachApron.receiveShadow = true;
    scene.add(beachApron);

    const wetSand = new THREE.Mesh(
      new THREE.PlaneGeometry(5600, 7),
      mat(0xc29e5a, { roughness: 0.45, metalness: 0.08 })
    );
    wetSand.rotation.x = -Math.PI / 2;
    wetSand.position.set(0, 0.046, 480);
    wetSand.receiveShadow = true;
    scene.add(wetSand);

    // Underwater sandy slope (z = 482..518) + deep sea floor (z = 518..1860)
    const slopeGeo = new THREE.PlaneGeometry(5600, 36, 1, 8);
    slopeGeo.rotateX(-Math.PI / 2);
    const sPos = slopeGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const zLocal = sPos.getZ(i);
      const t = (zLocal + 18) / 36;
      sPos.setY(i, 0.044 - t * 1.48);
    }
    slopeGeo.computeVertexNormals();
    const slopeMesh = new THREE.Mesh(slopeGeo, sandMat);
    slopeMesh.position.set(0, 0, 500);
    slopeMesh.receiveShadow = true;
    scene.add(slopeMesh);

    const seaFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(5600, 1350),
      mat(0x0a4966, { roughness: 0.95 })
    );
    seaFloor.rotation.x = -Math.PI / 2;
    seaFloor.position.set(0, -1.44, 1193);
    scene.add(seaFloor);

    // 2. Massive Turquoise Sea Surface with Sun Shimmer & Gentle Waves ("البحر الكبير")
    const seaGradC = document.createElement('canvas');
    seaGradC.width = 64;
    seaGradC.height = 512;
    const wg = seaGradC.getContext('2d')!;
    const seaGrad = wg.createLinearGradient(0, 0, 0, 512);
    seaGrad.addColorStop(0.0, '#03578c');   // deep horizon azure
    seaGrad.addColorStop(0.55, '#027db5');  // open sea blue-teal
    seaGrad.addColorStop(0.86, '#0ea5c6');  // vibrant turquoise
    seaGrad.addColorStop(0.96, '#26d0ce');  // crystal coastal aquamarine
    seaGrad.addColorStop(1.0, '#5eead4');   // bright shallow surf edge
    wg.fillStyle = seaGrad;
    wg.fillRect(0, 0, 64, 512);
    const seaTex = new THREE.CanvasTexture(seaGradC);
    seaTex.colorSpace = THREE.SRGBColorSpace;
    seaTex.anisotropy = 4;

    const seaMat = new THREE.MeshPhysicalMaterial({
      map: seaTex,
      color: 0xffffff,
      roughness: 0.07,
      metalness: 0.24,
      clearcoat: 0.96,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.65,
      transparent: true,
      opacity: 0.9,
    });
    seaMat.onBeforeCompile = (shader) => {
      shader.uniforms.waterTime = windTime;
      shader.vertexShader =
        'uniform float waterTime;\n' +
        shader.vertexShader
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
      transformed.z += sin(position.x * 0.085 + waterTime * 1.4) * 0.14 + sin(position.y * 0.24 + position.x * 0.035 - waterTime * 1.9) * 0.095;`
          )
          .replace(
            '#include <beginnormal_vertex>',
            `#include <beginnormal_vertex>
      objectNormal = normalize(vec3(-0.015 * cos(position.x * 0.085 + waterTime * 1.4), -0.023 * cos(position.y * 0.24 + position.x * 0.035 - waterTime * 1.9), 1.0));`
          );
    };
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(5600, 1360, 140, 48), seaMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(0, 0.062, 1158); // Shoreline starts at z = 478 -> z = 1838
    ocean.receiveShadow = true;
    scene.add(ocean);

    // Animated shoreline wave surf foam ("رغوة الأمواج")
    const foamC = document.createElement('canvas');
    foamC.width = 512;
    foamC.height = 64;
    const fg = foamC.getContext('2d')!;
    const fGrad = fg.createLinearGradient(0, 0, 0, 64);
    fGrad.addColorStop(0, 'rgba(255,255,255,0)');
    fGrad.addColorStop(0.42, 'rgba(240,253,255,0.68)');
    fGrad.addColorStop(0.68, 'rgba(255,255,255,0.92)');
    fGrad.addColorStop(1, 'rgba(255,255,255,0)');
    fg.fillStyle = fGrad;
    fg.fillRect(0, 0, 512, 64);
    fg.fillStyle = 'rgba(255,255,255,0.55)';
    for (let x = 0; x < 512; x += 24) {
      fg.beginPath();
      fg.arc(x + 12, 34, 14, 0, Math.PI * 2);
      fg.fill();
    }
    const foamTex = new THREE.CanvasTexture(foamC);
    foamTex.wrapS = THREE.RepeatWrapping;
    foamTex.repeat.set(90, 1);
    seaFoamMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5600, 6.5),
      new THREE.MeshBasicMaterial({
        map: foamTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    seaFoamMesh.rotation.x = -Math.PI / 2;
    seaFoamMesh.position.set(0, 0.072, 479.5);
    scene.add(seaFoamMesh);

    // Prevent driving into deep sea while letting walkers/cars stop right at the surf edge (z=479)
    addObs(0, 487.5, 5600, 16);

    // 3. Paved Corniche Promenade ("ممشى الكورنيش") + Balustrade + Lamps + Palms
    const tileC = document.createElement('canvas');
    tileC.width = tileC.height = 128;
    const tg = tileC.getContext('2d')!;
    tg.fillStyle = '#d7ccba';
    tg.fillRect(0, 0, 128, 128);
    tg.strokeStyle = 'rgba(130, 114, 92, 0.35)';
    tg.lineWidth = 2;
    for (let y = 0; y < 128; y += 32) {
      for (let x = 0; x < 128; x += 32) {
        tg.fillStyle = (x / 32 + y / 32) % 2 === 0 ? '#dfd6c7' : '#cbbca4';
        tg.fillRect(x + 1, y + 1, 30, 30);
        tg.strokeRect(x, y, 32, 32);
      }
    }
    const tileTex = new THREE.CanvasTexture(tileC);
    tileTex.colorSpace = THREE.SRGBColorSpace;
    tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
    tileTex.repeat.set(320, 3);
    tileTex.anisotropy = 4;
    const promMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.85, metalness: 0.04 });
    const promenade = new THREE.Mesh(new THREE.BoxGeometry(1520, 0.16, 11.2), promMat);
    promenade.position.set(0, 0.08, 441.6);
    promenade.receiveShadow = true;
    scene.add(promenade);

    // Seaside low stone wall/parapet with frequent 10m pedestrian access openings down to the sand
    const wallMat = mat(0xe7dfd0, { roughness: 0.82 });
    const capMat = mat(0x9f8f76, { roughness: 0.78 });
    for (let x = -740; x <= 710; x += 50) {
      const segW = 38;
      const cx = x + segW / 2;
      box(segW, 0.62, 0.45, wallMat, cx, 0.44, 446.9);
      box(segW + 0.3, 0.12, 0.62, capMat, cx, 0.78, 446.9);
      addObs(cx, 446.9, segW, 0.55);
    }

    // Coastal palm trees & illuminated Corniche lamp posts
    for (let x = -740; x <= 740; x += 34) {
      if (Math.abs(x - 20) > 12 && Math.abs(x + 420) > 12 && Math.abs(x - 420) > 12) {
        palmList.push({ x, z: 418.4, h: rr(6.8, 9.4), s: rr(0.9, 1.18), r: R() * 6.28 });
        addObs(x, 418.4, 0.9, 0.9);
      }
      poleList.push({ x, z: 436.6, ry: 0, dx: 0, dz: 1 });
      if (x % 68 === 0 || Math.abs(x - 20) < 30) {
        poleList.push({ x: x + 10, z: 446.2, ry: Math.PI, dx: 0, dz: -1 });
      }
    }

    // Welcome Corniche Entrance Signs
    signBoard(20, 417.5, 0, ['كورنيش وشاطئ السماعنة', 'أهلاً بكم على شاطئ البحر'], 11.4, 2.3, '#0e7490', '#fef08a');
    signBoard(28, 358, 0, ['إلى كورنيش وشاطئ البحر ⬇'], 8.2, 1.8, '#0284c7', '#ffffff');

    // 4. Seaside Open-Air Cafeterias along the Corniche ("كافيتريات الكورنيش")
    const cafes = [
      { x: -460, name: 'كافيتريا شاطئ السماعنة', col: '#0284c7' },
      { x: -180, name: 'كافيه نسيم البحر', col: '#0d9488' },
      { x: 64, name: 'كافيتريا الكورنيش الرئيسي', col: '#d97706' },
      { x: 260, name: 'كازينو ومشروبات الشاطئ', col: '#dc2626' },
      { x: 465, name: 'استراحة بحر السماعنة', col: '#0284c7' },
    ];
    const woodMat = mat(0x784b2a, { roughness: 0.88 });
    const cafeFloorMat = mat(0xb89668, { roughness: 0.85 });
    const resSkins = [0xe8b48a, 0xd49b72, 0xc3855c, 0xf0c79e];
    const resShirts = [0xf8fafc, 0x38bdf8, 0xfbbf24, 0xfb7185, 0x34d399, 0x1e3a8a, 0xe11d48];
    const resPants = [0x1e293b, 0x334155, 0x475569, 0x78350f];
    const resHairs = [0x111111, 0x2a1b10, 0x4b3621];
    let resSeed = 8821;
    const nextRes = () => {
      resSeed = (resSeed * 1664525 + 1013904223) >>> 0;
      return resSeed / 4294967296;
    };

    cafes.forEach((cf) => {
      const cz = 441.5;
      box(14, 0.1, 7.6, cafeFloorMat, cf.x, 0.19, cz);
      [-6.5, 0, 6.5].forEach((dx) => {
        box(0.22, 3.1, 0.22, woodMat, cf.x + dx, 1.7, cz - 3.3);
        box(0.22, 3.1, 0.22, woodMat, cf.x + dx, 1.7, cz + 3.3);
      });
      const roof = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.14, 8.2), awningMat(cf.col));
      roof.position.set(cf.x, 3.32, cz);
      roof.rotation.x = 0.08;
      roof.castShadow = true;
      scene.add(roof);

      // Service counter + glowing Arabic signboard
      box(4.6, 1.05, 1.1, woodMat, cf.x - 3.8, 0.72, cz - 2.3);
      const sg = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, 1.0),
        textMat([cf.name], 512, 96, cf.col, '#ffffff', '#fef08a')
      );
      sg.position.set(cf.x, 3.9, cz - 3.7);
      sg.rotation.y = Math.PI;
      scene.add(sg);
      const sgSea = sg.clone();
      sgSea.position.set(cf.x, 3.9, cz + 3.7);
      sgSea.rotation.y = 0;
      scene.add(sgSea);
      addObs(cf.x - 3.8, cz - 2.3, 4.8, 1.3);

      // Seated cafe guests sipping tea
      [-0.5, 3.8].forEach((txOff, ti) => {
        const seatX = cf.x + txOff;
        const seatZ = cz + (ti % 2 === 0 ? 0.6 : -0.4);
        residentSpots.push({
          x: seatX,
          y: 0.24,
          z: seatZ,
          yaw: 0,
          pose: 'sit',
          hasChair: true,
          hasTable: true,
          hasTea: true,
          isTracksuit: false,
          shirtHex: resShirts[Math.floor(nextRes() * resShirts.length)],
          pantsHex: resPants[Math.floor(nextRes() * resPants.length)],
          skinHex: resSkins[Math.floor(nextRes() * resSkins.length)],
          hairHex: resHairs[Math.floor(nextRes() * resHairs.length)],
          chairHex: 0x0ea5e9,
          phase: nextRes() * 6.28,
          talkSpeed: 1.5 + nextRes(),
        });
      });
    });

    // 5. Colorful Beach Umbrellas & Lounge Chairs ("الشمسيات الملونة وكراسي الشاطئ")
    const umbrellaSpots: Array<{ x: number; z: number; col: number }> = [];
    const umbPalette = [0xef4444, 0x0284c7, 0xf59e0b, 0x10b981, 0xe11d48, 0x06b6d4, 0xf97316];
    for (let x = -660; x <= 660; x += 48) {
      umbrellaSpots.push({ x, z: 456.5, col: umbPalette[Math.abs(Math.round(x / 48)) % umbPalette.length] });
      umbrellaSpots.push({ x: x + 22, z: 468.5, col: umbPalette[(Math.abs(Math.round(x / 48)) + 3) % umbPalette.length] });
    }
    const uCount = umbrellaSpots.length;
    const poleGeo = new THREE.CylinderGeometry(0.055, 0.065, 2.75, 7);
    const canopyGeo = new THREE.ConeGeometry(2.35, 0.92, 8);
    const trimGeo = new THREE.CylinderGeometry(2.35, 2.38, 0.14, 8, 1, true);
    const chairFrameGeo = new THREE.BoxGeometry(0.72, 0.24, 1.72);
    const chairBackGeo = new THREE.BoxGeometry(0.72, 0.62, 0.14);
    const tableDiskGeo = new THREE.CylinderGeometry(0.32, 0.28, 0.44, 8);

    const poleInst = new THREE.InstancedMesh(poleGeo, mat(0x9a6b3d, { roughness: 0.78 }), uCount);
    const canopyInst = new THREE.InstancedMesh(
      canopyGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, side: THREE.DoubleSide }),
      uCount
    );
    const trimInst = new THREE.InstancedMesh(trimGeo, mat(0xf8fafc, { roughness: 0.65, side: THREE.DoubleSide }), uCount);
    const frameInst = new THREE.InstancedMesh(chairFrameGeo, mat(0xf8fafc, { roughness: 0.52 }), uCount * 2);
    const backInst = new THREE.InstancedMesh(chairBackGeo, mat(0x0ea5e9, { roughness: 0.6 }), uCount * 2);
    const tblInst = new THREE.InstancedMesh(tableDiskGeo, mat(0xf8fafc, { roughness: 0.6 }), uCount);

    const dm = new THREE.Object3D();
    const uCol = new THREE.Color();
    umbrellaSpots.forEach((u, i) => {
      dm.rotation.set(0, 0, 0);
      dm.position.set(u.x, 1.42, u.z);
      dm.updateMatrix();
      poleInst.setMatrixAt(i, dm.matrix);

      dm.position.set(u.x, 2.85, u.z);
      dm.rotation.set(0, (i * 0.4) % 6.28, 0);
      dm.updateMatrix();
      canopyInst.setMatrixAt(i, dm.matrix);
      canopyInst.setColorAt(i, uCol.setHex(u.col));

      dm.position.set(u.x, 2.34, u.z);
      dm.updateMatrix();
      trimInst.setMatrixAt(i, dm.matrix);

      dm.rotation.set(0, 0, 0);
      dm.position.set(u.x, 0.26, u.z);
      dm.updateMatrix();
      tblInst.setMatrixAt(i, dm.matrix);

      [-1.08, 1.08].forEach((dx, ci) => {
        const idx = i * 2 + ci;
        dm.rotation.set(0, 0, 0);
        dm.position.set(u.x + dx, 0.22, u.z + 0.15);
        dm.updateMatrix();
        frameInst.setMatrixAt(idx, dm.matrix);

        dm.rotation.set(-0.48, 0, 0);
        dm.position.set(u.x + dx, 0.5, u.z - 0.56);
        dm.updateMatrix();
        backInst.setMatrixAt(idx, dm.matrix);
      });

      // Add seated beachgoer under ~40% of umbrellas (InstancedMesh, zero extra draw calls!)
      if (i % 3 === 0) {
        residentSpots.push({
          x: u.x - 1.08,
          y: 0.044,
          z: u.z + 0.05,
          yaw: 0,
          pose: 'sit',
          hasChair: false,
          hasTable: false,
          hasTea: i % 6 === 0,
          isTracksuit: false,
          shirtHex: resShirts[Math.floor(nextRes() * resShirts.length)],
          pantsHex: resPants[Math.floor(nextRes() * resPants.length)],
          skinHex: resSkins[Math.floor(nextRes() * resSkins.length)],
          hairHex: resHairs[Math.floor(nextRes() * resHairs.length)],
          chairHex: 0xffffff,
          phase: nextRes() * 6.28,
          talkSpeed: 1.4 + nextRes(),
        });
      }
    });
    [poleInst, canopyInst, trimInst, frameInst, backInst, tblInst].forEach((inst) => {
      inst.computeBoundingSphere();
      scene.add(inst);
    });

    // 3 Wooden Lifeguard Watchtowers ("أبراج الإنقاذ")
    [-340, 20, 360].forEach((lx) => {
      const lz = 466;
      const whiteWood = mat(0xf8fafc, { roughness: 0.72 });
      const redRoof = mat(0xdc2626, { roughness: 0.65 });
      [
        [-1.1, -1.1],
        [1.1, -1.1],
        [-1.1, 1.1],
        [1.1, 1.1],
      ].forEach(([dx, dz]) => box(0.2, 3.2, 0.2, whiteWood, lx + dx, 1.6, lz + dz));
      box(2.8, 0.2, 2.8, woodMat, lx, 3.1, lz);
      box(2.8, 0.85, 0.14, whiteWood, lx, 3.55, lz + 1.3);
      box(0.14, 0.85, 2.8, whiteWood, lx - 1.3, 3.55, lz);
      box(0.14, 0.85, 2.8, whiteWood, lx + 1.3, 3.55, lz);
      const rCone = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.1, 4), redRoof);
      rCone.position.set(lx, 5.2, lz);
      rCone.rotation.y = Math.PI / 4;
      scene.add(rCone);
      [
        [-1.1, -1.1],
        [1.1, -1.1],
        [-1.1, 1.1],
        [1.1, 1.1],
      ].forEach(([dx, dz]) => box(0.14, 1.7, 0.14, whiteWood, lx + dx, 3.9, lz + dz));
      addObs(lx, lz, 2.9, 2.9);
    });

    // 6. Sailing Ships & Egyptian Fishing Boats ("السفن والمراكب في عرض البحر")
    const makeShip = (isCargo: boolean, accentHex: number, dir: number) => {
      const g = new THREE.Group();
      if (isCargo) {
        // Large offshore cargo / passenger ship
        box(32, 3.8, 7.6, mat(0x1e293b, { roughness: 0.6 }), 0, 1.5, 0, g);
        box(33.2, 0.9, 7.8, mat(0xb91c1c, { roughness: 0.65 }), 0, -0.35, 0, g);
        const bow = new THREE.Mesh(new THREE.ConeGeometry(3.8, 7.5, 4), mat(0x1e293b, { roughness: 0.6 }));
        bow.rotation.z = -Math.PI / 2;
        bow.rotation.x = Math.PI / 4;
        bow.position.set(19.5, 1.5, 0);
        g.add(bow);
        // White bridge superstructure + glowing cabin windows
        box(10, 4.2, 6.2, mat(0xf8fafc, { roughness: 0.5 }), -7.5, 5.4, 0, g);
        box(7.2, 2.4, 6.8, mat(0xe2e8f0, { roughness: 0.45 }), -7.0, 8.5, 0, g);
        box(
          6.8,
          0.9,
          7.0,
          new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.95 }),
          -7.0,
          8.7,
          0,
          g
        );
        // Smokestack funnel + containers on deck
        const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 4.2, 10), mat(accentHex));
        funnel.position.set(-10.5, 9.2, 0);
        g.add(funnel);
        box(5.6, 2.2, 2.4, mat(0x0284c7), 3.5, 4.4, -1.6, g);
        box(5.6, 2.2, 2.4, mat(0xd97706), 3.5, 4.4, 1.6, g);
        box(5.6, 2.2, 2.4, mat(0x16a34a), 9.6, 4.4, 0, g);
      } else {
        // Colorful Egyptian fishing boat / felucca ("مركب صيد وفلوكة")
        box(9.2, 1.3, 3.1, mat(0xf8fafc, { roughness: 0.65 }), 0, 0.55, 0, g);
        box(9.6, 0.45, 3.25, mat(accentHex, { roughness: 0.6 }), 0, 1.15, 0, g);
        const bow = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.8, 4), mat(accentHex));
        bow.rotation.z = -Math.PI / 2;
        bow.rotation.x = Math.PI / 4;
        bow.position.set(5.9, 0.72, 0);
        g.add(bow);
        // Wheelhouse / mast + lateen sail
        box(2.4, 1.8, 2.1, mat(0xe2e8f0), -1.8, 2.0, 0, g);
        box(
          1.9,
          0.6,
          2.2,
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.85 }),
          -1.8,
          2.3,
          0,
          g
        );
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 6.2, 7), woodMat);
        mast.position.set(1.2, 3.9, 0);
        g.add(mast);
        const sailShape = new THREE.Shape();
        sailShape.moveTo(0, 0);
        sailShape.lineTo(4.2, 0.7);
        sailShape.lineTo(0.3, 4.8);
        sailShape.closePath();
        const sail = new THREE.Mesh(
          new THREE.ShapeGeometry(sailShape),
          new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.82, side: THREE.DoubleSide })
        );
        sail.position.set(1.2, 2.0, 0.05);
        g.add(sail);
      }
      g.rotation.y = dir > 0 ? 0 : Math.PI;
      return g;
    };

    const vesselConfigs = [
      { isCargo: true, x: -650, z: 625, dir: 1, speed: 4.2, col: 0xdc2626 },
      { isCargo: true, x: 420, z: 710, dir: -1, speed: 3.6, col: 0x0284c7 },
      { isCargo: true, x: -180, z: 810, dir: 1, speed: 4.8, col: 0xd97706 },
      { isCargo: true, x: 760, z: 890, dir: -1, speed: 3.3, col: 0x15803d },
      { isCargo: false, x: -520, z: 518, dir: 1, speed: 2.8, col: 0x0284c7 },
      { isCargo: false, x: -160, z: 536, dir: -1, speed: 2.5, col: 0xdc2626 },
      { isCargo: false, x: 110, z: 512, dir: 1, speed: 3.1, col: 0x0d9488 },
      { isCargo: false, x: 360, z: 548, dir: -1, speed: 2.6, col: 0xd97706 },
      { isCargo: false, x: 640, z: 525, dir: 1, speed: 2.9, col: 0x2563eb },
      { isCargo: false, x: -780, z: 558, dir: 1, speed: 2.4, col: 0x16a34a },
      { isCargo: false, x: 40, z: 568, dir: -1, speed: 3.2, col: 0xe11d48 },
    ];
    vesselConfigs.forEach((v, idx) => {
      const root = makeShip(v.isCargo, v.col, v.dir);
      root.position.set(v.x, 0.08, v.z);
      scene.add(root);
      seaVessels.push({
        root,
        x: v.x,
        z: v.z,
        dir: v.dir,
        speed: v.speed,
        phase: idx * 1.1,
        bobAmp: v.isCargo ? 0.14 : 0.19,
        rollAmp: v.isCargo ? 0.024 : 0.055,
        limitX: 1280,
      });
    });

    // 7. Strolling Beachgoers & Promenade Visitors ("المصطافون والزوار")
    for (let x = -560; x <= 560; x += 70) {
      spawnMarketPerson('walk', x - 18, 441.2, x + 22, 443.4, Math.PI / 2);
      if (Math.abs(x) <= 440) {
        spawnMarketPerson('walk', x - 16, 473.5, x + 18, 475.5, -Math.PI / 2);
      }
    }
  }

  function buildLivingResidents() {
    if (!residentSpots.length) return;
    const N = residentSpots.length;

    const mergeParts = (parts: Array<{ geo: THREE.BufferGeometry; x: number; y: number; z: number }>) => {
      const baked = parts.map((p) => {
        const g = p.geo.clone();
        g.translate(p.x, p.y, p.z);
        return g;
      });
      return mergeGeometries(baked, false);
    };

    const chairGeo = mergeParts([
      { geo: new THREE.BoxGeometry(0.42, 0.05, 0.42), x: 0, y: 0.42, z: 0 },
      { geo: new THREE.BoxGeometry(0.42, 0.46, 0.05), x: 0, y: 0.66, z: -0.185 },
      { geo: new THREE.BoxGeometry(0.045, 0.42, 0.045), x: -0.17, y: 0.21, z: -0.17 },
      { geo: new THREE.BoxGeometry(0.045, 0.42, 0.045), x: 0.17, y: 0.21, z: -0.17 },
      { geo: new THREE.BoxGeometry(0.045, 0.42, 0.045), x: -0.17, y: 0.21, z: 0.17 },
      { geo: new THREE.BoxGeometry(0.045, 0.42, 0.045), x: 0.17, y: 0.21, z: 0.17 },
    ]);
    const tableGeo = mergeParts([
      { geo: new THREE.CylinderGeometry(0.32, 0.32, 0.045, 10), x: 0, y: 0.64, z: 0 },
      { geo: new THREE.CylinderGeometry(0.045, 0.055, 0.62, 7), x: 0, y: 0.31, z: 0 },
      { geo: new THREE.CylinderGeometry(0.2, 0.22, 0.03, 8), x: 0, y: 0.015, z: 0 },
    ]);
    const sitLegsGeo = mergeParts([
      { geo: new THREE.BoxGeometry(0.13, 0.12, 0.36), x: -0.1, y: 0.44, z: 0.16 },
      { geo: new THREE.BoxGeometry(0.13, 0.12, 0.36), x: 0.1, y: 0.44, z: 0.16 },
      { geo: new THREE.BoxGeometry(0.11, 0.38, 0.11), x: -0.1, y: 0.21, z: 0.31 },
      { geo: new THREE.BoxGeometry(0.11, 0.38, 0.11), x: 0.1, y: 0.21, z: 0.31 },
      { geo: new THREE.BoxGeometry(0.13, 0.08, 0.21), x: -0.1, y: 0.04, z: 0.35 },
      { geo: new THREE.BoxGeometry(0.13, 0.08, 0.21), x: 0.1, y: 0.04, z: 0.35 },
    ]);
    const standLegsGeo = mergeParts([
      { geo: new THREE.BoxGeometry(0.12, 0.66, 0.12), x: -0.1, y: 0.38, z: 0 },
      { geo: new THREE.BoxGeometry(0.12, 0.66, 0.12), x: 0.1, y: 0.38, z: 0 },
      { geo: new THREE.BoxGeometry(0.13, 0.08, 0.21), x: -0.1, y: 0.04, z: 0.03 },
      { geo: new THREE.BoxGeometry(0.13, 0.08, 0.21), x: 0.1, y: 0.04, z: 0.03 },
    ]);
    const torsoGeo = new THREE.CylinderGeometry(0.19, 0.22, 0.56, 8);
    const headGeo = new THREE.SphereGeometry(0.145, 9, 7);
    const hairGeo = new THREE.SphereGeometry(0.153, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.58);
    const armGeo = new THREE.CylinderGeometry(0.052, 0.044, 0.44, 7);
    armGeo.translate(0, -0.2, 0);
    const teaGeo = new THREE.CylinderGeometry(0.036, 0.028, 0.11, 7);

    const chairSpots = residentSpots.filter((s) => s.hasChair);
    const tableSpots = residentSpots.filter((s) => s.hasTable);
    const sitSpots = residentSpots.filter((s) => s.pose === 'sit');
    const standSpots = residentSpots.filter((s) => s.pose === 'stand');
    const teaSpots: Array<{ spotIdx: number; cupIdx: number }> = [];

    const stdMat = (opts?: THREE.MeshStandardMaterialParameters) =>
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.04, ...opts });

    const d = new THREE.Object3D();
    const col = new THREE.Color();

    if (chairSpots.length) {
      const chairInst = new THREE.InstancedMesh(chairGeo, stdMat({ roughness: 0.72 }), chairSpots.length);
      chairSpots.forEach((s, i) => {
        d.position.set(s.x, s.y, s.z);
        d.rotation.set(0, s.yaw, 0);
        d.scale.setScalar(1);
        d.updateMatrix();
        chairInst.setMatrixAt(i, d.matrix);
        chairInst.setColorAt(i, col.setHex(s.chairHex));
      });
      chairInst.computeBoundingSphere();
      scene.add(chairInst);
    }

    if (tableSpots.length) {
      const tableInst = new THREE.InstancedMesh(tableGeo, stdMat({ roughness: 0.65 }), tableSpots.length);
      tableSpots.forEach((s, i) => {
        const tx = s.x + Math.sin(s.yaw) * 0.55 + Math.cos(s.yaw) * 0.42;
        const tz = s.z + Math.cos(s.yaw) * 0.55 - Math.sin(s.yaw) * 0.42;
        d.position.set(tx, s.y, tz);
        d.rotation.set(0, s.yaw, 0);
        d.scale.setScalar(1);
        d.updateMatrix();
        tableInst.setMatrixAt(i, d.matrix);
        tableInst.setColorAt(i, col.setHex(0x8d5e37));
      });
      tableInst.computeBoundingSphere();
      scene.add(tableInst);
    }

    if (sitSpots.length) {
      const sitLegsInst = new THREE.InstancedMesh(sitLegsGeo, stdMat(), sitSpots.length);
      sitSpots.forEach((s, i) => {
        d.position.set(s.x, s.y, s.z);
        d.rotation.set(0, s.yaw, 0);
        d.scale.setScalar(1);
        d.updateMatrix();
        sitLegsInst.setMatrixAt(i, d.matrix);
        sitLegsInst.setColorAt(i, col.setHex(s.pantsHex));
      });
      sitLegsInst.computeBoundingSphere();
      scene.add(sitLegsInst);
    }

    if (standSpots.length) {
      const standLegsInst = new THREE.InstancedMesh(standLegsGeo, stdMat(), standSpots.length);
      standSpots.forEach((s, i) => {
        d.position.set(s.x, s.y, s.z);
        d.rotation.set(0, s.yaw, 0);
        d.scale.setScalar(1);
        d.updateMatrix();
        standLegsInst.setMatrixAt(i, d.matrix);
        standLegsInst.setColorAt(i, col.setHex(s.pantsHex));
      });
      standLegsInst.computeBoundingSphere();
      scene.add(standLegsInst);
    }

    const torsoInst = new THREE.InstancedMesh(torsoGeo, stdMat(), N);
    const headInst = new THREE.InstancedMesh(headGeo, stdMat({ roughness: 0.65 }), N);
    const hairInst = new THREE.InstancedMesh(hairGeo, stdMat({ roughness: 0.72 }), N);
    const armLInst = new THREE.InstancedMesh(armGeo, stdMat(), N);
    const armRInst = new THREE.InstancedMesh(armGeo, stdMat(), N);

    residentSpots.forEach((s, i) => {
      const sit = s.pose === 'sit';
      const torsoY = s.y + (sit ? 0.72 : 1.0);
      const headY = s.y + (sit ? 1.14 : 1.42);
      const armY = s.y + (sit ? 0.96 : 1.24);
      const cc = Math.cos(s.yaw);
      const ss = Math.sin(s.yaw);

      d.position.set(s.x, torsoY, s.z);
      d.rotation.set(0, s.yaw, 0);
      d.scale.setScalar(1);
      d.updateMatrix();
      torsoInst.setMatrixAt(i, d.matrix);
      torsoInst.setColorAt(i, col.setHex(s.shirtHex));

      d.position.set(s.x, headY, s.z);
      d.updateMatrix();
      headInst.setMatrixAt(i, d.matrix);
      headInst.setColorAt(i, col.setHex(s.skinHex));

      d.position.set(s.x, headY + 0.03, s.z);
      d.updateMatrix();
      hairInst.setMatrixAt(i, d.matrix);
      hairInst.setColorAt(i, col.setHex(s.hairHex));

      d.position.set(s.x - 0.23 * cc, armY, s.z + 0.23 * ss);
      d.rotation.set(sit ? -0.58 : -0.15, s.yaw, 0, 'YXZ');
      d.updateMatrix();
      armLInst.setMatrixAt(i, d.matrix);
      armLInst.setColorAt(i, col.setHex(s.shirtHex));

      d.position.set(s.x + 0.23 * cc, armY, s.z - 0.23 * ss);
      d.rotation.set(sit ? -0.68 : -0.15, s.yaw, 0, 'YXZ');
      d.updateMatrix();
      armRInst.setMatrixAt(i, d.matrix);
      armRInst.setColorAt(i, col.setHex(s.shirtHex));

      if (s.hasTea) {
        teaSpots.push({ spotIdx: i, cupIdx: teaSpots.length });
      }
    });

    let teaInst: THREE.InstancedMesh | null = null;
    if (teaSpots.length) {
      teaInst = new THREE.InstancedMesh(
        teaGeo,
        new THREE.MeshStandardMaterial({
          color: 0xc2591b,
          emissive: 0x3b1704,
          roughness: 0.2,
          metalness: 0.1,
        }),
        teaSpots.length
      );
      teaSpots.forEach(({ spotIdx, cupIdx }) => {
        const s = residentSpots[spotIdx];
        const sit = s.pose === 'sit';
        const armY = s.y + (sit ? 0.96 : 1.24);
        const cc = Math.cos(s.yaw);
        const ss = Math.sin(s.yaw);
        d.position.set(s.x + 0.23 * cc + ss * 0.26, armY - 0.3, s.z - 0.23 * ss + cc * 0.26);
        d.rotation.set(0, 0, 0);
        d.scale.setScalar(1);
        d.updateMatrix();
        teaInst!.setMatrixAt(cupIdx, d.matrix);
      });
      teaInst.computeBoundingSphere();
      scene.add(teaInst);
    }

    [torsoInst, headInst, hairInst, armLInst, armRInst].forEach((m) => {
      m.computeBoundingSphere();
      scene.add(m);
    });

    const spotToTea = new Int32Array(N).fill(-1);
    teaSpots.forEach(({ spotIdx, cupIdx }) => {
      spotToTea[spotIdx] = cupIdx;
    });

    let clock = 0;
    const dummy = new THREE.Object3D();
    const handLocal = new THREE.Vector3(0, -0.4, 0.03);
    const armQuat = new THREE.Quaternion();
    const armEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    const handWorld = new THREE.Vector3();

    livingUpdateFn = (dt: number, px: number, pz: number) => {
      clock += dt;
      let anyNear = false;
      let anyTea = false;

      for (let i = 0; i < N; i++) {
        const s = residentSpots[i];
        if (Math.abs(s.x - px) > 90 || Math.abs(s.z - pz) > 90) continue;
        anyNear = true;

        const sit = s.pose === 'sit';
        const headY = s.y + (sit ? 1.14 : 1.42);
        const armY = s.y + (sit ? 0.96 : 1.24);
        const cc = Math.cos(s.yaw);
        const ss = Math.sin(s.yaw);

        // Gentle conversational head turn & nod
        const turn = Math.sin(clock * s.talkSpeed + s.phase) * 0.22;
        const nod = Math.sin(clock * 2.2 + s.phase) * 0.07;
        dummy.position.set(s.x, headY, s.z);
        dummy.rotation.set(nod, s.yaw + turn, 0, 'YXZ');
        dummy.updateMatrix();
        headInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(s.x, headY + 0.03, s.z);
        dummy.updateMatrix();
        hairInst.setMatrixAt(i, dummy.matrix);

        // Left arm conversational hand gesture
        const gest = (sit ? -0.58 : -0.15) + Math.sin(clock * s.talkSpeed * 1.35 + s.phase) * 0.24;
        dummy.position.set(s.x - 0.23 * cc, armY, s.z + 0.23 * ss);
        dummy.rotation.set(gest, s.yaw, 0, 'YXZ');
        dummy.updateMatrix();
        armLInst.setMatrixAt(i, dummy.matrix);

        // Right arm tea-sipping wave + hand-held amber tea glass
        const sipWave = s.hasTea ? Math.pow(Math.max(0, Math.sin(clock * 0.55 + s.phase)), 6) : 0;
        const rAng = (sit ? -0.68 : -0.15) - sipWave * 0.72;
        const shX = s.x + 0.23 * cc;
        const shZ = s.z - 0.23 * ss;
        dummy.position.set(shX, armY, shZ);
        dummy.rotation.set(rAng, s.yaw, 0, 'YXZ');
        dummy.updateMatrix();
        armRInst.setMatrixAt(i, dummy.matrix);

        const cupIdx = spotToTea[i];
        if (teaInst && cupIdx >= 0) {
          anyTea = true;
          armEuler.set(rAng, s.yaw, 0, 'YXZ');
          armQuat.setFromEuler(armEuler);
          handWorld.copy(handLocal).applyQuaternion(armQuat);
          dummy.position.set(shX + handWorld.x, armY + handWorld.y, shZ + handWorld.z);
          dummy.rotation.set(0, s.yaw, 0);
          dummy.updateMatrix();
          teaInst.setMatrixAt(cupIdx, dummy.matrix);
        }
      }

      if (anyNear) {
        headInst.instanceMatrix.needsUpdate = true;
        hairInst.instanceMatrix.needsUpdate = true;
        armLInst.instanceMatrix.needsUpdate = true;
        armRInst.instanceMatrix.needsUpdate = true;
        if (teaInst && anyTea) teaInst.instanceMatrix.needsUpdate = true;
      }
    };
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
    const stopLineMat = mat(0xf1f5f9, { roughness: 0.85 });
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
    if (type === 'micro') return vehicleBuilder.buildMicro(0xf0ede6, rpick([0x174a8c, 0x9b2226, 0x166534]));
    if (type === 'moto') return vehicleBuilder.buildMoto();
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
      const cruise = type === 'mercedes' || type === 'gclass' ? rr(9.5, 13) : rr(7.5, 11);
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
        stuckTime: 0,
      });
    };

    // 1. Main highway traffic (strictly inside driving lanes, clear of parked cars & sidewalks)
    const mainCarsPerLane = 36;
    [1, -1].forEach((dir) => {
      for (let index = 0; index < mainCarsPerLane; index++) {
        const type = rpick<VehicleType>(pool);
        const x = -NPC_WRAP_X + (dir > 0 ? 37 : 20) + (index * NPC_LAP) / mainCarsPerLane + rr(-5, 5);
        const offset = index % 2 ? 2.2 : 5.0;
        const z = dir * offset;
        addNpcOnRoute(type, 'x', x, z, -NPC_WRAP_X, NPC_WRAP_X, dir, true, offset);
      }
    });

    // 2. Cars driving on streets BETWEEN THE HOUSES & across bridges (right-hand lane!)
    const nsHouseStreets: Array<{ x: number; min: number; max: number }> = [
      { x: -1450, min: -335, max: 355 },
      { x: -1100, min: -335, max: 355 },
      { x: -960, min: -335, max: 355 },
      { x: -780, min: -335, max: 355 },
      { x: -550, min: -335, max: 355 },
      { x: -420, min: -335, max: 355 },
      { x: -152, min: -335, max: 250 }, // شارع كوبري العمدة وسوق السماعنة
      { x: -90, min: -335, max: 250 },  // شارع كوبري الوحدة
      { x: 20, min: -335, max: 355 },   // شارع كوبري السماعنة وكوبري بحر البقر الرئيسي
      { x: 110, min: -335, max: 250 },  // شارع كوبري المدارس
      { x: 164, min: -244, max: -8 },   // شارع كوبري الحصنة
      { x: 420, min: -335, max: 355 },
      { x: 550, min: -335, max: 355 },
      { x: 780, min: -335, max: 355 },
      { x: 960, min: -335, max: 355 },
      { x: 1100, min: -335, max: 355 },
      { x: 1450, min: -335, max: 355 },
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
      { z: 56, min: -1620, max: -255 },
      { z: 56, min: 230, max: 1620 },
      { z: -66, min: -1620, max: -255 },
      { z: -66, min: 230, max: 1620 },
      { z: 140, min: -1420, max: 1420 },
      { z: 200, min: -1420, max: 1420 },
      { z: -205, min: -1420, max: 1420 },
      { z: 260, min: -1440, max: 1440 },
      { z: -260, min: -1440, max: 1440 },
      { z: 365, min: -1420, max: 1420 },
      { z: -345, min: -1420, max: 1420 },
      { z: 428, min: -720, max: 720 }, // طريق الكورنيش وشاطئ السماعنة
    ];
    ewHouseStreets.forEach((st) => {
      const span = Math.max(40, st.max - st.min - 70);
      const carCount = span > 1800 ? 4 : 3;
      for (let k = 0; k < carCount; k++) {
        const dir = k % 2 === 0 ? 1 : -1;
        const laneOffset = 2.1;
        const laneZ = st.z + dir * laneOffset;
        const x = st.min + 35 + ((k + 0.5) * span) / carCount + rr(-10, 10);
        addNpcOnRoute(rpick(pool), 'x', x, laneZ, st.min, st.max, dir, false, laneOffset);
      }
    });
    // Coastal taxi / microbus shuttle along طريق الكورنيش وصلة شارع كوبري السماعنة (x = 20)
    addNpcOnRoute('taxi', 'z', 20 - 2.1, 392, 355, 422, 1, false, 2.1);
    addNpcOnRoute('micro', 'z', 20 + 2.1, 412, 355, 422, -1, false, 2.1);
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
    const pool: VehicleType[] = ['taxi', 'mercedes', 'mercedes', 'gclass', 'peugeot', 'micro', 'tuk', 'moto'];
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
        [
          ...SIDE_X,
          -1450, -1100, -960, -780, -660, -550, -420, -345, -285, -152, 310, 420, 550, 660, 780, 960, 1100, 1450,
        ].some((s) => Math.abs(x - s) < 12) ||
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
    const junctions = [-1450, -1100, -960, -780, -660, -550, -420, -345, -285, -235, -152, ...SIDE_X, 205, 310, 420, 550, 660, 780, 960, 1100, 1450];
    junctions.slice(1).forEach((end, index) => {
      walkway(true, 10.25, junctions[index] + 6.5, end - 6.5, 22);
      walkway(true, -9.95, junctions[index] + 6.5, end - 6.5, 26);
    });
    // Sidewalk pedestrians along N-S village streets (asphalt width 11 -> +/-5.5, sidewalk +/-6.25)
    [-1100, -550, -420, -152, -90, 20, 110, 420, 550, 1100].forEach((sx) => {
      walkway(false, sx - 6.25, -250, 250, 26);
      walkway(false, sx + 6.25, -250, 250, 28);
    });
    // Sidewalks along E-W neighborhood cross streets (z=56, z=-66, z=140, z=200)
    walkway(true, 56 + 6.1, -1350, -255, 30);
    walkway(true, 56 + 6.1, 235, 1350, 30);
    walkway(true, -66 - 6.1, -1350, -255, 32);
    walkway(true, -66 - 6.1, 235, 1350, 32);
    walkway(true, 146.3, -950, 950, 25);
    walkway(true, 206.3, -950, 950, 30);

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
    updateLivingResidents: (dt: number, px: number, pz: number) => {
      if (livingUpdateFn) livingUpdateFn(dt, px, pz);
    },
    updateSeaAndBoats: (dt: number, px: number, pz: number) => {
      const t = windTime.value;
      if (seaFoamMesh) {
        seaFoamMesh.position.z = 479.3 + Math.sin(t * 1.45) * 1.35;
        const fMat = seaFoamMesh.material as THREE.MeshBasicMaterial;
        fMat.opacity = 0.52 + 0.32 * (0.5 + 0.5 * Math.sin(t * 1.45 + 0.6));
      }
      const nearCoast = pz > 180;
      for (let i = 0; i < seaVessels.length; i++) {
        const v = seaVessels[i];
        v.x += v.dir * v.speed * dt;
        if (v.x > v.limitX) v.x = -v.limitX;
        else if (v.x < -v.limitX) v.x = v.limitX;
        const vis = nearCoast && Math.abs(v.x - px) < 920;
        v.root.visible = vis;
        if (vis) {
          v.root.position.set(v.x, 0.08 + Math.sin(t * 1.55 + v.phase) * v.bobAmp, v.z);
          v.root.rotation.x = Math.sin(t * 1.35 + v.phase) * v.rollAmp;
          v.root.rotation.z = Math.cos(t * 1.15 + v.phase) * (v.rollAmp * 0.6);
        }
      }
    },
    setWindowGlow: (night: boolean, raining: boolean) => {
      const intensity = night ? 1.15 : raining ? 0.7 : 0.28;
      facadeMatCache.forEach((m) => {
        m.emissiveIntensity = intensity;
      });
      const roomInt = night ? 0.28 : raining ? 0.16 : 0.08;
      if (innerRoomMatHouse) innerRoomMatHouse.emissiveIntensity = roomInt;
      if (innerRoomMatMosque) innerRoomMatMosque.emissiveIntensity = roomInt * 1.15;
    },
    setWetAsphalt: (wet: boolean) => {
      if (!asphaltMat) return;
      asphaltMat.roughness = wet ? 0.18 : 0.68;
      asphaltMat.metalness = wet ? 0.36 : 0.08;
      asphaltMat.envMapIntensity = wet ? 1.55 : 1.0;
      asphaltMat.needsUpdate = true;
    },
  };
}
