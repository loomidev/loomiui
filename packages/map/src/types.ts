export type LoomiMapPosition = [number, number];

export interface LoomiMapGeometry {
  type: string;
  coordinates?: unknown;
  geometries?: LoomiMapGeometry[];
}

export interface LoomiMapFeature {
  type: "Feature";
  id?: string | number;
  properties?: Record<string, unknown> | null;
  geometry: LoomiMapGeometry | null;
}

interface TopoGeometry {
  type: string;
  id?: string | number;
  properties?: Record<string, unknown> | null;
  arcs?: unknown;
  coordinates?: unknown;
  geometries?: TopoGeometry[];
}

/** A TopoJSON file. */
export interface LoomiMapTopology {
  type: "Topology";
  objects: Record<string, TopoGeometry>;
  arcs: number[][][];
  transform?: { scale: [number, number]; translate: [number, number] };
}

/** GeoJSON (a FeatureCollection, Feature, or bare geometry) or a TopoJSON topology. */
export type LoomiMapGeo =
  | { type: "FeatureCollection"; features: LoomiMapFeature[] }
  | LoomiMapFeature
  | LoomiMapTopology
  | LoomiMapGeometry;

export interface LoomiMapDatum {
  /** Matches a feature's `id`, or its `id-key` property. */
  id: string | number;
  value: number;
  /** Replaces the feature's own name. */
  label?: string;
  /** A palette name or CSS color, instead of the color the value would get. */
  color?: string;
}

export interface LoomiMapSelectDetail {
  id: string;
  label: string;
  /** `undefined` when `data` has no entry for the region. */
  value: number | undefined;
  feature: LoomiMapFeature;
}
