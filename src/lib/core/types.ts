import type { IControl, Map } from "maplibre-gl";
import type { StreetViewControlOptions } from "maplibre-gl-streetview";
import type { MaplibreSampleDataset } from "./sampleDropdown";

export type { MaplibreSampleDataset } from "./sampleDropdown";

/**
 * Position options for legend controls.
 */
export type ControlPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

/**
 * Orientation for colorbar display.
 */
export type ColorbarOrientation = "horizontal" | "vertical";

/**
 * Direction in which multiple colorbars sharing the same corner are stacked.
 *
 * This is independent of {@link ColorbarOrientation}, which controls the
 * shape of an individual gradient bar. `"vertical"` stacks colorbars in a
 * column (the default), `"horizontal"` lays them out in a row.
 */
export type ColorbarStackOrientation = "horizontal" | "vertical";

/**
 * Built-in colormap names (matplotlib-compatible).
 */
export type ColormapName =
  // Sequential
  | "viridis"
  | "plasma"
  | "inferno"
  | "magma"
  | "cividis"
  // Diverging
  | "coolwarm"
  | "bwr"
  | "seismic"
  | "RdBu"
  | "RdYlBu"
  | "RdYlGn"
  | "spectral"
  // Miscellaneous
  | "jet"
  | "rainbow"
  | "turbo"
  | "terrain"
  | "ocean"
  | "hot"
  | "cool"
  | "gray"
  | "bone";

/**
 * Color stop definition for custom gradients.
 */
export interface ColorStop {
  /** Position from 0 to 1. */
  position: number;
  /** CSS color string (hex, rgb, rgba, hsl). */
  color: string;
}

/**
 * Tick mark configuration for colorbar.
 */
export interface TickConfig {
  /** Values at which to display ticks. */
  values?: number[];
  /** Number of auto-generated ticks (ignored if values provided). */
  count?: number;
  /** Format function for tick labels. */
  format?: (value: number) => string;
  /** Tick mark length in pixels. */
  length?: number;
}

/**
 * Options for configuring a single colorbar entry.
 */
export interface ColorbarItemOptions {
  /** Colormap name or custom color array. */
  colormap?: ColormapName | string[];
  /** Custom color stops for fine-grained control. */
  colorStops?: ColorStop[];
  /** Minimum value for the colorbar. */
  vmin?: number;
  /** Maximum value for the colorbar. */
  vmax?: number;
  /** Title/label displayed above or beside the colorbar. */
  label?: string;
  /** Units to display after values. */
  units?: string;
  /** Orientation of the colorbar. */
  orientation?: ColorbarOrientation;
  /** Width in pixels (for vertical) or height (for horizontal) of the gradient bar. */
  barThickness?: number;
  /** Length of the colorbar in pixels. */
  barLength?: number;
  /** Tick configuration. */
  ticks?: TickConfig;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the colorbar is initially visible. */
  visible?: boolean;
  /** Opacity of the colorbar container (0-1). */
  opacity?: number;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Font size for labels in pixels. */
  fontSize?: number;
  /** Font color for labels. */
  fontColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Padding inside the container. */
  padding?: number;
  /** Minimum zoom level at which the colorbar is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the colorbar is visible. */
  maxzoom?: number;
}

/**
 * Options for configuring the Colorbar control.
 */
export interface ColorbarOptions extends ColorbarItemOptions {
  /** Position on the map. */
  position?: ControlPosition;
  /** Multiple colorbar entries to display in this control. */
  colorbars?: ColorbarItemOptions[];
  /**
   * Direction in which multiple colorbar entries are stacked within the
   * control. Default: `"vertical"`.
   */
  stackOrientation?: ColorbarStackOrientation;
}

/**
 * Internal state of a single colorbar entry.
 */
export interface ColorbarItemState {
  /** Whether the colorbar is visible. */
  visible: boolean;
  /** Current vmin value. */
  vmin: number;
  /** Current vmax value. */
  vmax: number;
  /** Current colormap. */
  colormap: ColormapName | string[];
}

/**
 * Internal state of the Colorbar control.
 */
export interface ColorbarState extends ColorbarItemState {
  /** State for all rendered colorbar entries. */
  colorbars?: ColorbarItemState[];
}

/**
 * Props for the React Colorbar wrapper component.
 */
export interface ColorbarReactProps extends ColorbarOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when state changes. */
  onStateChange?: (state: ColorbarState) => void;
}

/**
 * Legend item definition.
 */
export interface LegendItem {
  /** Display label for the legend item. */
  label: string;
  /** Color for the swatch (CSS color string). */
  color: string;
  /** Optional outline/stroke color. */
  strokeColor?: string;
  /** Shape of the swatch. */
  shape?: "square" | "circle" | "line";
  /** Optional icon URL to display instead of color swatch. */
  icon?: string;
}

/**
 * Options for configuring a single legend entry.
 */
export interface LegendItemOptions {
  /** Legend title. */
  title?: string;
  /** Legend items to display. */
  items?: LegendItem[];
  /** Custom CSS class name. */
  className?: string;
  /** Whether the legend is initially visible. */
  visible?: boolean;
  /** Whether the legend is collapsible. */
  collapsible?: boolean;
  /** Whether the legend starts collapsed. */
  collapsed?: boolean;
  /** Width of the legend panel in pixels. */
  width?: number;
  /** Maximum height before scrolling. */
  maxHeight?: number;
  /** Opacity of the legend container (0-1). */
  opacity?: number;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Font size for labels in pixels. */
  fontSize?: number;
  /** Font color for labels. */
  fontColor?: string;
  /** Size of color swatches in pixels. */
  swatchSize?: number;
  /** Border radius for container. */
  borderRadius?: number;
  /** Padding inside the container. */
  padding?: number;
  /** Minimum zoom level at which the legend is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the legend is visible. */
  maxzoom?: number;
}

/**
 * Options for configuring the Legend control.
 */
export interface LegendOptions extends LegendItemOptions {
  /** Position on the map. */
  position?: ControlPosition;
  /** Multiple legend entries to display in this control. */
  legends?: LegendItemOptions[];
}

/**
 * Internal state of a single legend entry.
 */
export interface LegendItemState {
  /** Whether the legend is visible. */
  visible: boolean;
  /** Whether the legend is collapsed. */
  collapsed: boolean;
  /** Current legend items. */
  items: LegendItem[];
}

/**
 * Internal state of the Legend control.
 */
export interface LegendState extends LegendItemState {
  /** State for all rendered legend entries. */
  legends?: LegendItemState[];
}

/**
 * Props for the React Legend wrapper component.
 */
export interface LegendReactProps extends LegendOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when state changes. */
  onStateChange?: (state: LegendState) => void;
}

/**
 * Options for configuring a single HtmlControl entry.
 */
export interface HtmlControlItemOptions {
  /** HTML content string. */
  html?: string;
  /** Or provide an element directly. */
  element?: HTMLElement;
  /** Title for the control header (shown when collapsible). */
  title?: string;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. */
  visible?: boolean;
  /** Whether the control is collapsible. */
  collapsible?: boolean;
  /** Whether the control starts collapsed. */
  collapsed?: boolean;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Padding inside the container in pixels. */
  padding?: number;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Maximum width of the container. */
  maxWidth?: number;
  /** Maximum height of the container. */
  maxHeight?: number;
  /** Font size for labels in pixels. */
  fontSize?: number;
  /** Font color for labels. */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Options for configuring the HtmlControl.
 */
export interface HtmlControlOptions extends HtmlControlItemOptions {
  /** Position on the map. */
  position?: ControlPosition;
  /** Multiple HTML entries to display in this control. */
  htmls?: HtmlControlItemOptions[];
}

/**
 * Internal state of a single HtmlControl entry.
 */
export interface HtmlControlItemState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the control is collapsed. */
  collapsed: boolean;
  /** Current HTML content. */
  html: string;
}

/**
 * Internal state of the HtmlControl.
 */
export interface HtmlControlState extends HtmlControlItemState {
  /** State for all rendered HTML entries. */
  htmls?: HtmlControlItemState[];
}

/**
 * Props for the React HtmlControl wrapper component.
 */
export interface HtmlControlReactProps extends HtmlControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when state changes. */
  onStateChange?: (state: HtmlControlState) => void;
}

/**
 * Event types emitted by legend/colorbar controls.
 */
export type ComponentEvent = "show" | "hide" | "update" | "collapse" | "expand";

/**
 * Event handler function type.
 */
export type ComponentEventHandler<T> = (event: {
  type: ComponentEvent;
  state: T;
}) => void;

/**
 * Colormap definition with color stops.
 */
export interface ColormapDefinition {
  /** Name of the colormap. */
  name: string;
  /** Array of color stops from 0 to 1. */
  colors: ColorStop[];
}

/**
 * Display mode for the basemap control.
 */
export type BasemapDisplayMode = "dropdown" | "gallery" | "list";

/**
 * Basemap item definition.
 */
export interface BasemapItem {
  /** Unique identifier for the basemap. */
  id: string;
  /** Display name. */
  name: string;
  /** Optional group/category for organization. */
  group?: string;
  /** Tile URL template for XYZ sources (with {z}, {x}, {y} placeholders). */
  url?: string;
  /** MapLibre style URL for vector styles. */
  style?: string;
  /** Attribution text. */
  attribution?: string;
  /** Optional thumbnail URL for preview. */
  thumbnail?: string;
  /** Maximum zoom level. */
  maxZoom?: number;
  /** Minimum zoom level. */
  minZoom?: number;
  /** Whether this basemap requires an API key. */
  requiresApiKey?: boolean;
  /** API key if required. */
  apiKey?: string;
  /** Variant name for URL template (e.g., 'light_all' for CartoDB). */
  variant?: string;
  /** File extension for URL template (e.g., 'png', 'jpg'). */
  ext?: string;
}

/**
 * Options for configuring the BasemapControl.
 */
export interface BasemapControlOptions {
  /** Array of basemap items to display. */
  basemaps?: BasemapItem[];
  /** URL to fetch providers.json from xyzservices. Defaults to xyzservices URL. */
  providersUrl?: string;
  /** Initial/default basemap ID. */
  defaultBasemap?: string;
  /** Position on the map. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. */
  visible?: boolean;
  /** Whether the control is collapsible. */
  collapsible?: boolean;
  /** Whether the control starts collapsed. */
  collapsed?: boolean;
  /** UI display mode: 'dropdown', 'gallery', or 'list'. */
  displayMode?: BasemapDisplayMode;
  /** Whether to show search/filter input. */
  showSearch?: boolean;
  /** Filter providers by group names (only include these groups). */
  filterGroups?: string[];
  /** Exclude specific provider groups. */
  excludeGroups?: string[];
  /** Exclude broken providers (status: "broken"). Default: true. */
  excludeBroken?: boolean;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Padding inside the container in pixels. */
  padding?: number;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Maximum width of the container. */
  maxWidth?: number;
  /** Maximum height of the container. */
  maxHeight?: number;
  /** Font size for labels in pixels. */
  fontSize?: number;
  /** Font color for labels. */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
  /** Layer ID to insert the basemap layer before (for layer ordering). */
  beforeId?: string;
  /** Whether to place basemap below labels (before first symbol layer). Default: false. */
  belowLabels?: boolean;
}

/**
 * Internal state of the BasemapControl.
 */
export interface BasemapControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the control is collapsed. */
  collapsed: boolean;
  /** Currently selected basemap ID. */
  selectedBasemap: string | null;
  /** Search/filter text. */
  searchText: string;
  /** Loading state for async operations. */
  loading: boolean;
  /** Error message if any. */
  error: string | null;
  /** Whether basemap is placed below labels. */
  belowLabels: boolean;
}

/**
 * Props for the React BasemapControl wrapper component.
 */
export interface BasemapControlReactProps extends BasemapControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when basemap changes. */
  onBasemapChange?: (basemap: BasemapItem) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: BasemapControlState) => void;
}

/**
 * Basemap-specific event types.
 */
export type BasemapEvent = ComponentEvent | "basemapchange";

/**
 * Terrain encoding format.
 */
export type TerrainEncoding = "terrarium" | "mapbox";

/**
 * Options for configuring the TerrainControl.
 */
export interface TerrainControlOptions {
  /** Terrain tile source URL template. Defaults to AWS Terrarium tiles. */
  sourceUrl?: string;
  /** Terrain encoding format. Default: 'terrarium'. */
  encoding?: TerrainEncoding;
  /** Vertical exaggeration factor for terrain. Default: 1.0. */
  exaggeration?: number;
  /** Whether terrain is enabled by default. Default: false. */
  enabled?: boolean;
  /** Whether to add hillshade layer for better visualization. Default: true. */
  hillshade?: boolean;
  /** Hillshade exaggeration factor (0-1). Default: 0.5. */
  hillshadeExaggeration?: number;
  /** Minimum source zoom level for terrain tiles. Default: 0. */
  sourceMinzoom?: number;
  /** Maximum source zoom level for terrain tiles. Default: 15. */
  sourceMaxzoom?: number;
  /** Tile size for raster-dem source. Default: 256. */
  tileSize?: number;
  /** Position on the map. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Background color of the control button. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the TerrainControl.
 */
export interface TerrainControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether terrain is currently enabled. */
  enabled: boolean;
  /** Current exaggeration value. */
  exaggeration: number;
  /** Whether hillshade is enabled. */
  hillshade: boolean;
}

/**
 * Props for the React TerrainControl wrapper component.
 */
export interface TerrainControlReactProps extends TerrainControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when terrain is toggled. */
  onTerrainChange?: (enabled: boolean) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: TerrainControlState) => void;
}

/**
 * Terrain-specific event types.
 */
export type TerrainEvent = ComponentEvent | "terrainchange";

/**
 * Terrain event handler function type.
 */
export type TerrainEventHandler = (event: {
  type: TerrainEvent;
  state: TerrainControlState;
}) => void;

/**
 * Search result item from geocoding service.
 */
export interface SearchResult {
  /** Unique identifier for the result. */
  id: string;
  /** Display name of the place. */
  name: string;
  /** Full display name with address details. */
  displayName: string;
  /** Longitude coordinate. */
  lng: number;
  /** Latitude coordinate. */
  lat: number;
  /** Bounding box [west, south, east, north]. */
  bbox?: [number, number, number, number];
  /** Type of place (city, street, etc.). */
  type?: string;
  /** Importance/relevance score. */
  importance?: number;
}

/**
 * Options for configuring the SearchControl.
 */
export interface SearchControlOptions {
  /** Position on the map. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the control starts collapsed (icon only). Default: true. */
  collapsed?: boolean;
  /** Placeholder text for the search input. Default: 'Search places...'. */
  placeholder?: string;
  /** Geocoding service URL. Defaults to Nominatim. */
  geocoderUrl?: string;
  /** Maximum number of results to display. Default: 5. */
  maxResults?: number;
  /** Debounce delay in ms for search requests. Default: 300. */
  debounceMs?: number;
  /** Zoom level to fly to when selecting a result. Default: 14. */
  flyToZoom?: number;
  /** Whether to add a marker at the selected location. Default: true. */
  showMarker?: boolean;
  /** Color for the result marker. Default: '#4264fb'. */
  markerColor?: string;
  /** Whether to collapse after selecting a result. Default: true. */
  collapseOnSelect?: boolean;
  /** Whether to clear results after selecting. Default: true. */
  clearOnSelect?: boolean;
  /** Custom geocoder function (overrides geocoderUrl). */
  geocoder?: (query: string) => Promise<SearchResult[]>;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Width of the expanded search panel. Default: 280. */
  width?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the SearchControl.
 */
export interface SearchControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the control is collapsed. */
  collapsed: boolean;
  /** Current search query. */
  query: string;
  /** Current search results. */
  results: SearchResult[];
  /** Whether a search is in progress. */
  loading: boolean;
  /** Selected result. */
  selectedResult: SearchResult | null;
  /** Error message if any. */
  error: string | null;
}

/**
 * Props for the React SearchControl wrapper component.
 */
export interface SearchControlReactProps extends SearchControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when a search result is selected. */
  onResultSelect?: (result: SearchResult) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: SearchControlState) => void;
}

/**
 * Search-specific event types.
 */
export type SearchEvent = ComponentEvent | "resultselect" | "search" | "clear";

/**
 * Search event handler function type.
 */
export type SearchEventHandler = (event: {
  type: SearchEvent;
  state: SearchControlState;
  result?: SearchResult;
}) => void;

/**
 * Supported vector file formats.
 *
 * DuckDB's spatial extension uses GDAL under the hood, enabling support
 * for many common geospatial formats via ST_Read().
 */
export type VectorFormat =
  | "geojson"
  | "shapefile"
  | "geopackage"
  | "geoparquet"
  | "kml"
  | "kmz"
  | "gpx"
  | "flatgeobuf"
  | "gml"
  | "topojson"
  | "csv"
  | "xlsx"
  | "dxf"
  | "unknown";

/**
 * Progress information for file conversion operations.
 */
export interface ConversionProgress {
  /** Current stage of the conversion. */
  stage: "loading" | "initializing" | "converting" | "complete" | "error";
  /** Progress percentage (0-100). */
  percent?: number;
  /** Human-readable progress message. */
  message?: string;
}

/**
 * Callback type for conversion progress updates.
 */
export type ConversionProgressCallback = (progress: ConversionProgress) => void;

/**
 * Loaded vector dataset information.
 */
export interface LoadedDataset {
  /** Unique identifier for the dataset. */
  id: string;
  /** Original filename. */
  filename: string;
  /** Source ID in MapLibre. */
  sourceId: string;
  /** Array of layer IDs created for this dataset. */
  layerIds: string[];
  /** GeoJSON feature count. */
  featureCount: number;
  /** Geometry types present in the dataset. */
  geometryTypes: (
    | "Point"
    | "LineString"
    | "Polygon"
    | "MultiPoint"
    | "MultiLineString"
    | "MultiPolygon"
  )[];
  /** Timestamp when loaded. */
  loadedAt: Date;
  /** Original file format (geojson, shapefile, geopackage). */
  originalFormat?: VectorFormat;
}

/**
 * Default styling options for vector layers.
 */
export interface VectorLayerStyle {
  /** Fill color for polygons. */
  fillColor?: string;
  /** Fill opacity for polygons (0-1). */
  fillOpacity?: number;
  /** Stroke/line color. */
  strokeColor?: string;
  /** Stroke/line width in pixels. */
  strokeWidth?: number;
  /** Stroke opacity (0-1). */
  strokeOpacity?: number;
  /** Circle radius for points in pixels. */
  circleRadius?: number;
  /** Circle color for points. */
  circleColor?: string;
  /** Circle stroke color for points. */
  circleStrokeColor?: string;
  /** Circle stroke width for points. */
  circleStrokeWidth?: number;
}

/**
 * Options for configuring the VectorDatasetControl.
 */
export interface VectorDatasetControlOptions {
  /** Position on the map. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether to show a drop zone overlay when dragging files. Default: true. */
  showDropZone?: boolean;
  /** Accepted file extensions. Default: ['.geojson', '.json']. */
  acceptedExtensions?: string[];
  /** Whether to allow multiple file uploads. Default: true. */
  multiple?: boolean;
  /** Default styling for loaded layers. */
  defaultStyle?: VectorLayerStyle;
  /** Whether to fit map bounds to loaded data. Default: true. */
  fitBounds?: boolean;
  /** Padding for fitBounds in pixels. Default: 50. */
  fitBoundsPadding?: number;
  /** Maximum file size in bytes. Default: 50MB (52428800). */
  maxFileSize?: number;
  /** Background color of the control button. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
  /**
   * Enable support for advanced formats (Shapefile, GeoPackage).
   * When enabled, DuckDB WASM will be lazy-loaded when processing these formats.
   * Default: false.
   */
  enableAdvancedFormats?: boolean;
  /**
   * Custom URL for DuckDB WASM bundles.
   * Useful for self-hosting the WASM files or using a different CDN.
   */
  duckdbBundleUrl?: string;
  /**
   * Callback for conversion progress updates.
   * Called during file conversion with progress information.
   */
  onConversionProgress?: ConversionProgressCallback;
}

/**
 * Internal state of the VectorDatasetControl.
 */
export interface VectorDatasetControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether a file is being dragged over the map. */
  isDragging: boolean;
  /** Whether files are currently being loaded. */
  isLoading: boolean;
  /** Array of loaded datasets. */
  loadedDatasets: LoadedDataset[];
  /** Error message if any. */
  error: string | null;
}

/**
 * Props for the React VectorDatasetControl wrapper component.
 */
export interface VectorDatasetControlReactProps extends VectorDatasetControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when a dataset is loaded. */
  onDatasetLoad?: (dataset: LoadedDataset) => void;
  /** Callback fired when an error occurs. */
  onError?: (error: string, filename?: string) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: VectorDatasetControlState) => void;
}

/**
 * VectorDataset-specific event types.
 */
export type VectorDatasetEvent =
  | ComponentEvent
  | "load"
  | "error"
  | "dragenter"
  | "dragleave";

/**
 * VectorDataset event handler function type.
 */
export type VectorDatasetEventHandler = (event: {
  type: VectorDatasetEvent;
  state: VectorDatasetControlState;
  dataset?: LoadedDataset;
  error?: string;
  filename?: string;
}) => void;

/**
 * Highlight style configuration for inspected features.
 */
export interface InspectHighlightStyle {
  /** Fill color for polygons (CSS color string). Default: '#ffff00'. */
  fillColor?: string;
  /** Fill opacity for polygons (0-1). Default: 0.3. */
  fillOpacity?: number;
  /** Stroke/line color for all geometry types. Default: '#ffff00'. */
  strokeColor?: string;
  /** Stroke/line width in pixels. Default: 3. */
  strokeWidth?: number;
  /** Circle radius for points in pixels. Default: 10. */
  circleRadius?: number;
  /** Circle stroke width for points in pixels. Default: 3. */
  circleStrokeWidth?: number;
}

/**
 * Inspected feature information.
 */
export interface InspectedFeature {
  /** Unique identifier for this inspection instance. */
  id: string;
  /** The GeoJSON feature object with geometry and properties. */
  feature: GeoJSON.Feature;
  /** Layer ID the feature belongs to. */
  layerId: string;
  /** Source ID the feature belongs to. */
  sourceId: string;
  /** Source layer (for vector tile sources). */
  sourceLayer?: string;
  /** Feature ID from the source, if available. */
  featureId?: string | number;
  /** Click coordinates [lng, lat]. */
  lngLat: [number, number];
}

/**
 * Options for configuring the InspectControl.
 */
export interface InspectControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether inspect mode is enabled by default. Default: false. */
  enabled?: boolean;
  /** Maximum number of features to show when multiple at same point. Default: 10. */
  maxFeatures?: number;
  /** Only inspect features from these layers. If empty, inspect all. */
  includeLayers?: string[];
  /** Skip features from these layers. */
  excludeLayers?: string[];
  /** Highlight style for selected features. */
  highlightStyle?: InspectHighlightStyle;
  /** Properties to always exclude from display (e.g., internal IDs). */
  excludeProperties?: string[];
  /** Whether to show geometry type in the popup. Default: true. */
  showGeometryType?: boolean;
  /** Whether to show layer name in the popup. Default: true. */
  showLayerName?: boolean;
  /** Maximum width of popup in pixels. Default: 320. */
  maxWidth?: number;
  /** Maximum height of popup content in pixels. Default: 300. */
  maxHeight?: number;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the InspectControl.
 */
export interface InspectControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether inspect mode is enabled. */
  enabled: boolean;
  /** Currently inspected features. */
  inspectedFeatures: InspectedFeature[];
  /** Index of currently selected feature (when multiple). */
  selectedIndex: number;
  /** Error message if any. */
  error: string | null;
}

/**
 * Props for the React InspectControl wrapper component.
 */
export interface InspectControlReactProps extends InspectControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when a feature is selected/clicked. */
  onFeatureSelect?: (feature: InspectedFeature | null) => void;
  /** Callback fired when features are inspected (may be multiple). */
  onInspect?: (features: InspectedFeature[]) => void;
  /** Callback fired when inspect mode is toggled. */
  onToggle?: (enabled: boolean) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: InspectControlState) => void;
}

/**
 * Inspect-specific event types.
 */
export type InspectEvent =
  | ComponentEvent
  | "enable"
  | "disable"
  | "featureselect"
  | "clear";

/**
 * Inspect event handler function type.
 */
export type InspectEventHandler = (event: {
  type: InspectEvent;
  state: InspectControlState;
  feature?: InspectedFeature;
  features?: InspectedFeature[];
}) => void;

/**
 * Options for configuring the ViewStateControl.
 */
export interface ViewStateControlOptions {
  /** Position on the map. Default: 'bottom-left'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Panel header title. Default: 'View State'. */
  title?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Decimal precision for coordinate values. Default: 4. */
  precision?: number;
  /** Whether to show center coordinates. Default: true. */
  showCenter?: boolean;
  /** Whether to show map bounds. Default: true. */
  showBounds?: boolean;
  /** Whether to show zoom level. Default: true. */
  showZoom?: boolean;
  /** Whether to show pitch value. Default: true. */
  showPitch?: boolean;
  /** Whether to show bearing value. Default: true. */
  showBearing?: boolean;
  /** Whether to show the map projection (globe / mercator). Default: true. */
  showProjection?: boolean;
  /**
   * Whether to show the unified "copy view" button in the header, which copies
   * the whole camera state (center, zoom, bearing, pitch) as one string.
   * Default: true.
   */
  showCopyView?: boolean;
  /** Whether to enable bounding box drawing. Default: false. */
  enableBBox?: boolean;
  /** Fill color for drawn bounding box. Default: 'rgba(0, 120, 215, 0.1)'. */
  bboxFillColor?: string;
  /** Stroke color for drawn bounding box. Default: '#0078d7'. */
  bboxStrokeColor?: string;
  /** Stroke width for drawn bounding box. Default: 2. */
  bboxStrokeWidth?: number;
  /** Width of the info panel in pixels. Default: 280. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels before scrolling. Default: 500. */
  maxHeight?: number;
  /**
   * Background color of the container. When unset (default), the control
   * adapts to the system light/dark theme via CSS custom properties.
   */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /**
   * Font color of the panel. When unset (default), the panel text adapts to
   * the system light/dark theme via CSS custom properties.
   */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the ViewStateControl.
 */
export interface ViewStateControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Current map center [lng, lat]. */
  center: [number, number];
  /** Current map bounds [west, south, east, north]. */
  bounds: [number, number, number, number];
  /** Current zoom level. */
  zoom: number;
  /** Current pitch in degrees. */
  pitch: number;
  /** Current bearing in degrees. */
  bearing: number;
  /** Whether bbox drawing mode is active. */
  drawingBBox: boolean;
  /** Drawn bounding box [west, south, east, north], or null if none. */
  drawnBBox: [number, number, number, number] | null;
}

/**
 * Props for the React ViewStateControl wrapper component.
 */
export interface ViewStateControlReactProps extends ViewStateControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when a bounding box is drawn. */
  onBBoxDraw?: (bbox: [number, number, number, number]) => void;
  /** Callback fired when bbox drawing mode is toggled. */
  onDrawingToggle?: (drawing: boolean) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: ViewStateControlState) => void;
}

/**
 * ViewState-specific event types.
 */
export type ViewStateEvent =
  | ComponentEvent
  | "viewchange"
  | "bboxdraw"
  | "bboxclear"
  | "drawstart"
  | "drawend";

/**
 * ViewState event handler function type.
 */
export type ViewStateEventHandler = (event: {
  type: ViewStateEvent;
  state: ViewStateControlState;
  bbox?: [number, number, number, number];
}) => void;

// =============================================================================
// ColorbarGuiControl Types
// =============================================================================

/**
 * Style applied to the on-map controls a GUI control (ColorbarGuiControl,
 * LegendGuiControl, HtmlGuiControl) creates. Any CSS color works, including
 * `var(--x)` so the outputs follow a host theme.
 */
export interface GuiOutputStyle {
  /** Background color of each output. */
  backgroundColor?: string;
  /** Text color of each output. */
  fontColor?: string;
}

/**
 * Options for the ColorbarGuiControl (GUI wrapper for adding colorbars).
 */
export interface ColorbarGuiControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Panel width in pixels. Default: 280. */
  panelWidth?: number;
  /**
   * Maximum height of the panel in pixels before it scrolls. When `0`
   * (the default), the panel grows to use the available viewport height so the
   * whole form stays visible on tall screens, scrolling only if its content
   * would run past the screen edge.
   */
  maxHeight?: number;
  /** Background color. */
  backgroundColor?: string;
  /** Border radius. */
  borderRadius?: number;
  /** Opacity (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom. */
  minzoom?: number;
  /** Maximum zoom. */
  maxzoom?: number;
  /**
   * Direction in which multiple colorbars sharing a corner are stacked.
   * Default: `"vertical"`.
   */
  stackOrientation?: ColorbarStackOrientation;
  /**
   * Style for the on-map controls this GUI creates (its outputs), as opposed
   * to `backgroundColor`/`fontColor`, which style only the editor panel.
   * Fields left out keep the output's own default. Change it later with
   * `setOutputStyle`.
   */
  outputStyle?: GuiOutputStyle;
}

/**
 * Configured colorbar entry managed by the ColorbarGuiControl.
 */
export interface ColorbarGuiEntryState {
  /** Colorbar mode: 'named' for predefined colormaps, 'custom' for user-defined colors. */
  mode: "named" | "custom";
  /** Selected colormap name (used when mode is 'named'). */
  colormap: ColormapName;
  /** Custom color list as comma-separated color names or hex codes (used when mode is 'custom'). */
  customColors: string;
  /** Minimum value. */
  vmin: number;
  /** Maximum value. */
  vmax: number;
  /** Label text. */
  label: string;
  /** Units text. */
  units: string;
  /** Orientation. */
  orientation: ColorbarOrientation;
  /** Position of the colorbar on the map. */
  colorbarPosition: ControlPosition;
}

/**
 * Internal state of the ColorbarGuiControl.
 */
export interface ColorbarGuiControlState extends ColorbarGuiEntryState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Whether a colorbar is currently active on the map. */
  hasColorbar: boolean;
  /** Index of the selected colorbar entry. */
  selectedColorbarIndex: number;
  /** Configured colorbars currently active on the map. */
  colorbars: ColorbarGuiEntryState[];
  /** Direction in which colorbars sharing a corner are stacked. */
  stackOrientation: ColorbarStackOrientation;
}

/**
 * ColorbarGuiControl event types.
 */
export type ColorbarGuiEvent =
  | ComponentEvent
  | "colorbaradd"
  | "colorbarremove"
  | "colorbarupdate";

/**
 * ColorbarGuiControl event handler function type.
 */
export type ColorbarGuiEventHandler = (event: {
  type: ColorbarGuiEvent;
  state: ColorbarGuiControlState;
}) => void;

// =============================================================================
// LegendGuiControl Types
// =============================================================================

/**
 * Options for the LegendGuiControl (GUI wrapper for adding legends).
 */
export interface LegendGuiControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Panel width in pixels. Default: 280. */
  panelWidth?: number;
  /**
   * Maximum height of the panel in pixels before it scrolls. When `0`
   * (the default), the panel grows to use the available viewport height so the
   * whole form stays visible on tall screens, scrolling only if its content
   * would run past the screen edge.
   */
  maxHeight?: number;
  /** Background color. */
  backgroundColor?: string;
  /** Border radius. */
  borderRadius?: number;
  /** Opacity (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom. */
  minzoom?: number;
  /** Maximum zoom. */
  maxzoom?: number;
  /**
   * Style for the on-map controls this GUI creates (its outputs), as opposed
   * to `backgroundColor`/`fontColor`, which style only the editor panel.
   * Fields left out keep the output's own default. Change it later with
   * `setOutputStyle`.
   */
  outputStyle?: GuiOutputStyle;
}

/**
 * Configured legend entry managed by the LegendGuiControl.
 */
export interface LegendGuiEntryState {
  /** Legend title. */
  title: string;
  /** Current legend items. */
  items: LegendItem[];
  /** Position of the legend on the map. */
  legendPosition: ControlPosition;
}

/**
 * Internal state of the LegendGuiControl.
 */
export interface LegendGuiControlState extends LegendGuiEntryState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Whether a legend is currently active on the map. */
  hasLegend: boolean;
  /** Index of the selected legend entry. */
  selectedLegendIndex: number;
  /** Configured legends currently active on the map. */
  legends: LegendGuiEntryState[];
}

/**
 * LegendGuiControl event types.
 */
export type LegendGuiEvent =
  | ComponentEvent
  | "legendadd"
  | "legendremove"
  | "legendupdate";

/**
 * LegendGuiControl event handler function type.
 */
export type LegendGuiEventHandler = (event: {
  type: LegendGuiEvent;
  state: LegendGuiControlState;
}) => void;

// =============================================================================
// HtmlGuiControl Types
// =============================================================================

/**
 * Options for the HtmlGuiControl (GUI wrapper for adding HTML content controls).
 */
export interface HtmlGuiControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Panel width in pixels. Default: 280. */
  panelWidth?: number;
  /**
   * Maximum height of the panel in pixels before it scrolls. When `0`
   * (the default), the panel grows to use the available viewport height so the
   * whole form stays visible on tall screens, scrolling only if its content
   * would run past the screen edge.
   */
  maxHeight?: number;
  /** Background color. */
  backgroundColor?: string;
  /** Border radius. */
  borderRadius?: number;
  /** Opacity (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom. */
  minzoom?: number;
  /** Maximum zoom. */
  maxzoom?: number;
  /**
   * Style for the on-map controls this GUI creates (its outputs), as opposed
   * to `backgroundColor`/`fontColor`, which style only the editor panel.
   * Fields left out keep the output's own default. Change it later with
   * `setOutputStyle`.
   */
  outputStyle?: GuiOutputStyle;
}

/**
 * Configured HTML entry managed by the HtmlGuiControl.
 */
export interface HtmlGuiEntryState {
  /** Title for the HTML control. */
  title: string;
  /** Current HTML content. */
  html: string;
  /** Position of the HTML control on the map. */
  htmlPosition: ControlPosition;
  /** Whether the HTML control is collapsible. */
  collapsible: boolean;
}

/**
 * Internal state of the HtmlGuiControl.
 */
export interface HtmlGuiControlState extends HtmlGuiEntryState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Whether an HTML control is currently active on the map. */
  hasHtmlControl: boolean;
  /** Index of the selected HTML entry. */
  selectedHtmlIndex: number;
  /** Configured HTML controls currently active on the map. */
  htmls: HtmlGuiEntryState[];
}

/**
 * HtmlGuiControl event types.
 */
export type HtmlGuiEvent =
  | ComponentEvent
  | "htmladd"
  | "htmlremove"
  | "htmlupdate";

/**
 * HtmlGuiControl event handler function type.
 */
export type HtmlGuiEventHandler = (event: {
  type: HtmlGuiEvent;
  state: HtmlGuiControlState;
}) => void;

/**
 * Names of built-in controls that can be added to a ControlGrid via `defaultControls`.
 */
export type DefaultControlName =
  | "fullscreen"
  | "globe"
  | "north"
  | "terrain"
  | "search"
  | "viewState"
  | "inspect"
  | "vectorDataset"
  | "basemap"
  | "cogLayer"
  | "minimap"
  | "measure"
  | "bookmark"
  | "print"
  | "zarrLayer"
  | "pmtilesLayer"
  | "stacLayer"
  | "stacSearch"
  | "addVector"
  | "choropleth"
  | "geoEditor"
  | "lidar"
  | "planetaryComputer"
  | "gaussianSplat"
  | "streetView"
  | "swipe"
  | "usgsLidar"
  | "colorbarGui"
  | "legendGui"
  | "htmlGui"
  | "spinGlobe"
  | "tileLayer";

/**
 * Options for configuring the ControlGrid.
 */
export interface ControlGridOptions {
  /** Title for the control header. */
  title?: string;
  /** Position on the map. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. */
  visible?: boolean;
  /** Whether the control is collapsible. */
  collapsible?: boolean;
  /** Whether the control starts collapsed. */
  collapsed?: boolean;
  /** Number of rows in the grid. */
  rows?: number;
  /** Number of columns in the grid. */
  columns?: number;
  /** Show row/column number inputs in the UI. */
  showRowColumnControls?: boolean;
  /** Initial controls to display in the grid (IControl instances). */
  controls?: IControl[];
  /** Built-in controls to create and add automatically (e.g. ['globe', 'terrain', 'search']). */
  defaultControls?: DefaultControlName[];
  /** Background color of the container. */
  backgroundColor?: string;
  /** Padding inside the container in pixels. */
  padding?: number;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Gap between grid cells in pixels. */
  gap?: number;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
  /** URL of the basemap style JSON. Used by SwipeControl to group basemap layers. */
  basemapStyleUrl?: string;
  /**
   * Layer ID patterns to exclude from SwipeControl layer list.
   * Supports glob-style wildcards (e.g., 'measure-*', 'gl-draw-*').
   */
  excludeLayers?: string[];
  /**
   * Optional StreetView control options.
   *
   * If omitted, ControlGrid auto-loads `googleApiKey` and `mapillaryAccessToken`
   * from Vite env vars (`VITE_GOOGLE_MAPS_API_KEY`, `VITE_MAPILLARY_ACCESS_TOKEN`).
   */
  streetViewOptions?: Partial<StreetViewControlOptions>;
  /**
   * Optional Bookmark control options (e.g. preloaded bookmarks).
   *
   * @example
   * ```typescript
   * bookmarkOptions: {
   *   bookmarks: [
   *     { id: 'nyc', name: 'New York', lng: -74.006, lat: 40.7128, zoom: 12, pitch: 0, bearing: 0, createdAt: Date.now() },
   *   ],
   * }
   * ```
   */
  bookmarkOptions?: Partial<BookmarkControlOptions>;
}

/**
 * Internal state of the ControlGrid.
 */
export interface ControlGridState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the control is collapsed. */
  collapsed: boolean;
  /** Current number of rows. */
  rows: number;
  /** Current number of columns. */
  columns: number;
}

/**
 * Props for the React ControlGrid wrapper component.
 */
export interface ControlGridReactProps extends ControlGridOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when state changes. */
  onStateChange?: (state: ControlGridState) => void;
}

/**
 * ControlGrid-specific event types.
 */
export type ControlGridEvent = ComponentEvent | "controladd" | "controlremove";

/**
 * ControlGrid event handler function type.
 */
export type ControlGridEventHandler = (event: {
  type: ControlGridEvent;
  state: ControlGridState;
  control?: IControl;
}) => void;

/**
 * Information about a single added COG layer.
 */
export interface CogLayerInfo {
  /** Unique layer identifier. */
  id: string;
  /** Optional custom display name. */
  name?: string;
  /** COG URL. */
  url: string;
  /** Bands string. */
  bands: string;
  /** Colormap name. */
  colormap: ColormapName | "none";
  /** Rescale minimum. */
  rescaleMin: number;
  /** Rescale maximum. */
  rescaleMax: number;
  /** Nodata value. */
  nodata: number | undefined;
  /** Layer opacity. */
  opacity: number;
}

/**
 * Options for configuring the CogLayerControl.
 */
export interface CogLayerControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Layer ID to insert COG layers before. If not specified, layers are added on top. */
  beforeId?: string;
  /** Default COG URL to pre-fill. */
  defaultUrl?: string;
  /** Whether to automatically load the defaultUrl when control is added. Default: false. */
  loadDefaultUrl?: boolean;
  /** Default bands (comma-separated, e.g. '1' or '1,2,3'). Default: '1'. */
  defaultBands?: string;
  /** Default colormap name. Default: 'viridis'. */
  defaultColormap?: ColormapName | "none";
  /** Default rescale minimum. Default: 0. */
  defaultRescaleMin?: number;
  /** Default rescale maximum. Default: 255. */
  defaultRescaleMax?: number;
  /** Default nodata value. If omitted, TIFF metadata is used when available. */
  defaultNodata?: number;
  /** Default opacity (0-1). Default: 1. */
  defaultOpacity?: number;
  /** Default layer name to pre-fill. If not specified, name is auto-generated. */
  defaultLayerName?: string;
  /** Whether COG layers are pickable (clickable to show pixel values). Default: true. */
  defaultPickable?: boolean;
  /** Width of the panel in pixels. Default: 300. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels before scrolling. Default: 500. */
  maxHeight?: number;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the CogLayerControl.
 */
export interface CogLayerControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Current COG URL. */
  url: string;
  /** Current bands. */
  bands: string;
  /** Current colormap. */
  colormap: ColormapName | "none";
  /** Current rescale min. */
  rescaleMin: number;
  /** Current rescale max. */
  rescaleMax: number;
  /** Current nodata value. */
  nodata: number | undefined;
  /** Current layer name (optional, auto-generated if empty). */
  layerName: string;
  /** Current opacity (0-1). */
  layerOpacity: number;
  /** Whether layers are pickable (clickable). */
  pickable: boolean;
  /** Whether any COG layer is currently active. */
  hasLayer: boolean;
  /** Number of active COG layers. */
  layerCount: number;
  /** Information about all active COG layers. */
  layers: CogLayerInfo[];
  /** Whether the layer is loading. */
  loading: boolean;
  /** Error message if any. */
  error: string | null;
  /** Status message. */
  status: string | null;
}

/**
 * Props for the React CogLayerControl wrapper component.
 */
export interface CogLayerControlReactProps extends CogLayerControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when a layer is added. */
  onLayerAdd?: (url: string) => void;
  /** Callback fired when a layer is removed. */
  onLayerRemove?: () => void;
  /** Callback fired when a layer is updated. */
  onLayerUpdate?: (url: string) => void;
  /** Callback fired when an error occurs. */
  onError?: (error: string) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: CogLayerControlState) => void;
}

/**
 * CogLayer-specific event types.
 */
export type CogLayerEvent =
  | ComponentEvent
  | "layeradd"
  | "layerremove"
  | "layerupdate"
  | "error";

/**
 * CogLayer event handler function type.
 */
export type CogLayerEventHandler = (event: {
  type: CogLayerEvent;
  state: CogLayerControlState;
  url?: string;
  error?: string;
  layerId?: string;
}) => void;

// =============================================================================
// ZarrLayerControl Types
// =============================================================================

/**
 * Information about a single added Zarr layer.
 */
export interface ZarrLayerInfo {
  /** Unique layer identifier. */
  id: string;
  /** Optional custom display name. */
  name?: string;
  /** Zarr URL. */
  url: string;
  /** Variable name. */
  variable: string;
  /** Colormap (array of hex colors). */
  colormap: string[];
  /** Color limits [min, max]. */
  clim: [number, number];
  /** Selector for dimensions (e.g., { time: 0, band: 'prec' }). */
  selector?: Record<string, number | string>;
  /** Layer opacity. */
  opacity: number;
  /** CRS the layer rendered with, when one was set or detected. */
  crs?: string;
  /** proj4 definition the layer rendered with, when one applied. */
  proj4?: string;
  /** Spatial bounds the layer rendered with, in the store's own CRS. */
  bounds?: [number, number, number, number];
}

/**
 * Options for configuring the ZarrLayerControl.
 */
export interface ZarrLayerControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Layer ID to insert Zarr layers before. If not specified, layers are added on top. */
  beforeId?: string;
  /** Default Zarr URL to pre-fill. */
  defaultUrl?: string;
  /** Sample datasets shown as a "Load sample data" dropdown above the URL input (hidden when empty). */
  sampleData?: MaplibreSampleDataset[];
  /** Placeholder shown in the sample-data dropdown. Default: 'Load sample data...'. */
  sampleDataLabel?: string;
  /** Whether to automatically load the defaultUrl when control is added. Default: false. */
  loadDefaultUrl?: boolean;
  /** Default variable name. Default: ''. */
  defaultVariable?: string;
  /** Default colormap (array of hex colors). */
  defaultColormap?: string[];
  /** Default color limits. Default: [0, 1]. */
  defaultClim?: [number, number];
  /** Default selector for dimensions. */
  defaultSelector?: Record<string, number | string>;
  /** Default opacity (0-1). Default: 1. */
  defaultOpacity?: number;
  /** Default layer name to pre-fill. If not specified, name is auto-generated. */
  defaultLayerName?: string;
  /**
   * CRS identifier to pre-fill in the panel, e.g. `"EPSG:4326"`. Only the
   * renderer's built-in projections are recognized by identifier; any other CRS
   * needs a matching {@link defaultProj4}.
   */
  defaultCrs?: string;
  /** proj4 definition to pre-fill in the panel, for a projected store. */
  defaultProj4?: string;
  /** Whether Zarr layers are pickable (clickable to show info). Default: true. */
  defaultPickable?: boolean;
  /** Width of the panel in pixels. Default: 300. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels before scrolling. Default: 500. */
  maxHeight?: number;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
  /**
   * Lets the panel open a Zarr store that lives in a folder rather than behind
   * a URL. Supplying it adds a "Browse folder" button beside the Zarr URL, and
   * the layer added next reads through the store the provider returns.
   *
   * The provider belongs to the host because reading a folder is not something
   * a map plugin can do: it needs a desktop app's filesystem API, or the
   * browser's `showDirectoryPicker()`. Leave it unset and the button does not
   * appear, which is also how to hide it where neither is available.
   */
  localStoreProvider?: ZarrLocalStoreProvider;
}

/** A folder-backed Zarr store the host opened for the panel. */
export interface ZarrLocalStore {
  /** Folder name, shown in the panel and used to name the layer. */
  name: string;
  /** Reads the store's keys out of that folder. */
  store: ZarrReadableStore;
  /**
   * Identifier to record as the layer's source. It is never fetched, so any
   * URL-shaped string will do; the panel derives one from `name` when the host
   * does not supply it. Supply your own to keep two folders of the same name
   * apart, since per-layer state is keyed by this string.
   */
  url?: string;
}

/**
 * Opens a folder dialog and returns read access to the chosen Zarr store.
 *
 * @returns The chosen store, or null when the dialog was dismissed.
 */
export type ZarrLocalStoreProvider = () => Promise<ZarrLocalStore | null>;

/**
 * Minimal zarrita-compatible store. Implement this to back a Zarr layer with a
 * source the URL panel cannot express, such as a kerchunk reference store for
 * Cloud-Optimized NetCDF/HDF5 (where each chunk key resolves to an HTTP byte
 * range inside the original file) or an Icechunk store.
 */
export interface ZarrReadableStore {
  /** Resolve a Zarr key (e.g. `/air/0.0.0`) to its bytes, or undefined if absent. */
  get(key: string): Promise<Uint8Array | undefined>;
}

/**
 * Per-call overrides accepted by {@link ZarrLayerControl.addLayer}. Each field is
 * passed straight through to the underlying `@carbonplan/zarr-layer` layer,
 * enabling sources and hints the URL-driven panel cannot express. The most
 * important is `store`: supplying it lets a caller render data that is not a
 * plain Zarr URL (for example Cloud-Optimized NetCDF/HDF5 via a kerchunk
 * reference store) while reusing the control's panel, styling, and lifecycle.
 */
export interface ZarrLayerAddOptions {
  /**
   * Custom zarrita-compatible store. When provided, the Zarr URL becomes
   * optional; pass a URL too if you want it recorded for display and project
   * persistence (it is used as the layer's identifying `url`).
   */
  store?: ZarrReadableStore;
  /** Zarr metadata version. Kerchunk references are Zarr v2. */
  zarrVersion?: 2 | 3;
  /** Transform request URLs/headers for auth or proxy routing. */
  transformRequest?: (
    url: string,
    options?: { method?: "GET" | "HEAD" },
  ) =>
    | { url: string; headers?: Record<string, string> }
    | Promise<{ url: string; headers?: Record<string, string> }>;
  /** CRS identifier for built-in projections (e.g. `EPSG:4326`, `EPSG:3857`). */
  crs?: string;
  /** proj4 definition string for reprojection of non-mercator grids. */
  proj4?: string;
  /** Explicit spatial bounds `[xMin, yMin, xMax, yMax]`. */
  bounds?: [number, number, number, number];
  /** Override the names used to identify spatial (lat/lon) dimensions. */
  spatialDimensions?: { lat?: string; lon?: string };
  /** Dimension selector, e.g. `{ time: 0 }`. Overrides the panel's selector. */
  selector?: Record<string, number | string>;
  /** Colormap (array of hex colors). Overrides the panel's colormap. */
  colormap?: string[];
  /** Color limits `[min, max]`. Overrides the panel's clim. */
  clim?: [number, number];
  /** Layer opacity (0-1). Overrides the panel's opacity. */
  opacity?: number;
}

/**
 * Internal state of the ZarrLayerControl.
 */
export interface ZarrLayerControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Current Zarr URL. */
  url: string;
  /** Current variable name. */
  variable: string;
  /** Current colormap. */
  colormap: string[];
  /** Current color limits. */
  clim: [number, number];
  /** Current selector. */
  selector?: Record<string, number | string>;
  /** Current layer name (optional, auto-generated if empty). */
  layerName: string;
  /** Current CRS identifier (empty to detect it from the store's metadata). */
  crs: string;
  /** Current proj4 definition (empty to detect it from the store's metadata). */
  proj4: string;
  /** Current opacity (0-1). */
  layerOpacity: number;
  /** Whether layers are pickable (clickable). */
  pickable: boolean;
  /** Whether any Zarr layer is currently active. */
  hasLayer: boolean;
  /** Number of active Zarr layers. */
  layerCount: number;
  /** Information about all active Zarr layers. */
  layers: ZarrLayerInfo[];
  /** Whether the layer is loading. */
  loading: boolean;
  /** Error message if any. */
  error: string | null;
  /** Status message. */
  status: string | null;
}

/**
 * Props for the React ZarrLayerControl wrapper component.
 */
export interface ZarrLayerControlReactProps extends ZarrLayerControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when a layer is added. */
  onLayerAdd?: (url: string) => void;
  /** Callback fired when a layer is removed. */
  onLayerRemove?: () => void;
  /** Callback fired when a layer is updated. */
  onLayerUpdate?: (url: string) => void;
  /** Callback fired when an error occurs. */
  onError?: (error: string) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: ZarrLayerControlState) => void;
}

/**
 * ZarrLayer-specific event types.
 */
export type ZarrLayerEvent =
  | ComponentEvent
  | "layeradd"
  | "layerremove"
  | "layerupdate"
  | "error";

/**
 * ZarrLayer event handler function type.
 */
export type ZarrLayerEventHandler = (event: {
  type: ZarrLayerEvent;
  state: ZarrLayerControlState;
  url?: string;
  error?: string;
  layerId?: string;
}) => void;

// =============================================================================
// PMTilesLayerControl Types
// =============================================================================

/**
 * PMTiles tile type.
 */
export type PMTilesTileType = "vector" | "raster" | "unknown";

/**
 * Information about a single added PMTiles layer.
 */
export interface PMTilesLayerInfo {
  /** Unique layer identifier. */
  id: string;
  /** Optional custom display name. */
  name?: string;
  /** PMTiles URL. */
  url: string;
  /** Tile type (vector or raster). */
  tileType: PMTilesTileType;
  /** Source layers available (for vector tiles). */
  sourceLayers: string[];
  /** MapLibre layer IDs created for this source. */
  layerIds: string[];
  /** Layer opacity. */
  opacity: number;
  /** Whether features are pickable (clickable). */
  pickable: boolean;
  /** Map of source layer names to their assigned colors. */
  sourceLayerColors?: Record<string, string>;
}

/**
 * Options for configuring the PMTilesLayerControl.
 */
export interface PMTilesLayerControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Layer ID to insert PMTiles layers before. If not specified, layers are added on top. */
  beforeId?: string;
  /** Default PMTiles URL to pre-fill. */
  defaultUrl?: string;
  /** Sample datasets shown as a "Load sample data" dropdown above the URL input (hidden when empty). */
  sampleData?: MaplibreSampleDataset[];
  /** Placeholder shown in the sample-data dropdown. Default: 'Load sample data...'. */
  sampleDataLabel?: string;
  /** Whether to automatically load the defaultUrl when control is added. Default: false. */
  loadDefaultUrl?: boolean;
  /** Default opacity (0-1). Default: 1. */
  defaultOpacity?: number;
  /** Default fill color for vector polygons. Default: 'steelblue'. */
  defaultFillColor?: string;
  /** Default line color for vector lines. Default: '#333'. */
  defaultLineColor?: string;
  /** Default circle color for vector points. Default: 'steelblue'. */
  defaultCircleColor?: string;
  /** Default layer name to pre-fill. If not specified, name is auto-generated. */
  defaultLayerName?: string;
  /** Whether features are pickable (clickable) by default. Default: true. */
  defaultPickable?: boolean;
  /** Width of the panel in pixels. Default: 300. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels before scrolling. Default: 500. */
  maxHeight?: number;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the PMTilesLayerControl.
 */
export interface PMTilesLayerControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Current PMTiles URL. For a local file this is an object URL created from
   * the picked `File`; `localFileName` then holds the display name. */
  url: string;
  /** Display name of the currently selected local file, if the source is a
   * local file rather than a remote URL. */
  localFileName?: string;
  /** Current layer name (optional, auto-generated if empty). */
  layerName: string;
  /** Current opacity (0-1). */
  layerOpacity: number;
  /** Available source layers (fetched from metadata). */
  availableSourceLayers: string[];
  /** Selected source layers to render. */
  selectedSourceLayers: string[];
  /** Whether features are pickable (clickable). */
  pickable: boolean;
  /** Whether any PMTiles layer is currently active. */
  hasLayer: boolean;
  /** Number of active PMTiles layers. */
  layerCount: number;
  /** Information about all active PMTiles layers. */
  layers: PMTilesLayerInfo[];
  /** Whether the layer is loading. */
  loading: boolean;
  /** Error message if any. */
  error: string | null;
  /** Status message. */
  status: string | null;
}

/**
 * Props for the React PMTilesLayerControl wrapper component.
 */
export interface PMTilesLayerControlReactProps extends PMTilesLayerControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when a layer is added. */
  onLayerAdd?: (url: string) => void;
  /** Callback fired when a layer is removed. */
  onLayerRemove?: () => void;
  /** Callback fired when an error occurs. */
  onError?: (error: string) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: PMTilesLayerControlState) => void;
}

/**
 * PMTilesLayer-specific event types.
 */
export type PMTilesLayerEvent =
  | ComponentEvent
  | "layeradd"
  | "layerremove"
  | "error";

/**
 * PMTilesLayer event handler function type.
 */
export type PMTilesLayerEventHandler = (event: {
  type: PMTilesLayerEvent;
  state: PMTilesLayerControlState;
  url?: string;
  error?: string;
  layerId?: string;
}) => void;

// =============================================================================
// AddVectorControl Types
// =============================================================================

/**
 * Supported remote vector format types for AddVectorControl.
 */
export type RemoteVectorFormat =
  | "geojson"
  | "geoparquet"
  | "flatgeobuf"
  | "auto";

/**
 * Information about a single added vector layer from URL.
 */
export interface AddVectorLayerInfo {
  /** Unique layer identifier. */
  id: string;
  /** Vector data URL. */
  url: string;
  /** Detected or specified format. */
  format: RemoteVectorFormat;
  /** Source ID in MapLibre. */
  sourceId: string;
  /** Array of layer IDs created for this dataset. */
  layerIds: string[];
  /** GeoJSON feature count. */
  featureCount: number;
  /** Geometry types present in the dataset. */
  geometryTypes: string[];
  /** Layer opacity. */
  opacity: number;
  /** Fill color. */
  fillColor: string;
  /** Stroke color. */
  strokeColor: string;
  /** Whether the layer is pickable (clickable). */
  pickable?: boolean;
  /** Whether viewport-based loading is enabled for this layer. */
  viewportLoading?: boolean;
  /** DuckDB registered filename for viewport loading. */
  duckdbFileName?: string;
  /** Geometry column name for spatial queries. */
  geometryColumn?: string;
  /** Geometry column type (for WKB handling). */
  geometryColumnType?: string;
  /** Property column names for spatial queries. */
  propertyColumns?: string[];
  /** Minimum zoom level for viewport loading (layer will be hidden below this). */
  viewportMinZoom?: number;
}

/**
 * Options for configuring the AddVectorControl.
 */
export interface AddVectorControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Layer ID to insert vector layers before. If not specified, layers are added on top. */
  beforeId?: string;
  /** Default URL to pre-fill. */
  defaultUrl?: string;
  /** Sample datasets shown as a "Load sample data" dropdown above the URL input (hidden when empty). */
  sampleData?: MaplibreSampleDataset[];
  /** Placeholder shown in the sample-data dropdown. Default: 'Load sample data...'. */
  sampleDataLabel?: string;
  /** Default layer name to pre-fill. If not specified, a unique ID is generated. */
  defaultLayerName?: string;
  /** Whether to automatically load the defaultUrl when control is added. Default: false. */
  loadDefaultUrl?: boolean;
  /** Default format. Default: 'auto'. */
  defaultFormat?: RemoteVectorFormat;
  /** Default opacity (0-1). Default: 1. */
  defaultOpacity?: number;
  /** Default fill color for polygons. Default: '#3388ff'. */
  defaultFillColor?: string;
  /** Default stroke color for lines and polygon outlines. Default: '#3388ff'. */
  defaultStrokeColor?: string;
  /** Default circle color for points. Default: '#3388ff'. */
  defaultCircleColor?: string;
  /** Whether layers are pickable (clickable to show feature info). Default: true. */
  defaultPickable?: boolean;
  /** CORS proxy URL prefix for fetching files from servers without CORS. The URL will be appended. */
  corsProxy?: string;
  /** Whether to fit map bounds to loaded data. Default: true. */
  fitBounds?: boolean;
  /** Padding for fitBounds in pixels. Default: 50. */
  fitBoundsPadding?: number;
  /** Width of the panel in pixels. Default: 300. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels before scrolling. Default: 500. */
  maxHeight?: number;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
  /**
   * Enable viewport-based loading for GeoParquet files.
   * When enabled, only features within the current map bounds are loaded using HTTP range requests.
   * This is ideal for large GeoParquet files (100MB+) as it avoids downloading the entire file.
   * Default: false.
   */
  geoparquetViewportLoading?: boolean;
  /**
   * Minimum zoom level for viewport-based GeoParquet loading.
   * The layer will be hidden below this zoom level to prevent loading too many features.
   * Only applies when geoparquetViewportLoading is enabled.
   * Default: 8.
   */
  geoparquetMinZoom?: number;
  /**
   * Debounce delay in milliseconds for viewport updates when panning/zooming.
   * Only applies when geoparquetViewportLoading is enabled.
   * Default: 300.
   */
  geoparquetDebounceMs?: number;
}

/**
 * Input mode for AddVectorControl - URL or inline GeoJSON text.
 */
export type AddVectorInputMode = "url" | "text";

/**
 * Internal state of the AddVectorControl.
 */
export interface AddVectorControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Input mode: 'url' for URL input, 'text' for pasting GeoJSON directly. */
  inputMode: AddVectorInputMode;
  /** Current vector URL. */
  url: string;
  /** Current GeoJSON text (when inputMode is 'text'). */
  geojsonText: string;
  /** Current layer name (optional, auto-generated if empty). */
  layerName: string;
  /** Current beforeId for layer ordering. */
  beforeId: string;
  /** Current format. */
  format: RemoteVectorFormat;
  /** Current opacity (0-1). */
  layerOpacity: number;
  /** Current fill color. */
  fillColor: string;
  /** Current stroke color. */
  strokeColor: string;
  /** Current circle/point color. */
  circleColor: string;
  /** Whether layers are pickable (clickable). */
  pickable: boolean;
  /** Whether viewport-based GeoParquet loading is enabled. */
  viewportLoading: boolean;
  /** Minimum zoom for viewport loading. */
  viewportMinZoom: number;
  /** Whether any vector layer is currently active. */
  hasLayer: boolean;
  /** Number of active vector layers. */
  layerCount: number;
  /** Information about all active vector layers. */
  layers: AddVectorLayerInfo[];
  /** Whether the layer is loading. */
  loading: boolean;
  /** Error message if any. */
  error: string | null;
  /** Status message. */
  status: string | null;
}

/**
 * Props for a potential React AddVectorControl wrapper component.
 * Note: No React wrapper is currently implemented. This interface is provided
 * for type consistency with other controls and future implementation.
 */
export interface AddVectorControlReactProps extends AddVectorControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when a layer is added. */
  onLayerAdd?: (url: string) => void;
  /** Callback fired when a layer is removed. */
  onLayerRemove?: () => void;
  /** Callback fired when an error occurs. */
  onError?: (error: string) => void;
  /** Callback fired when state changes. */
  onStateChange?: (state: AddVectorControlState) => void;
}

/**
 * AddVector-specific event types.
 */
export type AddVectorEvent =
  | ComponentEvent
  | "layeradd"
  | "layerremove"
  | "error";

/**
 * AddVector event handler function type.
 */
export type AddVectorEventHandler = (event: {
  type: AddVectorEvent;
  state: AddVectorControlState;
  url?: string;
  error?: string;
  layerId?: string;
}) => void;

// ============================================================================
// ChoroplethControl Types
// ============================================================================

/**
 * Classification scheme for choropleth maps.
 */
export type ChoroplethClassificationScheme =
  | "quantile"
  | "equal_interval"
  | "natural_breaks"
  | "std_mean"
  | "head_tail";

/**
 * Information about a single choropleth layer.
 */
export interface ChoroplethLayerInfo {
  /** Unique layer identifier. */
  id: string;
  /** Data URL. */
  url: string;
  /** Source ID in MapLibre. */
  sourceId: string;
  /** Array of layer IDs created for this dataset. */
  layerIds: string[];
  /** GeoJSON feature count. */
  featureCount: number;
  /** Geometry types present. */
  geometryTypes: string[];
  /** Column used for classification. */
  column: string;
  /** Classification scheme used. */
  scheme: ChoroplethClassificationScheme;
  /** Number of classes. */
  k: number;
  /** Colormap name used. */
  colormap: ColormapName;
  /** Break values. */
  breaks: number[];
  /** Colors for legend. */
  legendColors: string[];
  /** Labels for legend. */
  legendLabels: string[];
  /** Layer opacity. */
  opacity: number;
  /** Whether 3D extrusion was used. */
  extrude: boolean;
  /** Scale factor for extrusion. */
  scaleFactor: number;
}

/**
 * Options for configuring the ChoroplethControl.
 */
export interface ChoroplethControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed. Default: true. */
  collapsed?: boolean;
  /** Layer ID to insert layers before. */
  beforeId?: string;
  /** Default data URL to pre-fill. */
  defaultUrl?: string;
  /** Default layer name. */
  defaultLayerName?: string;
  /** Whether to automatically load the defaultUrl. Default: false. */
  loadDefaultUrl?: boolean;
  /** Default format. Default: 'auto'. */
  defaultFormat?: RemoteVectorFormat;
  /** Default column for classification. */
  defaultColumn?: string;
  /** Default colormap. Default: 'viridis'. */
  defaultColormap?: ColormapName;
  /** Default classification scheme. Default: 'quantile'. */
  defaultScheme?: ChoroplethClassificationScheme;
  /** Default number of classes. Default: 5. */
  defaultK?: number;
  /** Default opacity (0-1). Default: 0.8. */
  defaultOpacity?: number;
  /** Default outline color. Default: '#ffffff'. */
  defaultOutlineColor?: string;
  /** Default extrusion mode. Default: false. */
  defaultExtrude?: boolean;
  /** Default scale factor for extrusion height. Default: 1.0. */
  defaultScaleFactor?: number;
  /** Whether features are pickable. Default: true. */
  defaultPickable?: boolean;
  /** Whether to fit map bounds to data. Default: true. */
  fitBounds?: boolean;
  /** Padding for fitBounds. Default: 50. */
  fitBoundsPadding?: number;
  /** Panel width in pixels. Default: 320. */
  panelWidth?: number;
  /**
   * Maximum height of the panel in pixels before it scrolls. When `0`
   * (the default), the panel grows to use the available viewport height so the
   * whole form stays visible on tall screens, scrolling only if its content
   * would run past the screen edge.
   */
  maxHeight?: number;
  /** Background color. */
  backgroundColor?: string;
  /** Border radius. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom level. */
  minzoom?: number;
  /** Maximum zoom level. */
  maxzoom?: number;
}

/**
 * Internal state of the ChoroplethControl.
 */
export interface ChoroplethControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Current data URL. */
  url: string;
  /** Current layer name. */
  layerName: string;
  /** Current beforeId. */
  beforeId: string;
  /** Current format. */
  format: RemoteVectorFormat;
  /** Selected column for classification. */
  column: string;
  /** Current colormap. */
  colormap: ColormapName;
  /** Current classification scheme. */
  scheme: ChoroplethClassificationScheme;
  /** Number of classes. */
  k: number;
  /** Current opacity. */
  opacity: number;
  /** Whether to show outline. */
  showOutline: boolean;
  /** Outline color. */
  outlineColor: string;
  /** Whether 3D extrusion is enabled. */
  extrude: boolean;
  /** Scale factor for extrusion. */
  scaleFactor: number;
  /** Whether features are pickable. */
  pickable: boolean;
  /** Whether any layer is active. */
  hasLayer: boolean;
  /** Number of active layers. */
  layerCount: number;
  /** Active layer info. */
  layers: ChoroplethLayerInfo[];
  /** Loading state. */
  loading: boolean;
  /** Error message. */
  error: string | null;
  /** Status message. */
  status: string | null;
  /** Available numeric columns from loaded data. */
  availableColumns: string[];
}

/**
 * Choropleth-specific event types.
 */
export type ChoroplethEvent =
  | ComponentEvent
  | "layeradd"
  | "layerremove"
  | "error";

/**
 * Choropleth event handler function type.
 */
export type ChoroplethEventHandler = (event: {
  type: ChoroplethEvent;
  state: ChoroplethControlState;
  url?: string;
  error?: string;
  layerId?: string;
}) => void;

// ============================================================================
// STAC Layer Control Types
// ============================================================================

/**
 * Information about a STAC asset.
 */
export interface StacAssetInfo {
  /** Asset key in the STAC item. */
  key: string;
  /** URL to the asset. */
  href: string;
  /** Asset MIME type. */
  type: string;
  /** Asset title. */
  title?: string;
  /** Data type from raster:bands (e.g., 'uint8', 'uint16', 'float32'). */
  dataType?: string;
  /** Nodata value from raster:bands. */
  nodata?: number;
  /** Scale factor from raster:bands. */
  scale?: number;
  /** Offset from raster:bands. */
  offset?: number;
  /** Center wavelength in micrometers from eo:bands (for sorting). */
  centerWavelength?: number;
  /** Common band name from eo:bands (e.g., 'blue', 'green', 'red', 'nir'). */
  commonName?: string;
}

/**
 * Options for configuring the StacLayerControl.
 */
export interface StacLayerControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Layer ID to insert layers before. If not specified, layers are added on top. */
  beforeId?: string;
  /** Default STAC item URL to pre-fill. */
  defaultUrl?: string;
  /** Whether to automatically load the defaultUrl when control is added. Default: false. */
  loadDefaultUrl?: boolean;
  /** Default colormap name. Default: 'none'. */
  defaultColormap?: ColormapName | "none";
  /** Default rescale minimum. Default: 0. */
  defaultRescaleMin?: number;
  /** Default rescale maximum. Default: 255. */
  defaultRescaleMax?: number;
  /** Default opacity (0-1). Default: 1. */
  defaultOpacity?: number;
  /** Default layer name to pre-fill. If not specified, name is auto-generated. */
  defaultLayerName?: string;
  /** Whether layers are pickable (clickable to show info). Default: true. */
  defaultPickable?: boolean;
  /** Width of the panel in pixels. Default: 320. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels before scrolling. Default: 500. */
  maxHeight?: number;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the StacLayerControl.
 */
export interface StacLayerControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Current layer name (optional, auto-generated if empty). */
  layerName: string;
  /** Current STAC item URL. */
  stacUrl: string;
  /** Loaded STAC item. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stacItem: any | null;
  /** Available COG assets from the STAC item. */
  assets: StacAssetInfo[];
  /** Currently selected asset key (single band mode). */
  selectedAsset: string | null;
  /** Whether RGB composite mode is enabled. */
  rgbMode: boolean;
  /** Selected assets for RGB composite [R, G, B]. */
  rgbAssets: [string | null, string | null, string | null];
  /** Current colormap. */
  colormap: ColormapName | "none";
  /** Current rescale min. */
  rescaleMin: number;
  /** Current rescale max. */
  rescaleMax: number;
  /** Current opacity (0-1). */
  layerOpacity: number;
  /** Whether layers are pickable. */
  pickable: boolean;
  /** Whether any layer is currently active. */
  hasLayer: boolean;
  /** Number of active layers. */
  layerCount: number;
  /** Whether the control is loading. */
  loading: boolean;
  /** Error message if any. */
  error: string | null;
  /** Status message. */
  status: string | null;
}

/**
 * STAC-specific event types.
 */
export type StacLayerEvent =
  | ComponentEvent
  | "stacload"
  | "layeradd"
  | "layerremove"
  | "error";

/**
 * STAC event handler function type.
 */
export type StacLayerEventHandler = (event: {
  type: StacLayerEvent;
  state: StacLayerControlState;
  url?: string;
  error?: string;
  layerId?: string;
  assetKey?: string;
  layerName?: string;
}) => void;

/**
 * A STAC catalog configuration.
 */
export interface StacCatalog {
  /** Display name of the catalog. */
  name: string;
  /** STAC API endpoint URL. */
  url: string;
}

/**
 * A STAC collection from a catalog.
 */
export interface StacCollection {
  /** Collection ID. */
  id: string;
  /** Collection title. */
  title?: string;
  /** Collection description. */
  description?: string;
}

/**
 * A STAC item from a search result.
 */
export interface StacSearchItem {
  /** Item ID. */
  id: string;
  /** Item datetime. */
  datetime?: string;
  /** Item geometry (GeoJSON). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  geometry?: any;
  /** Item bounding box. */
  bbox?: [number, number, number, number];
  /** Full STAC item URL. */
  selfLink?: string;
  /** Full item properties. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  properties?: Record<string, any>;
  /** Item assets (bands, data files). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  assets?: Record<string, any>;
}

/**
 * Options for configuring the StacSearchControl.
 */
export interface StacSearchControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether the panel starts collapsed (button only). Default: true. */
  collapsed?: boolean;
  /** Width of the panel in pixels. Default: 360. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels. Default: undefined (no limit). */
  maxHeight?: number;
  /** Background color of the container. */
  backgroundColor?: string;
  /** Border radius for container. */
  borderRadius?: number;
  /** Opacity of the container (0-1). */
  opacity?: number;
  /** Font size in pixels. */
  fontSize?: number;
  /** Font color. */
  fontColor?: string;
  /** Predefined STAC catalogs. */
  catalogs?: StacCatalog[];
  /** Maximum number of items to return from search. Default: 20. */
  maxItems?: number;
  /** Default rescale minimum for visualization. Default: 0. */
  defaultRescaleMin?: number;
  /** Default rescale maximum for visualization. Default: 10000. */
  defaultRescaleMax?: number;
  /** Default colormap for single band visualization. Default: 'viridis'. */
  defaultColormap?: string;
  /** Whether to start in RGB mode. Default: true. */
  defaultRgbMode?: boolean;
  /** Whether to add search result footprints to the map. Default: true. */
  showFootprints?: boolean;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the StacSearchControl.
 */
export interface StacSearchControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Available catalogs. */
  catalogs: StacCatalog[];
  /** Currently selected catalog. */
  selectedCatalog: StacCatalog | null;
  /** Available collections from the selected catalog. */
  collections: StacCollection[];
  /** Currently selected collection. */
  selectedCollection: StacCollection | null;
  /** Search start date (ISO string). */
  startDate: string | null;
  /** Search end date (ISO string). */
  endDate: string | null;
  /** Maximum items to return. */
  maxItems: number;
  /** Query filter JSON string (e.g., {"eo:cloud_cover": {"lt": 10}}). */
  queryFilter: string;
  /** Search results (items). */
  items: StacSearchItem[];
  /** Currently selected item. */
  selectedItem: StacSearchItem | null;
  /** Rescale min value. */
  rescaleMin: number;
  /** Rescale max value. */
  rescaleMax: number;
  /** Whether in RGB mode (true) or single band mode (false). */
  isRgbMode: boolean;
  /** Selected colormap for single band mode. */
  colormap: string;
  /** Available assets/bands from the selected item. */
  availableAssets: string[];
  /** Selected band for single band mode. */
  selectedBand: string | null;
  /** Selected RGB bands. */
  rgbBands: { r: string | null; g: string | null; b: string | null };
  /** Whether any layer is currently active. */
  hasLayer: boolean;
  /** Whether the control is loading. */
  loading: boolean;
  /** Error message if any. */
  error: string | null;
  /** Status message. */
  status: string | null;
}

/**
 * STAC Search event types.
 */
export type StacSearchEvent =
  | ComponentEvent
  | "catalogselect"
  | "collectionsload"
  | "collectionselect"
  | "search"
  | "itemselect"
  | "display"
  | "error";

/**
 * STAC Search event handler function type.
 */
export type StacSearchEventHandler = (event: {
  type: StacSearchEvent;
  state: StacSearchControlState;
  catalog?: StacCatalog;
  collection?: StacCollection;
  item?: StacSearchItem;
  error?: string;
}) => void;

// ============================================================================
// MeasureControl Types
// ============================================================================

/**
 * Measurement unit for distance.
 */
export type DistanceUnit =
  | "meters"
  | "kilometers"
  | "miles"
  | "feet"
  | "yards"
  | "nautical-miles";

/**
 * Measurement unit for area.
 */
export type AreaUnit =
  | "square-meters"
  | "square-kilometers"
  | "square-miles"
  | "hectares"
  | "acres"
  | "square-feet";

/**
 * Measurement mode.
 */
export type MeasureMode = "distance" | "area" | "circle";

/**
 * Custom geometry calculator for MeasureControl, allowing hosts to supply
 * ellipsoidal geodesy (for example via GeographicLib) instead of the built-in
 * spherical approximation.
 *
 * Points use `{ lng, lat }` in degrees. Distances are in meters, areas in
 * square meters, and bearings in degrees clockwise from true north.
 */
export interface MeasureGeometryCalculator {
  /** Surface distance between two points in meters. */
  distance: (from: MeasurePoint, to: MeasurePoint) => number;
  /** Surface area of a polygon ring (unclosed or closed) in square meters. */
  area: (points: MeasurePoint[]) => number;
  /**
   * Optional initial forward azimuth from `from` to `to` in degrees clockwise
   * from true north. Falls back to the spherical bearing when omitted.
   */
  bearing?: (from: MeasurePoint, to: MeasurePoint) => number;
  /**
   * Optional destination point reached by traveling `distanceMeters` from
   * `start` along `bearingDegrees` (clockwise from true north). Used for
   * circle polygons and exact-segment entry. Falls back to the spherical
   * destination when omitted.
   */
  destination?: (
    start: MeasurePoint,
    distanceMeters: number,
    bearingDegrees: number,
  ) => MeasurePoint;
  /**
   * Optional area of a geodesic circle in square meters given its center and
   * radius in meters. Falls back to `Math.PI * radiusMeters ** 2` when omitted.
   */
  circleArea?: (center: MeasurePoint, radiusMeters: number) => number;
}

/**
 * Options for configuring the MeasureControl.
 */
export interface MeasureControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether to start collapsed. Default: true. */
  collapsed?: boolean;
  /** Default measurement mode. Default: 'distance'. */
  defaultMode?: MeasureMode;
  /** Default distance unit. Default: 'kilometers'. */
  distanceUnit?: DistanceUnit;
  /** Default area unit. Default: 'square-kilometers'. */
  areaUnit?: AreaUnit;
  /** Line color for distance measurements. Default: '#3b82f6'. */
  lineColor?: string;
  /** Line width for distance measurements. Default: 3. */
  lineWidth?: number;
  /** Fill color for area measurements. Default: 'rgba(59, 130, 246, 0.2)'. */
  fillColor?: string;
  /** Point color for vertices. Default: '#ef4444'. */
  pointColor?: string;
  /** Point radius for vertices. Default: 6. */
  pointRadius?: number;
  /** Whether to show segment distances. Default: true. */
  showSegments?: boolean;
  /** Whether to show total distance/area label. Default: true. */
  showTotal?: boolean;
  /** Number of decimal places for measurements. Default: 2. */
  precision?: number;
  /** Panel width in pixels. Default: 240. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels before scrolling. Default: 500. */
  maxHeight?: number;
  /**
   * Background color of the panel. When unset (default), the panel adapts to
   * the system light/dark theme via CSS custom properties.
   */
  backgroundColor?: string;
  /** Border radius in pixels. Default: 4. */
  borderRadius?: number;
  /** Opacity of the control (0-1). Default: 1. */
  opacity?: number;
  /** Font size in pixels. Default: 12. */
  fontSize?: number;
  /**
   * Font color of the panel. When unset (default), the panel text adapts to
   * the system light/dark theme via CSS custom properties.
   */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
  /**
   * Radius of the body being measured, in meters. Default: 6371000 (Earth's
   * mean radius).
   *
   * Distances and areas are lon/lat angles scaled by this radius, so it is the
   * single value that decides which body the readouts describe. Set it to
   * another body's mean radius (3389500 for Mars, 1737400 for the Moon) to
   * measure there, or call `MeasureControl.setRadius` to switch bodies after
   * the control is on the map.
   */
  radius?: number;
  /**
   * Optional custom geometry calculator (for example, ellipsoidal geodesy on
   * WGS 84 or a planetary ellipsoid). When provided, its methods replace the
   * built-in spherical Haversine, spherical-excess, bearing, and destination
   * formulas; omitted optional methods fall back to the spherical defaults
   * using `radius`.
   */
  calculator?: MeasureGeometryCalculator;
  /**
   * Draw lines (and polygon outlines) as great-circle paths instead of
   * straight lines between the clicked points. Default: false.
   *
   * In Web Mercator a straight segment is a rhumb line, which does not match a
   * geodesic distance. When true, every displayed segment is densified along
   * the great circle with no sub-segment longer than 10 km. This changes only
   * the geometry drawn on the map: stored points, measurements, events and
   * emitted geometry stay as the clicked points. Circle mode is unaffected.
   */
  geodesicLines?: boolean;
}

/**
 * A single measurement point.
 */
export interface MeasurePoint {
  /** Longitude. */
  lng: number;
  /** Latitude. */
  lat: number;
}

/**
 * A completed measurement.
 */
export interface Measurement {
  /** Unique identifier. */
  id: string;
  /** Measurement mode. */
  mode: MeasureMode;
  /** Points that define the measurement. */
  points: MeasurePoint[];
  /** Total distance in meters (for distance mode). */
  distance?: number;
  /** Total area in square meters (for area mode). */
  area?: number;
  /** Circle radius in meters (for circle mode). */
  radius?: number;
  /** Segment distances in meters. */
  segments?: number[];
}

/**
 * Internal state of the MeasureControl.
 */
export interface MeasureControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Current measurement mode. */
  mode: MeasureMode;
  /** Current distance unit. */
  distanceUnit: DistanceUnit;
  /** Current area unit. */
  areaUnit: AreaUnit;
  /** Whether currently drawing a measurement. */
  isDrawing: boolean;
  /** Current drawing points. */
  currentPoints: MeasurePoint[];
  /** Current measurement value (distance or area). */
  currentValue: number;
  /** Segment distances for current drawing. */
  currentSegments: number[];
  /** Completed measurements. */
  measurements: Measurement[];
}

/**
 * MeasureControl event types.
 */
export type MeasureEvent =
  | ComponentEvent
  | "modechange"
  | "unitchange"
  | "radiuschange"
  | "calculatorchange"
  | "drawstart"
  | "drawupdate"
  | "drawend"
  | "clear"
  | "measurementadd"
  | "measurementremove";

/**
 * MeasureControl event handler function type.
 */
export type MeasureEventHandler = (event: {
  type: MeasureEvent;
  state: MeasureControlState;
  measurement?: Measurement;
}) => void;

// ============================================================================
// SplitMapControl Types
// ============================================================================

/**
 * Split orientation.
 */
export type SplitOrientation = "vertical" | "horizontal";

/**
 * Options for configuring the SplitMapControl.
 */
export interface SplitMapControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Split orientation. Default: 'vertical'. */
  orientation?: SplitOrientation;
  /** Initial split position (0-1). Default: 0.5. */
  initialPosition?: number;
  /** Left/top layer ID. */
  leftLayer?: string;
  /** Right/bottom layer ID. */
  rightLayer?: string;
  /** Swiper line color. Default: '#ffffff'. */
  swiperColor?: string;
  /** Swiper line width. Default: 4. */
  swiperWidth?: number;
  /** Swiper handle size. Default: 40. */
  handleSize?: number;
  /** Whether to show layer labels. Default: true. */
  showLabels?: boolean;
  /** Label for left/top layer. Default: 'Before'. */
  leftLabel?: string;
  /** Label for right/bottom layer. Default: 'After'. */
  rightLabel?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the SplitMapControl.
 */
export interface SplitMapControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the split mode is active. */
  active: boolean;
  /** Current split position (0-1). */
  position: number;
  /** Split orientation. */
  orientation: SplitOrientation;
  /** Left layer ID. */
  leftLayer: string | null;
  /** Right layer ID. */
  rightLayer: string | null;
}

/**
 * SplitMapControl event types.
 */
export type SplitMapEvent =
  | ComponentEvent
  | "activate"
  | "deactivate"
  | "positionchange"
  | "layerchange";

/**
 * SplitMapControl event handler function type.
 */
export type SplitMapEventHandler = (event: {
  type: SplitMapEvent;
  state: SplitMapControlState;
}) => void;

// ============================================================================
// BookmarkControl Types
// ============================================================================

/**
 * A saved map bookmark/view.
 */
export interface MapBookmark {
  /** Unique identifier. */
  id: string;
  /** Bookmark name. */
  name: string;
  /** Center longitude. */
  lng: number;
  /** Center latitude. */
  lat: number;
  /** Zoom level. */
  zoom: number;
  /** Pitch (tilt). */
  pitch: number;
  /** Bearing (rotation). */
  bearing: number;
  /** Timestamp when created. */
  createdAt: number;
  /** Optional thumbnail data URL. */
  thumbnail?: string;
  /**
   * Optional id of the folder/group this bookmark belongs to. Matches the `id`
   * of a {@link MapBookmarkGroup}. A bookmark with no `groupId` (or one pointing
   * at a group that no longer exists) is treated as ungrouped. Only meaningful
   * when {@link BookmarkControlOptions.groupable} is enabled.
   */
  groupId?: string;
  /**
   * Optional host-defined state captured alongside the view (e.g. which layers
   * were visible). Produced by {@link BookmarkControlOptions.captureState} and
   * passed back to {@link BookmarkControlOptions.restoreState} when the
   * bookmark is opened. The control treats it as opaque and only persists it.
   */
  extra?: Record<string, unknown>;
}

/**
 * A folder/group that bookmarks can be organized into. Groups are flat (they do
 * not nest) and behave like the layer groups in a typical GIS layer panel:
 * bookmarks are dragged into them and the folder can be expanded or collapsed.
 * Only used when {@link BookmarkControlOptions.groupable} is enabled.
 */
export interface MapBookmarkGroup {
  /** Unique identifier. */
  id: string;
  /** Display name of the folder. */
  name: string;
  /** Whether the folder is collapsed (its members hidden) in the panel. */
  collapsed: boolean;
}

/**
 * Which bookmarks an export writes. "all" writes every bookmark; "selected"
 * writes only the ticked subset; "auto" writes the ticked subset when any are
 * selected (and selection is enabled), otherwise every bookmark.
 */
export type BookmarkExportMode = "auto" | "all" | "selected";

/**
 * Options for configuring the BookmarkControl.
 */
export interface BookmarkControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether to start collapsed. Default: true. */
  collapsed?: boolean;
  /** Initial bookmarks. Default: []. */
  bookmarks?: MapBookmark[];
  /** localStorage key for persistence. Default: null (no persistence). */
  storageKey?: string;
  /** Maximum number of bookmarks. Default: 20. */
  maxBookmarks?: number;
  /** Whether to generate thumbnails. Default: false. */
  generateThumbnails?: boolean;
  /** Fly-to animation duration in ms. Default: 1500. */
  flyToDuration?: number;
  /** Panel width in pixels. Default: 260. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels before scrolling. Default: 500. */
  maxHeight?: number;
  /**
   * Background color of the panel. When unset (default), the panel adapts to
   * the system light/dark theme via CSS custom properties.
   */
  backgroundColor?: string;
  /** Border radius in pixels. Default: 4. */
  borderRadius?: number;
  /** Font size in pixels. Default: 12. */
  fontSize?: number;
  /**
   * Font color of the panel. When unset (default), the panel text adapts to
   * the system light/dark theme via CSS custom properties.
   */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
  /**
   * Whether the panel can be resized by dragging its corner. Default: true.
   */
  resizable?: boolean;
  /**
   * Whether bookmarks can be reordered by dragging their grip handle.
   * Default: true.
   */
  reorderable?: boolean;
  /**
   * Whether each bookmark shows a checkbox so a subset can be selected for
   * export. When any are selected, Export only writes the selection; otherwise
   * it writes every bookmark. Default: false.
   */
  selectable?: boolean;
  /**
   * Capture host-defined state to store on a new bookmark (e.g. the set of
   * visible layers). The returned value is persisted verbatim as the
   * bookmark's `extra` and handed back to {@link restoreState} on open. Return
   * `undefined` to store nothing.
   */
  captureState?: () => Record<string, unknown> | undefined;
  /**
   * Restore host-defined state when a bookmark is opened. Receives the value
   * previously produced by {@link captureState} (or `undefined` if none).
   */
  restoreState?: (extra: Record<string, unknown> | undefined) => void;
  /**
   * When set together with {@link captureState}, the add form shows a checkbox
   * with this label that controls whether state is captured for the next
   * bookmark. When omitted, {@link captureState} (if provided) always runs.
   */
  captureStateLabel?: string;
  /**
   * Initial checked state of the {@link captureStateLabel} checkbox.
   * Default: true.
   */
  captureStateDefault?: boolean;
  /**
   * Optional explanatory text for the {@link captureStateLabel} checkbox. When
   * set, an info icon is rendered next to the label and this text is shown as
   * its tooltip (e.g. clarifying that the toggle applies per bookmark).
   */
  captureStateTooltip?: string;
  /**
   * Whether each bookmark card shows its zoom level and creation date below the
   * name. Default: true. Set to false for a cleaner list that leaves the name
   * as the only identifier.
   */
  showMetadata?: boolean;
  /**
   * Whether the footer shows a dedicated "Export All" button that always writes
   * every bookmark, independent of any export selection. When enabled and
   * {@link selectable} is on, a separate "Export Selected" button appears only
   * while one or more bookmarks are ticked. Default: false.
   */
  showExportAll?: boolean;
  /** Label for the Export button. Default: 'Export'. */
  exportLabel?: string;
  /**
   * Label for the Export button (or the dedicated selected-export button) when
   * one or more bookmarks are ticked for export. Default: 'Export Selected'.
   */
  exportSelectedLabel?: string;
  /** Label for the dedicated Export All button. Default: 'Export All'. */
  exportAllLabel?: string;
  /**
   * Whether bookmarks can be organized into folders/groups. When enabled, a
   * "New Folder" button appears, folders can be renamed/deleted/collapsed, and
   * bookmarks can be dragged into a folder (drop on its header) or out of one
   * (drop on an ungrouped bookmark). Folders persist alongside the bookmarks.
   * Default: false.
   */
  groupable?: boolean;
  /** Initial folders. Only used when {@link groupable} is enabled. Default: []. */
  groups?: MapBookmarkGroup[];
  /** Label for the "New Folder" button. Default: 'New Folder'. */
  newFolderLabel?: string;
  /**
   * Base name for folders created via the New Folder button; a number is
   * appended (e.g. "Folder 1", "Folder 2"). Default: 'Folder'.
   */
  defaultFolderName?: string;
}

/**
 * Internal state of the BookmarkControl.
 */
export interface BookmarkControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Saved bookmarks. */
  bookmarks: MapBookmark[];
  /** Folders/groups bookmarks can be organized into (when groupable). */
  groups: MapBookmarkGroup[];
  /** Currently selected bookmark ID. */
  selectedId: string | null;
}

/**
 * BookmarkControl event types.
 */
export type BookmarkEvent =
  | ComponentEvent
  | "add"
  | "remove"
  | "select"
  | "rename"
  | "clear"
  | "import"
  | "export"
  | "reorder"
  | "group-add"
  | "group-remove"
  | "group-rename"
  | "group-move";

/**
 * BookmarkControl event handler function type.
 */
export type BookmarkEventHandler = (event: {
  type: BookmarkEvent;
  state: BookmarkControlState;
  bookmark?: MapBookmark;
  group?: MapBookmarkGroup;
}) => void;

// ============================================================================
// PrintControl Types
// ============================================================================

/**
 * Colorbar configuration for print export.
 */
export interface PrintColorbarConfig {
  /** Whether to include the colorbar. Default: false. */
  enabled?: boolean;
  /** Colormap name or array of colors. */
  colormap?: ColormapName | string[];
  /** Minimum value for the colorbar. */
  vmin?: number;
  /** Maximum value for the colorbar. */
  vmax?: number;
  /** Label/title for the colorbar. */
  label?: string;
  /** Units to display after values. */
  units?: string;
  /** Orientation of the colorbar. Default: 'vertical'. */
  orientation?: "horizontal" | "vertical";
  /** Position of the colorbar on the exported image. Default: 'bottom-right'. */
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  /** Width of the gradient bar in pixels. Default: 20. */
  barThickness?: number;
  /** Length of the gradient bar in pixels. Default: 150. */
  barLength?: number;
  /** Number of tick marks. Default: 5. */
  tickCount?: number;
}

/**
 * Standard page size presets for print export. `'fit'` keeps the current map
 * canvas size (legacy behavior); the others are physical paper sizes.
 */
export type PrintPageSize =
  | "fit"
  | "a3"
  | "a4"
  | "a5"
  | "letter"
  | "legal"
  | "tabloid";

/**
 * Page orientation for print export. `'auto'` follows the map aspect ratio.
 */
export type PrintOrientation = "auto" | "portrait" | "landscape";

/**
 * How the map is fitted into the page content area when the map aspect ratio
 * differs from the page aspect ratio. `'contain'` letterboxes the whole map;
 * `'cover'` fills the page and crops the overflow.
 */
export type PrintFitMode = "contain" | "cover";

/**
 * Supported export formats for the PrintControl.
 */
export type PrintFormat = "png" | "jpeg" | "pdf" | "svg";

/**
 * Panel theme for the PrintControl.
 *
 * - `'auto'` (default) follows the system `prefers-color-scheme`.
 * - `'light'` / `'dark'` force the panel into that theme regardless of the
 *   system setting. Use this when the host application manages its own theme
 *   (e.g. a class toggled on `<html>`) so the panel can be kept in sync.
 */
export type PrintTheme = "auto" | "light" | "dark";

/**
 * Options for configuring the PrintControl.
 */
export interface PrintControlOptions {
  /** Position on the map. Default: 'top-right'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether to start collapsed. Default: true. */
  collapsed?: boolean;
  /**
   * Panel theme. `'auto'` (default) follows the system `prefers-color-scheme`.
   * Set to `'light'` or `'dark'` to force a theme when the host application
   * manages its own light/dark mode. Can be changed at runtime with
   * {@link PrintControl.setTheme}.
   */
  theme?: PrintTheme;
  /** Default image format. Default: 'png'. */
  format?: PrintFormat;
  /** JPEG quality (0-1). Default: 0.92. */
  quality?: number;
  /** Default filename (without extension). Default: 'map-export'. */
  filename?: string;
  /** Optional title text rendered on the exported image. */
  title?: string;
  /** Whether to include a north arrow in exports. Default: false. */
  includeNorthArrow?: boolean;
  /** Whether to include a scale bar in exports. Default: false. */
  includeScaleBar?: boolean;
  /** Colorbar configuration for exports. */
  colorbar?: PrintColorbarConfig;
  /** Title font size in pixels. Default: 24. */
  titleFontSize?: number;
  /** Title font color. Default: '#333333'. */
  titleFontColor?: string;
  /** Title background. Default: 'rgba(255,255,255,0.8)'. */
  titleBackground?: string;
  /** Whether to show size options (Current/Custom). Default: true. */
  showSizeOptions?: boolean;
  /** Width override for export (pixels). If not set, uses current canvas size. */
  width?: number;
  /** Height override for export (pixels). If not set, uses current canvas size. */
  height?: number;
  /**
   * Page size for export. `'fit'` (default) uses the current map canvas size
   * (or the Custom width/height) and preserves legacy behavior. Any paper
   * preset combines with `dpi` to determine the output pixel dimensions and is
   * used as the PDF/SVG page size.
   */
  pageSize?: PrintPageSize;
  /** Page orientation. `'auto'` (default) follows the map aspect ratio. */
  orientation?: PrintOrientation;
  /**
   * Output resolution in dots per inch. Combined with a paper `pageSize` it
   * determines the export pixel dimensions (pixels = inches x dpi). In `'fit'`
   * mode it scales the export resolution relative to the 96 DPI baseline (a
   * higher DPI produces a larger, higher-resolution image). Default: 96.
   */
  dpi?: number;
  /** Page margin in points (1/72 inch) around the map. Ignored for `'fit'`. Default: 0. */
  margin?: number;
  /** Background color filled behind the map and in the margins. Default: '#ffffff'. */
  pageBackground?: string;
  /**
   * How the map is fitted into the page content area when aspect ratios
   * differ. `'contain'` (default) letterboxes; `'cover'` crops. Ignored for
   * `'fit'`.
   */
  fitMode?: PrintFitMode;
  /** Whether to show the page options (size/orientation/DPI) in the panel. Default: true. */
  showPageOptions?: boolean;
  /** Panel width in pixels. Default: 280. */
  panelWidth?: number;
  /** Maximum height of the panel in pixels before scrolling. Default: 500. */
  maxHeight?: number;
  /**
   * Background color of the panel. When unset (default), the panel adapts to
   * the system light/dark theme via CSS custom properties.
   */
  backgroundColor?: string;
  /** Border radius in pixels. Default: 4. */
  borderRadius?: number;
  /** Opacity of the control (0-1). Default: 1. */
  opacity?: number;
  /** Font size in pixels. Default: 12. */
  fontSize?: number;
  /**
   * Font color of the panel. When unset (default), the panel text adapts to
   * the system light/dark theme via CSS custom properties.
   */
  fontColor?: string;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the PrintControl.
 */
export interface PrintControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the panel is collapsed. */
  collapsed: boolean;
  /** Current image format. */
  format: PrintFormat;
  /** JPEG quality (0-1). */
  quality: number;
  /** Current filename (without extension). */
  filename: string;
  /** Title text for export. */
  title: string;
  /** Whether to include a north arrow in exports. */
  includeNorthArrow: boolean;
  /** Whether to include a scale bar in exports. */
  includeScaleBar: boolean;
  /** Colorbar configuration for exports. */
  colorbar: PrintColorbarConfig;
  /** Whether an export is in progress. */
  exporting: boolean;
  /** Custom width (null = use current canvas size). */
  width: number | null;
  /** Custom height (null = use current canvas size). */
  height: number | null;
  /** Page size for export. */
  pageSize: PrintPageSize;
  /** Page orientation. */
  orientation: PrintOrientation;
  /** Output resolution in dots per inch. */
  dpi: number;
  /** Page margin in points. */
  margin: number;
  /** Background color filled behind the map and margins. */
  pageBackground: string;
  /** How the map is fitted into the page content area. */
  fitMode: PrintFitMode;
}

/**
 * PrintControl event types.
 */
export type PrintEvent = ComponentEvent | "export" | "copy" | "error";

/**
 * PrintControl event handler function type.
 */
export type PrintEventHandler = (event: {
  type: PrintEvent;
  state: PrintControlState;
  dataUrl?: string;
  error?: string;
}) => void;

// ============================================================================
// MinimapControl Types
// ============================================================================

/**
 * Options for configuring the MinimapControl.
 */
export interface MinimapControlOptions {
  /** Position on the map. Default: 'bottom-left'. */
  position?: ControlPosition;
  /** Custom CSS class name. */
  className?: string;
  /** Whether the control is initially visible. Default: true. */
  visible?: boolean;
  /** Whether to start collapsed (minimap hidden). Default: false. */
  collapsed?: boolean;
  /** Width of the minimap in pixels. Default: 250. */
  width?: number;
  /** Height of the minimap in pixels. Default: 180. */
  height?: number;
  /** Zoom offset relative to the main map. Default: -5. */
  zoomOffset?: number;
  /** Style for the minimap. Can be a StyleSpecification object or a URL string. */
  style?: string | object;
  /** Color of the viewport rectangle outline. Default: '#0078d7'. */
  viewportRectColor?: string;
  /** Opacity of the viewport rectangle fill. Default: 0.2. */
  viewportRectOpacity?: number;
  /** Whether the minimap can be toggled. Default: true. */
  toggleable?: boolean;
  /** Whether the minimap is interactive (click to navigate). Default: false. */
  interactive?: boolean;
  /** Minimum zoom level at which the control is visible. */
  minzoom?: number;
  /** Maximum zoom level at which the control is visible. */
  maxzoom?: number;
}

/**
 * Internal state of the MinimapControl.
 */
export interface MinimapControlState {
  /** Whether the control is visible. */
  visible: boolean;
  /** Whether the minimap panel is collapsed. */
  collapsed: boolean;
}

/**
 * Props for the React MinimapControl wrapper component.
 */
export interface MinimapControlReactProps extends MinimapControlOptions {
  /** MapLibre GL map instance. */
  map: Map;
  /** Callback fired when state changes. */
  onStateChange?: (state: MinimapControlState) => void;
}

/**
 * MinimapControl event types.
 */
export type MinimapEvent = ComponentEvent;

/**
 * MinimapControl event handler function type.
 */
export type MinimapEventHandler = (event: {
  type: MinimapEvent;
  state: MinimapControlState;
}) => void;

/**
 * Options for configuring the SpinGlobeControl.
 */
export interface SpinGlobeControlOptions {
  /** Rotation speed in degrees per second. Default: 10. */
  speed?: number;
  /** Whether to start spinning automatically when added to the map. Default: false. */
  spinOnLoad?: boolean;
  /** Whether to stop spinning when the user interacts with the map. Default: true. */
  pauseOnInteraction?: boolean;
  /** Whether the settings panel starts collapsed. Default: true. */
  collapsed?: boolean;
}

/**
 * Internal state of the SpinGlobeControl.
 */
export interface SpinGlobeControlState {
  /** Whether the globe is currently spinning. */
  spinning: boolean;
  /** Whether the settings panel is collapsed. */
  collapsed: boolean;
}

/**
 * SpinGlobeControl event types.
 */
export type SpinGlobeEvent = ComponentEvent | "spinstart" | "spinstop";

/**
 * Data passed to SpinGlobeControl event handlers.
 */
export interface SpinGlobeEventData {
  /** The event type. */
  type: SpinGlobeEvent;
  /** Current control state at the time of the event. */
  state: SpinGlobeControlState;
}

/**
 * SpinGlobeControl event handler function type.
 */
export type SpinGlobeEventHandler = (event: SpinGlobeEventData) => void;

/**
 * Tile layer type: XYZ or WMS.
 */
export type TileLayerType = "xyz" | "wms";

/**
 * Describes a single raster tile layer added via TileLayerControl.
 */
export interface TileLayerInfo {
  /** Unique ID used for the MapLibre source and layer. */
  id: string;
  /** Display name shown in the layer list. */
  name: string;
  /** The tile URL template. */
  url: string;
  /** Tile type: XYZ or WMS. */
  type: TileLayerType;
  /** WMS layers parameter (only for WMS type). */
  wmsLayers?: string;
  /** Current opacity (0-1). */
  opacity: number;
  /** Whether the layer is currently visible. */
  visible: boolean;
}

/**
 * Options for configuring the TileLayerControl.
 */
export interface TileLayerControlOptions {
  /** Whether the settings panel starts collapsed. Default: true. */
  collapsed?: boolean;
  /** Default tile type selection. Default: "xyz". */
  defaultType?: TileLayerType;
  /** Default tile URL to pre-fill (used when type is XYZ). */
  defaultUrl?: string;
  /** Default WMS endpoint URL (used when type switches to WMS). */
  defaultWmsUrl?: string;
  /** Default layer name to pre-fill. */
  defaultName?: string;
  /** Default WMS layers parameter. */
  defaultWmsLayers?: string;
  /** Default opacity for new layers. Default: 0.8. */
  defaultOpacity?: number;
  /** Tile size for raster sources. Default: 256. */
  tileSize?: number;
  /** Attribution string for sources. */
  attribution?: string;
}

/**
 * Internal state of the TileLayerControl.
 */
export interface TileLayerControlState {
  /** Whether the settings panel is collapsed. */
  collapsed: boolean;
  /** Currently added tile layers. */
  layers: TileLayerInfo[];
}

/**
 * TileLayerControl event types.
 */
export type TileLayerEvent =
  | ComponentEvent
  | "layeradd"
  | "layerremove"
  | "layervisibility"
  | "layeropacity";

/**
 * Data passed to TileLayerControl event handlers.
 */
export interface TileLayerEventData {
  /** The event type. */
  type: TileLayerEvent;
  /** Current control state at the time of the event. */
  state: TileLayerControlState;
  /** The layer affected by this event (if applicable). */
  layer?: TileLayerInfo;
}

/**
 * TileLayerControl event handler function type.
 */
export type TileLayerEventHandler = (event: TileLayerEventData) => void;
