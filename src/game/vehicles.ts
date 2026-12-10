import * as THREE from 'three';

export type VehicleType = 'taxi' | 'mercedes' | 'gclass' | 'peugeot' | 'micro' | 'moto' | 'tuk' | 'pickup';

export interface VehicleSpec {
  name: string;
  icon: string;
  desc: string;
  max: number;
  acc: number;
  brake: number;
  steer: number;
  wb: number;
  r: number;
  fare: number;
  hand: number;
  cs: number;
  cy: number;
  eng: { base: number; lfo: number; cut: number };
  horn: [number, number];
}

export const VEH: Record<VehicleType, VehicleSpec> = {
  taxi: {
    name: 'تاكسي',
    icon: '🚕',
    desc: 'عملي وسريع — تاكسي مصري',
    max: 30,
    acc: 12,
    brake: 26,
    steer: 0.58,
    wb: 2.7,
    r: 1.35,
    fare: 1.0,
    hand: 0.75,
    cs: 1.0,
    cy: 1.25,
    eng: { base: 36, lfo: 0.12, cut: 700 },
    horn: [445, 560],
  },
  mercedes: {
    name: 'مرسيدس بنز',
    icon: '🚘',
    desc: 'فخامة وثبات ألماني — مرسيدس E-Class',
    max: 35,
    acc: 14.5,
    brake: 31,
    steer: 0.56,
    wb: 2.85,
    r: 1.4,
    fare: 1.5,
    hand: 0.9,
    cs: 1.05,
    cy: 1.28,
    eng: { base: 33, lfo: 0.08, cut: 850 },
    horn: [370, 466],
  },
  gclass: {
    name: 'مرسيدس جي كلاس',
    icon: '🚙',
    desc: 'دفع رباعي فخم — G-Class 4×4',
    max: 33,
    acc: 13.5,
    brake: 29,
    steer: 0.54,
    wb: 2.85,
    r: 1.48,
    fare: 1.6,
    hand: 0.84,
    cs: 1.15,
    cy: 1.72,
    eng: { base: 29, lfo: 0.09, cut: 760 },
    horn: [340, 428],
  },
  peugeot: {
    name: 'بيجو 504 الكلاسيكية',
    icon: '🚗',
    desc: 'وحش السفر والطرق الريفية — بيجو أصلي',
    max: 31,
    acc: 11.5,
    brake: 25,
    steer: 0.57,
    wb: 2.75,
    r: 1.35,
    fare: 1.15,
    hand: 0.8,
    cs: 1.0,
    cy: 1.3,
    eng: { base: 38, lfo: 0.13, cut: 680 },
    horn: [410, 515],
  },
  micro: {
    name: 'ميكروباص السماعنة - فاقوس',
    icon: '🚐',
    desc: 'أجرة الخط — أجرة أعلى وتحمّل أكبر',
    max: 26,
    acc: 8.5,
    brake: 22,
    steer: 0.5,
    wb: 3.1,
    r: 1.55,
    fare: 1.3,
    hand: 0.55,
    cs: 1.2,
    cy: 1.95,
    eng: { base: 30, lfo: 0.1, cut: 600 },
    horn: [265, 334],
  },
  moto: {
    name: 'موتوسيكل',
    icon: '🏍️',
    desc: 'مكنة سريعة وخفيفة — تتسلل بين العربيات',
    max: 28,
    acc: 13,
    brake: 24,
    steer: 0.78,
    wb: 1.45,
    r: 0.8,
    fare: 0.7,
    hand: 0.9,
    cs: 0.8,
    cy: 1.4,
    eng: { base: 62, lfo: 0.6, cut: 1400 },
    horn: [590, 745],
  },
  tuk: {
    name: 'توك توك',
    icon: '🛺',
    desc: 'خفيف وسهل المناورة في الحواري',
    max: 17,
    acc: 7,
    brake: 18,
    steer: 0.7,
    wb: 1.9,
    r: 1.1,
    fare: 0.85,
    hand: 1.0,
    cs: 0.82,
    cy: 1.35,
    eng: { base: 52, lfo: 0.5, cut: 1100 },
    horn: [540, 680],
  },
  pickup: {
    name: 'بيك أب نصف كابينة',
    icon: '🛻',
    desc: 'شيفروليه نص نقل — صندوق مفتوح وحمولة أغراض',
    max: 30,
    acc: 11,
    brake: 27,
    steer: 0.55,
    wb: 3.05,
    r: 1.4,
    fare: 1.2,
    hand: 0.7,
    cs: 1.15,
    cy: 1.55,
    eng: { base: 34, lfo: 0.1, cut: 720 },
    horn: [400, 502],
  },
};

export const REAR_LIGHT = 0xd6283d;
export const BRAKE_LIGHT = 0xff7356;

const FONT = 'Cairo,Tahoma,Arial,sans-serif';

export interface VehicleHelpers {
  mat: (color: number, opts?: THREE.MeshStandardMaterialParameters) => THREE.MeshStandardMaterial;
  box: (
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent?: THREE.Object3D,
    shadow?: boolean
  ) => THREE.Mesh;
  textTex: (lines: string[], w: number, h: number, bg: string, fg: string, border?: string) => THREE.CanvasTexture;
  textMat: (lines: string[], w: number, h: number, bg: string, fg: string, border?: string) => THREE.MeshBasicMaterial;
  rpick: <T>(arr: T[]) => T;
}

export interface BuiltVehicle {
  group: THREE.Group;
  steer: THREE.Object3D[];
  tires: THREE.Mesh[];
  rad: number;
  tail: THREE.MeshBasicMaterial;
}

export function createVehicleBuilder(H: VehicleHelpers) {
  const GLASS = new THREE.MeshPhysicalMaterial({
    color: 0x1e3548,
    metalness: 0.15,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const TIRE = H.mat(0x161719, { roughness: 0.92, metalness: 0.04 });
  const RIM = H.mat(0xd7dce2, { roughness: 0.18, metalness: 0.9 });
  const SPOKE = H.mat(0x525860, { roughness: 0.35, metalness: 0.75 });
  const CHROME_MAT = H.mat(0xe6ebf0, { roughness: 0.14, metalness: 0.95 });
  const HEADLIGHT_MAT = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xffebb0,
    emissiveIntensity: 1.15,
    roughness: 0.12,
    metalness: 0.1,
  });
  const paintCache = new Map<number, THREE.MeshPhysicalMaterial>();
  const paintMat = (color: number) => {
    let m = paintCache.get(color);
    if (!m) {
      const isSolidGloss =
        color === 0xd99000 ||
        color === 0xc88200 ||
        color === 0xeceff3 ||
        color === 0xf0ede6 ||
        color === 0xebeff4 ||
        color === 0xe8ebee;
      m = new THREE.MeshPhysicalMaterial({
        color,
        metalness: isSolidGloss ? 0.18 : 0.52,
        roughness: isSolidGloss ? 0.18 : 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.07,
        envMapIntensity: 1.3,
      });
      paintCache.set(color, m);
    }
    return m;
  };
  let plateMaterial: THREE.MeshBasicMaterial | null = null;
  const plateMat = () =>
    plateMaterial || (plateMaterial = H.textMat(['شرقية ٤٥٦٧'], 256, 64, '#f1c40f', '#111111', '#111111'));
  const driverHeadGeo = new THREE.SphereGeometry(0.13, 10, 8);
  const driverHairGeo = new THREE.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2.2);
  const wheelGeoCache = new Map<
    string,
    { tire: THREE.CylinderGeometry; hub: THREE.CylinderGeometry; spoke: THREE.BoxGeometry }
  >();
  const steeringWheelGeo = new THREE.TorusGeometry(0.16, 0.025, 6, 14);
  const emblemRingGeo = new THREE.TorusGeometry(0.085, 0.014, 6, 14);
  const bigEmblemRingGeo = new THREE.TorusGeometry(0.13, 0.022, 6, 14);
  const roundLampGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12);
  roundLampGeo.rotateX(Math.PI / 2);

  function addDriver(g: THREE.Object3D, x: number, y: number, z: number, sc = 1) {
    const d = new THREE.Group();
    d.position.set(x, y, z);
    d.scale.setScalar(sc);
    const skin = H.mat(0xc68c5e);
    const shirt = H.mat(H.rpick([0xffffff, 0x2b4f7a, 0x5a3d2b, 0x3c6e47]));
    const hair = H.mat(0x1a1410);
    const pants = H.mat(0x2f3540);
    H.box(0.42, 0.5, 0.26, shirt, 0, 0.25, 0, d);
    const head = new THREE.Mesh(driverHeadGeo, skin);
    head.position.set(0, 0.66, 0.02);
    d.add(head);
    const hr = new THREE.Mesh(driverHairGeo, hair);
    hr.position.set(0, 0.68, 0);
    d.add(hr);
    H.box(0.06, 0.06, 0.04, H.mat(0x2a1e16), 0, 0.6, 0.14, d);
    [-1, 1].forEach((sd) => {
      const a = H.box(0.1, 0.1, 0.42, shirt, sd * 0.2, 0.38, 0.2, d);
      a.rotation.x = 0.35;
      H.box(0.08, 0.08, 0.08, skin, sd * 0.18, 0.3, 0.42, d);
    });
    H.box(0.38, 0.14, 0.45, pants, 0, -0.02, 0.2, d);
    d.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = false;
    });
    g.add(d);
    return d;
  }

  function makeWheel(r: number, wd: number) {
    const key = `${r}|${wd}`;
    let geos = wheelGeoCache.get(key);
    if (!geos) {
      const tireGeo = new THREE.CylinderGeometry(r, r, wd, 16);
      tireGeo.rotateZ(Math.PI / 2);
      const hubGeo = new THREE.CylinderGeometry(r * 0.55, r * 0.55, wd + 0.02, 12);
      hubGeo.rotateZ(Math.PI / 2);
      const spokeGeo = new THREE.BoxGeometry(wd + 0.04, r * 1.1, r * 0.16);
      geos = { tire: tireGeo, hub: hubGeo, spoke: spokeGeo };
      wheelGeoCache.set(key, geos);
    }
    const pivot = new THREE.Object3D();
    const tire = new THREE.Mesh(geos.tire, TIRE);
    tire.castShadow = true;
    tire.add(new THREE.Mesh(geos.hub, RIM));
    tire.add(new THREE.Mesh(geos.spoke, SPOKE));
    pivot.add(tire);
    return { pivot, tire };
  }

  function addWheels(g: THREE.Object3D, r: number, wd: number, defs: Array<[number, number, boolean]>) {
    const steer: THREE.Object3D[] = [];
    const tires: THREE.Mesh[] = [];
    defs.forEach((d) => {
      const w = makeWheel(r, wd);
      w.pivot.position.set(d[0], r, d[1]);
      g.add(w.pivot);
      tires.push(w.tire);
      if (d[2]) steer.push(w.pivot);
    });
    return { steer, tires, rad: r };
  }

  function planeAt(
    g: THREE.Object3D,
    w: number,
    h: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    ry = 0
  ) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z);
    p.rotation.y = ry;
    g.add(p);
    return p;
  }

  function buildTaxi(color: number): BuiltVehicle {
    const g = new THREE.Group();
    const body = paintMat(color);
    const dark = H.mat(0x18181a, { roughness: 0.72, metalness: 0.15 });
    const white = H.mat(0xf2f2f2, { roughness: 0.4 });
    const tail = new THREE.MeshBasicMaterial({ color: REAR_LIGHT });
    H.box(1.86, 0.5, 4.4, body, 0, 0.62, 0, g);
    H.box(1.88, 0.14, 4.42, dark, 0, 0.45, 0, g);
    H.box(1.74, 0.1, 1.25, body, 0, 0.9, 1.5, g);
    H.box(1.74, 0.1, 0.9, body, 0, 0.9, -1.7, g);
    H.box(1.6, 0.62, 2.25, GLASS, 0, 1.2, -0.15, g, false);
    H.box(1.72, 0.08, 2.4, body, 0, 1.55, -0.15, g);
    [
      [-0.8, 0.97],
      [0.8, 0.97],
      [-0.8, -1.27],
      [0.8, -1.27],
    ].forEach((p) => H.box(0.09, 0.66, 0.09, body, p[0], 1.2, p[1], g));
    addDriver(g, 0.42, 0.78, 0.35);
    const sw = new THREE.Mesh(steeringWheelGeo, dark);
    sw.position.set(0.42, 1.08, 0.85);
    sw.rotation.x = -0.5;
    g.add(sw);
    H.box(0.62, 0.2, 0.28, white, 0, 1.72, -0.1, g);
    const sg = H.textMat(['تاكسي'], 128, 48, '#ffd54a', '#111111', '#111111');
    planeAt(g, 0.58, 0.16, sg, 0, 1.72, 0.045);
    planeAt(g, 0.58, 0.16, sg, 0, 1.72, -0.245, Math.PI);
    // Subtle black/gold side taxi beltline trim
    [-0.935, 0.935].forEach((sx) => H.box(0.025, 0.07, 4.1, dark, sx, 0.72, 0, g, false));
    const hl = HEADLIGHT_MAT;
    [-0.6, 0.6].forEach((x) => {
      H.box(0.3, 0.18, 0.06, hl, x, 0.72, 2.2, g, false);
      H.box(0.3, 0.16, 0.06, tail, x, 0.72, -2.2, g, false);
    });
    H.box(1.9, 0.16, 0.18, dark, 0, 0.38, 2.25, g);
    H.box(1.9, 0.16, 0.18, dark, 0, 0.38, -2.25, g);
    const pm = plateMat();
    planeAt(g, 0.5, 0.125, pm, 0, 0.4, 2.351);
    planeAt(g, 0.5, 0.125, pm, 0, 0.4, -2.351, Math.PI);
    const w = addWheels(g, 0.34, 0.24, [
      [0.92, 1.38, true],
      [-0.92, 1.38, true],
      [0.92, -1.35, false],
      [-0.92, -1.35, false],
    ]);
    return { group: g, steer: w.steer, tires: w.tires, rad: w.rad, tail };
  }

  function buildMicro(color: number, stripe: number): BuiltVehicle {
    const g = new THREE.Group();
    const body = paintMat(color);
    const dark = H.mat(0x18181a, { roughness: 0.72, metalness: 0.15 });
    const st = paintMat(stripe);
    const chrome = CHROME_MAT;
    const bags = [
      H.mat(0x5c3f22, { roughness: 0.9 }),
      H.mat(0x2b3138, { roughness: 0.84 }),
      H.mat(0x8a2c2c, { roughness: 0.84 }),
      H.mat(0x2f5a42, { roughness: 0.84 }),
    ];
    const tail = new THREE.MeshBasicMaterial({ color: REAR_LIGHT });

    // Long, tall Egyptian minibus body (Toyota Hiace style)
    H.box(2.0, 1.6, 4.5, body, 0, 1.22, -0.28, g);
    H.box(1.94, 0.9, 0.86, body, 0, 1.0, 2.18, g);
    H.box(2.04, 0.2, 4.9, dark, 0, 0.58, -0.2, g);
    H.box(2.03, 0.24, 4.4, st, 0, 1.03, -0.28, g);
    H.box(1.94, 0.1, 4.52, body, 0, 2.02, -0.28, g);

    // Windshield + long passenger windows + rear glass
    const ws = H.box(1.86, 0.72, 0.06, GLASS, 0, 1.66, 1.95, g, false);
    ws.rotation.x = -0.16;
    [-1, 1].forEach((s) => {
      H.box(0.05, 0.6, 0.98, GLASS, s * 1.005, 1.68, 1.28, g, false);
      H.box(0.05, 0.6, 2.5, GLASS, s * 1.005, 1.68, -0.88, g, false);
      H.box(0.06, 0.68, 0.07, body, s * 1.012, 1.68, 0.76, g, false);
      H.box(0.06, 0.68, 0.07, body, s * 1.012, 1.68, 0.4, g, false);
      H.box(0.06, 0.68, 0.07, body, s * 1.012, 1.68, -2.12, g, false);
    });
    H.box(1.72, 0.6, 0.05, GLASS, 0, 1.68, -2.53, g, false);
    H.box(0.05, 1.35, 0.06, body, 0, 1.2, -2.53, g, false);

    // Roof luggage rack + stacked bags (like the reference microbus)
    [-0.84, 0.84].forEach((rx) => H.box(0.06, 0.1, 3.5, chrome, rx, 2.16, -0.4, g));
    [-1.95, -0.7, 0.55, 1.2].forEach((rz) => H.box(1.74, 0.06, 0.06, chrome, 0, 2.18, rz, g));
    H.box(1.3, 0.36, 0.95, bags[0], -0.12, 2.4, -1.05, g);
    H.box(1.05, 0.32, 0.72, bags[1], 0.22, 2.38, 0.15, g);
    H.box(1.35, 0.32, 0.62, bags[2], -0.08, 2.38, 0.98, g);
    H.box(0.52, 0.44, 0.52, bags[3], 0.5, 2.46, -1.65, g);

    // Destination boards & side route text
    const dest = H.textMat(['السماعنة - فاقوس'], 256, 40, '#0e6b3b', '#ffffff');
    planeAt(g, 1.4, 0.22, dest, 0, 1.92, 2.6);
    planeAt(g, 1.4, 0.22, dest, 0, 1.92, -2.56, Math.PI);
    const side = H.textMat(['ميكروباص السماعنة - فاقوس'], 512, 64, '#1f4f8f', '#ffffff');
    planeAt(g, 2.7, 0.34, side, 1.026, 1.34, -0.5, Math.PI / 2);
    planeAt(g, 2.7, 0.34, side, -1.026, 1.34, -0.5, -Math.PI / 2);

    // Driver
    addDriver(g, 0.5, 1.06, 1.4);

    // Grille + headlights + tail lights + bumpers
    H.box(1.5, 0.3, 0.08, dark, 0, 0.98, 2.62, g, false);
    [0.9, 1.0].forEach((gy) => H.box(1.46, 0.03, 0.09, chrome, 0, gy, 2.63, g, false));
    const hl = HEADLIGHT_MAT;
    [-0.7, 0.7].forEach((x) => {
      H.box(0.34, 0.22, 0.06, hl, x, 1.02, 2.64, g, false);
      H.box(0.3, 0.22, 0.06, tail, x, 1.05, -2.56, g, false);
    });
    H.box(2.06, 0.2, 0.22, dark, 0, 0.44, 2.66, g);
    H.box(2.06, 0.2, 0.22, dark, 0, 0.44, -2.6, g);

    const pm = plateMat();
    planeAt(g, 0.5, 0.125, pm, 0, 0.46, 2.78);
    planeAt(g, 0.5, 0.125, pm, 0, 0.46, -2.72, Math.PI);

    const w = addWheels(g, 0.38, 0.26, [
      [0.98, 1.72, true],
      [-0.98, 1.72, true],
      [0.98, -1.5, false],
      [-0.98, -1.5, false],
    ]);
    return { group: g, steer: w.steer, tires: w.tires, rad: w.rad, tail };
  }

  function buildTuk(color?: number): BuiltVehicle {
    const col = color || H.rpick([0x17447a, 0x99201c, 0x146338, 0x53217a]);
    const g = new THREE.Group();
    const body = paintMat(col);
    const canopyMat = H.mat(col, { side: THREE.DoubleSide, roughness: 0.62, metalness: 0.06 });
    const blk = H.mat(0x16181c, { roughness: 0.72, metalness: 0.15 });
    const chrome = CHROME_MAT;
    const seat = H.mat(0x6b1d1d, { roughness: 0.82 });
    const trim = H.mat(0xd99000, { roughness: 0.28, metalness: 0.52 });
    const tail = new THREE.MeshBasicMaterial({ color: REAR_LIGHT });

    // Upright, balanced lower chassis & cabin body
    H.box(1.32, 0.18, 2.52, blk, 0, 0.42, -0.1, g);
    H.box(1.34, 0.56, 1.48, body, 0, 0.78, -0.6, g);
    // Symmetrical rounded front cowl centered on X = 0
    const nose = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.54, 0.92, 16, 1, false, -Math.PI / 2, Math.PI),
      body
    );
    nose.rotation.x = -Math.PI / 2;
    nose.position.set(0, 0.68, 0.66);
    g.add(nose);
    // Front shield + mudguard above front wheel
    H.box(0.88, 0.72, 0.1, body, 0, 0.96, 0.96, g);
    H.box(0.28, 0.08, 0.52, blk, 0, 0.63, 1.06, g);
    H.box(1.36, 0.06, 1.5, trim, 0, 1.07, -0.6, g);
    H.box(1.36, 0.06, 0.06, trim, 0, 0.6, 0.15, g);

    // Upright arched canvas roof curving UPWARD cleanly (-PI/2 rotation on X)
    const roof = new THREE.Mesh(
      new THREE.CylinderGeometry(0.73, 0.73, 2.34, 16, 1, true, -Math.PI / 2, Math.PI),
      canopyMat
    );
    roof.rotation.x = -Math.PI / 2;
    roof.scale.set(1, 1, 0.34);
    roof.position.set(0, 1.88, -0.18);
    g.add(roof);
    // Clean tucked roof rail bars inside canopy rim
    H.box(1.38, 0.05, 2.3, blk, 0, 1.87, -0.18, g);
    // Rear canvas back flap + clean rear window (zero rear text!)
    H.box(1.3, 0.8, 0.07, canopyMat, 0, 1.46, -1.32, g);
    H.box(0.76, 0.34, 0.04, GLASS, 0, 1.5, -1.35, g, false);

    // Upright structural pillars
    [
      [-0.66, 0.92],
      [0.66, 0.92],
      [-0.66, -1.3],
      [0.66, -1.3],
    ].forEach((p) => H.box(0.055, 0.92, 0.055, chrome, p[0], 1.44, p[1], g));

    // Angled windshield + trim bar
    const ws = H.box(1.12, 0.76, 0.035, GLASS, 0, 1.46, 0.94, g, false);
    ws.rotation.x = -0.1;
    H.box(1.36, 0.05, 0.05, trim, 0, 1.86, 0.97, g);

    // Chrome passenger handrails along the open sides
    [-0.7, 0.7].forEach((sx) => H.box(0.045, 0.045, 2.05, chrome, sx, 1.22, -0.35, g));

    // Front steering fork + instrument pod + front fender
    [-0.15, 0.15].forEach((fx) => {
      const f = H.box(0.05, 0.48, 0.05, chrome, fx, 0.62, 1.0, g);
      f.rotation.x = 0.16;
    });
    H.box(0.24, 0.15, 0.1, blk, 0, 1.28, 0.6, g);
    H.box(0.26, 0.04, 0.7, body, 0, 0.62, 1.05, g);

    // Rear wheel fenders + exhaust pipe
    [-0.62, 0.62].forEach((sx) => H.box(0.28, 0.09, 0.72, body, sx, 0.62, -0.9, g));
    H.box(0.06, 0.06, 0.5, blk, 0.56, 0.34, -1.02, g);

    // Driver & passenger benches
    H.box(1.04, 0.2, 0.56, seat, 0, 1.0, -0.84, g);
    H.box(1.04, 0.5, 0.12, seat, 0, 1.3, -1.1, g);
    H.box(0.42, 0.12, 0.42, seat, 0, 0.95, 0.35, g);
    addDriver(g, 0, 0.98, 0.25, 0.95);
    H.box(0.72, 0.04, 0.04, chrome, 0, 1.25, 0.68, g);

    // Center headlight + side mirrors + rear bumper + tail lights + license plate
    const hl = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 10, 8),
      HEADLIGHT_MAT
    );
    hl.position.set(0, 0.94, 1.04);
    g.add(hl);
    [-0.52, 0.52].forEach((x) => {
      H.box(0.18, 0.12, 0.06, tail, x, 0.85, -1.36, g, false);
      H.box(0.04, 0.28, 0.04, chrome, x * 1.3, 1.68, 0.96, g);
      H.box(0.12, 0.08, 0.03, blk, x * 1.42, 1.8, 0.96, g);
    });
    H.box(1.36, 0.12, 0.12, blk, 0, 0.44, -1.37, g);
    planeAt(g, 0.42, 0.11, plateMat(), 0, 0.64, -1.36, Math.PI);

    const w = addWheels(g, 0.3, 0.16, [
      [0.62, -0.9, false],
      [-0.62, -0.9, false],
      [0, 1.05, true],
    ]);
    return { group: g, steer: w.steer, tires: w.tires, rad: w.rad, tail };
  }

  function buildMoto(color?: number): BuiltVehicle {
    const col = color || H.rpick([0x9e111b, 0x15181e, 0x19468d, 0xcad1d8]);
    const g = new THREE.Group();
    const body = paintMat(col);
    const blk = H.mat(0x141414, { roughness: 0.72, metalness: 0.15 });
    const chrome = CHROME_MAT;
    const tail = new THREE.MeshBasicMaterial({ color: REAR_LIGHT });
    H.box(0.14, 0.14, 1.3, chrome, 0, 0.55, 0, g);
    H.box(0.36, 0.26, 0.6, body, 0, 0.85, 0.25, g);
    H.box(0.3, 0.12, 0.7, blk, 0, 0.85, -0.3, g);
    H.box(0.3, 0.22, 0.5, body, 0, 0.7, -0.6, g);
    H.box(0.26, 0.3, 0.35, chrome, 0, 0.45, 0.05, g);
    const fork = H.box(0.06, 0.7, 0.06, chrome, 0, 0.7, 0.78, g);
    fork.rotation.x = -0.3;
    H.box(0.7, 0.04, 0.04, chrome, 0, 1.08, 0.68, g);
    const hl = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 10, 8),
      HEADLIGHT_MAT
    );
    hl.position.set(0, 0.95, 0.86);
    g.add(hl);
    H.box(0.12, 0.06, 0.04, tail, 0, 0.85, -0.86, g, false);
    H.box(0.08, 0.08, 0.6, chrome, 0.18, 0.38, -0.4, g);
    addDriver(g, 0, 0.92, -0.2, 0.95);
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 8),
      paintMat(H.rpick([0xf2c230, 0x222222, 0xffffff]))
    );
    helmet.position.set(0, 0.92 + 0.66 * 0.95, -0.18);
    g.add(helmet);
    const w = addWheels(g, 0.32, 0.12, [
      [0, 0.78, true],
      [0, -0.68, false],
    ]);
    return { group: g, steer: w.steer, tires: w.tires, rad: w.rad, tail };
  }

  function buildMercedes(color = 0x16191e): BuiltVehicle {
    const g = new THREE.Group();
    const body = paintMat(color);
    const chrome = CHROME_MAT;
    const dark = H.mat(0x14171c, { roughness: 0.7, metalness: 0.2 });
    const tail = new THREE.MeshBasicMaterial({ color: REAR_LIGHT });

    // Sculpted executive Mercedes sedan body
    H.box(1.92, 0.5, 4.68, body, 0, 0.62, 0, g);
    H.box(1.94, 0.13, 4.7, dark, 0, 0.44, 0, g);
    H.box(1.8, 0.11, 1.38, body, 0, 0.91, 1.56, g);
    H.box(1.8, 0.1, 0.95, body, 0, 0.91, -1.78, g);

    // Chrome beltline side trim & window frames
    [-0.965, 0.965].forEach((sx) => H.box(0.03, 0.05, 4.3, chrome, sx, 0.84, 0, g, false));
    H.box(1.64, 0.58, 2.32, GLASS, 0, 1.18, -0.14, g, false);
    H.box(1.76, 0.07, 2.42, body, 0, 1.51, -0.14, g);
    // Panoramic sunroof
    H.box(1.18, 0.03, 1.15, dark, 0, 1.55, 0.05, g, false);

    [
      [-0.82, 0.98],
      [0.82, 0.98],
      [-0.82, -1.3],
      [0.82, -1.3],
    ].forEach((p) => H.box(0.08, 0.62, 0.08, body, p[0], 1.18, p[1], g));

    addDriver(g, 0.44, 0.78, 0.35);
    const sw = new THREE.Mesh(steeringWheelGeo, dark);
    sw.position.set(0.44, 1.08, 0.85);
    sw.rotation.x = -0.5;
    g.add(sw);

    // Iconic Mercedes slatted chrome grille + standing hood emblem
    H.box(0.84, 0.28, 0.07, chrome, 0, 0.68, 2.34, g, false);
    H.box(0.74, 0.2, 0.08, dark, 0, 0.68, 2.35, g, false);
    [0.64, 0.68, 0.72].forEach((gy) => H.box(0.74, 0.02, 0.09, chrome, 0, gy, 2.355, g, false));
    // 3-pointed star ring on hood & grille center
    const emblem = new THREE.Mesh(emblemRingGeo, chrome);
    emblem.position.set(0, 1.03, 2.24);
    g.add(emblem);
    H.box(0.018, 0.14, 0.018, chrome, 0, 1.03, 2.24, g, false);

    // Sleek LED headlights & wide tail lights + dual exhausts
    const hl = HEADLIGHT_MAT;
    [-0.66, 0.66].forEach((x) => {
      H.box(0.36, 0.16, 0.06, hl, x, 0.7, 2.34, g, false);
      H.box(0.4, 0.14, 0.06, tail, x, 0.72, -2.34, g, false);
      H.box(0.14, 0.08, 0.12, chrome, x * 0.82, 0.36, -2.38, g, false);
    });
    H.box(1.94, 0.16, 0.16, body, 0, 0.39, 2.36, g);
    H.box(1.94, 0.16, 0.16, body, 0, 0.39, -2.36, g);

    const pm = plateMat();
    planeAt(g, 0.5, 0.125, pm, 0, 0.42, 2.45);
    planeAt(g, 0.5, 0.125, pm, 0, 0.42, -2.45, Math.PI);

    const w = addWheels(g, 0.36, 0.25, [
      [0.95, 1.46, true],
      [-0.95, 1.46, true],
      [0.95, -1.44, false],
      [-0.95, -1.44, false],
    ]);
    return { group: g, steer: w.steer, tires: w.tires, rad: w.rad, tail };
  }

  function buildGClass(color = 0x1e2229): BuiltVehicle {
    const g = new THREE.Group();
    const body = paintMat(color);
    const chrome = CHROME_MAT;
    const blk = H.mat(0x14161a, { roughness: 0.78, metalness: 0.12 });
    const tail = new THREE.MeshBasicMaterial({ color: REAR_LIGHT });

    // Iconic boxy Mercedes G-Class 4x4 chassis & tall cabin
    H.box(2.02, 0.24, 4.5, blk, 0, 0.46, 0, g);
    H.box(1.98, 0.66, 4.46, body, 0, 0.88, 0, g);
    H.box(1.88, 0.72, 2.86, GLASS, 0, 1.54, -0.58, g, false);
    H.box(1.92, 0.09, 2.94, body, 0, 1.94, -0.58, g);
    // Corner & side pillars
    [
      [-0.92, 0.82],
      [0.92, 0.82],
      [-0.92, -0.55],
      [0.92, -0.55],
      [-0.92, -1.96],
      [0.92, -1.96],
    ].forEach((p) => H.box(0.11, 0.76, 0.11, body, p[0], 1.54, p[1], g));
    // Flared rugged wheel arches
    [-0.99, 0.99].forEach((sx) => {
      H.box(0.12, 0.24, 0.96, blk, sx, 0.72, 1.44, g);
      H.box(0.12, 0.24, 0.96, blk, sx, 0.72, -1.44, g);
      // Side running boards
      H.box(0.16, 0.07, 2.1, chrome, sx * 1.03, 0.42, 0, g);
    });
    // Roof rack bars
    [-0.78, 0.78].forEach((rx) => H.box(0.06, 0.08, 2.4, blk, rx, 2.02, -0.58, g));
    [-1.4, -0.4, 0.5].forEach((rz) => H.box(1.62, 0.05, 0.06, blk, 0, 2.04, rz, g));

    addDriver(g, 0.46, 1.02, 0.25);

    // Front grille + round signature G-Wagon headlights + bull-bar
    H.box(0.95, 0.44, 0.08, blk, 0, 0.95, 2.24, g, false);
    [0.83, 0.95, 1.07].forEach((gy) => H.box(0.92, 0.03, 0.09, chrome, 0, gy, 2.25, g, false));
    const starRing = new THREE.Mesh(bigEmblemRingGeo, chrome);
    starRing.position.set(0, 0.95, 2.29);
    g.add(starRing);
    // Bull bar
    H.box(1.5, 0.07, 0.07, chrome, 0, 0.74, 2.38, g);
    [-0.5, 0.5].forEach((bx) => H.box(0.06, 0.42, 0.06, chrome, bx, 0.58, 2.36, g));

    const hl = HEADLIGHT_MAT;
    [-0.74, 0.74].forEach((x) => {
      const lamp = new THREE.Mesh(roundLampGeo, hl);
      lamp.position.set(x, 0.95, 2.24);
      g.add(lamp);
      H.box(0.28, 0.12, 0.06, tail, x, 0.78, -2.24, g, false);
    });

    // Spare wheel mounted on rear door!
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 14), TIRE);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 1.06, -2.35);
    g.add(spare);
    const spareCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.24, 12), body);
    spareCap.rotation.x = Math.PI / 2;
    spareCap.position.set(0, 1.06, -2.36);
    g.add(spareCap);

    const pm = plateMat();
    planeAt(g, 0.5, 0.125, pm, 0, 0.5, 2.33);
    planeAt(g, 0.5, 0.125, pm, 0, 0.5, -2.27, Math.PI);

    const w = addWheels(g, 0.41, 0.28, [
      [1.0, 1.44, true],
      [-1.0, 1.44, true],
      [1.0, -1.44, false],
      [-1.0, -1.44, false],
    ]);
    return { group: g, steer: w.steer, tires: w.tires, rad: w.rad, tail };
  }

  function buildPeugeot(color = 0x3b6e8c): BuiltVehicle {
    const g = new THREE.Group();
    const body = paintMat(color);
    const chrome = CHROME_MAT;
    const dark = H.mat(0x1b1d20, { roughness: 0.75, metalness: 0.15 });
    const tail = new THREE.MeshBasicMaterial({ color: REAR_LIGHT });

    H.box(1.82, 0.48, 4.44, body, 0, 0.61, 0, g);
    H.box(1.84, 0.12, 4.46, dark, 0, 0.44, 0, g);
    H.box(1.72, 0.1, 1.32, body, 0, 0.89, 1.5, g);
    H.box(1.72, 0.08, 0.9, body, 0, 0.87, -1.72, g);
    H.box(1.58, 0.58, 2.18, GLASS, 0, 1.16, -0.15, g, false);
    H.box(1.68, 0.08, 2.28, body, 0, 1.49, -0.15, g);

    // Classic Egyptian Peugeot 504 roof luggage rack
    [-0.65, 0.65].forEach((rx) => H.box(0.05, 0.12, 1.85, chrome, rx, 1.58, -0.2, g));
    [-1.0, -0.5, 0.0, 0.5].forEach((rz) => H.box(1.34, 0.04, 0.05, chrome, 0, 1.62, rz, g));

    [
      [-0.78, 0.94],
      [0.78, 0.94],
      [-0.78, -1.24],
      [0.78, -1.24],
    ].forEach((p) => H.box(0.08, 0.6, 0.08, body, p[0], 1.16, p[1], g));

    addDriver(g, 0.42, 0.76, 0.35);

    const hl = HEADLIGHT_MAT;
    [-0.6, 0.6].forEach((x) => {
      H.box(0.28, 0.18, 0.06, hl, x, 0.7, 2.22, g, false);
      H.box(0.3, 0.16, 0.06, tail, x, 0.7, -2.22, g, false);
    });
    H.box(1.88, 0.14, 0.16, chrome, 0, 0.38, 2.26, g);
    H.box(1.88, 0.14, 0.16, chrome, 0, 0.38, -2.26, g);

    const pm = plateMat();
    planeAt(g, 0.5, 0.125, pm, 0, 0.4, 2.35);
    planeAt(g, 0.5, 0.125, pm, 0, 0.4, -2.35, Math.PI);

    const w = addWheels(g, 0.34, 0.23, [
      [0.91, 1.38, true],
      [-0.91, 1.38, true],
      [0.91, -1.35, false],
      [-0.91, -1.35, false],
    ]);
    return { group: g, steer: w.steer, tires: w.tires, rad: w.rad, tail };
  }

  function buildPickup(color = 0xf2f2f2): BuiltVehicle {
    const g = new THREE.Group();
    const body = paintMat(color);
    const dark = H.mat(0x1a1c1f, { roughness: 0.74, metalness: 0.2 });
    const chrome = CHROME_MAT;
    const bedMat = H.mat(0xcfd3d8, { roughness: 0.5, metalness: 0.32 });
    const gold = paintMat(0xd4a017);
    const tail = new THREE.MeshBasicMaterial({ color: REAR_LIGHT });

    // Ladder chassis rail under the whole body
    H.box(1.86, 0.22, 4.72, dark, 0, 0.5, 0, g);
    // Single-cab lower body + roof band
    H.box(1.84, 0.62, 2.5, body, 0, 0.86, 0.95, g);
    H.box(1.78, 0.1, 2.32, body, 0, 1.78, 0.9, g);
    // Raked windshield
    const ws = H.box(1.66, 0.72, 0.05, GLASS, 0, 1.5, 1.72, g, false);
    ws.rotation.x = -0.24;
    // Side windows + cab pillars
    [-1, 1].forEach((s) => {
      H.box(0.05, 0.62, 1.16, GLASS, s * 0.925, 1.5, 0.85, g, false);
      H.box(0.06, 0.7, 0.07, body, s * 0.93, 1.5, 1.5, g, false);
      H.box(0.06, 0.7, 0.07, body, s * 0.93, 1.5, 0.2, g, false);
      H.box(0.09, 0.68, 0.09, body, s * 0.9, 1.5, 1.66, g);
      H.box(0.09, 0.68, 0.09, body, s * 0.9, 1.5, 0.2, g);
    });
    H.box(1.5, 0.56, 0.05, GLASS, 0, 1.5, 0.22, g, false);

    // Long open cargo bed with drop sides and a ribbed steel floor
    const bedZ0 = -2.36;
    const bedZ1 = 0.1;
    const bedLen = bedZ1 - bedZ0;
    const bedCz = (bedZ0 + bedZ1) / 2;
    H.box(1.82, 0.08, bedLen, bedMat, 0, 1.0, bedCz, g);
    H.box(1.82, 0.5, 0.08, body, 0, 1.26, bedZ1, g);
    [-1, 1].forEach((s) => {
      H.box(0.07, 0.46, bedLen, body, s * 0.905, 1.24, bedCz, g);
      [-0.75, -0.25, 0.25, 0.75].forEach((rz) =>
        H.box(0.09, 0.5, 0.05, bedMat, s * 0.91, 1.24, bedCz + rz, g, false)
      );
    });
    H.box(1.82, 0.46, 0.08, body, 0, 1.24, bedZ0, g);

    addDriver(g, 0.42, 0.98, 1.0);

    // Front bumper + black grille bars + gold bow-tie emblem + headlights
    H.box(1.88, 0.22, 0.24, dark, 0, 0.56, 2.35, g);
    H.box(1.5, 0.42, 0.07, dark, 0, 1.0, 2.28, g, false);
    [0.86, 1.0, 1.14].forEach((gy) => H.box(1.46, 0.03, 0.08, chrome, 0, gy, 2.29, g, false));
    H.box(0.46, 0.15, 0.07, gold, 0, 1.0, 2.31, g, false);
    const hl = HEADLIGHT_MAT;
    [-0.68, 0.68].forEach((x) => {
      H.box(0.34, 0.2, 0.06, hl, x, 1.05, 2.3, g, false);
      H.box(0.28, 0.34, 0.06, tail, x * 1.22, 1.15, bedZ0 - 0.03, g, false);
    });

    // Side mirrors
    [-1, 1].forEach((s) => {
      H.box(0.04, 0.22, 0.04, chrome, s * 1.0, 1.5, 1.55, g);
      H.box(0.13, 0.17, 0.03, dark, s * 1.07, 1.6, 1.55, g);
    });

    // Rear bumper + license plates
    H.box(1.9, 0.16, 0.2, dark, 0, 0.5, bedZ0 - 0.14, g);
    const pm = plateMat();
    planeAt(g, 0.5, 0.125, pm, 0, 0.62, 2.48);
    planeAt(g, 0.5, 0.125, pm, 0, 0.5, bedZ0 - 0.25, Math.PI);

    const w = addWheels(g, 0.36, 0.25, [
      [0.95, 1.62, true],
      [-0.95, 1.62, true],
      [0.95, -1.6, false],
      [-0.95, -1.6, false],
    ]);
    return { group: g, steer: w.steer, tires: w.tires, rad: w.rad, tail };
  }

  function buildVehicle(type: VehicleType, colorKey?: string): BuiltVehicle {
    if (type === 'taxi') return buildTaxi(colorKey === 'white' ? 0xeceff3 : 0xd99000);
    if (type === 'mercedes') {
      const col = colorKey === 'silver' ? 0x9aa4b0 : colorKey === 'white' ? 0xebeff4 : 0x11151c;
      return buildMercedes(col);
    }
    if (type === 'gclass') {
      const col = colorKey === 'silver' ? 0x8f98a2 : colorKey === 'white' ? 0xe8ebee : 0x181b20;
      return buildGClass(col);
    }
    if (type === 'peugeot') return buildPeugeot(0x285673);
    if (type === 'micro') return buildMicro(0xf0ede6, 0x174a8c);
    if (type === 'moto') return buildMoto(0x9e111b);
    if (type === 'pickup') return buildPickup(0xf2f2f2);
    return buildTuk(0x17447a);
  }

  return {
    addDriver,
    buildTaxi,
    buildMercedes,
    buildGClass,
    buildPeugeot,
    buildMicro,
    buildTuk,
    buildMoto,
    buildPickup,
    buildVehicle,
    FONT,
  };
}
