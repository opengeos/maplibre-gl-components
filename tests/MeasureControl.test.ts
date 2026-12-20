import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  EARTH_RADIUS_METERS,
  MeasureControl,
} from "../src/lib/core/MeasureControl";
import type { MeasureGeometryCalculator } from "../src/lib/core/types";

/** Mars' mean radius, the stand-in for "some other body" in these tests. */
const MARS_RADIUS_METERS = 3389500;

// Vertex markers are rendered through an async `import("maplibre-gl")` that
// pulls in the real Marker implementation, which a lightweight map stub cannot
// satisfy. These tests cover measurement logic, not marker rendering, so stub
// the private helper to keep the dynamic import out of the way.
beforeEach(() => {
  document
    .querySelectorAll(".maplibre-gl-measure-live")
    .forEach((el) => el.remove());
  vi.spyOn(
    MeasureControl.prototype as unknown as { _addMarker: () => void },
    "_addMarker",
  ).mockImplementation(() => {});
});

/**
 * Build a lightweight MapLibre map stub that records the event handlers the
 * control registers so tests can fire map interactions manually.
 */
function createMapMock() {
  const handlers: Record<string, Array<(...args: unknown[]) => void>> = {};
  let sourceData: GeoJSON.FeatureCollection | null = null;
  const source = {
    setData: vi.fn((d: GeoJSON.FeatureCollection) => {
      sourceData = d;
    }),
  };
  const map = {
    on: vi.fn((ev: string, fn: (...args: unknown[]) => void) => {
      (handlers[ev] ||= []).push(fn);
    }),
    off: vi.fn((ev: string, fn: (...args: unknown[]) => void) => {
      handlers[ev] = (handlers[ev] || []).filter((h) => h !== fn);
    }),
    once: vi.fn(),
    isStyleLoaded: vi.fn().mockReturnValue(true),
    addSource: vi.fn(),
    addLayer: vi.fn(),
    getSource: vi.fn().mockReturnValue(source),
    getLayer: vi.fn(),
    removeLayer: vi.fn(),
    removeSource: vi.fn(),
    getZoom: vi.fn().mockReturnValue(5),
    getCanvas: vi.fn().mockReturnValue({ style: {} as CSSStyleDeclaration }),
    getContainer: vi.fn().mockReturnValue(document.body),
    // Identity-ish projection so duplicate-vertex detection can run.
    project: vi.fn((lngLat: [number, number]) => ({
      x: lngLat[0] * 100,
      y: lngLat[1] * 100,
    })),
  };
  return {
    map,
    fire(ev: string, payload: unknown) {
      (handlers[ev] || []).forEach((h) => h(payload));
    },
    handlerCount(ev: string) {
      return (handlers[ev] || []).length;
    },
    get data() {
      return sourceData;
    },
  };
}

function clickAt(
  ctx: ReturnType<typeof createMapMock>,
  lng: number,
  lat: number,
) {
  ctx.fire("click", { lngLat: { lng, lat } });
}

function finish(
  ctx: ReturnType<typeof createMapMock>,
  lng: number,
  lat: number,
) {
  ctx.fire("contextmenu", { preventDefault: vi.fn(), lngLat: { lng, lat } });
}

function mountExpanded(
  options?: ConstructorParameters<typeof MeasureControl>[0],
): {
  control: MeasureControl;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ctx: any;
  container: HTMLElement;
} {
  const ctx = createMapMock();
  const control = new MeasureControl({ collapsed: false, ...options });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const container = control.onAdd(ctx.map as any);
  return { control, ctx, container };
}

/** The "Total Distance"/"Total Area" readout, as the user sees it. */
function readTotal(container: HTMLElement): string {
  const value = container.querySelector(".result-value")?.textContent ?? "";
  const unit = container.querySelector(".result-unit")?.textContent ?? "";
  return `${value} ${unit}`;
}

/** The numeric part of the total readout. */
function totalNumber(container: HTMLElement): number {
  return Number.parseFloat(
    container.querySelector(".result-value")?.textContent ?? "",
  );
}

/** Inline display of the total readout container. */
function resultDisplay(container: HTMLElement): string {
  return (container.querySelector(".measure-result") as HTMLElement).style
    .display;
}

/** The saved-measurements list entries, as the user sees them. */
function readList(container: HTMLElement): string[] {
  return [...container.querySelectorAll(".measurement-value")].map(
    (el) => el.textContent ?? "",
  );
}

describe("MeasureControl", () => {
  it("shows live segment length, bearing, and total beside the cursor", () => {
    const { ctx } = mountExpanded({ distanceUnit: "meters" });
    clickAt(ctx, 0, 0);
    ctx.fire("mousemove", {
      lngLat: { lng: 1, lat: 0 },
      point: { x: 100, y: 80 },
    });

    const preview = document.querySelector(
      ".maplibre-gl-measure-live",
    ) as HTMLElement;
    expect(preview.textContent).toMatch(/111194\.93 Meters/);
    expect(preview.textContent).toContain("90.0°");
    expect(preview.textContent).toContain("Total");
    expect(preview.style.left).toBe("114px");
  });

  it("creates a circle from a center and edge with radius and area", () => {
    const { control, ctx } = mountExpanded({
      defaultMode: "circle",
      distanceUnit: "meters",
    });
    clickAt(ctx, 0, 0);
    ctx.fire("mousemove", {
      lngLat: { lng: 1, lat: 0 },
      point: { x: 100, y: 80 },
    });
    expect(
      document.querySelector(".maplibre-gl-measure-live")?.textContent,
    ).toContain("Radius");
    clickAt(ctx, 1, 0);

    const measurement = control.getMeasurements()[0];
    expect(measurement.mode).toBe("circle");
    expect(measurement.radius).toBeCloseTo(111194.93, 1);
    expect(measurement.area).toBeCloseTo(Math.PI * measurement.radius! ** 2, 1);
    expect(ctx.data?.features[0].geometry.type).toBe("Polygon");
  });

  it("adds an exact geodesic segment from numeric length and bearing", () => {
    const { control, ctx, container } = mountExpanded({
      distanceUnit: "meters",
    });
    clickAt(ctx, 0, 0);
    const length = container.querySelector(
      ".precision-length",
    ) as HTMLInputElement;
    const bearing = container.querySelector(
      ".precision-bearing",
    ) as HTMLInputElement;
    length.value = "1000";
    bearing.value = "90";
    container
      .querySelector(".measure-precision")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    const points = control.getState().currentPoints;
    expect(points).toHaveLength(2);
    expect(points[1].lat).toBeCloseTo(0, 6);
    expect(control.getState().currentValue).toBeCloseTo(1000, 6);
  });

  it("does not finish drawing when Enter is pressed in a precision input", () => {
    const { control, ctx, container } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    const length = container.querySelector(
      ".precision-length",
    ) as HTMLInputElement;
    length.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    expect(control.getMeasurements()).toHaveLength(0);
    expect(control.getState().isDrawing).toBe(true);
  });

  it("starts drawing as soon as the panel opens (no separate Start click)", () => {
    const { control, ctx } = mountExpanded();
    expect(control.getState().isDrawing).toBe(true);
    expect(ctx.handlerCount("click")).toBe(1);
  });

  it("treats a double-click finish as an open polyline in distance mode", () => {
    const { control, ctx } = mountExpanded();

    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    // A double-click fires two clicks at the same spot before the dblclick.
    clickAt(ctx, 2, 0);
    clickAt(ctx, 2, 0);
    ctx.fire("dblclick", {
      preventDefault: vi.fn(),
      lngLat: { lng: 2, lat: 0 },
    });

    const measurements = control.getMeasurements();
    expect(measurements).toHaveLength(1);
    expect(measurements[0].mode).toBe("distance");
    // The duplicated final vertex from the double-click is dropped.
    expect(measurements[0].points).toHaveLength(3);

    const types = (ctx.data?.features ?? []).map((f) => f.geometry.type);
    expect(types).toContain("LineString");
    expect(types).not.toContain("Polygon");
  });

  it("ignores a premature finish and keeps the drawing active", () => {
    const { control, ctx } = mountExpanded();
    clickAt(ctx, 0, 0);
    ctx.fire("dblclick", {
      preventDefault: vi.fn(),
      lngLat: { lng: 0, lat: 0 },
    });
    expect(control.getMeasurements()).toHaveLength(0);
    expect(control.getState().isDrawing).toBe(true);
  });

  it("re-arms for the next measurement after finishing one", () => {
    const { control, ctx } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 1);
    ctx.fire("dblclick", {
      preventDefault: vi.fn(),
      lngLat: { lng: 1, lat: 1 },
    });
    expect(control.getMeasurements()).toHaveLength(1);
    expect(control.getState().isDrawing).toBe(true);
    expect(control.getState().currentPoints).toHaveLength(0);
  });

  it("finishes on right-click (contextmenu)", () => {
    const { control, ctx } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    ctx.fire("contextmenu", {
      preventDefault: vi.fn(),
      lngLat: { lng: 1, lat: 0 },
    });
    expect(control.getMeasurements()).toHaveLength(1);
    expect(control.getMeasurements()[0].mode).toBe("distance");
  });

  it("keeps a saved zero-value measurement's readout visible after Escape", () => {
    const { control, ctx, container } = mountExpanded();
    // Two coincident clicks finished with right-click save a measurement whose
    // distance is legitimately zero.
    clickAt(ctx, 0, 0);
    clickAt(ctx, 0, 0);
    finish(ctx, 0, 0);
    expect(control.getMeasurements()).toHaveLength(1);
    expect(totalNumber(container)).toBe(0);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(resultDisplay(container)).toBe("block");
  });

  it("hides the readout when Escape leaves nothing measured", () => {
    const { ctx, container } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(resultDisplay(container)).toBe("none");
  });

  it("keeps the total on screen after a measurement finishes", () => {
    const { ctx, container } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    const whileDrawing = readTotal(container);
    finish(ctx, 1, 0);

    // Re-arming the tool resets the in-progress value, but the readout is
    // labelled "Total Distance" and must still report the finished measurement.
    expect(readTotal(container)).toBe(whileDrawing);
    expect(readTotal(container)).not.toMatch(/^0\.00 /);
    expect(readList(container)).toEqual([whileDrawing]);
  });

  it("sums completed measurements of the active mode", () => {
    const { ctx, container } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    finish(ctx, 1, 0);
    const one = totalNumber(container);

    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    finish(ctx, 1, 0);
    // The readout rounds to two decimals, so compare with that slack.
    expect(totalNumber(container)).toBeCloseTo(one * 2, 1);

    // A third, in-progress measurement adds to the running total.
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    expect(totalNumber(container)).toBeCloseTo(one * 3, 1);
  });

  it("excludes measurements taken in the other mode from the total", () => {
    const { control, ctx, container } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    finish(ctx, 1, 0);
    expect(totalNumber(container)).toBeGreaterThan(0);

    control.setMode("area");
    expect(totalNumber(container)).toBe(0);

    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    clickAt(ctx, 1, 1);
    finish(ctx, 1, 1);
    const areaTotal = totalNumber(container);
    expect(areaTotal).toBeGreaterThan(0);

    control.setMode("distance");
    expect(totalNumber(container)).not.toBe(areaTotal);
    expect(totalNumber(container)).toBeGreaterThan(0);
  });

  it("drops a deleted measurement from the total", () => {
    const { ctx, container } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    finish(ctx, 1, 0);
    const one = totalNumber(container);

    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    finish(ctx, 1, 0);
    expect(totalNumber(container)).toBeCloseTo(one * 2, 1);

    const deleteBtn = container.querySelector(
      ".measurement-delete",
    ) as HTMLButtonElement;
    deleteBtn.click();
    expect(totalNumber(container)).toBeCloseTo(one, 1);
  });

  it("re-renders the total and the saved list when the unit selector changes", () => {
    const { ctx, container } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    finish(ctx, 1, 0);
    const kilometers = totalNumber(container);

    const select = container.querySelector(
      ".measure-unit select",
    ) as HTMLSelectElement;
    select.value = "meters";
    select.dispatchEvent(new Event("change"));

    expect(totalNumber(container) / kilometers).toBeCloseTo(1000, 0);
    expect(readTotal(container)).toMatch(/Meters$/);
    // The saved list must follow the selector too, not keep the old unit.
    expect(readList(container)).toEqual([readTotal(container)]);
  });

  it("preserves in-progress points when switching mode mid-draw", () => {
    const { control, ctx } = mountExpanded();
    clickAt(ctx, 0, 0);
    clickAt(ctx, 1, 0);
    control.setMode("area");
    expect(control.getState().mode).toBe("area");
    expect(control.getState().currentPoints).toHaveLength(2);
    expect(control.getState().isDrawing).toBe(true);
  });

  describe("radius", () => {
    it("defaults to Earth's mean radius", () => {
      const { control } = mountExpanded();
      expect(control.getRadius()).toBe(EARTH_RADIUS_METERS);
    });

    it("scales distances by the configured body radius", () => {
      const earth = mountExpanded();
      clickAt(earth.ctx, 0, 0);
      clickAt(earth.ctx, 1, 0);
      finish(earth.ctx, 1, 0);

      const mars = mountExpanded({ radius: MARS_RADIUS_METERS });
      clickAt(mars.ctx, 0, 0);
      clickAt(mars.ctx, 1, 0);
      finish(mars.ctx, 1, 0);

      const ratio = MARS_RADIUS_METERS / EARTH_RADIUS_METERS;
      expect(mars.control.getMeasurements()[0].distance!).toBeCloseTo(
        earth.control.getMeasurements()[0].distance! * ratio,
        6,
      );
    });

    it("scales areas by the square of the body radius ratio", () => {
      const earth = mountExpanded({ defaultMode: "area" });
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ].forEach(([lng, lat]) => clickAt(earth.ctx, lng, lat));
      finish(earth.ctx, 1, 1);

      const mars = mountExpanded({
        defaultMode: "area",
        radius: MARS_RADIUS_METERS,
      });
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ].forEach(([lng, lat]) => clickAt(mars.ctx, lng, lat));
      finish(mars.ctx, 1, 1);

      const ratio = MARS_RADIUS_METERS / EARTH_RADIUS_METERS;
      expect(mars.control.getMeasurements()[0].area!).toBeCloseTo(
        earth.control.getMeasurements()[0].area! * ratio * ratio,
        6,
      );
    });

    it("recomputes saved measurements and the readout when the radius changes", () => {
      const { control, ctx, container } = mountExpanded();
      clickAt(ctx, 0, 0);
      clickAt(ctx, 1, 0);
      finish(ctx, 1, 0);

      const earthDistance = control.getMeasurements()[0].distance!;
      const earthTotal = totalNumber(container);

      control.setRadius(MARS_RADIUS_METERS);

      const ratio = MARS_RADIUS_METERS / EARTH_RADIUS_METERS;
      const measurement = control.getMeasurements()[0];
      expect(measurement.distance!).toBeCloseTo(earthDistance * ratio, 6);
      expect(measurement.segments![0]).toBeCloseTo(earthDistance * ratio, 6);
      // The panel follows, rather than keeping the Earth numbers on screen.
      expect(totalNumber(container)).toBeCloseTo(earthTotal * ratio, 2);
      expect(readList(container)).toEqual([readTotal(container)]);
    });

    it("emits radiuschange so hosts can refresh derived readouts", () => {
      const { control } = mountExpanded();
      const seen: string[] = [];
      control.on("radiuschange", (event) => seen.push(event.type));

      control.setRadius(MARS_RADIUS_METERS);
      expect(seen).toEqual(["radiuschange"]);

      // Setting the same radius again is a no-op, not a second event.
      control.setRadius(MARS_RADIUS_METERS);
      expect(seen).toEqual(["radiuschange"]);
    });

    it("ignores a non-positive or non-finite radius", () => {
      const { control } = mountExpanded();
      control.setRadius(0);
      control.setRadius(-1);
      control.setRadius(Number.NaN);
      control.setRadius(Number.POSITIVE_INFINITY);
      expect(control.getRadius()).toBe(EARTH_RADIUS_METERS);
    });

    it("falls back to Earth for an unusable radius option", () => {
      for (const radius of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
        const { control } = mountExpanded({ radius });
        expect(control.getRadius()).toBe(EARTH_RADIUS_METERS);
      }
    });

    it("measures against a valid radius option rather than discarding it", () => {
      const { control } = mountExpanded({ radius: MARS_RADIUS_METERS });
      expect(control.getRadius()).toBe(MARS_RADIUS_METERS);
    });
  });

  describe("public host API", () => {
    it("exposes the panel element and the measurement source and layer ids", () => {
      const collapsed = new MeasureControl({ collapsed: true });
      const ctx = createMapMock();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collapsed.onAdd(ctx.map as any);
      expect(collapsed.getPanelElement()).toBeUndefined();
      collapsed.expand();
      expect(collapsed.getPanelElement()).toBeInstanceOf(HTMLElement);

      const { control, ctx: ctx2, container } = mountExpanded();
      const sourceId = control.getSourceId();
      const { fill, line } = control.getLayerIds();
      expect(container.contains(control.getPanelElement() ?? null)).toBe(true);
      expect(sourceId).toMatch(/-source$/);
      const addedLayers = ctx2.map.addLayer.mock.calls.map(
        ([layer]: [{ id: string; source: string }]) => layer,
      );
      // The mock reports the source as present, so only the layers are added.
      expect(addedLayers.map((layer: { id: string }) => layer.id)).toEqual([
        fill,
        line,
      ]);
      for (const layer of addedLayers) expect(layer.source).toBe(sourceId);
    });

    it("re-adds its source and layers and redraws on style.load", () => {
      const { control, ctx } = mountExpanded();
      clickAt(ctx, 0, 0);
      clickAt(ctx, 1, 0);
      ctx.fire("dblclick", { lngLat: { lng: 1, lat: 0 }, preventDefault() {} });

      // A setStyle() drops every source and layer the control added.
      const source = ctx.map.getSource();
      ctx.map.getSource.mockReturnValue(undefined);
      ctx.map.getLayer.mockReturnValue(undefined);
      ctx.map.addSource.mockImplementation(() => {
        ctx.map.getSource.mockReturnValue(source);
      });
      ctx.map.addLayer.mockClear();
      source.setData.mockClear();

      ctx.fire("style.load", {});

      expect(ctx.map.addSource).toHaveBeenCalledWith(
        control.getSourceId(),
        expect.objectContaining({ type: "geojson" }),
      );
      expect(ctx.map.addLayer).toHaveBeenCalledTimes(2);
      expect(source.setData).toHaveBeenCalled();
      expect(ctx.data?.features.length).toBeGreaterThan(0);
    });

    it("stops listening for style.load once removed", () => {
      const { control, ctx } = mountExpanded();
      expect(ctx.handlerCount("style.load")).toBe(1);
      control.onRemove();
      expect(ctx.handlerCount("style.load")).toBe(0);
    });
  });

  describe("custom geometry calculator", () => {
    it("defaults to undefined", () => {
      const { control } = mountExpanded();
      expect(control.getCalculator()).toBeUndefined();
    });

    it("uses custom distance and area calculators", () => {
      const calculator: MeasureGeometryCalculator = {
        distance: vi.fn(() => 12_345),
        area: vi.fn(() => 98_765_432),
      };

      const line = mountExpanded({ calculator });
      expect(line.control.getCalculator()).toBe(calculator);
      clickAt(line.ctx, 0, 0);
      clickAt(line.ctx, 1, 0);
      clickAt(line.ctx, 2, 0);
      finish(line.ctx, 2, 0);
      expect(line.control.getMeasurements()[0].distance).toBe(24_690);
      expect(line.control.getMeasurements()[0].segments).toEqual([
        12_345, 12_345,
      ]);

      const poly = mountExpanded({ defaultMode: "area", calculator });
      clickAt(poly.ctx, 0, 0);
      clickAt(poly.ctx, 1, 0);
      clickAt(poly.ctx, 1, 1);
      finish(poly.ctx, 1, 1);
      expect(poly.control.getMeasurements()[0].area).toBe(98_765_432);
    });

    it("uses custom destination, bearing, and circleArea for circles, live preview, and exact segments", () => {
      const destination = vi.fn(
        (start, distanceMeters: number, bearingDegrees: number) => ({
          lng:
            start.lng +
            (distanceMeters / 100_000) *
              Math.sin((bearingDegrees * Math.PI) / 180),
          lat:
            start.lat +
            (distanceMeters / 100_000) *
              Math.cos((bearingDegrees * Math.PI) / 180),
        }),
      );
      const calculator: MeasureGeometryCalculator = {
        distance: vi.fn(() => 5_000),
        area: vi.fn(() => 0),
        bearing: vi.fn(() => 123.4),
        destination,
        circleArea: vi.fn(() => 77_000_000),
      };

      // Live preview uses custom distance and bearing in distance mode.
      const line = mountExpanded({ calculator });
      clickAt(line.ctx, 0, 0);
      line.ctx.fire("mousemove", {
        lngLat: { lng: 1, lat: 1 },
        point: { x: 10, y: 20 },
      });
      const preview = document.querySelector(".maplibre-gl-measure-live");
      expect(preview?.textContent).toContain("5.00 Kilometers");
      expect(preview?.textContent).toContain("123.4°");

      // Exact-segment input uses custom destination.
      const lengthInput = line.container.querySelector(
        ".precision-length",
      ) as HTMLInputElement;
      const bearingInput = line.container.querySelector(
        ".precision-bearing",
      ) as HTMLInputElement;
      lengthInput.value = "10";
      bearingInput.value = "90";
      line.container
        .querySelector(".measure-precision")!
        .dispatchEvent(
          new Event("submit", { bubbles: true, cancelable: true }),
        );
      expect(destination).toHaveBeenCalledWith({ lng: 0, lat: 0 }, 10_000, 90);
      expect(line.control.getState().currentPoints[1].lng).toBeCloseTo(0.1, 6);

      // Circle mode uses custom distance, circleArea, and destination for the ring.
      destination.mockClear();
      const circle = mountExpanded({ defaultMode: "circle", calculator });
      clickAt(circle.ctx, 10, 20);
      clickAt(circle.ctx, 10.1, 20);
      finish(circle.ctx, 10.1, 20);
      const saved = circle.control.getMeasurements()[0];
      expect(saved.radius).toBe(5_000);
      expect(saved.area).toBe(77_000_000);
      expect(destination).toHaveBeenCalled();
      const ring = (circle.ctx.data?.features[0].geometry as GeoJSON.Polygon)
        .coordinates[0];
      expect(ring).toHaveLength(65);
      // North vertex (bearing 0) comes from our custom destination formula.
      expect(ring[0][0]).toBeCloseTo(10, 6);
      expect(ring[0][1]).toBeCloseTo(20.05, 6);
    });

    it("recomputes saved measurements, redraws geometry, emits calculatorchange, and falls back when cleared", () => {
      const { control, ctx, container } = mountExpanded();
      clickAt(ctx, 0, 0);
      clickAt(ctx, 1, 0);
      finish(ctx, 1, 0);
      const sphericalDistance = control.getMeasurements()[0].distance!;

      const seen: string[] = [];
      control.on("calculatorchange", (event) => seen.push(event.type));

      const calcA: MeasureGeometryCalculator = {
        distance: () => 200_000,
        area: () => 0,
      };
      control.setCalculator(calcA);
      expect(seen).toEqual(["calculatorchange"]);
      expect(control.getMeasurements()[0].distance).toBe(200_000);
      expect(control.getMeasurements()[0].segments).toEqual([200_000]);
      expect(totalNumber(container)).toBeCloseTo(200, 2);

      // Setting the same calculator instance again is a no-op.
      control.setCalculator(calcA);
      expect(seen).toEqual(["calculatorchange"]);

      // Clearing restores spherical Haversine using the configured radius.
      control.setCalculator(undefined);
      expect(seen).toEqual(["calculatorchange", "calculatorchange"]);
      expect(control.getCalculator()).toBeUndefined();
      expect(control.getMeasurements()[0].distance).toBeCloseTo(
        sphericalDistance,
        6,
      );
    });

    it("redraws circle geometry when setCalculator changes destination", () => {
      const { control, ctx } = mountExpanded({ defaultMode: "circle" });
      clickAt(ctx, 0, 0);
      clickAt(ctx, 0, 0.1);
      finish(ctx, 0, 0.1);

      const calc: MeasureGeometryCalculator = {
        distance: () => 10_000,
        area: () => 0,
        destination: (start, distanceMeters, bearingDegrees) => ({
          lng:
            start.lng +
            (distanceMeters / 50_000) *
              Math.sin((bearingDegrees * Math.PI) / 180),
          lat:
            start.lat +
            (distanceMeters / 50_000) *
              Math.cos((bearingDegrees * Math.PI) / 180),
        }),
      };
      control.setCalculator(calc);

      const ring = (ctx.data?.features[0].geometry as GeoJSON.Polygon)
        .coordinates[0];
      expect(ring[0][1]).toBeCloseTo(0.2, 6);
    });

    it("skips custom area callback until a polygon has at least three vertices", () => {
      const area = vi.fn(() => 42_000);
      const { control, ctx } = mountExpanded({
        defaultMode: "area",
        calculator: { distance: () => 0, area },
      });

      clickAt(ctx, 0, 0);
      clickAt(ctx, 1, 0);
      expect(area).not.toHaveBeenCalled();

      // Recomputing with an incomplete drawing also skips the area callback.
      control.setCalculator({ distance: () => 0, area });
      expect(area).not.toHaveBeenCalled();

      clickAt(ctx, 1, 1);
      expect(area).toHaveBeenCalledTimes(1);
    });

    it("clears a visible live cursor preview when switching calculators or radius", () => {
      const { control, ctx } = mountExpanded();
      clickAt(ctx, 0, 0);
      ctx.fire("mousemove", {
        lngLat: { lng: 1, lat: 0 },
        point: { x: 10, y: 20 },
      });
      expect(
        document.querySelector(".maplibre-gl-measure-live"),
      ).not.toBeNull();

      control.setCalculator({ distance: () => 500, area: () => 0 });
      expect(document.querySelector(".maplibre-gl-measure-live")).toBeNull();

      ctx.fire("mousemove", {
        lngLat: { lng: 1, lat: 0 },
        point: { x: 10, y: 20 },
      });
      expect(
        document.querySelector(".maplibre-gl-measure-live"),
      ).not.toBeNull();

      control.setRadius(MARS_RADIUS_METERS);
      expect(document.querySelector(".maplibre-gl-measure-live")).toBeNull();
    });
  });

  describe("geodesicLines", () => {
    const london = { lng: -0.1276, lat: 51.5072 };
    const newYork = { lng: -74.006, lat: 40.7128 };

    function drawLine(
      options?: ConstructorParameters<typeof MeasureControl>[0],
    ) {
      const m = mountExpanded({ distanceUnit: "kilometers", ...options });
      clickAt(m.ctx, london.lng, london.lat);
      clickAt(m.ctx, newYork.lng, newYork.lat);
      finish(m.ctx, newYork.lng, newYork.lat);
      return m;
    }

    function lineCoords(ctx: { data: GeoJSON.FeatureCollection | null }) {
      const f = ctx.data?.features.find(
        (x) => x.geometry.type === "LineString" && !x.properties?.current,
      );
      return (f?.geometry as GeoJSON.LineString).coordinates;
    }

    it("draws the plain clicked points when off", () => {
      const { ctx } = drawLine();
      expect(lineCoords(ctx)).toEqual([
        [london.lng, london.lat],
        [newYork.lng, newYork.lat],
      ]);
    });

    it("draws a densified great circle when on, without changing the distance", () => {
      const off = drawLine();
      const on = drawLine({ geodesicLines: true });
      const coords = lineCoords(on.ctx);
      expect(coords.length).toBeGreaterThan(2);
      expect(coords[0]).toEqual([london.lng, london.lat]);
      expect(coords[coords.length - 1]).toEqual([newYork.lng, newYork.lat]);
      expect(readTotal(on.container)).toBe(readTotal(off.container));
    });

    it("densifies the in-progress line and the temporary cursor segment", () => {
      const { ctx, control } = mountExpanded({ geodesicLines: true });
      clickAt(ctx, london.lng, london.lat);
      clickAt(ctx, newYork.lng, newYork.lat);
      const currentCoords = () => {
        const f = ctx.data?.features.find(
          (x: GeoJSON.Feature) => x.properties?.current,
        );
        return (f?.geometry as GeoJSON.LineString).coordinates;
      };
      const clicked = currentCoords();
      expect(clicked.length).toBeGreaterThan(2);
      ctx.fire("mousemove", { lngLat: { lng: -30, lat: 45 } });
      const preview = currentCoords();
      expect(preview.slice(0, clicked.length)).toEqual(clicked);
      expect(preview.length).toBeGreaterThan(clicked.length + 1);
      expect(preview[preview.length - 1]).toEqual([-30, 45]);
      expect(control.getState().currentPoints).toHaveLength(2);
    });

    it("draws an area around a pole as a closed cap with its own outline", () => {
      const { ctx } = mountExpanded({
        defaultMode: "area",
        geodesicLines: true,
      });
      for (const lng of [-120, 0, 120]) clickAt(ctx, lng, 80);
      const check = (current: boolean) => {
        const features = (ctx.data.features as GeoJSON.Feature[]).filter(
          (f) => Boolean(f.properties?.current) === current,
        );
        expect(features).toHaveLength(2);
        const [cap, outline] = features;
        expect(cap.properties?.polarCap).toBe(true);
        const ring = (cap.geometry as GeoJSON.Polygon).coordinates[0];
        expect(ring[ring.length - 1]).toEqual(ring[0]);
        expect(Math.max(...ring.map((c) => c[1]))).toBe(90);
        expect(outline.properties?.polarCap).toBeUndefined();
        const line = (outline.geometry as GeoJSON.LineString).coordinates;
        expect(line[0]).toEqual([-120, 80]);
        expect(line[line.length - 1]).toEqual([240, 80]);
        expect(Math.max(...line.map((c) => c[1]))).toBeLessThan(90);
      };
      check(true);
      finish(ctx, 120, 80);
      check(false);
      const lineLayer = ctx.map.addLayer.mock.calls
        .map(([layer]: [{ type: string; filter?: unknown }]) => layer)
        .find((layer: { type: string }) => layer.type === "line");
      expect(lineLayer.filter).toEqual(["!=", "polarCap", true]);
    });

    it("leaves areas and layers untouched when off", () => {
      const { ctx } = mountExpanded({ defaultMode: "area" });
      for (const lng of [-120, 0, 120]) clickAt(ctx, lng, 80);
      finish(ctx, 120, 80);
      const completed = (ctx.data.features as GeoJSON.Feature[]).filter(
        (f) => !f.properties?.current,
      );
      expect(completed).toEqual([
        {
          type: "Feature",
          properties: { id: expect.any(String), mode: "area" },
          geometry: {
            type: "Polygon",
            coordinates: [
              [
                [-120, 80],
                [0, 80],
                [120, 80],
                [-120, 80],
              ],
            ],
          },
        },
      ]);
      for (const [layer] of ctx.map.addLayer.mock.calls) {
        if (layer.type === "line") expect(layer).not.toHaveProperty("filter");
      }
    });

    it("closes polygon rings exactly, including across the antimeridian", () => {
      const rings: Array<Array<[number, number]>> = [
        [
          [0, 0],
          [10, 0],
          [10, 10],
        ],
        [
          [170, 0],
          [-170, 0],
          [-170, 10],
          [170, 10],
        ],
      ];
      for (const ring of rings) {
        const { ctx } = mountExpanded({
          defaultMode: "area",
          geodesicLines: true,
        });
        for (const [lng, lat] of ring) clickAt(ctx, lng, lat);
        finish(ctx, ring[0][0], ring[0][1]);
        const poly = ctx.data?.features.find(
          (x: GeoJSON.Feature) => x.geometry.type === "Polygon",
        );
        const coords = (poly?.geometry as GeoJSON.Polygon).coordinates[0];
        expect(coords.length).toBeGreaterThan(ring.length + 1);
        expect(coords[0]).toEqual(coords[coords.length - 1]);
      }
    });

    it("keeps events and stored points as the clicked points", () => {
      const { control, ctx } = mountExpanded({ geodesicLines: true });
      const ends: Array<{ lng: number; lat: number }[]> = [];
      const adds: Array<{ lng: number; lat: number }[]> = [];
      control.on("drawend", (e) => ends.push(e.measurement.points));
      control.on("measurementadd", (e) => adds.push(e.measurement.points));
      clickAt(ctx, london.lng, london.lat);
      clickAt(ctx, newYork.lng, newYork.lat);
      finish(ctx, newYork.lng, newYork.lat);
      const clicked = [london, newYork];
      expect(ends).toEqual([clicked]);
      expect(adds).toEqual([clicked]);
      expect(control.getState().measurements[0].points).toEqual(clicked);
    });
  });
});
