// Детальная студия дизайна устройств (спинка + экран) и приложений, PNG/SVG лого и выбор 2 цветов
window.DevCorpDesigner = (function () {
  const DATA = window.DEVCORP_DATA;
  let svgUid = 0;

  const DS_TEXT = {
    ru: {
      sideBack: 'Спинка',
      sideFront: 'Перед (Экран)',
      sideBoth: 'Обе стороны',
      tabBody: '🎨 Корпус и вид',
      tabApp: '🎨 Тема и стиль UI',
      tabDetails: '🧩 Детали и слои',
      tabPresets: '✨ Пресеты',
      accentColor: 'Акцент',
      primaryColor: 'Цвет',
      radius: 'Скругление',
      frame: 'Рамка',
      thickness: 'Профиль',
      thickThin: 'Тонкий',
      thickStd: 'Стандарт',
      thickRugged: 'Броня',
      buttons: 'Кнопки',
      btnRight: 'Справа',
      btnLeft: 'Слева',
      btnSplit: 'По бокам',
      cutout: 'Вырез экрана',
      bezel: 'Рамки экрана',
      wallpaper: 'Обои',
      clock: 'Часы',
      clockBig: 'Крупные',
      clockClassic: 'Центр',
      clockLeft: 'Слева',
      camIsland: 'Остров камеры',
      camGlass: 'Стекло',
      camFlush: 'Вровень',
      camRings: 'Кольца',
      flash: 'Вспышка',
      cardRad: 'Углы карточек',
      uiFont: 'Шрифт',
      density: 'Воздух UI',
      densCompact: 'Плотно',
      densAiry: 'Свободно',
      width: 'Ширина',
      height: 'Высота',
      rotate: 'Поворот',
      opacity: 'Прозр.',
      addModule: '+ Добавить модуль:',
      remove: 'Удалить',
      engravingTxt: 'Текст гравировки',
      presetsHint: 'Готовые продуманные шаблоны в один клик:',
      presetsApplied: 'Пресет применён!',
      cleanMargins: 'Чистые отступы',
      nearEdges: 'Близко к краям',
      noOverlap: 'Без наложений',
      overlaps: 'Пересечение',
      symmetry: 'Симметрия',
      richDetail: 'Детальная проработка'
    },
    en: {
      sideBack: 'Back',
      sideFront: 'Front (Screen)',
      sideBoth: 'Dual View',
      tabBody: '🎨 Body & Finish',
      tabApp: '🎨 UI Theme',
      tabDetails: '🧩 Details & Layers',
      tabPresets: '✨ Presets',
      accentColor: 'Accent',
      primaryColor: 'Color',
      radius: 'Corners',
      frame: 'Frame',
      thickness: 'Profile',
      thickThin: 'Slim',
      thickStd: 'Standard',
      thickRugged: 'Rugged',
      buttons: 'Buttons',
      btnRight: 'Right',
      btnLeft: 'Left',
      btnSplit: 'Split',
      cutout: 'Cutout',
      bezel: 'Bezel',
      wallpaper: 'Wallpaper',
      clock: 'Clock',
      clockBig: 'Bold',
      clockClassic: 'Center',
      clockLeft: 'Left',
      camIsland: 'Camera Deck',
      camGlass: 'Glass',
      camFlush: 'Flush',
      camRings: 'Rings',
      flash: 'Flash',
      cardRad: 'Card Radius',
      uiFont: 'Font',
      density: 'Spacing',
      densCompact: 'Compact',
      densAiry: 'Airy',
      width: 'Width',
      height: 'Height',
      rotate: 'Rotate',
      opacity: 'Opacity',
      addModule: '+ Add module:',
      remove: 'Delete',
      engravingTxt: 'Engraving text',
      presetsHint: 'Curated one-click design presets:',
      presetsApplied: 'Preset applied!',
      cleanMargins: 'Clean margins',
      nearEdges: 'Too close to edge',
      noOverlap: 'Zero overlap',
      overlaps: 'Overlaps',
      symmetry: 'Balanced symmetry',
      richDetail: 'Rich detailing'
    },
    uk: {
      sideBack: 'Спинка',
      sideFront: 'Екран (Перед)',
      sideBoth: 'Обидві сторони',
      tabBody: '🎨 Корпус і вигляд',
      tabApp: '🎨 Тема та UI',
      tabDetails: '🧩 Деталі та шари',
      tabPresets: '✨ Пресети',
      accentColor: 'Акцент',
      primaryColor: 'Колір',
      radius: 'Заокруглення',
      frame: 'Рамка',
      thickness: 'Профіль',
      thickThin: 'Тонкий',
      thickStd: 'Стандарт',
      thickRugged: 'Захист',
      buttons: 'Кнопки',
      btnRight: 'Справа',
      btnLeft: 'Зліва',
      btnSplit: 'По боках',
      cutout: 'Виріз екрану',
      bezel: 'Рамки екрану',
      wallpaper: 'Шпалери',
      clock: 'Годинник',
      clockBig: 'Великі',
      clockClassic: 'Центр',
      clockLeft: 'Зліва',
      camIsland: 'Острів камери',
      camGlass: 'Скло',
      camFlush: 'Врівень',
      camRings: 'Кільця',
      flash: 'Спалах',
      cardRad: 'Кути карток',
      uiFont: 'Шрифт',
      density: 'Відступи UI',
      densCompact: 'Щільно',
      densAiry: 'Вільно',
      width: 'Ширина',
      height: 'Висота',
      rotate: 'Поворот',
      opacity: 'Прозор.',
      addModule: '+ Додати модуль:',
      remove: 'Видалити',
      engravingTxt: 'Текст гравіювання',
      presetsHint: 'Готові шаблони в один клік:',
      presetsApplied: 'Пресет застосовано!',
      cleanMargins: 'Чисті відступи',
      nearEdges: 'Близько до краю',
      noOverlap: 'Без накладень',
      overlaps: 'Перетин',
      symmetry: 'Симетрія',
      richDetail: 'Детальна проробка'
    },
    de: {
      sideBack: 'Rückseite',
      sideFront: 'Display',
      sideBoth: 'Beide Seiten',
      tabBody: '🎨 Gehäuse',
      tabApp: '🎨 UI-Theme',
      tabDetails: '🧩 Details & Ebenen',
      tabPresets: '✨ Vorlagen',
      accentColor: 'Akzent',
      primaryColor: 'Farbe',
      radius: 'Radius',
      frame: 'Rahmen',
      thickness: 'Profil',
      thickThin: 'Dünn',
      thickStd: 'Standard',
      thickRugged: 'Robust',
      buttons: 'Tasten',
      btnRight: 'Rechts',
      btnLeft: 'Links',
      btnSplit: 'Beidseitig',
      cutout: 'Aussparung',
      bezel: 'Displayrand',
      wallpaper: 'Hintergrund',
      clock: 'Uhr',
      clockBig: 'Groß',
      clockClassic: 'Mitte',
      clockLeft: 'Links',
      camIsland: 'Kamerablock',
      camGlass: 'Glas',
      camFlush: 'Bündig',
      camRings: 'Ringe',
      flash: 'Blitz',
      cardRad: 'Kartenradius',
      uiFont: 'Schrift',
      density: 'Abstand',
      densCompact: 'Kompakt',
      densAiry: 'Luftig',
      width: 'Breite',
      height: 'Höhe',
      rotate: 'Drehen',
      opacity: 'Deckkr.',
      addModule: '+ Modul hinzufügen:',
      remove: 'Löschen',
      engravingTxt: 'Gravurtext',
      presetsHint: 'Kuratierte Design-Vorlagen:',
      presetsApplied: 'Vorlage angewendet!',
      cleanMargins: 'Saubere Ränder',
      nearEdges: 'Zu nah am Rand',
      noOverlap: 'Keine Überlappung',
      overlaps: 'Überlappung',
      symmetry: 'Symmetrie',
      richDetail: 'Hoher Detailgrad'
    }
  };

  function L(key) {
    const lang = window.DevCorpI18n ? window.DevCorpI18n.getLang() : 'ru';
    return (DS_TEXT[lang] && DS_TEXT[lang][key]) || DS_TEXT.ru[key] || key;
  }

  function isUnlocked(item) {
    if (!item) return true;
    if (window.DevCorpSim && typeof window.DevCorpSim.isItemUnlocked === 'function') {
      return window.DevCorpSim.isItemUnlocked(item);
    }
    return !item.reqTech;
  }

  function getFirstUnlocked(list, fallbackId) {
    const found = (list || []).find(item => isUnlocked(item));
    return found ? found.id : fallbackId;
  }

  function getFrameDimensions(typeId) {
    if (typeId === 'laptop' || typeId === 'workstation' || typeId === 'smart_tv' || typeId === 'console') {
      return { w: 268, h: 186, landscape: true };
    }
    if (typeId === 'tablet') {
      return { w: 214, h: 256, landscape: false };
    }
    if (typeId === 'smartwatch') {
      return { w: 190, h: 228, landscape: false };
    }
    return { w: 184, h: 286, landscape: false };
  }

  function createDefaultDesign(typeId, companyLogo = '⚡', color = '#3b82f6', customLogoDataUrl = null) {
    const pType = DATA.PRODUCT_TYPES[typeId];
    const isSoftware = !!(pType && pType.isSoftware);

    const camStyle = getFirstUnlocked(DATA.DESIGN_STYLES.camera, 'single');
    const spkStyle = getFirstUnlocked(DATA.DESIGN_STYLES.speaker, 'dot');
    const logoStyle = getFirstUnlocked(DATA.DESIGN_STYLES.logo, 'minimal');
    const shapeStyle = getFirstUnlocked(DATA.DESIGN_STYLES.shapes, 'sharp');
    const finishStyle = getFirstUnlocked(DATA.DESIGN_STYLES.finishes, 'matte');
    const themeStyle = getFirstUnlocked(DATA.DESIGN_STYLES.themes, 'light');
    const cutoutStyle = getFirstUnlocked(DATA.DESIGN_STYLES.frontCutout, 'bezel');
    const frameMat = getFirstUnlocked(DATA.DESIGN_STYLES.frameMaterial, 'match');

    let elements = [];
    if (isSoftware) {
      elements = [
        { id: 'header', name: 'Шапка / Поиск', x: 50, y: 12, w: 84, h: 10, style: 'search', rotation: 0, opacity: 100 },
        { id: 'hero', name: 'Главный экран', x: 50, y: 34, w: 84, h: 24, style: 'card', rotation: 0, opacity: 100 },
        { id: 'grid', name: 'Виджеты / Меню', x: 50, y: 61, w: 84, h: 20, style: '2x2', rotation: 0, opacity: 100 },
        { id: 'progress', name: 'Аналитика / Статус', x: 50, y: 78, w: 84, h: 8, style: 'bar', rotation: 0, opacity: 100 },
        { id: 'tabbar', name: 'Навигация', x: 50, y: 90, w: 82, h: 9, style: 'floating', rotation: 0, opacity: 100 }
      ];
    } else if (typeId === 'laptop' || typeId === 'workstation') {
      elements = [
        { id: 'speaker', name: 'Веб-камера', x: 50, y: 11, w: 22, h: 7, style: spkStyle, rotation: 0, opacity: 100 },
        { id: 'logo', name: 'Логотип крышки', x: 50, y: 44, w: 22, h: 18, style: logoStyle, rotation: 0, opacity: 100 },
        { id: 'scanner', name: 'Трекпад / Touch', x: 50, y: 76, w: 36, h: 16, style: 'pad', rotation: 0, opacity: 100 },
        { id: 'engraving', name: 'Гравировка', x: 50, y: 91, w: 46, h: 7, style: 'clean', customText: 'DESIGNED BY STUDIO', rotation: 0, opacity: 80 }
      ];
    } else if (typeId === 'smart_tv') {
      elements = [
        { id: 'camera', name: 'Смарт-камера', x: 50, y: 11, w: 16, h: 7, style: camStyle, islandStyle: 'glass', flashStyle: 'led', rotation: 0, opacity: 100 },
        { id: 'hero', name: 'Интерфейс ТВ', x: 50, y: 46, w: 80, h: 42, style: 'media', rotation: 0, opacity: 100 },
        { id: 'speaker', name: 'Саундбар', x: 50, y: 78, w: 68, h: 9, style: spkStyle, rotation: 0, opacity: 100 },
        { id: 'logo', name: 'Логотип', x: 50, y: 90, w: 18, h: 8, style: logoStyle, rotation: 0, opacity: 100 }
      ];
    } else if (typeId === 'smartwatch') {
      elements = [
        { id: 'hero', name: 'Циферблат', x: 50, y: 44, w: 58, h: 36, style: 'chart', rotation: 0, opacity: 100 },
        { id: 'scanner', name: 'Колёсико', x: 85, y: 44, w: 14, h: 18, style: 'button', rotation: 0, opacity: 100 },
        { id: 'logo', name: 'Логотип / Датчик', x: 50, y: 77, w: 24, h: 12, style: logoStyle, rotation: 0, opacity: 100 }
      ];
    } else if (typeId === 'console' || typeId === 'vr_headset' || typeId === 'robot') {
      elements = [
        { id: 'camera', name: 'Сенсоры / Оптика', x: 50, y: 24, w: 46, h: 16, style: camStyle, islandStyle: 'glass', flashStyle: 'led', rotation: 0, opacity: 100 },
        { id: 'glyph', name: 'LED-глиф', x: 50, y: 40, w: 54, h: 8, style: 'bar', rotation: 0, opacity: 100 },
        { id: 'logo', name: 'Логотип бренда', x: 50, y: 58, w: 26, h: 16, style: logoStyle, rotation: 0, opacity: 100 },
        { id: 'scanner', name: 'Управление', x: 50, y: 80, w: 40, h: 14, style: 'pad', rotation: 0, opacity: 100 }
      ];
    } else {
      elements = [
        { id: 'camera', name: 'Блок камер', x: 27, y: 20, w: 30, h: 18, style: camStyle, islandStyle: 'glass', flashStyle: 'led', rotation: 0, opacity: 100 },
        { id: 'logo', name: 'Логотип (спинка)', x: 50, y: 50, w: 24, h: 14, style: logoStyle, rotation: 0, opacity: 100 },
        { id: 'magring', name: 'MagCharge кольцо', x: 50, y: 54, w: 36, h: 24, style: 'ring', rotation: 0, opacity: 65 },
        { id: 'engraving', name: 'Гравировка', x: 50, y: 88, w: 44, h: 6, style: 'clean', customText: 'PRO SERIES', rotation: 0, opacity: 80 }
      ];
    }

    return {
      typeId,
      isSoftware,
      companyLogo,
      customLogoDataUrl,
      color,
      accentColor: '#38bdf8',
      shape: shapeStyle,
      cornerRadius: shapeStyle === 'sharp' ? 8 : shapeStyle === 'pill' ? 30 : 20,
      finish: finishStyle,
      frameMaterial: frameMat,
      frameThickness: 'std',
      buttonSide: 'right',
      viewSide: isSoftware ? 'front' : 'both',
      studioTab: 'body',
      theme: themeStyle,
      cardRadius: 12,
      uiFont: 'sans',
      density: 'airy',
      front: {
        bezel: cutoutStyle === 'bezel' ? 7 : 3,
        cutout: cutoutStyle,
        wallpaper: 'aurora',
        clockStyle: 'big',
        showStatusBar: true
      },
      selectedId: elements[0]?.id || null,
      elements
    };
  }

  // Безопасная авто-миграция старых сохранений
  function normalizeDesign(d) {
    if (!d) return null;
    if (!d.accentColor) d.accentColor = '#38bdf8';
    if (typeof d.cornerRadius !== 'number') {
      d.cornerRadius = d.shape === 'sharp' ? 8 : d.shape === 'pill' ? 28 : 18;
    }
    if (!d.frameMaterial) d.frameMaterial = 'match';
    if (!d.frameThickness) d.frameThickness = 'std';
    if (!d.buttonSide) d.buttonSide = 'right';
    if (!d.viewSide) d.viewSide = d.isSoftware ? 'front' : 'back';
    if (!d.studioTab) d.studioTab = 'body';
    if (typeof d.cardRadius !== 'number') d.cardRadius = 12;
    if (!d.uiFont) d.uiFont = 'sans';
    if (!d.density) d.density = 'airy';
    if (!d.front) {
      d.front = { bezel: 4, cutout: 'punch', wallpaper: 'aurora', clockStyle: 'big', showStatusBar: true };
    }
    if (Array.isArray(d.elements)) {
      for (const el of d.elements) {
        if (typeof el.rotation !== 'number') el.rotation = 0;
        if (typeof el.opacity !== 'number') el.opacity = 100;
        if (el.id === 'camera') {
          if (!el.islandStyle) el.islandStyle = 'glass';
          if (!el.flashStyle) el.flashStyle = 'led';
        }
        if (el.id === 'engraving' && !el.customText) el.customText = 'STUDIO EDITION';
      }
    }
    return d;
  }

  function evaluateDesign(design) {
    normalizeDesign(design);
    if (!design || !design.elements || design.elements.length === 0) {
      return { percent: 62, bonus: 0.05, notes: ['Стандартный макет'] };
    }
    const els = design.elements;
    let score = 60;
    const notes = [];

    let outOfBounds = 0;
    for (const el of els) {
      if (el.x - el.w / 2 < 4 || el.x + el.w / 2 > 96 || el.y - el.h / 2 < 3 || el.y + el.h / 2 > 97) {
        outOfBounds++;
      }
    }
    if (outOfBounds === 0) {
      score += 10;
      notes.push(L('cleanMargins'));
    } else {
      score -= outOfBounds * 6;
      notes.push(L('nearEdges'));
    }

    let overlaps = 0;
    for (let i = 0; i < els.length; i++) {
      for (let j = i + 1; j < els.length; j++) {
        const a = els[i];
        const b = els[j];
        // MagCharge-кольцо естественно может быть под логотипом по центру
        if ((a.id === 'magring' && b.id === 'logo') || (b.id === 'magring' && a.id === 'logo')) continue;
        const overlapX = Math.abs(a.x - b.x) < (a.w + b.w) * 0.44;
        const overlapY = Math.abs(a.y - b.y) < (a.h + b.h) * 0.44;
        if (overlapX && overlapY) overlaps++;
      }
    }
    if (overlaps === 0) {
      score += 11;
      notes.push(L('noOverlap'));
    } else {
      score -= overlaps * 10;
      notes.push(`${L('overlaps')} (${overlaps})`);
    }

    const centeredCount = els.filter(e => Math.abs(e.x - 50) <= 5).length;
    if (centeredCount >= Math.ceil(els.length * 0.5)) {
      score += 6;
      notes.push(L('symmetry'));
    }

    // Детальность (дополнительные модули, настройки экрана и материалы)
    if (els.length >= 4) {
      score += 6;
      notes.push(L('richDetail'));
    }
    if (!design.isSoftware) {
      if (design.finish === 'gradient' || design.finish === 'glossy' || design.finish === 'ceramic' || design.finish === 'transparent') score += 4;
      if (design.front && (design.front.cutout === 'punch' || design.front.cutout === 'island' || design.front.cutout === 'under_display')) score += 3;
    } else {
      if (design.theme === 'neon' || design.theme === 'glass' || design.theme === 'amoled') score += 4;
      if (els.some(e => e.id === 'fab' || e.id === 'miniplayer' || e.id === 'progress')) score += 3;
    }
    if (design.shape === 'rounded' || design.shape === 'pill' || design.shape === 'edge3d') score += 3;

    const percent = Math.max(25, Math.min(100, Math.round(score)));
    const bonus = Number((((percent - 55) / 45) * 1.12).toFixed(2));
    return { percent, bonus, notes };
  }

  function getFrameStrokeColor(design) {
    switch (design.frameMaterial) {
      case 'chrome': return '#e2e8f0';
      case 'dark': return '#475569';
      case 'titanium': return '#94a3b8';
      case 'gold': return '#fbbf24';
      default: return design.color || '#3b82f6';
    }
  }

  function getChassisBgSpec(design, uid) {
    const c = design.color || '#3b82f6';
    const ac = design.accentColor || '#38bdf8';
    if (design.isSoftware) {
      if (design.theme === 'light') return { fill: '#f1f5f9', extraDefs: '', overlay: '' };
      if (design.theme === 'pastel') return { fill: '#fdf2f8', extraDefs: '', overlay: '' };
      if (design.theme === 'amoled') return { fill: '#02040a', extraDefs: '', overlay: '' };
      if (design.theme === 'neon') {
        const gid = `g_${uid}`;
        return {
          fill: `url(#${gid})`,
          extraDefs: `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#090d1e"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>`,
          overlay: ''
        };
      }
      if (design.theme === 'glass') {
        const gid = `g_${uid}`;
        return {
          fill: `url(#${gid})`,
          extraDefs: `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#172554"/><stop offset="55%" stop-color="#0f172a"/><stop offset="100%" stop-color="${ac}33"/></linearGradient>`,
          overlay: ''
        };
      }
      return { fill: '#0f172a', extraDefs: '', overlay: '' };
    }

    const f = design.finish;
    if (f === 'gradient') {
      const gid = `g_${uid}`;
      return {
        fill: `url(#${gid})`,
        extraDefs: `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c}88"/><stop offset="55%" stop-color="#111827"/><stop offset="100%" stop-color="${ac}66"/></linearGradient>`,
        overlay: ''
      };
    }
    if (f === 'glossy') {
      const gid = `g_${uid}`;
      return {
        fill: `url(#${gid})`,
        extraDefs: `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="48%" stop-color="#0f172a"/><stop offset="100%" stop-color="${c}44"/></linearGradient>`,
        overlay: `<polygon points="0,0 75,0 32,100 0,100" fill="rgba(255,255,255,0.06)" pointer-events="none"/>`
      };
    }
    if (f === 'metal') {
      const gid = `g_${uid}`;
      return {
        fill: `url(#${gid})`,
        extraDefs: `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#475569"/><stop offset="50%" stop-color="#1e293b"/><stop offset="100%" stop-color="#334155"/></linearGradient>`,
        overlay: ''
      };
    }
    if (f === 'carbon') {
      const pid = `p_${uid}`;
      return {
        fill: `url(#${pid})`,
        extraDefs: `<pattern id="${pid}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#111827"/><rect width="5" height="5" fill="#1e293b"/><rect x="5" y="5" width="5" height="5" fill="#1e293b"/></pattern>`,
        overlay: ''
      };
    }
    if (f === 'ceramic') {
      return {
        fill: '#0f172a',
        extraDefs: '',
        overlay: `<rect x="4%" y="4%" width="92%" height="92%" rx="14" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>`
      };
    }
    if (f === 'transparent') {
      return {
        fill: '#0b101b',
        extraDefs: '',
        overlay: `
          <g opacity="0.32" pointer-events="none">
            <rect x="14%" y="14%" width="72%" height="26%" rx="6" fill="none" stroke="${ac}" stroke-width="1"/>
            <rect x="18%" y="19%" width="20%" height="14%" rx="3" fill="${ac}" opacity="0.45"/>
            <circle cx="50%" cy="54%" r="16%" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2"/>
            <rect x="20%" y="76%" width="60%" height="12%" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1"/>
          </g>
        `
      };
    }
    return { fill: '#1e293b', extraDefs: '', overlay: '' };
  }

  function renderCameraSvg(el, design) {
    const c = design.color || '#3b82f6';
    const ac = design.accentColor || '#38bdf8';
    const island = el.islandStyle || 'glass';
    const flash = el.flashStyle || 'led';
    const bgFill = island === 'flush' ? 'rgba(15,23,42,0.35)' : island === 'rings' ? 'transparent' : '#090d16';
    const strokeCol = island === 'rings' ? 'transparent' : c;

    const flashEl = flash === 'lidar'
      ? `<circle cx="80%" cy="76%" r="7.5%" fill="#020617" stroke="#64748b" stroke-width="1.2"/><circle cx="80%" cy="22%" r="7%" fill="#fde047"/>`
      : flash === 'dual'
        ? `<circle cx="78%" cy="22%" r="7%" fill="#fde047"/><circle cx="78%" cy="40%" r="6%" fill="#fb923c"/>`
        : `<circle cx="76%" cy="22%" r="7%" fill="#fde047"/>`;

    const lens = (cx, cy, r = 17) =>
      `<circle cx="${cx}%" cy="${cy}%" r="${r}%" fill="#111827" stroke="#94a3b8" stroke-width="1.5"/>
       <circle cx="${cx}%" cy="${cy}%" r="${Math.round(r * 0.45)}%" fill="${ac}" opacity="0.82"/>
       <circle cx="${cx - 2}%" cy="${cy - 2}%" r="3%" fill="#fff" opacity="0.7"/>`;

    if (el.style === 'single') {
      return `<rect width="100%" height="100%" rx="12" fill="${bgFill}" stroke="${strokeCol}" stroke-width="1.5"/>
              ${lens(50, 50, 26)}`;
    }
    if (el.style === 'dual') {
      return `<rect width="100%" height="100%" rx="14" fill="${bgFill}" stroke="${strokeCol}" stroke-width="1.5"/>
              ${lens(42, 31, 18)}${lens(42, 70, 18)}
              ${flash === 'lidar' ? `<circle cx="76%" cy="50%" r="7%" fill="#020617" stroke="#64748b"/>` : `<circle cx="76%" cy="50%" r="7%" fill="#fde047"/>`}`;
    }
    if (el.style === 'dual_diag') {
      return `<rect width="100%" height="100%" rx="14" fill="${bgFill}" stroke="${strokeCol}" stroke-width="1.5"/>
              ${lens(33, 33, 19)}${lens(67, 67, 19)}
              ${flashEl}`;
    }
    if (el.style === 'visor') {
      return `<rect width="100%" height="100%" rx="10" fill="${bgFill}" stroke="${strokeCol}" stroke-width="1.8"/>
              ${lens(23, 50, 20)}${lens(52, 50, 20)}
              <circle cx="80%" cy="50%" r="10%" fill="#fde047"/>`;
    }
    if (el.style === 'circle') {
      return `<circle cx="50%" cy="50%" r="47%" fill="#090d16" stroke="${c}" stroke-width="2"/>
              ${lens(35, 35, 16)}${lens(65, 35, 16)}${lens(50, 68, 17)}
              <circle cx="50%" cy="22%" r="5%" fill="#fde047"/>`;
    }
    if (el.style === 'quad') {
      return `<rect width="100%" height="100%" rx="14" fill="${bgFill}" stroke="${strokeCol}" stroke-width="1.5"/>
              ${lens(30, 31, 16)}${lens(30, 70, 16)}${lens(66, 31, 16)}${lens(66, 70, 16)}
              <circle cx="84%" cy="50%" r="6%" fill="#fde047"/>`;
    }
    // triple
    return `<rect width="100%" height="100%" rx="12" fill="${bgFill}" stroke="${strokeCol}" stroke-width="1.5"/>
            ${lens(32, 32, 17)}${lens(32, 69, 17)}${lens(67, 50, 17)}
            ${flashEl}`;
  }

  function renderElementInnerSvg(el, design) {
    const c = design.color || '#3b82f6';
    const ac = design.accentColor || '#38bdf8';
    const isLight = design.isSoftware && (design.theme === 'light' || design.theme === 'pastel');
    const fg = isLight ? '#0f172a' : '#f8fafc';
    const cardBg = isLight ? 'rgba(15,23,42,0.08)' : 'rgba(15,23,42,0.72)';
    const cr = Math.min(20, Number(design.cardRadius) || 10);

    if (el.id === 'camera') return renderCameraSvg(el, design);

    if (el.id === 'speaker') {
      const rx = el.style === 'island' ? 14 : el.style === 'dot' ? 20 : 4;
      return `<rect width="100%" height="100%" rx="${rx}" fill="#020617" stroke="#334155" stroke-width="1"/>
              <circle cx="75%" cy="50%" r="20%" fill="${ac}" opacity="0.78"/>`;
    }

    if (el.id === 'logo') {
      const glow = el.style === 'glow' ? `filter: drop-shadow(0 0 6px ${ac});` : '';
      const bgFill = el.style === 'minimal' || el.style === 'engrave' ? 'transparent' : 'rgba(255,255,255,0.1)';
      const strokeAttr = el.style === 'badge' ? `stroke="${c}" stroke-width="1.5"` : '';
      const opAttr = el.style === 'engrave' ? 'opacity="0.55"' : '';
      if (design.customLogoDataUrl) {
        return `<rect width="100%" height="100%" rx="8" fill="${bgFill}" ${strokeAttr}/>
                <image href="${design.customLogoDataUrl}" x="10%" y="8%" width="80%" height="84%" preserveAspectRatio="xMidYMid meet" style="${glow}" ${opAttr}/>`;
      }
      return `<rect width="100%" height="100%" rx="8" fill="${bgFill}" ${strokeAttr}/>
              <text x="50%" y="56%" text-anchor="middle" dominant-baseline="middle" font-size="22" style="${glow}" ${opAttr}>${design.companyLogo || '⚡'}</text>`;
    }

    if (el.id === 'magring') {
      const dashed = el.style === 'dashed' ? 'stroke-dasharray="8,4"' : '';
      return `<circle cx="50%" cy="46%" r="36%" fill="none" stroke="${ac}" stroke-width="4" ${dashed} opacity="0.85"/>
              <rect x="47%" y="84%" width="6%" height="14%" rx="2" fill="${ac}" opacity="0.85"/>`;
    }

    if (el.id === 'subscreen') {
      return `<rect width="100%" height="100%" rx="10" fill="#020617" stroke="${ac}" stroke-width="1.8"/>
              <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" fill="#f8fafc" font-size="26" font-weight="800" font-family="sans-serif">12:45</text>
              <text x="50%" y="78%" text-anchor="middle" fill="${ac}" font-size="11" font-family="sans-serif">● 3 уведомл.</text>`;
    }

    if (el.id === 'glyph') {
      if (el.style === 'arc') {
        return `<circle cx="50%" cy="50%" r="42%" fill="none" stroke="#f8fafc" stroke-width="4" stroke-dasharray="40,12" opacity="0.9"/>`;
      }
      return `<rect x="4%" y="32%" width="92%" height="36%" rx="8" fill="none" stroke="#f8fafc" stroke-width="3.5" opacity="0.92"/>
              <circle cx="88%" cy="50%" r="12%" fill="${ac}"/>`;
    }

    if (el.id === 'engraving') {
      const txt = String(el.customText || 'STUDIO').slice(0, 24);
      const mono = el.style === 'mono' ? 'monospace' : 'sans-serif';
      return `<text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" fill="rgba(226,232,240,0.72)" font-size="28" font-weight="700" letter-spacing="2" font-family="${mono}">${txt.replace(/[<>&]/g, '')}</text>`;
    }

    if (el.id === 'scanner') {
      if (el.style === 'ring') return `<circle cx="50%" cy="50%" r="42%" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.5"/>`;
      if (el.style === 'button') return `<rect width="100%" height="100%" rx="8" fill="${c}" stroke="#fff" stroke-width="1.2" opacity="0.9"/>`;
      return `<rect width="100%" height="100%" rx="6" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" stroke-width="1.2"/>`;
    }

    // Элементы приложений (Software UI)
    if (el.id === 'header') {
      if (el.style === 'profile') {
        return `<rect width="100%" height="100%" rx="${Math.min(12, cr)}" fill="${cardBg}" stroke="${c}" stroke-width="1"/>
                <circle cx="14%" cy="50%" r="28%" fill="${ac}"/>
                <rect x="27%" y="30%" width="42%" height="20%" rx="3" fill="${fg}" opacity="0.75"/>
                <rect x="27%" y="58%" width="26%" height="14%" rx="3" fill="${fg}" opacity="0.35"/>`;
      }
      if (el.style === 'back') {
        return `<rect width="100%" height="100%" rx="${Math.min(12, cr)}" fill="${cardBg}"/>
                <polyline points="14,32 8,50 14,68" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>
                <rect x="26%" y="35%" width="48%" height="30%" rx="4" fill="${fg}" opacity="0.65"/>`;
      }
      return `<rect width="100%" height="100%" rx="${Math.min(12, cr)}" fill="${cardBg}" stroke="${c}" stroke-width="1"/>
              <circle cx="12%" cy="50%" r="22%" fill="${c}"/>
              <rect x="24%" y="32%" width="56%" height="36%" rx="3" fill="${fg}" opacity="0.35"/>`;
    }

    if (el.id === 'hero') {
      const fill = design.theme === 'neon' ? c : cardBg;
      if (el.style === 'chart') {
        return `<rect width="100%" height="100%" rx="${cr}" fill="${fill}" fill-opacity="${design.theme === 'neon' ? '0.22' : '1'}" stroke="${c}" stroke-width="1.5"/>
                <polyline points="10,72 34,46 55,54 78,24 94,34" fill="none" stroke="${ac}" stroke-width="3.5" stroke-linecap="round"/>`;
      }
      if (el.style === 'media') {
        return `<rect width="100%" height="100%" rx="${cr}" fill="${fill}" stroke="${c}" stroke-width="1.5"/>
                <circle cx="50%" cy="50%" r="20%" fill="${c}" opacity="0.92"/>
                <polygon points="46%,40% 46%,60% 60%,50%" fill="#fff"/>`;
      }
      if (el.style === 'chat') {
        return `<rect width="100%" height="100%" rx="${cr}" fill="${cardBg}" stroke="${c}" stroke-width="1.2"/>
                <rect x="8%" y="16%" width="58%" height="26%" rx="8" fill="${fg}" opacity="0.18"/>
                <rect x="34%" y="54%" width="58%" height="28%" rx="8" fill="${c}" opacity="0.85"/>`;
      }
      if (el.style === 'feed') {
        return `<rect width="100%" height="100%" rx="${cr}" fill="${cardBg}" stroke="${c}" stroke-width="1.2"/>
                <circle cx="14%" cy="22%" r="9%" fill="${ac}"/>
                <rect x="28%" y="17%" width="42%" height="10%" rx="3" fill="${fg}" opacity="0.6"/>
                <rect x="8%" y="38%" width="84%" height="46%" rx="7" fill="${c}" opacity="0.25"/>`;
      }
      return `<rect width="100%" height="100%" rx="${cr}" fill="${fill}" fill-opacity="${design.theme === 'neon' ? '0.25' : '1'}" stroke="${c}" stroke-width="1.5"/>
              <rect x="10%" y="18%" width="42%" height="14%" rx="3" fill="${fg}" opacity="0.72"/>
              <rect x="10%" y="42%" width="75%" height="12%" rx="3" fill="${fg}" opacity="0.32"/>
              <rect x="10%" y="64%" width="36%" height="20%" rx="5" fill="${c}"/>`;
    }

    if (el.id === 'grid') {
      if (el.style === 'list') {
        return `<rect x="0" y="5%" width="100%" height="38%" rx="6" fill="${cardBg}"/>
                <rect x="0" y="55%" width="100%" height="38%" rx="6" fill="${cardBg}"/>`;
      }
      if (el.style === 'pills') {
        return `<rect x="0" y="20%" width="30%" height="60%" rx="12" fill="${c}" opacity="0.8"/>
                <rect x="35%" y="20%" width="30%" height="60%" rx="12" fill="${cardBg}"/>
                <rect x="70%" y="20%" width="30%" height="60%" rx="12" fill="${cardBg}"/>`;
      }
      if (el.style === 'stories') {
        return `<circle cx="16%" cy="50%" r="28%" fill="${cardBg}" stroke="${ac}" stroke-width="2.5"/>
                <circle cx="50%" cy="50%" r="28%" fill="${cardBg}" stroke="${c}" stroke-width="2.5"/>
                <circle cx="84%" cy="50%" r="28%" fill="${cardBg}" stroke="${ac}" stroke-width="2.5"/>`;
      }
      return `<rect x="0" y="0" width="47%" height="44%" rx="7" fill="${cardBg}"/>
              <rect x="53%" y="0" width="47%" height="44%" rx="7" fill="${cardBg}"/>
              <rect x="0" y="54%" width="47%" height="44%" rx="7" fill="${cardBg}"/>
              <rect x="53%" y="54%" width="47%" height="44%" rx="7" fill="${c}" opacity="0.5"/>`;
    }

    if (el.id === 'progress') {
      return `<rect width="100%" height="100%" rx="8" fill="${cardBg}"/>
              <rect x="6%" y="32%" width="88%" height="36%" rx="8" fill="rgba(148,163,184,0.2)"/>
              <rect x="6%" y="32%" width="62%" height="36%" rx="8" fill="${ac}"/>`;
    }

    if (el.id === 'miniplayer') {
      return `<rect width="100%" height="100%" rx="10" fill="${cardBg}" stroke="${ac}" stroke-width="1.2"/>
              <rect x="6%" y="18%" width="18%" height="64%" rx="5" fill="${c}"/>
              <rect x="29%" y="28%" width="42%" height="18%" rx="3" fill="${fg}" opacity="0.75"/>
              <circle cx="86%" cy="50%" r="20%" fill="${ac}"/>`;
    }

    if (el.id === 'fab') {
      return `<circle cx="50%" cy="50%" r="44%" fill="${ac}" stroke="#fff" stroke-width="1.5"/>
              <line x1="50" y1="30" x2="50" y2="70" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
              <line x1="30" y1="50" x2="70" y2="50" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
    }

    if (el.id === 'toast') {
      return `<rect width="100%" height="100%" rx="12" fill="${c}" opacity="0.92"/>
              <circle cx="14%" cy="50%" r="16%" fill="#fff" opacity="0.9"/>
              <rect x="26%" y="36%" width="58%" height="28%" rx="4" fill="#fff" opacity="0.85"/>`;
    }

    if (el.id === 'tabbar') {
      const rx = el.style === 'floating' ? 16 : 5;
      return `<rect width="100%" height="100%" rx="${rx}" fill="${cardBg}" stroke="${c}" stroke-width="1"/>
              <circle cx="20%" cy="50%" r="18%" fill="${c}"/>
              ${el.style === 'center_plus'
                ? `<circle cx="50%" cy="50%" r="26%" fill="${ac}"/>`
                : `<circle cx="50%" cy="50%" r="16%" fill="${fg}" opacity="0.4"/>`}
              <circle cx="80%" cy="50%" r="16%" fill="${fg}" opacity="0.4"/>`;
    }

    return `<rect width="100%" height="100%" rx="6" fill="${cardBg}" stroke="${c}" stroke-width="1.2"/>`;
  }

  function renderFrontScreenSvg(design, dim, radius, uid) {
    const f = design.front || { bezel: 4, cutout: 'punch', wallpaper: 'aurora', clockStyle: 'big', showStatusBar: true };
    const c = design.color || '#3b82f6';
    const ac = design.accentColor || '#38bdf8';
    const frameStroke = getFrameStrokeColor(design);
    const pad = Math.max(4, Math.min(18, Number(f.bezel) * 1.8));
    const sw = dim.w - pad * 2;
    const sh = dim.h - pad * 2;
    const srx = Math.max(4, radius - pad * 0.55);

    let wpSvg = '';
    const gid = `wp_${uid}`;
    if (f.wallpaper === 'minimal') {
      wpSvg = `<rect x="${pad}" y="${pad}" width="${sw}" height="${sh}" rx="${srx}" fill="#0b1120"/>`;
    } else if (f.wallpaper === 'geo') {
      wpSvg = `<rect x="${pad}" y="${pad}" width="${sw}" height="${sh}" rx="${srx}" fill="#0f172a"/>
               <circle cx="${dim.w * 0.72}" cy="${dim.h * 0.28}" r="${sw * 0.34}" fill="${c}" opacity="0.28"/>
               <polygon points="${pad},${dim.h * 0.72} ${dim.w - pad},${dim.h * 0.45} ${dim.w - pad},${dim.h - pad} ${pad},${dim.h - pad}" fill="${ac}" opacity="0.2"/>`;
    } else if (f.wallpaper === 'space') {
      wpSvg = `<rect x="${pad}" y="${pad}" width="${sw}" height="${sh}" rx="${srx}" fill="#040711"/>
               <circle cx="${dim.w * 0.3}" cy="${dim.h * 0.28}" r="1.5" fill="#fff" opacity="0.7"/>
               <circle cx="${dim.w * 0.75}" cy="${dim.h * 0.22}" r="1.5" fill="#fff" opacity="0.6"/>
               <circle cx="${dim.w * 0.55}" cy="${dim.h * 0.65}" r="${sw * 0.22}" fill="${c}" opacity="0.22"/>`;
    } else if (f.wallpaper === 'neon_grid') {
      wpSvg = `<rect x="${pad}" y="${pad}" width="${sw}" height="${sh}" rx="${srx}" fill="#09081a"/>
               <line x1="${pad}" y1="${dim.h * 0.65}" x2="${dim.w - pad}" y2="${dim.h * 0.65}" stroke="${ac}" stroke-width="1" opacity="0.45"/>
               <line x1="${pad}" y1="${dim.h * 0.78}" x2="${dim.w - pad}" y2="${dim.h * 0.78}" stroke="${c}" stroke-width="1" opacity="0.35"/>`;
    } else {
      wpSvg = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c}66"/><stop offset="55%" stop-color="#0f172a"/><stop offset="100%" stop-color="${ac}55"/></linearGradient></defs>
               <rect x="${pad}" y="${pad}" width="${sw}" height="${sh}" rx="${srx}" fill="url(#${gid})"/>`;
    }

    let cutoutSvg = '';
    const cy = pad + 7;
    if (f.cutout === 'notch') {
      cutoutSvg = `<rect x="${dim.w * 0.32}" y="${pad}" width="${dim.w * 0.36}" height="12" rx="5" fill="#020617"/>`;
    } else if (f.cutout === 'drop') {
      cutoutSvg = `<circle cx="${dim.w * 0.5}" cy="${pad + 6}" r="5.5" fill="#020617"/><circle cx="${dim.w * 0.5}" cy="${pad + 6}" r="2" fill="${ac}" opacity="0.6"/>`;
    } else if (f.cutout === 'punch') {
      cutoutSvg = `<circle cx="${dim.w * 0.5}" cy="${cy + 2}" r="4.5" fill="#020617" stroke="#334155" stroke-width="1"/>`;
    } else if (f.cutout === 'island') {
      cutoutSvg = `<rect x="${dim.w * 0.37}" y="${cy}" width="${dim.w * 0.26}" height="10" rx="5" fill="#020617" stroke="#1e293b" stroke-width="1"/>`;
    }

    const clockX = f.clockStyle === 'left' ? pad + 14 : dim.w * 0.5;
    const anchor = f.clockStyle === 'left' ? 'start' : 'middle';
    const clockSize = f.clockStyle === 'big' ? Math.round(dim.w * 0.22) : Math.round(dim.w * 0.14);
    const clockY = dim.h * 0.31;

    return `
      <rect x="4" y="4" width="${dim.w - 8}" height="${dim.h - 8}" rx="${radius}" fill="#020617" stroke="${frameStroke}" stroke-width="${design.frameThickness === 'rugged' ? 5.5 : 3.5}"/>
      ${wpSvg}
      ${cutoutSvg}
      ${f.showStatusBar ? `<text x="${pad + 10}" y="${pad + 15}" fill="rgba(255,255,255,0.72)" font-size="8.5" font-family="sans-serif">9:41</text>` : ''}
      <text x="${clockX}" y="${clockY}" text-anchor="${anchor}" fill="#f8fafc" font-size="${clockSize}" font-weight="800" font-family="sans-serif">09:41</text>
      <text x="${clockX}" y="${clockY + 14}" text-anchor="${anchor}" fill="${ac}" font-size="8.5" font-weight="600" font-family="sans-serif">18 Dec · ${design.companyLogo || '⚡'}</text>
      <rect x="${dim.w * 0.33}" y="${dim.h - pad - 8}" width="${dim.w * 0.34}" height="3.2" rx="2" fill="rgba(255,255,255,0.55)"/>
    `;
  }

  function renderThumbnailSvg(design, width = 56, height = 72, side = 'back') {
    if (!design || !design.elements) return '';
    normalizeDesign(design);
    const dim = getFrameDimensions(design.typeId);
    const radius = Math.min(34, Number(design.cornerRadius) || (design.shape === 'sharp' ? 6 : design.shape === 'pill' ? 28 : 16));
    const uid = ++svgUid;

    if (!design.isSoftware && side === 'front') {
      return `
        <svg width="${width}" height="${height}" viewBox="0 0 ${dim.w} ${dim.h}" style="flex-shrink:0; border-radius:10px; background:#090d16;">
          ${renderFrontScreenSvg(design, dim, radius, uid)}
        </svg>
      `;
    }

    const bgSpec = getChassisBgSpec(design, uid);
    const strokeCol = design.isSoftware ? design.color : getFrameStrokeColor(design);
    const sw = design.frameThickness === 'rugged' ? 5.5 : design.frameThickness === 'thin' ? 2.5 : 3.8;

    const inner = design.elements.map(el => {
      const px = (el.x - el.w / 2);
      const py = (el.y - el.h / 2);
      const op = typeof el.opacity === 'number' ? el.opacity / 100 : 1;
      const par = (el.id === 'engraving' || el.id === 'logo' || el.id === 'magring' || el.id === 'fab') ? 'xMidYMid meet' : 'none';
      return `<g opacity="${op}">
        <svg x="${px}%" y="${py}%" width="${el.w}%" height="${el.h}%" viewBox="0 0 100 100" preserveAspectRatio="${par}">
          ${renderElementInnerSvg(el, design)}
        </svg>
      </g>`;
    }).join('');

    return `
      <svg width="${width}" height="${height}" viewBox="0 0 ${dim.w} ${dim.h}" style="flex-shrink:0; border-radius:10px; background:#0a101f;">
        ${bgSpec.extraDefs ? `<defs>${bgSpec.extraDefs}</defs>` : ''}
        <rect x="4" y="4" width="${dim.w - 8}" height="${dim.h - 8}" rx="${radius}" fill="${bgSpec.fill}" stroke="${strokeCol}" stroke-width="${sw}"/>
        ${bgSpec.overlay}
        ${inner}
      </svg>
    `;
  }

  function renderDualPreviewSvg(design, width = 68, height = 96) {
    if (!design) return '';
    if (design.isSoftware) return renderThumbnailSvg(design, width, height, 'back');
    return `
      <div class="dual-preview-pair">
        ${renderThumbnailSvg(design, width, height, 'back')}
        ${renderThumbnailSvg(design, width, height, 'front')}
      </div>
    `;
  }

  // Безопасная загрузка PNG или SVG файла в Data URL
  function readLogoFile(file, callback) {
    if (!file) return;
    if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        const cleanSvg = text.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
        const encoded = 'data:image/svg+xml;utf8,' + encodeURIComponent(cleanSvg);
        callback(encoded);
      };
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSide = 160;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * scale));
          c.height = Math.max(1, Math.round(img.height * scale));
          const cx = c.getContext('2d');
          cx.drawImage(img, 0, 0, c.width, c.height);
          callback(c.toDataURL('image/png'));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  function openColorPickerModal(initialHex, onApply) {
    const existing = document.getElementById('color-picker-overlay');
    if (existing) existing.remove();

    let currentHex = /^#[0-9a-fA-F]{6}$/.test(initialHex) ? initialHex : '#3b82f6';
    let hue = 217;
    let sat = 90;
    let light = 60;

    function hexToHsl(hex) {
      let r = parseInt(hex.slice(1, 3), 16) / 255;
      let g = parseInt(hex.slice(3, 5), 16) / 255;
      let b = parseInt(hex.slice(5, 7), 16) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h /= 6;
      }
      return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
    }

    function hslToHex(h, s, l) {
      s /= 100; l /= 100;
      const a = s * Math.min(l, 1 - l);
      const f = n => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
      };
      return `#${f(0)}${f(8)}${f(4)}`;
    }

    [hue, sat, light] = hexToHsl(currentHex);

    const tr = (k, fb) => (window.DevCorpI18n ? window.DevCorpI18n.t(k) : fb);
    const td = (g, id, f, fb) => (window.DevCorpI18n ? window.DevCorpI18n.td(g, id, f, fb) : fb);
    const overlay = document.createElement('div');
    overlay.id = 'color-picker-overlay';
    overlay.className = 'cp-overlay';
    overlay.innerHTML = `
      <div class="cp-window">
        <div class="modal-header" style="margin-bottom:10px;">
          <h3>${tr('cpTitle', '🎨 Выбор цвета')}</h3>
          <button type="button" class="modal-close" id="cp-close">✕</button>
        </div>

        <canvas id="cp-sl-canvas" width="260" height="160" class="cp-sl-canvas"></canvas>

        <div class="form-group" style="margin:10px 0;">
          <label>${tr('cpHue', 'Оттенок (Hue):')} <span id="cp-hue-val">${hue}°</span></label>
          <input type="range" id="cp-hue-slider" min="0" max="360" value="${hue}" class="cp-hue-slider" />
        </div>

        <div style="display:flex; gap:10px; align-items:center; margin-bottom:10px;">
          <div id="cp-preview" class="cp-preview" style="background:${currentHex};"></div>
          <div style="flex:1;">
            <label style="font-size:0.75rem; color:#94a3b8;">${tr('cpHex', 'HEX код')}</label>
            <input id="cp-hex-input" class="input" value="${currentHex}" maxlength="7" />
          </div>
        </div>

        <div class="form-group" style="margin-bottom:12px;">
          <label>${tr('cpSwatches', 'Готовые оттенки материалов')}</label>
          <div class="picker-row">
            ${DATA.CURATED_PALETTE.map(c => `<div class="color-dot" title="${td('PALETTE', c.hex, 'name', c.name)}" style="background:${c.hex};" data-cp-swatch="${c.hex}"></div>`).join('')}
          </div>
        </div>

        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-primary" style="flex:1;" id="cp-apply">${tr('cpApply', 'Применить цвет')}</button>
          <button type="button" class="btn btn-secondary" id="cp-cancel">${tr('cpCancel', 'Отмена')}</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const slCanvas = overlay.querySelector('#cp-sl-canvas');
    const slCtx = slCanvas.getContext('2d');
    const hueSlider = overlay.querySelector('#cp-hue-slider');
    const hueVal = overlay.querySelector('#cp-hue-val');
    const hexInput = overlay.querySelector('#cp-hex-input');
    const preview = overlay.querySelector('#cp-preview');

    function drawSL() {
      const w = slCanvas.width;
      const h = slCanvas.height;
      const gradH = slCtx.createLinearGradient(0, 0, w, 0);
      gradH.addColorStop(0, '#ffffff');
      gradH.addColorStop(1, `hsl(${hue}, 100%, 50%)`);
      slCtx.fillStyle = gradH;
      slCtx.fillRect(0, 0, w, h);

      const gradV = slCtx.createLinearGradient(0, 0, 0, h);
      gradV.addColorStop(0, 'rgba(0,0,0,0)');
      gradV.addColorStop(1, 'rgba(0,0,0,1)');
      slCtx.fillStyle = gradV;
      slCtx.fillRect(0, 0, w, h);
    }

    function syncUI() {
      currentHex = hslToHex(hue, sat, light);
      preview.style.background = currentHex;
      hexInput.value = currentHex;
      hueVal.textContent = `${hue}°`;
      hueSlider.value = hue;
      drawSL();
    }

    drawSL();

    function pickFromCanvas(e) {
      const rect = slCanvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const v = 1 - y;
      const sHsv = x;
      const l = v * (1 - sHsv / 2);
      const s = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
      sat = Math.round(s * 100);
      light = Math.round(l * 100);
      syncUI();
    }

    let draggingSL = false;
    slCanvas.addEventListener('pointerdown', (e) => { draggingSL = true; slCanvas.setPointerCapture(e.pointerId); pickFromCanvas(e); });
    slCanvas.addEventListener('pointermove', (e) => { if (draggingSL) pickFromCanvas(e); });
    slCanvas.addEventListener('pointerup', () => { draggingSL = false; });

    hueSlider.addEventListener('input', () => { hue = Number(hueSlider.value); syncUI(); });
    hexInput.addEventListener('input', () => {
      if (/^#[0-9a-fA-F]{6}$/.test(hexInput.value)) {
        currentHex = hexInput.value;
        [hue, sat, light] = hexToHsl(currentHex);
        preview.style.background = currentHex;
        hueSlider.value = hue;
        hueVal.textContent = `${hue}°`;
        drawSL();
      }
    });

    overlay.querySelectorAll('[data-cp-swatch]').forEach(sw => {
      sw.addEventListener('click', () => {
        currentHex = sw.dataset.cpSwatch;
        [hue, sat, light] = hexToHsl(currentHex);
        syncUI();
      });
    });

    const close = () => overlay.remove();
    overlay.querySelector('#cp-close').addEventListener('click', close);
    overlay.querySelector('#cp-cancel').addEventListener('click', close);
    overlay.querySelector('#cp-apply').addEventListener('click', () => { onApply(currentHex); close(); });
  }

  function renderChipsWithLocks(items, activeVal, attrName, labelKey = 'name') {
    const td = (g, id, f, fb) => (window.DevCorpI18n ? window.DevCorpI18n.td(g, id, f, fb) : fb);
    const lockMsg = window.DevCorpI18n ? window.DevCorpI18n.t('dsLockHint') : 'Locked';
    return (items || []).map(item => {
      const ok = isUnlocked(item);
      const disp = td('DESIGN_STYLES', item.id, 'name', item[labelKey] || item.name);
      const title = ok ? disp : `${lockMsg}${item.minYear ? ' (' + item.minYear + '+)' : ''}`;
      return `<button type="button" class="mini-chip ${activeVal === item.id ? 'active' : ''} ${ok ? '' : 'locked'}"
        ${ok ? `${attrName}="${item.id}"` : 'disabled'} title="${title}">
        ${ok ? '' : '🔒 '}${disp}
      </button>`;
    }).join('');
  }

  const MODULE_CATALOG = {
    hardware: [
      { id: 'camera', name: 'Блок камер', w: 28, h: 17, style: 'single', islandStyle: 'glass', flashStyle: 'led' },
      { id: 'subscreen', name: 'Мини-экран', w: 36, h: 19, style: 'clock' },
      { id: 'glyph', name: 'LED-глиф', w: 46, h: 16, style: 'bar' },
      { id: 'magring', name: 'MagCharge', w: 34, h: 22, style: 'ring', opacity: 70 },
      { id: 'logo', name: 'Логотип', w: 22, h: 14, style: 'minimal' },
      { id: 'scanner', name: 'Сканер / Порт', w: 22, h: 13, style: 'ring' },
      { id: 'engraving', name: 'Гравировка', w: 44, h: 7, style: 'clean', customText: 'PRO EDITION', opacity: 80 }
    ],
    software: [
      { id: 'header', name: 'Шапка', w: 84, h: 10, style: 'search' },
      { id: 'hero', name: 'Карточка', w: 84, h: 24, style: 'card' },
      { id: 'grid', name: 'Сетка / Виджеты', w: 84, h: 20, style: '2x2' },
      { id: 'progress', name: 'Прогресс / График', w: 84, h: 8, style: 'bar' },
      { id: 'miniplayer', name: 'Мини-плеер', w: 84, h: 12, style: 'bar' },
      { id: 'fab', name: 'Кнопка +', w: 18, h: 13, style: 'round' },
      { id: 'toast', name: 'Уведомление', w: 78, h: 9, style: 'pill' },
      { id: 'tabbar', name: 'Таб-бар', w: 82, h: 9, style: 'floating' }
    ]
  };

  const PRESETS = {
    hardware: [
      {
        id: 'flagship',
        name: '💎 Флагман Pro',
        apply(d) {
          d.shape = isUnlocked(DATA.DESIGN_STYLES.shapes[1]) ? 'rounded' : 'sharp';
          d.cornerRadius = 22;
          d.finish = isUnlocked({ reqTech: 'industrial_design_1' }) ? 'glossy' : 'matte';
          d.frameMaterial = isUnlocked({ reqTech: 'oled_5g' }) ? 'titanium' : 'chrome';
          d.front.cutout = getFirstUnlocked([...DATA.DESIGN_STYLES.frontCutout].reverse(), 'bezel');
          d.front.bezel = 3;
          d.elements = [
            { id: 'camera', name: 'Блок камер', x: 28, y: 21, w: 32, h: 21, style: getFirstUnlocked([...DATA.DESIGN_STYLES.camera].reverse(), 'single'), islandStyle: 'glass', flashStyle: 'led', rotation: 0, opacity: 100 },
            { id: 'logo', name: 'Логотип', x: 50, y: 52, w: 22, h: 13, style: 'badge', rotation: 0, opacity: 100 },
            { id: 'engraving', name: 'Гравировка', x: 50, y: 88, w: 46, h: 6, style: 'clean', customText: 'FLAGSHIP PRO', rotation: 0, opacity: 80 }
          ];
        }
      },
      {
        id: 'cameraphone',
        name: '📸 Ultra Камерофон',
        apply(d) {
          d.shape = 'rounded';
          d.cornerRadius = 20;
          d.finish = isUnlocked({ reqTech: 'oled_5g' }) ? 'ceramic' : 'matte';
          d.frameMaterial = 'dark';
          d.front.cutout = isUnlocked({ reqTech: 'oled_5g' }) ? 'punch' : 'notch';
          d.front.bezel = 2;
          d.elements = [
            { id: 'camera', name: 'Блок камер', x: 50, y: 24, w: 46, h: 30, style: isUnlocked({ reqTech: 'oled_5g' }) ? 'circle' : 'dual', islandStyle: 'rings', flashStyle: 'lidar', rotation: 0, opacity: 100 },
            { id: 'subscreen', name: 'Мини-экран', x: 50, y: 55, w: 36, h: 14, style: 'clock', rotation: 0, opacity: 100 },
            { id: 'logo', name: 'Логотип', x: 50, y: 78, w: 20, h: 12, style: 'engrave', rotation: 0, opacity: 85 }
          ];
        }
      },
      {
        id: 'cyber',
        name: '⚡ Кибер-прозрачный',
        apply(d) {
          d.shape = 'sharp';
          d.cornerRadius = 12;
          d.finish = isUnlocked({ reqTech: 'future_design_2020' }) ? 'transparent' : 'gradient';
          d.frameMaterial = 'match';
          d.front.wallpaper = 'neon_grid';
          d.elements = [
            { id: 'camera', name: 'Блок камер', x: 50, y: 17, w: 66, h: 14, style: isUnlocked({ reqTech: 'future_design_2020' }) ? 'visor' : 'dual_diag', islandStyle: 'glass', flashStyle: 'dual', rotation: 0, opacity: 100 },
            { id: 'glyph', name: 'LED-глиф', x: 50, y: 46, w: 48, h: 28, style: 'arc', rotation: 0, opacity: 95 },
            { id: 'magring', name: 'MagCharge', x: 50, y: 46, w: 34, h: 22, style: 'dashed', rotation: 0, opacity: 75 },
            { id: 'logo', name: 'Логотип', x: 50, y: 80, w: 22, h: 13, style: 'glow', rotation: 0, opacity: 100 }
          ];
        }
      },
      {
        id: 'minimal',
        name: '🕊️ Минимал Классик',
        apply(d) {
          d.shape = 'rounded';
          d.cornerRadius = 18;
          d.finish = 'matte';
          d.frameMaterial = 'match';
          d.front.wallpaper = 'minimal';
          d.elements = [
            { id: 'camera', name: 'Блок камер', x: 24, y: 16, w: 22, h: 14, style: 'single', islandStyle: 'flush', flashStyle: 'led', rotation: 0, opacity: 100 },
            { id: 'logo', name: 'Логотип', x: 50, y: 48, w: 22, h: 14, style: 'minimal', rotation: 0, opacity: 90 }
          ];
        }
      }
    ],
    software: [
      {
        id: 'messenger',
        name: '💬 Мессенджер',
        apply(d) {
          d.theme = isUnlocked({ reqTech: 'mobile_os' }) ? 'dark' : 'light';
          d.cardRadius = 16;
          d.elements = [
            { id: 'header', name: 'Шапка', x: 50, y: 11, w: 86, h: 10, style: 'profile', rotation: 0, opacity: 100 },
            { id: 'grid', name: 'Сторис', x: 50, y: 25, w: 86, h: 13, style: 'stories', rotation: 0, opacity: 100 },
            { id: 'hero', name: 'Чаты', x: 50, y: 55, w: 86, h: 38, style: 'chat', rotation: 0, opacity: 100 },
            { id: 'fab', name: 'Новый чат', x: 82, y: 78, w: 17, h: 12, style: 'round', rotation: 0, opacity: 100 },
            { id: 'tabbar', name: 'Таб-бар', x: 50, y: 91, w: 84, h: 9, style: 'floating', rotation: 0, opacity: 100 }
          ];
        }
      },
      {
        id: 'player',
        name: '🎵 Медиаплеер',
        apply(d) {
          d.theme = isUnlocked({ reqTech: 'pro_apps' }) ? 'neon' : 'dark';
          d.cardRadius = 18;
          d.elements = [
            { id: 'header', name: 'Поиск', x: 50, y: 11, w: 86, h: 10, style: 'search', rotation: 0, opacity: 100 },
            { id: 'hero', name: 'Обложка', x: 50, y: 36, w: 86, h: 30, style: 'media', rotation: 0, opacity: 100 },
            { id: 'grid', name: 'Плейлисты', x: 50, y: 63, w: 86, h: 14, style: 'pills', rotation: 0, opacity: 100 },
            { id: 'miniplayer', name: 'Мини-плеер', x: 50, y: 78, w: 86, h: 11, style: 'bar', rotation: 0, opacity: 100 },
            { id: 'tabbar', name: 'Навигация', x: 50, y: 91, w: 84, h: 9, style: 'dock', rotation: 0, opacity: 100 }
          ];
        }
      },
      {
        id: 'dashboard',
        name: '📊 Дашборд Pro',
        apply(d) {
          d.theme = isUnlocked({ reqTech: 'mobile_os' }) ? 'amoled' : 'dark';
          d.cardRadius = 10;
          d.uiFont = 'mono';
          d.elements = [
            { id: 'header', name: 'Заголовок', x: 50, y: 11, w: 86, h: 10, style: 'search', rotation: 0, opacity: 100 },
            { id: 'hero', name: 'График', x: 50, y: 34, w: 86, h: 26, style: 'chart', rotation: 0, opacity: 100 },
            { id: 'progress', name: 'KPI', x: 50, y: 54, w: 86, h: 9, style: 'bar', rotation: 0, opacity: 100 },
            { id: 'grid', name: 'Метрики', x: 50, y: 73, w: 86, h: 22, style: '2x2', rotation: 0, opacity: 100 },
            { id: 'tabbar', name: 'Таб-бар', x: 50, y: 91, w: 84, h: 9, style: 'floating', rotation: 0, opacity: 100 }
          ];
        }
      },
      {
        id: 'feed',
        name: '📰 Лента / Соцсеть',
        apply(d) {
          d.theme = 'light';
          d.cardRadius = 14;
          d.elements = [
            { id: 'header', name: 'Профиль', x: 50, y: 11, w: 86, h: 10, style: 'profile', rotation: 0, opacity: 100 },
            { id: 'hero', name: 'Пост', x: 50, y: 38, w: 86, h: 32, style: 'feed', rotation: 0, opacity: 100 },
            { id: 'grid', name: 'Лента', x: 50, y: 69, w: 86, h: 22, style: 'list', rotation: 0, opacity: 100 },
            { id: 'tabbar', name: 'Таб-бар', x: 50, y: 91, w: 84, h: 9, style: 'center_plus', rotation: 0, opacity: 100 }
          ];
        }
      }
    ]
  };

  function mountStudio(containerEl, design, onChange) {
    if (!containerEl || !design) return;
    normalizeDesign(design);
    const dim = getFrameDimensions(design.typeId);
    const evalRes = evaluateDesign(design);
    const tr = (k, fb, p) => (window.DevCorpI18n ? window.DevCorpI18n.t(k, p) : fb);
    const td = (g, id, f, fb) => (window.DevCorpI18n ? window.DevCorpI18n.td(g, id, f, fb) : fb);

    const radiusPx = Math.min(34, Number(design.cornerRadius) || 18);
    const uid = ++svgUid;
    const bgSpec = getChassisBgSpec(design, uid);
    const frameStroke = design.isSoftware ? design.color : getFrameStrokeColor(design);
    const borderPx = design.frameThickness === 'rugged' ? 5 : design.frameThickness === 'thin' ? 2 : 3;

    const selEl = design.elements.find(e => e.id === design.selectedId) || design.elements[0];
    const eraStylesForSel = selEl ? (DATA.DESIGN_STYLES[selEl.id] || null) : null;
    const staticStyleFallback = {
      header: [{ id: 'search', label: 'Поиск' }, { id: 'profile', label: 'Профиль' }, { id: 'back', label: 'Назад' }],
      hero: [{ id: 'card', label: 'Карточка' }, { id: 'chart', label: 'График' }, { id: 'media', label: 'Медиа' }, { id: 'feed', label: 'Лента' }, { id: 'chat', label: 'Чат' }],
      grid: [{ id: '2x2', label: 'Сетка 2×2' }, { id: 'list', label: 'Список' }, { id: 'pills', label: 'Чипы' }, { id: 'stories', label: 'Сторис' }],
      tabbar: [{ id: 'floating', label: 'Остров' }, { id: 'dock', label: 'Док-бар' }, { id: 'center_plus', label: '+ Центр' }],
      scanner: [{ id: 'ring', label: 'Кольцо' }, { id: 'pad', label: 'Сканер' }, { id: 'button', label: 'Кнопка' }],
      magring: [{ id: 'ring', label: 'Сплошное' }, { id: 'dashed', label: 'Магнит' }],
      glyph: [{ id: 'bar', label: 'Полоса' }, { id: 'arc', label: 'Дуга' }],
      engraving: [{ id: 'clean', label: 'Обычный' }, { id: 'mono', label: 'Моноширин.' }]
    };

    const showBackInteractive = design.isSoftware || design.viewSide === 'back' || design.viewSide === 'both';
    const showFrontPreview = !design.isSoftware && (design.viewSide === 'front' || design.viewSide === 'both');
    const chassisScale = design.viewSide === 'both' && !design.isSoftware ? 0.86 : 1.0;

    const sideBtnsHtml = !design.isSoftware ? `
      <div class="studio-seg-group">
        <button type="button" class="mini-chip ${design.viewSide === 'back' ? 'active' : ''}" data-view-side="back">${L('sideBack')}</button>
        <button type="button" class="mini-chip ${design.viewSide === 'front' ? 'active' : ''}" data-view-side="front">${L('sideFront')}</button>
        <button type="button" class="mini-chip ${design.viewSide === 'both' ? 'active' : ''}" data-view-side="both">${L('sideBoth')}</button>
      </div>
    ` : '';

    const interactiveBackHtml = `
      <div class="designer-chassis" id="ds-chassis"
        style="width:${Math.round(dim.w * chassisScale)}px; height:${Math.round(dim.h * chassisScale)}px; border-radius:${radiusPx}px; border:${borderPx}px solid ${frameStroke};">
        <svg class="designer-bg-svg" width="100%" height="100%" viewBox="0 0 ${dim.w} ${dim.h}" preserveAspectRatio="none" style="position:absolute; inset:0; pointer-events:none;">
          ${bgSpec.extraDefs ? `<defs>${bgSpec.extraDefs}</defs>` : ''}
          <rect width="${dim.w}" height="${dim.h}" fill="${bgSpec.fill}"/>
          ${bgSpec.overlay}
        </svg>
        <div class="designer-guide-v hidden" id="ds-guide-v"></div>
        <div class="designer-guide-h hidden" id="ds-guide-h"></div>
        ${design.elements.map(el => {
          const elName = td('DESIGN_ELEMENTS', el.name, 'name', el.name);
          const rot = Number(el.rotation) || 0;
          const op = typeof el.opacity === 'number' ? el.opacity / 100 : 1;
          const par = (el.id === 'engraving' || el.id === 'logo' || el.id === 'magring' || el.id === 'fab') ? 'xMidYMid meet' : 'none';
          return `
            <div class="designer-el ${design.selectedId === el.id ? 'selected' : ''}"
              data-el-id="${el.id}"
              title="${tr('dsDragTitle', elName, { name: elName })}"
              style="left:${el.x}%; top:${el.y}%; width:${el.w}%; height:${el.h}%; opacity:${op}; transform:translate(-50%, -50%) rotate(${rot}deg);">
              <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="${par}">
                ${renderElementInnerSvg(el, design)}
              </svg>
              <span class="designer-el-tag">${elName}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;

    const frontStageHtml = showFrontPreview ? `
      <div class="designer-front-wrap">
        ${renderThumbnailSvg(design, Math.round(dim.w * chassisScale), Math.round(dim.h * chassisScale), 'front')}
      </div>
    ` : '';

    // Боковые кнопки на корпусе (визуальная деталь сбоку)
    const modCatalog = design.isSoftware ? MODULE_CATALOG.software : MODULE_CATALOG.hardware;
    const presetList = design.isSoftware ? PRESETS.software : PRESETS.hardware;

    let tabBodyHtml = '';
    if (design.studioTab === 'body') {
      tabBodyHtml = `
        <div class="designer-row">
          <span class="muted">${L('primaryColor')} / ${L('accentColor')}:</span>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="studio-color-btn" id="ds-pick-primary" style="background:${design.color};" title="${L('primaryColor')}"></button>
            <button type="button" class="studio-color-btn" id="ds-pick-accent" style="background:${design.accentColor};" title="${L('accentColor')}"></button>
          </div>
        </div>
        <div class="designer-row">
          <span class="muted">${tr('dsShape', 'Форма:')}</span>
          <div class="designer-chips">${renderChipsWithLocks(DATA.DESIGN_STYLES.shapes, design.shape, 'data-shape', 'name')}</div>
        </div>
        <div class="designer-row">
          <span class="muted">${L('radius')}: <b>${design.cornerRadius}px</b></span>
          <input type="range" min="4" max="34" value="${design.cornerRadius}" id="ds-radius-slider" class="studio-mini-range" />
        </div>
        ${design.isSoftware ? `
          <div class="designer-row">
            <span class="muted">${tr('dsTheme', 'Тема UI:')}</span>
            <div class="designer-chips">${renderChipsWithLocks(DATA.DESIGN_STYLES.themes, design.theme, 'data-theme', 'name')}</div>
          </div>
          <div class="designer-row">
            <span class="muted">${L('cardRad')}:</span>
            <div class="designer-chips">
              ${[4, 12, 20].map(r => `<button type="button" class="mini-chip ${design.cardRadius === r ? 'active' : ''}" data-card-rad="${r}">${r}px</button>`).join('')}
            </div>
          </div>
          <div class="designer-row">
            <span class="muted">${L('uiFont')}:</span>
            <div class="designer-chips">
              <button type="button" class="mini-chip ${design.uiFont === 'sans' ? 'active' : ''}" data-ui-font="sans">Sans</button>
              <button type="button" class="mini-chip ${design.uiFont === 'mono' ? 'active' : ''}" data-ui-font="mono">Mono</button>
            </div>
          </div>
        ` : `
          <div class="designer-row">
            <span class="muted">${tr('dsFinish', 'Покрытие:')}</span>
            <div class="designer-chips">${renderChipsWithLocks(DATA.DESIGN_STYLES.finishes, design.finish, 'data-finish', 'name')}</div>
          </div>
          <div class="designer-row">
            <span class="muted">${L('frame')}:</span>
            <div class="designer-chips">${renderChipsWithLocks(DATA.DESIGN_STYLES.frameMaterial, design.frameMaterial, 'data-frame-mat', 'name')}</div>
          </div>
          <div class="designer-row">
            <span class="muted">${L('thickness')}:</span>
            <div class="designer-chips">
              <button type="button" class="mini-chip ${design.frameThickness === 'thin' ? 'active' : ''}" data-thick="thin">${L('thickThin')}</button>
              <button type="button" class="mini-chip ${design.frameThickness === 'std' ? 'active' : ''}" data-thick="std">${L('thickStd')}</button>
              <button type="button" class="mini-chip ${design.frameThickness === 'rugged' ? 'active' : ''}" data-thick="rugged">${L('thickRugged')}</button>
            </div>
          </div>
          <div style="border-top:1px solid var(--border); padding-top:6px; display:flex; flex-direction:column; gap:6px;">
            <div class="designer-row">
              <span class="muted">${L('cutout')}:</span>
              <div class="designer-chips">${renderChipsWithLocks(DATA.DESIGN_STYLES.frontCutout, design.front.cutout, 'data-cutout', 'name')}</div>
            </div>
            <div class="designer-row">
              <span class="muted">${L('bezel')}: <b>${design.front.bezel}</b></span>
              <input type="range" min="1" max="10" value="${design.front.bezel}" id="ds-bezel-slider" class="studio-mini-range" />
            </div>
            <div class="designer-row">
              <span class="muted">${L('wallpaper')}:</span>
              <div class="designer-chips">${renderChipsWithLocks(DATA.DESIGN_STYLES.wallpapers, design.front.wallpaper, 'data-wallpaper', 'name')}</div>
            </div>
          </div>
        `}
      `;
    } else if (design.studioTab === 'details') {
      tabBodyHtml = `
        ${selEl ? `
          <div class="designer-selected-box" style="border-top:none; padding-top:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px;">
              <b style="font-size:0.84rem;">${tr('dsElement', 'Элемент:')} ${td('DESIGN_ELEMENTS', selEl.name, 'name', selEl.name)}</b>
              ${design.elements.length > 1 ? `<button type="button" class="mini-chip" style="color:#fca5a5; border-color:rgba(239,68,68,0.45);" id="ds-del-el">${L('remove')}</button>` : ''}
            </div>
            ${eraStylesForSel ? `
              <div class="designer-chips" style="margin-bottom:6px;">${renderChipsWithLocks(eraStylesForSel, selEl.style, 'data-el-style', 'label')}</div>
            ` : staticStyleFallback[selEl.id] ? `
              <div class="designer-chips" style="margin-bottom:6px;">
                ${staticStyleFallback[selEl.id].map(s => `<button type="button" class="mini-chip ${selEl.style === s.id ? 'active' : ''}" data-el-style="${s.id}">${td('DESIGN_STYLES', s.id, 'name', s.label)}</button>`).join('')}
              </div>
            ` : ''}
            ${selEl.id === 'camera' ? `
              <div class="designer-row" style="margin-bottom:5px;">
                <span class="muted">${L('camIsland')}:</span>
                <div class="designer-chips">
                  <button type="button" class="mini-chip ${selEl.islandStyle === 'glass' ? 'active' : ''}" data-cam-island="glass">${L('camGlass')}</button>
                  <button type="button" class="mini-chip ${selEl.islandStyle === 'flush' ? 'active' : ''}" data-cam-island="flush">${L('camFlush')}</button>
                  <button type="button" class="mini-chip ${selEl.islandStyle === 'rings' ? 'active' : ''}" data-cam-island="rings">${L('camRings')}</button>
                </div>
              </div>
              <div class="designer-row" style="margin-bottom:5px;">
                <span class="muted">${L('flash')}:</span>
                <div class="designer-chips">
                  <button type="button" class="mini-chip ${selEl.flashStyle === 'led' ? 'active' : ''}" data-cam-flash="led">LED</button>
                  <button type="button" class="mini-chip ${selEl.flashStyle === 'dual' ? 'active' : ''}" data-cam-flash="dual">Dual</button>
                  <button type="button" class="mini-chip ${selEl.flashStyle === 'lidar' ? 'active' : ''}" data-cam-flash="lidar">LiDAR</button>
                </div>
              </div>
            ` : ''}
            ${selEl.id === 'engraving' ? `
              <div class="designer-row" style="margin-bottom:5px;">
                <span class="muted">${L('engravingTxt')}:</span>
                <input type="text" class="input" id="ds-engraving-input" maxlength="24" value="${selEl.customText || ''}" style="max-width:170px; padding:4px 8px; font-size:0.78rem;" />
              </div>
            ` : ''}
            <div class="studio-prop-grid">
              <label>${L('width')} <b>${selEl.w}%</b><input type="range" min="10" max="90" value="${selEl.w}" id="ds-w-slider" /></label>
              <label>${L('height')} <b>${selEl.h}%</b><input type="range" min="5" max="60" value="${selEl.h}" id="ds-h-slider" /></label>
              <label>${L('rotate')} <b>${selEl.rotation || 0}°</b><input type="range" min="-45" max="45" value="${selEl.rotation || 0}" id="ds-rot-slider" /></label>
              <label>${L('opacity')} <b>${selEl.opacity ?? 100}%</b><input type="range" min="20" max="100" value="${selEl.opacity ?? 100}" id="ds-op-slider" /></label>
            </div>
          </div>
        ` : ''}
        <div style="border-top:1px solid var(--border); padding-top:7px;">
          <div class="muted" style="font-size:0.74rem; margin-bottom:5px;">${L('addModule')}</div>
          <div class="designer-chips">
            ${modCatalog.map(m => `<button type="button" class="mini-chip" data-add-mod="${m.id}">+ ${m.name}</button>`).join('')}
          </div>
        </div>
      `;
    } else {
      tabBodyHtml = `
        <div class="muted" style="font-size:0.76rem; margin-bottom:6px;">${L('presetsHint')}</div>
        <div class="designer-chips" style="gap:7px;">
          ${presetList.map(pr => `<button type="button" class="btn btn-sm btn-secondary" data-preset="${pr.id}">${pr.name}</button>`).join('')}
        </div>
      `;
    }

    containerEl.innerHTML = `
      <div class="designer-toolbar">
        <div class="designer-score-pill">
          <span>${tr('dsDesign', 'Дизайн:')}</span>
          <b style="color:${evalRes.percent >= 80 ? '#34d399' : evalRes.percent >= 60 ? '#fbbf24' : '#f87171'};">
            ${evalRes.percent}% (${evalRes.bonus >= 0 ? '+' : ''}${evalRes.bonus})
          </b>
          <span class="muted" style="font-size:0.72rem; margin-left:6px;">${evalRes.notes.slice(0, 2).join(' · ')}</span>
        </div>
        <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
          ${sideBtnsHtml}
          <button type="button" class="btn btn-sm btn-secondary" id="ds-auto-align">${tr('dsAuto', '✨ Авто')}</button>
          <button type="button" class="btn btn-sm btn-secondary" id="ds-reset">↺</button>
        </div>
      </div>

      <div class="studio-split">
        <div class="designer-stage-wrap">
          ${showBackInteractive ? interactiveBackHtml : ''}
          ${frontStageHtml}
        </div>

        <div class="designer-controls">
          <div class="studio-subtabs">
            <button type="button" class="mini-chip ${design.studioTab === 'body' ? 'active' : ''}" data-studio-tab="body">${design.isSoftware ? L('tabApp') : L('tabBody')}</button>
            <button type="button" class="mini-chip ${design.studioTab === 'details' ? 'active' : ''}" data-studio-tab="details">${L('tabDetails')}</button>
            <button type="button" class="mini-chip ${design.studioTab === 'presets' ? 'active' : ''}" data-studio-tab="presets">${L('tabPresets')}</button>
          </div>
          ${tabBodyHtml}
        </div>
      </div>
    `;

    const chassis = containerEl.querySelector('#ds-chassis');
    const guideV = containerEl.querySelector('#ds-guide-v');
    const guideH = containerEl.querySelector('#ds-guide-h');

    if (chassis) {
      containerEl.querySelectorAll('.designer-el').forEach(elDom => {
        elDom.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const elId = elDom.dataset.elId;
          const targetEl = design.elements.find(x => x.id === elId);
          if (!targetEl) return;

          const prevSelected = design.selectedId;
          design.selectedId = elId;
          containerEl.querySelectorAll('.designer-el').forEach(n => n.classList.toggle('selected', n.dataset.elId === elId));

          const rect = chassis.getBoundingClientRect();
          const startX = e.clientX;
          const startY = e.clientY;
          const origX = targetEl.x;
          const origY = targetEl.y;
          let moved = false;

          elDom.setPointerCapture(e.pointerId);

          function onMove(mv) {
            if (Math.hypot(mv.clientX - startX, mv.clientY - startY) > 3) moved = true;
            const dxPct = ((mv.clientX - startX) / rect.width) * 100;
            const dyPct = ((mv.clientY - startY) / rect.height) * 100;
            let nx = Math.max(targetEl.w / 2 + 2, Math.min(100 - targetEl.w / 2 - 2, origX + dxPct));
            let ny = Math.max(targetEl.h / 2 + 2, Math.min(100 - targetEl.h / 2 - 2, origY + dyPct));

            if (Math.abs(nx - 50) < 3.0) { nx = 50; guideV?.classList.remove('hidden'); }
            else { guideV?.classList.add('hidden'); }

            if (Math.abs(ny - 50) < 3.0) { ny = 50; guideH?.classList.remove('hidden'); }
            else { guideH?.classList.add('hidden'); }

            targetEl.x = Math.round(nx * 10) / 10;
            targetEl.y = Math.round(ny * 10) / 10;
            elDom.style.left = targetEl.x + '%';
            elDom.style.top = targetEl.y + '%';
          }

          function onUp() {
            guideV?.classList.add('hidden');
            guideH?.classList.add('hidden');
            elDom.removeEventListener('pointermove', onMove);
            elDom.removeEventListener('pointerup', onUp);
            elDom.removeEventListener('pointercancel', onUp);
            if (!moved && prevSelected !== elId) design.studioTab = 'details';
            mountStudio(containerEl, design, onChange);
            if (onChange) onChange(design);
          }

          elDom.addEventListener('pointermove', onMove);
          elDom.addEventListener('pointerup', onUp);
          elDom.addEventListener('pointercancel', onUp);
        });
      });
    }

    const rerender = () => {
      mountStudio(containerEl, design, onChange);
      if (onChange) onChange(design);
    };

    containerEl.querySelectorAll('[data-studio-tab]').forEach(b => {
      b.addEventListener('click', () => {
        design.studioTab = b.dataset.studioTab;
        window.DevCorpAudio?.click();
        mountStudio(containerEl, design, onChange);
      });
    });

    containerEl.querySelectorAll('[data-view-side]').forEach(b => {
      b.addEventListener('click', () => {
        design.viewSide = b.dataset.viewSide;
        window.DevCorpAudio?.click();
        mountStudio(containerEl, design, onChange);
      });
    });

    containerEl.querySelector('#ds-pick-primary')?.addEventListener('click', () => {
      openColorPickerModal(design.color, (hex) => { design.color = hex; rerender(); });
    });
    containerEl.querySelector('#ds-pick-accent')?.addEventListener('click', () => {
      openColorPickerModal(design.accentColor || '#38bdf8', (hex) => { design.accentColor = hex; rerender(); });
    });

    containerEl.querySelector('#ds-radius-slider')?.addEventListener('change', (e) => {
      design.cornerRadius = Number(e.target.value); rerender();
    });
    containerEl.querySelector('#ds-bezel-slider')?.addEventListener('change', (e) => {
      design.front.bezel = Number(e.target.value); rerender();
    });

    containerEl.querySelectorAll('[data-shape]').forEach(b => b.addEventListener('click', () => {
      design.shape = b.dataset.shape;
      design.cornerRadius = design.shape === 'sharp' ? 8 : design.shape === 'pill' ? 30 : design.shape === 'edge3d' ? 24 : 18;
      window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-theme]').forEach(b => b.addEventListener('click', () => {
      design.theme = b.dataset.theme; window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-card-rad]').forEach(b => b.addEventListener('click', () => {
      design.cardRadius = Number(b.dataset.cardRad); window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-ui-font]').forEach(b => b.addEventListener('click', () => {
      design.uiFont = b.dataset.uiFont; window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-finish]').forEach(b => b.addEventListener('click', () => {
      design.finish = b.dataset.finish; window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-frame-mat]').forEach(b => b.addEventListener('click', () => {
      design.frameMaterial = b.dataset.frameMat; window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-thick]').forEach(b => b.addEventListener('click', () => {
      design.frameThickness = b.dataset.thick; window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-cutout]').forEach(b => b.addEventListener('click', () => {
      design.front.cutout = b.dataset.cutout;
      if (design.front.cutout === 'bezel' && design.front.bezel < 6) design.front.bezel = 7;
      else if (design.front.cutout !== 'bezel' && design.front.bezel > 5) design.front.bezel = 3;
      window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-wallpaper]').forEach(b => b.addEventListener('click', () => {
      design.front.wallpaper = b.dataset.wallpaper; window.DevCorpAudio?.click(); rerender();
    }));

    // Элемент-специфичные контролы
    containerEl.querySelectorAll('[data-el-style]').forEach(b => b.addEventListener('click', () => {
      if (selEl) selEl.style = b.dataset.elStyle;
      window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-cam-island]').forEach(b => b.addEventListener('click', () => {
      if (selEl) selEl.islandStyle = b.dataset.camIsland;
      window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelectorAll('[data-cam-flash]').forEach(b => b.addEventListener('click', () => {
      if (selEl) selEl.flashStyle = b.dataset.camFlash;
      window.DevCorpAudio?.click(); rerender();
    }));
    containerEl.querySelector('#ds-engraving-input')?.addEventListener('change', (e) => {
      if (selEl) { selEl.customText = e.target.value; rerender(); }
    });
    const liveSyncSelected = () => {
      if (!selEl || !chassis) return;
      const elDom = chassis.querySelector(`.designer-el[data-el-id="${selEl.id}"]`);
      if (!elDom) return;
      elDom.style.width = selEl.w + '%';
      elDom.style.height = selEl.h + '%';
      elDom.style.opacity = String((selEl.opacity ?? 100) / 100);
      elDom.style.transform = `translate(-50%, -50%) rotate(${selEl.rotation || 0}deg)`;
    };
    const bindSlider = (sel, key) => {
      const inp = containerEl.querySelector(sel);
      if (!inp || !selEl) return;
      inp.addEventListener('input', (e) => {
        selEl[key] = Number(e.target.value);
        const lbl = inp.parentElement?.querySelector('b');
        if (lbl) lbl.textContent = key === 'rotation' ? `${selEl[key]}°` : `${selEl[key]}%`;
        liveSyncSelected();
      });
      inp.addEventListener('change', rerender);
    };
    bindSlider('#ds-w-slider', 'w');
    bindSlider('#ds-h-slider', 'h');
    bindSlider('#ds-rot-slider', 'rotation');
    bindSlider('#ds-op-slider', 'opacity');
    containerEl.querySelector('#ds-del-el')?.addEventListener('click', () => {
      if (!selEl || design.elements.length <= 1) return;
      design.elements = design.elements.filter(x => x.id !== selEl.id);
      design.selectedId = design.elements[0]?.id || null;
      window.DevCorpAudio?.click(); rerender();
    });

    containerEl.querySelectorAll('[data-add-mod]').forEach(b => {
      b.addEventListener('click', () => {
        const mod = modCatalog.find(m => m.id === b.dataset.addMod);
        if (!mod) return;
        const copy = JSON.parse(JSON.stringify(mod));
        copy.x = 50;
        copy.y = Math.min(84, 24 + ((design.elements.length * 14) % 56));
        copy.rotation = 0;
        if (typeof copy.opacity !== 'number') copy.opacity = 100;
        // Уникализируем ключ если дубликат, но сохраняем id для SVG рендера -> используем refId? Нет, рендерер проверяет el.id!
        // Чтобы можно было выбирать каждый модуль отдельно, если уже есть такой id, заменяем существующий или обновляем его стиль!
        const exist = design.elements.find(x => x.id === copy.id);
        if (exist) {
          design.selectedId = exist.id;
        } else {
          design.elements.push(copy);
          design.selectedId = copy.id;
        }
        window.DevCorpAudio?.click(); rerender();
      });
    });

    containerEl.querySelectorAll('[data-preset]').forEach(b => {
      b.addEventListener('click', () => {
        const pr = presetList.find(x => x.id === b.dataset.preset);
        if (!pr) return;
        pr.apply(design);
        design.selectedId = design.elements[0]?.id || null;
        window.DevCorpAudio?.click(); rerender();
      });
    });

    containerEl.querySelector('#ds-auto-align')?.addEventListener('click', () => {
      const n = design.elements.length;
      const ordered = [...design.elements].sort((a, b) => a.y - b.y);
      ordered.forEach((el, idx) => {
        el.x = 50;
        el.rotation = 0;
        el.y = n <= 1 ? 50 : Math.round(14 + (idx / (n - 1)) * 72);
      });
      window.DevCorpAudio?.click(); rerender();
    });

    containerEl.querySelector('#ds-reset')?.addEventListener('click', () => {
      const fresh = createDefaultDesign(design.typeId, design.companyLogo, design.color, design.customLogoDataUrl);
      Object.assign(design, fresh);
      window.DevCorpAudio?.click(); rerender();
    });
  }

  return {
    createDefaultDesign,
    normalizeDesign,
    evaluateDesign,
    renderThumbnailSvg,
    renderDualPreviewSvg,
    readLogoFile,
    openColorPickerModal,
    mountStudio
  };
})();
