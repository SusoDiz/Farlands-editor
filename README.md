# Farlands Editor (v1.3.0)

![Banner de Farlands Editor](./assets/readme/farlands-banner.jpg)

## Acerca del proyecto

**Farlands Editor** es una aplicación web comunitaria (no oficial) reescrita en **Angular 21** con estética pixel-art inspirada directamente en los menús de **Farlands 1.3.0**. Permite editar tus archivos de guardado (`gamedata.dat`) directamente en el navegador, **100% en local**, sin subir ningún archivo a servidores externos.

- **Web en producción:** [farlands-editor.susodiz.com](https://farlands-editor.susodiz.com)
- **Enciclopedia integrada (`/wiki`):** [farlands-editor.susodiz.com/wiki](https://farlands-editor.susodiz.com/wiki)

---

## Características principales

- **100% local y edición no destructiva**: procesa `gamedata.dat` exclusivamente en la memoria del navegador (`FileReader` + `Blob`), conservando intactos todos los campos que no modifiques y permitiendo descargar una copia original en un clic.
- **Interfaz bilingüe (Español / English)**: selector `ES | EN` en la cabecera con detección automática del idioma del navegador, traducciones oficiales extraídas del juego (642 ítems, 72 Robeets, 50 logros) y actualización dinámica de metadatos SEO.
- **Estética fiel al juego**: paleta pixel-art extraída de las interfaces de Farlands 1.3.0, tipografía *Pixelify Sans* combinada con *Plus Jakarta Sans* para máxima legibilidad, iconos pixel-art 16×16 y retratos/sprites oficiales.
- **Tema claro y oscuro**: modo claro retro caqui y modo oscuro pizarra espacial, respetando automáticamente la preferencia del sistema con conmutador manual.
- **Enciclopedia completa de Farlands 1.3.0 (`/wiki`)**: explorador visual bilingüe con aviso previo de spoilers, logros ocultos difuminados hasta hacer clic y 15 categorías (642 ítems, 28 habitantes y regalos, 24 cultivos, 20 recetas de cocina, 149 de fabricación, 52 de máquinas, 39 peces, 30 insectos con zonas/probabilidades, 14 tiendas, El Arca con 140 donaciones y 20 recompensas, 72 Robeets, 50 logros, 61 misiones, mejoras y los 8 planetas). Si cargas una partida, resalta automáticamente tu progreso.
- **Edición organizada en 8 secciones**:
  1. **General y Apariencia**: nombre del jugador, granja y robot, créditos, créditos acumulados, energía (1–10), día/año/clima (`Templado / Cálido / Frío`), Speeder, escena actual (solo lectura segura) y paleta de 6 colores del personaje.
  2. **Herramientas**: niveles `0` (Base) a `4` (Mitrilo / Mythril) con sincronización opcional del ítem correspondiente en la mochila.
  3. **Inventario y Cofres**: los 27 huecos del jugador (con desbloqueo de huecos `isLocked`) y edición de cofres colocados en el mundo.
  4. **Granja y Minas**: nivel de mejora de la casa, regado y revivido masivo de cultivos, teletransportadores de las minas de Bohr (5 pisos) y Hafnir (10 pisos), y gestión de establos y animales.
  5. **Mapa visual (Granja y Casa)**: editor interactivo en `<canvas>` pixel-art con los mapas oficiales de la **Granja (3 climas + casa y nave dinámicas según tus mejoras)** y el **Interior de la Casa (4 niveles + 8 habitaciones de pareja)**. Incluye zoom/paneo, cuadrícula, filtros de capas, inspector por casilla, selección de áreas, herramienta para mover y rotar objetos/cofres/cultivos/árboles, paleta de colocación con los 24 cultivos y 244 colocables, limpieza masiva por categoría (*Obstáculos, Cultivos, Objetos, Árboles*) e historial **Deshacer / Rehacer** (`Ctrl+Z` / `Ctrl+Y`).
  6. **Nave espacial**: energía procesada, células de combustible (2–10), las 6 mejoras de la nave (sincronizando automáticamente los 18 huecos de carga según la Bahía de carga) e inventario de nave.
  7. **Relaciones NPC**: los 8 habitantes principales con sus retratos oficiales, nivel de amistad/romance, puntos RP, regalos favoritos y pareja/matrimonio.
  8. **Progreso**: 140 ítems del Museo del Arca, 72 Robeets (con actualización de `totalRobeetCount`), 50 logros e inspector JSON avanzado del slot activo.
- **Accesibilidad, responsive y RGPD / LSSI-CE**: diseño adaptable desde `320px`, menú nativo `popover`, modales `<dialog>`, aviso y panel de configuración de cookies y páginas legales (`/aviso-legal`, `/privacidad`, `/cookies`).

---

## ¿Dónde está mi archivo `gamedata.dat`?

- **Windows (Steam):**
  `%USERPROFILE%\AppData\LocalLow\Jandusoft\Farlands\gamedata.dat`
- **Linux / Steam Deck (Proton):**
  `~/.steam/steam/steamapps/compatdata/2252680/pfx/drive_c/users/steamuser/AppData/LocalLow/Jandusoft/Farlands/gamedata.dat`

---

## Desarrollo local

Requisitos: **Node.js 22+** y **npm 10+**.

```bash
npm install
npm start
```

Abre `http://localhost:4200/` en tu navegador.

### Compilación para producción

```bash
npm run build
```

La salida lista para desplegar se genera en `dist/farlands-editor/browser/`.

---

## Despliegue en Cloudflare Pages

Configura el proyecto en Cloudflare Pages con:

- **Build command:** `npm run build`
- **Build output directory:** `dist/farlands-editor/browser`

Los archivos estáticos de [public/](public/) se copian automáticamente a la raíz del build:
- `public/_redirects`: redirige `/*` a `/index.html` (`200`) para el enrutado SPA (`/wiki`, `/aviso-legal`, `/privacidad`, `/cookies`).
- `public/_headers`: cabeceras de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) y caché optimizada para sprites y catálogos.
- `public/robots.txt` y `public/sitemap.xml`.

---

## Estructura del proyecto

```text
assets/
  data/         # items.json, game-catalog.json, wiki-data.json y map-meta.json (ES/EN)
  favicons/     # Iconos PWA y site.webmanifest
  game/         # Arte oficial (logo, planeta, nave, mapas/atlas del editor visual, 28 retratos NPC, 8 planetas y 9 Robeets)
  items/        # Sprites Item_1.png .. Item_642.png
public/         # _redirects, _headers, robots.txt, sitemap.xml
src/app/
  components/   # Header (ES/EN y tema), Footer, CookieBanner, ItemPickerDialog, AtlasSprite, Icon, Toast
  i18n/         # Diccionarios completos ES / EN
  models/       # Tipos y metadatos del formato de guardado, mapa visual y Enciclopedia Farlands 1.3.0
  pages/
    editor/     # Página principal y las 8 pestañas del editor (incluido el mapa visual lazy-loaded)
    wiki/       # Enciclopedia interactiva (/wiki) con aviso de spoilers y 15 categorías
    legal/      # Aviso Legal, Política de Privacidad y Política de Cookies (bilingües)
  services/     # SaveEditorService (con Undo/Redo), MapAssetsService, CatalogService, WikiService, I18nService, ThemeService, ConsentService, SeoService, ToastService
```

---

## Precauciones y aviso legal

- **Haz siempre una copia de seguridad** de tu `gamedata.dat` antes de sobrescribirlo (el editor incluye un botón de *Copia original*).
- Herramienta comunitaria **no oficial**, no afiliada ni respaldada por [JanduSoft](https://www.jandusoft.com) ni por los creadores de Farlands. Los sprites y recursos gráficos del juego pertenecen a sus respectivos titulares.

## Licencia

Distribuido bajo **GNU General Public License v3.0** — consulta [LICENSE](LICENSE).

---

Desarrollado por [SusoDiz](https://susodiz.com/) · [Enciclopedia 1.3.0](https://farlands-editor.susodiz.com/wiki)
