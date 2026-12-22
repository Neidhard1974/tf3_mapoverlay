# Neidhard's TF3-MapOverlay

[English](README.md) · [Deutsch](README_de.MD) · [Français](README_fr.MD) · [Español](README_es.MD) · [简体中文](README_zh.MD) · [日本語](README_ja.MD) · **한국어** · [Русский](README_ru.MD)

이 웹 앱은 Transport Fever 3 설치 패키지와 선택한 지역에 맞는 높이맵을 만듭니다. 높이맵은 필요할 때 따로 만들 수 있습니다. 모든 계산은 브라우저에서 이루어지며 지도 데이터와 장소 검색에는 인터넷 연결이 필요합니다. 앱은 게임이나 Steam 폴더에 직접 접근하지 않습니다.

[웹 앱 열기](https://neidhard1974.github.io/tf3_mapoverlay/)

## 지도 영역 선택

1. 언어를 선택하고 장소를 검색하거나 좌표를 입력하세요. 빨간색 테두리를 끌어 이동하고 모서리를 끌어 비율을 유지하며 크기를 조절하세요. 위쪽 손잡이로 회전할 수 있습니다. 조준선 아이콘을 누르면 선택 영역이 다시 화면에 들어옵니다.
2. 지도 크기와 가로세로비를 선택하세요. 둘 중 하나를 바꾸면 테두리가 TF3의 실제 크기에 맞춰 1:1로 초기화됩니다. 축척은 지도 중심을 기준으로 한 근삿값입니다. 실제 크기가 표시된 비율과 다르면 내보내기 전에 경고가 나타납니다.
3. **저장** 및 **불러오기**로 선택 영역, 언어, 레이어, 지도 보기를 JSON 파일에 저장하거나 복원하세요. 브라우저는 마지막 선택을 로컬에 저장합니다. 이전 JSON 파일도 사용할 수 있으며 기존 설치 경로는 무시됩니다. 사이트를 옮길 때도 JSON 파일로 설정을 가져올 수 있습니다.
4. 레이어를 하나 이상 선택하세요. **내보내기**를 누르고 내보내기를 시작한 다음 ZIP 파일을 다운로드하세요. 파일 이름에는 지역명과 게임 세계 크기가 포함됩니다. 지역명을 찾을 수 없으면 좌표를 사용합니다.

## 설치 패키지 사용

ZIP 파일을 모두 풀고 **INSTALL.txt** 파일을 여세요. 안내서와 오프라인 셰이더 도구는 내보낼 때 선택한 언어로 표시됩니다. 모드는 게임 언어를 사용하며 해당 언어를 지원하지 않으면 영어로 표시됩니다.

| 내용 | 용도 |
| --- | --- |
| `INSTALL.txt` | 지도 크기, 가로세로비, 설치, 업데이트 및 복원 방법 |
| `mods/Neidhard-TF3-MapOverlay/` | `content/terrain/maps.dds`, 선택한 레이어와 게임 크기 설정이 포함된 전체 모드 폴더 |
| `Shader.html` | 사용자의 셰이더 파일을 확인하고 백업 및 수정하는 오프라인 도구 |
| `shader/overlay.glsl` | 도구에 내장된 확장 기능의 소스 코드 |
| `install.json` | 선택 영역, 텍스처 아틀라스 및 데이터 출처 정보 |

변경하기 전에 TF3를 종료하세요. 도구는 빌드 40464의 검증된 원본 셰이더 또는 지원되는 T3 버전을 받습니다. 이미 Neidhard를 설치했다면 해당 버전의 수정되지 않은 백업을 사용하세요. 이전 설치 프로그램은 당시 작업 폴더의 `backups/<ID>/0.bak` 위치에 백업을 저장했습니다. 기존 백업은 보관하세요. 도구는 백업 다운로드를 먼저 제공합니다. 파일 탐색기에서 파일을 교체하기 전에 백업이 저장되었는지 확인하세요. 게임 업데이트 후 최신 셰이더를 이전 버전으로 덮어쓰지 마세요.

게임에서 오버레이 모드 중 Neidhard's TF3-MapOverlay만 활성화하세요. 처음에는 모든 레이어가 꺼져 있습니다. 지형 아이콘을 눌러 레이어를 선택하세요. 셰이더는 구름 하단 고도의 소수 부분에서 레이어 마스크를 읽습니다. 날씨가 바뀌면 표시 상태가 초기화될 수 있습니다.

## 높이맵

**높이맵** 기능은 활성 레이어와 관계없이 PNG를 만듭니다. 두 결과를 정확히 맞추려면 내보내기 사이에 테두리를 변경하지 마세요. PNG를 `Steam/userdata/<ID>/3493540/local/heightmaps/` 폴더로 복사하세요. 지도 편집기에서 같은 지도 크기와 가로세로비를 선택하세요. 최소 높이, 최대 높이, 권장 수위는 내보내기 창과 파일 이름에 표시됩니다.

높이맵을 내보낼 때마다 높이 조정 옵션이 기본으로 켜집니다. 해발 고도와 수심은 해수면을 기준으로 선택한 지도 영역과 같은 비율로 조정됩니다. 축척이 1:2이면 해발 600 m인 산봉우리가 게임에서는 300 m가 됩니다. 이전 프로젝트에서 X축과 Y축의 배율이 다르면 두 배율의 기하평균을 높이 방향에 적용합니다. 원래 고도를 유지하려면 내보내기를 시작하기 전에 내보내기 창에서 이 옵션을 끄세요. 두 경우 모두 하한은 −100 m이며, 높이를 조정할 때는 조정 후에 하한을 적용합니다.

PNG에는 각 고도 지점마다 16비트 회색조 값이 저장됩니다. 각 축의 지점 수는 게임 내 길이(미터)를 4로 나눈 값에 경계점 하나를 더한 수입니다. 인코딩 전에 −100 m 미만의 고도를 −100 m로 제한합니다. 수위가 0 m일 때 해안선을 유지하지만 하한보다 깊은 곳의 수심 차이는 사라집니다. 내륙 수역이나 해수면보다 낮은 땅에서는 수위를 개별적으로 조정하세요. 하나의 수위로는 고도가 다른 하천을 자동으로 재현할 수 없습니다.

## 호스팅 및 개발

정적 HTTPS 서버에 **`webapp/dist/` 폴더의 내용**을 배포하세요. 하위 디렉터리도 가능합니다. JavaScript 모듈, CSS 및 SVG에 올바른 MIME 유형을 지정하세요. 모듈 워커를 사용하므로 앱을 HTTP(S)로 열어야 합니다. 내보낸 `Shader.html` 파일은 로컬에서 직접 열 수 있습니다.

개발과 빌드에만 Node.js 22.12 이상과 npm이 필요합니다. `webapp/` 폴더에서 다음 명령을 실행하세요.

```sh
npm ci
npm test
npm run build
npm run preview
```

개발 중에는 `npm run dev` 명령도 사용할 수 있습니다. 빌드 시 Vite가 `mod/` 및 `shader/` 폴더의 템플릿을 포함합니다. 게임 원본 파일은 저장소나 웹 서버에 복사하지 마세요.

## 데이터 출처 및 제한 사항

앱은 검색어와 필요한 경우 지도 중심 좌표를 [Photon](https://github.com/komoot/photon) 서비스로 전송합니다. 공개 서비스는 간헐적인 검색에 적합합니다. 지도 서비스에는 필요한 타일 좌표가 전달됩니다. [OSM 기본 지도](https://operations.osmfoundation.org/policies/tiles/)는 위치 확인에만 사용합니다.

오버레이 워커는 OpenFreeMap 벡터 데이터와 선택 사항인 EOxCloudless 2024 영상을 사용합니다. 레이어를 8192 × 8192 크기의 BC1 텍스처 아틀라스에 저장합니다. 넓은 지역에서는 타일 확대 수준과 텍스처 해상도에 따라 세부 묘사가 제한됩니다. 위성 레이어는 비상업적 용도로만 사용하세요. 높이맵은 Terrarium 형식의 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 타일을 최대 160개까지 사용하여 이중 선형 보간으로 생성합니다. [출처 및 저작자 표시](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [Photon](https://photon.komoot.io/) · [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024), 자르기, 회전 및 크기 조정 적용, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
