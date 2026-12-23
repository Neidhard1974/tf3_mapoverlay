# Neidhard's TF3-MapOverlay

[English](README.md) · [Deutsch](README_de.MD) · [Français](README_fr.MD) · [Español](README_es.MD) · **简体中文** · [日本語](README_ja.MD) · [한국어](README_ko.MD) · [Русский](README_ru.MD)

本应用可为 Transport Fever 3 生成安装包，也可按需生成配套的高度图。所有计算均在浏览器中完成。获取地图数据和搜索地点需要联网。应用不会直接访问游戏或 Steam 文件夹。

[打开网页应用](https://neidhard1974.github.io/tf3_mapoverlay/)

## 选择地图区域

1. 选择语言，搜索地点或输入坐标。拖动红框可移动选区，拖动四角可等比例缩放，拖动顶部手柄可旋转。点击十字准星可让选区重新显示在视野中。
2. 选择地图大小和宽高比。更改任一选项都会将选框重置为 TF3 实际尺寸对应的 1:1 比例。比例尺以地图中心为准，数值为近似值。若实际尺寸与标称比例不符，应用会在导出前提示。
3. 通过“**保存**”和“**加载**”以 JSON 格式保存或恢复选区、语言、图层和地图视图。浏览器会在本地记住上次的选择。旧版 JSON 文件仍可使用，其中的安装路径会被忽略。更换网站时，可用 JSON 文件迁移设置。
4. 选择一个或多个图层。点击“**导出**”，开始导出并下载 ZIP 文件。文件名包含地区名称和游戏世界尺寸。无法获取地名时，改用坐标。

## 使用安装包

完整解压 ZIP 文件并打开 **INSTALL.txt**。安装说明和离线着色器工具使用导出时选择的语言。模组使用游戏语言，若不支持该语言则使用英语。

| 内容 | 用途 |
| --- | --- |
| `INSTALL.txt` | 地图大小、宽高比、安装、更新和还原说明 |
| `mods/Neidhard-TF3-MapOverlay/` | 完整的模组文件夹，包含 `content/terrain/maps.dds`、所选图层和游戏尺寸配置 |
| `Shader.html` | 用于检查、备份和修改本机着色器文件的离线工具 |
| `shader/overlay.glsl` | 工具内置的着色器扩展源码 |
| `install.json` | 选区、纹理图集和数据来源信息 |

修改文件前请关闭 TF3。工具支持已验证的 40464 版本原始着色器及指定的 T3 变体。如果已安装 Neidhard，请使用对应版本未经修改的备份。旧版安装程序将其保存在当时工作目录的 `backups/<ID>/0.bak` 中。请保留已有备份。工具会先提供备份下载。请确认备份已保存，再在文件资源管理器中替换文件。游戏更新后，请勿用旧版着色器覆盖新文件。

在地图叠加类模组中，仅启用 Neidhard's TF3-MapOverlay。启动时所有图层均关闭。点击地形图标即可选择图层。着色器从云底高度的小数部分读取图层掩码。天气变化可能重置显示状态。

## 高度图

“**高度图**”会生成 PNG 文件，不受已启用图层的影响。两次导出之间请保持选框不变，以确保图层与高度图对齐。将 PNG 复制到 `Steam/userdata/<ID>/3493540/local/heightmaps/`。在地图编辑器中选择相同的地图大小和宽高比。导出窗口和文件名均标明最低高度、最高高度和建议水位。

每次导出高度图时，默认启用高度缩放。海拔和水深以海平面为基准，按所选地图区域的比例缩放。比例为 1:2 时，海拔 600 米的山峰在游戏中为 300 米。如果旧项目中 X 轴和 Y 轴的缩放系数不同，垂直方向采用两者的几何平均值。如需保留原始高度，请在开始导出前取消勾选导出窗口中的高度缩放选项。两种模式的高度下限均为 −100 米。启用缩放时，先缩放再应用下限。

PNG 的每个高程点使用一个 16 位灰度值。每个轴的采样点数为游戏内长度（米）除以四，再加一个边界点。编码前，低于 −100 米的高度统一设为 −100 米。这样可以在水位为 0 米时保留海岸线，但会丢失该下限以下的深度差异。内陆水域和低于海平面的地形需单独调整水位。单一水位无法自动再现不同海拔的河流。

### 温带气候的生物群系蒙版

勾选“**生成生物群系数据**”（默认关闭）。导出完成后，点击“**下载 ZIP**”。ZIP 包含 `heightmaps/` 中的高度图 PNG、`biomes/` 中的 `_biomes.png` 蒙版和 `README.md`，还可选择导出 `_mountains.png` 和 `_rivers.png`。应用根据 OpenFreeMap 提供的 OpenStreetMap 数据和导出的地形估算景观类型。每棵树的具体位置由 TF3 决定。

将 ZIP 解压到 `Steam/userdata/<ID>/3493540/local/`。在 TF3 中选择“**温带**”气候以及相同的地图大小和宽高比。按显示的参数导入高度图，然后在“**生物群系**”选项卡中选择并应用蒙版，最后再放置物件。

河流蒙版本身不会改变地形。“**按水位调整河床**”默认关闭。启用后，应用会降低河床并平滑河岸，仅处理高出所选水位不超过 10 米（游戏内）的河段。整张地图共用一个水位（默认为 0 米），所有低于该水位的区域都会被淹没。

## 部署与开发

将 **`webapp/dist/` 中的全部内容**发布到静态 HTTPS 服务器，也可放在子目录中。服务器须为 JavaScript 模块、CSS 和 SVG 提供正确的 MIME 类型。应用使用模块化 Web Worker，请通过 HTTP(S) 加载。导出的 `Shader.html` 可直接在本地打开。

仅开发和构建需要 Node.js 22.12 或更高版本及 npm。请在 `webapp/` 目录中运行以下命令。

```sh
npm ci
npm test
npm run build
npm run preview
```

开发时也可使用 `npm run dev`。Vite 会在构建时打包 `mod/` 和 `shader/` 中的模板。请勿将游戏原始文件复制到代码仓库或网站服务器上。

## 数据来源与限制

应用会将搜索词及必要时的地图中心坐标发送给 [Photon](https://github.com/komoot/photon)。该公共服务仅适合偶尔查询。地图服务会收到所需的瓦片坐标。[OSM 标准地图](https://operations.osmfoundation.org/policies/tiles/)仅用于定位参考。

叠加层处理线程使用 OpenFreeMap 矢量数据和可选的 EOxCloudless 2024 影像。各图层存储在 8192 × 8192 的 BC1 纹理图集中。大范围选区的细节受瓦片缩放级别和纹理分辨率限制。卫星图层仅供非商业使用。高度图由最多 160 张 Terrarium 格式的 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 通过双线性插值生成。[数据来源与署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [Photon](https://photon.komoot.io/) · [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024), 已裁剪、旋转和缩放, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
