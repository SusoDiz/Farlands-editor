export type AppLang = 'es' | 'en';

export type SeoRouteKey = 'editor' | 'wiki' | 'legal' | 'privacy' | 'cookies';

export interface TranslationDict {
  seo: Record<SeoRouteKey, { title: string; description: string }>;
  header: {
    skipToMain: string;
    brandAria: string;
    navAria: string;
    menu: string;
    editor: string;
    wiki: string;
    github: string;
    privacy: string;
    cookies: string;
    opensNewTab: string;
    fileLoadedAria: string;
    switchToLight: string;
    switchToDark: string;
    switchLangAria: string;
  };
  footer: {
    descriptionBefore: string;
    descriptionMiddle: string;
    descriptionAfter: string;
    disclaimerBefore: string;
    disclaimerAfter: string;
    resourcesAria: string;
    projectHeading: string;
    wikiLink: string;
    sourceCode: string;
    developedBy: string;
    legalAria: string;
    legalHeading: string;
    legalNotice: string;
    privacyPolicy: string;
    cookiesPolicy: string;
    cookieSettings: string;
    backupReminderBefore: string;
    backupReminderAfter: string;
    licenseLine: string;
  };
  cookiesBanner: {
    asideAria: string;
    title: string;
    bodyBefore: string;
    bodyStrong: string;
    bodyMid: string;
    bodyMid2: string;
    cookiesLink: string;
    andWord: string;
    privacyLink: string;
    configure: string;
    essentialOnly: string;
    acceptAll: string;
    dialogTitle: string;
    closeAria: string;
    dialogIntroBefore: string;
    dialogIntroAfter: string;
    essentialTitle: string;
    alwaysActive: string;
    essentialAria: string;
    essentialDescBefore: string;
    essentialDescAfter: string;
    prefTitle: string;
    prefDescBefore: string;
    prefDescMid: string;
    prefDescMid2: string;
    prefDescAfter: string;
    analyticsTitle: string;
    analyticsDesc: string;
    moreInfoBefore: string;
    moreInfoAnd: string;
    rejectOptional: string;
    saveSelection: string;
    toastSaved: string;
    toastEssentialOnly: string;
    toastCustomSaved: string;
  };
  toast: {
    closeAria: string;
  };
  errors: {
    invalidExtension: string;
    invalidStructure: string;
    invalidJson: string;
    fileReadError: string;
    catalogLoadError: string;
    catalogGenericError: string;
    jsonMustBeObject: string;
    noSlotSelected: string;
    invalidJsonDetail: string;
    invalidJsonSimple: string;
  };
  editor: {
    heroBadge: string;
    heroTitle: string;
    heroLead: string;
    perkLocalStrong: string;
    perkLocalBefore: string;
    perkLocalAfter: string;
    perkSafeStrong: string;
    perkSafeText: string;
    perkSearchStrong: string;
    perkSearchText: string;
    uploadHeading: string;
    dropTitleBefore: string;
    dropHint: string;
    selectFileBtn: string;
    whereIsFileBefore: string;
    whereIsFileAfter: string;
    windowsSteam: string;
    linuxSteamDeck: string;
    backupTip: string;
    loadedTitle: string;
    unsavedBadge: string;
    catalogReady: string;
    originalBackupBtn: string;
    undoAllBtn: string;
    changeFileBtn: string;
    downloadSaveBtn: string;
    slotsHeadingSr: string;
    slotLabel: string;
    slotEmpty: string;
    unnamed: string;
    farmPrefix: string;
    dayShort: string;
    yearShort: string;
    slotNotStarted: string;
    editorTabsHeadingSr: string;
    editorTabsAria: string;
    tabs: {
      general: string;
      tools: string;
      inventory: string;
      farm: string;
      map: string;
      ship: string;
      npcs: string;
      progress: string;
    };
    toasts: {
      fileLoaded: string;
      loadError: string;
      editingSlot: string;
      downloadedSave: string;
      downloadedBackup: string;
      revertedAll: string;
    };
  };
  picker: {
    title: string;
    subtitle: string;
    closeAria: string;
    close: string;
    searchLabelSr: string;
    searchPlaceholder: string;
    clearSlot: string;
    categoriesAria: string;
    allCategories: string;
    showingBefore: string;
    showingAfter: string;
    emptyMsg: string;
  };
  generalTab: {
    identityLegend: string;
    playerName: string;
    farmName: string;
    robotName: string;
    robotPlaceholder: string;
    credits: string;
    accumulatedCredits: string;
    accumulatedHint: string;
    energyLevel: string;
    calendarLegend: string;
    currentDay: string;
    currentYear: string;
    season: string;
    sceneInfo: string;
    sceneHintAfterCode: string;
    speederTitle: string;
    speederHintBefore: string;
    speederHintAfter: string;
    appearanceLegend: string;
    baseModel: string;
    charA: string;
    charB: string;
  };
  toolsTab: {
    heading: string;
    hintBefore: string;
    hintTier0: string;
    hintMid: string;
    hintTier4: string;
    syncInventory: string;
    maxAllBtn: string;
    levelBadge: string;
    toolLevelAria: string;
    toastSynced: string;
    toastUpdated: string;
    toastAllMaxSynced: string;
    toastAllMax: string;
  };
  inventoryTab: {
    heading: string;
    hint: string;
    unlockAllBtn: string;
    unlockSlotAria: string;
    lockSlotAria: string;
    slotLockedTitle: string;
    slotUnlockedTitle: string;
    chooseItemAria: string;
    emptySlot: string;
    itemFallback: string;
    idLabel: string;
    amountLabel: string;
    chestsHeading: string;
    chestsHint: string;
    chestLabel: string;
    slotsWord: string;
    chooseChestItemAria: string;
    toastAllUnlocked: string;
  };
  farmTab: {
    houseAndCropsLegend: string;
    houseLevel: string;
    activeCrops: string;
    wateredCrops: string;
    witheredCrops: string;
    waterAllBtn: string;
    reviveAllBtn: string;
    minesLegend: string;
    bohrTitle: string;
    hafnirTitle: string;
    enableAll: string;
    disableAll: string;
    floorLabel: string;
    barnsLegend: string;
    animalsCount: string;
    animalFallback: string;
    affection: string;
    careAnimalBtn: string;
    noAnimalsInBarn: string;
    noBarnsBefore: string;
    noBarnsAfter: string;
    barnFallback: string;
    toastWatered: string;
    toastRevived: string;
    toastMineOn: string;
    toastMineOff: string;
    toastAnimalCared: string;
  };
  shipTab: {
    fuelLegend: string;
    shipImgAlt: string;
    tankStatusTitle: string;
    tankStatusMeta: string;
    fillFuelBtn: string;
    processedEnergy: string;
    availableCells: string;
    activeCells: string;
    upgradesLegend: string;
    cargoHintBefore: string;
    cargoHintStrong: string;
    cargoHintMid: string;
    cargoHintAfter: string;
    maxShipBtn: string;
    levelWord: string;
    slotsParen: string;
    maxSuffix: string;
    inventoryLegend: string;
    chooseShipItemAria: string;
    emptySlot: string;
    itemFallback: string;
    idLabel: string;
    amountLabel: string;
    lockedAria: string;
    upgradeCargoHint: string;
    toastFuelFilled: string;
    toastAllMax: string;
  };
  npcsTab: {
    heading: string;
    hint: string;
    spouseLabel: string;
    spouseNone: string;
    maxAllBtn: string;
    portraitAlt: string;
    currentPartner: string;
    levelBadge: string;
    levelInput: string;
    rpInput: string;
    favoriteGifts: string;
    toastAllMax: string;
  };
  progressTab: {
    subnavAria: string;
    arcaTab: string;
    robeetsTab: string;
    achievementsTab: string;
    jsonTab: string;
    arcaHeading: string;
    arcaHint: string;
    donateAllBtn: string;
    clearArcaBtn: string;
    completeBtn: string;
    clearBtn: string;
    itemFallback: string;
    robeetsHeading: string;
    robeetsHintBefore: string;
    robeetsHintAfter: string;
    unlockAll72Btn: string;
    resetAllBtn: string;
    robeetLabel: string;
    achievementsHeading: string;
    achievementsHint: string;
    unlockAll50Btn: string;
    lockAllBtn: string;
    hiddenBadge: string;
    jsonHeading: string;
    jsonHint: string;
    reloadJsonBtn: string;
    applyJsonBtn: string;
    jsonTextareaAria: string;
    toastArcaAll: string;
    toastArcaCleared: string;
    toastRobeetsAll: string;
    toastRobeetsCleared: string;
    toastAchAll: string;
    toastAchCleared: string;
    toastJsonApplied: string;
    toastJsonError: string;
  };
  legalCommon: {
    backToEditor: string;
    lastUpdated: string;
  };
  wiki: {
    badge: string;
    title: string;
    lead: string;
    spoilerGate: {
      badge: string;
      title: string;
      lead: string;
      detail: string;
      acceptBtn: string;
      declineBtn: string;
    };
    loading: string;
    retry: string;
    searchLabelSr: string;
    searchPlaceholder: string;
    clearSearch: string;
    categoriesAria: string;
    showingCount: string;
    loadMore: string;
    noResults: string;
    saveSyncHint: string;
    categories: {
      items: string;
      npcs: string;
      crops: string;
      cooking: string;
      crafting: string;
      machines: string;
      fish: string;
      insects: string;
      shops: string;
      arca: string;
      robeets: string;
      achievements: string;
      quests: string;
      upgrades: string;
      planets: string;
    };
    filters: {
      all: string;
      romanceableOnly: string;
      temperate: string;
      warm: string;
      cold: string;
      craftable: string;
      furnInterior: string;
      furnExterior: string;
      permanentShops: string;
      festivalShops: string;
      arcaDonations: string;
      arcaRewards: string;
      visible: string;
      hidden: string;
      storyQuests: string;
      recurringQuests: string;
      toolsUpgrades: string;
      houseUpgrades: string;
    };
    labels: {
      buy: string;
      sell: string;
      stackable: string;
      single: string;
      romanceable: string;
      likes: string;
      dislikes: string;
      seed: string;
      daysGrow: string;
      daysWither: string;
      yield: string;
      estProfit: string;
      cropStandard: string;
      cropRefill: string;
      cropMultiple: string;
      ingredients: string;
      materials: string;
      uniqueRecipe: string;
      chipRequired: string;
      inArca: string;
      spawnZones: string;
      specialEvent: string;
      rodTier: string;
      unlimitedStock: string;
      stockMax: string;
      uniquePurchase: string;
      creditsUnit: string;
      arcaDonatedBadge: string;
      rewardMilestone: string;
      specialUnlock: string;
      obtainedBadge: string;
      unlockedBadge: string;
      hiddenBadge: string;
      clickToReveal: string;
      clickToHide: string;
      noTimeLimit: string;
      daysLimit: string;
      storyKind: string;
      recurringKind: string;
      levelLabel: string;
      houseUpgradesTitle: string;
      toolsUpgradesTitle: string;
      fishOnPlanet: string;
      insectsOnPlanet: string;
      none: string;
    };
  };
  mapTab: {
    title: string;
    locationLabel: string;
    locFarm: string;
    locHouse: string;
    seasonPreviewLabel: string;
    seasonSaveDefault: string;
    houseTierBadge: string;
    spouseRoomBadge: string;
    loadingAssets: string;
    loadError: string;
    retryBtn: string;
    tileCoord: string;
    selectionSize: string;
    clearSelection: string;
    undoBtn: string;
    redoBtn: string;
    toolsToolbarAria: string;
    zoomToolbarAria: string;
    toolSelect: string;
    toolMove: string;
    toolPaint: string;
    toolErase: string;
    toolPan: string;
    zoomIn: string;
    zoomOut: string;
    zoomFit: string;
    toggleGrid: string;
    layersLabel: string;
    layerCrops: string;
    layerObjects: string;
    layerContainers: string;
    layerTrees: string;
    layerObstacles: string;
    layerCollisions: string;
    shortcutsSummary: string;
    shortcutsList: string;
    inspectorTitle: string;
    emptyTileHint: string;
    selectPromptHint: string;
    selectionSummary: string;
    movingBanner: string;
    movingHint: string;
    rotateBtn: string;
    cancelMoveBtn: string;
    stageLabel: string;
    wateredLabel: string;
    deadLabel: string;
    sideLabel: string;
    chestSlotsInfo: string;
    deleteEntityBtn: string;
    moveEntityBtn: string;
    paintTitle: string;
    paintSoil: string;
    paintCrop: string;
    paintTree: string;
    paintPlaceable: string;
    soilDryBtn: string;
    soilWateredBtn: string;
    cropSearchPlaceholder: string;
    placeableSearchPlaceholder: string;
    cropStageLabel: string;
    cropWateredCheck: string;
    treeTypeFarm: string;
    treeTypeGalean: string;
    treeStageLabel: string;
    placeableAll: string;
    placeableFurniture: string;
    placeableFlooring: string;
    placeableFence: string;
    placeableSprinkler: string;
    placeableChest: string;
    placeableMachine: string;
    placeableBed: string;
    placeableBarn: string;
    placeableFootprint: string;
    houseOnlyPaintNote: string;
    bulkTitle: string;
    bulkScopeSelection: string;
    bulkScopeWholeMap: string;
    bulkCatObstacles: string;
    bulkCatCrops: string;
    bulkCatObjects: string;
    bulkCatTrees: string;
    presetRocks: string;
    presetBigRocks: string;
    presetGrass: string;
    presetWood: string;
    presetBrokenFences: string;
    presetScrap: string;
    clearSelectedPresetsBtn: string;
    clearAllObstaclesBtn: string;
    bulkWaterCropsBtn: string;
    bulkGrowCropsBtn: string;
    bulkReviveCropsBtn: string;
    bulkRemoveDeadCropsBtn: string;
    bulkRemoveCropsBtn: string;
    bulkRemoveEmptySoilBtn: string;
    bulkRemoveFlooringBtn: string;
    bulkRemoveFencesBtn: string;
    bulkRemoveDecorBtn: string;
    bulkRemoveHouseDecorBtn: string;
    bulkGrowTreesBtn: string;
    bulkRemoveTreesBtn: string;
    bulkRemoveStumpsBtn: string;
    nothingMatches: string;
    toasts: {
      undone: string;
      redone: string;
      moved: string;
      placed: string;
      erased: string;
      bulkRemoved: string;
      bulkUpdated: string;
      blockedWarning: string;
    };
  };
}

const ES: TranslationDict = {
  seo: {
    editor: {
      title: 'Farlands Editor — Editor de Guardado (v1.3.0)',
      description:
        'Editor web no oficial para archivos de guardado (gamedata.dat) de Farlands 1.3.0. Edita inventario, herramientas, nave, granja, relaciones NPC, Arca, Robeets y logros 100% en local.',
    },
    wiki: {
      title: 'Enciclopedia de Farlands 1.3.0 | Farlands Editor',
      description:
        'Explora todos los datos de Farlands 1.3.0: 642 ítems, 28 habitantes y regalos, cultivos, recetas de cocina y fabricación, máquinas, pesca, insectos, tiendas, El Arca, Robeets, logros, misiones, mejoras y planetas.',
    },
    legal: {
      title: 'Aviso Legal | Farlands Editor',
      description:
        'Información legal (LSSI-CE), licencia GNU GPL v3.0, carácter no oficial y propiedad intelectual de Farlands Editor.',
    },
    privacy: {
      title: 'Política de Privacidad | Farlands Editor',
      description:
        'Política de Privacidad de Farlands Editor: tus archivos gamedata.dat se procesan 100% en local en tu navegador y nunca se suben a servidores externos.',
    },
    cookies: {
      title: 'Política de Cookies | Farlands Editor',
      description:
        'Detalle del almacenamiento local técnico y de preferencias empleado por Farlands Editor, sin cookies publicitarias ni rastreo de terceros.',
    },
  },
  header: {
    skipToMain: 'Saltar al contenido principal',
    brandAria: 'Farlands Editor — Inicio',
    navAria: 'Principal',
    menu: 'Menú',
    editor: 'Editor',
    wiki: 'Enciclopedia',
    github: 'GitHub',
    privacy: 'Privacidad',
    cookies: 'Cookies',
    opensNewTab: '(se abre en una pestaña nueva)',
    fileLoadedAria: 'Archivo cargado localmente',
    switchToLight: 'Cambiar a modo claro',
    switchToDark: 'Cambiar a modo oscuro',
    switchLangAria: 'Cambiar idioma a inglés (English)',
  },
  footer: {
    descriptionBefore: 'Herramienta no oficial de la comunidad para editar partidas guardadas de ',
    descriptionMiddle: '. Todo el procesamiento ocurre localmente en tu navegador: tu archivo ',
    descriptionAfter: ' nunca se sube a ningún servidor.',
    disclaimerBefore: 'No afiliado ni respaldado por ',
    disclaimerAfter:
      ' ni por los creadores de Farlands. Los sprites y recursos gráficos del juego pertenecen a sus respectivos titulares.',
    resourcesAria: 'Recursos',
    projectHeading: 'Proyecto',
    wikiLink: 'Enciclopedia 1.3.0',
    sourceCode: 'Código fuente (GPLv3)',
    developedBy: 'Desarrollado por SusoDiz',
    legalAria: 'Legal',
    legalHeading: 'Información legal',
    legalNotice: 'Aviso Legal',
    privacyPolicy: 'Política de Privacidad',
    cookiesPolicy: 'Política de Cookies',
    cookieSettings: 'Configurar cookies',
    backupReminderBefore: 'Recuerda hacer siempre una copia de seguridad de tu ',
    backupReminderAfter: ' antes de modificarlo.',
    licenseLine: 'Licencia GNU GPL v3.0 · © {year} SusoDiz',
  },
  cookiesBanner: {
    asideAria: 'Aviso de cookies y almacenamiento local',
    title: 'Tu privacidad y cookies',
    bodyBefore:
      'Usamos almacenamiento local técnico para guardar tus preferencias de consentimiento, tema e idioma. Actualmente ',
    bodyStrong: 'no utilizamos cookies de publicidad ni rastreo de terceros',
    bodyMid: ', y tus partidas ',
    bodyMid2: ' se procesan 100% en tu navegador. Consulta la ',
    cookiesLink: 'Política de Cookies',
    andWord: ' y la ',
    privacyLink: 'Política de Privacidad',
    configure: 'Configurar',
    essentialOnly: 'Solo necesarias',
    acceptAll: 'Aceptar todas',
    dialogTitle: 'Configuración de cookies y almacenamiento',
    closeAria: 'Cerrar',
    dialogIntroBefore: 'Puedes gestionar qué categorías de almacenamiento local permites en ',
    dialogIntroAfter:
      '. Puedes cambiar o revocar tu decisión en cualquier momento desde el enlace «Configurar cookies» del pie de página.',
    essentialTitle: 'Técnicas / Necesarias',
    alwaysActive: 'Siempre activas',
    essentialAria: 'Cookies técnicas necesarias siempre activas',
    essentialDescBefore: 'Imprescindibles para recordar tu elección de consentimiento (',
    essentialDescAfter: ') y garantizar el funcionamiento básico de la web.',
    prefTitle: 'Preferencias locales',
    prefDescBefore:
      'Permite recordar ajustes de interfaz elegidos por ti: tema claro u oscuro (',
    prefDescMid: '), idioma (',
    prefDescMid2: ') y aceptación del aviso de spoilers de la Enciclopedia (',
    prefDescAfter: ') en localStorage.',
    analyticsTitle: 'Analítica (inactiva actualmente)',
    analyticsDesc:
      'Actualmente no hay ningún servicio de analítica o seguimiento de terceros activo. Esta categoría se mantiene preparada por si en el futuro se incorporase medición agregada anónima.',
    moreInfoBefore: 'Más información en nuestra ',
    moreInfoAnd: ' y ',
    rejectOptional: 'Rechazar opcionales',
    saveSelection: 'Guardar selección',
    toastSaved: 'Preferencias de cookies guardadas.',
    toastEssentialOnly: 'Solo se mantendrá el almacenamiento técnico necesario.',
    toastCustomSaved: 'Configuración personalizada de cookies guardada.',
  },
  toast: {
    closeAria: 'Cerrar notificación',
  },
  errors: {
    invalidExtension: 'Selecciona un archivo gamedata.dat válido.',
    invalidStructure:
      'El archivo no tiene la estructura esperada de Farlands (gameData.slotData).',
    invalidJson: 'No se pudo leer el archivo: no contiene un JSON válido.',
    fileReadError: 'Error al leer el archivo local.',
    catalogLoadError: 'No se pudieron cargar los catálogos del juego.',
    catalogGenericError: 'Error cargando los datos de Farlands 1.3.0.',
    jsonMustBeObject: 'El JSON debe representar un objeto de partida válido.',
    noSlotSelected: 'No hay ninguna partida seleccionada.',
    invalidJsonDetail: 'JSON inválido: {msg}',
    invalidJsonSimple: 'JSON inválido.',
  },
  editor: {
    heroBadge: 'Compatible con Farlands 1.3.0 · 642 ítems',
    heroTitle: 'Edita tus partidas de Farlands en segundos',
    heroLead:
      'Modifica créditos, inventario, cofres, herramientas, mejoras de la nave, cultivos, relaciones con NPCs, el Arca, Robeets y logros desde una interfaz rápida y fiel al juego.',
    perkLocalStrong: '100% local:',
    perkLocalBefore: ' tu ',
    perkLocalAfter: ' nunca abandona tu dispositivo.',
    perkSafeStrong: 'Edición no destructiva:',
    perkSafeText: ' conserva intactos todos los datos que no modifiques.',
    perkSearchStrong: 'Buscador visual:',
    perkSearchText: ' encuentra cualquiera de los 642 ítems por nombre o sprite.',
    uploadHeading: 'Cargar archivo de guardado',
    dropTitleBefore: 'Arrastra y suelta aquí tu archivo ',
    dropHint: 'o selecciónalo manualmente desde tu equipo',
    selectFileBtn: 'Seleccionar gamedata.dat',
    whereIsFileBefore: '¿Dónde está mi archivo ',
    whereIsFileAfter: '?',
    windowsSteam: 'Windows (Steam):',
    linuxSteamDeck: 'Linux / Steam Deck (Proton):',
    backupTip:
      'Consejo: haz siempre una copia de seguridad antes de sobrescribir tu guardado original (también puedes descargar una copia original directamente desde el editor).',
    loadedTitle: 'Partida cargada',
    unsavedBadge: 'Cambios sin descargar',
    catalogReady: 'Catálogo {count} ítems listo',
    originalBackupBtn: 'Copia original',
    undoAllBtn: 'Deshacer todo',
    changeFileBtn: 'Cambiar archivo',
    downloadSaveBtn: 'Descargar gamedata.dat',
    slotsHeadingSr: 'Partidas guardadas en el archivo',
    slotLabel: 'Ranura {n}',
    slotEmpty: 'Vacía',
    unnamed: 'Sin nombre',
    farmPrefix: 'Granja {name}',
    dayShort: 'D{d}',
    yearShort: 'A{y}',
    slotNotStarted: 'Partida no iniciada todavía.',
    editorTabsHeadingSr: 'Edición de la partida seleccionada',
    editorTabsAria: 'Secciones del editor de partida',
    tabs: {
      general: 'General',
      tools: 'Herramientas',
      inventory: 'Inventario',
      farm: 'Granja y Minas',
      map: 'Mapa visual',
      ship: 'Nave espacial',
      npcs: 'Relaciones',
      progress: 'Progreso',
    },
    toasts: {
      fileLoaded: 'Archivo gamedata.dat cargado correctamente en local.',
      loadError: 'Error al cargar el archivo.',
      editingSlot: 'Editando ranura {n}.',
      downloadedSave: 'Archivo gamedata.dat modificado descargado.',
      downloadedBackup: 'Copia de seguridad gamedata.backup.dat descargada.',
      revertedAll: 'Todos los cambios han sido revertidos al archivo original.',
    },
  },
  picker: {
    title: 'Selector de ítems (Farlands 1.3.0)',
    subtitle: 'Busca entre los {count} objetos por nombre en español, inglés o ID.',
    closeAria: 'Cerrar selector',
    close: 'Cerrar',
    searchLabelSr: 'Buscar ítem por nombre o ID',
    searchPlaceholder: 'Buscar por nombre (ES/EN) o ID, ej. Mitrilo, 243, Semilla...',
    clearSlot: 'Vaciar hueco',
    categoriesAria: 'Filtrar por categoría',
    allCategories: 'Todas ({count})',
    showingBefore: 'Mostrando ',
    showingAfter: ' ítems',
    emptyMsg: 'No se encontraron ítems para «{query}».',
  },
  generalTab: {
    identityLegend: 'Identidad y progreso básico',
    playerName: 'Nombre del jugador',
    farmName: 'Nombre de la granja',
    robotName: 'Nombre del robot',
    robotPlaceholder: 'Sin nombre',
    credits: 'Créditos',
    accumulatedCredits: 'Créditos acumulados',
    accumulatedHint: 'Usado por algunos logros y Robeets económicos.',
    energyLevel: 'Nivel de energía (1–10)',
    calendarLegend: 'Calendario, movilidad y ubicación',
    currentDay: 'Día actual (1–30)',
    currentYear: 'Año actual',
    season: 'Clima / Estación',
    sceneInfo: 'Escena de carga (solo lectura segura)',
    sceneHintAfterCode:
      ' es el índice de escena de Unity (5 = Granja). Se protege para evitar corromper el guardado.',
    speederTitle: 'Speeder desbloqueado',
    speederHintBefore: 'Vehículo rápido introducido en actualizaciones recientes (',
    speederHintAfter: ').',
    appearanceLegend: 'Apariencia del personaje',
    baseModel: 'Modelo base',
    charA: 'Personaje A (0)',
    charB: 'Personaje B (1)',
  },
  toolsTab: {
    heading: 'Mejora de herramientas',
    hintBefore: 'En Farlands 1.3.0 cada herramienta tiene 5 niveles: ',
    hintTier0: '0 (Base)',
    hintMid: ' hasta ',
    hintTier4: '4 (Mitrilo)',
    syncInventory: 'Sincronizar también el ítem de la herramienta en tu inventario',
    maxAllBtn: 'Subir todas a Mitrilo',
    levelBadge: 'Nivel {lvl} · {tier}',
    toolLevelAria: 'Nivel de {tool}',
    toastSynced: '{tool} actualizada a {tier} (y sincronizada en inventario).',
    toastUpdated: '{tool} actualizada a nivel {lvl} ({tier}).',
    toastAllMaxSynced: 'Todas las herramientas subidas a Mitrilo ({count} sincronizadas en inventario).',
    toastAllMax: 'Todas las herramientas subidas a nivel 4 (Mitrilo).',
  },
  inventoryTab: {
    heading: 'Mochila del jugador ({count} huecos)',
    hint: 'Haz clic en cualquier icono para buscar entre los 642 ítems de Farlands 1.3.0, o edita ID y cantidad directamente.',
    unlockAllBtn: 'Desbloquear los {count} huecos bloqueados',
    unlockSlotAria: 'Desbloquear hueco {n}',
    lockSlotAria: 'Bloquear hueco {n}',
    slotLockedTitle: 'Hueco bloqueado — clic para desbloquear',
    slotUnlockedTitle: 'Hueco desbloqueado',
    chooseItemAria: 'Elegir ítem para el hueco {n}',
    emptySlot: 'Vacío',
    itemFallback: 'Ítem #{id}',
    idLabel: 'ID',
    amountLabel: 'Cant.',
    chestsHeading: 'Cofres colocados en tu mundo ({count})',
    chestsHint:
      'También puedes consultar y editar los objetos guardados dentro de cada cofre colocado.',
    chestLabel: 'Cofre #{n}',
    slotsWord: 'huecos',
    chooseChestItemAria: 'Elegir ítem para cofre {chest} hueco {slot}',
    toastAllUnlocked: 'Todos los huecos de la mochila han sido desbloqueados.',
  },
  farmTab: {
    houseAndCropsLegend: 'Casa y cultivos',
    houseLevel: 'Nivel de mejora de la casa',
    activeCrops: 'Cultivos activos: {count}',
    wateredCrops: 'Regados: {count}',
    witheredCrops: 'Marchitos: {count}',
    waterAllBtn: 'Regar todos los cultivos',
    reviveAllBtn: 'Revivir marchitos',
    minesLegend: 'Teletransportadores de las minas',
    bohrTitle: 'Mina de Bohr (5 niveles)',
    hafnirTitle: 'Mina de Hafnir (10 niveles)',
    enableAll: 'Activar todos',
    disableAll: 'Desactivar',
    floorLabel: 'Piso {n}',
    barnsLegend: 'Establos y animales (v1.3.0)',
    animalsCount: '{count} animales',
    animalFallback: 'Animal #{n}',
    affection: 'Afecto: {lvl}',
    careAnimalBtn: 'Alimentar y acariciar',
    noAnimalsInBarn: 'Sin animales registrados en este establo.',
    noBarnsBefore: 'Esta partida aún no tiene establos construidos en ',
    noBarnsAfter: '. Cuando construyas uno en el juego, aparecerá aquí automáticamente.',
    barnFallback: 'Establo tipo {type}',
    toastWatered: 'Se han regado {count} cultivos activos.',
    toastRevived: 'Se han revivido y regado {count} cultivos marchitos.',
    toastMineOn: 'Todos los teletransportadores de {mine} activados.',
    toastMineOff: 'Teletransportadores de {mine} desactivados.',
    toastAnimalCared: 'Animal alimentado, acariciado y afecto aumentado.',
  },
  shipTab: {
    fuelLegend: 'Combustible y energía de la nave',
    shipImgAlt: 'Nave espacial de Farlands',
    tankStatusTitle: 'Estado del tanque espacial',
    tankStatusMeta: '{active} / {avail} células llenas · {energy}% materia procesada',
    fillFuelBtn: 'Llenar combustible al máximo',
    processedEnergy: 'Materiales procesados (0–100)',
    availableCells: 'Células disponibles (2–10)',
    activeCells: 'Combustible actual (0–{max})',
    upgradesLegend: 'Mejoras de la nave',
    cargoHintBefore: 'Al cambiar el nivel de la ',
    cargoHintStrong: 'Bahía de carga',
    cargoHintMid: ' se sincronizan automáticamente los ',
    cargoHintAfter: ' de los 18 huecos de carga.',
    maxShipBtn: 'Mejorar toda la nave al máximo',
    levelWord: 'Nivel {lvl}',
    slotsParen: '({count} huecos)',
    maxSuffix: '— Máx.',
    inventoryLegend: 'Inventario de la nave ({unlocked} / 18 huecos activos)',
    chooseShipItemAria: 'Elegir ítem para carga nave {n}',
    emptySlot: 'Vacío',
    itemFallback: 'Ítem #{id}',
    idLabel: 'ID',
    amountLabel: 'Cant.',
    lockedAria: 'Hueco bloqueado',
    upgradeCargoHint: 'Mejora la bahía de carga',
    toastFuelFilled: 'Combustible y procesador de la nave rellenados al máximo.',
    toastAllMax: 'Todas las mejoras de la nave subidas al máximo (18 huecos y 10 células).',
  },
  npcsTab: {
    heading: 'Relaciones con habitantes',
    hint: 'Ajusta el nivel de amistad/romance y puntos RP de los 8 personajes principales de Farlands.',
    spouseLabel: 'Pareja / Matrimonio (v1.3.0)',
    spouseNone: 'Ninguno / Soltero',
    maxAllBtn: 'Subir todos al máximo',
    portraitAlt: 'Retrato de {name}',
    currentPartner: 'Pareja actual',
    levelBadge: 'Nivel {lvl}',
    levelInput: 'Nivel (0–10)',
    rpInput: 'Puntos RP',
    favoriteGifts: 'Regalos favoritos:',
    toastAllMax: 'Relaciones con los 8 habitantes subidas al máximo.',
  },
  progressTab: {
    subnavAria: 'Secciones de progreso',
    arcaTab: 'El Arca ({done}/{total})',
    robeetsTab: 'Robeets ({done}/72)',
    achievementsTab: 'Logros ({done}/50)',
    jsonTab: 'JSON avanzado',
    arcaHeading: 'Museo del Arca ({percent}%)',
    arcaHint:
      'Marca o desmarca los 140 ítems donados al Arca. El progreso porcentual se recalcula automáticamente.',
    donateAllBtn: 'Donar todos (140)',
    clearArcaBtn: 'Vaciar Arca',
    completeBtn: 'Completar',
    clearBtn: 'Limpiar',
    itemFallback: 'Ítem #{id}',
    robeetsHeading: 'Robeets coleccionados ({done}/72)',
    robeetsHintBefore: 'Activa o desactiva cada uno de los 72 Robeets (se actualiza también ',
    robeetsHintAfter: ').',
    unlockAll72Btn: 'Desbloquear los 72',
    resetAllBtn: 'Reiniciar todos',
    robeetLabel: 'Robeet #{id}',
    achievementsHeading: 'Logros del juego ({done}/50)',
    achievementsHint: 'Desbloquea o bloquea logros registrados en tu archivo de guardado local.',
    unlockAll50Btn: 'Desbloquear los 50',
    lockAllBtn: 'Bloquear todos',
    hiddenBadge: 'Oculto',
    jsonHeading: 'Inspector JSON del slot activo',
    jsonHint:
      'Para usuarios avanzados: edita cualquier campo de la partida (incluidos misiones, eventos, máquinas de procesado o campos futuros de la 1.3.0).',
    reloadJsonBtn: 'Recargar del estado actual',
    applyJsonBtn: 'Aplicar JSON',
    jsonTextareaAria: 'JSON de la partida actual',
    toastArcaAll: 'Todos los ítems del Arca marcados como donados.',
    toastArcaCleared: 'Arca vaciada.',
    toastRobeetsAll: 'Los 72 Robeets han sido desbloqueados.',
    toastRobeetsCleared: 'Robeets reiniciados.',
    toastAchAll: 'Los 50 logros han sido desbloqueados.',
    toastAchCleared: 'Logros bloqueados.',
    toastJsonApplied: 'Cambios del JSON aplicados al slot actual.',
    toastJsonError: 'Error al aplicar el JSON.',
  },
  legalCommon: {
    backToEditor: '← Volver al editor',
    lastUpdated: 'Última actualización: diciembre de 2026',
  },
  wiki: {
    badge: 'Base de datos oficial · Farlands 1.3.0',
    title: 'Enciclopedia de Farlands',
    lead: 'Consulta de forma rápida y visual los 642 ítems, habitantes y regalos, cultivos, recetas, máquinas, zonas de pesca e insectos, tiendas, El Arca, Robeets, logros, misiones, mejoras y planetas.',
    spoilerGate: {
      badge: 'Aviso de spoilers · Farlands 1.3.0',
      title: 'Esta sección contiene spoilers del juego',
      lead: 'La Enciclopedia muestra información completa extraída de Farlands 1.3.0: planetas avanzados, habitantes secretos, misiones de historia, recompensas del Arca, recetas, Robeets y logros.',
      detail: 'Para continuar y explorar el contenido debes aceptar este aviso. Los logros ocultos seguirán difuminados hasta que pulses sobre ellos. Si prefieres evitar spoilers, vuelve al inicio.',
      acceptBtn: 'Aceptar y entrar en la Enciclopedia',
      declineBtn: 'Rechazar y volver al inicio',
    },
    loading: 'Cargando enciclopedia de Farlands 1.3.0...',
    retry: 'Reintentar',
    searchLabelSr: 'Buscar en la categoría actual',
    searchPlaceholder: 'Buscar por nombre (ES/EN), ID, planeta, NPC o ingrediente...',
    clearSearch: 'Limpiar',
    categoriesAria: 'Categorías de la enciclopedia',
    showingCount: 'Mostrando {shown} de {total}',
    loadMore: 'Cargar más ({remaining} restantes)',
    noResults: 'No hay resultados para «{query}» en esta categoría.',
    saveSyncHint: 'Partida cargada: se resaltan tus elementos ya desbloqueados en El Arca, Robeets y Logros.',
    categories: {
      items: 'Ítems',
      npcs: 'Habitantes',
      crops: 'Cultivos',
      cooking: 'Cocina',
      crafting: 'Fabricación',
      machines: 'Máquinas',
      fish: 'Peces',
      insects: 'Insectos',
      shops: 'Tiendas',
      arca: 'El Arca',
      robeets: 'Robeets',
      achievements: 'Logros',
      quests: 'Misiones',
      upgrades: 'Mejoras',
      planets: 'Planetas',
    },
    filters: {
      all: 'Todos',
      romanceableOnly: 'Solo romanceables',
      temperate: 'Templado',
      warm: 'Cálido',
      cold: 'Frío',
      craftable: 'Fabricable',
      furnInterior: 'Mob. Interior',
      furnExterior: 'Mob. Exterior',
      permanentShops: 'Permanentes',
      festivalShops: 'Festivales',
      arcaDonations: 'Donaciones (140)',
      arcaRewards: 'Recompensas (20)',
      visible: 'Visibles',
      hidden: 'Ocultos',
      storyQuests: 'Historia',
      recurringQuests: 'Tablón',
      toolsUpgrades: 'Herramientas',
      houseUpgrades: 'Casa',
    },
    labels: {
      buy: 'Compra',
      sell: 'Venta',
      stackable: 'Apilable',
      single: 'No apilable',
      romanceable: 'Romanceable',
      likes: 'Le encanta',
      dislikes: 'No le gusta',
      seed: 'Semilla',
      daysGrow: '{n} días',
      daysWither: 'Marchita: {n} d.',
      yield: 'Producción',
      estProfit: 'Beneficio est.',
      cropStandard: 'Estándar',
      cropRefill: 'Rebrote',
      cropMultiple: 'Múltiple',
      ingredients: 'Ingredientes',
      materials: 'Materiales',
      uniqueRecipe: 'Receta única',
      chipRequired: 'Chip requerido',
      inArca: 'El Arca',
      spawnZones: 'Dónde encontrarlo',
      specialEvent: 'Especial / Evento',
      rodTier: 'Niv. {tier}',
      unlimitedStock: 'Stock ilimitado',
      stockMax: 'Máx. {n}',
      uniquePurchase: 'Compra única',
      creditsUnit: 'créditos',
      arcaDonatedBadge: 'Donado',
      rewardMilestone: 'Hito {pct}%',
      specialUnlock: 'Desbloqueo especial',
      obtainedBadge: 'Obtenido',
      unlockedBadge: 'Desbloqueado',
      hiddenBadge: 'Oculto',
      clickToReveal: 'Clic para revelar',
      clickToHide: 'Clic para ocultar',
      noTimeLimit: 'Sin límite',
      daysLimit: '{n} días',
      storyKind: 'Historia',
      recurringKind: 'Recurrente',
      levelLabel: 'Nivel {lvl}',
      houseUpgradesTitle: 'Ampliaciones de la casa',
      toolsUpgradesTitle: 'Mejoras de herramientas',
      fishOnPlanet: 'Peces disponibles',
      insectsOnPlanet: 'Insectos disponibles',
      none: 'Ninguno',
    },
  },
  mapTab: {
    title: 'Editor visual de mapa',
    locationLabel: 'Ubicación',
    locFarm: 'Granja (Exterior)',
    locHouse: 'Casa del jugador (Interior)',
    seasonPreviewLabel: 'Vista estacional',
    seasonSaveDefault: 'Estación de la partida ({season})',
    houseTierBadge: 'Nivel {lvl}',
    spouseRoomBadge: 'Habitación de {name}',
    loadingAssets: 'Cargando mapas y sprites oficiales de Farlands 1.3.0...',
    loadError: 'No se pudieron cargar los recursos del mapa.',
    retryBtn: 'Reintentar',
    tileCoord: 'Casilla {x}, {y}',
    selectionSize: '{w} × {h}',
    clearSelection: 'Limpiar',
    undoBtn: 'Deshacer',
    redoBtn: 'Rehacer',
    toolsToolbarAria: 'Herramientas del editor de mapa',
    zoomToolbarAria: 'Controles de zoom y cuadrícula',
    toolSelect: 'Seleccionar e inspeccionar (V)',
    toolMove: 'Mover objeto (M)',
    toolPaint: 'Colocar y pintar (B)',
    toolErase: 'Borrar (E)',
    toolPan: 'Desplazar cámara (H / Espacio)',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    zoomFit: 'Ajustar al lienzo',
    toggleGrid: 'Mostrar u ocultar cuadrícula',
    layersLabel: 'Capas',
    layerCrops: 'Cultivos',
    layerObjects: 'Objetos',
    layerContainers: 'Cofres y máq.',
    layerTrees: 'Árboles',
    layerObstacles: 'Obstáculos',
    layerCollisions: 'Colisiones',
    shortcutsSummary: 'Atajos de teclado y controles',
    shortcutsList:
      'Rueda: zoom · Espacio + arrastrar (o botón central/derecho): mover mapa · Arrastrar con Seleccionar: área rectangular · R: rotar objeto · Supr: borrar en área · Ctrl+Z / Ctrl+Y: deshacer y rehacer · Esc: cancelar.',
    inspectorTitle: 'Inspector de casilla',
    emptyTileHint: 'Casilla vacía. Usa «Colocar» para añadir cultivos, suelos, árboles o mobiliario.',
    selectPromptHint:
      'Haz clic en una casilla para inspeccionarla o arrastra para seleccionar un área y aplicar acciones en lote.',
    selectionSummary: 'Área seleccionada: {tiles} casillas ({w}×{h})',
    movingBanner: 'Moviendo: {name}',
    movingHint: 'Haz clic en una casilla de destino para colocarlo. Pulsa R para rotar o Esc para cancelar.',
    rotateBtn: 'Rotar (R)',
    cancelMoveBtn: 'Cancelar',
    stageLabel: 'Etapa',
    wateredLabel: 'Regado',
    deadLabel: 'Marchito',
    sideLabel: 'Orientación',
    chestSlotsInfo: '{used}/{total} huecos ocupados',
    deleteEntityBtn: 'Eliminar',
    moveEntityBtn: 'Mover',
    paintTitle: 'Paleta de colocación',
    paintSoil: 'Suelo',
    paintCrop: 'Cultivos',
    paintTree: 'Árboles',
    paintPlaceable: 'Objetos',
    soilDryBtn: 'Suelo arado',
    soilWateredBtn: 'Suelo regado',
    cropSearchPlaceholder: 'Buscar cultivo...',
    placeableSearchPlaceholder: 'Buscar mueble, valla, cofre, aspersor...',
    cropStageLabel: 'Etapa inicial',
    cropWateredCheck: 'Colocar ya regado',
    treeTypeFarm: 'Árbol de granja',
    treeTypeGalean: 'Árbol galeano',
    treeStageLabel: 'Crecimiento del árbol',
    placeableAll: 'Todos',
    placeableFurniture: 'Muebles',
    placeableFlooring: 'Suelos',
    placeableFence: 'Vallas',
    placeableSprinkler: 'Aspersores',
    placeableChest: 'Cofres',
    placeableMachine: 'Máquinas',
    placeableBed: 'Camas',
    placeableBarn: 'Establos',
    placeableFootprint: '{w}×{h} casillas',
    houseOnlyPaintNote: 'En el interior de la casa se muestran muebles, cofres, camas y máquinas compatibles.',
    bulkTitle: 'Acciones por lote',
    bulkScopeSelection: 'Selección actual',
    bulkScopeWholeMap: 'Todo el mapa',
    bulkCatObstacles: 'Obstáculos',
    bulkCatCrops: 'Cultivos',
    bulkCatObjects: 'Objetos',
    bulkCatTrees: 'Árboles',
    presetRocks: 'Rocas',
    presetBigRocks: 'Rocas grandes',
    presetGrass: 'Hierba',
    presetWood: 'Troncos y tocones',
    presetBrokenFences: 'Vallas rotas',
    presetScrap: 'Chatarra',
    clearSelectedPresetsBtn: 'Limpiar marcados ({count})',
    clearAllObstaclesBtn: 'Despejar todos los obstáculos ({count})',
    bulkWaterCropsBtn: 'Regar cultivos ({count})',
    bulkGrowCropsBtn: 'Madurar al máximo ({count})',
    bulkReviveCropsBtn: 'Revivir marchitos ({count})',
    bulkRemoveDeadCropsBtn: 'Quitar marchitos ({count})',
    bulkRemoveCropsBtn: 'Quitar cultivos ({count})',
    bulkRemoveEmptySoilBtn: 'Quitar tierra vacía ({count})',
    bulkRemoveFlooringBtn: 'Quitar suelos y caminos ({count})',
    bulkRemoveFencesBtn: 'Quitar vallas ({count})',
    bulkRemoveDecorBtn: 'Quitar muebles/decoración ({count})',
    bulkRemoveHouseDecorBtn: 'Vaciar muebles de la casa ({count})',
    bulkGrowTreesBtn: 'Crecer árboles al máximo ({count})',
    bulkRemoveTreesBtn: 'Quitar árboles ({count})',
    bulkRemoveStumpsBtn: 'Quitar tocones ({count})',
    nothingMatches: 'No hay elementos en este ámbito.',
    toasts: {
      undone: 'Último cambio deshecho.',
      redone: 'Cambio rehecho.',
      moved: 'Elemento movido a ({x}, {y}).',
      placed: 'Colocado en ({x}, {y}).',
      erased: 'Elemento eliminado.',
      bulkRemoved: 'Se eliminaron {count} elementos.',
      bulkUpdated: 'Se actualizaron {count} elementos.',
      blockedWarning: 'Aviso: esta casilla está marcada como bloqueada en el mapa del juego.',
    },
  },
};

const EN: TranslationDict = {
  seo: {
    editor: {
      title: 'Farlands Editor — Save File Editor (v1.3.0)',
      description:
        'Unofficial web save editor for Farlands 1.3.0 (gamedata.dat). Edit inventory, tools, spaceship, farm, NPC relationships, the Arca museum, Robeets, and achievements 100% locally.',
    },
    wiki: {
      title: 'Farlands 1.3.0 Wiki & Encyclopedia | Farlands Editor',
      description:
        'Browse all Farlands 1.3.0 game data: 642 items, 28 villagers & gifts, crops, cooking & crafting recipes, processing machines, fish & insect spawn zones, shops, the Arca, Robeets, achievements, quests, upgrades, and planets.',
    },
    legal: {
      title: 'Legal Notice | Farlands Editor',
      description:
        'Legal notice (LSSI-CE), GNU GPL v3.0 license, unofficial community status, and intellectual property notice for Farlands Editor.',
    },
    privacy: {
      title: 'Privacy Policy | Farlands Editor',
      description:
        'Farlands Editor Privacy Policy: your gamedata.dat save files are processed 100% locally in your browser and never uploaded to external servers.',
    },
    cookies: {
      title: 'Cookie Policy | Farlands Editor',
      description:
        'Details of technical and preference localStorage keys used by Farlands Editor, with zero advertising cookies or third-party tracking.',
    },
  },
  header: {
    skipToMain: 'Skip to main content',
    brandAria: 'Farlands Editor — Home',
    navAria: 'Primary',
    menu: 'Menu',
    editor: 'Editor',
    wiki: 'Wiki',
    github: 'GitHub',
    privacy: 'Privacy',
    cookies: 'Cookies',
    opensNewTab: '(opens in a new tab)',
    fileLoadedAria: 'Locally loaded save file',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    switchLangAria: 'Cambiar idioma a español (Spanish)',
  },
  footer: {
    descriptionBefore: 'Unofficial community tool to edit save files for ',
    descriptionMiddle: '. All processing happens locally inside your browser: your ',
    descriptionAfter: ' file is never uploaded to any server.',
    disclaimerBefore: 'Not affiliated with or endorsed by ',
    disclaimerAfter:
      ' or the creators of Farlands. Game sprites and art assets belong to their respective copyright holders.',
    resourcesAria: 'Resources',
    projectHeading: 'Project',
    wikiLink: 'Encyclopedia 1.3.0',
    sourceCode: 'Source code (GPLv3)',
    developedBy: 'Developed by SusoDiz',
    legalAria: 'Legal',
    legalHeading: 'Legal information',
    legalNotice: 'Legal Notice',
    privacyPolicy: 'Privacy Policy',
    cookiesPolicy: 'Cookie Policy',
    cookieSettings: 'Cookie settings',
    backupReminderBefore: 'Always keep a backup copy of your ',
    backupReminderAfter: ' before modifying it.',
    licenseLine: 'GNU GPL v3.0 License · © {year} SusoDiz',
  },
  cookiesBanner: {
    asideAria: 'Cookie and local storage notice',
    title: 'Your privacy & cookies',
    bodyBefore:
      'We use technical local storage to remember your consent, theme, and language preferences. Currently ',
    bodyStrong: 'we do not use advertising cookies or third-party trackers',
    bodyMid: ', and your ',
    bodyMid2: ' save files are processed 100% locally in your browser. Read our ',
    cookiesLink: 'Cookie Policy',
    andWord: ' and ',
    privacyLink: 'Privacy Policy',
    configure: 'Customize',
    essentialOnly: 'Essential only',
    acceptAll: 'Accept all',
    dialogTitle: 'Cookie & storage preferences',
    closeAria: 'Close',
    dialogIntroBefore: 'Choose which local storage categories you allow on ',
    dialogIntroAfter:
      '. You can change or revoke your choice at any time from the "Cookie settings" link in the footer.',
    essentialTitle: 'Essential / Technical',
    alwaysActive: 'Always active',
    essentialAria: 'Essential technical cookies always active',
    essentialDescBefore: 'Required to remember your consent choice (',
    essentialDescAfter: ') and keep basic site functionality working.',
    prefTitle: 'Local preferences',
    prefDescBefore:
      'Allows remembering UI choices you make: light/dark theme (',
    prefDescMid: '), language (',
    prefDescMid2: '), and Encyclopedia spoiler notice acceptance (',
    prefDescAfter: ') in localStorage.',
    analyticsTitle: 'Analytics (currently inactive)',
    analyticsDesc:
      'There are currently no active analytics or third-party tracking services. This category is kept ready in case anonymous aggregate measurement is added in the future.',
    moreInfoBefore: 'Learn more in our ',
    moreInfoAnd: ' and ',
    rejectOptional: 'Reject optional',
    saveSelection: 'Save preferences',
    toastSaved: 'Cookie preferences saved.',
    toastEssentialOnly: 'Only essential technical storage will be kept.',
    toastCustomSaved: 'Custom cookie preferences saved.',
  },
  toast: {
    closeAria: 'Dismiss notification',
  },
  errors: {
    invalidExtension: 'Please select a valid gamedata.dat file.',
    invalidStructure:
      'This file does not match the expected Farlands save structure (gameData.slotData).',
    invalidJson: 'Could not read the file: it does not contain valid JSON.',
    fileReadError: 'Error reading the local file.',
    catalogLoadError: 'Could not load game catalogs.',
    catalogGenericError: 'Error loading Farlands 1.3.0 data.',
    jsonMustBeObject: 'JSON must represent a valid save slot object.',
    noSlotSelected: 'No save slot is currently selected.',
    invalidJsonDetail: 'Invalid JSON: {msg}',
    invalidJsonSimple: 'Invalid JSON.',
  },
  editor: {
    heroBadge: 'Compatible with Farlands 1.3.0 · 642 items',
    heroTitle: 'Edit your Farlands save files in seconds',
    heroLead:
      'Edit credits, inventory, chests, tools, spaceship upgrades, crops, NPC relationships, the Arca museum, Robeets, and achievements from a fast interface faithful to the game.',
    perkLocalStrong: '100% local:',
    perkLocalBefore: ' your ',
    perkLocalAfter: ' never leaves your device.',
    perkSafeStrong: 'Non-destructive editing:',
    perkSafeText: ' keeps every field you do not touch completely intact.',
    perkSearchStrong: 'Visual item picker:',
    perkSearchText: ' find any of the 642 items by name or pixel sprite.',
    uploadHeading: 'Load save file',
    dropTitleBefore: 'Drag and drop your ',
    dropHint: 'or pick it manually from your computer',
    selectFileBtn: 'Select gamedata.dat',
    whereIsFileBefore: 'Where is my ',
    whereIsFileAfter: ' file?',
    windowsSteam: 'Windows (Steam):',
    linuxSteamDeck: 'Linux / Steam Deck (Proton):',
    backupTip:
      'Tip: always make a backup before overwriting your original save (you can also download an untouched original backup right from the editor).',
    loadedTitle: 'Save loaded',
    unsavedBadge: 'Unsaved changes',
    catalogReady: '{count}-item catalog ready',
    originalBackupBtn: 'Original backup',
    undoAllBtn: 'Undo all',
    changeFileBtn: 'Change file',
    downloadSaveBtn: 'Download gamedata.dat',
    slotsHeadingSr: 'Save slots in file',
    slotLabel: 'Slot {n}',
    slotEmpty: 'Empty',
    unnamed: 'Unnamed',
    farmPrefix: '{name} Farm',
    dayShort: 'D{d}',
    yearShort: 'Y{y}',
    slotNotStarted: 'Save slot not started yet.',
    editorTabsHeadingSr: 'Edit selected save slot',
    editorTabsAria: 'Save editor sections',
    tabs: {
      general: 'General',
      tools: 'Tools',
      inventory: 'Inventory',
      farm: 'Farm & Mines',
      map: 'Visual Map',
      ship: 'Spaceship',
      npcs: 'Relationships',
      progress: 'Progress',
    },
    toasts: {
      fileLoaded: 'gamedata.dat loaded locally.',
      loadError: 'Error loading file.',
      editingSlot: 'Editing slot {n}.',
      downloadedSave: 'Modified gamedata.dat downloaded.',
      downloadedBackup: 'Original backup gamedata.backup.dat downloaded.',
      revertedAll: 'All changes have been reverted to the original file.',
    },
  },
  picker: {
    title: 'Item Picker (Farlands 1.3.0)',
    subtitle: 'Search all {count} items by English name, Spanish name, or ID.',
    closeAria: 'Close picker',
    close: 'Close',
    searchLabelSr: 'Search item by name or ID',
    searchPlaceholder: 'Search by name (EN/ES) or ID, e.g. Mythril, 243, Seed...',
    clearSlot: 'Clear slot',
    categoriesAria: 'Filter by category',
    allCategories: 'All ({count})',
    showingBefore: 'Showing ',
    showingAfter: ' items',
    emptyMsg: 'No items found matching "{query}".',
  },
  generalTab: {
    identityLegend: 'Identity & basic progress',
    playerName: 'Player name',
    farmName: 'Farm name',
    robotName: 'Robot name',
    robotPlaceholder: 'Unnamed',
    credits: 'Credits',
    accumulatedCredits: 'Accumulated credits',
    accumulatedHint: 'Tracked by some economic achievements and Robeets.',
    energyLevel: 'Energy level (1–10)',
    calendarLegend: 'Calendar, mobility & location',
    currentDay: 'Current day (1–30)',
    currentYear: 'Current year',
    season: 'Climate / Season',
    sceneInfo: 'Loaded scene (safe read-only)',
    sceneHintAfterCode:
      ' is the Unity scene index (5 = Farm). Protected to prevent corrupting your save.',
    speederTitle: 'Speeder unlocked',
    speederHintBefore: 'Fast vehicle introduced in recent updates (',
    speederHintAfter: ').',
    appearanceLegend: 'Character appearance',
    baseModel: 'Base model',
    charA: 'Character A (0)',
    charB: 'Character B (1)',
  },
  toolsTab: {
    heading: 'Tool upgrades',
    hintBefore: 'In Farlands 1.3.0 every tool has 5 tiers: ',
    hintTier0: '0 (Base)',
    hintMid: ' up to ',
    hintTier4: '4 (Mythril)',
    syncInventory: 'Also sync the matching tool item inside your inventory',
    maxAllBtn: 'Upgrade all to Mythril',
    levelBadge: 'Level {lvl} · {tier}',
    toolLevelAria: '{tool} level',
    toastSynced: '{tool} upgraded to {tier} (and synced in inventory).',
    toastUpdated: '{tool} set to level {lvl} ({tier}).',
    toastAllMaxSynced: 'All tools upgraded to Mythril ({count} synced in inventory).',
    toastAllMax: 'All tools set to level 4 (Mythril).',
  },
  inventoryTab: {
    heading: 'Player backpack ({count} slots)',
    hint: 'Click any icon to search all 642 Farlands 1.3.0 items, or edit the ID and quantity directly.',
    unlockAllBtn: 'Unlock all {count} locked slots',
    unlockSlotAria: 'Unlock slot {n}',
    lockSlotAria: 'Lock slot {n}',
    slotLockedTitle: 'Slot locked — click to unlock',
    slotUnlockedTitle: 'Slot unlocked',
    chooseItemAria: 'Choose item for slot {n}',
    emptySlot: 'Empty',
    itemFallback: 'Item #{id}',
    idLabel: 'ID',
    amountLabel: 'Qty.',
    chestsHeading: 'Chests placed in your world ({count})',
    chestsHint: 'You can also inspect and edit items stored inside each placed chest.',
    chestLabel: 'Chest #{n}',
    slotsWord: 'slots',
    chooseChestItemAria: 'Choose item for chest {chest} slot {slot}',
    toastAllUnlocked: 'All backpack slots have been unlocked.',
  },
  farmTab: {
    houseAndCropsLegend: 'House & crops',
    houseLevel: 'House upgrade level',
    activeCrops: 'Active crops: {count}',
    wateredCrops: 'Watered: {count}',
    witheredCrops: 'Withered: {count}',
    waterAllBtn: 'Water all crops',
    reviveAllBtn: 'Revive withered',
    minesLegend: 'Mine teleporters',
    bohrTitle: 'Bohr Mine (5 floors)',
    hafnirTitle: 'Hafnir Mine (10 floors)',
    enableAll: 'Enable all',
    disableAll: 'Disable all',
    floorLabel: 'Floor {n}',
    barnsLegend: 'Barns & animals (v1.3.0)',
    animalsCount: '{count} animals',
    animalFallback: 'Animal #{n}',
    affection: 'Affection: {lvl}',
    careAnimalBtn: 'Feed & pet',
    noAnimalsInBarn: 'No animals registered in this barn.',
    noBarnsBefore: 'This save does not have any built barns in ',
    noBarnsAfter: ' yet. Once you build one in-game, it will appear here automatically.',
    barnFallback: 'Barn type {type}',
    toastWatered: 'Watered {count} active crops.',
    toastRevived: 'Revived and watered {count} withered crops.',
    toastMineOn: 'All {mine} teleporters enabled.',
    toastMineOff: 'All {mine} teleporters disabled.',
    toastAnimalCared: 'Animal fed, petted, and affection increased.',
  },
  shipTab: {
    fuelLegend: 'Spaceship fuel & energy',
    shipImgAlt: 'Farlands spaceship',
    tankStatusTitle: 'Space tank status',
    tankStatusMeta: '{active} / {avail} cells filled · {energy}% processed matter',
    fillFuelBtn: 'Fill fuel to max',
    processedEnergy: 'Processed materials (0–100)',
    availableCells: 'Available cells (2–10)',
    activeCells: 'Current fuel (0–{max})',
    upgradesLegend: 'Spaceship upgrades',
    cargoHintBefore: 'Changing the ',
    cargoHintStrong: 'Cargo Bay',
    cargoHintMid: ' level automatically syncs the ',
    cargoHintAfter: ' flags of all 18 cargo slots.',
    maxShipBtn: 'Max out all ship upgrades',
    levelWord: 'Level {lvl}',
    slotsParen: '({count} slots)',
    maxSuffix: '— Max',
    inventoryLegend: 'Spaceship inventory ({unlocked} / 18 active slots)',
    chooseShipItemAria: 'Choose item for ship cargo slot {n}',
    emptySlot: 'Empty',
    itemFallback: 'Item #{id}',
    idLabel: 'ID',
    amountLabel: 'Qty.',
    lockedAria: 'Locked slot',
    upgradeCargoHint: 'Upgrade cargo bay',
    toastFuelFilled: 'Spaceship fuel and matter processor filled to max.',
    toastAllMax: 'All spaceship upgrades maxed out (18 slots and 10 fuel cells).',
  },
  npcsTab: {
    heading: 'Villager relationships',
    hint: 'Adjust friendship/romance levels and RP points for the 8 main characters in Farlands.',
    spouseLabel: 'Partner / Marriage (v1.3.0)',
    spouseNone: 'None / Single',
    maxAllBtn: 'Max out all relationships',
    portraitAlt: 'Portrait of {name}',
    currentPartner: 'Current partner',
    levelBadge: 'Level {lvl}',
    levelInput: 'Level (0–10)',
    rpInput: 'RP points',
    favoriteGifts: 'Favorite gifts:',
    toastAllMax: 'Relationships with all 8 villagers maxed out.',
  },
  progressTab: {
    subnavAria: 'Progress sections',
    arcaTab: 'The Arca ({done}/{total})',
    robeetsTab: 'Robeets ({done}/72)',
    achievementsTab: 'Achievements ({done}/50)',
    jsonTab: 'Advanced JSON',
    arcaHeading: 'Arca Museum ({percent}%)',
    arcaHint:
      'Toggle any of the 140 items donated to the Arca. Completion percentage recalculates automatically.',
    donateAllBtn: 'Donate all (140)',
    clearArcaBtn: 'Clear Arca',
    completeBtn: 'Complete',
    clearBtn: 'Clear',
    itemFallback: 'Item #{id}',
    robeetsHeading: 'Collected Robeets ({done}/72)',
    robeetsHintBefore: 'Toggle each of the 72 Robeets (also updates ',
    robeetsHintAfter: ').',
    unlockAll72Btn: 'Unlock all 72',
    resetAllBtn: 'Reset all',
    robeetLabel: 'Robeet #{id}',
    achievementsHeading: 'In-game achievements ({done}/50)',
    achievementsHint: 'Unlock or lock achievements recorded in your local save file.',
    unlockAll50Btn: 'Unlock all 50',
    lockAllBtn: 'Lock all',
    hiddenBadge: 'Hidden',
    jsonHeading: 'Active slot JSON inspector',
    jsonHint:
      'For advanced users: edit any raw field in the save slot (including quests, events, machines, or future 1.3.0 fields).',
    reloadJsonBtn: 'Reload current state',
    applyJsonBtn: 'Apply JSON',
    jsonTextareaAria: 'Current save slot JSON',
    toastArcaAll: 'All Arca items marked as donated.',
    toastArcaCleared: 'Arca cleared.',
    toastRobeetsAll: 'All 72 Robeets unlocked.',
    toastRobeetsCleared: 'Robeets reset.',
    toastAchAll: 'All 50 achievements unlocked.',
    toastAchCleared: 'Achievements locked.',
    toastJsonApplied: 'JSON changes applied to the active slot.',
    toastJsonError: 'Error applying JSON.',
  },
  legalCommon: {
    backToEditor: '← Back to editor',
    lastUpdated: 'Last updated: December 2026',
  },
  wiki: {
    badge: 'Official game database · Farlands 1.3.0',
    title: 'Farlands Encyclopedia',
    lead: 'Quickly browse all 642 items, villagers & gifts, crops, recipes, processing machines, fishing & bug spawn zones, shops, the Arca, Robeets, achievements, quests, upgrades, and planets.',
    spoilerGate: {
      badge: 'Spoiler warning · Farlands 1.3.0',
      title: 'This section contains game spoilers',
      lead: 'The Encyclopedia displays complete data extracted from Farlands 1.3.0, including late-game planets, secret villagers, story quests, Arca rewards, recipes, Robeets, and achievements.',
      detail: 'You must accept this warning to access the Encyclopedia. Hidden achievements remain blurred until you click them. If you prefer to avoid spoilers, return to the home page.',
      acceptBtn: 'Accept & enter Encyclopedia',
      declineBtn: 'Decline & return home',
    },
    loading: 'Loading Farlands 1.3.0 encyclopedia...',
    retry: 'Retry',
    searchLabelSr: 'Search in current category',
    searchPlaceholder: 'Search by name (EN/ES), ID, planet, NPC, or ingredient...',
    clearSearch: 'Clear',
    categoriesAria: 'Encyclopedia categories',
    showingCount: 'Showing {shown} of {total}',
    loadMore: 'Load more ({remaining} remaining)',
    noResults: 'No results found for "{query}" in this category.',
    saveSyncHint: 'Save loaded: items you already unlocked in The Arca, Robeets, and Achievements are highlighted.',
    categories: {
      items: 'Items',
      npcs: 'Villagers',
      crops: 'Crops',
      cooking: 'Cooking',
      crafting: 'Crafting',
      machines: 'Machines',
      fish: 'Fish',
      insects: 'Insects',
      shops: 'Shops',
      arca: 'The Arca',
      robeets: 'Robeets',
      achievements: 'Achievements',
      quests: 'Quests',
      upgrades: 'Upgrades',
      planets: 'Planets',
    },
    filters: {
      all: 'All',
      romanceableOnly: 'Romanceable only',
      temperate: 'Temperate',
      warm: 'Warm',
      cold: 'Cold',
      craftable: 'Craftable',
      furnInterior: 'Interior Furn.',
      furnExterior: 'Exterior Furn.',
      permanentShops: 'Permanent',
      festivalShops: 'Festivals',
      arcaDonations: 'Donations (140)',
      arcaRewards: 'Rewards (20)',
      visible: 'Visible',
      hidden: 'Hidden',
      storyQuests: 'Story',
      recurringQuests: 'Board',
      toolsUpgrades: 'Tools',
      houseUpgrades: 'House',
    },
    labels: {
      buy: 'Buy',
      sell: 'Sell',
      stackable: 'Stackable',
      single: 'Non-stackable',
      romanceable: 'Romanceable',
      likes: 'Favorite gifts',
      dislikes: 'Disliked gifts',
      seed: 'Seed',
      daysGrow: '{n} days',
      daysWither: 'Withers: {n}d',
      yield: 'Yield',
      estProfit: 'Est. profit',
      cropStandard: 'Standard',
      cropRefill: 'Regrows',
      cropMultiple: 'Multi-drop',
      ingredients: 'Ingredients',
      materials: 'Materials',
      uniqueRecipe: 'Unique recipe',
      chipRequired: 'Chip required',
      inArca: 'The Arca',
      spawnZones: 'Where to find',
      specialEvent: 'Special / Event',
      rodTier: 'Tier {tier}',
      unlimitedStock: 'Unlimited stock',
      stockMax: 'Max {n}',
      uniquePurchase: 'One-time buy',
      creditsUnit: 'credits',
      arcaDonatedBadge: 'Donated',
      rewardMilestone: '{pct}% Milestone',
      specialUnlock: 'Special unlock',
      obtainedBadge: 'Collected',
      unlockedBadge: 'Unlocked',
      hiddenBadge: 'Hidden',
      clickToReveal: 'Click to reveal',
      clickToHide: 'Click to hide',
      noTimeLimit: 'No limit',
      daysLimit: '{n} days',
      storyKind: 'Story',
      recurringKind: 'Recurring',
      levelLabel: 'Level {lvl}',
      houseUpgradesTitle: 'House expansions',
      toolsUpgradesTitle: 'Tool upgrades',
      fishOnPlanet: 'Available fish',
      insectsOnPlanet: 'Available insects',
      none: 'None',
    },
  },
  mapTab: {
    title: 'Visual Map Editor',
    locationLabel: 'Location',
    locFarm: 'Farm (Exterior)',
    locHouse: 'Player House (Interior)',
    seasonPreviewLabel: 'Season preview',
    seasonSaveDefault: 'Save season ({season})',
    houseTierBadge: 'Level {lvl}',
    spouseRoomBadge: "{name}'s room",
    loadingAssets: 'Loading official Farlands 1.3.0 maps and sprites...',
    loadError: 'Could not load map assets.',
    retryBtn: 'Retry',
    tileCoord: 'Tile {x}, {y}',
    selectionSize: '{w} × {h}',
    clearSelection: 'Clear',
    undoBtn: 'Undo',
    redoBtn: 'Redo',
    toolsToolbarAria: 'Map editor tools',
    zoomToolbarAria: 'Zoom and grid controls',
    toolSelect: 'Select & inspect (V)',
    toolMove: 'Move object (M)',
    toolPaint: 'Place & paint (B)',
    toolErase: 'Erase (E)',
    toolPan: 'Pan camera (H / Space)',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    zoomFit: 'Fit to view',
    toggleGrid: 'Toggle tile grid',
    layersLabel: 'Layers',
    layerCrops: 'Crops',
    layerObjects: 'Objects',
    layerContainers: 'Chests & mach.',
    layerTrees: 'Trees',
    layerObstacles: 'Obstacles',
    layerCollisions: 'Collisions',
    shortcutsSummary: 'Keyboard shortcuts & controls',
    shortcutsList:
      'Wheel: zoom · Space + drag (or middle/right drag): pan · Drag with Select: rectangle area · R: rotate object · Del: erase area · Ctrl+Z / Ctrl+Y: undo & redo · Esc: cancel.',
    inspectorTitle: 'Tile inspector',
    emptyTileHint: 'Empty tile. Switch to "Place" to paint soil, crops, trees, or furniture.',
    selectPromptHint:
      'Click any tile to inspect its entities, or drag a rectangle to run bulk actions on that area.',
    selectionSummary: 'Selected area: {tiles} tiles ({w}×{h})',
    movingBanner: 'Moving: {name}',
    movingHint: 'Click a destination tile to drop it. Press R to rotate or Esc to cancel.',
    rotateBtn: 'Rotate (R)',
    cancelMoveBtn: 'Cancel',
    stageLabel: 'Stage',
    wateredLabel: 'Watered',
    deadLabel: 'Withered',
    sideLabel: 'Facing',
    chestSlotsInfo: '{used}/{total} slots used',
    deleteEntityBtn: 'Delete',
    moveEntityBtn: 'Move',
    paintTitle: 'Placement palette',
    paintSoil: 'Soil',
    paintCrop: 'Crops',
    paintTree: 'Trees',
    paintPlaceable: 'Objects',
    soilDryBtn: 'Tilled soil',
    soilWateredBtn: 'Watered soil',
    cropSearchPlaceholder: 'Search crop...',
    placeableSearchPlaceholder: 'Search furniture, fence, chest, sprinkler...',
    cropStageLabel: 'Initial stage',
    cropWateredCheck: 'Place watered',
    treeTypeFarm: 'Farm Tree',
    treeTypeGalean: 'Galean Tree',
    treeStageLabel: 'Tree growth stage',
    placeableAll: 'All',
    placeableFurniture: 'Furniture',
    placeableFlooring: 'Flooring',
    placeableFence: 'Fences',
    placeableSprinkler: 'Sprinklers',
    placeableChest: 'Chests',
    placeableMachine: 'Machines',
    placeableBed: 'Beds',
    placeableBarn: 'Barns',
    placeableFootprint: '{w}×{h} tiles',
    houseOnlyPaintNote: 'Inside the house, compatible indoor furniture, chests, beds, and machines are shown.',
    bulkTitle: 'Bulk actions',
    bulkScopeSelection: 'Current selection',
    bulkScopeWholeMap: 'Whole map',
    bulkCatObstacles: 'Obstacles',
    bulkCatCrops: 'Crops',
    bulkCatObjects: 'Objects',
    bulkCatTrees: 'Trees',
    presetRocks: 'Rocks',
    presetBigRocks: 'Boulders',
    presetGrass: 'Weeds',
    presetWood: 'Logs & stumps',
    presetBrokenFences: 'Broken fences',
    presetScrap: 'Scrap',
    clearSelectedPresetsBtn: 'Clear selected ({count})',
    clearAllObstaclesBtn: 'Clear all obstacles ({count})',
    bulkWaterCropsBtn: 'Water crops ({count})',
    bulkGrowCropsBtn: 'Grow to max stage ({count})',
    bulkReviveCropsBtn: 'Revive withered ({count})',
    bulkRemoveDeadCropsBtn: 'Remove withered ({count})',
    bulkRemoveCropsBtn: 'Remove crops ({count})',
    bulkRemoveEmptySoilBtn: 'Remove empty soil ({count})',
    bulkRemoveFlooringBtn: 'Remove flooring ({count})',
    bulkRemoveFencesBtn: 'Remove fences ({count})',
    bulkRemoveDecorBtn: 'Remove furniture/decor ({count})',
    bulkRemoveHouseDecorBtn: 'Clear house furniture ({count})',
    bulkGrowTreesBtn: 'Grow trees to full ({count})',
    bulkRemoveTreesBtn: 'Remove trees ({count})',
    bulkRemoveStumpsBtn: 'Remove stumps ({count})',
    nothingMatches: 'Nothing removable matches this scope.',
    toasts: {
      undone: 'Last change undone.',
      redone: 'Change redone.',
      moved: 'Moved to ({x}, {y}).',
      placed: 'Placed at ({x}, {y}).',
      erased: 'Entity removed.',
      bulkRemoved: 'Removed {count} items.',
      bulkUpdated: 'Updated {count} items.',
      blockedWarning: 'Note: this tile is marked as blocked on the game collision map.',
    },
  },
};

export const TRANSLATIONS: Record<AppLang, TranslationDict> = {
  es: ES,
  en: EN,
};
