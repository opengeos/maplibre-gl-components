/** Mean Earth radius in meters used to size the densified segments. */
const EARTH_RADIUS = 6371008.8;

/**
 * Default longest sub-segment, in meters, when a line is drawn as a great
 * circle. About 10 km keeps the curve smooth at every zoom level.
 */
export const GREAT_CIRCLE_MAX_SEGMENT_METERS = 10000;

type Vec3 = [number, number, number];

const toRad = Math.PI / 180;
const toDeg = 180 / Math.PI;

function toVec(lng: number, lat: number): Vec3 {
  const cl = Math.cos(lat * toRad);
  return [
    cl * Math.cos(lng * toRad),
    cl * Math.sin(lng * toRad),
    Math.sin(lat * toRad),
  ];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

/**
 * Densify a lon/lat path so each leg follows the great circle between its
 * endpoints, with no sub-segment longer than `maxSegmentMeters`.
 *
 * Input vertices are kept exactly. Longitudes are unwrapped relative to the
 * previous point so the path stays continuous across the antimeridian (output
 * longitudes may fall outside [-180, 180], which MapLibre draws the short
 * way). Rings that merely cross the antimeridian close exactly; rings that
 * wind around a pole are not closed numerically. Duplicate and exactly antipodal pairs are left as straight legs.
 */
export function greatCirclePath(
  coords: [number, number][],
  maxSegmentMeters: number = GREAT_CIRCLE_MAX_SEGMENT_METERS,
): [number, number][] {
  if (coords.length < 2 || !(maxSegmentMeters > 0)) {
    return coords.map((c) => [c[0], c[1]]);
  }
  const out: [number, number][] = [[coords[0][0], coords[0][1]]];
  for (let i = 1; i < coords.length; i++) {
    const prev = out[out.length - 1];
    const [lng, lat] = coords[i];
    // Shift the target longitude by whole turns to sit within 180 of prev.
    const endLng = lng + 360 * Math.round((prev[0] - lng) / 360);
    const start = coords[i - 1];
    const a = toVec(start[0], start[1]);
    const b = toVec(lng, lat);
    const cosO = dot(a, b);
    const sinO = Math.hypot(...cross(a, b));
    const omega = Math.atan2(sinO, cosO);
    // Antipodal pairs have no unique great circle; a duplicate has no length.
    if (sinO < 1e-12) {
      out.push([endLng, lat]);
      continue;
    }
    const n = Math.max(
      1,
      Math.ceil((omega * EARTH_RADIUS) / maxSegmentMeters - 1e-9),
    );
    const w: Vec3 = [
      b[0] - cosO * a[0],
      b[1] - cosO * a[1],
      b[2] - cosO * a[2],
    ];
    const wl = Math.hypot(...w);
    const u: Vec3 = [w[0] / wl, w[1] / wl, w[2] / wl];
    let last = prev[0];
    for (let k = 1; k < n; k++) {
      const t = (k / n) * omega;
      const c = Math.cos(t);
      const s = Math.sin(t);
      const x = c * a[0] + s * u[0];
      const y = c * a[1] + s * u[1];
      const z = c * a[2] + s * u[2];
      const plng = Math.atan2(y, x) * toDeg;
      const unwrapped = plng + 360 * Math.round((last - plng) / 360);
      out.push([unwrapped, Math.atan2(z, Math.hypot(x, y)) * toDeg]);
      last = unwrapped;
    }
    out.push([endLng, lat]);
  }
  return out;
}
