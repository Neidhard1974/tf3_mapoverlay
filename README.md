# Neidhard's TF3-MapOverlay

**English** · [Deutsch](README_de.MD) · [Français](README_fr.MD) · [Español](README_es.MD) · [简体中文](README_zh.MD) · [日本語](README_ja.MD) · [한국어](README_ko.MD) · [Русский](README_ru.MD)

The web app creates an installation package for Transport Fever 3 and, optionally, a matching heightmap. Your browser performs all calculations. Map data and place searches require an internet connection. The app does not access your game or Steam folders directly.

[Open the web app](https://neidhard1974.github.io/tf3_mapoverlay/)

## Select a map area

1. Choose a language, then search for a place or enter coordinates. Drag the red frame to move it, resize it proportionally at the corners and rotate it using the top handle. Click the crosshair to bring the selection back into view.
2. Choose the map size and aspect ratio. Changing either resets the frame to the actual TF3 dimensions at 1:1 scale. The scale is approximate at the map centre. If the actual dimensions differ from the named format, the app warns you before export.
3. Use **Save** and **Load** to transfer your selection, language, layers and map view as JSON. The browser remembers your last selection locally. Older JSON files still work. The app ignores old installation paths. Use JSON to move your selection to another site.
4. Select one or more layers. Click **Export**, start the export and download the ZIP. Its name includes the region or fallback coordinates and the game world dimensions.

## Use the installation package

Extract the entire ZIP and open **INSTALL.txt**. The instructions and offline shader tool use the language selected at export. The mod follows the game language and falls back to English.

| Contents | Purpose |
| --- | --- |
| `INSTALL.txt` | Map size, aspect ratio, installation, updates and restoration |
| `mods/Neidhard-TF3-MapOverlay/` | Complete mod folder including `content/terrain/maps.dds`, selected layers and game dimensions |
| `Shader.html` | Offline tool to check, back up and modify your shader file |
| `shader/overlay.glsl` | Source code of the extension embedded in the tool |
| `install.json` | Selected area, texture atlas and data sources |

Close TF3 before making changes. The tool accepts the verified original shader from build 40464 or the supported T3 variant. For an existing Neidhard installation, use the unmodified backup for the corresponding version. The previous installer stored it under `backups/<ID>/0.bak` in the original working folder. Keep existing backups. The tool offers the backup for download first. Check that you saved it before replacing files in File Explorer. After a game update, never overwrite newer shaders with older versions.

Enable only Neidhard's TF3-MapOverlay among overlay mods. All layers start off. Click the terrain icon to select layers. The shader reads the layer mask from the fractional part of the cloud base altitude. Weather changes can reset the display.

## Heightmap

**Heightmap** creates a PNG regardless of which layers are active. Keep the frame unchanged between exports to align the results. Copy the PNG to `Steam/userdata/<ID>/3493540/local/heightmaps/`. Choose the same map size and aspect ratio in the editor. The export dialog and filename show the minimum, maximum and recommended water levels.

Each heightmap export starts with vertical scaling enabled. Heights and depths are scaled from sea level by the same factor as the selected area. At 1:2, a 600 m peak becomes 300 m in the game. If an older project uses different scale factors for X and Y, their geometric mean determines the vertical scale. To keep the original elevations for this export, clear the scaling checkbox in the heightmap dialog before starting. The −100 m floor applies in both modes, after any scaling.

The PNG stores one 16-bit grayscale value per elevation sample. Each axis has one sample per four game metres plus one boundary point. Elevations below −100 m are clipped to −100 m before encoding. This preserves the coastline at a water level of 0 m but discards depth differences below the limit. Adjust the water level for inland waters or land below sea level. A single water level cannot automatically represent rivers at different elevations.

### Biome masks for temperate maps

Enable **Generate biome data** (off by default). After the export finishes, select **Download ZIP**. The ZIP contains the heightmap PNG in `heightmaps/`, the `_biomes.png` mask in `biomes/`, and `README.md`. You can also include `_mountains.png` and `_rivers.png`. The app uses OpenStreetMap data from OpenFreeMap and the exported terrain to estimate landscape types. TF3 decides where individual trees grow.

Extract the ZIP into `Steam/userdata/<ID>/3493540/local/`. In TF3, choose the **Temperate** climate and the same map size and aspect ratio. Import the heightmap with the values shown, then select and apply the masks on the **Biomes** tab before placing assets.

The river mask alone leaves the terrain unchanged. **Adjust riverbeds to the water level** is off by default. It lowers sections of riverbed that lie no more than 10 in-game metres above the chosen water level and smooths the banks. One water level (default 0 m) applies across the map. All land below it floods.

## Hosting and development

Publish the **contents of `webapp/dist/`** on a static HTTPS server, optionally in a subdirectory. Serve JavaScript modules, CSS and SVG with the correct MIME types. Load the app over HTTP(S) for module workers. You can open the exported `Shader.html` directly as a local file.

Only development and builds require Node.js 22.12 or later and npm. Run these commands in `webapp/`.

```sh
npm ci
npm test
npm run build
npm run preview
```

For development, you can also run `npm run dev`. Vite bundles templates from `mod/` and `shader/` at build time. Keep original game files out of the repository and off the web server.

## Data sources and limitations

The app sends search terms and, when needed, the map centre to [Photon](https://github.com/komoot/photon). The public service is intended for occasional searches. Map services receive the required tile coordinates. The [standard OSM map](https://operations.osmfoundation.org/policies/tiles/) is used only for orientation.

The overlay worker uses OpenFreeMap vector data and optional EOxCloudless 2024 imagery. It stores layers in an 8192 × 8192 BC1 texture atlas. Tile zoom and texture resolution limit detail for large areas. The satellite layer is for non-commercial use. Heightmaps use bilinear interpolation of up to 160 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) in Terrarium format. [Sources and attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [Photon](https://photon.komoot.io/) · [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024), cropped, rotated and scaled, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
