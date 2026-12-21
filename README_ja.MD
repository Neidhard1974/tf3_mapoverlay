# Neidhard's TF3-MapOverlay

[English](README.md) · [Deutsch](README_de.MD) · [Français](README_fr.MD) · [Español](README_es.MD) · [简体中文](README_zh.MD) · **日本語** · [한국어](README_ko.MD) · [Русский](README_ru.MD)

このアプリは Transport Fever 3 のインストールパッケージと、必要に応じて同じ範囲の高さマップを作成します。計算はすべてブラウザーで行います。地図データの取得と地名検索にはインターネット接続が必要です。ゲームや Steam のフォルダーに直接アクセスすることはありません。

[ウェブアプリを開く](https://neidhard1974.github.io/tf3_mapoverlay/)

## 地図の範囲を選ぶ

1. 言語を選び、地名を検索するか座標を入力します。赤い枠をドラッグして移動し、四隅をドラッグして縦横比を保ったまま拡大・縮小します。上部のハンドルで回転できます。照準アイコンを押すと選択範囲が再び画面に収まります。
2. マップのサイズと縦横比を選択します。どちらかを変更すると、枠は TF3 の実寸に合わせて縮尺 1:1 に戻ります。縮尺は地図の中心でのおおよその値です。実寸が表記上の比率と異なる場合は、出力前に警告が表示されます。
3. 「**保存**」と「**読込**」で選択範囲、言語、レイヤー、地図の表示状態を JSON ファイルに保存したり復元したりできます。前回の選択はブラウザーに保存されます。旧版の JSON も使用できますが、以前のインストールパスは無視されます。別のサイトに移る際にも JSON で設定を引き継げます。
4. レイヤーを 1 つ以上選び、「**エクスポート**」を押して出力を開始し、ZIP をダウンロードします。ファイル名には地域名とゲーム世界の寸法が入ります。地域名が不明な場合は座標を使用します。

## インストールパッケージの使い方

ZIP をすべて展開して **INSTALL.txt** を開きます。説明書とオフラインのシェーダーツールは出力時に選んだ言語で表示されます。MOD はゲームの言語を使用し、未対応の場合は英語で表示されます。

| 内容 | 用途 |
| --- | --- |
| `INSTALL.txt` | マップのサイズと縦横比、インストール、更新、復元の手順 |
| `mods/Neidhard-TF3-MapOverlay/` | `content/terrain/maps.dds`、選択レイヤー、ゲーム内寸法の設定を含む MOD フォルダー一式 |
| `Shader.html` | 手元のシェーダーファイルを確認、バックアップ、変更するオフラインツール |
| `shader/overlay.glsl` | ツールに組み込まれた拡張機能のソースコード |
| `install.json` | 選択範囲、テクスチャアトラス、データ提供元の情報 |

変更前に TF3 を終了してください。ツールはビルド 40464 の検証済みオリジナルシェーダーと対応する T3 版を受け付けます。Neidhard を導入済みの場合は、該当バージョンの未変更のバックアップを使用します。旧インストーラーの保存先は当時の作業フォルダー内の `backups/<ID>/0.bak` です。既存のバックアップは保管してください。ツールでは最初にバックアップをダウンロードできます。保存を確認してからエクスプローラーでファイルを置き換えてください。ゲーム更新後に新しいシェーダーを旧版で上書きしないでください。

ゲーム内のオーバーレイ MOD は Neidhard's TF3-MapOverlay だけを有効にします。起動時はすべてのレイヤーがオフです。地形アイコンからレイヤーを選択できます。シェーダーは雲底高度の小数部分からレイヤーマスクを読み取ります。天候の変化で表示がリセットされることがあります。

## 高さマップ

「**高さマップ**」では有効なレイヤーに関係なく PNG を作成します。位置を合わせるため、両方の出力が終わるまで枠を変更しないでください。PNG を `Steam/userdata/<ID>/3493540/local/heightmaps/` にコピーします。マップエディターで同じサイズと縦横比を選択します。最低高度、最高高度、推奨水位は出力画面とファイル名に表示されます。

PNG は標高点ごとに 16 ビットのグレースケール値を格納します。各軸の点数はゲーム内の長さ（メートル）を 4 で割り、境界の 1 点を加えた値です。−100 m 未満の標高は符号化前に −100 m に制限します。水位 0 m で海岸線を維持できますが、下限より深い部分の高低差は失われます。内陸の水域や海面より低い土地では水位を個別に調整してください。標高の異なる河川を単一の水位で自動的に再現することはできません。

## 公開と開発

静的 HTTPS サーバーに **`webapp/dist/` の中身**を配置します。サブディレクトリでも構いません。JavaScript モジュール、CSS、SVG を適切な MIME タイプで配信してください。モジュール形式の Web Worker を使うため、アプリは HTTP(S) 経由で開きます。出力された `Shader.html` はローカルファイルとして直接開けます。

Node.js 22.12 以降と npm が必要なのは開発とビルドのときだけです。`webapp/` で次のコマンドを実行します。

```sh
npm ci
npm test
npm run build
npm run preview
```

開発時には `npm run dev` も使えます。Vite がビルド時に `mod/` と `shader/` のテンプレートを組み込みます。ゲームのオリジナルファイルをリポジトリやウェブサーバーにコピーしないでください。

## データ提供元と制限

検索語と、必要に応じて地図の中心座標を [Photon](https://github.com/komoot/photon) に送信します。公開サービスは低頻度の検索向けです。地図サービスには必要なタイル座標が送られます。[OSM 標準地図](https://operations.osmfoundation.org/policies/tiles/)は位置確認専用です。

オーバーレイ処理には OpenFreeMap のベクトルデータと、必要に応じて EOxCloudless 2024 の画像を使います。各レイヤーを 8192 × 8192 の BC1 テクスチャアトラスに格納します。広い範囲ではタイルのズームレベルとテクスチャ解像度によって細部の表現が制限されます。衛星画像は非営利目的に限り利用できます。高さマップは Terrarium 形式の [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) を最大 160 枚使い、双線形補間で生成します。[出典とクレジット](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [Photon](https://photon.komoot.io/) · [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024), 切り抜き・回転・拡大縮小済み, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
