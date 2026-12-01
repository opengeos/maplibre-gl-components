// Import styles
import "./lib/styles/common.css";
import "./lib/styles/colorbar.css";
import "./lib/styles/legend.css";
import "./lib/styles/html-control.css";
import "./lib/styles/basemap.css";
import "./lib/styles/terrain.css";
import "./lib/styles/search-control.css";
import "./lib/styles/vector-dataset.css";
import "./lib/styles/inspect-control.css";
import "./lib/styles/view-state.css";
import "./lib/styles/control-grid.css";
import "./lib/styles/cog-layer.css";
import "./lib/styles/zarr-layer.css";
import "./lib/styles/pmtiles-layer.css";
import "./lib/styles/add-vector.css";
import "./lib/styles/choropleth-control.css";
import "./lib/styles/stac-layer.css";
import "./lib/styles/stac-search.css";
import "./lib/styles/measure-control.css";
import "./lib/styles/bookmark-control.css";
import "./lib/styles/print-control.css";
import "./lib/styles/minimap-control.css";
import "./lib/styles/colorbar-gui-control.css";
import "./lib/styles/legend-gui-control.css";
import "./lib/styles/html-gui-control.css";

// Plugin CSS
import "maplibre-gl-geo-editor/style.css";
import "maplibre-gl-lidar/style.css";
import "maplibre-gl-planetary-computer/style.css";
import "maplibre-gl-splat/style.css";
import "maplibre-gl-streetview/style.css";
import "mapillary-js/dist/mapillary.css";
import "maplibre-gl-swipe/style.css";
import "maplibre-gl-usgs-lidar/style.css";

// Main entry point - Core exports
export { Colorbar } from "./lib/core/Colorbar";
export { Legend } from "./lib/core/Legend";
export { HtmlControl } from "./lib/core/HtmlControl";
export { BasemapControl } from "./lib/core/Basemap";
export { TerrainControl } from "./lib/core/Terrain";
export { SearchControl } from "./lib/core/SearchControl";
export { VectorDatasetControl } from "./lib/core/VectorDataset";
export { InspectControl } from "./lib/core/InspectControl";
export { ViewStateControl } from "./lib/core/ViewStateControl";
export { ControlGrid } from "./lib/core/ControlGrid";
export {
  addControlGrid,
  ALL_DEFAULT_CONTROLS,
  DEFAULT_EXCLUDE_LAYERS,
} from "./lib/addControlGrid";
export type { AddControlGridOptions } from "./lib/addControlGrid";
export { CogLayerControl } from "./lib/core/CogLayer";
export { ZarrLayerControl } from "./lib/core/ZarrLayer";
export {
  PMTilesLayerControl,
  pmtilesSourceLayerId,
} from "./lib/core/PMTilesLayer";
export { AddVectorControl } from "./lib/core/AddVector";
export { ChoroplethControl } from "./lib/core/ChoroplethControl";
export { StacLayerControl } from "./lib/core/StacLayer";
export { StacSearchControl } from "./lib/core/StacSearch";
export { MeasureControl, EARTH_RADIUS_METERS } from "./lib/core/MeasureControl";
export { BookmarkControl } from "./lib/core/BookmarkControl";
export { PrintControl } from "./lib/core/PrintControl";
export { MinimapControl } from "./lib/core/MinimapControl";
export { ColorbarGuiControl } from "./lib/core/ColorbarGuiControl";
export { LegendGuiControl } from "./lib/core/LegendGuiControl";
export { HtmlGuiControl } from "./lib/core/HtmlGuiControl";
export { SpinGlobeControl } from "./lib/core/SpinGlobeControl";
export { TileLayerControl } from "./lib/core/TileLayerControl";

// Adapters for layer control integration
export {
  CogLayerAdapter,
  ZarrLayerAdapter,
  PMTilesLayerAdapter,
  AddVectorAdapter,
  StacLayerAdapter,
} from "./lib/adapters";
export type { CustomLayerAdapter } from "./lib/adapters";

// Plugin re-exports
export { GeoEditor, GeoEditorLayerAdapter } from "maplibre-gl-geo-editor";
export { LidarControl, LidarLayerAdapter } from "maplibre-gl-lidar";
export {
  PlanetaryComputerControl,
  PlanetaryComputerLayerAdapter,
} from "maplibre-gl-planetary-computer";
export {
  GaussianSplatControl,
  GaussianSplatLayerAdapter,
} from "maplibre-gl-splat";
export { StreetViewControl } from "maplibre-gl-streetview";
export { SwipeControl } from "maplibre-gl-swipe";
export {
  UsgsLidarControl,
  UsgsLidarLayerAdapter,
} from "maplibre-gl-usgs-lidar";
export {
  MapScene,
  SceneTransform,
  Sun,
  Creator,
} from "@dvt3d/maplibre-three-plugin";

// Provider utilities
export {
  XYZSERVICES_URL,
  GOOGLE_BASEMAPS,
  buildTileUrl,
  generateThumbnailUrl,
  parseProviders,
  fetchProviders,
  groupBasemaps,
  filterBasemaps,
} from "./lib/utils/providers";

// Colormap exports
export {
  getColormap,
  isValidColormap,
  getColormapNames,
  COLORMAPS,
  viridis,
  plasma,
  inferno,
  magma,
  cividis,
  coolwarm,
  bwr,
  seismic,
  RdBu,
  RdYlBu,
  RdYlGn,
  spectral,
  jet,
  rainbow,
  turbo,
  terrain,
  ocean,
  hot,
  cool,
  gray,
  bone,
} from "./lib/colormaps";

// Utility exports
export {
  hexToRgb,
  rgbToHex,
  interpolateColor,
  getColorAtPosition,
  generateGradientCSS,
  clamp,
  formatNumericValue,
  generateId,
  debounce,
  throttle,
  classNames,
} from "./lib/utils";

// File helper exports
export {
  detectFormat,
  requiresDuckDB,
  requiresConversion,
  getAcceptedExtensions,
  isValidExtension,
  getFormatDisplayName,
  getFormatDescription,
  getFileExtension,
  readFileAsBuffer,
  GEOJSON_EXTENSIONS,
  SHAPEFILE_EXTENSIONS,
  GEOPACKAGE_EXTENSIONS,
  GEOPARQUET_EXTENSIONS,
  KML_EXTENSIONS,
  KMZ_EXTENSIONS,
  GPX_EXTENSIONS,
  FLATGEOBUF_EXTENSIONS,
  GML_EXTENSIONS,
  TOPOJSON_EXTENSIONS,
  CSV_EXTENSIONS,
  XLSX_EXTENSIONS,
  DXF_EXTENSIONS,
  SHPJS_EXTENSIONS,
  DUCKDB_EXTENSIONS,
  ADVANCED_EXTENSIONS,
  ALL_EXTENSIONS,
} from "./lib/utils/fileHelpers";

// Converter exports
export {
  getDuckDBConverter,
  DuckDBConverter,
  getShapefileConverter,
  ShapefileConverter,
} from "./lib/converters";

// Type exports
export type { MaplibreSampleDataset } from "./lib/core/sampleDropdown";
export type {
  ColorbarOptions,
  ColorbarState,
  LegendOptions,
  LegendState,
  LegendItem,
  HtmlControlOptions,
  HtmlControlState,
  BasemapControlOptions,
  BasemapControlState,
  BasemapItem,
  BasemapDisplayMode,
  BasemapEvent,
  TerrainControlOptions,
  TerrainControlState,
  TerrainEncoding,
  TerrainEvent,
  TerrainEventHandler,
  SearchControlOptions,
  SearchControlState,
  SearchResult,
  SearchEvent,
  SearchEventHandler,
  VectorDatasetControlOptions,
  VectorDatasetControlState,
  VectorDatasetControlReactProps,
  LoadedDataset,
  VectorLayerStyle,
  VectorDatasetEvent,
  VectorDatasetEventHandler,
  VectorFormat,
  ConversionProgress,
  ConversionProgressCallback,
  InspectControlOptions,
  InspectControlState,
  InspectedFeature,
  InspectHighlightStyle,
  InspectEvent,
  InspectEventHandler,
  ViewStateControlOptions,
  ViewStateControlState,
  ViewStateEvent,
  ViewStateEventHandler,
  ControlGridOptions,
  ControlGridState,
  DefaultControlName,
  ControlGridReactProps,
  ControlGridEvent,
  ControlGridEventHandler,
  CogLayerControlOptions,
  CogLayerControlState,
  CogLayerEvent,
  CogLayerEventHandler,
  CogLayerInfo,
  ZarrLayerControlOptions,
  ZarrLayerControlState,
  ZarrLayerEvent,
  ZarrLayerEventHandler,
  ZarrLayerInfo,
  ZarrLayerAddOptions,
  ZarrLocalStore,
  ZarrLocalStoreProvider,
  ZarrReadableStore,
  PMTilesLayerControlOptions,
  PMTilesLayerControlState,
  PMTilesLayerEvent,
  PMTilesLayerEventHandler,
  PMTilesLayerInfo,
  PMTilesTileType,
  AddVectorControlOptions,
  AddVectorControlState,
  AddVectorEvent,
  AddVectorEventHandler,
  AddVectorInputMode,
  AddVectorLayerInfo,
  RemoteVectorFormat,
  ChoroplethControlOptions,
  ChoroplethControlState,
  ChoroplethEvent,
  ChoroplethEventHandler,
  ChoroplethLayerInfo,
  ChoroplethClassificationScheme,
  StacLayerControlOptions,
  StacLayerControlState,
  StacLayerEvent,
  StacLayerEventHandler,
  StacAssetInfo,
  StacSearchControlOptions,
  StacSearchControlState,
  StacSearchEvent,
  StacSearchEventHandler,
  StacCatalog,
  StacCollection,
  StacSearchItem,
  MeasureControlOptions,
  MeasureControlState,
  MeasureGeometryCalculator,
  MeasureEvent,
  MeasureEventHandler,
  MeasureMode,
  MeasurePoint,
  Measurement,
  DistanceUnit,
  AreaUnit,
  BookmarkControlOptions,
  BookmarkControlState,
  BookmarkEvent,
  BookmarkEventHandler,
  BookmarkExportMode,
  MapBookmark,
  MapBookmarkGroup,
  PrintControlOptions,
  PrintControlState,
  PrintColorbarConfig,
  PrintEvent,
  PrintEventHandler,
  PrintTheme,
  MinimapControlOptions,
  MinimapControlState,
  MinimapEvent,
  MinimapEventHandler,
  ColormapName,
  ColorStop,
  ControlPosition,
  ColorbarOrientation,
  TickConfig,
  ComponentEvent,
  ComponentEventHandler,
  ColormapDefinition,
  ColorbarGuiControlOptions,
  GuiOutputStyle,
  ColorbarGuiControlState,
  ColorbarGuiEvent,
  ColorbarGuiEventHandler,
  LegendGuiControlOptions,
  LegendGuiControlState,
  LegendGuiEvent,
  LegendGuiEventHandler,
  HtmlGuiControlOptions,
  HtmlGuiControlState,
  HtmlGuiEvent,
  HtmlGuiEventHandler,
  SpinGlobeControlOptions,
  SpinGlobeControlState,
  SpinGlobeEvent,
  SpinGlobeEventData,
  SpinGlobeEventHandler,
  TileLayerType,
  TileLayerInfo,
  TileLayerControlOptions,
  TileLayerControlState,
  TileLayerEvent,
  TileLayerEventData,
  TileLayerEventHandler,
} from "./lib/core/types";

// Converter types
export type {
  ConversionResult,
  ConversionMetadata,
  VectorConverter,
} from "./lib/converters";

// Auto-install Map.prototype.addControlGrid
// Named import, not a default one: MapLibre v6 is ESM-only and dropped its
// default export. (Patching Map.prototype still works on v6 — it is the
// module namespace, not the prototype, that became immutable.)
import { Map as MapLibreMap } from "maplibre-gl";
import { installAddControlGrid } from "./lib/addControlGrid";
installAddControlGrid(MapLibreMap);
