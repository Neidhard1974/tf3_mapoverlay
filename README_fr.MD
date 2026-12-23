# Neidhard's TF3-MapOverlay

[English](README.md) · [Deutsch](README_de.MD) · **Français** · [Español](README_es.MD) · [简体中文](README_zh.MD) · [日本語](README_ja.MD) · [한국어](README_ko.MD) · [Русский](README_ru.MD)

L’application crée un paquet d’installation pour Transport Fever 3 et, si vous le souhaitez, une carte de hauteur correspondante. Tous les calculs se font dans le navigateur. Les données cartographiques et la recherche de lieux nécessitent une connexion Internet. L’application n’accède pas directement aux dossiers du jeu ou de Steam.

[Ouvrir l’application web](https://neidhard1974.github.io/tf3_mapoverlay/)

## Sélectionner une zone

1. Choisissez la langue, puis recherchez un lieu ou saisissez des coordonnées. Déplacez le cadre rouge, faites glisser ses coins pour le redimensionner en conservant ses proportions et utilisez la poignée supérieure pour le faire pivoter. Le viseur ramène la sélection à l’écran.
2. Choisissez la taille et le format de la carte. Toute modification rétablit les dimensions réelles de TF3 à l’échelle 1:1. L’échelle est approximative au centre de la carte. Si les dimensions diffèrent du format annoncé, un avertissement apparaît avant l’export.
3. Utilisez **Enregistrer** et **Charger** pour conserver ou réutiliser la sélection, la langue, les calques et la vue au format JSON. Le navigateur mémorise la dernière sélection localement. Les anciens fichiers JSON restent compatibles et les anciens chemins d’installation sont ignorés. Le fichier JSON permet de transférer la sélection vers un autre site.
4. Sélectionnez un ou plusieurs calques. Cliquez sur **Exporter**, lancez l’export et téléchargez le ZIP. Son nom comprend la région ou, à défaut, les coordonnées, ainsi que les dimensions du monde de jeu.

## Utiliser le paquet d’installation

Décompressez entièrement le ZIP et ouvrez **INSTALL.txt**. Les instructions et l’outil de shader hors ligne utilisent la langue choisie lors de l’export. Le mod utilise la langue du jeu ou, à défaut, l’anglais.

| Contenu | Utilisation |
| --- | --- |
| `INSTALL.txt` | Taille et format de la carte, installation, mise à jour et restauration |
| `mods/Neidhard-TF3-MapOverlay/` | Dossier complet du mod avec `content/terrain/maps.dds`, les calques choisis et les dimensions du jeu |
| `Shader.html` | Outil hors ligne pour vérifier, sauvegarder et modifier votre fichier de shader |
| `shader/overlay.glsl` | Code source de l’extension intégrée à l’outil |
| `install.json` | Zone sélectionnée, atlas de textures et sources de données |

Fermez TF3 avant toute modification. L’outil accepte le shader d’origine vérifié de la version 40464 ou la variante T3 prise en charge. Si Neidhard est déjà installé, utilisez la sauvegarde intacte de la version correspondante. L’ancien installateur l’enregistrait sous `backups/<ID>/0.bak` dans le dossier de travail. Conservez les sauvegardes existantes. L’outil propose d’abord de télécharger la sauvegarde. Vérifiez qu’elle est enregistrée avant de remplacer les fichiers dans l’Explorateur. Après une mise à jour du jeu, ne remplacez jamais les nouveaux shaders par d’anciens fichiers.

Parmi les mods de superposition, activez uniquement Neidhard's TF3-MapOverlay. Tous les calques sont désactivés au départ. Cliquez sur l’icône du terrain pour les choisir. Le shader lit le masque des calques dans la partie décimale de l’altitude de la base des nuages. Les changements de météo peuvent réinitialiser l’affichage.

## Carte de hauteur

**Relief** crée le PNG indépendamment des calques actifs. Gardez le cadre inchangé entre les deux exports pour aligner les résultats. Copiez le PNG dans `Steam/userdata/<ID>/3493540/local/heightmaps/`. Choisissez la même taille et le même format dans l’éditeur. La fenêtre d’export et le nom du fichier indiquent les altitudes minimale et maximale et le niveau d’eau recommandé.

La mise à l’échelle verticale est activée par défaut à chaque export de carte de hauteur. Les altitudes et les profondeurs sont calculées à partir du niveau de la mer à la même échelle que la zone choisie. À l’échelle 1:2, un sommet de 600 m atteint 300 m dans le jeu. Si un ancien projet utilise des facteurs d’échelle différents pour X et Y, leur moyenne géométrique détermine l’échelle verticale. Pour conserver les altitudes d’origine, décochez cette option dans la fenêtre d’export avant de lancer le calcul. La limite inférieure de −100 m s’applique dans les deux cas, après toute mise à l’échelle.

Le PNG contient une valeur de gris sur 16 bits par point. Sur chaque axe, divisez la longueur en mètres de jeu par quatre et ajoutez un point de bordure. Les altitudes inférieures à −100 m sont ramenées à −100 m avant encodage. Le littoral est ainsi préservé à un niveau d’eau de 0 m, mais les différences de profondeur sous ce seuil disparaissent. Ajustez le niveau pour les eaux intérieures ou les terres sous le niveau de la mer. Un niveau unique ne reproduit pas automatiquement les rivières à différentes altitudes.

### Masques de biomes en climat tempéré

Cochez **Générer les données des biomes** (désactivé par défaut). Une fois l’export terminé, cliquez sur **Télécharger ZIP**. Le ZIP contient la carte de hauteur au format PNG dans `heightmaps/`, le masque `_biomes.png` dans `biomes/` et le fichier `README.md`. Vous pouvez aussi inclure `_mountains.png` et `_rivers.png`. L’application estime les types de paysage à partir des données OpenStreetMap fournies par OpenFreeMap et du relief exporté. TF3 détermine l’emplacement de chaque arbre.

Décompressez le ZIP dans `Steam/userdata/<ID>/3493540/local/`. Dans TF3, choisissez le climat **Tempéré** et les mêmes dimensions et proportions de carte. Importez la carte de hauteur avec les valeurs indiquées, puis sélectionnez et appliquez les masques dans l’onglet **Biomes** avant de placer des objets.

Le masque des rivières seul laisse le terrain intact. L’option **Adapter le lit des rivières au niveau de l’eau**, désactivée par défaut, adoucit les berges et abaisse le lit des rivières sur les tronçons situés au plus à 10 m de jeu au-dessus du niveau choisi. Le niveau d’eau (0 m par défaut) s’applique à toute la carte. Toutes les terres situées plus bas sont inondées.

## Hébergement et développement

Publiez le **contenu de `webapp/dist/`** sur un serveur HTTPS statique, éventuellement dans un sous-dossier. Servez les modules JavaScript, CSS et SVG avec les types MIME appropriés. Chargez l’application via HTTP(S) pour les workers de type module. Le fichier `Shader.html` exporté s’ouvre directement en local.

Seuls le développement et la compilation nécessitent Node.js 22.12 ou ultérieur et npm. Exécutez ces commandes dans `webapp/`.

```sh
npm ci
npm test
npm run build
npm run preview
```

Pour le développement, vous pouvez aussi utiliser `npm run dev`. Vite intègre les modèles de `mod/` et `shader/` lors de la compilation. Ne copiez aucun fichier d’origine du jeu dans le dépôt ou sur le serveur web.

## Sources de données et limites

L’application envoie les termes recherchés et, si nécessaire, le centre de la carte à [Photon](https://github.com/komoot/photon). Le service public est destiné aux recherches occasionnelles. Les services cartographiques reçoivent les coordonnées des tuiles nécessaires. La [carte OSM standard](https://operations.osmfoundation.org/policies/tiles/) sert uniquement de repère.

Le worker de superposition utilise les données vectorielles d’OpenFreeMap et, en option, les images EOxCloudless 2024. Il stocke les calques dans un atlas de textures BC1 de 8192 × 8192 pixels. Le zoom des tuiles et la résolution de la texture limitent les détails des grandes zones. Le calque satellite est réservé aux usages non commerciaux. La carte de hauteur est calculée par interpolation bilinéaire de 160 tuiles [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) au maximum, au format Terrarium. [Sources et crédits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [Photon](https://photon.komoot.io/) · [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024), images recadrées, pivotées et redimensionnées, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
