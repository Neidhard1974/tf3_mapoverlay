# Neidhard's TF3-MapOverlay

[English](README.md) · **Deutsch** · [Français](README_fr.MD) · [Español](README_es.MD) · [简体中文](README_zh.MD) · [日本語](README_ja.MD) · [한국어](README_ko.MD) · [Русский](README_ru.MD)

Die WebApp erstellt ein Installationspaket für Transport Fever 3 und auf Wunsch eine passende Heightmap. Alle Berechnungen laufen im Browser. Für Kartendaten und Ortssuche ist eine Internetverbindung erforderlich. Die App greift nicht direkt auf Spiel- oder Steam-Ordner zu.

[WebApp öffnen](https://neidhard1974.github.io/tf3_mapoverlay/)

## Karte auswählen

1. Sprache wählen, Ort suchen oder Koordinaten eingeben. Den roten Rahmen verschieben, an den Ecken proportional skalieren und am oberen Griff drehen. Das Fadenkreuz bringt die Auswahl in die Ansicht zurück.
2. Kartengröße und Seitenverhältnis wählen. Jede Änderung setzt den Rahmen auf die tatsächlichen TF3-Maße bei 1:1 zurück. Der Maßstab gilt näherungsweise am Kartenmittelpunkt. Bei abweichenden Formatnamen zeigt die App vor dem Export eine Warnung.
3. Über „Speichern“ und „Laden“ die Auswahl einschließlich Sprache, Ebenen und Kartenansicht als JSON sichern oder wiederverwenden. Der Browser merkt sich die letzte Auswahl lokal. Alte JSON-Dateien funktionieren weiterhin. Alte Installationspfade werden ignoriert. Wer die Website wechselt, kann die Auswahl per JSON mitnehmen.
4. Eine oder mehrere Ebenen wählen. Unter „Exportieren“ den Export starten und anschließend die ZIP-Datei herunterladen. Der Name enthält die Kartenregion oder ersatzweise die Koordinaten und die Maße der Spielwelt.

## Installationspaket benutzen

Entpacke das ZIP vollständig und öffne **INSTALL.txt**. Die Anleitung und das lokale Shader-Werkzeug verwenden die beim Export ausgewählte Sprache. Die Mod selbst verwendet die Spielsprache mit Englisch als Ersatz.

| Inhalt | Verwendung |
| --- | --- |
| `INSTALL.txt` | Kartengröße, Seitenverhältnis, Installation, Update und Wiederherstellung |
| `mods/Neidhard-TF3-MapOverlay/` | Vollständiger Modordner einschließlich `content/terrain/maps.dds`, Ebenenauswahl und Spielmaßen |
| `Shader.html` | Offline-Werkzeug zum Prüfen, Sichern und Anpassen der eigenen Shaderdatei |
| `shader/overlay.glsl` | Quelltext des bereits in das Werkzeug eingebetteten Zusatzes |
| `install.json` | Angaben zum Ausschnitt, zum Texturatlas und zu den Datenquellen |

Schließe TF3 vor Änderungen. Das Werkzeug akzeptiert die geprüfte Originaldatei von Build 40464 oder die unterstützte T3-Variante. Bei einer vorhandenen Neidhard-Installation die unveränderte Sicherung der passenden Version verwenden. Der frühere Installer hat sie im damaligen Arbeitsordner unter `backups/<ID>/0.bak` abgelegt. Vorhandene Sicherungen aufheben. Das Werkzeug bietet die Sicherung zuerst zum Download an. Prüfe, dass sie gespeichert wurde, bevor du Dateien im Explorer ersetzt. Nach einem Spielupdate keine alten Shader über neuere Dateien kopieren.

Aktiviere im Spiel nur Neidhard's TF3-MapOverlay als Overlay-Mod. Alle Ebenen starten ausgeschaltet. Über das Geländesymbol öffnet sich die Ebenenauswahl. Der Shader übernimmt die Maske über die Nachkommastellen der Wolkenuntergrenze. Wetteränderungen können die Anzeige zurücksetzen.

## Heightmap

„Heightmap“ erzeugt die PNG unabhängig von den aktivierten Ebenen. Für deckungsgleiche Ergebnisse zwischen beiden Exporten den Rahmen unverändert lassen. Kopiere die PNG in `Steam/userdata/<ID>/3493540/local/heightmaps/`. Im Karteneditor dieselbe Kartengröße und dasselbe Seitenverhältnis wählen. Mindesthöhe, Maximalhöhe und empfohlene Wasserhöhe stehen im Exportdialog und im Dateinamen.

Bei jedem Heightmap-Export ist „Höhenskalierung passend zur Kartenskalierung“ voreingestellt. Die App skaliert Höhen und Tiefen vom Meeresspiegel aus im selben Maßstab wie den Kartenausschnitt. Bei 1:2 liegt ein 600 m hoher Gipfel im Spiel auf 300 m. Bei älteren Projekten mit unterschiedlichen Maßstäben für X und Y gilt für die Höhe das geometrische Mittel beider Faktoren. Für Originalhöhen entferne vor dem Start das Häkchen im Exportfenster. Die Untergrenze von −100 m gilt in beiden Fällen und greift nach einer eventuellen Skalierung.

Die PNG enthält einen 16-Bit-Grauwert pro Höhenpunkt. Je Achse gilt Spielmeter geteilt durch vier plus ein Randpunkt. Höhen unter −100 m werden vor dem Kodieren auf −100 m begrenzt. Das erhält bei Wasserhöhe 0 m die Küstenlinie, verliert aber Tiefenunterschiede unterhalb der Grenze. Für Binnengewässer oder Land unter dem Meeresspiegel den Wasserstand individuell wählen. Ein gemeinsamer Wasserstand bildet Flüsse auf verschiedenen Höhen nicht automatisch ab.

### Biomdaten für gemäßigtes Klima

Aktiviere **Biomdaten erstellen** (standardmäßig aus). Klicke nach dem Export auf **ZIP herunterladen**. Das ZIP enthält die Heightmap als PNG in `heightmaps/`, die Maske `_biomes.png` in `biomes/` und eine `README.md`. Optional kannst du `_mountains.png` und `_rivers.png` hinzufügen. Aus den OpenStreetMap-Daten von OpenFreeMap und dem exportierten Relief leitet die App die Landschaftstypen näherungsweise ab. Wo einzelne Bäume stehen, bestimmt TF3.

Entpacke das ZIP in `Steam/userdata/<ID>/3493540/local/`. Wähle in TF3 das Klima **Gemäßigt** sowie dieselbe Kartengröße und dasselbe Seitenverhältnis. Importiere die Heightmap mit den angezeigten Werten. Wähle anschließend im Reiter **Biome** die Masken aus und wende sie an, bevor du Objekte platzierst.

Die Flussmaske allein lässt das Gelände unverändert. **Flussbetten an die Wasserhöhe anpassen** ist standardmäßig aus. Die Option senkt Flussabschnitte ab, die bis zu 10 Spielmeter über dem gewählten Pegel liegen, und glättet die Ufer. Der Pegel (standardmäßig 0 m) gilt für die gesamte Karte. Alle tiefer liegenden Flächen werden überflutet.

## Betrieb und Entwicklung

Für die Veröffentlichung den **Inhalt von `webapp/dist/`** auf einem statischen HTTPS-Webserver bereitstellen. Auch ein Unterverzeichnis ist möglich. Der Host muss JavaScript-Module, CSS und SVG mit dem richtigen MIME-Typ ausliefern. Die WebApp selbst wegen der Modul-Worker über HTTP(S) laden. Das im Export enthaltene `Shader.html` lässt sich direkt als lokale Datei öffnen.

Nur für Entwicklung und Build werden Node.js 22.12 oder neuer und npm benötigt. Im Ordner `webapp/` ausführen.

```sh
npm ci
npm test
npm run build
npm run preview
```

Für die Entwicklung alternativ `npm run dev` verwenden. Vite bindet die Vorlagen aus `mod/` und `shader/` beim Build ein. Keine Originaldateien aus dem Spiel ins Repository oder auf den Webserver kopieren.

## Datenquellen und Grenzen

Die WebApp sendet Suchbegriffe und bei Bedarf den Kartenmittelpunkt an [Photon](https://github.com/komoot/photon). Der öffentliche Dienst ist für gelegentliche Suchen gedacht. Die Kartendienste erhalten die jeweils erforderlichen Kachelkoordinaten. Die [OSM-Standardkarte](https://operations.osmfoundation.org/policies/tiles/) dient nur zur Orientierung.

Der Overlay-Worker verwendet Vektordaten von OpenFreeMap und optional EOxCloudless 2024. Er speichert die Ebenen in einem 8192 × 8192 großen BC1-Atlas. Kachelzoom und Texturauflösung begrenzen den Detailgrad bei großen Ausschnitten. Die Satellitenebene ist für nichtkommerzielle Nutzung vorgesehen. Die Heightmap entsteht durch bilineare Interpolation von bis zu 160 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) im Terrarium-Format. [Quellen und Namensnennung](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [Photon](https://photon.komoot.io/) · [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024), zugeschnitten, gedreht und skaliert, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
