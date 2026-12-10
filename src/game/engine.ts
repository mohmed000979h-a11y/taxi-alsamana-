import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gameAudio } from './audio';
import { RealisticMapRenderer, type MarkedLocation } from './mapRenderer';
import { egyptianRadio } from './radio';
import {
  FUEL_STATIONS,
  JOBS,
  LOCS,
  PLACES,
  validMission,
  validPlayer,
  validRoom,
  WEDDING_STOPS,
  weddingReward,
  WORLD,
  type PlaceDef,
} from './rules';
import { BRAKE_LIGHT, REAR_LIGHT, VEH, type BuiltVehicle, type VehicleType } from './vehicles';
import {
  BOUND_X,
  BOUND_Z,
  BRIDGES,
  MAIN_ROAD_END,
  MAIN_ROAD_LENGTH,
  mulberry32,
  RAIL_Z,
  SIDE_X,
  applyPrayerPose,
  createWorldManager,
  type CarImpactSensor,
  type MosqueInfo,
  type MovingCarSensor,
  type PersonRig,
} from './world';

export type GameScreenState = 'loading' | 'menu' | 'play' | 'pause' | 'map';

export interface HudSnapshot {
  screen: GameScreenState;
  curType: VehicleType;
  taxiColor: 'yellow' | 'white';
  mercedesColor: 'black' | 'silver' | 'white';
  isNight: boolean;
  muted: boolean;
  sfxVol: number;
  money: number;
  rides: number;
  speedKmh: number;
  missionState: 'wait' | 'toPickup' | 'toDest';
  missionTitle: string;
  missionSub: string;
  missionBubble: string;
  isDest: boolean;
  toastText: string;
  toastVisible: boolean;
  wedding: boolean;
  roomStatus: string;
  onlineHudText: string;
  onlineConnected: boolean;
  onlineMembers: Array<{ id: string; name: string }>;
  roomCode: string;
  selectedPin: MarkedLocation | null;
  mapZoom: number;
  playerX: number;
  playerZ: number;
  onFoot: boolean;
  nearVehicle: boolean;
  distToVehicle: number;
  fuel: number;
  nearGasStation: string | null;
  canPray: boolean;
  isPraying: boolean;
  mosqueName: string;
  mouseLocked: boolean;
  boosting: boolean;
  turboState: 'ready' | 'active' | 'cooldown';
  turboTimeLeft: number;
  turboCooldownLeft: number;
  emergencyFuelAvailable: boolean;
  isRaining: boolean;
  welcomeBannerVisible: boolean;
  cameraOrbited: boolean;
  waypointDist: number;
  waypointDirDeg: number;
  loadError: string | null;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const AR = (n: number) => Math.round(n).toLocaleString('ar-EG');
const angDiff = (t: number, c: number) => {
  let d = (t - c) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};
const gpick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

const PHRASES = [
  'السلام عليكم يا أسطى، ودّيني {d} لو سمحت',
  'يلا بينا على {d} بسرعة، أنا متأخر',
  'عايز أروح {d} يا ريّس، هدّي على نفسك شوية',
  '{d} لو سمحت، وبالراحة على المطبات',
  'على {d} يا باشا، وخلّي بالك من الترعة',
  'توصّلني {d} يا أسطى والأجرة عليّا',
];

const CAMS = [
  { n: 'كاميرا خلفية', d: 9, h: 3.6, look: 4, fov: 62 },
  { n: 'كاميرا قريبة', d: 5.8, h: 2.3, look: 3.5, fov: 66 },
  { n: 'كاميرا علوية', d: 8, h: 24, look: 2, fov: 55 },
  { n: 'من داخل المركبة', d: 0, h: 0, look: 0, fov: 74 },
];

const GEARS = [0, 0.16, 0.34, 0.56, 0.78, 1.0];
const MARKET_LOCS = LOCS.filter((l) => l.market || /سوق|محل|دكان|قهوة|موقف/.test(l.n));

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) return true;
    const ext = probe.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
    const gpu = String(probe.getParameter(param));
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class SamaanaGameEngine {
  private canvas: HTMLCanvasElement;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private bigMapCanvas: HTMLCanvasElement | null = null;
  private onHudUpdate: (snap: HudSnapshot) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private skyFill!: THREE.HemisphereLight;
  private moonlight!: THREE.DirectionalLight;
  private headlight!: THREE.SpotLight;
  private skyDome!: THREE.Mesh;
  private skyUniforms!: {
    topColor: { value: THREE.Color };
    horizonColor: { value: THREE.Color };
    sunDir: { value: THREE.Vector3 };
    sunIntensity: { value: number };
  };
  private daySunDisc!: THREE.Group;
  private cloudsGroup!: THREE.Group;
  private cloudMat!: THREE.MeshStandardMaterial;
  private cloudClusters: Array<{ group: THREE.Group; speed: number; offsetX: number; offsetZ: number; y: number }> = [];
  private movingCarSensors: MovingCarSensor[] = [];
  private bloodParticles: Array<{
    mesh: THREE.Mesh;
    isPool: boolean;
    vx: number;
    vy: number;
    vz: number;
    ttl: number;
    maxTtl: number;
    baseScale: number;
  }> = [];
  private bloodDropGeo = new THREE.SphereGeometry(0.068, 5, 4);
  private bloodPoolGeo = new THREE.CircleGeometry(0.68, 12);
  private bloodDropMat = new THREE.MeshBasicMaterial({ color: 0xb91c1c, depthWrite: true });
  private bloodPoolMat = new THREE.MeshBasicMaterial({
    color: 0x7a0808,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  private nightSky!: THREE.Group;
  private isNight = true;
  private isRaining = false;
  private rainSystem: THREE.LineSegments | null = null;
  private rainPositions: Float32Array | null = null;
  private readonly rainCount = 950;
  private welcomeBannerVisible = false;
  private welcomeBannerTimer = 0;

  private world!: ReturnType<typeof createWorldManager>;
  private mapRenderer!: RealisticMapRenderer;

  private isSoftwareGl = false;
  private rafId = 0;
  private timerId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private lastHudPush = 0;
  private lastMinimapDraw = 0;

  private screenState: GameScreenState = 'loading';
  private mapPrevious: GameScreenState = 'play';
  private curType: VehicleType = 'taxi';
  private taxiColor: 'yellow' | 'white' = 'yellow';
  private mercedesColor: 'black' | 'silver' | 'white' = 'black';
  private cur = VEH.taxi;

  private P = {
    x: -70,
    z: 3,
    th: Math.PI / 2,
    v: 0,
    steer: 0,
    root: new THREE.Group(),
    model: null as THREE.Group | null,
    tires: [] as THREE.Mesh[],
    steerP: [] as THREE.Object3D[],
    rad: 0.35,
    tail: null as THREE.MeshBasicMaterial | null,
    prevV: 0,
    pitch: 0,
    roll: 0,
    latVel: 0,
    driftAngle: 0,
    heavePhase: 0,
    bumpCD: 0,
  };

  private onFoot = false;
  private W = {
    x: -70,
    z: 6,
    th: Math.PI / 2,
    v: 0,
    phase: 0,
    rig: null as PersonRig | null,
  };

  private get activePos() {
    return this.onFoot
      ? { x: this.W.x, z: this.W.z, th: this.W.th }
      : { x: this.P.x, z: this.P.z, th: this.P.th };
  }

  private kb: Record<'up' | 'down' | 'left' | 'right' | 'brake' | 'boost', number> = {
    up: 0,
    down: 0,
    left: 0,
    right: 0,
    brake: 0,
    boost: 0,
  };
  private tc: Record<'up' | 'down' | 'left' | 'right' | 'brake' | 'boost', number> = {
    up: 0,
    down: 0,
    left: 0,
    right: 0,
    brake: 0,
    boost: 0,
  };
  private isBoosting = false;
  private turboState: 'ready' | 'active' | 'cooldown' = 'ready';
  private turboTimeLeft = 0;
  private turboCooldownLeft = 0;
  private boostFlames: THREE.Group | null = null;
  private boostFlameTime = 0;
  private driftSmokePool: Array<{ mesh: THREE.Mesh; life: number; maxLife: number; vx: number; vy: number; vz: number }> = [];
  private driftTimer = 0;
  private skidMesh: THREE.InstancedMesh | null = null;
  private skidIdx = 0;
  private readonly skidMax = 440;
  private skidDistAccum = 0;
  private readonly skidDummy = new THREE.Object3D();

  private camMode = 0;
  private menuAng = 0;
  private camH = Math.PI / 2;
  private camSnap = true;
  private mouseLocked = false;
  private nativePointerLockActive = false;
  private mouseYawOffset = 0;
  private targetMouseYawOffset = 0;
  private mousePitch = 0;
  private targetMousePitch = 0;
  private mouseTurnAccum = 0;
  private lastCursorPos: { x: number; y: number } | null = null;
  private orbitPointerId: number | null = null;
  private orbitLastX = 0;
  private orbitLastY = 0;
  private touchOrbitDragging = false;
  private touchOrbitIdleTime = 0;
  private touchOrbitRecenter = false;
  private touchYawOffset = 0;
  private targetTouchYawOffset = 0;
  private touchPitch = 0;
  private targetTouchPitch = 0;
  private streetLightTimer = 0;

  private mkPick!: THREE.Group;
  private mkDest!: THREE.Group;
  private mkPin!: THREE.Group; // 3D beacon for marked map pin!

  private wedding = false;
  private weddingDesired = false;
  private weddingStep = 0;
  private jobIndex = 0;
  private M = {
    st: 'wait' as 'wait' | 'toPickup' | 'toDest',
    pick: null as PlaceDef | null,
    dest: null as PlaceDef | null,
    t: 0,
    limit: 60,
    bumps: 0,
    fig: null as THREE.Group | null,
    nextIn: 0.5,
    phrase: '',
    lastDest: null as PlaceDef | null,
    dist: 0,
    anim: 0,
    rides: 0,
    money: 0,
  };

  private selectedPin: MarkedLocation | null = null;
  private pinSetAt = 0;
  private toastText = '';
  private toastVisible = false;
  private toastTimer = 0;
  private fuel = 100;
  private lowFuelWarned = false;
  private outOfFuelToastAt = 0;
  private refuelPaid = false;
  private refuelingStation: string | null = null;
  private nearMosque: MosqueInfo | null = null;
  private isPraying = false;
  private prayTimer = 0;
  private prayCompletedOnce = false;
  private loadError: string | null = null;

  private online = {
    connected: false,
    id: '',
    code: '',
    isLeader: false,
    members: [] as Array<{ id: string; name: string }>,
    remotes: new Map<
      string,
      {
        root: THREE.Group;
        model: BuiltVehicle;
        type: VehicleType;
        name: string;
        target: { x: number; z: number; th: number; v?: number; type: VehicleType; color?: string };
      }
    >(),
    lastAt: 0,
    lastState: '',
    actionAt: 0,
    missionAt: 0,
    roomStatus: 'لعب فردي',
    onlineHudText: '',
  };

  private MOON_OFF = new THREE.Vector3(95, 55, -24);
  private SUN_OFF = new THREE.Vector3(75, 84, 46);
  private _desCam = new THREE.Vector3();
  private _desLook = new THREE.Vector3();
  private _camLook = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snap: HudSnapshot) => void) {
    this.canvas = canvas;
    this.onHudUpdate = onHudUpdate;
    this.init();
  }

  setMinimapCanvas(el: HTMLCanvasElement | null) {
    this.minimapCanvas = el;
  }

  setBigMapCanvas(el: HTMLCanvasElement | null) {
    this.bigMapCanvas = el;
    if (el && this.screenState === 'map') {
      this.drawFullMapNow();
    }
  }

  private init() {
    try {
      this.isSoftwareGl = detectSoftwareGl();
      const renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      if (!this.isSoftwareGl) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
      this.renderer = renderer;

      const scene = new THREE.Scene();
      const SKY = 0x101b30;
      scene.background = new THREE.Color(SKY);
      scene.fog = new THREE.Fog(SKY, 95, 340);
      this.scene = scene;

      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = this.isNight ? 0.45 : 0.48;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.5, 1450);
      this.camera = camera;

      const skyFill = new THREE.HemisphereLight(0x9cc0ec, 0x2d354a, 0.58);
      scene.add(skyFill);
      this.skyFill = skyFill;

      const moonlight = new THREE.DirectionalLight(0xbcd2ff, 0.62);
      if (!this.isSoftwareGl) {
        moonlight.castShadow = true;
        moonlight.shadow.mapSize.set(1024, 1024);
        const sc = moonlight.shadow.camera;
        sc.left = -56;
        sc.right = 56;
        sc.top = 56;
        sc.bottom = -56;
        sc.near = 1;
        sc.far = 220;
        moonlight.shadow.bias = -0.0004;
        moonlight.shadow.normalBias = 0.03;
        moonlight.shadow.radius = 2;
      }
      scene.add(moonlight, moonlight.target);
      this.moonlight = moonlight;

      this.nightSky = new THREE.Group();
      scene.add(this.nightSky);

      scene.add(this.P.root);
      this.headlight = new THREE.SpotLight(0xffedcf, 1.7, 55, 0.28, 0.72, 1.5);
      this.headlight.position.set(0, 0.85, 1.8);
      this.headlight.target.position.set(0, 0, 24);
      this.P.root.add(this.headlight, this.headlight.target);

      this.world = createWorldManager(scene);
      this.loadSave();

      // Soft contact shadow directly under player's vehicle so it sits grounded
      const contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(2.7, 5.4),
        new THREE.MeshBasicMaterial({
          map: this.world.glowTexture(),
          color: 0x04070d,
          transparent: true,
          opacity: 0.52,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.y = 0.045;
      this.P.root.add(contactShadow);

      this.boostFlames = this.createBoostFlames();
      this.P.root.add(this.boostFlames);

      this.buildSkyDome();
      this.buildClouds();
      this.buildNightSky();
      this.buildRainSystem();
      this.initSkidMarks();
      this.world.buildWorld();
      this.world.setWindowGlow(this.isNight, this.isRaining);

      this.mkPick = this.makeMarker(0x2ee66b);
      this.mkDest = this.makeMarker(0xff4d4d);
      this.mkPin = this.makeWaypointMarker();
      if (this.selectedPin) {
        this.mkPin.position.set(this.selectedPin.x, 0, this.selectedPin.z);
        this.mkPin.visible = true;
      }

      this.world.spawnNPCs();
      this.world.spawnParked();
      this.world.spawnPedestrians();

      const walkerRig = this.world.makeRealisticPerson(mulberry32(777), {
        galabiyaP: 0,
        hijabP: 0,
        robeColor: 0x124734,
        skinColor: 0xc98f63,
        headColor: 0x16120f,
        tracksuit: true,
        beard: true,
        shoeColor: 0xf4f6f8,
        shadow: !this.isSoftwareGl,
      });
      walkerRig.root.visible = false;
      this.scene.add(walkerRig.root);
      this.W.rig = walkerRig;

      this.setVehicle('taxi');

      this.mapRenderer = new RealisticMapRenderer(
        this.world.bldgs,
        this.world.markets,
        this.world.cropCellsForMap,
        this.world.palmList,
        this.world.treeList
      );

      if (!this.isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      this.bindEvents();
      this.exposeDebug();

      this.screenState = 'menu';
      this.pushHud(true);

      this.lastTime = performance.now();
      this.scheduleNextFrame();
    } catch (e) {
      console.error(e);
      this.loadError = e instanceof Error ? e.message : 'تعذر تشغيل الرسومات ثلاثية الأبعاد';
      this.pushHud(true);
    }
  }

  private buildSkyDome() {
    this.skyUniforms = {
      topColor: { value: new THREE.Color(0x070d1c) },
      horizonColor: { value: new THREE.Color(0x162642) },
      sunDir: { value: new THREE.Vector3(95, 55, -24).normalize() },
      sunIntensity: { value: 0.25 },
    };
    const skyGeo = new THREE.SphereGeometry(780, 24, 14);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 sunDir;
        uniform float sunIntensity;
        varying vec3 vWorldDir;
        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y * 1.45, 0.0, 1.0);
          vec3 col = mix(horizonColor, topColor, pow(h, 0.62));
          float sunDot = max(dot(dir, normalize(sunDir)), 0.0);
          col += vec3(1.0, 0.84, 0.56) * pow(sunDot, 22.0) * 0.36 * sunIntensity;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.daySunDisc = new THREE.Group();
    const sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.world.glowTexture(),
        color: 0xffe4a8,
        opacity: 0.58,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    );
    sunHalo.scale.set(110, 110, 1);
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(11, 16, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false })
    );
    this.daySunDisc.add(sunHalo, sunCore);
    this.daySunDisc.position.copy(this.SUN_OFF).normalize().multiplyScalar(620);
    this.daySunDisc.visible = !this.isNight;
    this.skyDome.add(this.daySunDisc);
  }

  private buildClouds() {
    this.cloudsGroup = new THREE.Group();
    this.scene.add(this.cloudsGroup);
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: this.isNight ? 0x2f4368 : 0xf8fbff,
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: this.isNight ? 0.45 : 0.9,
      fog: false,
    });
    const puffGeo = new THREE.IcosahedronGeometry(1, 1);
    const rng = mulberry32(20261209);
    for (let i = 0; i < 28; i++) {
      const cluster = new THREE.Group();
      const puffs = 5 + Math.floor(rng() * 4);
      const scaleBase = 10 + rng() * 14;
      for (let p = 0; p < puffs; p++) {
        const mesh = new THREE.Mesh(puffGeo, this.cloudMat);
        const sx = scaleBase * (0.65 + rng() * 0.75);
        const sy = scaleBase * (0.28 + rng() * 0.24);
        const sz = scaleBase * (0.52 + rng() * 0.55);
        mesh.scale.set(sx, sy, sz);
        mesh.position.set(
          (p - (puffs - 1) * 0.5) * scaleBase * 0.58 + (rng() - 0.5) * 4,
          (rng() - 0.35) * scaleBase * 0.18,
          (rng() - 0.5) * scaleBase * 0.45
        );
        cluster.add(mesh);
      }
      const offsetX = (rng() - 0.5) * 1100;
      const offsetZ = (rng() - 0.5) * 920;
      const y = 78 + rng() * 48;
      cluster.position.set(offsetX, y, offsetZ);
      this.cloudsGroup.add(cluster);
      this.cloudClusters.push({
        group: cluster,
        speed: 1.6 + rng() * 2.2,
        offsetX,
        offsetZ,
        y,
      });
    }
  }

  private buildNightSky() {
    const random = mulberry32(20261208);
    const positions: number[] = [];
    const colors: number[] = [];
    const color = new THREE.Color();
    for (let star = 0; star < 880; star++) {
      const angle = random() * Math.PI * 2;
      const height = 0.035 + random() * 0.94;
      const radius = 650 * Math.sqrt(1 - height * height);
      positions.push(Math.cos(angle) * radius, 650 * height, Math.sin(angle) * radius);
      color.setHex(random() < 0.25 ? 0xf8cf9b : 0xb4cced).multiplyScalar(0.38 + random() * 0.62);
      colors.push(color.r, color.g, color.b);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    this.nightSky.add(
      new THREE.Points(
        geometry,
        new THREE.PointsMaterial({ size: 1.4, sizeAttenuation: false, vertexColors: true, fog: false })
      )
    );
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.world.glowTexture(),
        color: 0x91aedc,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    );
    halo.position.set(560, 104, -145);
    halo.scale.set(84, 84, 1);
    this.nightSky.add(halo);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(8, 20, 12),
      new THREE.MeshBasicMaterial({ color: 0xffedc8, fog: false })
    );
    moon.position.copy(halo.position);
    this.nightSky.add(moon);
  }

  private buildRainSystem() {
    const count = this.rainCount;
    const positions = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 84;
      const y = Math.random() * 34;
      const z = (Math.random() - 0.5) * 84;
      const idx = i * 6;
      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
      positions[idx + 3] = x - 0.14;
      positions[idx + 4] = y + 1.05;
      positions[idx + 5] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xcbe4ff,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    const lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false;
    lines.visible = false;
    this.scene.add(lines);
    this.rainPositions = positions;
    this.rainSystem = lines;
  }

  private updateRain(dt: number) {
    if (!this.isRaining || !this.rainSystem || !this.rainPositions) return;
    const pos = this.activePos;
    const cx = pos.x;
    const cz = pos.z;
    const half = 42;
    const span = 84;
    const fallY = 29 * dt;
    const windX = -3.8 * dt;
    const arr = this.rainPositions;

    for (let i = 0; i < this.rainCount; i++) {
      const idx = i * 6;
      let x = arr[idx] + windX;
      let y = arr[idx + 1] - fallY;
      let z = arr[idx + 2];

      if (y < 0) y += 34;
      if (x < cx - half) x += span * Math.ceil((cx - half - x) / span);
      else if (x > cx + half) x -= span * Math.ceil((x - (cx + half)) / span);
      if (z < cz - half) z += span * Math.ceil((cz - half - z) / span);
      else if (z > cz + half) z -= span * Math.ceil((z - (cz + half)) / span);

      arr[idx] = x;
      arr[idx + 1] = y;
      arr[idx + 2] = z;
      arr[idx + 3] = x - 0.14;
      arr[idx + 4] = y + 1.05;
      arr[idx + 5] = z;
    }

    const attr = this.rainSystem.geometry.getAttribute('position') as THREE.BufferAttribute;
    attr.needsUpdate = true;
  }

  private speakArabicWelcome() {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance('أهلاً بيك في تاكسي السماعنة');
      utter.lang = 'ar-EG';
      utter.rate = 0.95;
      utter.pitch = 1.02;
      utter.volume = 1.0;
      const voices = synth.getVoices();
      const arVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('ar-eg')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (arVoice) utter.voice = arVoice;
      synth.speak(utter);
    } catch {
      // Ignore speech synthesis failures on unsupported environments
    }
  }

  private makeMarker(col: number) {
    const g = new THREE.Group();
    const bm = (o: number) =>
      new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: o,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false,
      });
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.5, 4.3, 48), bm(0.85));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3.5, 40), bm(0.18));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.11;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 60, 16, 1, true), bm(0.22));
    beam.position.y = 30;
    const arrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.9, 1.8, 4),
      new THREE.MeshBasicMaterial({ color: col, fog: false })
    );
    arrow.rotation.x = Math.PI;
    arrow.position.y = 6;
    g.add(ring, disc, beam, arrow);
    g.userData = { ring, arrow };
    g.visible = false;
    this.scene.add(g);
    return g;
  }

  private makeWaypointMarker() {
    const g = new THREE.Group();
    const mkMat = (col: number, o: number) =>
      new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: o,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false,
      });
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.6, 48), mkMat(0xffc928, 0.92));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(5.1, 5.7, 48), mkMat(0xef4444, 0.85));
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.13;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), mkMat(0xffc928, 0.24));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.12;
    const innerBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 130, 16, 1, true), mkMat(0xffc928, 0.42));
    innerBeam.position.y = 65;
    const outerBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.0, 120, 16, 1, true), mkMat(0xef4444, 0.2));
    outerBeam.position.y = 60;
    const arrow = new THREE.Mesh(
      new THREE.ConeGeometry(1.25, 2.5, 4),
      new THREE.MeshBasicMaterial({ color: 0xffc928, fog: false })
    );
    arrow.rotation.x = Math.PI;
    arrow.position.y = 7.5;
    g.add(ring, outerRing, disc, innerBeam, outerBeam, arrow);
    g.userData = { ring, outerRing, arrow, innerBeam, outerBeam };
    g.visible = false;
    this.scene.add(g);
    return g;
  }

  private makePassenger() {
    const g = new THREE.Group();
    const robe = gpick([0xffffff, 0xd9c9a3, 0x4a6fa5, 0x7a5a3a, 0x2f7f5f, 0xb04a4a, 0x3b3b3b]);
    const skin = gpick([0xe0ac82, 0xc68a5e, 0xa9714a, 0xefc7a0]);
    const robeMat = new THREE.MeshStandardMaterial({ color: robe, roughness: 0.85 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.15, 10), robeMat);
    b.position.y = 0.6;
    b.castShadow = true;
    g.add(b);
    const h = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 10),
      new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7 })
    );
    h.position.y = 1.4;
    g.add(h);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.215, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: gpick([0xffffff, 0x222222, 0xd8d2b8]), roughness: 0.85 })
    );
    cap.position.y = 1.43;
    g.add(cap);
    const arm = new THREE.Object3D();
    arm.position.set(0.3, 1.15, 0);
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.55, 0.11), robeMat);
    a.position.y = 0.27;
    arm.add(a);
    g.add(arm);
    g.userData.arm = arm;
    return g;
  }

  private loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem('samaana_taxi') || '{}');
      this.M.money = +s.money || 0;
      this.M.rides = +s.rides || 0;
      if (typeof s.fuel === 'number' && Number.isFinite(s.fuel)) {
        this.fuel = clamp(s.fuel, 0, 100);
      }
      const wpRaw = localStorage.getItem('samaana_waypoint_v1');
      if (wpRaw) {
        const wp = JSON.parse(wpRaw);
        if (
          wp &&
          typeof wp.x === 'number' &&
          Number.isFinite(wp.x) &&
          typeof wp.z === 'number' &&
          Number.isFinite(wp.z) &&
          typeof wp.name === 'string' &&
          wp.name.length > 0
        ) {
          this.selectedPin = {
            x: clamp(wp.x, -BOUND_X, BOUND_X),
            z: clamp(wp.z, -BOUND_Z, BOUND_Z),
            name: wp.name,
          };
        }
      }
    } catch {
      // ignore
    }
  }

  private savePin() {
    try {
      if (this.selectedPin) {
        localStorage.setItem('samaana_waypoint_v1', JSON.stringify(this.selectedPin));
      } else {
        localStorage.removeItem('samaana_waypoint_v1');
      }
    } catch {
      // ignore
    }
  }

  private saveGame() {
    try {
      localStorage.setItem(
        'samaana_taxi',
        JSON.stringify({
          money: this.M.money,
          rides: this.M.rides,
          fuel: Math.round(this.fuel * 10) / 10,
        })
      );
    } catch {
      // ignore
    }
  }

  private inp(k: 'up' | 'down' | 'left' | 'right' | 'brake' | 'boost') {
    return this.kb[k] || this.tc[k];
  }

  setTouchControl(k: 'up' | 'down' | 'left' | 'right' | 'brake' | 'boost', val: number) {
    gameAudio.start();
    this.tc[k] = val;
  }

  setSteeringWheelAngle(val: number) {
    gameAudio.start();
    const clamped = Math.max(-1, Math.min(1, val));
    this.tc.left = clamped < 0 ? -clamped : 0;
    this.tc.right = clamped > 0 ? clamped : 0;
  }

  private initSkidMarks() {
    if (this.skidMesh) return;
    const geo = new THREE.BoxGeometry(0.32, 0.012, 0.78);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x0f1114,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, this.skidMax);
    mesh.frustumCulled = false;
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < this.skidMax; i++) {
      mesh.setMatrixAt(i, zero);
    }
    mesh.instanceMatrix.needsUpdate = true;
    this.scene.add(mesh);
    this.skidMesh = mesh;
  }

  private spawnSkidMarkPair(yaw: number) {
    if (!this.skidMesh) this.initSkidMarks();
    if (!this.skidMesh) return;
    const cosT = Math.cos(this.P.th + this.P.driftAngle);
    const sinT = Math.sin(this.P.th + this.P.driftAngle);
    const rearDist = -1.35;
    const halfTrack = this.curType === 'moto' ? 0 : this.curType === 'tuk' ? 0.56 : 0.84;
    const offsets = halfTrack === 0 ? [0] : [-halfTrack, halfTrack];
    for (let i = 0; i < offsets.length; i++) {
      const sideX = offsets[i];
      const wx = this.P.x + (sideX * cosT + rearDist * sinT);
      const wz = this.P.z + (-sideX * sinT + rearDist * cosT);
      this.skidDummy.position.set(wx, 0.082, wz);
      this.skidDummy.rotation.set(0, yaw, 0);
      this.skidDummy.scale.set(1, 1, 1);
      this.skidDummy.updateMatrix();
      this.skidMesh.setMatrixAt(this.skidIdx, this.skidDummy.matrix);
      this.skidIdx = (this.skidIdx + 1) % this.skidMax;
    }
    this.skidMesh.instanceMatrix.needsUpdate = true;
  }

  private initDriftParticles() {
    const geo = new THREE.SphereGeometry(0.28, 6, 5);
    for (let i = 0; i < 56; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf1f5f9,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.driftSmokePool.push({ mesh, life: 0, maxLife: 0.72, vx: 0, vy: 0, vz: 0 });
    }
  }

  private updateDriftParticles(dt: number, emitSmoke: boolean, intensity: number) {
    if (this.driftSmokePool.length === 0) {
      this.initDriftParticles();
    }
    for (const p of this.driftSmokePool) {
      if (p.life > 0) {
        p.life -= dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const progress = 1 - p.life / p.maxLife;
        const scale = 1.0 + progress * 3.4;
        p.mesh.scale.set(scale, scale, scale);
        const m = p.mesh.material as THREE.MeshBasicMaterial;
        m.opacity = Math.max(0, (1 - progress) * 0.58);
        if (p.life <= 0) {
          p.mesh.visible = false;
        }
      }
    }

    if (emitSmoke && Math.abs(this.P.v) > 3.5) {
      this.driftTimer += dt;
      if (this.driftTimer >= 0.026) {
        this.driftTimer = 0;
        const cosT = Math.cos(this.P.th + this.P.driftAngle);
        const sinT = Math.sin(this.P.th + this.P.driftAngle);
        const rearDist = -1.35;
        const halfTrack = this.curType === 'moto' ? 0 : this.curType === 'tuk' ? 0.56 : 0.84;
        const offsets = halfTrack === 0 ? [0] : [-halfTrack, halfTrack];
        offsets.forEach((sideX) => {
          const wx = this.P.x + (sideX * cosT + rearDist * sinT);
          const wz = this.P.z + (-sideX * sinT + rearDist * cosT);
          const p = this.driftSmokePool.find((item) => item.life <= 0);
          if (p) {
            p.mesh.position.set(wx, 0.14, wz);
            p.mesh.scale.set(1, 1, 1);
            p.mesh.visible = true;
            p.life = 0.68;
            p.maxLife = 0.68;
            p.vx = (Math.random() - 0.5) * 2.2;
            p.vy = 0.9 + Math.random() * 0.9;
            p.vz = (Math.random() - 0.5) * 2.2;
            const m = p.mesh.material as THREE.MeshBasicMaterial;
            m.opacity = 0.32 + intensity * 0.28;
          }
        });
      }
    }
  }

  private createBoostFlames(): THREE.Group {
    const group = new THREE.Group();
    group.visible = false;
    const outerGeo = new THREE.ConeGeometry(0.16, 1.05, 8);
    outerGeo.rotateX(-Math.PI / 2);
    outerGeo.translate(0, 0, -0.52);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xff6b1a,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerGeo = new THREE.ConeGeometry(0.085, 0.72, 8);
    innerGeo.rotateX(-Math.PI / 2);
    innerGeo.translate(0, 0, -0.35);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x7df9ff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const leftPipe = new THREE.Group();
    leftPipe.add(new THREE.Mesh(outerGeo, outerMat), new THREE.Mesh(innerGeo, innerMat));
    leftPipe.name = 'leftPipe';

    const rightPipe = new THREE.Group();
    rightPipe.add(new THREE.Mesh(outerGeo, outerMat), new THREE.Mesh(innerGeo, innerMat));
    rightPipe.name = 'rightPipe';

    group.add(leftPipe, rightPipe);
    return group;
  }

  private positionBoostFlames() {
    if (!this.boostFlames) return;
    const left = this.boostFlames.getObjectByName('leftPipe');
    const right = this.boostFlames.getObjectByName('rightPipe');
    if (!left || !right) return;
    if (this.curType === 'moto') {
      left.position.set(0, 0.34, -1.12);
      right.visible = false;
    } else if (this.curType === 'tuk') {
      left.position.set(0, 0.28, -1.48);
      right.visible = false;
    } else if (this.curType === 'micro') {
      left.position.set(-0.46, 0.3, -2.35);
      right.position.set(0.46, 0.3, -2.35);
      right.visible = true;
    } else if (this.curType === 'gclass') {
      left.position.set(-0.5, 0.36, -2.18);
      right.position.set(0.5, 0.36, -2.18);
      right.visible = true;
    } else {
      left.position.set(-0.44, 0.28, -2.14);
      right.position.set(0.44, 0.28, -2.14);
      right.visible = true;
    }
  }

  setVehicle(type: VehicleType, color?: 'yellow' | 'white' | 'black' | 'silver') {
    this.curType = type;
    if (color) {
      if (type === 'taxi' && (color === 'yellow' || color === 'white')) {
        this.taxiColor = color;
      } else if ((type === 'mercedes' || type === 'gclass') && (color === 'black' || color === 'silver' || color === 'white')) {
        this.mercedesColor = color;
      }
    }
    this.cur = VEH[type];
    if (this.P.model) this.P.root.remove(this.P.model);
    const chosenColor = type === 'taxi' ? this.taxiColor : type === 'mercedes' || type === 'gclass' ? this.mercedesColor : undefined;
    const b = this.world.vehicleBuilder.buildVehicle(type, chosenColor);
    this.P.model = b.group;
    this.P.tires = b.tires;
    this.P.steerP = b.steer;
    this.P.rad = b.rad;
    this.P.tail = b.tail;
    this.P.root.add(this.P.model);
    this.positionBoostFlames();
    this.pushHud(true);
  }

  setWeddingDesired(val: boolean) {
    this.weddingDesired = val;
    this.pushHud(true);
  }

  startGame() {
    gameAudio.start();
    if (this.weddingDesired && !this.wedding && (!this.online.connected || this.online.isLeader)) {
      this.wedding = true;
      this.weddingStep = 0;
      this.setVehicle('moto');
      this.M.st = 'wait';
      this.M.nextIn = 0.2;
      this.mkPick.visible = false;
      this.mkDest.visible = false;
      if (this.M.fig) {
        this.scene.remove(this.M.fig);
        this.M.fig = null;
      }
    }
    this.screenState = 'play';
    this.camH = this.P.th;
    this.camSnap = true;
    this.resetTouchOrbitImmediate();
    if (this.M.st === 'wait') this.M.nextIn = 0.6;
    this.welcomeBannerVisible = true;
    this.welcomeBannerTimer = 4.2;
    gameAudio.greetSound();
    this.speakArabicWelcome();
    gameAudio.setRain(this.isRaining);
    this.showToast('بالتوفيق يا أسطى! 🚖', 1400);
    this.pushHud(true);
  }

  openMenu() {
    this.unlockMouse(true);
    this.screenState = 'menu';
    this.welcomeBannerVisible = false;
    if (this.onFoot) {
      this.onFoot = false;
      this.W.v = 0;
      if (this.W.rig) this.W.rig.root.visible = false;
    }
    this.P.v = 0;
    this.hornOff();
    this.clearInputs();
    gameAudio.setRain(false);
    this.pushHud(true);
  }

  pauseGame() {
    if (this.screenState !== 'play') return;
    this.unlockMouse(true);
    this.screenState = 'pause';
    this.clearInputs();
    this.hornOff();
    gameAudio.silenceEngine();
    gameAudio.setRain(false);
    this.pushHud(true);
  }

  resumeGame() {
    if (this.screenState !== 'pause') return;
    this.screenState = 'play';
    gameAudio.resume();
    gameAudio.setRain(this.isRaining);
    this.lastTime = performance.now();
    this.pushHud(true);
  }

  toggleMap() {
    if (this.screenState === 'menu' || this.screenState === 'loading') return;
    if (this.screenState === 'map') {
      this.screenState = this.mapPrevious || 'play';
      gameAudio.resume();
      if (this.screenState === 'play') gameAudio.setRain(this.isRaining);
      this.lastTime = performance.now();
      this.pushHud(true);
      return;
    }
    this.unlockMouse(true);
    this.mapPrevious = this.screenState === 'pause' ? 'pause' : 'play';
    this.screenState = 'map';
    this.clearInputs();
    this.hornOff();
    gameAudio.silenceEngine();
    gameAudio.setRain(false);
    this.pushHud(true);
    window.setTimeout(() => this.drawFullMapNow(), 0);
  }

  selectPlace(place: PlaceDef) {
    this.selectedPin = { x: place.x, z: place.z, name: place.n };
    this.pinSetAt = performance.now();
    this.mkPin.position.set(place.x, 0, place.z);
    this.mkPin.visible = true;
    this.savePin();
    if (this.mapRenderer && this.mapRenderer.getViewState().zoom > 1.15) {
      this.mapRenderer.centerOnWorld(place.x, place.z);
    }
    const pos = this.activePos;
    const dist = Math.round(Math.hypot(place.x - pos.x, place.z - pos.z));
    this.showToast(`📍 تم تحديد الوجهة: ${place.n} (${AR(dist)} م)`, 1600);
    this.drawFullMapNow();
    this.pushHud(true);
  }

  private clientToMapCanvas(clientX: number, clientY: number) {
    if (!this.bigMapCanvas) return null;
    const rect = this.bigMapCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const canvasAspect = this.bigMapCanvas.width / this.bigMapCanvas.height;
    const rectAspect = rect.width / rect.height;
    let drawW = rect.width;
    let drawH = rect.height;
    let offsetX = 0;
    let offsetY = 0;
    if (rectAspect > canvasAspect) {
      drawW = rect.height * canvasAspect;
      offsetX = (rect.width - drawW) / 2;
    } else {
      drawH = rect.width / canvasAspect;
      offsetY = (rect.height - drawH) / 2;
    }

    const px = ((clientX - rect.left - offsetX) / drawW) * this.bigMapCanvas.width;
    const py = ((clientY - rect.top - offsetY) / drawH) * this.bigMapCanvas.height;
    return {
      px,
      py,
      drawW,
      drawH,
      canvasW: this.bigMapCanvas.width,
      canvasH: this.bigMapCanvas.height,
    };
  }

  zoomMapAt(clientX: number, clientY: number, deltaY: number) {
    const factor = clamp(Math.exp(-deltaY * 0.0018), 0.76, 1.32);
    this.zoomMapAtFactor(clientX, clientY, factor);
  }

  zoomMapAtFactor(clientX: number, clientY: number, factor: number) {
    if (!this.mapRenderer) return;
    const mapped = this.clientToMapCanvas(clientX, clientY);
    if (!mapped) return;
    const px = clamp(mapped.px, 0, mapped.canvasW);
    const py = clamp(mapped.py, 0, mapped.canvasH);
    this.mapRenderer.zoomAtCanvasPixel(px, py, mapped.canvasW, mapped.canvasH, factor);
    this.drawFullMapNow();
    this.pushHud(true);
  }

  zoomMapBy(factor: number) {
    if (!this.mapRenderer) return;
    this.mapRenderer.zoomCenter(factor);
    this.drawFullMapNow();
    this.pushHud(true);
  }

  panMapByClientDelta(dxClient: number, dyClient: number) {
    if (!this.bigMapCanvas || !this.mapRenderer) return;
    const rect = this.bigMapCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const canvasAspect = this.bigMapCanvas.width / this.bigMapCanvas.height;
    const rectAspect = rect.width / rect.height;
    const drawW = rectAspect > canvasAspect ? rect.height * canvasAspect : rect.width;
    const drawH = rectAspect > canvasAspect ? rect.height : rect.width / canvasAspect;

    const dxPx = (dxClient / drawW) * this.bigMapCanvas.width;
    const dyPx = (dyClient / drawH) * this.bigMapCanvas.height;
    this.mapRenderer.panByCanvasDelta(dxPx, dyPx, this.bigMapCanvas.width, this.bigMapCanvas.height);
    this.drawFullMapNow();
  }

  centerMapOnPlayer() {
    if (!this.mapRenderer) return;
    const pos = this.activePos;
    const targetZoom = Math.max(2.6, this.mapRenderer.getViewState().zoom);
    this.mapRenderer.centerOnWorld(pos.x, pos.z, targetZoom);
    this.drawFullMapNow();
    this.pushHud(true);
  }

  resetMapView() {
    if (!this.mapRenderer) return;
    this.mapRenderer.resetView();
    this.drawFullMapNow();
    this.pushHud(true);
  }

  selectMapCanvasPoint(clientX: number, clientY: number) {
    if (!this.mapRenderer) return;
    const mapped = this.clientToMapCanvas(clientX, clientY);
    if (!mapped) return;
    const { px, py, canvasW, canvasH } = mapped;
    if (px < 0 || py < 0 || px > canvasW || py > canvasH) return;

    const worldPt = this.mapRenderer.mapPixelToWorld(px, py, canvasW, canvasH);

    // Snap to nearest landmark if tapped within 45m (tighter when zoomed in)
    const zoom = this.mapRenderer.getViewState().zoom;
    let nearest: PlaceDef | null = null;
    let bestDist = Math.max(16, 45 / Math.sqrt(zoom));
    for (const p of LOCS) {
      const d = Math.hypot(p.x - worldPt.x, p.z - worldPt.z);
      if (d < bestDist) {
        bestDist = d;
        nearest = p;
      }
    }

    if (nearest) {
      this.selectPlace(nearest);
    } else {
      this.selectedPin = { x: worldPt.x, z: worldPt.z, name: 'نقطة محددة على الخريطة' };
      this.pinSetAt = performance.now();
      this.mkPin.position.set(worldPt.x, 0, worldPt.z);
      this.mkPin.visible = true;
      this.savePin();
      const pos = this.activePos;
      const dist = Math.round(Math.hypot(worldPt.x - pos.x, worldPt.z - pos.z));
      this.showToast(`📍 تم تثبيت الوجهة على الخريطة (${AR(dist)} م)`, 1600);
      this.drawFullMapNow();
      this.pushHud(true);
    }
  }

  clearPin() {
    this.selectedPin = null;
    this.mkPin.visible = false;
    this.savePin();
    this.drawFullMapNow();
    this.pushHud(true);
  }

  private applyEnvironmentAppearance() {
    const nightHorizon = this.isRaining ? 0x0e1828 : 0x162642;
    const dayHorizon = this.isRaining ? 0x7b93ad : 0xaad4f5;
    const topColor = this.isNight ? (this.isRaining ? 0x050914 : 0x070d1c) : (this.isRaining ? 0x455a73 : 0x1b62b8);
    this.scene.background = new THREE.Color(this.isNight ? nightHorizon : dayHorizon);
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(this.scene.background);
      this.scene.fog.near = this.isNight ? (this.isRaining ? 68 : 95) : (this.isRaining ? 110 : 210);
      this.scene.fog.far = this.isNight ? (this.isRaining ? 250 : 340) : (this.isRaining ? 420 : 820);
    }
    this.renderer.toneMappingExposure = this.isNight ? (this.isRaining ? 1.05 : 1.12) : (this.isRaining ? 0.86 : 0.92);
    this.skyUniforms.topColor.value.setHex(topColor);
    this.skyUniforms.horizonColor.value.setHex(this.isNight ? nightHorizon : dayHorizon);
    this.skyUniforms.sunDir.value.copy(this.isNight ? this.MOON_OFF : this.SUN_OFF).normalize();
    this.skyUniforms.sunIntensity.value = this.isNight ? (this.isRaining ? 0.12 : 0.25) : (this.isRaining ? 0.35 : 1.0);
    this.daySunDisc.visible = !this.isNight && !this.isRaining;
    if (this.cloudMat) {
      this.cloudMat.color.setHex(this.isNight ? (this.isRaining ? 0x1e2b42 : 0x2f4368) : (this.isRaining ? 0x8ea0b5 : 0xffffff));
      this.cloudMat.opacity = this.isNight ? (this.isRaining ? 0.72 : 0.45) : 0.92;
    }
    this.scene.environmentIntensity = this.isNight ? (this.isRaining ? 0.56 : 0.45) : (this.isRaining ? 0.62 : 0.48);
    this.skyFill.color.setHex(this.isNight ? 0x9cc0ec : (this.isRaining ? 0x9eb8d4 : 0x7cbcf5));
    this.skyFill.groundColor.setHex(this.isNight ? 0x2d354a : 0x434930);
    this.skyFill.intensity = this.isNight ? 0.58 : (this.isRaining ? 0.52 : 0.44);
    this.moonlight.color.setHex(this.isNight ? 0xbcd2ff : (this.isRaining ? 0xdde8f2 : 0xfff0d4));
    this.moonlight.intensity = this.isNight ? (this.isRaining ? 0.48 : 0.62) : (this.isRaining ? 0.78 : 1.18);
    this.nightSky.visible = this.isNight && !this.isRaining;
    this.world.lampGlows.visible = this.isNight;
    this.world.lampBulb.color.setHex(this.isNight ? 0xffdf9f : 0x77858d);
    this.headlight.intensity = this.isNight ? 1.7 : 0;
    if (!this.isNight) this.world.streetLights.forEach((light) => (light.intensity = 0));
    this.world.setWetAsphalt(this.isRaining);
    this.world.setWindowGlow(this.isNight, this.isRaining);
    this.streetLightTimer = 0;
  }

  toggleTime() {
    this.isNight = !this.isNight;
    this.applyEnvironmentAppearance();
    this.pushHud(true);
  }

  setWeather(raining: boolean) {
    if (this.isRaining === raining) return;
    this.isRaining = raining;
    if (this.rainSystem) this.rainSystem.visible = raining;
    this.applyEnvironmentAppearance();
    gameAudio.setRain(this.isRaining && this.screenState === 'play');
    this.showToast(raining ? '🌧️ بدأ تساقط الأمطار في السماعنة' : '🌤️ توقف المطر وعاد الجو صافياً', 1400);
    this.pushHud(true);
  }

  toggleRain() {
    this.setWeather(!this.isRaining);
  }

  toggleMute() {
    const muted = gameAudio.toggleMute();
    this.showToast(muted ? 'تم كتم صوت اللعبة' : 'تم تشغيل صوت اللعبة', 800);
    this.pushHud(true);
  }

  setSfxVolume(v: number) {
    gameAudio.setSfxVolume(v);
    if (v > 0 && gameAudio.muted) gameAudio.toggleMute();
    this.pushHud(true);
  }

  hornOn() {
    gameAudio.start();
    if (this.screenState === 'play') gameAudio.hornOn(this.cur.horn);
  }

  hornOff() {
    gameAudio.hornOff();
  }

  cycleCam() {
    this.camMode = (this.camMode + 1) % CAMS.length;
    this.showToast(CAMS[this.camMode].n, 900);
  }

  private resetTouchOrbitImmediate() {
    this.orbitPointerId = null;
    this.touchOrbitDragging = false;
    this.touchOrbitIdleTime = 0;
    this.touchOrbitRecenter = false;
    this.touchYawOffset = 0;
    this.targetTouchYawOffset = 0;
    this.touchPitch = 0;
    this.targetTouchPitch = 0;
  }

  resetOrbitCamera() {
    this.orbitPointerId = null;
    this.touchOrbitDragging = false;
    this.touchOrbitRecenter = true;
    this.touchOrbitIdleTime = 3.5;
    this.pushHud(true);
  }

  toggleMouseLock() {
    if (this.screenState !== 'play') return;
    if (this.mouseLocked) {
      this.unlockMouse(false);
    } else {
      this.resetTouchOrbitImmediate();
      this.mouseLocked = true;
      this.lastCursorPos = null;
      try {
        const req = this.canvas.requestPointerLock?.() as unknown as Promise<void> | undefined;
        if (req && typeof req.catch === 'function') {
          req.catch(() => {
            // Keep virtual mouse-look active if sandbox blocks native pointer lock
          });
        }
      } catch {
        // Fallback mouse delta mode remains active
      }
      this.showToast('🔒 تم قفل الماوس — حرك الماوس يمين/شمال/ورا (اضغط 2 للفك)', 1600);
      this.pushHud(true);
    }
  }

  unlockMouse(silent = false) {
    const wasLocked = this.mouseLocked || this.nativePointerLockActive;
    this.mouseLocked = false;
    this.nativePointerLockActive = false;
    this.mouseYawOffset = 0;
    this.targetMouseYawOffset = 0;
    this.mousePitch = 0;
    this.targetMousePitch = 0;
    this.mouseTurnAccum = 0;
    this.lastCursorPos = null;
    try {
      if (document.pointerLockElement === this.canvas) {
        document.exitPointerLock();
      }
    } catch {
      // ignore
    }
    if (!silent && wasLocked) {
      this.showToast('🔓 تم فك قفل الماوس', 1100);
    }
    if (wasLocked) {
      this.pushHud(true);
    }
  }

  toggleFootMode() {
    if (this.screenState !== 'play') return;
    gameAudio.start();
    this.isPraying = false;
    this.prayTimer = 0;
    this.prayCompletedOnce = false;
    this.nearMosque = null;
    this.mouseTurnAccum = 0;
    this.mouseYawOffset = 0;
    this.targetMouseYawOffset = 0;
    this.resetTouchOrbitImmediate();
    if (!this.onFoot) {
      this.P.v = 0;
      this.hornOff();
      gameAudio.silenceEngine();
      const perpX = Math.cos(this.P.th);
      const perpZ = -Math.sin(this.P.th);
      const fwdX = Math.sin(this.P.th);
      const fwdZ = Math.cos(this.P.th);
      const candidates: Array<[number, number]> = [
        [this.P.x - perpX * 2.4, this.P.z - perpZ * 2.4],
        [this.P.x + perpX * 2.4, this.P.z + perpZ * 2.4],
        [this.P.x - fwdX * 3.1, this.P.z - fwdZ * 3.1],
        [this.P.x + fwdX * 3.1, this.P.z + fwdZ * 3.1],
      ];
      let spawnX = candidates[0][0];
      let spawnZ = candidates[0][1];
      const obs = this.world.obstacles;
      for (const [cx, cz] of candidates) {
        if (Math.abs(cx) > BOUND_X - 2 || Math.abs(cz) > BOUND_Z - 2) continue;
        const blocked = obs.some((o) => cx > o.x0 - 0.5 && cx < o.x1 + 0.5 && cz > o.z0 - 0.5 && cz < o.z1 + 0.5);
        if (!blocked) {
          spawnX = cx;
          spawnZ = cz;
          break;
        }
      }
      this.W.x = spawnX;
      this.W.z = spawnZ;
      this.W.th = this.P.th;
      this.W.v = 0;
      this.W.phase = 0;
      if (this.W.rig) {
        applyPrayerPose(this.W.rig, 0);
        this.W.rig.root.position.set(this.W.x, 0, this.W.z);
        this.W.rig.root.rotation.y = this.W.th;
        this.W.rig.root.visible = true;
      }
      this.onFoot = true;
      this.camH = this.W.th;
      this.camSnap = true;
      this.showToast('نزلت من العربية — تقدر تتمشى بين الناس وتدخل البيوت والمساجد 🚶', 1800);
      this.pushHud(true);
    } else {
      const dist = Math.hypot(this.W.x - this.P.x, this.W.z - this.P.z);
      this.onFoot = false;
      this.W.v = 0;
      if (this.W.rig) {
        applyPrayerPose(this.W.rig, 0);
        this.W.rig.root.visible = false;
      }
      this.P.v = 0;
      this.camH = this.P.th;
      this.camSnap = true;
      this.showToast(dist < 10 ? 'ركبت العربية 🚖' : 'رجعت لعربيتك 🚖', 1200);
      this.pushHud(true);
    }
  }

  emergencyRefuel() {
    if (this.screenState !== 'play') return;
    gameAudio.start();
    const cost = this.M.money >= 10 ? 10 : 0;
    this.M.money -= cost;
    this.fuel = Math.min(100, Math.max(this.fuel, 25));
    this.lowFuelWarned = false;
    this.refuelPaid = false;
    this.saveGame();
    gameAudio.chimePickup();
    this.showToast(
      cost > 0 ? `⛽ تم استخدام جركن الطوارئ! تم تعبئة البنزين (خصم ${AR(cost)} ج.م)` : '⛽ تم استخدام جركن الطوارئ مجاناً!',
      2200
    );
    this.pushHud(true);
  }

  playerGreet() {
    if (this.screenState !== 'play' || !this.onFoot) return;
    gameAudio.start();
    gameAudio.greetSound();
    const greetings = [
      '🗣️ محمد: "السلام عليكم ورحمة الله، صباح الفل يا أسطى!"',
      '🗣️ محمد: "ازيك يا حفيد الأكابر، منور السماعنة!"',
      '🗣️ محمد: "مسا مسا على رجالة فاقوس والشرقية!"',
    ];
    this.showToast(greetings[Math.floor(Math.random() * greetings.length)], 2200);
  }

  playerInteract() {
    if (this.screenState !== 'play' || !this.onFoot) return;
    gameAudio.start();
    const distToVehicle = Math.hypot(this.W.x - this.P.x, this.W.z - this.P.z);
    if (distToVehicle < 5) {
      this.toggleFootMode();
      return;
    }
    gameAudio.chimeCash();
    const earned = 25 + Math.floor(Math.random() * 30);
    this.M.money += earned;
    this.saveGame();
    this.showToast(`💵 استلمت أجرة يدوية ${AR(earned)} ج.م من زبائن الشارع!`, 2200);
    this.pushHud(true);
  }

  togglePray() {
    if (this.screenState !== 'play' || !this.onFoot || !this.nearMosque) return;
    gameAudio.start();
    if (this.isPraying) {
      this.isPraying = false;
      this.prayTimer = 0;
      if (this.W.rig) applyPrayerPose(this.W.rig, 0);
      this.showToast('انتهيت من الصلاة — تقبل الله 🕌', 1200);
    } else {
      this.isPraying = true;
      this.prayTimer = 0.05;
      this.prayCompletedOnce = false;
      this.W.v = 0;
      this.W.th = this.nearMosque.qiblaYaw;
      this.camSnap = true;
      this.showToast(`بدأت الصلاة في ${this.nearMosque.name} 🕌`, 1800);
    }
    this.pushHud(true);
  }

  respawn() {
    if (this.onFoot) {
      this.onFoot = false;
      this.W.v = 0;
      if (this.W.rig) this.W.rig.root.visible = false;
    }
    const limit = BOUND_X - 18;
    this.P.x = clamp(this.P.x, -limit, limit);
    this.P.z = 3.2;
    this.P.th = Math.PI / 2;
    this.P.v = 0;
    this.P.steer = 0;
    this.P.latVel = 0;
    this.P.driftAngle = 0;
    gameAudio.setDrift(0);
    this.camSnap = true;
    this.showToast('تمت إعادة المركبة إلى الطريق الرئيسي', 1200);
    this.pushHud(true);
  }

  showToast(txt: string, ms = 1500) {
    this.toastText = txt;
    this.toastVisible = true;
    window.clearTimeout(this.toastTimer);
    this.pushHud(true);
    this.toastTimer = window.setTimeout(() => {
      this.toastVisible = false;
      this.pushHud(true);
    }, ms);
  }

  private clearInputs() {
    (Object.keys(this.kb) as Array<keyof typeof this.kb>).forEach((k) => {
      this.kb[k] = 0;
      this.tc[k] = 0;
    });
    this.isBoosting = false;
    this.orbitPointerId = null;
    this.touchOrbitDragging = false;
  }

  private registerBump(speed: number) {
    if (this.P.bumpCD > 0) return;
    this.P.bumpCD = 0.45;
    gameAudio.bump(clamp(speed / 14, 0.25, 1));
    if (this.M.st === 'toDest') this.M.bumps++;
  }

  private updatePlayer(dt: number) {
    const S = this.cur;
    const P = this.P;
    const up = this.inp('up');
    const dn = this.inp('down');
    const hb = this.inp('brake');
    const thr = up - dn;

    // Gas Station auto-refueling when driving onto any station pad
    let stationActive: string | null = null;
    for (let i = 0; i < FUEL_STATIONS.length; i++) {
      const fs = FUEL_STATIONS[i];
      if (Math.hypot(P.x - fs.padX, P.z - fs.padZ) < 11.5 && Math.abs(P.v) < 8.5) {
        if (this.fuel < 99.6) {
          stationActive = fs.name;
          this.fuel = Math.min(100, this.fuel + 42 * dt);
          this.lowFuelWarned = false;
          if (this.fuel >= 99.6 && !this.refuelPaid) {
            this.refuelPaid = true;
            const cost = Math.min(this.M.money, 20);
            this.M.money -= cost;
            this.saveGame();
            gameAudio.chimePickup();
            this.showToast(
              cost > 0 ? `⛽ تم تفويل البنزين من ${fs.name} (${AR(cost)} ج.م)` : `⛽ تم تفويل البنزين من ${fs.name}`,
              2000
            );
          }
        }
        break;
      }
    }
    this.refuelingStation = stationActive;
    if (this.fuel < 95) this.refuelPaid = false;

    const boostPressed = this.inp('boost') > 0;
    if (this.turboState === 'ready') {
      if (boostPressed && dn === 0 && hb === 0 && this.fuel > 0 && !this.onFoot) {
        this.turboState = 'active';
        this.turboTimeLeft = 5.0;
        this.isBoosting = true;
      } else {
        this.isBoosting = false;
      }
    } else if (this.turboState === 'active') {
      this.turboTimeLeft -= dt;
      this.isBoosting = this.fuel > 0 && !this.onFoot && boostPressed;
      if (this.turboTimeLeft <= 0 || !boostPressed || this.fuel <= 0 || this.onFoot) {
        this.turboState = 'cooldown';
        this.turboCooldownLeft = 5.0;
        this.isBoosting = false;
        this.turboTimeLeft = 0;
      }
    } else if (this.turboState === 'cooldown') {
      this.turboCooldownLeft -= dt;
      this.isBoosting = false;
      if (this.turboCooldownLeft <= 0) {
        this.turboState = 'ready';
        this.turboCooldownLeft = 0;
      }
    }

    const boosting = this.isBoosting;

    // Realistic fuel consumption while engine is running & throttling
    const fuelRateScale =
      this.curType === 'tuk' || this.curType === 'moto'
        ? 0.68
        : this.curType === 'mercedes' || this.curType === 'gclass' || this.curType === 'micro'
          ? 1.15
          : 0.95;
    if (this.fuel > 0 && !stationActive) {
      const speedRatio = Math.min(1, Math.abs(P.v) / Math.max(1, S.max));
      const turboBurn = boosting ? 1.35 : 1;
      const burn = (thr !== 0 || boosting ? 0.65 + speedRatio * 0.45 : 0.03) * fuelRateScale * turboBurn * dt * 0.2;
      this.fuel = Math.max(0, this.fuel - burn);
      if (this.fuel <= 15 && !this.lowFuelWarned) {
        this.lowFuelWarned = true;
        this.showToast('⛽ البنزين قرب يخلص! اتجه لأقرب بنزينة', 2100);
      }
      if (this.fuel <= 0) {
        this.saveGame();
        this.showToast('⛽ البنزين خلص! استخدم جركن الطوارئ أو اتجه لأقرب بنزينة', 2400);
      }
    }
    if (this.fuel > 25) this.lowFuelWarned = false;

    const effectiveThr = this.fuel > 0 ? (boosting ? 1 : thr) : 0;
    if (this.fuel <= 0 && (thr !== 0 || boostPressed)) {
      const now = performance.now();
      if (now - this.outOfFuelToastAt > 3500) {
        this.outOfFuelToastAt = now;
        this.showToast('⛽ البنزين خلص! اضغط على جركن الطوارئ أو انزل بالـ F', 1800);
      }
    }

    const activeMax = boosting ? S.max * 1.42 : S.max;
    const activeAcc = boosting ? S.acc * 1.95 : S.acc;
    if (effectiveThr > 0) {
      const f = 1 - Math.pow(clamp(P.v / activeMax, 0, 1), 2);
      P.v += (P.v < 0 ? S.brake * 0.65 : activeAcc * f) * dt;
    } else if (effectiveThr < 0) {
      if (P.v > 0.4) P.v -= S.brake * dt;
      else P.v -= S.acc * 0.55 * dt;
    } else {
      // Allow braking with reverse key even if out of fuel while rolling forward
      if (thr < 0 && P.v > 0.4) {
        P.v -= S.brake * dt;
      } else {
        const drag = 2.2 + Math.abs(P.v) * 0.05;
        P.v -= Math.sign(P.v) * Math.min(Math.abs(P.v), drag * dt);
      }
    }
    if (hb) {
      const turningForDrift = Math.abs(this.inp('left') - this.inp('right')) > 0.1 || Math.abs(P.steer) > 0.14;
      const hbBrakeFactor = turningForDrift && Math.abs(P.v) > 5.5 ? 0.36 : 1.05;
      P.v -= Math.sign(P.v) * Math.min(Math.abs(P.v), S.brake * hbBrakeFactor * dt);
    }
    if (!boosting && P.v > S.max) {
      P.v = Math.max(S.max, P.v - 14 * dt);
    }
    P.v = clamp(P.v, -S.max * 0.25, S.max * 1.42);
    const tgt = this.inp('left') - this.inp('right');
    const counterSteering = tgt !== 0 && Math.sign(tgt) !== Math.sign(P.steer);
    const steerRate = tgt === 0 ? 10.5 : counterSteering ? 10 : 5.6;
    P.steer += (tgt - P.steer) * Math.min(1, dt * steerRate);

    // Balanced speed-sensitive steering curve with solid stability
    const sf = 1 / (1 + P.v * P.v * 0.0052);
    const ang = P.steer * S.steer * sf;
    let yaw = (P.v * Math.tan(ang)) / S.wb;

    const turning = Math.abs(P.steer) > 0.12 || Math.abs(tgt) > 0.1;
    const isHardBraking = (hb > 0 || (dn > 0 && P.v > 4.5)) && Math.abs(P.v) > 4.2;
    const isDrifting = isHardBraking && turning && Math.abs(P.v) > 5.0;

    if (isDrifting) {
      yaw *= 1.58 + Math.abs(P.steer) * 0.45;
      const steerSign = Math.sign(P.steer || tgt || 1);
      const targetLat = steerSign * Math.min(7.5, Math.abs(P.v) * 0.44);
      P.latVel += (targetLat - P.latVel) * Math.min(1, dt * 6.5);
      const targetAngle = clamp(P.steer * 0.34, -0.35, 0.35) * clamp(Math.abs(P.v) / 14, 0.35, 1);
      P.driftAngle += (targetAngle - P.driftAngle) * Math.min(1, dt * 7.5);
    } else {
      const gripRate = 4.5 + S.hand * 5.0;
      P.latVel += (0 - P.latVel) * Math.min(1, dt * gripRate);
      P.driftAngle += (0 - P.driftAngle) * Math.min(1, dt * 8.0);
    }

    const slideActive = isDrifting || isHardBraking || Math.abs(P.latVel) > 1.8;
    const driftIntensity = slideActive
      ? clamp((Math.abs(P.v) / 18) * (isDrifting ? 1.0 : 0.72), 0.22, 1)
      : 0;
    gameAudio.setDrift(driftIntensity);
    this.updateDriftParticles(dt, slideActive, driftIntensity);

    P.th += yaw * dt;
    const moveVx = Math.sin(P.th) * P.v + Math.cos(P.th) * P.latVel;
    const moveVz = Math.cos(P.th) * P.v - Math.sin(P.th) * P.latVel;
    const stepDist = Math.hypot(moveVx, moveVz) * dt;
    P.x += moveVx * dt;
    P.z += moveVz * dt;
    P.heavePhase += stepDist * 0.55;

    if (slideActive && Math.abs(P.v) > 3.6) {
      this.skidDistAccum += stepDist;
      if (this.skidDistAccum >= 0.42) {
        this.skidDistAccum = 0;
        const travelYaw = Math.atan2(moveVx, moveVz);
        this.spawnSkidMarkPair(travelYaw);
      }
    } else {
      this.skidDistAccum = 0.42;
    }

    P.bumpCD = Math.max(0, P.bumpCD - dt);

    const r = S.r;
    const fx = Math.sin(P.th);
    const fz = Math.cos(P.th);
    const obs = this.world.obstacles;
    for (let i = 0; i < obs.length; i++) {
      const o = obs[i];
      if (P.x < o.x0 - r || P.x > o.x1 + r || P.z < o.z0 - r || P.z > o.z1 + r) continue;
      const cx = clamp(P.x, o.x0, o.x1);
      const cz = clamp(P.z, o.z0, o.z1);
      let dx = P.x - cx;
      let dz = P.z - cz;
      let pen = 0;
      const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 < 1e-6) {
        const l = P.x - o.x0;
        const rt = o.x1 - P.x;
        const t = P.z - o.z0;
        const b = o.z1 - P.z;
        const m = Math.min(l, rt, t, b);
        if (m === l) {
          dx = -1;
          dz = 0;
          pen = r + l;
        } else if (m === rt) {
          dx = 1;
          dz = 0;
          pen = r + rt;
        } else if (m === t) {
          dx = 0;
          dz = -1;
          pen = r + t;
        } else {
          dx = 0;
          dz = 1;
          pen = r + b;
        }
      } else {
        const d = Math.sqrt(d2);
        dx /= d;
        dz /= d;
        pen = r - d;
      }
      P.x += dx * pen;
      P.z += dz * pen;
      const into = -P.v * (fx * dx + fz * dz);
      if (into > 0.5) {
        P.v *= 0.55;
        if (into > 3) this.registerBump(into);
      }
    }

    let hit = false;
    if (P.x > BOUND_X) {
      P.x = BOUND_X;
      hit = true;
    }
    if (P.x < -BOUND_X) {
      P.x = -BOUND_X;
      hit = true;
    }
    if (P.z > BOUND_Z) {
      P.z = BOUND_Z;
      hit = true;
    }
    if (P.z < -BOUND_Z) {
      P.z = -BOUND_Z;
      hit = true;
    }
    if (hit) {
      P.v *= 0.6;
      this.showToast('هذه نهاية خريطة القرية — ارجع للطريق', 1200);
    }

    // Clear custom pin automatically once arrived!
    if (
      this.selectedPin &&
      performance.now() - this.pinSetAt > 1500 &&
      Math.hypot(P.x - this.selectedPin.x, P.z - this.selectedPin.z) < 6
    ) {
      this.showToast(`وصلت إلى: ${this.selectedPin.name} 📍`, 1800);
      this.clearPin();
    }
  }

  private updateWalker(dt: number) {
    const W = this.W;
    const up = this.inp('up');
    const dn = this.inp('down');
    const sprint = this.inp('brake') > 0 || this.inp('boost') > 0;
    const turn = this.inp('left') - this.inp('right');
    this.isBoosting = false;

    // Detect if player is inside any mosque or standing right at its open entrance door
    let foundMosque: MosqueInfo | null = null;
    for (let i = 0; i < this.world.mosqueInfos.length; i++) {
      const m = this.world.mosqueInfos[i];
      const inside =
        Math.abs(W.x - m.cx) < m.w * 0.5 + 0.5 && Math.abs(W.z - m.cz) < m.d * 0.5 + 0.5;
      const atDoor = Math.hypot(W.x - m.doorX, W.z - m.doorZ) < 3.8;
      if (inside || atDoor) {
        foundMosque = m;
        break;
      }
    }
    this.nearMosque = foundMosque;

    // Any movement input or walking outside cancels prayer cleanly
    if (this.isPraying) {
      if (!foundMosque || up > 0 || dn > 0 || Math.abs(turn) > 0) {
        this.isPraying = false;
        this.prayTimer = 0;
        if (W.rig) applyPrayerPose(W.rig, 0);
      } else {
        W.v = 0;
        W.th = foundMosque.qiblaYaw;
        this.prayTimer += dt;
        if (this.prayTimer >= 16 && !this.prayCompletedOnce) {
          this.prayCompletedOnce = true;
          gameAudio.chimePickup();
          this.showToast('تقبل الله صلاتك 🕌', 2200);
        }
        if (W.rig) {
          W.rig.root.position.set(W.x, 0, W.z);
          W.rig.root.rotation.y = W.th;
          applyPrayerPose(W.rig, this.prayTimer);
        }
        return;
      }
    }

    W.th += turn * 2.9 * dt;

    const maxWalk = sprint ? 7.8 : 5.4;
    const tgtV = up > 0 ? maxWalk : dn > 0 ? -2.6 : 0;
    W.v += (tgtV - W.v) * Math.min(1, dt * 11);
    if (Math.abs(W.v) < 0.04 && up === 0 && dn === 0) W.v = 0;

    W.x += Math.sin(W.th) * W.v * dt;
    W.z += Math.cos(W.th) * W.v * dt;

    // Collide with walls/trees/posts using small body radius so open doors (2.6m-3.8m) are easy to enter
    const r = 0.42;
    const obs = this.world.obstacles;
    for (let i = 0; i < obs.length; i++) {
      const o = obs[i];
      if (W.x < o.x0 - r || W.x > o.x1 + r || W.z < o.z0 - r || W.z > o.z1 + r) continue;
      const cx = clamp(W.x, o.x0, o.x1);
      const cz = clamp(W.z, o.z0, o.z1);
      let dx = W.x - cx;
      let dz = W.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      let pen = 0;
      if (d2 < 1e-6) {
        const l = W.x - o.x0;
        const rt = o.x1 - W.x;
        const t = W.z - o.z0;
        const b = o.z1 - W.z;
        const m = Math.min(l, rt, t, b);
        if (m === l) {
          dx = -1;
          dz = 0;
          pen = r + l;
        } else if (m === rt) {
          dx = 1;
          dz = 0;
          pen = r + rt;
        } else if (m === t) {
          dx = 0;
          dz = -1;
          pen = r + t;
        } else {
          dx = 0;
          dz = 1;
          pen = r + b;
        }
      } else {
        const d = Math.sqrt(d2);
        dx /= d;
        dz /= d;
        pen = r - d;
      }
      W.x += dx * pen;
      W.z += dz * pen;
    }

    // Keep outside the parked player vehicle
    const pdx = W.x - this.P.x;
    const pdz = W.z - this.P.z;
    const pd = Math.hypot(pdx, pdz);
    const minVeh = this.cur.r + 0.45;
    if (pd < minVeh && pd > 0.001) {
      W.x += (pdx / pd) * (minVeh - pd);
      W.z += (pdz / pd) * (minVeh - pd);
    }

    W.x = clamp(W.x, -BOUND_X, BOUND_X);
    W.z = clamp(W.z, -BOUND_Z, BOUND_Z);

    if (
      this.selectedPin &&
      performance.now() - this.pinSetAt > 1500 &&
      Math.hypot(W.x - this.selectedPin.x, W.z - this.selectedPin.z) < 4.5
    ) {
      this.showToast(`وصلت إلى: ${this.selectedPin.name} 📍`, 1800);
      this.clearPin();
    }

    if (W.rig) {
      applyPrayerPose(W.rig, 0);
      W.rig.root.position.set(W.x, 0, W.z);
      W.rig.root.rotation.y = W.th;
      const spd = Math.abs(W.v);
      if (spd > 0.1) {
        W.phase += spd * dt * 2.6;
        const st = Math.sin(W.phase);
        W.rig.body.position.y = Math.abs(st) * 0.04;
        W.rig.legs[0].rotation.x = st * 0.58;
        W.rig.legs[1].rotation.x = -st * 0.58;
        W.rig.arms[0].rotation.x = -st * 0.46;
        W.rig.arms[1].rotation.x = st * 0.46;
      } else {
        W.rig.body.position.y = 0;
        W.rig.legs[0].rotation.x = 0;
        W.rig.legs[1].rotation.x = 0;
        W.rig.arms[0].rotation.x = 0;
        W.rig.arms[1].rotation.x = 0;
      }
    }
  }

  private spawnBloodSplash(x: number, z: number, dirX: number, dirZ: number, speed: number) {
    return;
  }

  private updateBloodEffects(dt: number) {
    for (let i = this.bloodParticles.length - 1; i >= 0; i--) {
      const b = this.bloodParticles[i];
      b.ttl -= dt;
      if (b.ttl <= 0) {
        this.scene.remove(b.mesh);
        this.bloodParticles.splice(i, 1);
        continue;
      }
      if (!b.isPool && b.mesh.position.y > 0.062) {
        b.vy -= 18 * dt;
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += b.vy * dt;
        b.mesh.position.z += b.vz * dt;
        if (b.mesh.position.y <= 0.062) {
          b.mesh.position.y = 0.062;
          b.mesh.scale.set(b.baseScale * 1.9, b.baseScale * 0.25, b.baseScale * 1.9);
          b.vx = 0;
          b.vy = 0;
          b.vz = 0;
        }
      }
      if (b.ttl < 1.6) {
        const fade = Math.max(0.01, b.ttl / 1.6);
        if (b.isPool) {
          b.mesh.scale.setScalar(b.baseScale * fade);
        } else {
          b.mesh.scale.set(b.baseScale * 1.9 * fade, b.baseScale * 0.25 * fade, b.baseScale * 1.9 * fade);
        }
      }
    }
  }

  private updateParkedBikes(dt: number) {
    const pos = this.activePos;
    const playerRadius = this.onFoot ? 0.55 : this.cur.r;
    for (const pb of this.world.parkedBikes) {
      const vis = Math.abs(pb.x - pos.x) < 240 && Math.abs(pb.z - pos.z) < 200;
      if (pb.root.visible !== vis) pb.root.visible = vis;
      if (pb.knocked) {
        pb.respawnTimer -= dt;
        pb.vy -= 18 * dt;
        pb.x += pb.vx * dt;
        pb.y += pb.vy * dt;
        pb.z += pb.vz * dt;
        if (pb.y <= 0.2) {
          pb.y = 0.2;
          if (pb.vy < -1.4) {
            pb.vy = Math.abs(pb.vy) * 0.34;
          } else {
            pb.vy = 0;
          }
          pb.vx *= Math.max(0, 1 - 5.2 * dt);
          pb.vz *= Math.max(0, 1 - 5.2 * dt);
          pb.spinX *= Math.max(0, 1 - 5.2 * dt);
          pb.spinY *= Math.max(0, 1 - 5.2 * dt);
          pb.spinZ *= Math.max(0, 1 - 5.2 * dt);
        }
        pb.root.position.set(pb.x, pb.y, pb.z);
        pb.root.rotation.x += pb.spinX * dt;
        pb.root.rotation.y += pb.spinY * dt;
        pb.root.rotation.z += pb.spinZ * dt;
        if (pb.respawnTimer <= 0) {
          pb.knocked = false;
          pb.x = pb.x0;
          pb.y = 0;
          pb.z = pb.z0;
          pb.vx = pb.vy = pb.vz = 0;
          pb.root.position.set(pb.x0, 0, pb.z0);
          pb.root.rotation.set(0, pb.ry0, 0);
        }
        continue;
      }
      if (!vis || this.screenState !== 'play') continue;
      const dx = pos.x - pb.x;
      const dz = pos.z - pb.z;
      const d = Math.hypot(dx, dz);
      const mn = playerRadius + pb.r;
      if (d < mn && d > 0.001) {
        if (!this.onFoot && Math.abs(this.P.v) > 3.0) {
          const spd = Math.abs(this.P.v);
          const dirX = -dx / d;
          const dirZ = -dz / d;
          const carFx = Math.sin(this.P.th) * Math.sign(this.P.v || 1);
          const carFz = Math.cos(this.P.th) * Math.sign(this.P.v || 1);
          const lx = dirX * 0.52 + carFx * 0.48;
          const lz = dirZ * 0.52 + carFz * 0.48;
          const lLen = Math.hypot(lx, lz) || 1;
          const launchH = Math.min(24, 6.2 + spd * 0.78);
          pb.knocked = true;
          pb.y = 0.25;
          pb.vx = (lx / lLen) * launchH;
          pb.vz = (lz / lLen) * launchH;
          pb.vy = Math.min(13.5, 4.6 + spd * 0.42);
          pb.spinX = (Math.random() - 0.5) * 14;
          pb.spinY = (Math.random() < 0.5 ? -1 : 1) * (5 + spd * 0.4);
          pb.spinZ = (Math.random() < 0.5 ? -1 : 1) * (8 + spd * 0.35);
          pb.respawnTimer = 8.5;
          this.registerBump(spd);
          this.P.v *= 0.9;
        } else {
          const push = mn - d;
          if (this.onFoot) {
            this.W.x += (dx / d) * push;
            this.W.z += (dz / d) * push;
          } else {
            this.P.x += (dx / d) * push;
            this.P.z += (dz / d) * push;
            this.P.v *= 0.7;
          }
        }
      }
    }
  }

  private updateNPC(dt: number) {
    const pos = this.activePos;
    const playerRadius = this.onFoot ? 0.55 : this.cur.r;
    const trainX = this.world.train.position.x;

    // Reset reusable moving-car sensor buffer for pedestrians/walkers
    const sensors = this.movingCarSensors;
    sensors.length = 0;
    if (!this.onFoot) {
      sensors.push({
        x: this.P.x,
        z: this.P.z,
        fx: Math.sin(this.P.th) * (this.P.v >= 0 ? 1 : -1),
        fz: Math.cos(this.P.th) * (this.P.v >= 0 ? 1 : -1),
        speed: Math.abs(this.P.v),
        r: this.cur.r,
      });
    }

    for (const n of this.world.NPCS) {
      if (n.knocked) {
        n.respawnTimer -= dt;
        n.vy -= 18 * dt;
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        n.z += n.vz * dt;
        if (n.y <= 0.2) {
          n.y = 0.2;
          if (n.vy < -1.4) {
            n.vy = Math.abs(n.vy) * 0.34;
          } else {
            n.vy = 0;
          }
          n.vx *= Math.max(0, 1 - 5.2 * dt);
          n.vz *= Math.max(0, 1 - 5.2 * dt);
          n.spinX *= Math.max(0, 1 - 5.2 * dt);
          n.spinY *= Math.max(0, 1 - 5.2 * dt);
          n.spinZ *= Math.max(0, 1 - 5.2 * dt);
        }
        n.root.position.set(n.x, n.y, n.z);
        n.root.rotation.x += n.spinX * dt;
        n.root.rotation.y += n.spinY * dt;
        n.root.rotation.z += n.spinZ * dt;
        if (n.respawnTimer <= 0) {
          n.knocked = false;
          n.y = 0;
          n.vx = n.vy = n.vz = 0;
          n.v = 0;
          if (n.axis === 'x') n.z = n.laneCoord;
          else n.x = n.laneCoord;
          n.root.position.set(n.x, 0, n.z);
          n.root.rotation.set(
            0,
            n.axis === 'x' ? (n.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : n.dir > 0 ? 0 : Math.PI,
            0
          );
        }
        n.root.visible = Math.abs(n.x - pos.x) < 260 && Math.abs(n.z - pos.z) < 260;
        continue;
      }

      let tgt = n.cruise;
      if (n.axis === 'x') {
        const rel = (pos.x - n.x) * n.dir;
        if (rel > 0 && rel < 15 && Math.abs(pos.z - n.z) < 3.4) tgt = 0;
      } else {
        const rel = (pos.z - n.z) * n.dir;
        if (rel > 0 && rel < 15 && Math.abs(pos.x - n.x) < 3.4) tgt = 0;
        // Wait cleanly at railway crossing when train is passing
        const railAhead = (RAIL_Z - n.z) * n.dir;
        if (railAhead > 2.5 && railAhead < 17 && Math.abs(trainX - n.x) < 42) tgt = 0;
      }

      // Obey 3D traffic signals at village intersections!
      let atSignaledBox = false;
      const signals = this.world.trafficSignals;
      for (let i = 0; i < signals.length; i++) {
        const sig = signals[i];
        if (n.axis === 'x') {
          if (Math.abs(n.z - sig.z) < 10.5) {
            if (Math.abs(n.x - sig.x) < 22) atSignaledBox = true;
            const distToStop = (sig.x - n.dir * sig.stopDistX - n.x) * n.dir;
            if (sig.ewState !== 'green' && distToStop > -0.6 && distToStop < 26) {
              tgt = Math.min(tgt, distToStop <= 2.0 ? 0 : Math.max(0, (distToStop - 1.5) * 0.72));
            }
          }
        } else if (Math.abs(n.x - sig.x) < 7.0) {
          if (Math.abs(n.z - sig.z) < 22) atSignaledBox = true;
          const distToStop = (sig.z - n.dir * sig.stopDistZ - n.z) * n.dir;
          if (sig.nsState !== 'green' && distToStop > -0.6 && distToStop < 26) {
            tgt = Math.min(tgt, distToStop <= 2.0 ? 0 : Math.max(0, (distToStop - 1.5) * 0.72));
          }
        }
      }

      const lap = n.laneMax - n.laneMin;
      for (const other of this.world.NPCS) {
        if (other === n || other.knocked) continue;
        if (other.axis === n.axis) {
          if (n.axis === 'x') {
            if (Math.abs(other.z - n.z) > 1.5) continue;
            const gap = n.wrap
              ? (((other.x - n.x) * n.dir) + lap) % lap
              : (other.x - n.x) * n.dir;
            if (gap > 0 && gap < 15) tgt = Math.min(tgt, Math.max(0, other.v + (gap - 8) * 0.9));
          } else {
            if (Math.abs(other.x - n.x) > 1.5) continue;
            const gap = (other.z - n.z) * n.dir;
            if (gap > 0 && gap < 15) tgt = Math.min(tgt, Math.max(0, other.v + (gap - 8) * 0.9));
          }
        } else {
          // Cross-traffic yielding: only yield if unsignaled OR cross vehicle is actively clearing inside the box
          if (n.axis === 'x') {
            const ahead = (other.x - n.x) * n.dir;
            const zDist = Math.abs(other.z - n.z);
            if ((!atSignaledBox && ahead > 2 && ahead < 13 && zDist < 10.5) || (ahead > 1.5 && ahead < 8.5 && zDist < 6.5)) {
              tgt = 0;
            }
          } else {
            const ahead = (other.z - n.z) * n.dir;
            const xDist = Math.abs(other.x - n.x);
            if ((!atSignaledBox && ahead > 2 && ahead < 13 && xDist < 10.5) || (ahead > 1.5 && ahead < 8.5 && xDist < 6.5)) {
              tgt = 0;
            }
          }
        }
      }

      n.v += (tgt - n.v) * Math.min(1, dt * (tgt < n.v ? 4.4 : 1.05));
      if (n.v < 0.15 && tgt > 0.3) {
        n.stuckTime = (n.stuckTime || 0) + dt;
        if (n.stuckTime > 1.2) {
          n.v = n.cruise * 0.95;
          n.stuckTime = 0;
        }
      } else {
        n.stuckTime = 0;
      }
      if (n.axis === 'x') {
        n.x += n.dir * n.v * dt;
        if (n.wrap) {
          if (n.x > n.laneMax) n.x = n.laneMin;
          if (n.x < n.laneMin) n.x = n.laneMax;
        } else {
          if (n.x > n.laneMax) {
            n.x = n.laneMax;
            n.dir = -1;
            n.laneCoord += n.laneOffset * 2 * n.dir;
          } else if (n.x < n.laneMin) {
            n.x = n.laneMin;
            n.dir = 1;
            n.laneCoord += n.laneOffset * 2 * n.dir;
          }
        }
        n.z = n.laneCoord; // Locked strictly onto asphalt lane
      } else {
        n.z += n.dir * n.v * dt;
        if (n.z > n.laneMax) {
          n.z = n.laneMax;
          n.dir = -1;
          n.laneCoord -= n.laneOffset * 2 * n.dir;
        } else if (n.z < n.laneMin) {
          n.z = n.laneMin;
          n.dir = 1;
          n.laneCoord -= n.laneOffset * 2 * n.dir;
        }
        n.x = n.laneCoord; // Locked strictly onto asphalt lane
      }

      if (this.screenState === 'play') {
        const dx = pos.x - n.x;
        const dz = pos.z - n.z;
        const d = Math.hypot(dx, dz);
        const mn = playerRadius + n.r;
        if (d < mn && d > 0.001) {
          if (!this.onFoot && n.type === 'moto' && Math.abs(this.P.v) > 3.0) {
            // Launch struck motorcycle flying spinning through the air!
            const spd = Math.abs(this.P.v);
            const dirX = -dx / d;
            const dirZ = -dz / d;
            const carFx = Math.sin(this.P.th) * Math.sign(this.P.v || 1);
            const carFz = Math.cos(this.P.th) * Math.sign(this.P.v || 1);
            const lx = dirX * 0.52 + carFx * 0.48;
            const lz = dirZ * 0.52 + carFz * 0.48;
            const lLen = Math.hypot(lx, lz) || 1;
            const launchH = Math.min(24, 6.5 + spd * 0.8);
            n.knocked = true;
            n.y = 0.25;
            n.vx = (lx / lLen) * launchH;
            n.vz = (lz / lLen) * launchH;
            n.vy = Math.min(13.5, 4.8 + spd * 0.42);
            n.spinX = (Math.random() - 0.5) * 14;
            n.spinY = (Math.random() < 0.5 ? -1 : 1) * (5 + spd * 0.4);
            n.spinZ = (Math.random() < 0.5 ? -1 : 1) * (8 + spd * 0.35);
            n.respawnTimer = 7.5;
            this.registerBump(spd);
            this.P.v *= 0.88;
            continue;
          }
          const push = mn - d;
          if (this.onFoot) {
            this.W.x += (dx / d) * push;
            this.W.z += (dz / d) * push;
            n.v = 0;
          } else {
            this.P.x += (dx / d) * push * 0.85;
            this.P.z += (dz / d) * push * 0.85;
            n.v = 0;
            if (Math.abs(this.P.v) > 3) this.registerBump(Math.abs(this.P.v));
            this.P.v *= 0.7;
          }
        }
      }

      n.root.position.set(n.x, 0, n.z);
      n.root.rotation.set(
        0,
        n.axis === 'x' ? (n.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : n.dir > 0 ? 0 : Math.PI,
        0
      );
      n.tires.forEach((t) => {
        t.rotation.x += (n.v * dt) / n.rad;
      });
      const vis = Math.abs(n.x - pos.x) < 260 && Math.abs(n.z - pos.z) < 260;
      n.root.visible = vis;
      if (vis && Math.abs(n.x - pos.x) < 170 && Math.abs(n.z - pos.z) < 170) {
        sensors.push({
          x: n.x,
          z: n.z,
          fx: n.axis === 'x' ? n.dir : 0,
          fz: n.axis === 'z' ? n.dir : 0,
          speed: n.v,
          r: n.r,
        });
      }
      const casting = !this.isSoftwareGl && Math.hypot(n.x - pos.x, n.z - pos.z) < 42;
      if (casting !== n.casting) {
        n.casting = casting;
        n.shadows.forEach((obj) => {
          obj.castShadow = casting;
        });
      }
    }
  }

  private updatePedestrians(dt: number) {
    const pos = this.activePos;
    const rad = this.onFoot ? 0.85 : this.cur.r + 0.55;
    const sensors = this.movingCarSensors;
    const carHitActive = this.screenState === 'play' && !this.onFoot && Math.abs(this.P.v) > 3.2;
    const carSpd = Math.abs(this.P.v);
    const carFx = Math.sin(this.P.th) * Math.sign(this.P.v || 1);
    const carFz = Math.cos(this.P.th) * Math.sign(this.P.v || 1);

    for (const walker of this.world.pedestrians) {
      const { root, body, legs, arms, alongX, offset, low, high } = walker;
      if (walker.downTimer > 0) {
        walker.downTimer -= dt;
        walker.vy -= 18 * dt;
        walker.kx += walker.vx * dt;
        walker.kz += walker.vz * dt;
        walker.ky += walker.vy * dt;
        if (walker.ky <= 0.14) {
          walker.ky = 0.14;
          walker.vy = 0;
          walker.vx *= Math.max(0, 1 - 6.5 * dt);
          walker.vz *= Math.max(0, 1 - 6.5 * dt);
        }
        root.position.set(walker.kx, walker.ky, walker.kz);
        root.rotation.set(walker.fallSide * (Math.PI / 2 - 0.08), walker.fallYaw, 0);
        legs[0].rotation.x = 0.25;
        legs[1].rotation.x = -0.25;
        arms[0].rotation.x = -0.35;
        arms[1].rotation.x = 0.28;
        if (walker.downTimer <= 0) {
          root.rotation.set(0, alongX ? (walker.dir * Math.PI) / 2 : walker.dir > 0 ? 0 : Math.PI, 0);
          legs[0].rotation.x = 0;
          legs[1].rotation.x = 0;
          arms[0].rotation.x = 0;
          arms[1].rotation.x = 0;
        }
        continue;
      }

      const curX = alongX ? walker.distance : offset;
      const curZ = alongX ? offset : walker.distance;
      const vis = Math.abs(curX - pos.x) < 165 && Math.abs(curZ - pos.z) < 165;
      if (root.visible !== vis) root.visible = vis;
      if (!vis) continue;

      if (carHitActive) {
        const dx = curX - pos.x;
        const dz = curZ - pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist < this.cur.r + 0.55) {
          const ad = dist || 1;
          const hx = (dx / ad) * 0.5 + carFx * 0.5;
          const hz = (dz / ad) * 0.5 + carFz * 0.5;
          const hl = Math.hypot(hx, hz) || 1;
          walker.downTimer = 11.0;
          walker.kx = curX;
          walker.ky = 0.16;
          walker.kz = curZ;
          walker.vx = (hx / hl) * Math.min(14, 3.8 + carSpd * 0.52);
          walker.vz = (hz / hl) * Math.min(14, 3.8 + carSpd * 0.52);
          walker.vy = Math.min(6.2, 2.2 + carSpd * 0.24);
          walker.fallYaw = Math.atan2(hx, hz);
          walker.fallSide = Math.random() < 0.5 ? 1 : -1;
          this.registerBump(carSpd);
          this.spawnBloodSplash(curX + (hx / hl) * 0.3, curZ + (hz / hl) * 0.3, hx / hl, hz / hl, carSpd);
          continue;
        }
      }

      const next = clamp(walker.distance + walker.dir * walker.speed * dt, low, high);
      const nextX = alongX ? next : offset;
      const nextZ = alongX ? offset : next;

      // Pedestrians watch for approaching cars (player or NPC) and wait cleanly until the car passes!
      let blocked = this.screenState === 'play' && Math.hypot(nextX - pos.x, nextZ - pos.z) < rad;
      if (!blocked) {
        for (let i = 0; i < sensors.length; i++) {
          const c = sensors[i];
          const dx = nextX - c.x;
          const dz = nextZ - c.z;
          const d2 = dx * dx + dz * dz;
          if (d2 > 169) continue;
          if (d2 < (c.r + 1.8) * (c.r + 1.8)) {
            blocked = true;
            break;
          }
          if (c.speed > 0.55) {
            const ahead = dx * c.fx + dz * c.fz;
            const side = Math.abs(dx * c.fz - dz * c.fx);
            if (ahead > -0.8 && ahead < 12.5 && side < c.r + 2.0) {
              blocked = true;
              break;
            }
          }
        }
      }

      if (!blocked) {
        walker.phase += Math.abs(next - walker.distance) * 7;
        walker.distance = next;
        if (next === low || next === high) walker.dir = next === low ? 1 : -1;
      }
      root.position.set(alongX ? walker.distance : offset, 0, alongX ? offset : walker.distance);
      root.rotation.y = alongX ? (walker.dir * Math.PI) / 2 : walker.dir > 0 ? 0 : Math.PI;
      if (blocked) {
        body.position.y = 0;
        legs[0].rotation.x = 0;
        legs[1].rotation.x = 0;
        arms[0].rotation.x = 0;
        arms[1].rotation.x = 0;
      } else {
        const stride = Math.sin(walker.phase);
        body.position.y = Math.abs(stride) * 0.034;
        legs[0].rotation.x = stride * 0.55;
        legs[1].rotation.x = -stride * 0.55;
        arms[0].rotation.x = -stride * 0.42;
        arms[1].rotation.x = stride * 0.42;
      }
    }
  }

  private updateStreetLighting(dt: number) {
    if (!this.isNight) return;
    this.streetLightTimer -= dt;
    if (this.streetLightTimer > 0) return;
    this.streetLightTimer = 0.25;
    const pos = this.activePos;
    const poles = this.world.poleList;
    const lights = this.world.streetLights;
    const nLights = lights.length;
    const maxD2 = 32 * 32;
    const bestD2 = [Infinity, Infinity, Infinity, Infinity];
    const bestIdx = [-1, -1, -1, -1];
    for (let i = 0; i < poles.length; i++) {
      const p = poles[i];
      const dx = p.x - pos.x;
      const dz = p.z - pos.z;
      const d2 = dx * dx + dz * dz;
      if (d2 >= maxD2) continue;
      for (let slot = 0; slot < nLights; slot++) {
        if (d2 < bestD2[slot]) {
          for (let s = nLights - 1; s > slot; s--) {
            bestD2[s] = bestD2[s - 1];
            bestIdx[s] = bestIdx[s - 1];
          }
          bestD2[slot] = d2;
          bestIdx[slot] = i;
          break;
        }
      }
    }
    for (let i = 0; i < nLights; i++) {
      const light = lights[i];
      const idx = bestIdx[i];
      if (idx >= 0) {
        const p = poles[idx];
        light.intensity = 1.05;
        light.position.set(p.x + p.dx, 5.9, p.z + p.dz);
      } else {
        light.intensity = 0;
      }
    }
  }

  private updateEngineSound() {
    const ctx = gameAudio.ctx;
    const e = gameAudio.eng;
    if (!ctx || !e) return;
    const t = ctx.currentTime;
    const E = this.cur.eng;
    const sp = this.onFoot ? 0 : clamp(Math.abs(this.P.v) / (this.cur.max * (this.isBoosting ? 1.25 : 1)), 0, 1);
    let gi = 0;
    while (gi < GEARS.length - 2 && sp > GEARS[gi + 1]) gi++;
    const frac = clamp((sp - GEARS[gi]) / (GEARS[gi + 1] - GEARS[gi]), 0, 1);
    const thr =
      !this.onFoot && this.screenState === 'play' && this.fuel > 0
        ? this.isBoosting
          ? 1.25
          : this.inp('up')
            ? 1
            : this.inp('down')
              ? 0.4
              : 0
        : 0;
    const rpm = this.fuel > 0 ? 0.2 + 0.8 * frac * (0.45 + 0.55 * (sp > 0.02 ? 1 : 0)) : 0;
    const f = E.base * (0.7 + rpm * 2.6) * (this.isBoosting ? 1.18 : 1);
    e.o1.frequency.setTargetAtTime(f, t, 0.05);
    e.o2.frequency.setTargetAtTime(f * 0.5, t, 0.05);
    e.lp.frequency.setTargetAtTime(E.cut * (0.6 + rpm) + thr * (this.isBoosting ? 850 : 500), t, 0.08);
    const vol =
      !this.onFoot && this.screenState === 'play' && this.fuel > 0
        ? 0.065 + 0.13 * Math.min(1.25, thr) + 0.065 * rpm + (this.isBoosting ? 0.035 : 0)
        : 0;
    e.eg.gain.setTargetAtTime(vol, t, 0.06);
    e.lg.gain.setTargetAtTime(vol * E.lfo * 0.3, t, 0.06);
    e.lfo.frequency.setTargetAtTime(clamp(f / (this.curType === 'tuk' ? 2.2 : 4), 6, 40), t, 0.1);

    // Market ambiance when near any market or cafe
    const pos = this.activePos;
    let nearMarket = Infinity;
    for (let i = 0; i < MARKET_LOCS.length; i++) {
      const l = MARKET_LOCS[i];
      const d = Math.hypot(pos.x - l.x, pos.z - l.z);
      if (d < nearMarket) nearMarket = d;
    }
    gameAudio.updateMarketAmbiance(nearMarket, this.screenState === 'play' && !document.hidden);
  }

  private newPassenger() {
    if (this.online.connected && !this.online.isLeader) return;
    let c: PlaceDef;
    const beachLoc = LOCS.find((l) => l.n === 'كورنيش وشاطئ البحر');
    if (beachLoc && this.P.z > 340 && Math.random() < 0.45 && this.M.lastDest !== beachLoc) {
      c = beachLoc;
    } else {
      let guard = 0;
      do {
        c = gpick(LOCS);
        guard++;
      } while ((c === this.M.lastDest || Math.hypot(c.x - this.P.x, c.z - this.P.z) < 35) && guard < 50);
    }

    this.M.pick = c;
    this.M.st = 'toPickup';
    this.M.bumps = 0;
    this.M.t = 0;
    this.jobIndex = this.M.rides % JOBS.length;

    if (this.wedding) {
      this.M.pick = { n: 'بداية زفة العريس', x: -70, z: 3 };
      this.M.dest = LOCS.find((l) => l.n === PLACES[WEDDING_STOPS[this.weddingStep]].n) || LOCS[0];
      this.M.st = 'toDest';
      this.M.limit = 300;
      this.M.phrase = 'زفة العريس — ' + this.M.dest.n;
      this.mkPick.visible = false;
      this.mkDest.visible = true;
      this.mkDest.position.set(this.M.dest.x, 0, this.M.dest.z);
      this.syncMission();
      return;
    }

    if (this.M.fig) this.scene.remove(this.M.fig);
    this.M.fig = this.makePassenger();
    this.M.fig.position.set(c.x, 0, c.z);
    this.scene.add(this.M.fig);
    this.mkPick.position.set(c.x, 0, c.z);
    this.mkPick.visible = true;
    this.mkDest.visible = false;
    this.showToast(JOBS[this.jobIndex] + ' — ' + c.n, 1800);
    this.syncMission();
  }

  private boardPassenger() {
    let d: PlaceDef;
    const beachLoc = LOCS.find((l) => l.n === 'كورنيش وشاطئ البحر');
    if (beachLoc && this.M.pick !== beachLoc && this.P.z < 340 && Math.random() < 0.16) {
      d = beachLoc;
    } else {
      let guard = 0;
      do {
        d = gpick(LOCS);
        guard++;
      } while (d === this.M.pick && guard < 50);
    }
    this.M.dest = d;
    this.M.st = 'toDest';
    this.M.t = 0;
    this.M.bumps = 0;
    const dist = Math.hypot(d.x - (this.M.pick?.x || 0), d.z - (this.M.pick?.z || 0));
    this.M.limit = (dist * 1.5) / 9 + 25;
    this.M.phrase = gpick(PHRASES).replace('{d}', d.n);
    if (this.M.fig) {
      this.scene.remove(this.M.fig);
      this.M.fig = null;
    }
    this.mkPick.visible = false;
    this.mkDest.position.set(d.x, 0, d.z);
    this.mkDest.visible = true;
    gameAudio.chimePickup();
    this.showToast('بدأ المشوار ✔ — الوجهة: ' + d.n, 1800);
    this.syncMission();
  }

  private dropPassenger() {
    if (this.wedding) {
      this.weddingStep++;
      if (this.weddingStep < WEDDING_STOPS.length) {
        this.M.pick = this.M.dest;
        this.M.dest = LOCS.find((l) => l.n === PLACES[WEDDING_STOPS[this.weddingStep]].n) || LOCS[0];
        this.M.phrase = 'زفة العريس — ' + this.M.dest.n;
        this.mkDest.position.set(this.M.dest.x, 0, this.M.dest.z);
        gameAudio.chimePickup();
        this.syncMission();
        return;
      }
      this.M.money += weddingReward(this.weddingStep);
      this.M.rides++;
      this.wedding = false;
      this.weddingDesired = false;
      this.M.st = 'wait';
      this.M.nextIn = 3;
      this.mkDest.visible = false;
      this.showToast('ألف مبروك للعريس! مكافأة الزفة ١٥٠ ج.م', 2600);
      this.saveGame();
      gameAudio.chimeCash();
      this.syncMission();
      return;
    }

    const S = this.cur;
    const dist = Math.hypot((this.M.dest?.x || 0) - (this.M.pick?.x || 0), (this.M.dest?.z || 0) - (this.M.pick?.z || 0));
    const base = Math.round((12 + dist * 0.1) * S.fare);
    const late = this.M.t > this.M.limit;
    const fare = late ? Math.round(base * 0.7) : base;
    const tip = late ? 0 : Math.max(0, Math.round(base * 0.35 * (1 - this.M.t / this.M.limit)) - this.M.bumps * 2);
    const hosnaBonus =
      this.M.pick?.n === 'موقف كوبري الحصنة' || this.M.dest?.n === 'موقف كوبري الحصنة' ? 15 : 0;
    const isBeachTrip =
      (this.M.pick?.n && /كورنيش|شاطئ/.test(this.M.pick.n)) ||
      (this.M.dest?.n && /كورنيش|شاطئ/.test(this.M.dest.n));
    const beachBonus = isBeachTrip ? 15 : 0;
    const total = fare + tip + hosnaBonus + beachBonus;
    this.M.money += total;
    this.M.rides++;
    this.saveGame();
    gameAudio.chimeCash();
    this.showToast(
      'وصلنا! الأجرة ' +
        AR(fare) +
        ' ج.م' +
        (tip > 0 ? ' + إكرامية ' + AR(tip) + ' ج.م' : '') +
        (hosnaBonus > 0 ? ' + حافز موقف الحصنة ١٥ ج.م' : '') +
        (beachBonus > 0 ? ' + حافز مشوار الكورنيش ١٥ ج.م' : '') +
        (late ? ' (تأخرت شوية 😅)' : ''),
      2600
    );
    this.M.lastDest = this.M.dest;
    this.M.st = 'wait';
    this.M.nextIn = 2.6;
    this.mkDest.visible = false;
    this.M.phrase = '';
    this.syncMission();
  }

  private updateMission(dt: number) {
    this.M.anim += dt;
    this.mkPick.userData.ring.scale.setScalar(1 + Math.sin(this.M.anim * 4) * 0.06);
    this.mkDest.userData.ring.scale.setScalar(1 + Math.sin(this.M.anim * 4) * 0.06);
    this.mkPick.userData.arrow.position.y = 6 + Math.sin(this.M.anim * 3) * 0.6;
    this.mkDest.userData.arrow.position.y = 6 + Math.sin(this.M.anim * 3) * 0.6;
    if (this.mkPin.visible) {
      this.mkPin.userData.ring.scale.setScalar(1 + Math.sin(this.M.anim * 5) * 0.14);
      if (this.mkPin.userData.outerRing) {
        this.mkPin.userData.outerRing.scale.setScalar(1 + Math.cos(this.M.anim * 4.5) * 0.14);
      }
      this.mkPin.userData.arrow.position.y = 7.5 + Math.sin(this.M.anim * 4) * 0.9;
      this.mkPin.userData.arrow.rotation.y += dt * 2.2;
    }
    if (this.M.fig && this.M.fig.userData.arm) {
      this.M.fig.userData.arm.rotation.z = -2.5 + Math.sin(this.M.anim * 8) * 0.45;
      this.M.fig.position.y = Math.abs(Math.sin(this.M.anim * 3)) * 0.06;
    }
    if (this.screenState !== 'play') return;
    if (this.M.st === 'wait') {
      this.M.nextIn -= dt;
      if (this.M.nextIn <= 0) this.newPassenger();
      return;
    }
    const tg = this.M.st === 'toPickup' ? this.M.pick : this.M.dest;
    if (!tg) return;
    const pos = this.activePos;
    const speed = this.onFoot ? Math.abs(this.W.v) : Math.abs(this.P.v);
    this.M.dist = Math.hypot(pos.x - tg.x, pos.z - tg.z);
    if (this.M.st === 'toDest') this.M.t += dt;
    if (this.M.dist < 4.3) {
      if (speed < 7) {
        if (this.online.connected && !this.online.isLeader) {
          if (performance.now() - this.online.actionAt > 800) {
            this.online.actionAt = performance.now();
            this.sendNet({ kind: 'action', action: this.M.st });
          }
        } else if (this.M.st === 'toPickup') {
          this.boardPassenger();
        } else {
          this.dropPassenger();
        }
      } else {
        this.showToast('هدّي السرعة عشان ' + (this.M.st === 'toPickup' ? 'الراكب يركب' : 'الراكب ينزل'), 500);
      }
    }
  }

  private updateVisuals(dt: number) {
    const P = this.P;
    P.root.position.set(P.x, 0, P.z);
    P.root.rotation.y = P.th;
    const acc = (P.v - P.prevV) / Math.max(dt, 0.001);
    P.prevV = P.v;
    const sfVisual = 1 / (1 + P.v * P.v * 0.0052);
    const yawApprox = (P.v * Math.tan(P.steer * this.cur.steer * sfVisual)) / this.cur.wb;
    const rollStiffness = 1.28 - this.cur.hand * 0.48;
    const tp = clamp(-acc * 0.0058, -0.068, 0.068);
    const latAccel = P.v * yawApprox + P.latVel * 1.45;
    const tr = clamp(latAccel * 0.0105 * rollStiffness, -0.105, 0.105);
    P.pitch += (tp - P.pitch) * Math.min(1, dt * 8);
    P.roll += (tr - P.roll) * Math.min(1, dt * 8);
    if (P.model) {
      P.model.rotation.x = P.pitch;
      P.model.rotation.z = P.roll;
      P.model.rotation.y = P.driftAngle;
      P.model.position.y = Math.sin(P.heavePhase) * 0.011 * Math.min(1, Math.abs(P.v) / 15);
    }
    P.tires.forEach((t) => {
      t.rotation.x += (P.v * dt) / P.rad;
    });
    P.steerP.forEach((p) => {
      p.rotation.y = P.steer * this.cur.steer * 0.8;
    });
    if (P.tail) {
      const br =
        !this.onFoot &&
        this.screenState === 'play' &&
        ((this.inp('down') && P.v > 0.4) || !!this.inp('brake'));
      P.tail.color.setHex(br ? BRAKE_LIGHT : REAR_LIGHT);
    }
    if (this.boostFlames) {
      const showFlames = !this.onFoot && this.screenState === 'play' && this.isBoosting;
      this.boostFlames.visible = showFlames;
      if (showFlames) {
        this.boostFlameTime += dt * 36;
        const speedScale = 0.85 + Math.min(0.65, Math.abs(P.v) / Math.max(1, this.cur.max) * 0.55);
        const flickerZ = speedScale + Math.sin(this.boostFlameTime) * 0.18 + Math.cos(this.boostFlameTime * 1.7) * 0.1;
        const flickerXY = 0.92 + Math.sin(this.boostFlameTime * 1.3) * 0.14;
        this.boostFlames.scale.set(flickerXY, flickerXY, flickerZ);
      }
    }
    const pos = this.activePos;
    const lightOffset = this.isNight ? this.MOON_OFF : this.SUN_OFF;
    this.moonlight.position.set(pos.x + lightOffset.x, lightOffset.y, pos.z + lightOffset.z);
    this.moonlight.target.position.set(pos.x, 0, pos.z);
  }

  private updateCamera(dt: number) {
    const P = this.P;
    if (this.screenState === 'menu') {
      this.menuAng += dt * 0.35;
      const r0 = this.cur.r * 3.4 + 4;
      this.camera.position.set(P.x + Math.sin(this.menuAng) * r0, 2.8, P.z + Math.cos(this.menuAng) * r0);
      this.camera.lookAt(P.x, 1.0, P.z);
      if (Math.abs(this.camera.fov - 50) > 0.1) {
        this.camera.fov = 50;
        this.camera.updateProjectionMatrix();
      }
      return;
    }

    // Smooth exponential easing on mouse & touch orbit targets so camera motion feels buttery and fluid
    const mouseEase = 1 - Math.exp(-dt * 11.5);
    if (this.mouseLocked) {
      this.mouseYawOffset += (this.targetMouseYawOffset - this.mouseYawOffset) * mouseEase;
      this.mousePitch += (this.targetMousePitch - this.mousePitch) * mouseEase;
      if (this.onFoot && !this.isPraying && Math.abs(this.mouseTurnAccum) > 1e-6) {
        const turnStep = this.mouseTurnAccum * (1 - Math.exp(-dt * 12.5));
        this.W.th += turnStep;
        this.mouseTurnAccum -= turnStep;
      }
    } else {
      this.mouseYawOffset += (0 - this.mouseYawOffset) * mouseEase;
      this.mousePitch += (0 - this.mousePitch) * mouseEase;
      this.mouseTurnAccum = 0;

      const hasOrbitOffset =
        Math.abs(angDiff(0, this.targetTouchYawOffset)) > 0.004 ||
        Math.abs(angDiff(0, this.touchYawOffset)) > 0.004 ||
        Math.abs(this.targetTouchPitch) > 0.004 ||
        Math.abs(this.touchPitch) > 0.004;

      if (hasOrbitOffset && !this.touchOrbitDragging) {
        const movingForward = this.onFoot ? this.W.v > 0.45 : this.P.v > 0.75;
        if (movingForward) {
          this.touchOrbitIdleTime += dt;
        } else if (!this.touchOrbitRecenter) {
          this.touchOrbitIdleTime = 0;
        }
        if (this.touchOrbitRecenter || this.touchOrbitIdleTime >= 3.0) {
          const recRate = this.touchOrbitRecenter ? 7.5 : 2.6;
          const recFactor = 1 - Math.exp(-dt * recRate);
          this.targetTouchYawOffset += angDiff(0, this.targetTouchYawOffset) * recFactor;
          this.targetTouchPitch += (0 - this.targetTouchPitch) * recFactor;
          if (
            Math.abs(angDiff(0, this.targetTouchYawOffset)) < 0.004 &&
            Math.abs(angDiff(0, this.touchYawOffset)) < 0.004 &&
            Math.abs(this.targetTouchPitch) < 0.004 &&
            Math.abs(this.touchPitch) < 0.004
          ) {
            this.touchYawOffset = 0;
            this.targetTouchYawOffset = 0;
            this.touchPitch = 0;
            this.targetTouchPitch = 0;
            this.touchOrbitRecenter = false;
            this.touchOrbitIdleTime = 0;
          }
        }
      }

      const touchEase = 1 - Math.exp(-dt * (this.touchOrbitDragging ? 22 : 12));
      this.touchYawOffset += (this.targetTouchYawOffset - this.touchYawOffset) * touchEase;
      this.touchPitch += (this.targetTouchPitch - this.touchPitch) * touchEase;
    }

    const activeYawOff = this.mouseLocked ? this.mouseYawOffset : this.touchYawOffset + this.mouseYawOffset;
    const activePitch = clamp(
      this.mouseLocked ? this.mousePitch : this.touchPitch + this.mousePitch,
      -0.42,
      0.72
    );
    const orbitBusy =
      this.mouseLocked ||
      this.touchOrbitDragging ||
      Math.abs(angDiff(0, activeYawOff)) > 0.02 ||
      Math.abs(activePitch) > 0.02;

    if (this.onFoot) {
      const W = this.W;
      if (this.isPraying) {
        const angle = W.th - 0.65 + activeYawOff;
        const pitch = activePitch;
        const rPray = 3.3 * Math.cos(pitch * 0.5);
        const hPray = Math.max(0.75, 1.85 + rPray * Math.sin(pitch) * 0.85);
        this._desCam.set(W.x - Math.sin(angle) * rPray, hPray, W.z - Math.cos(angle) * rPray);
        this._desLook.set(W.x, 0.85 - Math.sin(pitch) * 0.6, W.z);
        this.camera.position.lerp(this._desCam, 1 - Math.exp(-dt * (orbitBusy ? 15 : 6)));
        this._camLook.lerp(this._desLook, 1 - Math.exp(-dt * 16));
        this.camera.lookAt(this._camLook);
        if (Math.abs(this.camera.fov - 58) > 0.1) {
          this.camera.fov += (58 - this.camera.fov) * Math.min(1, dt * 5);
          this.camera.updateProjectionMatrix();
        }
        return;
      }
      const followRate = orbitBusy ? 13 : 7;
      this.camH += angDiff(W.th, this.camH) * (1 - Math.exp(-dt * followRate));
      const pitch = activePitch;
      if (this.camMode === 3) {
        const ey = 1.62;
        const viewAngle = W.th + activeYawOff;
        this.camera.position.set(W.x + Math.sin(W.th) * 0.18, ey, W.z + Math.cos(W.th) * 0.18);
        this.camera.lookAt(
          W.x + Math.sin(viewAngle) * 8,
          ey - 0.1 - Math.sin(pitch) * 4.5,
          W.z + Math.cos(viewAngle) * 8
        );
      } else {
        const viewAngle = this.camH + activeYawOff;
        const baseD = this.camMode === 2 ? 11 : 4.1;
        const baseH = this.camMode === 2 ? 15 : 2.15;
        const d = baseD * Math.cos(pitch * 0.55);
        const h = Math.max(0.7, baseH + d * Math.sin(pitch) * 0.85);
        const fx = Math.sin(viewAngle);
        const fz = Math.cos(viewAngle);
        this._desCam.set(W.x - fx * d, h, W.z - fz * d);
        this._desLook.set(
          W.x + fx * 2.2,
          1.35 - Math.sin(pitch) * 1.4,
          W.z + fz * 2.2
        );
        if (this.camSnap) {
          this.camera.position.copy(this._desCam);
          this._camLook.copy(this._desLook);
          this.camSnap = false;
        } else {
          this.camera.position.lerp(this._desCam, 1 - Math.exp(-dt * (orbitBusy ? 16 : 10)));
          this._camLook.lerp(this._desLook, 1 - Math.exp(-dt * 18));
        }
        this.camera.lookAt(this._camLook);
      }
      if (Math.abs(this.camera.fov - 64) > 0.1) {
        this.camera.fov += (64 - this.camera.fov) * Math.min(1, dt * 6);
        this.camera.updateProjectionMatrix();
      }
      return;
    }

    const C = CAMS[this.camMode];
    this.camH += angDiff(P.th, this.camH) * (1 - Math.exp(-dt * (this.camMode === 2 ? 2.5 : 4)));
    const tf = C.fov + Math.abs(P.v) * 0.3 + (this.isBoosting && !this.onFoot ? 8.5 : 0);
    const yawOff = activeYawOff;
    const pitch = activePitch;
    if (this.camMode === 3) {
      const lx = 0.38;
      const ly = this.cur.cy;
      const lz = 0.25;
      const c = Math.cos(P.th);
      const s = Math.sin(P.th);
      const viewAngle = P.th + yawOff;
      this.camera.position.set(P.x + lx * c + lz * s, ly, P.z - lx * s + lz * c);
      this.camera.lookAt(
        this.camera.position.x + Math.sin(viewAngle) * 10,
        ly - 0.12 - Math.sin(pitch) * 4.5,
        this.camera.position.z + Math.cos(viewAngle) * 10
      );
    } else {
      const viewAngle = this.camH + yawOff;
      const baseD = C.d * this.cur.cs;
      const d = baseD * Math.cos(pitch * 0.6);
      const baseH = C.h * (this.camMode === 2 ? 1 : this.cur.cs);
      const h = Math.max(0.85, baseH + baseD * Math.sin(pitch) * 0.85);
      const fx = Math.sin(viewAngle);
      const fz = Math.cos(viewAngle);
      this._desCam.set(P.x - fx * d, h, P.z - fz * d);
      this._desLook.set(P.x + fx * C.look, 1.2 - Math.sin(pitch) * 1.4, P.z + fz * C.look);
      if (this.camSnap) {
        this.camera.position.copy(this._desCam);
        this._camLook.copy(this._desLook);
        this.camSnap = false;
      } else {
        this.camera.position.lerp(this._desCam, 1 - Math.exp(-dt * (orbitBusy ? 18 : 8)));
        this._camLook.lerp(this._desLook, 1 - Math.exp(-dt * (orbitBusy ? 20 : 14)));
      }
      if (this.camera.position.y < 0.8) this.camera.position.y = 0.8;
      this.camera.lookAt(this._camLook);
    }
    if (Math.abs(this.camera.fov - tf) > 0.05) {
      this.camera.fov += (tf - this.camera.fov) * Math.min(1, dt * 4);
      this.camera.updateProjectionMatrix();
    }
  }

  private getMapDrawCtx() {
    const pos = this.activePos;
    return {
      playerX: pos.x,
      playerZ: pos.z,
      playerTh: pos.th,
      animTime: this.M.anim,
      missionState: this.M.st,
      pick: this.M.pick,
      dest: this.M.dest,
      selectedPin: this.selectedPin,
      trainX: this.world.train.position.x,
      npcs: this.world.NPCS,
      trafficSignals: this.world.trafficSignals,
      remotes: [...this.online.remotes.values()].map((r) => ({
        x: r.root.position.x,
        z: r.root.position.z,
        name: r.name,
      })),
    };
  }

  drawFullMapNow() {
    if (this.bigMapCanvas && this.mapRenderer) {
      this.mapRenderer.drawFullMap(this.bigMapCanvas, this.getMapDrawCtx());
    }
  }

  /* ---------- Online Multiplayer ---------- */
  private sendNet(packet: Record<string, unknown>) {
    if (this.online.connected) {
      window.parent.postMessage({ source: 'samaana-game', kind: 'send', packet }, window.location.origin);
    }
  }

  joinOnline(create: boolean, rawCode: string, playerName: string) {
    let code = rawCode.trim().toUpperCase();
    if (create) {
      code = Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join('');
    }
    if (!validRoom(code)) {
      this.online.roomStatus = 'اكتب كود من ٤ إلى ٨ حروف أو أرقام إنجليزية';
      this.pushHud(true);
      return code;
    }
    this.online.code = code;
    this.online.roomStatus = 'جاري الاتصال…';
    this.pushHud(true);
    window.parent.postMessage({ source: 'samaana-game', kind: 'join', code, name: playerName }, window.location.origin);
    return code;
  }

  leaveOnline() {
    window.parent.postMessage({ source: 'samaana-game', kind: 'leave' }, window.location.origin);
    this.resetOnline();
    this.online.roomStatus = 'لعب فردي';
    this.pushHud(true);
  }

  teleport(x: number, z: number) {
    this.P.x = x;
    this.P.z = z;
    this.P.v = 0;
    this.camSnap = true;
    this.pushHud(true);
  }

  private resetOnline() {
    this.online.connected = false;
    this.online.id = '';
    this.online.members = [];
    this.online.remotes.forEach((r) => this.scene.remove(r.root));
    this.online.remotes.clear();
    this.online.onlineHudText = '';
  }

  private syncMission() {
    if (!this.online.connected || !this.online.isLeader) return;
    this.sendNet({
      kind: 'mission',
      st: this.M.st,
      pick: this.M.pick ? LOCS.indexOf(this.M.pick) : null,
      dest: this.M.dest ? LOCS.indexOf(this.M.dest) : null,
      money: this.M.money,
      rides: this.M.rides,
      t: this.M.t,
      limit: this.M.limit,
      phrase: this.M.phrase,
      wedding: this.wedding,
      weddingStep: this.weddingStep,
      jobIndex: this.jobIndex,
    });
    this.online.missionAt = performance.now();
  }

  private applySharedMission(packet: Record<string, unknown>) {
    if (!validMission(packet, LOCS.length)) return;
    if ((packet.st === 'toPickup' && packet.pick === null) || (packet.st === 'toDest' && packet.dest === null)) return;
    const completed = packet.rides > this.M.rides;
    this.M.st = packet.st;
    this.M.pick = packet.pick !== null ? LOCS[packet.pick] || null : null;
    this.M.dest = packet.dest !== null ? LOCS[packet.dest] || null : null;
    this.M.money = packet.money;
    this.M.rides = packet.rides;
    this.M.t = typeof packet.t === 'number' && Number.isFinite(packet.t) ? Math.max(0, packet.t) : 0;
    this.M.limit = typeof packet.limit === 'number' && Number.isFinite(packet.limit) ? Math.max(1, packet.limit) : 300;
    this.M.phrase = String(packet.phrase || '').slice(0, 200);
    this.wedding = Boolean(packet.wedding);
    this.weddingStep = clamp(Number(packet.weddingStep || 0), 0, 3);
    this.jobIndex = clamp(Number(packet.jobIndex || 0), 0, JOBS.length - 1);
    if (this.M.fig) {
      this.scene.remove(this.M.fig);
      this.M.fig = null;
    }
    this.mkPick.visible = this.M.st === 'toPickup';
    this.mkDest.visible = this.M.st === 'toDest';
    if (this.M.pick) this.mkPick.position.set(this.M.pick.x, 0, this.M.pick.z);
    if (this.M.dest) this.mkDest.position.set(this.M.dest.x, 0, this.M.dest.z);
    if (completed) {
      gameAudio.chimeCash();
      this.showToast('خلصتوا المشوار مع بعض! الرحلات: ' + AR(this.M.rides), 2000);
    }
  }

  private updateOnline(dt: number) {
    const damping = 1 - Math.exp(-12 * dt);
    this.online.remotes.forEach((r) => {
      const p = r.target;
      if (Math.hypot(r.root.position.x - p.x, r.root.position.z - p.z) > 8) {
        r.root.position.set(p.x, 0, p.z);
      } else {
        r.root.position.x += (p.x - r.root.position.x) * damping;
        r.root.position.z += (p.z - r.root.position.z) * damping;
      }
      r.root.rotation.y += angDiff(p.th, r.root.rotation.y) * damping;
      r.model.tires.forEach((t) => {
        t.rotation.x += ((p.v || 0) * dt) / r.model.rad;
      });
    });
    if (!this.online.connected || document.hidden) return;
    const now = performance.now();
    if (now - this.online.lastAt < 1000 / WORLD.netHz) return;
    const packet = {
      kind: 'state',
      x: Math.round(this.P.x * 100) / 100,
      z: Math.round(this.P.z * 100) / 100,
      th: Math.round(this.P.th * 100) / 100,
      v: this.screenState === 'play' ? this.P.v : 0,
      type: this.curType,
      color: this.curType === 'taxi' ? this.taxiColor : this.mercedesColor,
    };
    const key = JSON.stringify(packet);
    if (key !== this.online.lastState || now - this.online.lastAt > 1000) {
      this.sendNet(packet);
      this.online.lastState = key;
      this.online.lastAt = now;
    }
    if (this.online.isLeader && now - this.online.missionAt > 1000) this.syncMission();
  }

  private fmtTime(s: number) {
    s = Math.max(0, Math.ceil(s));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return AR(m) + ':' + (r < 10 ? '٠' : '') + AR(r);
  }

  private pushHud(force = false) {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 80) return;
    this.lastHudPush = now;

    let missionTitle = '⏳ بندوّر لك على راكب جديد…';
    let missionSub = 'خليك على الطريق';
    let missionBubble = '';
    let isDest = false;

    if (this.M.st === 'toPickup' && this.M.pick) {
      missionTitle = JOBS[this.jobIndex] + ' — ' + this.M.pick.n;
      missionSub = 'اتجه للحلقة الخضراء — المسافة ' + AR(this.M.dist) + ' م';
    } else if (this.M.st === 'toDest' && this.M.dest) {
      isDest = true;
      const left = this.M.limit - this.M.t;
      missionTitle = (this.wedding ? '🎉 زفة العريس: ' : '📍 ' + JOBS[this.jobIndex] + ': ') + this.M.dest.n;
      missionSub =
        'المسافة ' + AR(this.M.dist) + ' م · ' + (left > 0 ? 'الوقت المتبقي ' + this.fmtTime(left) : '⏰ تأخرت — الأجرة هتقل');
      missionBubble = this.M.phrase;
    }

    const pos = this.activePos;
    const distToVehicle = Math.round(Math.hypot(this.W.x - this.P.x, this.W.z - this.P.z));
    let waypointDist = 0;
    let waypointDirDeg = 0;
    if (this.selectedPin) {
      const wdx = this.selectedPin.x - pos.x;
      const wdz = this.selectedPin.z - pos.z;
      waypointDist = Math.round(Math.hypot(wdx, wdz));
      const fwdDot = wdx * Math.sin(pos.th) + wdz * Math.cos(pos.th);
      const rightDot = wdx * -Math.cos(pos.th) + wdz * Math.sin(pos.th);
      waypointDirDeg = (Math.atan2(rightDot, fwdDot) * 180) / Math.PI;
    }
    this.onHudUpdate({
      screen: this.screenState,
      curType: this.curType,
      taxiColor: this.taxiColor,
      mercedesColor: this.mercedesColor,
      isNight: this.isNight,
      muted: gameAudio.muted,
      sfxVol: Math.round(gameAudio.vol * 100),
      money: this.M.money,
      rides: this.M.rides,
      speedKmh: Math.round(Math.abs(this.onFoot ? this.W.v : this.P.v) * 3.6),
      missionState: this.M.st,
      missionTitle,
      missionSub,
      missionBubble,
      isDest,
      toastText: this.toastText,
      toastVisible: this.toastVisible,
      wedding: this.weddingDesired,
      roomStatus: this.online.roomStatus,
      onlineHudText: this.online.onlineHudText,
      onlineConnected: this.online.connected,
      onlineMembers: this.online.members,
      roomCode: this.online.code,
      selectedPin: this.selectedPin,
      mapZoom: this.mapRenderer ? this.mapRenderer.getViewState().zoom : 1,
      playerX: pos.x,
      playerZ: pos.z,
      onFoot: this.onFoot,
      nearVehicle: distToVehicle < 10,
      distToVehicle,
      fuel: Math.round(this.fuel),
      nearGasStation: this.refuelingStation,
      canPray: this.onFoot && Boolean(this.nearMosque),
      isPraying: this.isPraying,
      mosqueName: this.nearMosque?.name || '',
      mouseLocked: this.mouseLocked,
      boosting: !this.onFoot && this.isBoosting,
      turboState: this.turboState,
      turboTimeLeft: Math.max(0, this.turboTimeLeft),
      turboCooldownLeft: Math.max(0, this.turboCooldownLeft),
      emergencyFuelAvailable: !this.onFoot && this.fuel <= 5,
      isRaining: this.isRaining,
      welcomeBannerVisible: this.welcomeBannerVisible,
      cameraOrbited:
        !this.mouseLocked &&
        (Math.abs(angDiff(0, this.touchYawOffset)) > 0.08 || Math.abs(this.touchPitch) > 0.08),
      waypointDist,
      waypointDirDeg,
      loadError: this.loadError,
    });
  }

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (this.disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            this.timerId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            this.timerId = window.setTimeout(() => this.frame(performance.now()), 80);
          }
        };
        this.timerId = window.setTimeout(poll, 5);
        return;
      }
    }
    this.rafId = requestAnimationFrame((now) => this.frame(now));
  }

  private frame(now: number) {
    if (this.disposed) return;
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.screenState === 'pause' || this.screenState === 'map') {
      this.updateOnline(0);
      if (this.screenState === 'map') {
        this.M.anim += dt;
        this.drawFullMapNow();
      }
      this.renderer.render(this.scene, this.camera);
      this.scheduleNextFrame();
      return;
    }

    const cullPos = this.activePos;
    if (this.screenState === 'play') {
      if (this.onFoot) this.updateWalker(dt);
      else this.updatePlayer(dt);
    }
    this.world.updateTrafficSignals(dt);
    this.updateNPC(dt);
    this.updateParkedBikes(dt);
    this.updatePedestrians(dt);
    const impactSensor: CarImpactSensor = {
      active: this.screenState === 'play' && !this.onFoot,
      x: this.P.x,
      z: this.P.z,
      fx: Math.sin(this.P.th) * Math.sign(this.P.v || 1),
      fz: Math.cos(this.P.th) * Math.sign(this.P.v || 1),
      speed: Math.abs(this.P.v),
      r: this.cur.r,
      onHit: (hx, hz, dirX, dirZ, spd) => {
        this.registerBump(spd);
        this.spawnBloodSplash(hx + dirX * 0.3, hz + dirZ * 0.3, dirX, dirZ, spd);
      },
    };
    this.world.updateMarketShoppers(dt, cullPos.x, cullPos.z, this.movingCarSensors, impactSensor);
    this.world.updateMosqueAndFarmWorkers(dt, cullPos.x, cullPos.z, this.movingCarSensors, impactSensor);
    this.world.updatePitchMatches(dt, cullPos.x, cullPos.z, {
      active: this.screenState === 'play',
      x: cullPos.x,
      z: cullPos.z,
      fx: Math.sin(cullPos.th),
      fz: Math.cos(cullPos.th),
      speed: this.onFoot ? Math.abs(this.W.v) : Math.abs(this.P.v),
      r: this.onFoot ? 0.65 : this.cur.r,
    });
    this.world.updateLivingResidents(dt, cullPos.x, cullPos.z);
    this.world.updateSeaAndBoats(dt, cullPos.x, cullPos.z);
    gameAudio.setSeaAmbiance(Math.max(0, 480 - cullPos.z), this.screenState === 'play' && !document.hidden);
    this.updateBloodEffects(dt);
    this.world.updateTrain(dt);
    this.world.windTime.value += dt;
    this.updateOnline(dt);

    for (const g of this.world.parked) {
      g.visible = Math.abs(g.position.x - cullPos.x) < 240 && Math.abs(g.position.z - cullPos.z) < 200;
    }

    const bGroups = this.world.buildingGroups;
    for (let i = 0; i < bGroups.length; i++) {
      const b = bGroups[i];
      const dx = Math.abs(b.cx - cullPos.x);
      const dz = Math.abs(b.cz - cullPos.z);
      const vis = dx < 235 && dz < 235;
      if (b.group.visible !== vis) b.group.visible = vis;
      if (vis) {
        const sh = !this.isSoftwareGl && dx < 58 && dz < 58;
        if (b.shadows.length > 0 && b.shadows[0].castShadow !== sh) {
          for (let j = 0; j < b.shadows.length; j++) {
            b.shadows[j].castShadow = sh;
          }
        }
      }
    }

    this.updateMission(dt);
    this.updateVisuals(dt);
    this.updateCamera(dt);
    this.skyDome.position.copy(this.camera.position);
    this.nightSky.position.copy(this.camera.position);
    this.cloudsGroup.position.set(this.camera.position.x * 0.85, 0, this.camera.position.z * 0.85);
    for (let i = 0; i < this.cloudClusters.length; i++) {
      const c = this.cloudClusters[i];
      c.offsetX += c.speed * dt;
      if (c.offsetX > 550) c.offsetX = -550;
      c.group.position.x = c.offsetX;
    }
    this.updateStreetLighting(dt);
    this.updateRain(dt);
    this.updateEngineSound();

    if (this.welcomeBannerVisible) {
      this.welcomeBannerTimer -= dt;
      if (this.welcomeBannerTimer <= 0) {
        this.welcomeBannerVisible = false;
        this.pushHud(true);
      }
    }

    if (this.screenState === 'play') {
      if (this.minimapCanvas && now - this.lastMinimapDraw >= 55) {
        this.lastMinimapDraw = now;
        this.mapRenderer.drawMinimap(this.minimapCanvas, this.getMapDrawCtx());
      }
      this.pushHud(false);
    }

    this.renderer.render(this.scene, this.camera);
    this.canvas.dataset.sceneReady = '1';
    this.scheduleNextFrame();
  }

  private onResize = () => {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const c = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c)) e.preventDefault();
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || '')) return;
    gameAudio.start();
    if (c === 'ShiftLeft' || c === 'ShiftRight' || e.shiftKey) this.kb.boost = 1;
    if (c === 'ArrowUp' || c === 'KeyW') this.kb.up = 1;
    else if (c === 'ArrowDown' || c === 'KeyS') this.kb.down = 1;
    else if (c === 'ArrowLeft' || c === 'KeyA') this.kb.left = 1;
    else if (c === 'ArrowRight' || c === 'KeyD') this.kb.right = 1;
    else if (c === 'Space') this.kb.brake = 1;
    else if (c === 'KeyH' && !e.repeat) {
      if (this.screenState === 'play') this.hornOn();
    } else if (c === 'KeyC' && !e.repeat) {
      if (this.screenState === 'play') this.cycleCam();
    } else if ((c === 'KeyM' || c === 'KeyG') && !e.repeat) {
      if (this.screenState === 'map') {
        this.toggleMap();
      } else if (this.screenState === 'play' && this.onFoot && this.nearMosque && c === 'KeyG') {
        this.togglePray();
      } else {
        this.toggleMap();
      }
    } else if (c === 'KeyE' && !e.repeat) {
      if (this.screenState === 'play') {
        if (this.onFoot) this.playerGreet();
      }
    } else if (c === 'KeyF' && !e.repeat) {
      if (this.screenState === 'play') {
        if (this.onFoot) this.playerInteract();
        else this.toggleFootMode();
      }
    } else if (c === 'KeyR' && !e.repeat) {
      if (this.screenState === 'play') this.respawn();
    } else if ((c === 'Digit2' || c === 'Numpad2') && !e.repeat) {
      if (this.screenState === 'play') this.toggleMouseLock();
    } else if (c === 'Escape' && !e.repeat) {
      if (this.screenState === 'map') this.toggleMap();
      else if (this.screenState === 'play') this.pauseGame();
      else if (this.screenState === 'pause') this.resumeGame();
      else this.startGame();
    } else if (c === 'KeyP' && !e.repeat) {
      if (this.screenState === 'play') this.pauseGame();
      else if (this.screenState === 'pause') this.resumeGame();
    } else if (c === 'Enter' && this.screenState === 'menu') this.startGame();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    const c = e.code;
    if (c === 'Space') {
      e.preventDefault();
      if (document.activeElement?.tagName === 'BUTTON') e.preventDefault();
    }
    if (c === 'ShiftLeft' || c === 'ShiftRight' || !e.shiftKey) this.kb.boost = 0;
    if (c === 'ArrowUp' || c === 'KeyW') this.kb.up = 0;
    else if (c === 'ArrowDown' || c === 'KeyS') this.kb.down = 0;
    else if (c === 'ArrowLeft' || c === 'KeyA') this.kb.left = 0;
    else if (c === 'ArrowRight' || c === 'KeyD') this.kb.right = 0;
    else if (c === 'Space') this.kb.brake = 0;
    else if (c === 'KeyH') this.hornOff();
  };

  private onBlur = () => {
    this.clearInputs();
    this.hornOff();
    this.lastCursorPos = null;
  };

  private onPointerWake = (e: PointerEvent) => {
    gameAudio.start();
    if (
      e.pointerType === 'mouse' &&
      this.mouseLocked &&
      this.screenState === 'play' &&
      e.target === this.canvas &&
      document.pointerLockElement !== this.canvas
    ) {
      try {
        const req = this.canvas.requestPointerLock?.() as unknown as Promise<void> | undefined;
        if (req && typeof req.catch === 'function') req.catch(() => {});
      } catch {
        // ignore
      }
    }
  };

  private onCanvasPointerDown = (e: PointerEvent) => {
    gameAudio.start();
    if (this.screenState !== 'play' || this.mouseLocked) return;
    if (e.target !== this.canvas) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (this.orbitPointerId !== null) return;
    this.orbitPointerId = e.pointerId;
    this.orbitLastX = e.clientX;
    this.orbitLastY = e.clientY;
    this.touchOrbitDragging = true;
    this.touchOrbitIdleTime = 0;
    this.touchOrbitRecenter = false;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // window pointermove/pointerup fallback handles tracking cleanly
    }
  };

  private onCanvasPointerMove = (e: PointerEvent) => {
    if (e.pointerId !== this.orbitPointerId || this.screenState !== 'play' || this.mouseLocked) return;
    const dx = clamp(e.clientX - this.orbitLastX, -90, 90);
    const dy = clamp(e.clientY - this.orbitLastY, -90, 90);
    this.orbitLastX = e.clientX;
    this.orbitLastY = e.clientY;
    if (dx === 0 && dy === 0) return;
    const sensYaw = e.pointerType === 'mouse' ? 0.0042 : 0.0062;
    const sensPitch = e.pointerType === 'mouse' ? 0.0032 : 0.0044;
    this.targetTouchYawOffset -= dx * sensYaw;
    this.targetTouchPitch = clamp(this.targetTouchPitch + dy * sensPitch, -0.34, 0.72);
    this.touchOrbitIdleTime = 0;
    this.touchOrbitRecenter = false;
  };

  private onCanvasPointerUp = (e: PointerEvent) => {
    if (e.pointerId !== this.orbitPointerId) return;
    this.orbitPointerId = null;
    this.touchOrbitDragging = false;
    this.touchOrbitIdleTime = 0;
    try {
      if (this.canvas.hasPointerCapture?.(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.screenState !== 'play' || !this.mouseLocked) return;
    let dx = 0;
    let dy = 0;
    if (document.pointerLockElement === this.canvas) {
      dx = clamp(e.movementX || 0, -90, 90);
      dy = clamp(e.movementY || 0, -90, 90);
    } else {
      if (!this.lastCursorPos) {
        this.lastCursorPos = { x: e.clientX, y: e.clientY };
        return;
      }
      dx = clamp(e.clientX - this.lastCursorPos.x, -75, 75);
      dy = clamp(e.clientY - this.lastCursorPos.y, -75, 75);
      this.lastCursorPos.x = e.clientX;
      this.lastCursorPos.y = e.clientY;
    }
    if (dx === 0 && dy === 0) return;

    const sensYaw = 0.0024;
    const sensPitch = 0.0018;
    this.targetMousePitch = clamp(this.targetMousePitch + dy * sensPitch, -0.42, 0.52);

    if (this.onFoot && !this.isPraying) {
      // On foot: queue smoothed turn delta so walking direction and camera glide cleanly
      this.mouseTurnAccum -= dx * sensYaw;
    } else {
      // In vehicle (or praying): smooth 360° target yaw offset
      this.targetMouseYawOffset -= dx * sensYaw;
    }
  };

  private onPointerLockChange = () => {
    if (document.pointerLockElement === this.canvas) {
      this.nativePointerLockActive = true;
      this.mouseLocked = true;
      this.pushHud(true);
    } else if (this.nativePointerLockActive) {
      this.nativePointerLockActive = false;
      this.mouseLocked = false;
      this.mouseYawOffset = 0;
      this.targetMouseYawOffset = 0;
      this.mousePitch = 0;
      this.targetMousePitch = 0;
      this.mouseTurnAccum = 0;
      this.lastCursorPos = null;
      this.showToast('🔓 تم فك قفل الماوس', 1100);
      this.pushHud(true);
    }
  };

  private onPointerLockError = () => {
    this.nativePointerLockActive = false;
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      gameAudio.suspend();
      this.clearInputs();
      this.unlockMouse(true);
    } else if (this.screenState === 'play') {
      gameAudio.resume();
    }
  };

  private onContextMenu = (e: MouseEvent) => e.preventDefault();

  private onCloudMessage = (event: MessageEvent) => {
    if (
      event.origin !== window.location.origin ||
      event.source !== window.parent ||
      event.data?.source !== 'samaana-cloud'
    )
      return;
    const m = event.data;
    if (m.kind === 'error') {
      this.resetOnline();
      this.online.roomStatus = m.text;
      this.pushHud(true);
      return;
    }
    if (m.kind === 'connected') {
      this.online.connected = true;
      this.online.id = m.id;
      this.online.code = m.code;
      this.online.lastAt = 0;
      this.pushHud(true);
      return;
    }
    if (m.kind === 'roster') {
      const wasLeader = this.online.isLeader;
      this.online.id = m.id;
      this.online.code = m.code;
      this.online.isLeader = m.leader === m.id;
      this.online.members = m.members.slice(0, 2);
      const ids = new Set(this.online.members.map((p) => p.id));
      this.online.remotes.forEach((r, id) => {
        if (!ids.has(id)) {
          this.scene.remove(r.root);
          this.online.remotes.delete(id);
        }
      });
      const other = this.online.members.find((p) => p.id !== this.online.id);
      this.online.roomStatus = 'كود الغرفة: ' + m.code + ' · ' + (other ? 'معاك ' + other.name : 'مستني أخوك يدخل');
      this.online.onlineHudText = m.code + ' · ' + (other ? other.name : 'مستني أخوك');
      if (this.online.members.length === 2 && this.online.isLeader) {
        if (!wasLeader || this.M.st === 'wait') this.M.nextIn = 0.1;
        this.syncMission();
      }
      if (this.online.members.length === 2 && this.P.x === -70) {
        this.P.x = this.online.isLeader ? -76 : -64;
        this.P.z = 3;
        this.camSnap = true;
      }
      this.pushHud(true);
      return;
    }
    if (m.kind !== 'packet') return;
    const p = m.packet;
    if (!this.online.members.some((r) => r.id === p.id)) return;
    if (p.kind === 'state' && validPlayer(p)) {
      let r = this.online.remotes.get(p.id);
      if (!r) {
        const model = this.world.vehicleBuilder.buildVehicle(p.type, p.color);
        const root = new THREE.Group();
        root.add(model.group);
        const who = this.online.members.find((mem) => mem.id === p.id);
        const name = who?.name || 'أخوك';
        const tag = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.world.textTex([name], 256, 64, '#28485a', '#fff6d7'),
            depthTest: false,
          })
        );
        tag.scale.set(3.3, 0.8, 1);
        tag.position.y = 3;
        root.add(tag);
        root.position.set(p.x, 0, p.z);
        this.scene.add(root);
        r = { root, model, type: p.type, name, target: p };
        this.online.remotes.set(p.id, r);
      }
      if (r.type !== p.type) {
        r.root.remove(r.model.group);
        r.model = this.world.vehicleBuilder.buildVehicle(p.type, p.color);
        r.type = p.type;
        r.root.add(r.model.group);
      }
      r.target = p;
    } else if (p.kind === 'mission' && !this.online.isLeader) {
      this.applySharedMission(p);
    } else if (p.kind === 'action' && this.online.isLeader && p.action === this.M.st) {
      const r = this.online.remotes.get(p.id);
      const goal = this.M.st === 'toPickup' ? this.M.pick : this.M.dest;
      if (r && goal && Math.hypot(r.target.x - goal.x, r.target.z - goal.z) < 5 && Math.abs(r.target.v || 0) < 7) {
        if (this.M.st === 'toPickup') this.boardPassenger();
        else if (this.M.st === 'toDest') this.dropPassenger();
      }
    }
  };

  private onWebGlContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.timerId);
  };

  private onWebGlContextRestored = () => {
    this.lastTime = performance.now();
    this.scheduleNextFrame();
  };

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('pointerdown', this.onPointerWake);
    window.addEventListener('pointermove', this.onCanvasPointerMove);
    window.addEventListener('pointerup', this.onCanvasPointerUp);
    window.addEventListener('pointercancel', this.onCanvasPointerUp);
    window.addEventListener('message', this.onCloudMessage);
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    document.addEventListener('pointerlockerror', this.onPointerLockError);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    document.addEventListener('contextmenu', this.onContextMenu);
    this.canvas.addEventListener('pointerdown', this.onCanvasPointerDown);
    this.canvas.addEventListener('webglcontextlost', this.onWebGlContextLost);
    this.canvas.addEventListener('webglcontextrestored', this.onWebGlContextRestored);
  }

  private exposeDebug() {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      const self = this;
      (window as unknown as Record<string, unknown>).__game = {
        get state() {
          return {
            state: self.screenState,
            x: self.P.x,
            z: self.P.z,
            type: self.curType,
            money: self.M.money,
            rides: self.M.rides,
            mission: self.M.st,
            dest: self.M.dest?.n,
            roadLength: MAIN_ROAD_LENGTH,
            wedding: self.wedding,
            weddingStep: self.weddingStep,
            room: self.online.code,
            peers: [...self.online.remotes.values()].map((r) => ({
              x: r.root.position.x,
              z: r.root.position.z,
              type: r.type,
            })),
            leader: self.online.isLeader,
            waterTime: self.world.windTime.value,
          };
        },
        start: () => self.startGame(),
        map: () => self.toggleMap(),
        teleport(x: number, z: number) {
          self.P.x = x;
          self.P.z = z;
          self.P.v = 0;
          self.camSnap = true;
        },
        sim(seconds: number) {
          for (let t = 0; t < seconds; t += 1 / 60) {
            if (self.screenState === 'play') self.updatePlayer(1 / 60);
            self.updateMission(1 / 60);
            self.world.windTime.value += 1 / 60;
          }
          self.updateVisuals(1 / 60);
          self.pushHud(true);
        },
        get audio() {
          if (!gameAudio.analyser) return null;
          const a = new Float32Array(256);
          gameAudio.analyser.getFloatTimeDomainData(a);
          return {
            peak: Math.max(...a.map(Math.abs)),
            rms: Math.sqrt(a.reduce((n, x) => n + x * x, 0) / a.length),
          };
        },
      };
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.timerId);
    window.clearTimeout(this.toastTimer);
    egyptianRadio.stopLoop();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('pointerdown', this.onPointerWake);
    window.removeEventListener('pointermove', this.onCanvasPointerMove);
    window.removeEventListener('pointerup', this.onCanvasPointerUp);
    window.removeEventListener('pointercancel', this.onCanvasPointerUp);
    window.removeEventListener('message', this.onCloudMessage);
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    document.removeEventListener('pointerlockerror', this.onPointerLockError);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    document.removeEventListener('contextmenu', this.onContextMenu);
    this.canvas.removeEventListener('pointerdown', this.onCanvasPointerDown);
    this.canvas.removeEventListener('webglcontextlost', this.onWebGlContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onWebGlContextRestored);
    this.unlockMouse(true);
    this.renderer?.dispose();
  }
}

export { BRIDGES, MAIN_ROAD_END, SIDE_X };
