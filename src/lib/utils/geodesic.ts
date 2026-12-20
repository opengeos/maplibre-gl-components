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

/** Shift a longitude by whole turns to sit within 180 degrees of `ref`. */
function unwrapLng(lng: number, ref: number): number {
  return lng + 360 * Math.round((ref - lng) / 360);
}

/**
 * Densify a lon/lat path so each leg follows the great circle between its
 * endpoints, with no sub-segment longer than `maxSegmentMeters`.
 *
 * Input vertices are kept exactly. Longitudes are unwrapped relative to the
 * previous point so the path stays continuous across the antimeridian (output
 * longitudes may fall outside [-180, 180], which MapLibre draws the short
 * way). Rings that merely cross the antimeridian close exactly; rings that
 * wind around a pole end a whole turn away from their start, so pass them
 * through {@link closePolarRing} before using them as a polygon. Duplicate and
 * exactly antipodal pairs are left as straight legs.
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
    const start = coords[i - 1];
    const a = toVec(start[0], start[1]);
    const b = toVec(lng, lat);
    const cosO = dot(a, b);
    const sinO = Math.hypot(...cross(a, b));
    const omega = Math.atan2(sinO, cosO);
    // Antipodal pairs have no unique great circle; a duplicate has no length.
    if (sinO < 1e-12) {
      out.push([unwrapLng(lng, prev[0]), lat]);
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
      const unwrapped = unwrapLng(plng, last);
      out.push([unwrapped, Math.atan2(z, Math.hypot(x, y)) * toDeg]);
      last = unwrapped;
    }
    // Unwrap against the last drawn point, not the start of the leg: a leg over
    // a pole turns 180 degrees, so the start cannot tell which way it went.
    out.push([unwrapLng(lng, last), lat]);
  }
  return out;
}

/**
 * Close a ring from {@link greatCirclePath} that winds around a pole.
 *
 * Such a ring ends a whole turn away from where it starts, so it bounds no area
 * on a lon/lat plane. This extends it along a meridian to the pole it encloses
 * and back, which gives a closed ring covering the polar cap. The result starts
 * at the point nearest that pole, because from any other point the meridian
 * could cross the ring. Of the two sides of the ring, the smaller one is
 * covered. A ring that is already closed is returned as is.
 */
export function closePolarRing(ring: [number, number][]): [number, number][] {
  if (ring.length < 2) return ring;
  const turn = ring[ring.length - 1][0] - ring[0][0];
  if (Math.abs(turn) < 180) return ring;
  // The integral of sin(lat) over longitude is positive when more than half of
  // the sphere lies south of the ring, so the north side is the smaller one.
  let sum = 0;
  for (let i = 1; i < ring.length; i++) {
    const midLat = (ring[i - 1][1] + ring[i][1]) / 2;
    sum += (ring[i][0] - ring[i - 1][0]) * Math.sin(midLat * toRad);
  }
  const pole = sum * Math.sign(turn) >= 0 ? 90 : -90;
  let top = 0;
  for (let i = 1; i < ring.length; i++) {
    if (Math.abs(pole - ring[i][1]) < Math.abs(pole - ring[top][1])) top = i;
  }
  const [lng, lat] = ring[top];
  return [
    ...ring.slice(top),
    ...ring.slice(1, top + 1).map((c): [number, number] => [c[0] + turn, c[1]]),
    [lng + turn, pole],
    [lng, pole],
    [lng, lat],
  ];
}
