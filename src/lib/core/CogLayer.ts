import "../styles/common.css";
import "../styles/cog-layer.css";
// Named imports, not a default one: MapLibre v6 is ESM-only and dropped its
// default export.
import {
  Popup,
  type IControl,
  type Map as MapLibreMap,
} from "maplibre-gl";
import type {
  CogLayerControlOptions,
  CogLayerControlState,
  CogLayerEvent,
  CogLayerEventHandler,
  CogLayerInfo,
  ColorStop,
  ColormapName,
} from "./types";
import { getColormap } from "../colormaps";

/**
 * Shader module that rescales float raster values to [0,1] for visualization.
 * Single-band: maps value from [minVal, maxVal] to grayscale.
 * Multi-band: rescales each channel independently.
 */
const RescaleFloat = {
  name: "rescaleFloat",
  fs: `\
uniform rescaleFloatUniforms {
  float minVal;
  float maxVal;
  float isSingleBand;
} rescaleFloat;
`,
  inject: {
    "fs:DECKGL_FILTER_COLOR": /* glsl */ `
    float range = rescaleFloat.maxVal - rescaleFloat.minVal;
    if (range > 0.0) {
      if (rescaleFloat.isSingleBand > 0.5) {
        float val = clamp((color.r - rescaleFloat.minVal) / range, 0.0, 1.0);
        color = vec4(val, val, val, 1.0);
      } else {
        color.r = clamp((color.r - rescaleFloat.minVal) / range, 0.0, 1.0);
        color.g = clamp((color.g - rescaleFloat.minVal) / range, 0.0, 1.0);
        color.b = clamp((color.b - rescaleFloat.minVal) / range, 0.0, 1.0);
      }
    }
    `,
  },
  uniformTypes: {
    minVal: "f32" as const,
    maxVal: "f32" as const,
    isSingleBand: "f32" as const,
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getUniforms: (props: any) => ({
    minVal: props.minVal,
    maxVal: props.maxVal,
    isSingleBand: props.isSingleBand,
  }),
};

/**
 * Recursively apply opacity to deck.gl sublayers via clone().
 * COGLayer doesn't propagate opacity to its RasterLayer/PathLayer sublayers,
 * so this is needed for opacity changes to take visual effect.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyOpacity(layers: any, opacity: number): any {
  if (!layers) return layers;
  if (Array.isArray(layers)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return layers.map((layer: any) => applyOpacity(layer, opacity));
  }
  if (typeof layers.clone === "function") {
    return layers.clone({ opacity });
  }
  return layers;
}

/**
 * Update a renderTile result while preserving the dependency's return shape.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function updateRenderPipeline(
  result: any,
  update: (pipeline: any[]) => any[],
): any {
  if (Array.isArray(result)) {
    return update(result);
  }
  if (result && Array.isArray(result.renderPipeline)) {
    return {
      ...result,
      renderPipeline: update(result.renderPipeline),
    };
  }
  return result;
}

/**
 * Parse a CSS hex color (#RGB or #RRGGBB) to [r, g, b] values (0-255).
 */
function parseHexColor(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/**
 * Build a 256×1 RGBA ImageData from an array of ColorStops.
 * Linearly interpolates between stops.
 */
function colormapToImageData(stops: ColorStop[]): ImageData {
  const size = 256;
  const rgba = new Uint8ClampedArray(size * 4);
  const parsed = stops.map((s) => ({
    pos: s.position,
    rgb: parseHexColor(s.color),
  }));
  for (let i = 0; i < size; i++) {
    const t = i / (size - 1);
    // Find surrounding stops
    let lo = parsed[0],
      hi = parsed[parsed.length - 1];
    for (let j = 0; j < parsed.length - 1; j++) {
      if (t >= parsed[j].pos && t <= parsed[j + 1].pos) {
        lo = parsed[j];
        hi = parsed[j + 1];
        break;
      }
    }
    const range = hi.pos - lo.pos;
    const f = range > 0 ? (t - lo.pos) / range : 0;
    rgba[i * 4] = lo.rgb[0] + (hi.rgb[0] - lo.rgb[0]) * f;
    rgba[i * 4 + 1] = lo.rgb[1] + (hi.rgb[1] - lo.rgb[1]) * f;
    rgba[i * 4 + 2] = lo.rgb[2] + (hi.rgb[2] - lo.rgb[2]) * f;
    rgba[i * 4 + 3] = 255;
  }
  return new ImageData(rgba, size, 1);
}

function isUnsignedCog(sampleFormat: ArrayLike<number> | null | undefined) {
  return sampleFormat?.[0] === 1;
}

type ResolvedCogLayerControlOptions = Omit<
  Required<CogLayerControlOptions>,
  "defaultNodata"
> & {
  defaultNodata?: number;
};

function isDefinedNodata(value: unknown): value is number {
  return typeof value === "number";
}

function isNodataValue(value: number, nodata: number): boolean {
  return Number.isNaN(nodata) ? Number.isNaN(value) : value === nodata;
}

function buildInvalidFloatMask(
  data: ArrayLike<number>,
  samplesPerPixel: number,
  nodata: number | undefined,
): Uint8Array | null {
  const pixelCount = Math.floor(data.length / samplesPerPixel);
  const mask = new Uint8Array(pixelCount);
  mask.fill(255);

  let hasInvalid = false;
  const hasNodata = isDefinedNodata(nodata);
  for (let pixel = 0; pixel < pixelCount; pixel++) {
    const offset = pixel * samplesPerPixel;
    let hasNonFinite = false;
    let allSamplesMatchNodata = hasNodata;

    for (let sample = 0; sample < samplesPerPixel; sample++) {
      const value = data[offset + sample];
      if (!Number.isFinite(value)) {
        hasNonFinite = true;
      }
      if (hasNodata && allSamplesMatchNodata && !isNodataValue(value, nodata)) {
        allSamplesMatchNodata = false;
      }
    }

    if (hasNonFinite || allSamplesMatchNodata) {
      mask[pixel] = 0;
      hasInvalid = true;
    }
  }

  return hasInvalid ? mask : null;
}

function sanitizeMaskedFloatData(
  data: ArrayLike<number>,
  mask: Uint8Array | null,
  samplesPerPixel: number,
): void {
  if (!mask || !("set" in data)) return;
  const writable = data as unknown as { [index: number]: number };
  for (let pixel = 0; pixel < mask.length; pixel++) {
    if (mask[pixel] !== 0) continue;
    const offset = pixel * samplesPerPixel;
    for (let sample = 0; sample < samplesPerPixel; sample++) {
      writable[offset + sample] = 0;
    }
  }
}

function mergeMasks(
  sourceMask: Uint8Array | null | undefined,
  invalidMask: Uint8Array | null,
): Uint8Array | null | undefined {
  if (!sourceMask) return invalidMask;
  if (!invalidMask) return sourceMask;

  const merged = new Uint8Array(sourceMask.length);
  for (let i = 0; i < sourceMask.length; i++) {
    merged[i] = sourceMask[i] === 0 || invalidMask[i] === 0 ? 0 : 255;
  }
  return merged;
}

function createColormapTexture(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  device: any,
  colormap: ColormapName,
) {
  const imageData = colormapToImageData(getColormap(colormap));
  return device.createTexture({
    data: imageData.data,
    dimension: "2d-array",
    format: "rgba8unorm",
    width: imageData.width,
    height: imageData.height,
    depth: 1,
    mipLevels: 1,
    sampler: {
      minFilter: "linear",
      magFilter: "linear",
      addressModeU: "clamp-to-edge",
      addressModeV: "clamp-to-edge",
      addressModeW: "clamp-to-edge",
    },
  });
}

/**
 * All available colormap names for the dropdown (sorted alphabetically, 'none' first).
 */
const COLORMAP_NAMES: (ColormapName | "none")[] = [
  "none",
  ...([
    "bone",
    "bwr",
    "cividis",
    "cool",
    "coolwarm",
    "gray",
    "hot",
    "inferno",
    "jet",
    "magma",
    "ocean",
    "plasma",
    "rainbow",
    "RdBu",
    "RdYlBu",
    "RdYlGn",
    "seismic",
    "spectral",
    "terrain",
    "turbo",
    "viridis",
  ] as ColormapName[]),
];

/**
 * Default options for the CogLayerControl.
 */
const DEFAULT_OPTIONS: ResolvedCogLayerControlOptions = {
  position: "top-right",
  className: "",
  visible: true,
  collapsed: true,
  beforeId: "",
  defaultUrl: "",
  loadDefaultUrl: false,
  defaultBands: "1",
  defaultColormap: "none",
  defaultRescaleMin: 0,
  defaultRescaleMax: 255,
  defaultNodata: undefined,
  defaultLayerName: "",
  defaultOpacity: 1,
  defaultPickable: true,
  panelWidth: 300,
  maxHeight: 500,
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  borderRadius: 4,
  opacity: 1,
  fontSize: 13,
  fontColor: "#333",
  minzoom: 0,
  maxzoom: 24,
};

/**
 * Satellite/raster icon SVG for the COG layer toggle button.
 */
/**
 * Satellite/image icon for COG layers - represents raster imagery with a mountain landscape.
 */
const COG_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;

/**
 * A control for adding Cloud Optimized GeoTIFF (COG) layers to the map.
 *
 * Uses deck.gl's COGLayer rendered through MapboxOverlay for efficient
 * streaming and rendering of COG imagery.
 *
 * @example
 * ```typescript
 * const cogControl = new CogLayerControl({
 *   defaultUrl: 'https://example.com/cog.tif',
 *   defaultColormap: 'terrain',
 * });
 * map.addControl(cogControl, 'top-right');
 *
 * cogControl.on('layeradd', (event) => {
 *   console.log('COG layer added:', event.url);
 * });
 * ```
 */
export class CogLayerControl implements IControl {
  private _container?: HTMLElement;
  private _button?: HTMLButtonElement;
  private _panel?: HTMLElement;
  private _options: ResolvedCogLayerControlOptions;
  private _state: CogLayerControlState;
  private _eventHandlers: Map<CogLayerEvent, Set<CogLayerEventHandler>> =
    new Map();
  private _map?: MapLibreMap;
  private _handleZoom?: () => void;
  private _zoomVisible: boolean = true;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _deckOverlay?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _cogLayers: Map<string, any> = new Map();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _cogLayerPropsMap: Map<string, Record<string, any>> = new Map();
  private _layerCounter = 0;
  private _activePopup?: Popup;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _mapClickHandler?: (e: any) => void;

  constructor(options?: CogLayerControlOptions) {
    this._options = { ...DEFAULT_OPTIONS, ...options };
    this._state = {
      visible: this._options.visible,
      collapsed: this._options.collapsed,
      url: this._options.defaultUrl,
      bands: this._options.defaultBands,
      colormap: this._options.defaultColormap,
      rescaleMin: this._options.defaultRescaleMin,
      rescaleMax: this._options.defaultRescaleMax,
      nodata: this._options.defaultNodata,
      layerName: this._options.defaultLayerName,
      layerOpacity: this._options.defaultOpacity,
      pickable: this._options.defaultPickable,
      hasLayer: false,
      layerCount: 0,
      layers: [],
      loading: false,
      error: null,
      status: null,
    };
  }

  onAdd(map: MapLibreMap): HTMLElement {
    this._map = map;
    this._container = this._createContainer();
    this._render();

    this._handleZoom = () => this._checkZoomVisibility();
    this._map.on("zoom", this._handleZoom);
    this._checkZoomVisibility();

    // Set up map click handler for pickable COG layers
    this._setupClickHandler();

    // Auto-load default URL if specified
    if (this._options.loadDefaultUrl && this._options.defaultUrl) {
      const loadLayer = () => {
        this._addLayer();
      };
      // Use 'idle' event for more reliable layer loading - ensures style is fully loaded
      if (this._map.isStyleLoaded()) {
        // Small delay to ensure everything is ready
        setTimeout(loadLayer, 100);
      } else {
        this._map.once("idle", loadLayer);
      }
    }

    return this._container;
  }

  onRemove(): void {
    this._removeLayer(); // Remove all layers on cleanup

    if (this._map && this._handleZoom) {
      this._map.off("zoom", this._handleZoom);
      this._handleZoom = undefined;
    }

    if (this._map && this._mapClickHandler) {
      this._map.off("click", this._mapClickHandler);
      this._mapClickHandler = undefined;
    }

    if (this._activePopup) {
      this._activePopup.remove();
      this._activePopup = undefined;
    }

    if (this._deckOverlay && this._map) {
      try {
        (
          this._map as unknown as { removeControl(c: IControl): void }
        ).removeControl(this._deckOverlay);
      } catch {
        // overlay may already be removed
      }
      this._deckOverlay = undefined;
    }

    this._map = undefined;
    this._container?.parentNode?.removeChild(this._container);
    this._container = undefined;
    this._button = undefined;
    this._panel = undefined;
    this._eventHandlers.clear();
  }

  show(): void {
    if (!this._state.visible) {
      this._state.visible = true;
      this._updateDisplayState();
      this._emit("show");
    }
  }

  hide(): void {
    if (this._state.visible) {
      this._state.visible = false;
      this._updateDisplayState();
      this._emit("hide");
    }
  }

  expand(): void {
    if (this._state.collapsed) {
      this._state.collapsed = false;
      this._render();
      this._emit("expand");
    }
  }

  collapse(): void {
    if (!this._state.collapsed) {
      this._state.collapsed = true;
      this._render();
      this._emit("collapse");
    }
  }

  toggle(): void {
    if (this._state.collapsed) this.expand();
    else this.collapse();
  }

  getState(): CogLayerControlState {
    return { ...this._state };
  }

  update(options: Partial<CogLayerControlOptions>): void {
    this._options = { ...this._options, ...options };
    if (options.visible !== undefined) this._state.visible = options.visible;
    if (options.collapsed !== undefined)
      this._state.collapsed = options.collapsed;
    this._render();
    this._emit("update");
  }

  on(event: CogLayerEvent, handler: CogLayerEventHandler): void {
    if (!this._eventHandlers.has(event)) {
      this._eventHandlers.set(event, new Set());
    }
    this._eventHandlers.get(event)!.add(handler);
  }

  off(event: CogLayerEvent, handler: CogLayerEventHandler): void {
    this._eventHandlers.get(event)?.delete(handler);
  }

  /**
   * Programmatically add a COG layer.
   */
  async addLayer(url?: string): Promise<void> {
    if (url) this._state.url = url;
    await this._addLayer();
  }

  /**
   * Programmatically remove a COG layer by ID, or all layers if no ID given.
   */
  removeLayer(id?: string): void {
    this._removeLayer(id);
    this._render();
  }

  /**
   * Get all COG layer IDs.
   * Useful for adapters and external integrations.
   */
  getLayerIds(): string[] {
    return Array.from(this._cogLayers.keys());
  }

  /**
   * Get the opacity of a specific COG layer.
   * @param layerId The layer ID
   * @returns The opacity value (0-1) or null if layer not found
   */
  getLayerOpacity(layerId: string): number | null {
    const layer = this._cogLayers.get(layerId);
    if (!layer || !layer.props) return null;
    return layer.props.opacity ?? 1;
  }

  /**
   * Set the opacity of a specific COG layer.
   * @param layerId The layer ID
   * @param opacity The opacity value (0-1)
   */
  setLayerOpacity(layerId: string, opacity: number): void {
    const layer = this._cogLayers.get(layerId);
    if (!layer || typeof layer.clone !== "function") return;

    const clampedOpacity = Math.max(0, Math.min(1, opacity));
    const updatedLayer = layer.clone({ opacity: clampedOpacity });
    this._cogLayers.set(layerId, updatedLayer);

    if (this._deckOverlay) {
      this._deckOverlay.setProps({
        layers: Array.from(this._cogLayers.values()),
      });
    }

    if (this._map) {
      this._map.triggerRepaint();
    }
  }

  /**
   * Get the visibility of a specific COG layer.
   * Visibility is simulated via opacity (opacity > 0 = visible).
   * @param layerId The layer ID
   * @returns true if visible, false otherwise
   */
  getLayerVisibility(layerId: string): boolean {
    const opacity = this.getLayerOpacity(layerId);
    return opacity !== null && opacity > 0;
  }

  /**
   * Set the visibility of a specific COG layer.
   * Visibility is simulated by setting opacity to 0 (hidden) or restoring it (visible).
   * @param layerId The layer ID
   * @param visible Whether the layer should be visible
   * @param storedOpacity Optional opacity to restore when making visible (defaults to 1)
   */
  setLayerVisibility(
    layerId: string,
    visible: boolean,
    storedOpacity: number = 1,
  ): void {
    if (visible) {
      this.setLayerOpacity(layerId, storedOpacity);
    } else {
      this.setLayerOpacity(layerId, 0);
    }
  }

  /**
   * Get the URL for a specific COG layer.
   * @param layerId The layer ID
   * @returns The COG URL or null if layer not found
   */
  getLayerUrl(layerId: string): string | null {
    const props = this._cogLayerPropsMap.get(layerId);
    if (!props) return null;
    return (
      (props._sourceUrl as string | undefined) ??
      (typeof props.geotiff === "string" ? props.geotiff : null)
    );
  }

  private _emit(
    event: CogLayerEvent,
    extra?: { url?: string; error?: string; layerId?: string },
  ): void {
    const handlers = this._eventHandlers.get(event);
    if (handlers) {
      const payload = { type: event, state: this.getState(), ...extra };
      handlers.forEach((h) => h(payload));
    }
  }

  private _checkZoomVisibility(): void {
    if (!this._map) return;
    const zoom = this._map.getZoom();
    const { minzoom, maxzoom } = this._options;
    const inRange = zoom >= minzoom && zoom <= maxzoom;
    if (inRange !== this._zoomVisible) {
      this._zoomVisible = inRange;
      this._updateDisplayState();
    }
  }

  private _updateDisplayState(): void {
    if (!this._container) return;
    const shouldShow = this._state.visible && this._zoomVisible;
    this._container.style.display = shouldShow ? "block" : "none";
  }

  private _createContainer(): HTMLElement {
    const container = document.createElement("div");
    container.className = `maplibregl-ctrl maplibre-gl-cog-layer${
      this._options.className ? ` ${this._options.className}` : ""
    }`;

    const shouldShow = this._state.visible && this._zoomVisible;
    if (!shouldShow) container.style.display = "none";

    Object.assign(container.style, {
      backgroundColor: this._options.backgroundColor,
      borderRadius: `${this._options.borderRadius}px`,
      boxShadow: "0 0 0 2px rgba(0, 0, 0, 0.1)",
    });
    if (this._options.opacity !== 1) {
      container.style.opacity = String(this._options.opacity);
    }

    return container;
  }

  private _render(): void {
    if (!this._container) return;

    // Save scroll position before clearing content
    const panelEl = this._container.querySelector(
      ".maplibre-gl-cog-layer-panel",
    );
    const scrollTop = panelEl ? panelEl.scrollTop : 0;

    this._container.innerHTML = "";

    if (this._state.collapsed) {
      this._renderCollapsed();
    } else {
      this._renderExpanded();
    }

    this._updateDisplayState();

    // Restore scroll position
    if (scrollTop > 0) {
      const newPanelEl = this._container.querySelector(
        ".maplibre-gl-cog-layer-panel",
      );
      if (newPanelEl) {
        newPanelEl.scrollTop = scrollTop;
      }
    }
  }

  private _renderCollapsed(): void {
    if (!this._container) return;

    this._button = document.createElement("button");
    this._button.type = "button";
    this._button.className = `maplibre-gl-cog-layer-button${this._state.hasLayer ? " maplibre-gl-cog-layer-button--active" : ""}`;
    this._button.title = "COG Layer";
    this._button.setAttribute("aria-label", "COG Layer");
    this._button.innerHTML = COG_ICON;
    this._button.addEventListener("click", () => this.expand());

    this._container.appendChild(this._button);
    this._panel = undefined;
  }

  private _renderExpanded(): void {
    if (!this._container) return;

    const panel = document.createElement("div");
    panel.className = "maplibre-gl-cog-layer-panel";
    panel.style.width = `${this._options.panelWidth}px`;
    if (this._options.maxHeight && this._options.maxHeight > 0) {
      panel.style.maxHeight = `${this._options.maxHeight}px`;
      panel.style.overflowY = "auto";
    }
    this._panel = panel;

    // Header
    const header = document.createElement("div");
    header.className = "maplibre-gl-cog-layer-header";
    const title = document.createElement("span");
    title.className = "maplibre-gl-cog-layer-title";
    title.textContent = "COG Layer";
    header.appendChild(title);
    const closeBtn = document.createElement("button");
    closeBtn.className = "maplibre-gl-cog-layer-close";
    closeBtn.innerHTML = "&times;";
    closeBtn.title = "Close";
    closeBtn.addEventListener("click", () => this.collapse());
    header.appendChild(closeBtn);
    panel.appendChild(header);

    // URL input
    const urlGroup = this._createFormGroup("COG URL", "url");
    const urlInput = document.createElement("input");
    urlInput.type = "text";
    urlInput.className = "maplibre-gl-cog-layer-input";
    urlInput.style.color = "#000";
    urlInput.placeholder = "https://example.com/cog.tif";
    urlInput.value = this._state.url;
    urlInput.addEventListener("input", () => {
      this._state.url = urlInput.value;
    });
    urlGroup.appendChild(urlInput);
    panel.appendChild(urlGroup);

    // Bands input
    const bandsGroup = this._createFormGroup(
      "Bands (comma-separated)",
      "bands",
    );
    const bandsInput = document.createElement("input");
    bandsInput.type = "text";
    bandsInput.className = "maplibre-gl-cog-layer-input";
    bandsInput.style.color = "#000";
    bandsInput.placeholder = "1 or 1,2,3";
    bandsInput.value = this._state.bands;
    bandsInput.addEventListener("input", () => {
      this._state.bands = bandsInput.value;
    });
    bandsGroup.appendChild(bandsInput);
    panel.appendChild(bandsGroup);

    // Colormap dropdown
    const cmGroup = this._createFormGroup("Colormap", "colormap");
    const cmSelect = document.createElement("select");
    cmSelect.className = "maplibre-gl-cog-layer-select";
    cmSelect.style.color = "#000";
    for (const name of COLORMAP_NAMES) {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      if (name === this._state.colormap) opt.selected = true;
      cmSelect.appendChild(opt);
    }
    cmSelect.addEventListener("change", () => {
      this._state.colormap = cmSelect.value as ColormapName | "none";
      this._updateColormapPreview();
    });
    cmGroup.appendChild(cmSelect);

    // Colormap preview
    const cmPreview = document.createElement("div");
    cmPreview.className = "maplibre-gl-cog-layer-colormap-preview";
    cmPreview.id = "cog-colormap-preview";
    this._updateColormapPreviewElement(cmPreview);
    cmGroup.appendChild(cmPreview);
    panel.appendChild(cmGroup);

    // Rescale min/max row
    const rescaleRow = document.createElement("div");
    rescaleRow.className = "maplibre-gl-cog-layer-row";
    const minGroup = this._createFormGroup("Rescale Min", "rescale-min");
    const minInput = document.createElement("input");
    minInput.type = "number";
    minInput.className = "maplibre-gl-cog-layer-input";
    minInput.style.color = "#000";
    minInput.value = String(this._state.rescaleMin);
    minInput.addEventListener("input", () => {
      this._state.rescaleMin = Number(minInput.value) || 0;
    });
    minGroup.appendChild(minInput);
    rescaleRow.appendChild(minGroup);
    const maxGroup = this._createFormGroup("Rescale Max", "rescale-max");
    const maxInput = document.createElement("input");
    maxInput.type = "number";
    maxInput.className = "maplibre-gl-cog-layer-input";
    maxInput.style.color = "#000";
    maxInput.value = String(this._state.rescaleMax);
    maxInput.addEventListener("input", () => {
      this._state.rescaleMax = Number(maxInput.value) || 0;
    });
    maxGroup.appendChild(maxInput);
    rescaleRow.appendChild(maxGroup);
    panel.appendChild(rescaleRow);

    // Nodata
    const nodataGroup = this._createFormGroup("Nodata", "nodata");
    const nodataInput = document.createElement("input");
    nodataInput.type = "number";
    nodataInput.className = "maplibre-gl-cog-layer-input";
    nodataInput.style.color = "#000";
    nodataInput.placeholder = "e.g. 0 or -9999";
    nodataInput.value =
      this._state.nodata !== undefined ? String(this._state.nodata) : "";
    nodataInput.addEventListener("input", () => {
      this._state.nodata =
        nodataInput.value !== "" ? Number(nodataInput.value) : undefined;
    });
    nodataGroup.appendChild(nodataInput);
    panel.appendChild(nodataGroup);

    // Opacity slider
    const opacityGroup = this._createFormGroup("Opacity", "opacity");
    const sliderRow = document.createElement("div");
    sliderRow.className = "maplibre-gl-cog-layer-slider-row";
    const slider = document.createElement("input");
    slider.type = "range";
    slider.className = "maplibre-gl-cog-layer-slider";
    slider.min = "0";
    slider.max = "100";
    slider.value = String(Math.round(this._state.layerOpacity * 100));
    const sliderValue = document.createElement("span");
    sliderValue.className = "maplibre-gl-cog-layer-slider-value";
    sliderValue.textContent = `${Math.round(this._state.layerOpacity * 100)}%`;
    slider.addEventListener("input", () => {
      const pct = Number(slider.value);
      this._state.layerOpacity = pct / 100;
      sliderValue.textContent = `${pct}%`;
      this._updateOpacity();
    });
    sliderRow.appendChild(slider);
    sliderRow.appendChild(sliderValue);
    opacityGroup.appendChild(sliderRow);
    panel.appendChild(opacityGroup);

    // Pickable checkbox
    const pickableGroup = document.createElement("div");
    pickableGroup.className =
      "maplibre-gl-cog-layer-form-group maplibre-gl-cog-layer-checkbox-group";
    const pickableLabel = document.createElement("label");
    pickableLabel.className = "maplibre-gl-cog-layer-checkbox-label";
    const pickableCheckbox = document.createElement("input");
    pickableCheckbox.type = "checkbox";
    pickableCheckbox.className = "maplibre-gl-cog-layer-checkbox";
    pickableCheckbox.checked = this._state.pickable;
    pickableCheckbox.addEventListener("change", () => {
      this._state.pickable = pickableCheckbox.checked;
      this._updatePickable();
    });
    pickableLabel.appendChild(pickableCheckbox);
    const pickableLabelText = document.createElement("span");
    pickableLabelText.textContent = "Pickable (click to show pixel value)";
    pickableLabel.appendChild(pickableLabelText);
    pickableGroup.appendChild(pickableLabel);
    panel.appendChild(pickableGroup);

    // Layer name input
    const layerNameGroup = this._createFormGroup("Layer Name", "layer-name");
    const layerNameInput = document.createElement("input");
    layerNameInput.type = "text";
    layerNameInput.className = "maplibre-gl-cog-layer-input";
    layerNameInput.style.color = "#000";
    layerNameInput.placeholder = "Optional custom layer name";
    layerNameInput.value = this._state.layerName;
    layerNameInput.addEventListener("input", () => {
      this._state.layerName = layerNameInput.value;
    });
    layerNameGroup.appendChild(layerNameInput);
    panel.appendChild(layerNameGroup);

    // Before ID input (for layer ordering)
    const beforeIdGroup = this._createFormGroup(
      "Before Layer ID (optional)",
      "before-id",
    );
    const beforeIdInput = document.createElement("input");
    beforeIdInput.type = "text";
    beforeIdInput.className = "maplibre-gl-cog-layer-input";
    beforeIdInput.style.color = "#000";
    beforeIdInput.placeholder = "e.g. labels or water";
    beforeIdInput.value = this._options.beforeId || "";
    beforeIdInput.addEventListener("input", () => {
      this._options.beforeId = beforeIdInput.value || "";
    });
    beforeIdGroup.appendChild(beforeIdInput);
    panel.appendChild(beforeIdGroup);

    // Buttons — always show Add Layer
    const btns = document.createElement("div");
    btns.className = "maplibre-gl-cog-layer-buttons";

    const addBtn = document.createElement("button");
    addBtn.className =
      "maplibre-gl-cog-layer-btn maplibre-gl-cog-layer-btn--primary";
    addBtn.textContent = "Add Layer";
    addBtn.disabled = this._state.loading;
    addBtn.addEventListener("click", () => this._addLayer());
    btns.appendChild(addBtn);

    panel.appendChild(btns);

    // Status/error area
    if (this._state.loading) {
      this._appendStatus("Loading COG...", "info");
    } else if (this._state.error) {
      this._appendStatus(this._state.error, "error");
    } else if (this._state.status) {
      this._appendStatus(this._state.status, "success");
    }

    // Layer list
    if (this._cogLayers.size > 0) {
      const listContainer = document.createElement("div");
      listContainer.className = "maplibre-gl-cog-layer-list";

      const listHeader = document.createElement("div");
      listHeader.className = "maplibre-gl-cog-layer-list-header";
      listHeader.textContent = `Layers (${this._cogLayers.size})`;
      listContainer.appendChild(listHeader);

      for (const [layerId] of this._cogLayers) {
        const props = this._cogLayerPropsMap.get(layerId);
        if (!props) continue;

        const item = document.createElement("div");
        item.className = "maplibre-gl-cog-layer-list-item";

        const label = document.createElement("span");
        label.className = "maplibre-gl-cog-layer-list-label";
        // Use custom name if provided, otherwise extract filename from URL
        const url =
          (props._sourceUrl as string | undefined) ??
          (typeof props.geotiff === "string" ? props.geotiff : "");
        const customName = props._layerName as string | undefined;
        let displayName: string;
        if (customName) {
          displayName = customName;
        } else {
          try {
            const urlObj = new URL(url);
            displayName = urlObj.pathname.split("/").pop() || url;
          } catch {
            displayName = url;
          }
        }
        label.textContent = displayName;
        label.title = url;
        item.appendChild(label);

        const removeBtn = document.createElement("button");
        removeBtn.className = "maplibre-gl-cog-layer-list-remove";
        removeBtn.innerHTML = "&times;";
        removeBtn.title = "Remove layer";
        removeBtn.addEventListener("click", () => {
          this._removeLayer(layerId);
          this._render();
        });
        item.appendChild(removeBtn);

        listContainer.appendChild(item);
      }

      panel.appendChild(listContainer);
    }

    this._container.appendChild(panel);
    this._button = undefined;
  }

  private _createFormGroup(labelText: string, id: string): HTMLElement {
    const group = document.createElement("div");
    group.className = "maplibre-gl-cog-layer-form-group";
    const label = document.createElement("label");
    label.textContent = labelText;
    label.htmlFor = `cog-layer-${id}`;
    group.appendChild(label);
    return group;
  }

  private _appendStatus(
    message: string,
    type: "info" | "error" | "success",
  ): void {
    if (!this._panel) return;
    const status = document.createElement("div");
    status.className = `maplibre-gl-cog-layer-status maplibre-gl-cog-layer-status--${type}`;
    status.textContent = message;
    this._panel.appendChild(status);
  }

  private _updateColormapPreview(): void {
    const preview = document.getElementById("cog-colormap-preview");
    if (preview) {
      this._updateColormapPreviewElement(preview);
    }
  }

  private _updateColormapPreviewElement(element: HTMLElement): void {
    if (this._state.colormap === "none") {
      element.style.background = "linear-gradient(to right, #888, #888)";
      element.style.display = "none";
    } else {
      const stops = getColormap(this._state.colormap);
      const colors = stops.map((s) => s.color).join(", ");
      element.style.background = `linear-gradient(to right, ${colors})`;
      element.style.display = "block";
    }
  }

  private async _ensureOverlay(): Promise<void> {
    if (this._deckOverlay) return;
    if (!this._map) return;

    const { MapboxOverlay } = await import("@deck.gl/mapbox");
    // Only use interleaved mode if beforeId is specified (for layer ordering)
    // interleaved: false is much faster for opacity updates
    this._deckOverlay = new MapboxOverlay({
      interleaved: !!this._options.beforeId,
      layers: [],
    });
    (this._map as unknown as { addControl(c: IControl): void }).addControl(
      this._deckOverlay,
    );
  }

  private _setupClickHandler(): void {
    if (!this._map || this._mapClickHandler) return;
    const map = this._map;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this._mapClickHandler = (e: any) => {
      if (!this._state.pickable || this._cogLayers.size === 0) return;

      // Close existing popup
      if (this._activePopup) {
        this._activePopup.remove();
      }

      const { lngLat } = e;
      const layerIds = Array.from(this._cogLayers.keys());
      const props = this._cogLayerPropsMap.get(layerIds[0]);

      let html = '<div class="maplibre-gl-cog-layer-popup">';
      html += '<table class="maplibre-gl-cog-layer-popup-table">';
      html += `<tr><td><strong>Layers</strong></td><td>${layerIds.length} COG layer(s)</td></tr>`;
      html += `<tr><td><strong>Lng</strong></td><td>${lngLat.lng.toFixed(6)}</td></tr>`;
      html += `<tr><td><strong>Lat</strong></td><td>${lngLat.lat.toFixed(6)}</td></tr>`;
      if (props) {
        html += `<tr><td><strong>Rescale</strong></td><td>${props._rescaleMin} - ${props._rescaleMax}</td></tr>`;
        if (props._colormap && props._colormap !== "none") {
          html += `<tr><td><strong>Colormap</strong></td><td>${props._colormap}</td></tr>`;
        }
      }
      html += "</table>";
      html += "</div>";

      this._activePopup = new Popup({
        closeButton: true,
        maxWidth: "280px",
      })
        .setLngLat(lngLat)
        .setHTML(html)
        .addTo(map);

      // Ensure popup is above deck.gl canvas
      const popupEl = this._activePopup.getElement();
      if (popupEl) {
        popupEl.style.zIndex = "1000";
      }
    };
    map.on("click", this._mapClickHandler);
  }

  private _updatePickable(): void {
    if (!this._deckOverlay) return;
    // Update all COG layers with new pickable state
    for (const [, props] of this._cogLayerPropsMap) {
      props.pickable = this._state.pickable;
    }
    this._rebuildLayers();
  }

  private async _rebuildLayers(): Promise<void> {
    if (!this._deckOverlay) return;
    try {
      const { COGLayer } = await import("@developmentseed/deck.gl-geotiff");
      this._patchCOGLayerForFloat(COGLayer);
      this._patchCOGLayerForOpacity(COGLayer);

      const newLayers = [];
      for (const [layerId, props] of this._cogLayerPropsMap) {
        const newLayer = new COGLayer(props);
        this._cogLayers.set(layerId, newLayer);
        newLayers.push(newLayer);
      }
      this._deckOverlay.setProps({ layers: newLayers });
    } catch (err) {
      console.error("Failed to rebuild layers:", err);
    }
  }

  /**
   * Register common projections that may not be included by default.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async _registerCommonProjections(proj4Fn: any): Promise<void> {
    // Canadian projections
    proj4Fn.defs(
      "EPSG:3978",
      "+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +x_0=0 +y_0=0 +datum=NAD83 +units=m +no_defs +type=crs",
    );
    proj4Fn.defs(
      "EPSG:3979",
      "+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +x_0=0 +y_0=0 +ellps=GRS80 +towgs84=-0.991,1.9072,0.5129,-1.25033e-07,-4.6785e-08,-5.6529e-08,0 +units=m +no_defs +type=crs",
    );
  }

  /**
   * Build a geoKeysParser function using geotiff-geokeys-to-proj4.
   * This converts GeoTIFF geokeys to a ProjectionInfo object compatible
   * with @developmentseed/deck.gl-geotiff.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _buildGeoKeysParser(geoKeysToProj4: any): (
    geoKeys: Record<string, unknown>,
  ) => Promise<{
    def: string;
    parsed: Record<string, unknown>;
    coordinatesUnits: string;
  } | null> {
    // Pre-load proj4 and register common projections immediately
    let proj4Fn: unknown = null;
    import("proj4").then((module) => {
      proj4Fn = module.default || module;
      if (typeof proj4Fn === "function") {
        this._registerCommonProjections(proj4Fn);
      }
    });

    return async (geoKeys: Record<string, unknown>) => {
      try {
        const result = geoKeysToProj4.toProj4(geoKeys);

        if (result && result.proj4) {
          // Remove axis parameter which can cause issues with some projections
          // The axis=ne parameter indicates northing-easting order which can
          // confuse coordinate transformations
          let proj4Str = result.proj4 as string;
          proj4Str = proj4Str.replace(/\+axis=\w+\s*/g, "");

          // Dynamically import proj4 for parsing if not already loaded
          if (!proj4Fn) {
            const proj4Module = await import("proj4");
            proj4Fn = proj4Module.default || proj4Module;
            if (typeof proj4Fn === "function") {
              await this._registerCommonProjections(proj4Fn);
            }
          }
          let parsed: Record<string, unknown> = {};
          if (typeof proj4Fn === "function") {
            try {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (proj4Fn as any).defs("custom", proj4Str);
              parsed =
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                ((proj4Fn as any).defs("custom") as unknown as Record<
                  string,
                  unknown
                >) || {};
            } catch {
              // proj4 parsing error - continue with empty parsed
            }
          }
          return {
            def: proj4Str,
            parsed,
            coordinatesUnits: (result.coordinatesUnits as string) || "metre",
          };
        }
      } catch {
        // geoKeysParser error - return null
      }
      return null;
    };
  }

  /**
   * Monkey-patch COGLayer._parseGeoTIFF to handle floating-point GeoTIFFs.
   * The upstream library only supports unsigned integer data (SampleFormat: 1).
   * This patch catches the "non-unsigned integers not yet supported" error and
   * re-implements the parsing with a float-compatible render pipeline.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _patchCOGLayerForFloat(COGLayerClass: any): void {
    // Guard: only patch once
    if (COGLayerClass.__floatPatched) return;
    COGLayerClass.__floatPatched = true;

    const originalParseGeoTIFF = COGLayerClass.prototype._parseGeoTIFF;

    COGLayerClass.prototype._parseGeoTIFF = async function () {
      try {
        await originalParseGeoTIFF.call(this);

        // Uint path: inject user-specified nodata filtering after successful parse
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const userNodata = (this as any).props._nodata;
        if (
          userNodata !== undefined &&
          userNodata !== null &&
          !isNaN(userNodata)
        ) {
          const { FilterNoDataVal } =
            await import("@developmentseed/deck.gl-raster/gpu-modules");
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const origRenderTile = (this as any).state.defaultRenderTile;
          if (typeof origRenderTile === "function") {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const wrappedRenderTile = (tileData: any) => {
              return updateRenderPipeline(
                origRenderTile(tileData),
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (pipeline: any[]) => {
                  // Remove any existing FilterNoDataVal entries
                  const filtered = pipeline.filter(
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    (step: any) => step.module !== FilterNoDataVal,
                  );
                  // Insert FilterNoDataVal after CreateTexture (index 1)
                  filtered.splice(1, 0, {
                    module: FilterNoDataVal,
                    props: { value: userNodata },
                  });
                  return filtered;
                },
              );
            };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (this as any).setState({ defaultRenderTile: wrappedRenderTile });
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!msg.includes("non-unsigned integers not yet supported")) {
          throw err;
        }

        const { parseCOGTileMatrixSet, inferTextureFormat } = (await import(
          "@developmentseed/deck.gl-geotiff"
        )) as any;
        if (
          typeof parseCOGTileMatrixSet !== "function" ||
          typeof inferTextureFormat !== "function"
        ) {
          throw err;
        }

        // Float fallback: re-do the GeoTIFF parsing with a custom pipeline.
        // We use the public exports from the library plus direct `geotiff`.
        const { fromUrl } = await import("geotiff");
        const { CreateTexture, FilterNoDataVal, MaskTexture } =
          await import("@developmentseed/deck.gl-raster/gpu-modules");
        const proj4Module = await import("proj4");
        const proj4Fn = proj4Module.default || proj4Module;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const geotiffInput = (this as any).props.geotiff;
        const geotiff =
          typeof geotiffInput === "string"
            ? await fromUrl(geotiffInput)
            : geotiffInput;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const geoKeysParser = (this as any).props.geoKeysParser;
        const metadata = await parseCOGTileMatrixSet(geotiff, geoKeysParser);

        const image = await geotiff.getImage();
        const imageCount = await geotiff.getImageCount();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const images: any[] = [];
        for (let i = 0; i < imageCount; i++) {
          images.push(await geotiff.getImage(i));
        }

        const sourceProjection = await geoKeysParser(image.getGeoKeys());
        if (!sourceProjection) {
          throw new Error(
            "Could not determine source projection from GeoTIFF geo keys",
          );
        }
        const converter = proj4Fn(sourceProjection.def, "EPSG:4326");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const forwardReproject = (x: number, y: number) =>
          converter.forward([x, y], false as any);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const inverseReproject = (x: number, y: number) =>
          converter.inverse([x, y], false as any);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((this as any).props.onGeoTIFFLoad) {
          // Compute geographic bounds for fitBounds callback
          const bbox = image.getBoundingBox();
          const corners = [
            converter.forward([bbox[0], bbox[1]]),
            converter.forward([bbox[2], bbox[1]]),
            converter.forward([bbox[2], bbox[3]]),
            converter.forward([bbox[0], bbox[3]]),
          ];
          const lons = corners.map((c: number[]) => c[0]);
          const lats = corners.map((c: number[]) => c[1]);
          const geographicBounds = {
            west: Math.min(...lons),
            south: Math.min(...lats),
            east: Math.max(...lons),
            north: Math.max(...lats),
          };
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (this as any).props.onGeoTIFFLoad(geotiff, {
            projection: sourceProjection,
            geographicBounds,
          });
        }

        // Build float-compatible getTileData and renderTile
        const ifd = image.getFileDirectory();
        const { BitsPerSample, SampleFormat, SamplesPerPixel, GDAL_NODATA } =
          ifd;

        // Parse GDAL_NODATA tag (inline, since it's not publicly exported)
        let noDataVal: number | null = null;
        if (GDAL_NODATA) {
          const ndStr =
            GDAL_NODATA[GDAL_NODATA.length - 1] === "\x00"
              ? GDAL_NODATA.slice(0, -1)
              : GDAL_NODATA;
          if (ndStr.length > 0) noDataVal = parseFloat(ndStr);
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const self = this as any;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const defaultGetTileData = async (geotiffImage: any, options: any) => {
          const { device } = options;
          const rasterData = await geotiffImage.readRasters({
            ...options,
            interleave: true,
          });

          let data = rasterData;
          let numSamples = SamplesPerPixel;

          const effectiveNodata = isDefinedNodata(self.props._nodata)
            ? self.props._nodata
            : noDataVal;
          const invalidMask = buildInvalidFloatMask(
            data,
            numSamples,
            isDefinedNodata(effectiveNodata) ? effectiveNodata : undefined,
          );
          sanitizeMaskedFloatData(data, invalidMask, numSamples);

          // WebGL2 has no RGB-only float format; expand 3-band to RGBA
          if (SamplesPerPixel === 3) {
            const pixelCount = rasterData.width * rasterData.height;
            const rgba = new Float32Array(pixelCount * 4);
            for (let i = 0; i < pixelCount; i++) {
              rgba[i * 4] = rasterData[i * 3];
              rgba[i * 4 + 1] = rasterData[i * 3 + 1];
              rgba[i * 4 + 2] = rasterData[i * 3 + 2];
              rgba[i * 4 + 3] = 1.0;
            }
            data = rgba;
            // Preserve dimensions for texture creation
            (data as { width?: number; height?: number }).width =
              rasterData.width;
            (data as { width?: number; height?: number }).height =
              rasterData.height;
            numSamples = 4;
          }

          const textureFormat = inferTextureFormat(
            numSamples,
            BitsPerSample,
            SampleFormat,
          );
          const tex = device.createTexture({
            data,
            format: textureFormat,
            width: rasterData.width,
            height: rasterData.height,
            sampler: { magFilter: "nearest", minFilter: "nearest" },
          });

          let maskTexture;
          if (invalidMask) {
            maskTexture = device.createTexture({
              data: invalidMask,
              format: "r8unorm",
              width: rasterData.width,
              height: rasterData.height,
              sampler: { magFilter: "nearest", minFilter: "nearest" },
            });
          }

          return {
            texture: tex,
            height: rasterData.height,
            mask: maskTexture,
            width: rasterData.width,
          };
        };

        // Cache colormap texture to avoid recreating per tile
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let cachedCmapName: string | null = null;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let cachedCmapTexture: any = null;

        const { Colormap } =
          await import("@developmentseed/deck.gl-raster/gpu-modules");

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const defaultRenderTile = (tileData: any) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const pipeline: any[] = [
            {
              module: CreateTexture,
              props: { textureName: tileData.texture },
            },
          ];

          if (tileData.mask) {
            pipeline.push({
              module: MaskTexture,
              props: { maskTexture: tileData.mask },
            });
          }

          // Filter nodata pixels: prefer user-specified nodata over GDAL_NODATA
          const effectiveNodata =
            self.props._nodata !== undefined &&
            self.props._nodata !== null &&
            !isNaN(self.props._nodata)
              ? self.props._nodata
              : noDataVal;
          if (isDefinedNodata(effectiveNodata) && !Number.isNaN(effectiveNodata)) {
            pipeline.push({
              module: FilterNoDataVal,
              props: { value: effectiveNodata },
            });
          }

          // Rescale float values to [0,1] for visualization
          const rescaleMin = self.props._rescaleMin ?? 0;
          const rescaleMax = self.props._rescaleMax ?? 255;
          pipeline.push({
            module: RescaleFloat,
            props: {
              minVal: rescaleMin,
              maxVal: rescaleMax,
              isSingleBand: SamplesPerPixel === 1 ? 1.0 : 0.0,
            },
          });

          // Apply colormap if selected
          const cmapName = self.props._colormap;
          if (cmapName && cmapName !== "none") {
            if (cmapName !== cachedCmapName) {
              cachedCmapTexture = createColormapTexture(
                self.context.device,
                cmapName,
              );
              cachedCmapName = cmapName;
            }
            pipeline.push({
              module: Colormap,
              props: { colormapTexture: cachedCmapTexture },
            });
          }

          return { renderPipeline: pipeline };
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (this as any).setState({
          metadata,
          forwardReproject,
          inverseReproject,
          images,
          defaultGetTileData,
          defaultRenderTile,
        });
      }
    };
  }

  /**
   * Monkey-patch COGLayer._renderSubLayers to propagate opacity to sublayers.
   * The upstream COGLayer doesn't pass opacity to its RasterLayer/PathLayer
   * sublayers, so opacity changes have no visual effect without this patch.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _patchCOGLayerForOpacity(COGLayerClass: any): void {
    if (COGLayerClass.__opacityPatched) return;
    COGLayerClass.__opacityPatched = true;

    const originalRenderSubLayers = COGLayerClass.prototype._renderSubLayers;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    COGLayerClass.prototype._renderSubLayers = function (...args: any[]) {
      const layers = originalRenderSubLayers.apply(this, args);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const opacity = (this as any).props.opacity;
      if (opacity === undefined || opacity === null) return layers;
      return applyOpacity(layers, Math.max(0, Math.min(1, opacity)));
    };
  }

  private async _createFloatCogLayerProps(
    url: string,
  ): Promise<Record<string, unknown> | null> {
    const { GeoTIFF } = await import("@developmentseed/geotiff");
    const geotiff = await GeoTIFF.fromUrl(url);
    if (isUnsignedCog(geotiff.cachedTags.sampleFormat)) {
      // Reuse the already-opened GeoTIFF so COGLayer's default render path
      // doesn't re-fetch and re-parse the same URL for the common unsigned case.
      return { geotiff };
    }

    // deck.gl-geotiff 0.8 replaced the `texture` namespace with named exports.
    const { inferTextureFormat } = await import(
      "@developmentseed/deck.gl-geotiff"
    );
    const { CreateTexture, FilterNoDataVal, MaskTexture, Colormap } =
      await import("@developmentseed/deck.gl-raster/gpu-modules");
    const colormap = this._state.colormap;
    const nodata = this._state.nodata;
    const rescaleMax = this._state.rescaleMax;
    const rescaleMin = this._state.rescaleMin;

    const getTileData = async (image: any, options: any) => {
      const { device, pool, signal, x, y } = options;
      const tile = await image.fetchTile(x, y, {
        boundless: false,
        pool,
        signal,
      });
      const { array } = tile;
      if (array.layout === "band-separate") {
        throw new Error("Band-separate images are not yet implemented.");
      }

      const tags = image.cachedTags;
      let data = array.data;
      let samplesPerPixel = tags.samplesPerPixel;
      let bitsPerSample = tags.bitsPerSample;
      let sampleFormat = tags.sampleFormat;
      const effectiveNodata = isDefinedNodata(nodata) ? nodata : tags.nodata;

      if (data instanceof Float64Array) {
        data = new Float32Array(data);
        bitsPerSample = Array.from({ length: samplesPerPixel }, () => 32);
      }

      const invalidMask = buildInvalidFloatMask(
        data,
        samplesPerPixel,
        isDefinedNodata(effectiveNodata) ? effectiveNodata : undefined,
      );
      sanitizeMaskedFloatData(data, invalidMask, samplesPerPixel);

      if (samplesPerPixel === 3) {
        const pixelCount = array.width * array.height;
        const rgba = new Float32Array(pixelCount * 4);
        for (let i = 0; i < pixelCount; i++) {
          rgba[i * 4] = data[i * 3];
          rgba[i * 4 + 1] = data[i * 3 + 1];
          rgba[i * 4 + 2] = data[i * 3 + 2];
          rgba[i * 4 + 3] = 1;
        }
        data = rgba;
        samplesPerPixel = 4;
        bitsPerSample = [32, 32, 32, 32];
        sampleFormat = [3, 3, 3, 3];
      }

      const textureFormat = inferTextureFormat(
        samplesPerPixel,
        bitsPerSample,
        sampleFormat,
      );
      let byteLength = data.byteLength;
      const rasterTexture = device.createTexture({
        data,
        format: textureFormat,
        width: array.width,
        height: array.height,
        sampler: {
          magFilter: "nearest",
          minFilter: "nearest",
        },
      });

      let maskTexture;
      const mergedMask = mergeMasks(array.mask, invalidMask);
      if (mergedMask) {
        maskTexture = device.createTexture({
          data: mergedMask,
          format: "r8unorm",
          width: array.width,
          height: array.height,
          sampler: {
            magFilter: "nearest",
            minFilter: "nearest",
          },
        });
        byteLength += mergedMask.byteLength;
      }

      return {
        byteLength,
        device,
        height: array.height,
        mask: maskTexture,
        nodata: effectiveNodata,
        samplesPerPixel,
        texture: rasterTexture,
        width: array.width,
      };
    };

    let cachedColormapName: string | null = null;
    let cachedColormapTexture: unknown = null;

    const renderTile = (tileData: any) => {
      const pipeline: any[] = [
        {
          module: CreateTexture,
          props: { textureName: tileData.texture },
        },
      ];

      if (tileData.mask) {
        pipeline.push({
          module: MaskTexture,
          props: { maskTexture: tileData.mask },
        });
      }

      const effectiveNodata = tileData.nodata;
      if (isDefinedNodata(effectiveNodata) && !Number.isNaN(effectiveNodata)) {
        pipeline.push({
          module: FilterNoDataVal,
          props: { value: effectiveNodata },
        });
      }

      pipeline.push({
        module: RescaleFloat,
        props: {
          minVal: rescaleMin,
          maxVal: rescaleMax,
          isSingleBand: tileData.samplesPerPixel === 1 ? 1 : 0,
        },
      });

      if (colormap && colormap !== "none") {
        if (cachedColormapName !== colormap) {
          cachedColormapTexture = createColormapTexture(
            tileData.device,
            colormap,
          );
          cachedColormapName = colormap;
        }
        pipeline.push({
          module: Colormap,
          props: { colormapTexture: cachedColormapTexture },
        });
      }

      return { renderPipeline: pipeline };
    };

    return {
      geotiff,
      getTileData,
      renderTile,
    };
  }

  private async _addLayer(): Promise<void> {
    if (!this._map || !this._state.url) {
      this._state.error = "Please enter a COG URL.";
      this._render();
      return;
    }

    this._state.loading = true;
    this._state.error = null;
    this._state.status = null;
    this._render();

    try {
      await this._ensureOverlay();

      const { COGLayer } = await import("@developmentseed/deck.gl-geotiff");

      // Patch COGLayer to support floating-point GeoTIFFs and opacity
      this._patchCOGLayerForFloat(COGLayer);
      this._patchCOGLayerForOpacity(COGLayer);

      const map = this._map;
      const floatCogLayerProps = await this._createFloatCogLayerProps(
        this._state.url,
      );

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const layerProps: Record<string, any> = {
        geotiff: this._state.url,
        _sourceUrl: this._state.url,
        opacity: this._state.layerOpacity,
        pickable: this._state.pickable,
        _rescaleMin: this._state.rescaleMin,
        _rescaleMax: this._state.rescaleMax,
        _colormap: this._state.colormap,
        _nodata: this._state.nodata,
        ...(floatCogLayerProps ?? {}),
        // Add beforeId for layer ordering (only if specified and layer exists)
        ...(() => {
          if (this._options.beforeId) {
            if (map.getLayer(this._options.beforeId)) {
              return { beforeId: this._options.beforeId };
            } else {
              console.warn(
                `[CogLayerControl] beforeId "${this._options.beforeId}" not found in map layers, adding layer on top`,
              );
            }
          }
          return {};
        })(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onGeoTIFFLoad: (_geotiff: any, options: any) => {
          try {
            if (options && options.geographicBounds) {
              const { west, south, east, north } = options.geographicBounds;
              map.fitBounds(
                [
                  [west, south],
                  [east, north],
                ],
                { padding: 50, duration: 1000 },
              );
            }
          } catch {
            // ignore bounds fitting errors
          }
        },
      };

      // Try to use geotiff-geokeys-to-proj4 for better projection support
      try {
        const geokeysModule = await import("geotiff-geokeys-to-proj4");
        const geoKeysToProj4 = geokeysModule.default || geokeysModule;
        if (geoKeysToProj4 && typeof geoKeysToProj4.toProj4 === "function") {
          layerProps.geoKeysParser = this._buildGeoKeysParser(geoKeysToProj4);
        }
      } catch {
        // geotiff-geokeys-to-proj4 not available, use default parser
      }

      // Generate unique layer ID
      const layerId = `cog-layer-${this._layerCounter++}`;
      layerProps.id = layerId;
      // Store custom layer name if provided
      const customName = this._state.layerName?.trim();
      if (customName) {
        layerProps._layerName = customName;
      }

      this._cogLayerPropsMap.set(layerId, layerProps);
      const newLayer = new COGLayer(layerProps);
      this._cogLayers.set(layerId, newLayer);
      this._deckOverlay.setProps({
        layers: Array.from(this._cogLayers.values()),
      });

      this._state.hasLayer = this._cogLayers.size > 0;
      this._state.layerCount = this._cogLayers.size;
      this._state.layers = this._buildLayerInfoList();
      this._state.loading = false;
      this._state.status = "COG layer added successfully.";
      this._state.layerName = "";
      this._render();
      this._emit("layeradd", { url: this._state.url, layerId });
    } catch (err) {
      this._state.loading = false;
      this._state.error = `Failed to load COG: ${err instanceof Error ? err.message : String(err)}`;
      this._render();
      this._emit("error", { error: this._state.error });
    }
  }

  private _removeLayer(id?: string): void {
    if (id) {
      // Remove a specific layer
      this._cogLayers.delete(id);
      this._cogLayerPropsMap.delete(id);
      if (this._deckOverlay) {
        this._deckOverlay.setProps({
          layers: Array.from(this._cogLayers.values()),
        });
      }
      this._state.hasLayer = this._cogLayers.size > 0;
      this._state.layerCount = this._cogLayers.size;
      this._state.layers = this._buildLayerInfoList();
      this._state.status = null;
      this._state.error = null;
      this._emit("layerremove", { layerId: id });
    } else {
      // Remove all layers (cleanup)
      if (this._deckOverlay) {
        this._deckOverlay.setProps({ layers: [] });
      }
      this._cogLayers.clear();
      this._cogLayerPropsMap.clear();
      this._state.hasLayer = false;
      this._state.layerCount = 0;
      this._state.layers = [];
      this._state.status = null;
      this._state.error = null;
      this._emit("layerremove");
    }
  }

  private _updateOpacity(): void {
    if (!this._deckOverlay || this._cogLayers.size === 0) return;
    const opacity = this._state.layerOpacity;
    // deck.gl layers are immutable; clone each with the new opacity
    for (const [id, layer] of this._cogLayers) {
      if (typeof layer.clone === "function") {
        this._cogLayers.set(id, layer.clone({ opacity }));
      }
    }
    this._deckOverlay.setProps({
      layers: Array.from(this._cogLayers.values()),
    });
    if (this._map) {
      this._map.triggerRepaint();
    }
  }

  private _buildLayerInfoList(): CogLayerInfo[] {
    const list: CogLayerInfo[] = [];
    for (const [layerId, props] of this._cogLayerPropsMap) {
      list.push({
        id: layerId,
        name: (props._layerName as string) || undefined,
        url:
          (props._sourceUrl as string | undefined) ??
          (typeof props.geotiff === "string" ? props.geotiff : ""),
        bands: "1", // bands are baked into COGLayer at creation
        colormap: (props._colormap as ColormapName | "none") || "none",
        rescaleMin: (props._rescaleMin as number) ?? 0,
        rescaleMax: (props._rescaleMax as number) ?? 255,
        nodata: props._nodata as number | undefined,
        opacity: (props.opacity as number) ?? 1,
      });
    }
    return list;
  }
}
