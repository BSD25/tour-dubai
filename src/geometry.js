import { BUILDINGS, AMENITIES } from './data.js';

export const PODIUM_HEIGHT = BUILDINGS.retail.floors * BUILDINGS.retail.floorHeight;
export const heightOf = (name) => {
  const b = BUILDINGS[name];
  if (!b) throw new RangeError('Volume inconnu : ' + name);
  return b.floors * b.floorHeight;
};
export const roofOf = (name) => name === 'retail' ? PODIUM_HEIGHT : PODIUM_HEIGHT + heightOf(name);
export const footprint = (v) => ({
  minX: v.x - v.width / 2, maxX: v.x + v.width / 2,
  minZ: v.z - v.depth / 2, maxZ: v.z + v.depth / 2
});
export const overlaps = (a,b) => {
  const x = footprint(a), y = footprint(b);
  return x.minX < y.maxX && x.maxX > y.minX &&
    x.minZ < y.maxZ && x.maxZ > y.minZ;
};
export const inside = (a,b) => {
  const x = footprint(a), y = footprint(b);
  return x.minX >= y.minX && x.maxX <= y.maxX &&
    x.minZ >= y.minZ && x.maxZ <= y.maxZ;
};
export const POOLS = [
  { id: 'office', x: BUILDINGS.office.x, z: BUILDINGS.office.z,
    y: roofOf('office'), width: AMENITIES.officePool.width, depth: AMENITIES.officePool.depth },
  { id: 'residential', x: BUILDINGS.residential.x, z: BUILDINGS.residential.z,
    y: roofOf('residential'), width: AMENITIES.residentialPool.width, depth: AMENITIES.residentialPool.depth },
  { id: 'podium', x: AMENITIES.podiumPool.x, z: AMENITIES.podiumPool.z,
    y: roofOf('retail'), width: AMENITIES.podiumPool.width, depth: AMENITIES.podiumPool.depth }
];
export const FOCUS = {
  all: { target:[0,38,0], camera:[137,108,149], scale:1 },
  office: { target:[-15,88,-8], camera:[83,120,105], scale:1 },
  residential: { target:[18,48,0], camera:[95,75,97], scale:1 },
  retail: { target:[0,12,10], camera:[76,56,86], scale:1 },
  roof: { target:[0,80,0], camera:[84,134,85], scale:1 }
};
export function validateLayout() {
  const p = BUILDINGS.retail, o = BUILDINGS.office, r = BUILDINGS.residential;
  const problems = [];
  if (o.floors !== 40 || r.floors !== 22 || p.floors !== 3) problems.push('Programme de niveaux incohérent');
  if (!inside(o,p) || !inside(r,p)) problems.push('Tour hors du podium');
  if (overlaps(o,r)) problems.push('Tour de bureaux / résidences en collision');
  if (overlaps(AMENITIES.podiumPool,o) || overlaps(AMENITIES.podiumPool,r)) problems.push('Piscine podium sous une tour');
  if (overlaps(AMENITIES.podiumSport,o) || overlaps(AMENITIES.podiumSport,r)) problems.push('Sport podium sous une tour');
  if (overlaps(AMENITIES.podiumPool,AMENITIES.podiumSport)) problems.push('Piscine / sport en conflit');
  for (const q of POOLS) if (q.width<=0 || q.depth<=0) problems.push('Piscine sans dimensions positives');
  return problems;
}
