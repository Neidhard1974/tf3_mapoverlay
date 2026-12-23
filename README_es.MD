# Neidhard's TF3-MapOverlay

[English](README.md) · [Deutsch](README_de.MD) · [Français](README_fr.MD) · **Español** · [简体中文](README_zh.MD) · [日本語](README_ja.MD) · [한국어](README_ko.MD) · [Русский](README_ru.MD)

La aplicación crea un paquete de instalación para Transport Fever 3 y, si lo deseas, un mapa de alturas de la misma zona. Todos los cálculos se realizan en el navegador. Los datos cartográficos y la búsqueda de lugares requieren conexión a Internet. La aplicación no accede directamente a las carpetas del juego ni de Steam.

[Abrir la aplicación web](https://neidhard1974.github.io/tf3_mapoverlay/)

## Elegir la zona

1. Elige el idioma y busca un lugar o introduce las coordenadas. Arrastra el marco rojo para moverlo, usa las esquinas para cambiar su tamaño sin alterar las proporciones y gíralo con el control superior. La mira vuelve a mostrar la selección en pantalla.
2. Elige el tamaño y la relación de aspecto. Cada cambio restablece el marco a las dimensiones reales de TF3 a escala 1:1. La escala es aproximada en el centro del mapa. Si las dimensiones difieren del formato indicado, aparecerá un aviso antes de exportar.
3. Usa **Guardar** y **Cargar** para conservar o recuperar la selección, el idioma, las capas y la vista del mapa en formato JSON. El navegador recuerda la última selección localmente. Los archivos JSON antiguos siguen funcionando y se ignoran las rutas de instalación anteriores. El JSON permite trasladar la selección a otro sitio web.
4. Selecciona una o varias capas. Pulsa **Exportar**, inicia la exportación y descarga el ZIP. El nombre incluye la región o, en su defecto, las coordenadas, además de las dimensiones del mundo del juego.

## Usar el paquete de instalación

Descomprime todo el ZIP y abre **INSTALL.txt**. Las instrucciones y la herramienta local de shaders usan el idioma elegido al exportar. El mod usa el idioma del juego y, si no está disponible, el inglés.

| Contenido | Uso |
| --- | --- |
| `INSTALL.txt` | Tamaño y relación de aspecto del mapa, instalación, actualización y restauración |
| `mods/Neidhard-TF3-MapOverlay/` | Carpeta completa del mod con `content/terrain/maps.dds`, las capas seleccionadas y las dimensiones del juego |
| `Shader.html` | Herramienta sin conexión para comprobar, respaldar y modificar tu archivo de shader |
| `shader/overlay.glsl` | Código fuente de la extensión integrada en la herramienta |
| `install.json` | Zona seleccionada, atlas de texturas y fuentes de datos |

Cierra TF3 antes de hacer cambios. La herramienta admite el shader original verificado de la compilación 40464 o la variante T3 compatible. Si ya tienes Neidhard instalado, usa la copia sin modificar de la versión correspondiente. El instalador anterior la guardaba en `backups/<ID>/0.bak` dentro de la carpeta de trabajo. Conserva las copias existentes. La herramienta ofrece primero la descarga de la copia de seguridad. Comprueba que se haya guardado antes de reemplazar archivos en el Explorador. Tras actualizar el juego, no sobrescribas shaders nuevos con versiones antiguas.

De los mods de superposición, activa solo Neidhard's TF3-MapOverlay. Todas las capas están desactivadas al inicio. Pulsa el icono del terreno para elegirlas. El shader lee la máscara de capas de los decimales de la altitud de la base de las nubes. Los cambios meteorológicos pueden restablecer la visualización.

## Mapa de alturas

**Relieve** genera el PNG independientemente de las capas activas. Mantén el marco sin cambios entre las dos exportaciones para que coincidan. Copia el PNG en `Steam/userdata/<ID>/3493540/local/heightmaps/`. Elige el mismo tamaño y la misma relación de aspecto en el editor. La ventana de exportación y el nombre del archivo indican las alturas mínima y máxima y el nivel de agua recomendado.

La escala vertical está activada por defecto en cada exportación del mapa de alturas. Las alturas y profundidades se miden desde el nivel del mar y se ajustan a la misma escala que la zona elegida. A escala 1:2, una cima de 600 m queda a 300 m en el juego. Si un proyecto antiguo usa factores de escala distintos para X e Y, su media geométrica determina la escala vertical. Para conservar las alturas originales, desmarca la casilla de escala vertical antes de iniciar la exportación. El límite inferior de −100 m se aplica en ambos casos, después de cualquier ajuste de escala.

El PNG contiene un valor de gris de 16 bits por punto. En cada eje, divide la longitud en metros del juego entre cuatro y añade un punto de borde. Las alturas inferiores a −100 m se limitan a −100 m antes de codificarlas. Así se conserva la costa con el agua a 0 m, pero se pierden las diferencias de profundidad por debajo del límite. Ajusta el nivel para aguas interiores o terrenos bajo el nivel del mar. Un nivel único no representa automáticamente los ríos a distintas alturas.

### Máscaras de biomas para el clima templado

Activa **Generar datos de biomas** (desactivado por defecto). Al terminar la exportación, pulsa **Descargar ZIP**. El ZIP contiene el PNG del mapa de alturas en `heightmaps/`, la máscara `_biomes.png` en `biomes/` y el archivo `README.md`. También puedes incluir `_mountains.png` y `_rivers.png`. La aplicación estima los tipos de paisaje a partir de los datos de OpenStreetMap que ofrece OpenFreeMap y del relieve exportado. TF3 decide dónde crece cada árbol.

Descomprime el ZIP en `Steam/userdata/<ID>/3493540/local/`. En TF3 elige el clima **Templado**, el mismo tamaño de mapa y la misma relación de aspecto. Importa el mapa de alturas con los valores indicados y, antes de colocar objetos, selecciona y aplica las máscaras en la pestaña **Biomas**.

La máscara de ríos por sí sola deja el terreno intacto. La opción **Ajustar el lecho de los ríos al nivel del agua**, desactivada por defecto, rebaja el cauce en los tramos situados hasta 10 m del juego por encima del nivel elegido y suaviza las orillas. El nivel del agua (0 m por defecto) se aplica a todo el mapa. Todas las zonas situadas por debajo quedan inundadas.

## Alojamiento y desarrollo

Publica el **contenido de `webapp/dist/`** en un servidor HTTPS estático, también puede ser en un subdirectorio. Sirve los módulos JavaScript, CSS y SVG con los tipos MIME correctos. Carga la aplicación mediante HTTP(S) para que funcionen los workers de tipo módulo. Puedes abrir el archivo `Shader.html` exportado directamente en tu equipo.

Solo se necesitan Node.js 22.12 o posterior y npm para desarrollar y compilar. Ejecuta estos comandos en `webapp/`.

```sh
npm ci
npm test
npm run build
npm run preview
```

Durante el desarrollo también puedes usar `npm run dev`. Vite incluye las plantillas de `mod/` y `shader/` al compilar. No copies archivos originales del juego al repositorio ni al servidor web.

## Fuentes de datos y limitaciones

La aplicación envía las búsquedas y, si hace falta, el centro del mapa a [Photon](https://github.com/komoot/photon). El servicio público está pensado para consultas ocasionales. Los servicios cartográficos reciben las coordenadas de las teselas necesarias. El [mapa estándar de OSM](https://operations.osmfoundation.org/policies/tiles/) solo sirve de referencia.

El worker de superposición usa datos vectoriales de OpenFreeMap y, opcionalmente, imágenes de EOxCloudless 2024. Guarda las capas en un atlas de texturas BC1 de 8192 × 8192 píxeles. El zoom de las teselas y la resolución de la textura limitan el detalle en zonas grandes. La capa de satélite se destina a usos no comerciales. El mapa de alturas se calcula por interpolación bilineal de hasta 160 teselas de [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) en formato Terrarium. [Fuentes y atribución](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [Photon](https://photon.komoot.io/) · [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024), imágenes recortadas, giradas y escaladas, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
