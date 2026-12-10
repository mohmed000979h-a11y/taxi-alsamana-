import { FUEL_STATIONS, LOCS, type PlaceDef } from './rules';
import type { BuildingMapRect, CropCellMapInfo, MarketMapInfo, NpcVehicle, RoadSegment, TrafficSignal } from './world';
import {
  BAHR_BRIDGES,
  BAHR_Z,
  BOUND_Z,
  BRIDGES,
  DRAIN_BRIDGES,
  MAIN_ROAD_END,
  MAIN_ROAD_LENGTH,
  PITCHES,
  RAIL_Z,
  roads,
} from './world';

export interface MarkedLocation {
  x: number;
  z: number;
  name: string;
}

export interface MapDrawContext {
  playerX: number;
  playerZ: number;
  playerTh: number;
  animTime: number;
  missionState: 'wait' | 'toPickup' | 'toDest';
  pick: PlaceDef | null;
  dest: PlaceDef | null;
  selectedPin: MarkedLocation | null;
  trainX: number;
  npcs: NpcVehicle[];
  trafficSignals?: TrafficSignal[];
  remotes: Array<{ x: number; z: number; name: string }>;
}

const FONT = 'Cairo,Tahoma,Arial,sans-serif';
const WORLD_SPAN_X = MAIN_ROAD_LENGTH + 80;
const WORLD_SPAN_Z = BOUND_Z * 2;
const MIN_ZOOM = 1.0;
const MAX_ZOOM = 8.0;

const STREET_LABELS: Array<{ x: number; z: number; name: string; minZoom: number }> = [
  { x: -120, z: 0, name: 'طريق السماعنة الرئيسي', minZoom: 1.35 },
  { x: 340, z: 0, name: 'طريق فاقوس — السماعنة', minZoom: 1.35 },
  { x: -460, z: 0, name: 'طريق مدخل السماعنة', minZoom: 1.35 },
  { x: -152, z: 72, name: 'شارع كوبري العمدة', minZoom: 1.45 },
  { x: -90, z: 92, name: 'شارع كوبري الوحدة', minZoom: 1.6 },
  { x: 20, z: 68, name: 'شارع كوبري السماعنة', minZoom: 1.45 },
  { x: 110, z: 68, name: 'شارع المدارس', minZoom: 1.6 },
  { x: 164, z: -85, name: 'شارع كوبري الحصنة', minZoom: 1.6 },
  { x: 20, z: 225, name: 'طريق بحر البقر', minZoom: 1.4 },
  { x: -420, z: 200, name: 'طريق بحر البقر الغربي', minZoom: 1.5 },
  { x: -340, z: 56, name: 'شارع الحي الغربي', minZoom: 1.8 },
  { x: 360, z: -66, name: 'شارع الحي الشرقي', minZoom: 1.8 },
];

export class RealisticMapRenderer {
  private baseCanvas: HTMLCanvasElement;
  private baseReady = false;
  private readonly baseW = 2400;
  private readonly baseH = 1320;

  private viewX = 0;
  private viewZ = 0;
  private zoom = 1;

  constructor(
    private bldgs: BuildingMapRect[],
    private markets: MarketMapInfo[],
    private cropCells: CropCellMapInfo[],
    private palms: Array<{ x: number; z: number }>,
    private trees: Array<{ x: number; z: number }>
  ) {
    this.baseCanvas = document.createElement('canvas');
    this.baseCanvas.width = this.baseW;
    this.baseCanvas.height = this.baseH;
  }

  getViewState() {
    return { viewX: this.viewX, viewZ: this.viewZ, zoom: this.zoom };
  }

  private clampView() {
    this.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.zoom));
    if (this.zoom <= 1.001) {
      this.zoom = 1;
      this.viewX = 0;
      this.viewZ = 0;
      return;
    }
    const maxPanX = WORLD_SPAN_X * 0.5 * (1 - 1 / this.zoom);
    const maxPanZ = BOUND_Z * (1 - 1 / this.zoom);
    this.viewX = Math.max(-maxPanX, Math.min(maxPanX, this.viewX));
    this.viewZ = Math.max(-maxPanZ, Math.min(maxPanZ, this.viewZ));
  }

  resetView() {
    this.zoom = 1;
    this.viewX = 0;
    this.viewZ = 0;
  }

  centerOnWorld(wx: number, wz: number, targetZoom?: number) {
    if (targetZoom !== undefined) {
      this.zoom = Math.max(this.zoom, Math.min(MAX_ZOOM, targetZoom));
    }
    this.viewX = wx;
    this.viewZ = wz;
    this.clampView();
  }

  zoomAtCanvasPixel(px: number, py: number, canvasW: number, canvasH: number, factor: number) {
    if (canvasW <= 0 || canvasH <= 0) return;
    const before = this.mapPixelToWorld(px, py, canvasW, canvasH, false);
    const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.zoom * factor));
    this.zoom = nextZoom;
    if (nextZoom <= 1.001) {
      this.resetView();
      return;
    }
    const scaleX = (canvasW / WORLD_SPAN_X) * nextZoom;
    const scaleZ = ((canvasH - 40) / WORLD_SPAN_Z) * nextZoom;
    this.viewX = before.x - (px - canvasW / 2) / scaleX;
    this.viewZ = before.z - (py - canvasH / 2) / scaleZ;
    this.clampView();
  }

  zoomCenter(factor: number) {
    this.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.zoom * factor));
    this.clampView();
  }

  panByCanvasDelta(dxPx: number, dyPx: number, canvasW: number, canvasH: number) {
    if (canvasW <= 0 || canvasH <= 0 || this.zoom <= 1) return;
    const scaleX = (canvasW / WORLD_SPAN_X) * this.zoom;
    const scaleZ = ((canvasH - 40) / WORLD_SPAN_Z) * this.zoom;
    this.viewX -= dxPx / scaleX;
    this.viewZ -= dyPx / scaleZ;
    this.clampView();
  }

  private getScales(canvasW: number, canvasH: number) {
    const baseScaleX = canvasW / WORLD_SPAN_X;
    const baseScaleZ = (canvasH - 40) / WORLD_SPAN_Z;
    return {
      baseScaleX,
      baseScaleZ,
      scaleX: baseScaleX * this.zoom,
      scaleZ: baseScaleZ * this.zoom,
    };
  }

  worldToMapPixel(x: number, z: number, canvasW: number, canvasH: number) {
    const { scaleX, scaleZ } = this.getScales(canvasW, canvasH);
    return {
      px: canvasW / 2 + (x - this.viewX) * scaleX,
      py: canvasH / 2 + (z - this.viewZ) * scaleZ,
    };
  }

  mapPixelToWorld(px: number, py: number, canvasW: number, canvasH: number, clampBounds = true) {
    const { scaleX, scaleZ } = this.getScales(canvasW, canvasH);
    let x = this.viewX + (px - canvasW / 2) / scaleX;
    let z = this.viewZ + (py - canvasH / 2) / scaleZ;
    if (clampBounds) {
      x = Math.max(-MAIN_ROAD_END + 20, Math.min(MAIN_ROAD_END - 20, x));
      z = Math.max(-BOUND_Z + 15, Math.min(BOUND_Z - 15, z));
    }
    return { x, z };
  }

  private buildBaseLayer() {
    if (this.baseReady) return;
    this.baseReady = true;
    const w = this.baseW;
    const h = this.baseH;
    const g = this.baseCanvas.getContext('2d')!;
    const scaleX = w / WORLD_SPAN_X;
    const scaleZ = (h - 40) / WORLD_SPAN_Z;
    const tx = (x: number) => w / 2 + x * scaleX;
    const tz = (z: number) => h / 2 + z * scaleZ;

    // 1. Satellite Nile Delta Terrain Base
    const bgGrad = g.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#365529');
    bgGrad.addColorStop(0.5, '#436932');
    bgGrad.addColorStop(1, '#345227');
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, w, h);

    // Subtle organic soil/vegetation grain patches for satellite realism
    for (let i = 0; i < 420; i++) {
      const gx = ((i * 7919) % 1000) * 0.001 * w;
      const gy = ((i * 3571) % 1000) * 0.001 * h;
      const rad = 18 + ((i * 193) % 36);
      g.fillStyle = i % 2 === 0 ? 'rgba(84, 130, 52, 0.14)' : 'rgba(28, 48, 20, 0.14)';
      g.beginPath();
      g.arc(gx, gy, rad, 0, Math.PI * 2);
      g.fill();
    }

    // 2. Realistic Agricultural Crop Parcels & Furrow Stripes
    for (const c of this.cropCells) {
      const cx = tx(c.cx);
      const cz = tz(c.cz);
      const cw = c.w * scaleX;
      const cd = c.d * scaleZ;
      g.save();
      g.fillStyle = c.color;
      g.globalAlpha = 0.82;
      g.fillRect(cx - cw / 2, cz - cd / 2, cw, cd);
      g.strokeStyle = 'rgba(20, 34, 14, 0.42)';
      g.lineWidth = 1.2;
      g.strokeRect(cx - cw / 2, cz - cd / 2, cw, cd);
      g.strokeStyle = c.stripe;
      g.globalAlpha = 0.48;
      const step = Math.max(3.5, cd / 4);
      for (let yy = cz - cd / 2 + step; yy < cz + cd / 2; yy += step) {
        g.beginPath();
        g.moveTo(cx - cw / 2 + 1.5, yy);
        g.lineTo(cx + cw / 2 - 1.5, yy);
        g.stroke();
      }
      g.restore();
    }

    // 3. Built-up Village Earthen Plinth
    g.fillStyle = '#8b7e5c';
    g.fillRect(tx(-208), tz(-48), 406 * scaleX, 216 * scaleZ);
    g.strokeStyle = 'rgba(255,255,255,0.1)';
    g.lineWidth = 2;
    g.strokeRect(tx(-208), tz(-48), 406 * scaleX, 216 * scaleZ);

    // 4. Palms & Trees Canopy Dots with Soft Shadows (backdrop layer)
    g.fillStyle = 'rgba(18, 34, 14, 0.3)';
    for (const p of this.palms) {
      g.beginPath();
      g.arc(tx(p.x) + 1.6, tz(p.z) + 1.6, 2.8, 0, Math.PI * 2);
      g.fill();
    }
    for (const t of this.trees) {
      g.beginPath();
      g.arc(tx(t.x) + 1.8, tz(t.z) + 1.8, 3.2, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(46, 130, 48, 0.85)';
    for (const p of this.palms) {
      g.beginPath();
      g.arc(tx(p.x), tz(p.z), 2.6, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(34, 108, 42, 0.88)';
    for (const t of this.trees) {
      g.beginPath();
      g.arc(tx(t.x), tz(t.z), 3.0, 0, Math.PI * 2);
      g.fill();
    }
  }

  drawFullMap(canvas: HTMLCanvasElement, ctxData: MapDrawContext) {
    this.buildBaseLayer();
    const g = canvas.getContext('2d');
    if (!g) return;
    const w = canvas.width;
    const h = canvas.height;
    const { baseScaleX, baseScaleZ, scaleX, scaleZ } = this.getScales(w, h);
    const tx = (x: number) => w / 2 + (x - this.viewX) * scaleX;
    const tz = (z: number) => h / 2 + (z - this.viewZ) * scaleZ;

    // Visible world bounds for fast viewport culling
    const padW = 80;
    const visMinX = this.viewX - w / (2 * scaleX) - padW;
    const visMaxX = this.viewX + w / (2 * scaleX) + padW;
    const visMinZ = this.viewZ - h / (2 * scaleZ) - padW;
    const visMaxZ = this.viewZ + h / (2 * scaleZ) + padW;

    g.clearRect(0, 0, w, h);

    // 1. Satellite Terrain & Field Backdrop (transformed smoothly with zoom & pan)
    g.save();
    g.fillStyle = '#345227';
    g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2);
    g.scale(this.zoom, this.zoom);
    g.translate(-this.viewX * baseScaleX, -this.viewZ * baseScaleZ);
    g.drawImage(
      this.baseCanvas,
      -w / 2,
      -(h - 40) / 2 - (20 * h) / this.baseH,
      w,
      h
    );
    g.restore();

    // 2. Crisp Vector Cemeteries
    [
      [-590, 85],
      [590, -92],
    ].forEach(([cx, cz]) => {
      if (cx + 35 < visMinX || cx - 35 > visMaxX || cz + 25 < visMinZ || cz - 25 > visMaxZ) return;
      const x0 = tx(cx - 29);
      const z0 = tz(cz - 21);
      const ww = 58 * scaleX;
      const dd = 42 * scaleZ;
      g.fillStyle = '#a89a74';
      g.fillRect(x0, z0, ww, dd);
      g.strokeStyle = '#d9c59a';
      g.lineWidth = Math.min(3, 1.5 * Math.sqrt(this.zoom));
      g.strokeRect(x0, z0, ww, dd);
      g.fillStyle = '#dedcd4';
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 6; col++) {
          g.fillRect(x0 + ww * 0.06 + col * (ww / 6.3), z0 + dd * 0.08 + r * (dd / 4.3), ww / 9, dd / 7);
        }
      }
    });

    // 3. Crisp Vector Football Pitches
    PITCHES.forEach((p) => {
      if (p.x + p.w < visMinX || p.x - p.w > visMaxX || p.z + p.d < visMinZ || p.z - p.d > visMaxZ) return;
      const x0 = tx(p.x - p.w / 2);
      const z0 = tz(p.z - p.d / 2);
      const ww = p.w * scaleX;
      const dd = p.d * scaleZ;
      g.fillStyle = '#338a3e';
      g.fillRect(x0, z0, ww, dd);
      g.strokeStyle = '#f1f8e9';
      g.lineWidth = Math.max(1.2, 1.1 * Math.sqrt(this.zoom));
      g.strokeRect(x0 + 1, z0 + 1, ww - 2, dd - 2);
      g.beginPath();
      g.moveTo(x0 + ww / 2, z0 + 1);
      g.lineTo(x0 + ww / 2, z0 + dd - 1);
      g.stroke();
      g.beginPath();
      g.arc(x0 + ww / 2, z0 + dd / 2, Math.min(ww, dd) * 0.16, 0, Math.PI * 2);
      g.stroke();
    });

    // 4. Crisp Vector Markets & Stall Roofs
    for (const mk of this.markets) {
      if (mk.cx + mk.w < visMinX || mk.cx - mk.w > visMaxX || mk.cz + mk.d < visMinZ || mk.cz - mk.d > visMaxZ) continue;
      const x0 = tx(mk.cx - mk.w / 2);
      const z0 = tz(mk.cz - mk.d / 2);
      const ww = mk.w * scaleX;
      const dd = mk.d * scaleZ;
      g.fillStyle = '#c4ac84';
      g.fillRect(x0, z0, ww, dd);
      g.strokeStyle = '#ffd54a';
      g.lineWidth = 2;
      g.strokeRect(x0, z0, ww, dd);
      for (const st of mk.stalls) {
        const sx = tx(st.x);
        const sz = tz(st.z);
        const sw = Math.max(4, st.w * scaleX);
        const sd = Math.max(4, st.d * scaleZ);
        g.fillStyle = 'rgba(0,0,0,0.35)';
        g.fillRect(sx - sw / 2 + 1.5, sz - sd / 2 + 1.5, sw, sd);
        g.fillStyle = st.color;
        g.fillRect(sx - sw / 2, sz - sd / 2, sw, sd);
        g.strokeStyle = '#fff';
        g.lineWidth = 0.8;
        g.strokeRect(sx - sw / 2, sz - sd / 2, sw, sd);
      }
    }

    // 5. Crisp Animated Waterways (Canal, Drain & Bahr El-Baqar)
    const waterList = [
      { z: -16, w: 6, col: '#1976d2', deep: '#0d47a1', bank: '#6b5b3e' },
      { z: 165, w: 4, col: '#1e88e5', deep: '#1565c0', bank: '#6b5b3e' },
      { z: BAHR_Z, w: 14, col: '#1565c0', deep: '#0a3a78', bank: '#6b5b3e' },
    ];
    waterList.forEach((water) => {
      if (water.z + 18 < visMinZ || water.z - 18 > visMaxZ) return;
      const wx0 = tx(Math.max(-MAIN_ROAD_END, visMinX));
      const wx1 = tx(Math.min(MAIN_ROAD_END, visMaxX));
      const ww = Math.max(0, wx1 - wx0);
      g.fillStyle = water.bank;
      g.fillRect(wx0, tz(water.z - water.w / 2 - 1.5), ww, (water.w + 3.0) * scaleZ);
      const rGrad = g.createLinearGradient(0, tz(water.z - water.w / 2), 0, tz(water.z + water.w / 2));
      rGrad.addColorStop(0, water.deep);
      rGrad.addColorStop(0.5, water.col);
      rGrad.addColorStop(1, water.deep);
      g.fillStyle = rGrad;
      g.fillRect(wx0, tz(water.z - water.w / 2), ww, water.w * scaleZ);

      // Gentle animated water flow highlight streaks
      g.save();
      g.strokeStyle = 'rgba(186, 230, 253, 0.42)';
      g.lineWidth = Math.max(1, 1.1 * Math.sqrt(this.zoom));
      g.setLineDash([12, 18]);
      g.lineDashOffset = -ctxData.animTime * 16;
      g.beginPath();
      g.moveTo(wx0, tz(water.z));
      g.lineTo(wx1, tz(water.z));
      g.stroke();
      g.restore();
    });

    // 6. Crisp Vector Railway
    if (RAIL_Z + 12 >= visMinZ && RAIL_Z - 12 <= visMaxZ) {
      const rz = tz(RAIL_Z);
      const rx0 = tx(Math.max(-MAIN_ROAD_END, visMinX));
      const rx1 = tx(Math.min(MAIN_ROAD_END, visMaxX));
      const halfBallast = Math.max(3, 1.9 * scaleZ);
      g.fillStyle = '#4e555b';
      g.fillRect(rx0, rz - halfBallast, rx1 - rx0, halfBallast * 2);
      g.strokeStyle = '#b0bcc5';
      g.lineWidth = Math.max(1.2, 0.25 * scaleZ);
      g.beginPath();
      g.moveTo(rx0, rz - halfBallast * 0.48);
      g.lineTo(rx1, rz - halfBallast * 0.48);
      g.moveTo(rx0, rz + halfBallast * 0.48);
      g.lineTo(rx1, rz + halfBallast * 0.48);
      g.stroke();
    }

    // 7. Crisp Vector Roads + Sidewalks + Dashed Lane Markings
    // Sidewalks along main road
    if (14 >= visMinZ && -14 <= visMaxZ) {
      const rx0 = tx(Math.max(-MAIN_ROAD_END, visMinX));
      const rx1 = tx(Math.min(MAIN_ROAD_END, visMaxX));
      g.fillStyle = '#b9b2a2';
      g.fillRect(rx0, tz(9.0), rx1 - rx0, 2.4 * scaleZ);
      g.fillRect(rx0, tz(-10.8), rx1 - rx0, 1.8 * scaleZ);
    }

    g.lineCap = 'round';
    roads.forEach((r: RoadSegment) => {
      g.strokeStyle = '#8b7e59';
      g.lineWidth = Math.max(4.5, (r.w + 3.4) * scaleZ);
      g.beginPath();
      g.moveTo(tx(r.x1), tz(r.z1));
      g.lineTo(tx(r.x2), tz(r.z2));
      g.stroke();
    });
    roads.forEach((r: RoadSegment) => {
      g.strokeStyle = '#2d3238';
      g.lineWidth = Math.max(3, r.w * scaleZ);
      g.beginPath();
      g.moveTo(tx(r.x1), tz(r.z1));
      g.lineTo(tx(r.x2), tz(r.z2));
      g.stroke();
    });
    // Crisp road centerlines & edge markings
    g.save();
    g.strokeStyle = 'rgba(245, 224, 152, 0.65)';
    g.lineWidth = Math.max(1, 0.32 * scaleZ);
    g.setLineDash([Math.max(5, 3.5 * scaleX), Math.max(5, 3.5 * scaleX)]);
    roads.forEach((r: RoadSegment) => {
      g.beginPath();
      g.moveTo(tx(r.x1), tz(r.z1));
      g.lineTo(tx(r.x2), tz(r.z2));
      g.stroke();
    });
    g.restore();

    // 8. Bridges drawn cleanly over Canal, Drain & Bahr El-Baqar
    const drawBridge = (bxWorld: number, bzWorld: number, halfW: number, halfD: number) => {
      if (bxWorld + 20 < visMinX || bxWorld - 20 > visMaxX || bzWorld + 20 < visMinZ || bzWorld - 20 > visMaxZ) return;
      const bx = tx(bxWorld);
      const bz = tz(bzWorld);
      const bw = Math.max(6, halfW * 2 * scaleX);
      const bd = Math.max(8, halfD * 2 * scaleZ);
      g.fillStyle = '#d4d4cc';
      g.fillRect(bx - bw * 0.62, bz - bd * 0.5, bw * 1.24, bd);
      g.fillStyle = '#3a4047';
      g.fillRect(bx - bw * 0.45, bz - bd * 0.5, bw * 0.9, bd);
    };
    BRIDGES.forEach((b) => drawBridge(b.x, -16, 4.4, 4.2));
    DRAIN_BRIDGES.forEach((b) => drawBridge(b.x, 165, 4.0, 3.2));
    BAHR_BRIDGES.forEach((b) => drawBridge(b.x, BAHR_Z, 4.9, 8.2));

    // 9. Vector 3D-Extruded Buildings (with parapet & rooftop details when zoomed in!)
    const showRoofDetails = this.zoom >= 2.2;
    for (let i = 0; i < this.bldgs.length; i++) {
      const b = this.bldgs[i];
      if (b.isMarket) continue;
      if (b.x1 < visMinX || b.x0 > visMaxX || b.z1 < visMinZ || b.z0 > visMaxZ) continue;
      const x0 = tx(b.x0);
      const z0 = tz(b.z0);
      const ww = Math.max(2.6, (b.x1 - b.x0) * scaleX);
      const dd = Math.max(2.6, (b.z1 - b.z0) * scaleZ);
      const shOff = Math.min(5, 1.8 * Math.sqrt(this.zoom));

      // Southeast drop shadow
      g.fillStyle = 'rgba(0, 0, 0, 0.36)';
      g.fillRect(x0 + shOff, z0 + shOff, ww, dd);

      // Rooftop base + warm parapet rim
      g.fillStyle = b.isMosque ? '#efe6cf' : i % 3 === 0 ? '#b29d7c' : i % 3 === 1 ? '#9e927c' : '#baa888';
      g.fillRect(x0, z0, ww, dd);
      g.strokeStyle = 'rgba(255, 250, 235, 0.38)';
      g.lineWidth = Math.min(2, 0.8 * Math.sqrt(this.zoom));
      g.strokeRect(x0, z0, ww, dd);

      if (showRoofDetails && !b.isMosque && ww > 10 && dd > 10) {
        g.fillStyle = 'rgba(30, 32, 36, 0.45)';
        g.fillRect(x0 + ww * 0.16, z0 + dd * 0.16, ww * 0.68, dd * 0.68);
        g.fillStyle = '#1e293b';
        g.beginPath();
        g.arc(x0 + ww * 0.72, z0 + dd * 0.3, Math.min(ww, dd) * 0.09, 0, Math.PI * 2);
        g.fill();
      }

      if (b.isMosque) {
        g.fillStyle = '#2e9e83';
        g.beginPath();
        g.arc(x0 + ww / 2, z0 + dd / 2, Math.min(ww, dd) * 0.34, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#ffd54a';
        g.lineWidth = 1.4;
        g.stroke();
      }
    }

    // 10. Detailed Canopies when Zoomed In (keeps foliage crisp at high zoom!)
    if (this.zoom >= 1.75) {
      const rTree = Math.min(7, 2.2 * Math.sqrt(this.zoom));
      g.fillStyle = 'rgba(32, 110, 40, 0.78)';
      for (let i = 0; i < this.trees.length; i++) {
        const t = this.trees[i];
        if (t.x < visMinX || t.x > visMaxX || t.z < visMinZ || t.z > visMaxZ) continue;
        g.beginPath();
        g.arc(tx(t.x), tz(t.z), rTree, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = 'rgba(48, 138, 48, 0.8)';
      for (let i = 0; i < this.palms.length; i++) {
        const p = this.palms[i];
        if (p.x < visMinX || p.x > visMaxX || p.z < visMinZ || p.z > visMaxZ) continue;
        g.beginPath();
        g.arc(tx(p.x), tz(p.z), rTree * 0.9, 0, Math.PI * 2);
        g.fill();
      }
    }

    // 11. Live Train on Railway (Locomotive + Carriages)
    if (RAIL_Z + 15 >= visMinZ && RAIL_Z - 15 <= visMaxZ) {
      const trX = tx(ctxData.trainX);
      const trZ = tz(RAIL_Z);
      const trLen = Math.max(24, 38 * scaleX);
      const trH = Math.max(6, 2.8 * scaleZ);
      g.fillStyle = '#0ea5e9';
      g.fillRect(trX - trLen * 0.72, trZ - trH / 2, trLen, trH);
      g.fillStyle = '#f59e0b';
      g.fillRect(trX + trLen * 0.05, trZ - trH / 2, trLen * 0.25, trH);
      g.strokeStyle = '#0f172a';
      g.lineWidth = 1.5;
      g.strokeRect(trX - trLen * 0.72, trZ - trH / 2, trLen, trH);
    }

    // 12. Live Oriented NPC Vehicles
    for (const n of ctxData.npcs) {
      if (n.x < visMinX || n.x > visMaxX || n.z < visMinZ || n.z > visMaxZ) continue;
      const nx = tx(n.x);
      const nz = tz(n.z);
      const vw = Math.max(3.6, (n.type === 'moto' ? 1.8 : 4.0) * scaleX);
      const vh = Math.max(2.4, (n.type === 'moto' ? 1.1 : 1.9) * scaleZ);
      g.save();
      g.translate(nx, nz);
      if (n.axis === 'z') g.rotate(Math.PI / 2);
      g.fillStyle = n.type === 'taxi' ? '#d99000' : n.type === 'moto' ? '#fb7185' : '#e2e8f0';
      g.fillRect(-vw / 2, -vh / 2, vw, vh);
      if (this.zoom >= 2.2) {
        g.strokeStyle = '#0f172a';
        g.lineWidth = 0.8;
        g.strokeRect(-vw / 2, -vh / 2, vw, vh);
      }
      g.restore();
    }

    // 13. Progressive Smart Map Labels (Markets, Rivers, Bridges, Streets, Houses & Shops)
    const placedBoxes: Array<{ x0: number; x1: number; y0: number; y1: number }> = [];
    const overlapsLabel = (x0: number, x1: number, y0: number, y1: number) => {
      for (let i = 0; i < placedBoxes.length; i++) {
        const b = placedBoxes[i];
        if (x0 < b.x1 && x1 > b.x0 && y0 < b.y1 && y1 > b.y0) return true;
      }
      return false;
    };

    g.save();
    g.font = '700 13px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const mk of this.markets) {
      const mx = tx(mk.cx);
      const mz = tz(mk.cz) - Math.max(18, mk.d * scaleZ * 0.58);
      if (mx < -80 || mx > w + 80 || mz < -30 || mz > h + 30) continue;
      const tw = g.measureText(mk.name).width + 14;
      placedBoxes.push({ x0: mx - tw / 2, x1: mx + tw / 2, y0: mz - 11, y1: mz + 11 });
      g.fillStyle = 'rgba(15, 35, 24, 0.88)';
      g.fillRect(mx - tw / 2, mz - 11, tw, 22);
      g.strokeStyle = '#2ee66b';
      g.lineWidth = 1.3;
      g.strokeRect(mx - tw / 2, mz - 11, tw, 22);
      g.fillStyle = '#ffe58f';
      g.fillText(mk.name, mx, mz);
    }

    g.font = '800 12px ' + FONT;
    [-340, 200].forEach((rx) => {
      const bx = tx(rx);
      const bz = tz(BAHR_Z);
      if (bx < -80 || bx > w + 80 || bz < -30 || bz > h + 30) return;
      const txt = 'بحر البقر';
      const tw = g.measureText(txt).width + 14;
      g.fillStyle = 'rgba(12, 74, 110, 0.92)';
      g.fillRect(bx - tw / 2, bz - 10, tw, 20);
      g.strokeStyle = '#7dd3fc';
      g.lineWidth = 1.1;
      g.strokeRect(bx - tw / 2, bz - 10, tw, 20);
      g.fillStyle = '#ffffff';
      g.fillText(txt, bx, bz);
    });

    // Progressive Street Road Banners (appear neatly when zooming in!)
    if (this.zoom >= 1.35) {
      g.font = '700 11px ' + FONT;
      for (const st of STREET_LABELS) {
        if (this.zoom < st.minZoom) continue;
        const sx = tx(st.x);
        const sz = tz(st.z);
        if (sx < 20 || sx > w - 20 || sz < 46 || sz > h - 20) continue;
        const tw = g.measureText(st.name).width + 12;
        if (!overlapsLabel(sx - tw / 2, sx + tw / 2, sz - 9, sz + 9)) {
          placedBoxes.push({ x0: sx - tw / 2, x1: sx + tw / 2, y0: sz - 9, y1: sz + 9 });
          g.fillStyle = 'rgba(20, 24, 30, 0.85)';
          g.fillRect(sx - tw / 2, sz - 9, tw, 18);
          g.strokeStyle = 'rgba(255, 229, 143, 0.55)';
          g.lineWidth = 0.9;
          g.strokeRect(sx - tw / 2, sz - 9, tw, 18);
          g.fillStyle = '#fef08a';
          g.fillText(st.name, sx, sz);
        }
      }
    }

    g.font = '800 11px ' + FONT;
    BRIDGES.forEach((b) => {
      if (this.zoom < 1.8 && ![-550, -152, 20, 164, 550].includes(b.x)) return;
      const bx = tx(b.x);
      const bz = tz(-16) - 14;
      if (bx < -40 || bx > w + 40 || bz < 30 || bz > h - 20) return;
      const shortName = b.name.replace(' — السماعنة', '');
      const tw = g.measureText(shortName).width + 10;
      if (overlapsLabel(bx - tw / 2, bx + tw / 2, bz - 9, bz + 9)) return;
      placedBoxes.push({ x0: bx - tw / 2, x1: bx + tw / 2, y0: bz - 9, y1: bz + 9 });
      g.fillStyle = 'rgba(16, 48, 86, 0.9)';
      g.fillRect(bx - tw / 2, bz - 9, tw, 18);
      g.strokeStyle = '#60a5fa';
      g.lineWidth = 1;
      g.strokeRect(bx - tw / 2, bz - 9, tw, 18);
      g.fillStyle = '#ffffff';
      g.fillText(shortName, bx, bz);
    });
    g.restore();

    // Thick glowing route line from the taxi to the marked pin (Waypoint) or active mission target
    const pin = ctxData.selectedPin;
    const goal =
      ctxData.missionState === 'toPickup'
        ? ctxData.pick
        : ctxData.missionState === 'toDest'
          ? ctxData.dest
          : null;
    const target = pin ?? goal;
    if (target) {
      const x0 = tx(ctxData.playerX);
      const y0 = tz(ctxData.playerZ);
      const x1 = tx(target.x);
      const y1 = tz(target.z);
      const core = pin ? '#ff2b2b' : ctxData.missionState === 'toPickup' ? '#2ee66b' : '#ff6b6b';
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      // soft outer glow
      g.strokeStyle = pin ? 'rgba(255, 210, 40, 0.38)' : core;
      g.globalAlpha = pin ? 1 : 0.28;
      g.lineWidth = 16;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.globalAlpha = 1;
      // animated dashed core
      g.strokeStyle = core;
      g.lineWidth = 7;
      g.setLineDash([20, 11]);
      g.lineDashOffset = -ctxData.animTime * 42;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      // bright inner highlight
      g.setLineDash([]);
      g.strokeStyle = pin ? '#ffe066' : '#ffffff';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.restore();
    }

    // Named Houses & Buildings
    const drawPointAndName = (
      wx: number,
      wz: number,
      rawName: string,
      dotColor: string,
      isFamily: boolean,
      isMarked: boolean
    ) => {
      const px = tx(wx);
      const py = tz(wz);
      if (px < -40 || px > w + 40 || py < 30 || py > h + 20) return;

      g.fillStyle = dotColor;
      g.beginPath();
      g.arc(px, py, isMarked ? 7 : isFamily ? 5.5 : 4.5, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#0f172a';
      g.lineWidth = 1.5;
      g.stroke();

      const label = rawName.replace(' — السماعنة', '').trim();
      g.font = isFamily ? '800 11px ' + FONT : '700 10.5px ' + FONT;
      const tw = g.measureText(label).width + 10;
      const th = 17;
      const offsets = [
        [0, -15],
        [0, 15],
        [tw * 0.45, -15],
        [-tw * 0.45, -15],
        [0, -30],
        [0, 30],
      ];
      for (let oi = 0; oi < offsets.length; oi++) {
        const lx = Math.max(tw / 2 + 4, Math.min(w - tw / 2 - 4, px + offsets[oi][0]));
        const ly = Math.max(th / 2 + 44, Math.min(h - th / 2 - 4, py + offsets[oi][1]));
        const x0 = lx - tw / 2;
        const x1 = lx + tw / 2;
        const y0 = ly - th / 2;
        const y1 = ly + th / 2;
        if (!overlapsLabel(x0, x1, y0, y1)) {
          placedBoxes.push({ x0, x1, y0, y1 });
          g.fillStyle = isFamily ? 'rgba(66, 32, 6, 0.92)' : 'rgba(12, 22, 34, 0.88)';
          g.fillRect(x0, y0, tw, th);
          g.strokeStyle = isFamily ? '#ffc928' : 'rgba(255,255,255,0.3)';
          g.lineWidth = 0.9;
          g.strokeRect(x0, y0, tw, th);
          g.fillStyle = isFamily ? '#fde68a' : '#f1f5f9';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(label, lx, ly);
          break;
        }
      }
    };

    g.save();
    // Dedicated Fuel Station icons & labels on full map
    FUEL_STATIONS.forEach((fs) => {
      const fx = tx(fs.cx);
      const fz = tz(fs.cz);
      if (fx < -40 || fx > w + 40 || fz < 30 || fz > h + 20) return;
      const bw = Math.max(12, 11 * scaleX);
      const bd = Math.max(8, 7 * scaleZ);
      g.fillStyle = '#d97706';
      g.fillRect(fx - bw / 2, fz - bd / 2, bw, bd);
      g.strokeStyle = '#fef3c7';
      g.lineWidth = 1.4;
      g.strokeRect(fx - bw / 2, fz - bd / 2, bw, bd);

      g.fillStyle = '#f59e0b';
      g.beginPath();
      g.arc(fx, fz, 6.2, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#0f172a';
      g.lineWidth = 1.5;
      g.stroke();

      const lbl = `⛽ ${fs.name}`;
      g.font = '800 11px ' + FONT;
      const tw = g.measureText(lbl).width + 10;
      const th = 18;
      const ly = Math.max(th / 2 + 44, fz - 16);
      const x0 = fx - tw / 2;
      const x1 = fx + tw / 2;
      const y0 = ly - th / 2;
      const y1 = ly + th / 2;
      if (!overlapsLabel(x0, x1, y0, y1)) {
        placedBoxes.push({ x0, x1, y0, y1 });
        g.fillStyle = 'rgba(120, 53, 15, 0.94)';
        g.fillRect(x0, y0, tw, th);
        g.strokeStyle = '#fbbf24';
        g.lineWidth = 1.1;
        g.strokeRect(x0, y0, tw, th);
        g.fillStyle = '#fef3c7';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(lbl, fx, ly);
      }
    });

    LOCS.forEach((p) => {
      if (p.market || /بنزينة/.test(p.n)) return;
      const isMarked = Boolean(pin && Math.hypot(p.x - pin.x, p.z - pin.z) < 2);
      const dotColor = isMarked
        ? '#38bdf8'
        : p.category === 'family'
          ? '#ffc928'
          : p.category === 'landmark'
            ? '#2ee6ff'
            : 'rgba(255,255,255,0.92)';
      drawPointAndName(p.x, p.z, p.n, dotColor, p.category === 'family', isMarked);
    });
    for (let i = 0; i < this.bldgs.length; i++) {
      const b = this.bldgs[i];
      if (!b.name || b.isMarket) continue;
      const cx = (b.x0 + b.x1) * 0.5;
      const cz = (b.z0 + b.z1) * 0.5;
      if (cx < visMinX || cx > visMaxX || cz < visMinZ || cz > visMaxZ) continue;
      const short = b.name.replace(' — السماعنة', '').trim();
      const alreadyListed = LOCS.some(
        (l) => Math.hypot(l.x - cx, l.z - cz) < 28 && l.n.includes(short.slice(0, 6))
      );
      if (!alreadyListed && (b.isMosque || /بيت|قهوة|دكان|محل|محطة|مخبز|مدرسة|الوحدة/.test(b.name))) {
        drawPointAndName(cx, cz, b.name, b.isMosque ? '#2ee66b' : '#fde68a', /بيت/.test(b.name), false);
      }
    }
    g.restore();

    // Marked Waypoint Pin
    if (pin) {
      const mx = tx(pin.x);
      const my = tz(pin.z);
      const pulse = 14 + Math.sin(ctxData.animTime * 5.5) * 4;

      g.save();
      g.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(mx, my, pulse, 0, Math.PI * 2);
      g.stroke();

      g.strokeStyle = 'rgba(255, 201, 40, 0.9)';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(mx, my, pulse + 6, 0, Math.PI * 2);
      g.stroke();

      g.strokeStyle = '#38bdf8';
      g.lineWidth = 2;
      [
        [-22, 0, -12, 0],
        [12, 0, 22, 0],
        [0, -22, 0, -12],
        [0, 12, 0, 22],
      ].forEach(([x1, y1, x2, y2]) => {
        g.beginPath();
        g.moveTo(mx + x1, my + y1);
        g.lineTo(mx + x2, my + y2);
        g.stroke();
      });

      g.fillStyle = '#0ea5e9';
      g.strokeStyle = '#ffffff';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(mx, my - 2);
      g.bezierCurveTo(mx - 14, my - 18, mx - 13, my - 34, mx, my - 34);
      g.bezierCurveTo(mx + 13, my - 34, mx + 14, my - 18, mx, my - 2);
      g.closePath();
      g.fill();
      g.stroke();

      g.fillStyle = '#ffc928';
      g.beginPath();
      g.arc(mx, my - 23, 4.5, 0, Math.PI * 2);
      g.fill();

      const distMeters = Math.round(Math.hypot(pin.x - ctxData.playerX, pin.z - ctxData.playerZ));
      const labelTxt = `${pin.name} · ${distMeters.toLocaleString('ar-EG')} م`;
      g.font = '800 14px ' + FONT;
      const bw = g.measureText(labelTxt).width + 18;
      const bx = Math.max(bw / 2 + 10, Math.min(w - bw / 2 - 10, mx));
      const by = Math.max(54, my - 52);
      g.fillStyle = 'rgba(10, 20, 32, 0.94)';
      g.fillRect(bx - bw / 2, by - 14, bw, 28);
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 1.6;
      g.strokeRect(bx - bw / 2, by - 14, bw, 28);
      g.fillStyle = '#e0f2fe';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(labelTxt, bx, by);
      g.restore();
    }

    // Active Mission Objective Marker
    if (goal) {
      const gx = tx(goal.x);
      const gz = tz(goal.z);
      const col = ctxData.missionState === 'toPickup' ? '#2ee66b' : '#ff5252';
      const label = ctxData.missionState === 'toPickup' ? 'الراكب هنا' : 'الوجهة';
      g.save();
      g.fillStyle = col;
      g.strokeStyle = '#0f172a';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(gx, gz, 9, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.font = '800 14px ' + FONT;
      g.textAlign = 'center';
      g.strokeText(label, gx, gz - 18);
      g.fillText(label, gx, gz - 18);
      g.restore();
    }

    // Live Traffic Signal Indicators at Intersections
    if (ctxData.trafficSignals && ctxData.trafficSignals.length > 0) {
      const sigCol = (st: 'green' | 'yellow' | 'red') =>
        st === 'green' ? '#22c55e' : st === 'yellow' ? '#f59e0b' : '#ef4444';
      for (const sig of ctxData.trafficSignals) {
        const sx = tx(sig.x);
        const sz = tz(sig.z);
        if (sx < -20 || sx > w + 20 || sz < -20 || sz > h + 20) continue;
        g.save();
        g.fillStyle = 'rgba(12, 18, 28, 0.9)';
        g.beginPath();
        g.arc(sx, sz, 6.5, 0, Math.PI * 2);
        g.fill();
        // Horizontal bar = E-W signal, Vertical bar = N-S signal
        g.strokeStyle = sigCol(sig.ewState);
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(sx - 5.2, sz);
        g.lineTo(sx + 5.2, sz);
        g.stroke();
        g.strokeStyle = sigCol(sig.nsState);
        g.beginPath();
        g.moveTo(sx, sz - 5.2);
        g.lineTo(sx, sz + 5.2);
        g.stroke();
        g.restore();
      }
    }

    // Remote multiplayer peers
    ctxData.remotes.forEach((r) => {
      const rx = tx(r.x);
      const rz = tz(r.z);
      g.fillStyle = '#2ee66b';
      g.beginPath();
      g.arc(rx, rz, 8, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#0f172a';
      g.lineWidth = 3;
      g.strokeText(r.name, rx, rz - 16);
      g.fillText(r.name, rx, rz - 16);
    });

    // Player Vehicle directional arrow
    const px = tx(ctxData.playerX);
    const pz = tz(ctxData.playerZ);
    g.save();
    g.translate(px, pz);
    const mapAngle = Math.atan2(Math.cos(ctxData.playerTh), Math.sin(ctxData.playerTh));
    g.rotate(mapAngle);
    const coneGrad = g.createRadialGradient(0, 0, 4, 0, 0, 34);
    coneGrad.addColorStop(0, 'rgba(255, 201, 40, 0.5)');
    coneGrad.addColorStop(1, 'rgba(255, 201, 40, 0)');
    g.fillStyle = coneGrad;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 34, -0.45, 0.45);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffc928';
    g.strokeStyle = '#000';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(14, 0);
    g.lineTo(-9, -8);
    g.lineTo(-5, 0);
    g.lineTo(-9, 8);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();

    g.save();
    g.font = '800 13px ' + FONT;
    g.textAlign = 'center';
    g.fillStyle = '#ffc928';
    g.strokeStyle = '#0f172a';
    g.lineWidth = 3.5;
    g.strokeText('أنت', px, pz - 19);
    g.fillText('أنت', px, pz - 19);
    g.restore();

    // Top-Center Welcome Banner: "أهلاً بكم في الشرقية"
    g.save();
    const bannerTxt = 'أهلاً بكم في الشرقية — قرية السماعنة';
    g.font = '800 18px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const btw = g.measureText(bannerTxt).width + 36;
    const bx = w * 0.5;
    const by = 24;
    g.fillStyle = 'rgba(11, 42, 28, 0.92)';
    g.fillRect(bx - btw / 2, by - 16, btw, 32);
    g.strokeStyle = '#ffd54a';
    g.lineWidth = 2;
    g.strokeRect(bx - btw / 2, by - 16, btw, 32);
    g.fillStyle = '#fff9db';
    g.fillText(bannerTxt, bx, by + 1);
    g.restore();

    // Sleek Compass Rose (Top-Right) & Adaptive Dynamic Scale Bar (Bottom-Right)
    g.save();
    const compX = w - 42;
    const compY = 44;
    g.fillStyle = 'rgba(12, 22, 32, 0.88)';
    g.beginPath();
    g.arc(compX, compY, 26, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255, 201, 40, 0.7)';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#ff6b6b';
    g.beginPath();
    g.moveTo(compX, compY - 19);
    g.lineTo(compX - 5, compY);
    g.lineTo(compX + 5, compY);
    g.closePath();
    g.fill();
    g.fillStyle = '#e2e8f0';
    g.beginPath();
    g.moveTo(compX, compY + 19);
    g.lineTo(compX - 5, compY);
    g.lineTo(compX + 5, compY);
    g.closePath();
    g.fill();
    g.font = '800 12px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffc928';
    g.fillText('ش', compX, compY - 10);

    const metersStep = this.zoom >= 5 ? 25 : this.zoom >= 2.8 ? 50 : this.zoom >= 1.6 ? 100 : 200;
    const barPx = metersStep * scaleX;
    const bx0 = w - 24 - barPx;
    const by0 = h - 22;
    g.fillStyle = 'rgba(12, 22, 32, 0.88)';
    g.fillRect(bx0 - 12, by0 - 20, barPx + 24, 28);
    g.strokeStyle = '#fff';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(bx0, by0 - 6);
    g.lineTo(bx0, by0);
    g.lineTo(bx0 + barPx, by0);
    g.lineTo(bx0 + barPx, by0 - 6);
    g.stroke();
    g.fillStyle = '#fff';
    g.font = '700 12px ' + FONT;
    g.fillText(`${metersStep.toLocaleString('ar-EG')} متر`, bx0 + barPx / 2, by0 - 10);
    g.restore();
  }

  drawMinimap(canvas: HTMLCanvasElement, ctxData: MapDrawContext) {
    const g = canvas.getContext('2d');
    if (!g) return;
    const MS = canvas.width;
    const MR = MS / 2;
    const MSC = 1.1;

    g.save();
    g.clearRect(0, 0, MS, MS);
    g.beginPath();
    g.arc(MR, MR, MR, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = '#416132';
    g.fillRect(0, 0, MS, MS);

    g.save();
    g.translate(MR, MR);
    g.scale(MSC, MSC);
    g.rotate(ctxData.playerTh + Math.PI);
    g.translate(-ctxData.playerX, -ctxData.playerZ);

    g.fillStyle = '#8b7e5c';
    g.fillRect(-208, -48, 406, 216);

    for (const mk of this.markets) {
      g.fillStyle = '#c4ac84';
      g.fillRect(mk.cx - mk.w / 2, mk.cz - mk.d / 2, mk.w, mk.d);
      g.strokeStyle = '#2ee66b';
      g.lineWidth = 1.5;
      g.strokeRect(mk.cx - mk.w / 2, mk.cz - mk.d / 2, mk.w, mk.d);
    }

    g.fillStyle = '#1e88e5';
    g.fillRect(-MAIN_ROAD_END, -19, MAIN_ROAD_LENGTH, 6);
    g.fillStyle = '#2196f3';
    g.fillRect(-MAIN_ROAD_END, 163, MAIN_ROAD_LENGTH, 4);
    g.fillStyle = '#1565c0';
    g.fillRect(-MAIN_ROAD_END, BAHR_Z - 7, MAIN_ROAD_LENGTH, 14);

    g.strokeStyle = '#333940';
    g.lineCap = 'butt';
    roads.forEach((r) => {
      g.lineWidth = r.w;
      g.beginPath();
      g.moveTo(r.x1, r.z1);
      g.lineTo(r.x2, r.z2);
      g.stroke();
    });

    g.strokeStyle = 'rgba(235, 224, 180, 0.5)';
    g.lineWidth = 0.8;
    roads.forEach((r) => {
      g.beginPath();
      g.moveTo(r.x1, r.z1);
      g.lineTo(r.x2, r.z2);
      g.stroke();
    });

    for (let i = 0; i < this.bldgs.length; i++) {
      const b = this.bldgs[i];
      if (b.isMarket) continue;
      if (Math.abs(b.x0 - ctxData.playerX) > 175 || Math.abs(b.z0 - ctxData.playerZ) > 175) continue;
      g.fillStyle = b.isMosque ? '#2e9e83' : '#a3967d';
      g.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0);
    }

    FUEL_STATIONS.forEach((fs) => {
      if (Math.abs(fs.cx - ctxData.playerX) > 165 || Math.abs(fs.cz - ctxData.playerZ) > 165) return;
      g.fillStyle = '#f59e0b';
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(fs.cx, fs.cz, 4.6, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    });

    g.fillStyle = 'rgba(255,255,255,.85)';
    LOCS.forEach((l) => {
      if (/بنزينة/.test(l.n)) return;
      if (Math.abs(l.x - ctxData.playerX) > 165 || Math.abs(l.z - ctxData.playerZ) > 165) return;
      g.fillStyle =
        l.category === 'landmark' ? '#2ee6ff' : l.category === 'family' ? '#ffc928' : 'rgba(255,255,255,.85)';
      g.beginPath();
      g.arc(l.x, l.z, l.market ? 4 : l.category === 'landmark' ? 3.6 : 2.8, 0, Math.PI * 2);
      g.fill();
    });
    g.restore();

    g.save();
    g.font = '700 13px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const cMin = Math.cos(ctxData.playerTh);
    const sMin = Math.sin(ctxData.playerTh);
    LOCS.forEach((l) => {
      const dx = l.x - ctxData.playerX;
      const dz = l.z - ctxData.playerZ;
      if (Math.hypot(dx, dz) > 115) return;
      const sx = (-dx * cMin + dz * sMin) * MSC;
      const sy = -(dx * sMin + dz * cMin) * MSC;
      if (Math.hypot(sx, sy) > MR - 24) return;
      const lbl = l.n.replace(' — السماعنة', '');
      g.strokeStyle = 'rgba(8, 16, 24, 0.92)';
      g.lineWidth = 4;
      g.strokeText(lbl, MR + sx, MR + sy - 11);
      g.fillStyle = l.category === 'family' ? '#fde68a' : '#e2e8f0';
      g.fillText(lbl, MR + sx, MR + sy - 11);
    });
    g.restore();

    const drawBeaconOnMinimap = (wx: number, wz: number, col: string, isPin: boolean) => {
      const dx = wx - ctxData.playerX;
      const dz = wz - ctxData.playerZ;
      const c = Math.cos(ctxData.playerTh);
      const s = Math.sin(ctxData.playerTh);
      const sx = (-dx * c + dz * s) * MSC;
      const sy = -(dx * s + dz * c) * MSC;
      const dist = Math.hypot(sx, sy);
      if (dist > MR - 18) {
        const k = (MR - 18) / dist;
        const px = MR + sx * k;
        const py = MR + sy * k;
        g.save();
        g.translate(px, py);
        g.rotate(Math.atan2(sy, sx));
        g.fillStyle = col;
        g.strokeStyle = '#000';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(14, 0);
        g.lineTo(-9, -10);
        g.lineTo(-9, 10);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      } else {
        const pr = (isPin ? 8 : 10) + Math.sin(ctxData.animTime * 5) * 2;
        g.fillStyle = col;
        g.strokeStyle = '#fff';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(MR + sx, MR + sy, pr, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    };

    if (ctxData.selectedPin) {
      // Thick glowing route line from the taxi (minimap center) to the marked pin
      const pdx = ctxData.selectedPin.x - ctxData.playerX;
      const pdz = ctxData.selectedPin.z - ctxData.playerZ;
      const pc = Math.cos(ctxData.playerTh);
      const ps = Math.sin(ctxData.playerTh);
      let psx = (-pdx * pc + pdz * ps) * MSC;
      let psy = -(pdx * ps + pdz * pc) * MSC;
      const pDist = Math.hypot(psx, psy);
      const lim = MR - 16;
      if (pDist > lim) {
        const k = lim / pDist;
        psx *= k;
        psy *= k;
      }
      const rx = MR + psx;
      const ry = MR + psy;
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(255, 210, 40, 0.4)';
      g.lineWidth = 13;
      g.beginPath();
      g.moveTo(MR, MR);
      g.lineTo(rx, ry);
      g.stroke();
      g.strokeStyle = '#ff2b2b';
      g.lineWidth = 6.5;
      g.setLineDash([15, 9]);
      g.lineDashOffset = -ctxData.animTime * 42;
      g.beginPath();
      g.moveTo(MR, MR);
      g.lineTo(rx, ry);
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = '#ffe066';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(MR, MR);
      g.lineTo(rx, ry);
      g.stroke();
      g.restore();

      drawBeaconOnMinimap(ctxData.selectedPin.x, ctxData.selectedPin.z, '#ff2b2b', true);
    }

    const tg =
      ctxData.missionState === 'toPickup'
        ? ctxData.pick
        : ctxData.missionState === 'toDest'
          ? ctxData.dest
          : null;
    if (tg) {
      drawBeaconOnMinimap(tg.x, tg.z, ctxData.missionState === 'toPickup' ? '#2ee66b' : '#ff4d4d', false);
    }

    g.save();
    g.translate(MR, MR);
    g.fillStyle = '#ffc928';
    g.strokeStyle = '#000';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(0, -14);
    g.lineTo(10, 11);
    g.lineTo(0, 6);
    g.lineTo(-10, 11);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();

    g.restore();
  }
}
