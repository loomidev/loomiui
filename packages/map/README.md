# @loomidev/map

`<loomi-map>` shades the regions of a map by value, and draws boundaries such as fields, routes
or sites. It reads GeoJSON or TopoJSON, so it needs no map service or API key.

```bash
npm install @loomidev/map lit
```

```js
import "@loomidev/map";
```

## Shading regions by value

Set `geo` to your map file and `data` to a list of `{ id, value }`. Each `id` is matched to a
region's own `id`.

```html
<loomi-map id="farmers"></loomi-map>

<script type="module">
  const map = document.getElementById("farmers");
  map.geo = await (await fetch("/ghana-regions.json")).json();
  map.data = [
    { id: "ashanti", value: 20005 },
    { id: "bono", value: 8120 },
  ];
</script>
```

If the ids are in a property of each region instead, name it with `id-key`. Region names come
from the `name` property, or the one you give as `label-key`.

```html
<loomi-map id-key="iso_code" label-key="region_name"></loomi-map>
```

Values are divided into `steps` equal ranges, from light to dark. Regions without a value are
shown in gray and listed as "No data". A `color` on a `data` entry replaces its shade.

For a TopoJSON file with several objects, choose one with `geo-object`.

## Drawing boundaries

`features` takes GeoJSON shapes and draws them over the regions, or on their own:

```js
map.features = {
  type: "Feature",
  properties: { name: "Plot 14" },
  geometry: { type: "Polygon", coordinates: [gpsPoints] },
};
```

Polygons, lines and points all work, and the map zooms to fit them.

### A street or satellite backdrop

Give `tile-url` the address of a raster tile server and `attribution` its credit line:

```html
<loomi-map
  zoomable
  tile-url="https://tiles.example.com/{z}/{x}/{y}.png"
  attribution="© Example Maps"
></loomi-map>
```

Visitors' browsers request the tiles directly from that server, which tells it which area they
are viewing. Check its terms: most free servers require a credit and limit heavy use.

Many servers have no close-up tiles for rural areas and send back a blank "not available"
image. Set `max-tile-zoom` to the closest level that has real imagery; zooming in further
enlarges those tiles instead.

### Framing the view

The map fits the shapes tightly. To show land around a small farm, give `bounds` an area that
must be in view, as `[west, south, east, north]`, or add space with `padding` (a percentage
of the width):

```js
map.bounds = [-1.62, 6.68, -1.58, 6.72];
```

```html
<loomi-map padding="10"></loomi-map>
```

## Choosing a region

With `selectable`, regions can be clicked or chosen from the keyboard. The map is a single tab
stop: arrow keys move to the nearest region in that direction, Home and End to the first and
last, and Enter or Space chooses it. When zoomed in, the map pans to the region you move to.

```js
map.addEventListener("loomi-map-select", (event) => {
  const { id, label, value, feature } = event.detail;
});
```

## Formatting values

Numbers are written for the page's `lang`, or the `locale` you set. `value-format` takes
[`Intl.NumberFormat` options](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#options):

```html
<loomi-map value-format='{"style":"percent"}'></loomi-map>
```

## What it doesn't do

- Longitude and latitude are drawn in Web Mercator, which enlarges areas near the poles. For
  another projection, pass a file whose coordinates are already projected.
- Shapes crossing the 180° meridian (parts of Russia and Fiji) are drawn stretched across the map
  unless the file splits them there.
- It has no vector tiles, labels on the map, or drawing tools. Use MapLibre or Leaflet for those.
- It doesn't group points that are close together into a count.

## Accessibility

Every region is named with its label and value for screen readers. With `selectable`, each one is
a button, and the map takes a single tab stop, with arrow keys between regions. Color is never the only way to read a value: it's also in the tooltip
and in the region's name.

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

The map fills its container and keeps its proportions, up to `--loomi-map-max-height`.

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Dark mode

Lines, tooltip and empty regions use the semantic tokens, so they follow the active theme. The shades stay the same.

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Attributes

| Attribute       | Default       | Description                                                             |
| --------------- | ------------- | ----------------------------------------------------------------------- |
| `geo`           | _(none)_      | Regions, as GeoJSON or TopoJSON. A property, or JSON in the attribute.  |
| `geo-object`    | first         | Which object of a TopoJSON file to draw.                                |
| `data`          | `[]`          | `{ id, value, label?, color? }` for each region. A property, or JSON.   |
| `features`      | _(none)_      | GeoJSON shapes drawn over the regions. A property, or JSON.             |
| `id-key`        | feature `id`  | The property that `data` ids refer to.                                  |
| `label-key`     | `name`        | The property holding each region's name.                                |
| `color`         | `primary`     | Palette color for the shades.                                           |
| `steps`         | `5`           | Number of shades, 2 to 9.                                               |
| `value-format`  | _(none)_      | `Intl.NumberFormat` options. A property, or JSON.                       |
| `locale`        | page's `lang` | Locale for numbers and built-in text.                                   |
| `show-legend`   | `true`        | Lists the value ranges under the map.                                   |
| `show-tooltip`  | `true`        | Shows a region's name and value on hover or focus.                      |
| `selectable`    | `false`       | Lets regions be chosen.                                                 |
| `selected`      | _(blank)_     | The id of the chosen region.                                            |
| `zoomable`      | `false`       | Adds zoom buttons, and dragging once zoomed in.                         |
| `tile-url`      | _(blank)_     | Raster tile address with `{z}`, `{x}` and `{y}`.                        |
| `attribution`   | _(blank)_     | Credit line for the tiles.                                              |
| `max-tile-zoom` | `19`          | Closest tile level to request; closer views enlarge these tiles.        |
| `bounds`        | _(none)_      | `[west, south, east, north]` that must be in view. A property, or JSON. |
| `padding`       | about `2`     | Space around the shapes, as a percentage of the width.                  |
| `label`         | `Map`         | Names the map for screen readers.                                       |

## Events

| Event              | Detail                          |
| ------------------ | ------------------------------- |
| `loomi-map-select` | `{ id, label, value, feature }` |

## Methods

`zoomIn()`, `zoomOut()` and `resetView()`.

## CSS custom properties

| Property                 | Default       | Description                    |
| ------------------------ | ------------- | ------------------------------ |
| `--loomi-map-max-height` | `32rem`       | Tallest the drawing gets.      |
| `--loomi-map-stroke`     | surface color | Lines between regions.         |
| `--loomi-map-empty`      | hover surface | Fill of regions with no value. |

Parts: `svg`, `region`, `boundary`, `legend`, `tooltip`.

## Dependencies

- `@loomidev/core`
