import type {
  LoomiMapFeature,
  LoomiMapGeo,
  LoomiMapGeometry,
  LoomiMapPosition,
  LoomiMapTopology,
} from "./types.js";

type TopoGeometry = LoomiMapTopology["objects"][string];

/** Expands a TopoJSON object into GeoJSON features. */
export function topologyFeatures(topology: LoomiMapTopology, objectName = ""): LoomiMapFeature[] {
  const object = topology.objects?.[objectName] ?? Object.values(topology.objects ?? {})[0];
  if (!object) return [];
  const { transform } = topology;

  // Quantized arcs store each point as an offset from the one before it.
  const arcs = (topology.arcs ?? []).map((arc) => {
    if (!transform) return arc as LoomiMapPosition[];
    let x = 0;
    let y = 0;
    return arc.map((point): LoomiMapPosition => {
      x += point[0];
      y += point[1];
      return [
        x * transform.scale[0] + transform.translate[0],
        y * transform.scale[1] + transform.translate[1],
      ];
    });
  });
  const point = (p: LoomiMapPosition): LoomiMapPosition =>
    transform
      ? [
          p[0] * transform.scale[0] + transform.translate[0],
          p[1] * transform.scale[1] + transform.translate[1],
        ]
      : p;
  // A negative index means that arc reversed. Each arc starts where the last one ended.
  const line = (indexes: number[]): LoomiMapPosition[] =>
    indexes.flatMap((index, i) => {
      const arc = index < 0 ? [...(arcs[~index] ?? [])].reverse() : (arcs[index] ?? []);
      return i === 0 ? arc : arc.slice(1);
    });

  const geometry = (g: TopoGeometry): LoomiMapGeometry | null => {
    switch (g.type) {
      case "Polygon":
      case "MultiLineString":
        return { type: g.type, coordinates: (g.arcs as number[][]).map(line) };
      case "MultiPolygon":
        return {
          type: g.type,
          coordinates: (g.arcs as number[][][]).map((polygon) => polygon.map(line)),
        };
      case "LineString":
        return { type: g.type, coordinates: line(g.arcs as number[]) };
      case "Point":
        return { type: g.type, coordinates: point(g.coordinates as LoomiMapPosition) };
      case "MultiPoint":
        return { type: g.type, coordinates: (g.coordinates as LoomiMapPosition[]).map(point) };
      case "GeometryCollection":
        return {
          type: g.type,
          geometries: (g.geometries ?? [])
            .map(geometry)
            .filter((item): item is LoomiMapGeometry => item !== null),
        };
      default:
        return null;
    }
  };

  const members = object.type === "GeometryCollection" ? (object.geometries ?? []) : [object];
  return members.map((member) => ({
    type: "Feature",
    id: member.id,
    properties: member.properties ?? {},
    geometry: geometry(member),
  }));
}

/** The features in any GeoJSON or TopoJSON value. */
export function featuresOf(geo: LoomiMapGeo | null | undefined, object = ""): LoomiMapFeature[] {
  if (!geo || typeof geo !== "object") return [];
  if (geo.type === "Topology") return topologyFeatures(geo as LoomiMapTopology, object);
  if (geo.type === "FeatureCollection") {
    return (geo as { features?: LoomiMapFeature[] }).features ?? [];
  }
  if (geo.type === "Feature") return [geo as LoomiMapFeature];
  return [{ type: "Feature", properties: {}, geometry: geo as LoomiMapGeometry }];
}

interface Shapes {
  rings: LoomiMapPosition[][];
  lines: LoomiMapPosition[][];
  points: LoomiMapPosition[];
}

/** Flattens a geometry of any type into rings, open lines and points. */
export function shapesOf(geometry: LoomiMapGeometry | null): Shapes {
  const out: Shapes = { rings: [], lines: [], points: [] };
  const add = (g: LoomiMapGeometry | null): void => {
    if (!g) return;
    const c = g.coordinates;
    if (g.type === "Polygon") out.rings.push(...(c as LoomiMapPosition[][]));
    else if (g.type === "MultiPolygon") out.rings.push(...(c as LoomiMapPosition[][][]).flat());
    else if (g.type === "LineString") out.lines.push(c as LoomiMapPosition[]);
    else if (g.type === "MultiLineString") out.lines.push(...(c as LoomiMapPosition[][]));
    else if (g.type === "Point") out.points.push(c as LoomiMapPosition);
    else if (g.type === "MultiPoint") out.points.push(...(c as LoomiMapPosition[]));
    else g.geometries?.forEach(add);
  };
  add(geometry);
  return out;
}

export interface Projection {
  /** Map coordinates to viewBox units. */
  project(position: LoomiMapPosition): LoomiMapPosition;
  width: number;
  height: number;
  /** ViewBox units across the whole world, and where its top-left corner falls. Absent for planar data. */
  world?: { size: number; x: number; y: number };
}

const MAX_LATITUDE = 85.0511;

/** Web Mercator, as a fraction of the world's width from its top-left corner. */
function mercator([lon, lat]: LoomiMapPosition): LoomiMapPosition {
  const clamped = Math.max(-MAX_LATITUDE, Math.min(MAX_LATITUDE, lat));
  const sin = Math.sin((clamped * Math.PI) / 180);
  return [lon / 360 + 0.5, 0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)];
}

/**
 * Fits every shape into a `width`-wide box, keeping proportions. Longitude/latitude goes
 * through Web Mercator; coordinates outside that range are taken as already projected.
 */
export function fitProjection(shapes: Shapes[], width: number, padding: number): Projection {
  const groups = shapes.map((s) => [...s.rings.flat(), ...s.lines.flat(), ...s.points]);
  const planar = groups.some((g) =>
    g.some(([x, y]) => Math.abs(x) > 180.001 || Math.abs(y) > 90.001),
  );
  const raw = planar ? (p: LoomiMapPosition) => p : mercator;

  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const group of groups) {
    for (const position of group) {
      const [x, y] = raw(position);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (minX === Infinity) return { project: () => [0, 0], width, height: width * 0.6 };

  // A lone point has no extent; about a city block of the world is a usable window.
  const floor = planar ? 1 : 1e-5;
  const spanX = Math.max(maxX - minX, floor);
  const spanY = Math.max(maxY - minY, floor);
  const inner = width - padding * 2;
  // Very tall shapes are held to 1.4 times the width, very flat ones to a third of it.
  const height = Math.max(width / 3, Math.min(width * 1.4, (spanY / spanX) * inner + padding * 2));
  const scale = Math.min(inner / spanX, (height - padding * 2) / spanY);
  const offsetX = width / 2 - ((minX + maxX) / 2) * scale;
  const offsetY = height / 2 - ((minY + maxY) / 2) * scale;
  return {
    project: (position) => {
      const [x, y] = raw(position);
      return [x * scale + offsetX, y * scale + offsetY];
    },
    width,
    height,
    world: planar ? undefined : { size: scale, x: offsetX, y: offsetY },
  };
}

const round = (value: number): number => Math.round(value * 100) / 100;

/** SVG path data for a feature's rings and lines. */
export function pathOf({ rings, lines }: Shapes, projection: Projection): string {
  const draw = (positions: LoomiMapPosition[], close: boolean): string =>
    positions.length
      ? `M${positions.map((p) => projection.project(p).map(round).join(",")).join("L")}${close ? "Z" : ""}`
      : "";
  return (
    rings.map((ring) => draw(ring, true)).join("") + lines.map((line) => draw(line, false)).join("")
  );
}

export interface MapTile {
  url: string;
  x: number;
  y: number;
  size: number;
}

/**
 * The raster tiles covering `view`, at the zoom level whose pixels best match the screen,
 * but no closer than `maxZoom`: past it, the closest tiles are drawn larger instead.
 */
export function tilesFor(
  template: string,
  world: NonNullable<Projection["world"]>,
  view: { x: number; y: number; width: number; height: number; scale: number },
  maxZoom = 19,
): MapTile[] {
  const top = Math.max(0, Math.min(19, Math.floor(maxZoom) || 0));
  const zoom = Math.max(0, Math.min(top, Math.round(Math.log2((world.size * view.scale) / 256))));
  const count = 2 ** zoom;
  const size = world.size / count;
  const first = (start: number, origin: number) => Math.max(0, Math.floor((start - origin) / size));
  const last = (end: number, origin: number) =>
    Math.min(count - 1, Math.floor((end - origin) / size));
  const tiles: MapTile[] = [];
  for (let row = first(view.y, world.y); row <= last(view.y + view.height, world.y); row += 1) {
    for (let col = first(view.x, world.x); col <= last(view.x + view.width, world.x); col += 1) {
      tiles.push({
        url: template
          .replace("{z}", String(zoom))
          .replace("{x}", String(col))
          .replace("{y}", String(row)),
        x: world.x + col * size,
        y: world.y + row * size,
        size,
      });
    }
  }
  return tiles;
}
