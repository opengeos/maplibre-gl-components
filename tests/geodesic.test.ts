import { describe, it, expect } from "vitest";
import { closePolarRing, greatCirclePath } from "../src/lib/utils/geodesic";

const R = 6371008.8;

function haversine(a: [number, number], b: [number, number]): number {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLng = (b[0] - a[0]) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

describe("greatCirclePath", () => {
  const london: [number, number] = [-0.1276, 51.5072];
  const newYork: [number, number] = [-74.006, 40.7128];

  it("densifies London to New York along the great circle", () => {
    const path = greatCirclePath([london, newYork], 10000);
    expect(path[0]).toEqual(london);
    expect(path[path.length - 1]).toEqual(newYork);
    for (let i = 1; i < path.length; i++) {
      expect(haversine(path[i - 1], path[i])).toBeLessThan(10000);
    }
    // Great-circle midpoint (computed independently).
    const rad = Math.PI / 180;
    const v = (p: [number, number]) => [
      Math.cos(p[1] * rad) * Math.cos(p[0] * rad),
      Math.cos(p[1] * rad) * Math.sin(p[0] * rad),
      Math.sin(p[1] * rad),
    ];
    const a = v(london);
    const b = v(newYork);
    const m = [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const mid: [number, number] = [
      Math.atan2(m[1], m[0]) / rad,
      Math.atan2(m[2], Math.hypot(m[0], m[1])) / rad,
    ];
    const half = path[Math.floor(path.length / 2)];
    // Pick the vertex nearest the true midpoint.
    const nearest = path.reduce((best, p) =>
      haversine(p, mid) < haversine(best, mid) ? p : best,
    );
    expect(haversine(nearest, mid)).toBeLessThan(1000);
    expect(half[1]).toBeGreaterThan(52);
  });

  it("leaves a short segment unchanged", () => {
    const pts: [number, number][] = [
      [0, 0],
      [0.01, 0.01],
    ];
    expect(greatCirclePath(pts, 10000)).toEqual(pts);
  });

  it("keeps longitudes continuous across the antimeridian", () => {
    const path = greatCirclePath(
      [
        [179, 10],
        [-179, 10],
      ],
      10000,
    );
    expect(path.length).toBeGreaterThan(2);
    for (let i = 1; i < path.length; i++) {
      expect(Math.abs(path[i][0] - path[i - 1][0])).toBeLessThan(180);
    }
    expect(path[path.length - 1][0]).toBeCloseTo(181, 6);
  });

  it("keeps longitudes continuous at the end of a leg over a pole", () => {
    for (const [from, to] of [
      [180, 0],
      [0, 180],
      [-90, 90],
      [90, -90],
    ]) {
      const path = greatCirclePath([
        [from, 80],
        [to, 80],
      ]);
      const [before, end] = path.slice(-2);
      expect(Math.abs(end[0] - before[0])).toBeLessThan(1);
      expect(end[1]).toBe(80);
    }
  });

  it("does not produce NaN for duplicates or antipodal pairs", () => {
    const dup = greatCirclePath(
      [
        [5, 5],
        [5, 5],
      ],
      10000,
    );
    expect(dup).toEqual([
      [5, 5],
      [5, 5],
    ]);
    const anti = greatCirclePath(
      [
        [0, 0],
        [180, 0],
      ],
      10000,
    );
    expect(anti.flat().every(Number.isFinite)).toBe(true);
    expect(anti).toEqual([
      [0, 0],
      [180, 0],
    ]);
  });

  it("returns short inputs as they are", () => {
    expect(greatCirclePath([], 10000)).toEqual([]);
    expect(greatCirclePath([[1, 2]], 10000)).toEqual([[1, 2]]);
  });

  it("gives exactly N sub-segments for a leg of N x 10 km", () => {
    // Along the equator one degree is R * pi / 180 meters.
    const deg = (10000 * 5) / ((R * Math.PI) / 180);
    const path = greatCirclePath(
      [
        [0, 0],
        [deg, 0],
      ],
      10000,
    );
    expect(path).toHaveLength(6);
  });
});

describe("closePolarRing", () => {
  const ringAt = (lat: number, lngs: number[]) =>
    greatCirclePath(
      [...lngs, lngs[0]].map((lng): [number, number] => [lng, lat]),
    );

  it.each([
    ["north, eastward", 80, [-120, 0, 120], 90],
    ["north, westward", 80, [120, 0, -120], 90],
    ["south, eastward", -80, [0, 90, 180, -90], -90],
    ["south, westward", -80, [-90, 180, 90, 0], -90],
  ])("closes a ring around a pole (%s)", (_name, lat, lngs, pole) => {
    const open = ringAt(lat, lngs);
    expect(Math.abs(open[open.length - 1][0] - open[0][0])).toBe(360);
    const turn = open[open.length - 1][0] - open[0][0];
    const ring = closePolarRing(open);
    expect(ring).toHaveLength(open.length + 3);
    const [lng, top] = ring[0];
    expect(Math.abs(top)).toBe(Math.max(...open.map((c) => Math.abs(c[1]))));
    expect(ring.slice(-4)).toEqual([
      [lng + turn, top],
      [lng + turn, pole],
      [lng, pole],
      [lng, top],
    ]);
  });

  it.each([
    [
      [0, 70],
      [-30, 75],
      [30, 80],
      [120, 70],
      [-120, 70],
    ],
    [
      [0, 70],
      [-30, 72],
      [100, 70],
      [200, 70],
      [300, 70],
    ],
  ])("does not let the seam cross a concave ring", (...pts) => {
    const ring = closePolarRing(
      greatCirclePath([...pts, pts[0]] as [number, number][]),
    );
    const outline = ring.slice(0, -3);
    const [seamLng, seamLat] = ring[0];
    for (const lng of [seamLng - 360, seamLng, seamLng + 360]) {
      for (let i = 1; i < outline.length; i++) {
        const [a, b] = [outline[i - 1], outline[i]];
        if ((a[0] - lng) * (b[0] - lng) >= 0) continue;
        const t = (lng - a[0]) / (b[0] - a[0]);
        expect(a[1] + t * (b[1] - a[1])).toBeLessThanOrEqual(seamLat);
      }
    }
    expect(ring[ring.length - 1]).toEqual(ring[0]);
  });

  it("returns an already closed ring as is", () => {
    const ring = ringAt(10, [170, -170, 180]);
    expect(closePolarRing(ring)).toBe(ring);
    expect(closePolarRing([])).toEqual([]);
  });
});
