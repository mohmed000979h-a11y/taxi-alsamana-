// Shared, renderer-independent world and cooperative mission rules.
export const WORLD = Object.freeze({ roadEnd: 1200, roadWidth: 18, boundZ: 420, roomLimit: 2, netHz: 8 });
export const PLACES = [
  { n: 'بيت عيلة أبو عبد القادر', x: -420, z: 3, houseX: -420, houseZ: 25 },
  { n: 'بيت أبو شبانة', x: 420, z: 3, houseX: 420, houseZ: 25 },
  { n: 'محل علي أبو الهندي', x: -285, z: 3, houseX: -285, houseZ: 25, shop: true },
  { n: 'دكان الظري', x: 164, z: -34, houseX: 181, houseZ: -31, shop: true },
  { n: 'قصر الأفراح', x: -780, z: 3, houseX: -800, houseZ: 30, shop: true },
  { n: 'مقابر غرب السماعنة', x: -550, z: 65 },
  { n: 'مقابر شرق السماعنة', x: 550, z: -65 },
  { n: 'آخر طريق فاقوس', x: 1120, z: 3 },
  { n: 'مدخل السماعنة الغربي', x: -1120, z: 3 },
];
export const WEDDING_STOPS = [0, 1, 4];
export const JOBS = ['توصيل ركاب', 'توصيل طلبات المحلات', 'توصيل أهل البلد', 'مشوار السوق', 'زيارة العيلة'];
export function weddingReward(completed) { return completed === WEDDING_STOPS.length ? 150 : 0; }
export function validRoom(code) { return typeof code === 'string' && /^[A-Z0-9]{4,8}$/.test(code); }
export function validPlayer(p) {
  return p && typeof p.id === 'string' && p.id.length <= 64 &&
    Number.isFinite(p.x) && Math.abs(p.x) <= WORLD.roadEnd &&
    Number.isFinite(p.z) && Math.abs(p.z) <= WORLD.boundZ &&
    Number.isFinite(p.th) && ['taxi', 'micro', 'tuk', 'moto'].includes(p.type);
}
export function validMission(m, placeCount) {
  return m && ['wait', 'toPickup', 'toDest'].includes(m.st) &&
    [m.pick, m.dest].every(i => i === null || (Number.isInteger(i) && i >= 0 && i < placeCount)) &&
    Number.isFinite(m.money) && m.money >= 0 && Number.isInteger(m.rides) && m.rides >= 0;
}