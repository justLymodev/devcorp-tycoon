// Интерактивный конструктор дизайна устройств/приложений, PNG/SVG лого и точный выбор цвета
window.DevCorpDesigner = (function () {
  const DATA = window.DEVCORP_DATA;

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
      return { w: 280, h: 196, landscape: true };
    }
    if (typeId === 'tablet') {
      return { w: 224, h: 268, landscape: false };
    }
    if (typeId === 'smartwatch') {
      return { w: 200, h: 240, landscape: false };
    }
    return { w: 196, h: 278, landscape: false };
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

    let elements = [];
    if (isSoftware) {
      elements = [
        { id: 'header', name: 'Шапка / Поиск', x: 50, y: 15, w: 82, h: 11, style: 'search' },
        { id: 'hero', name: 'Главный экран', x: 50, y: 40, w: 82, h: 28, style: 'card' },
        { id: 'grid', name: 'Виджеты / Меню', x: 50, y: 68, w: 82, h: 19, style: '2x2' },
        { id: 'tabbar', name: 'Навигация', x: 50, y: 88, w: 78, h: 10, style: 'floating' }
      ];
    } else if (typeId === 'laptop' || typeId === 'workstation') {
      elements = [
        { id: 'speaker', name: 'Веб-камера', x: 50, y: 12, w: 22, h: 7, style: spkStyle },
        { id: 'logo', name: 'Логотип крышки', x: 50, y: 42, w: 24, h: 16, style: logoStyle },
        { id: 'scanner', name: 'Трекпад / Touch', x: 50, y: 74, w: 36, h: 16, style: 'pad' },
        { id: 'camera', name: 'Декор / Подсветка', x: 20, y: 74, w: 18, h: 12, style: camStyle }
      ];
    } else if (typeId === 'smart_tv') {
      elements = [
        { id: 'camera', name: 'Смарт-камера', x: 50, y: 11, w: 16, h: 7, style: camStyle },
        { id: 'hero', name: 'Интерфейс ТВ', x: 50, y: 46, w: 80, h: 42, style: 'media' },
        { id: 'speaker', name: 'Саундбар', x: 50, y: 78, w: 68, h: 9, style: spkStyle },
        { id: 'logo', name: 'Логотип', x: 50, y: 90, w: 18, h: 8, style: logoStyle }
      ];
    } else if (typeId === 'smartwatch') {
      elements = [
        { id: 'hero', name: 'Циферблат', x: 50, y: 44, w: 56, h: 34, style: 'chart' },
        { id: 'scanner', name: 'Колёсико', x: 84, y: 44, w: 14, h: 18, style: 'button' },
        { id: 'logo', name: 'Логотип / Датчик', x: 50, y: 74, w: 24, h: 12, style: logoStyle }
      ];
    } else if (typeId === 'console' || typeId === 'vr_headset' || typeId === 'robot') {
      elements = [
        { id: 'camera', name: 'Сенсоры / Оптика', x: 50, y: 24, w: 46, h: 16, style: camStyle },
        { id: 'logo', name: 'Логотип бренда', x: 50, y: 52, w: 26, h: 16, style: logoStyle },
        { id: 'scanner', name: 'Управление', x: 50, y: 78, w: 40, h: 14, style: 'pad' }
      ];
    } else {
      // Телефоны, смартфоны, планшеты, умный дом
      elements = [
        { id: 'camera', name: 'Блок камер', x: 28, y: 21, w: 26, h: 17, style: camStyle },
        { id: 'speaker', name: 'Динамик / Вырез', x: 52, y: 9, w: 28, h: 6, style: spkStyle },
        { id: 'logo', name: 'Логотип (спинка)', x: 50, y: 52, w: 24, h: 14, style: logoStyle },
        { id: 'scanner', name: 'Зарядка / Сканер', x: 50, y: 77, w: 24, h: 14, style: 'ring' }
      ];
    }

    return {
      typeId,
      isSoftware,
      companyLogo,
      customLogoDataUrl,
      color,
      shape: shapeStyle,
      finish: finishStyle,
      theme: themeStyle,
      selectedId: elements[0]?.id || null,
      elements
    };
  }

  function evaluateDesign(design) {
    if (!design || !design.elements || design.elements.length === 0) {
      return { percent: 62, bonus: 0.05, notes: ['Стандартный макет'] };
    }
    const els = design.elements;
    let score = 64;
    const notes = [];

    let outOfBounds = 0;
    for (const el of els) {
      if (el.x - el.w / 2 < 5 || el.x + el.w / 2 > 95 || el.y - el.h / 2 < 4 || el.y + el.h / 2 > 96) {
        outOfBounds++;
      }
    }
    if (outOfBounds === 0) {
      score += 10;
      notes.push('Чистые отступы');
    } else {
      score -= outOfBounds * 7;
      notes.push('Слишком близко к краям');
    }

    let overlaps = 0;
    for (let i = 0; i < els.length; i++) {
      for (let j = i + 1; j < els.length; j++) {
        const a = els[i];
        const b = els[j];
        const overlapX = Math.abs(a.x - b.x) < (a.w + b.w) * 0.45;
        const overlapY = Math.abs(a.y - b.y) < (a.h + b.h) * 0.45;
        if (overlapX && overlapY) overlaps++;
      }
    }
    if (overlaps === 0) {
      score += 12;
      notes.push('Без наложений');
    } else {
      score -= overlaps * 12;
      notes.push(`Пересечение (${overlaps})`);
    }

    const centeredCount = els.filter(e => Math.abs(e.x - 50) <= 5).length;
    if (centeredCount >= Math.ceil(els.length * 0.5)) {
      score += 7;
      notes.push('Хорошая симметрия');
    }

    if (design.finish === 'gradient' || design.finish === 'glossy' || design.theme === 'neon') score += 4;
    if (design.shape === 'rounded' || design.shape === 'pill') score += 3;

    const percent = Math.max(25, Math.min(100, Math.round(score)));
    const bonus = Number((((percent - 55) / 45) * 0.78).toFixed(2));
    return { percent, bonus, notes };
  }

  function renderElementInnerSvg(el, design) {
    const c = design.color || '#3b82f6';
    const isLight = design.isSoftware && design.theme === 'light';
    const fg = isLight ? '#0f172a' : '#f8fafc';
    const cardBg = isLight ? 'rgba(15,23,42,0.08)' : 'rgba(15,23,42,0.72)';

    if (el.id === 'camera') {
      if (el.style === 'single') {
        return `<rect width="100%" height="100%" rx="10" fill="#090d16" stroke="${c}" stroke-width="1.5"/>
                <circle cx="50%" cy="50%" r="28%" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
                <circle cx="50%" cy="50%" r="12%" fill="#38bdf8"/>`;
      }
      if (el.style === 'dual') {
        return `<rect width="100%" height="100%" rx="10" fill="#090d16" stroke="${c}" stroke-width="1.5"/>
                <circle cx="50%" cy="32%" r="18%" fill="#1e293b" stroke="#94a3b8" stroke-width="1.4"/>
                <circle cx="50%" cy="70%" r="18%" fill="#1e293b" stroke="#94a3b8" stroke-width="1.4"/>`;
      }
      if (el.style === 'visor') {
        return `<rect width="100%" height="100%" rx="8" fill="#090d16" stroke="${c}" stroke-width="1.8"/>
                <circle cx="24%" cy="50%" r="20%" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/>
                <circle cx="52%" cy="50%" r="20%" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/>
                <circle cx="78%" cy="50%" r="12%" fill="#fbbf24"/>`;
      }
      return `<rect width="100%" height="100%" rx="10" fill="#090d16" stroke="${c}" stroke-width="1.5"/>
              <circle cx="32%" cy="32%" r="17%" fill="#1e293b" stroke="#94a3b8" stroke-width="1.3"/>
              <circle cx="32%" cy="69%" r="17%" fill="#1e293b" stroke="#94a3b8" stroke-width="1.3"/>
              <circle cx="69%" cy="50%" r="17%" fill="#1e293b" stroke="#94a3b8" stroke-width="1.3"/>
              <circle cx="69%" cy="22%" r="7%" fill="#fde047"/>`;
    }

    if (el.id === 'speaker') {
      const rx = el.style === 'island' ? 12 : el.style === 'dot' ? 20 : 4;
      return `<rect width="100%" height="100%" rx="${rx}" fill="#020617" stroke="#334155" stroke-width="1"/>
              <circle cx="75%" cy="50%" r="20%" fill="#38bdf8" opacity="0.7"/>`;
    }

    if (el.id === 'logo') {
      const glow = el.style === 'glow' ? `filter: drop-shadow(0 0 6px ${c});` : '';
      const bgFill = el.style === 'minimal' ? 'transparent' : 'rgba(255,255,255,0.1)';
      if (design.customLogoDataUrl) {
        return `<rect width="100%" height="100%" rx="8" fill="${bgFill}"/>
                <image href="${design.customLogoDataUrl}" x="10%" y="8%" width="80%" height="84%" preserveAspectRatio="xMidYMid meet" style="${glow}"/>`;
      }
      return `<rect width="100%" height="100%" rx="8" fill="${bgFill}"/>
              <text x="50%" y="56%" text-anchor="middle" dominant-baseline="middle" font-size="18" style="${glow}">${design.companyLogo || '⚡'}</text>`;
    }

    if (el.id === 'scanner') {
      if (el.style === 'ring') return `<circle cx="50%" cy="50%" r="42%" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.5"/>`;
      if (el.style === 'button') return `<rect width="100%" height="100%" rx="8" fill="${c}" stroke="#fff" stroke-width="1.2" opacity="0.9"/>`;
      return `<rect width="100%" height="100%" rx="6" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" stroke-width="1.2"/>`;
    }

    if (el.id === 'header') {
      return `<rect width="100%" height="100%" rx="6" fill="${cardBg}" stroke="${c}" stroke-width="1"/>
              <circle cx="12%" cy="50%" r="22%" fill="${c}"/>
              <rect x="24%" y="32%" width="56%" height="36%" rx="3" fill="${fg}" opacity="0.35"/>`;
    }

    if (el.id === 'hero') {
      const fill = design.theme === 'neon' ? c : cardBg;
      return `<rect width="100%" height="100%" rx="10" fill="${fill}" fill-opacity="${design.theme === 'neon' ? '0.25' : '1'}" stroke="${c}" stroke-width="1.5"/>
              ${el.style === 'chart'
                ? `<polyline points="12,55 45,35 78,42 115,18 145,26" fill="none" stroke="${c}" stroke-width="3"/>`
                : el.style === 'media'
                  ? `<circle cx="50%" cy="50%" r="18%" fill="${c}" opacity="0.9"/><polygon points="46%,42% 46%,58% 59%,50%" fill="#fff"/>`
                  : `<rect x="10%" y="18%" width="42%" height="14%" rx="3" fill="${fg}" opacity="0.7"/>
                     <rect x="10%" y="42%" width="75%" height="12%" rx="3" fill="${fg}" opacity="0.3"/>
                     <rect x="10%" y="64%" width="36%" height="20%" rx="5" fill="${c}"/>`
              }`;
    }

    if (el.id === 'grid') {
      if (el.style === 'list') {
        return `<rect x="0" y="5%" width="100%" height="38%" rx="5" fill="${cardBg}"/>
                <rect x="0" y="55%" width="100%" height="38%" rx="5" fill="${cardBg}"/>`;
      }
      if (el.style === 'pills') {
        return `<rect x="0" y="20%" width="30%" height="60%" rx="10" fill="${c}" opacity="0.7"/>
                <rect x="35%" y="20%" width="30%" height="60%" rx="10" fill="${cardBg}"/>
                <rect x="70%" y="20%" width="30%" height="60%" rx="10" fill="${cardBg}"/>`;
      }
      return `<rect x="0" y="0" width="47%" height="44%" rx="6" fill="${cardBg}"/>
              <rect x="53%" y="0" width="47%" height="44%" rx="6" fill="${cardBg}"/>
              <rect x="0" y="54%" width="47%" height="44%" rx="6" fill="${cardBg}"/>
              <rect x="53%" y="54%" width="47%" height="44%" rx="6" fill="${c}" opacity="0.45"/>`;
    }

    if (el.id === 'tabbar') {
      const rx = el.style === 'floating' ? 12 : 4;
      return `<rect width="100%" height="100%" rx="${rx}" fill="${cardBg}" stroke="${c}" stroke-width="1"/>
              <circle cx="20%" cy="50%" r="18%" fill="${c}"/>
              <circle cx="50%" cy="50%" r="16%" fill="${fg}" opacity="0.4"/>
              <circle cx="80%" cy="50%" r="16%" fill="${fg}" opacity="0.4"/>`;
    }

    return `<rect width="100%" height="100%" rx="6" fill="${cardBg}" stroke="${c}" stroke-width="1.2"/>`;
  }

  function renderThumbnailSvg(design, width = 56, height = 72) {
    if (!design || !design.elements) return '';
    const dim = getFrameDimensions(design.typeId);
    const radius = design.shape === 'sharp' ? 4 : design.shape === 'pill' ? 22 : 13;
    const bg = design.isSoftware
      ? (design.theme === 'light' ? '#e2e8f0' : '#0f172a')
      : (design.finish === 'matte' ? '#1e293b' : '#111827');

    const inner = design.elements.map(el => {
      const px = (el.x - el.w / 2);
      const py = (el.y - el.h / 2);
      return `<svg x="${px}%" y="${py}%" width="${el.w}%" height="${el.h}%" viewBox="0 0 100 100" preserveAspectRatio="none">
        ${renderElementInnerSvg(el, design)}
      </svg>`;
    }).join('');

    return `
      <svg width="${width}" height="${height}" viewBox="0 0 ${dim.w} ${dim.h}" style="flex-shrink:0; border-radius:8px; background:#0a101f;">
        <rect x="4" y="4" width="${dim.w - 8}" height="${dim.h - 8}" rx="${radius}" fill="${bg}" stroke="${design.color}" stroke-width="4"/>
        ${inner}
      </svg>
    `;
  }

  // Безопасная загрузка PNG или SVG файла в Data URL
  function readLogoFile(file, callback) {
    if (!file) return;
    if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        // Простая санитизация от script
        const cleanSvg = text.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
        const encoded = 'data:image/svg+xml;utf8,' + encodeURIComponent(cleanSvg);
        callback(encoded);
      };
      reader.readAsText(file);
    } else {
      // PNG/изображение — сжимаем на offscreen canvas до макс 160x160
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

  // Отдельное окошко тщательного выбора цвета (HSL пикер + HEX + RGB + палитра)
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
      // Приближённый перевод HSV (x=S, 1-y=V) в HSL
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

    hueSlider.addEventListener('input', () => {
      hue = Number(hueSlider.value);
      syncUI();
    });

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
    overlay.querySelector('#cp-apply').addEventListener('click', () => {
      onApply(currentHex);
      close();
    });
  }

  function renderChipsWithLocks(items, activeVal, attrName, labelKey = 'name') {
    const td = (g, id, f, fb) => (window.DevCorpI18n ? window.DevCorpI18n.td(g, id, f, fb) : fb);
    const lockMsg = window.DevCorpI18n ? window.DevCorpI18n.t('dsLockHint') : 'Locked';
    return items.map(item => {
      const ok = isUnlocked(item);
      const disp = td('DESIGN_STYLES', item.id, 'name', item[labelKey]);
      const title = ok
        ? disp
        : `${lockMsg}${item.minYear ? ' (' + item.minYear + '+)' : ''}`;
      return `<button type="button" class="mini-chip ${activeVal === item.id ? 'active' : ''} ${ok ? '' : 'locked'}"
        ${ok ? `${attrName}="${item.id}"` : 'disabled'} title="${title}">
        ${ok ? '' : '🔒 '}${disp}
      </button>`;
    }).join('');
  }

  function mountStudio(containerEl, design, onChange) {
    if (!containerEl || !design) return;
    const dim = getFrameDimensions(design.typeId);
    const evalRes = evaluateDesign(design);

    const radiusPx = design.shape === 'sharp' ? 6 : design.shape === 'pill' ? 32 : 18;
    let bodyBg = '#1a2438';
    if (design.isSoftware) {
      if (design.theme === 'light') bodyBg = '#f1f5f9';
      else if (design.theme === 'neon') bodyBg = 'linear-gradient(165deg, #090d1e, #1e1b4b)';
      else bodyBg = '#0f172a';
    } else {
      if (design.finish === 'gradient') bodyBg = `linear-gradient(155deg, ${design.color}44, #111827 72%)`;
      else if (design.finish === 'glossy') bodyBg = `linear-gradient(135deg, #334155, #0f172a 55%, ${design.color}33)`;
      else bodyBg = '#1e293b';
    }

    const selEl = design.elements.find(e => e.id === design.selectedId) || design.elements[0];
    const eraStylesForSel = selEl ? (DATA.DESIGN_STYLES[selEl.id] || null) : null;
    const staticStyleFallback = {
      header: [{ id: 'solid', label: 'Панель' }, { id: 'search', label: 'Поиск' }, { id: 'minimal', label: 'Заголовок' }],
      hero: [{ id: 'card', label: 'Карточка' }, { id: 'chart', label: 'График' }, { id: 'media', label: 'Медиа' }],
      grid: [{ id: '2x2', label: 'Сетка 2×2' }, { id: 'list', label: 'Список' }, { id: 'pills', label: 'Чипы' }],
      tabbar: [{ id: 'floating', label: 'Остров' }, { id: 'dock', label: 'Док-бар' }],
      scanner: [{ id: 'ring', label: 'Кольцо' }, { id: 'pad', label: 'Сканер' }, { id: 'button', label: 'Кнопка' }]
    };

    const tr = (k, fb, p) => (window.DevCorpI18n ? window.DevCorpI18n.t(k, p) : fb);
    const td = (g, id, f, fb) => (window.DevCorpI18n ? window.DevCorpI18n.td(g, id, f, fb) : fb);
    containerEl.innerHTML = `
      <div class="designer-toolbar">
        <div class="designer-score-pill">
          <span>${tr('dsDesign', 'Дизайн:')}</span>
          <b style="color:${evalRes.percent >= 80 ? '#34d399' : evalRes.percent >= 60 ? '#fbbf24' : '#f87171'};">
            ${evalRes.percent}% (${evalRes.bonus >= 0 ? '+' : ''}${evalRes.bonus})
          </b>
        </div>
        <div style="display:flex; gap:5px;">
          <button type="button" class="btn btn-sm btn-secondary" id="ds-auto-align">${tr('dsAuto', '✨ Авто')}</button>
          <button type="button" class="btn btn-sm btn-secondary" id="ds-reset">↺</button>
        </div>
      </div>

      <div class="designer-stage-wrap">
        <div class="designer-chassis" id="ds-chassis"
          style="width:${dim.w}px; height:${dim.h}px; border-radius:${radiusPx}px; background:${bodyBg}; border:3px solid ${design.color};">
          <div class="designer-guide-v hidden" id="ds-guide-v"></div>
          ${design.elements.map(el => {
            const elName = td('DESIGN_ELEMENTS', el.name, 'name', el.name);
            return `
            <div class="designer-el ${design.selectedId === el.id ? 'selected' : ''}"
              data-el-id="${el.id}"
              title="${tr('dsDragTitle', elName, { name: elName })}"
              style="left:${el.x}%; top:${el.y}%; width:${el.w}%; height:${el.h}%;">
              <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                ${renderElementInnerSvg(el, design)}
              </svg>
              <span class="designer-el-tag">${elName}</span>
            </div>
          `; }).join('')}
        </div>
      </div>

      <div class="designer-controls">
        <div class="designer-row">
          <span class="muted">${tr('dsShape', 'Форма:')}</span>
          <div class="designer-chips">${renderChipsWithLocks(DATA.DESIGN_STYLES.shapes, design.shape, 'data-shape', 'name')}</div>
        </div>

        ${design.isSoftware ? `
          <div class="designer-row">
            <span class="muted">${tr('dsTheme', 'Тема UI:')}</span>
            <div class="designer-chips">${renderChipsWithLocks(DATA.DESIGN_STYLES.themes, design.theme, 'data-theme', 'name')}</div>
          </div>
        ` : `
          <div class="designer-row">
            <span class="muted">${tr('dsFinish', 'Покрытие:')}</span>
            <div class="designer-chips">${renderChipsWithLocks(DATA.DESIGN_STYLES.finishes, design.finish, 'data-finish', 'name')}</div>
          </div>
        `}

        ${selEl ? `
          <div class="designer-selected-box">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <b style="font-size:0.82rem;">${tr('dsElement', 'Элемент:')} ${td('DESIGN_ELEMENTS', selEl.name, 'name', selEl.name)}</b>
              <div style="display:flex; gap:4px;">
                <button type="button" class="mini-chip" id="ds-scale-down">− / S</button>
                <button type="button" class="mini-chip" id="ds-scale-up">+ / L</button>
              </div>
            </div>
            ${eraStylesForSel ? `
              <div class="designer-chips">${renderChipsWithLocks(eraStylesForSel, selEl.style, 'data-el-style', 'label')}</div>
            ` : staticStyleFallback[selEl.id] ? `
              <div class="designer-chips">
                ${staticStyleFallback[selEl.id].map(s => `<button type="button" class="mini-chip ${selEl.style === s.id ? 'active' : ''}" data-el-style="${s.id}">${td('DESIGN_STYLES', s.id, 'name', s.label)}</button>`).join('')}
              </div>
            ` : ''}
          </div>
        ` : ''}
        <div class="muted" style="font-size:0.73rem; text-align:center;">
          ${tr('dsHint', '💡 Новые стили корпуса и камер открываются с годами и исследованиями!')}
        </div>
      </div>
    `;

    const chassis = containerEl.querySelector('#ds-chassis');
    const guideV = containerEl.querySelector('#ds-guide-v');

    containerEl.querySelectorAll('.designer-el').forEach(elDom => {
      elDom.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const elId = elDom.dataset.elId;
        const targetEl = design.elements.find(x => x.id === elId);
        if (!targetEl) return;

        design.selectedId = elId;
        containerEl.querySelectorAll('.designer-el').forEach(n => n.classList.toggle('selected', n.dataset.elId === elId));

        const rect = chassis.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = targetEl.x;
        const origY = targetEl.y;

        elDom.setPointerCapture(e.pointerId);

        function onMove(mv) {
          const dxPct = ((mv.clientX - startX) / rect.width) * 100;
          const dyPct = ((mv.clientY - startY) / rect.height) * 100;
          let nx = Math.max(targetEl.w / 2 + 2, Math.min(100 - targetEl.w / 2 - 2, origX + dxPct));
          let ny = Math.max(targetEl.h / 2 + 2, Math.min(100 - targetEl.h / 2 - 2, origY + dyPct));

          if (Math.abs(nx - 50) < 3.2) {
            nx = 50;
            guideV.classList.remove('hidden');
          } else {
            guideV.classList.add('hidden');
          }

          targetEl.x = Math.round(nx * 10) / 10;
          targetEl.y = Math.round(ny * 10) / 10;
          elDom.style.left = targetEl.x + '%';
          elDom.style.top = targetEl.y + '%';
        }

        function onUp() {
          guideV.classList.add('hidden');
          elDom.removeEventListener('pointermove', onMove);
          elDom.removeEventListener('pointerup', onUp);
          elDom.removeEventListener('pointercancel', onUp);
          mountStudio(containerEl, design, onChange);
          if (onChange) onChange(design);
        }

        elDom.addEventListener('pointermove', onMove);
        elDom.addEventListener('pointerup', onUp);
        elDom.addEventListener('pointercancel', onUp);
      });
    });

    containerEl.querySelectorAll('[data-shape]').forEach(b => {
      b.addEventListener('click', () => {
        design.shape = b.dataset.shape;
        window.DevCorpAudio?.click();
        mountStudio(containerEl, design, onChange);
        if (onChange) onChange(design);
      });
    });
    containerEl.querySelectorAll('[data-theme]').forEach(b => {
      b.addEventListener('click', () => {
        design.theme = b.dataset.theme;
        window.DevCorpAudio?.click();
        mountStudio(containerEl, design, onChange);
        if (onChange) onChange(design);
      });
    });
    containerEl.querySelectorAll('[data-finish]').forEach(b => {
      b.addEventListener('click', () => {
        design.finish = b.dataset.finish;
        window.DevCorpAudio?.click();
        mountStudio(containerEl, design, onChange);
        if (onChange) onChange(design);
      });
    });
    containerEl.querySelectorAll('[data-el-style]').forEach(b => {
      b.addEventListener('click', () => {
        if (selEl) selEl.style = b.dataset.elStyle;
        window.DevCorpAudio?.click();
        mountStudio(containerEl, design, onChange);
        if (onChange) onChange(design);
      });
    });

    const downBtn = containerEl.querySelector('#ds-scale-down');
    const upBtn = containerEl.querySelector('#ds-scale-up');
    if (downBtn && selEl) {
      downBtn.addEventListener('click', () => {
        selEl.w = Math.max(10, Math.round(selEl.w * 0.88));
        selEl.h = Math.max(5, Math.round(selEl.h * 0.88));
        window.DevCorpAudio?.click();
        mountStudio(containerEl, design, onChange);
        if (onChange) onChange(design);
      });
    }
    if (upBtn && selEl) {
      upBtn.addEventListener('click', () => {
        selEl.w = Math.min(88, Math.round(selEl.w * 1.12));
        selEl.h = Math.min(55, Math.round(selEl.h * 1.12));
        window.DevCorpAudio?.click();
        mountStudio(containerEl, design, onChange);
        if (onChange) onChange(design);
      });
    }

    containerEl.querySelector('#ds-auto-align').addEventListener('click', () => {
      const n = design.elements.length;
      const ordered = [...design.elements].sort((a, b) => a.y - b.y);
      ordered.forEach((el, idx) => {
        el.x = 50;
        const marginTop = 13;
        const span = 74;
        el.y = n <= 1 ? 50 : Math.round(marginTop + (idx / (n - 1)) * span);
      });
      window.DevCorpAudio?.click();
      mountStudio(containerEl, design, onChange);
      if (onChange) onChange(design);
    });

    containerEl.querySelector('#ds-reset').addEventListener('click', () => {
      const fresh = createDefaultDesign(design.typeId, design.companyLogo, design.color, design.customLogoDataUrl);
      Object.assign(design, fresh);
      window.DevCorpAudio?.click();
      mountStudio(containerEl, design, onChange);
      if (onChange) onChange(design);
    });
  }

  return {
    createDefaultDesign,
    evaluateDesign,
    renderThumbnailSvg,
    readLogoFile,
    openColorPickerModal,
    mountStudio
  };
})();
