// Анимированный 2.5D-вид живого офиса DevCorp Tycoon на HTML5 Canvas
window.DevCorpOffice = (function () {
  const DATA = window.DEVCORP_DATA;

  let canvas = null;
  let ctx = null;
  let agents = new Map(); // id -> { x, y, targetX, targetY, state, timer, bob, facing }
  let particles = [];
  let hoveredEmpId = null;
  let hoveredEmptyDesk = -1;
  let onSelectEmployee = null;
  let onClickEmptyDesk = null;
  let cachedLogoSrc = null;
  let cachedLogoImg = null;
  let ecoMode = false;

  // Offscreen кэш статичного фона офиса для максимальной производительности (60 FPS)
  let staticCanvas = null;
  let staticKey = '';
  let ambientMotes = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 137) % 1000,
    y: 80 + ((i * 89) % 420),
    r: 1.2 + (i % 3) * 0.6,
    sp: 8 + (i % 5) * 4,
    phase: i * 0.9
  }));

  let transform = { scale: 1, offsetX: 0, offsetY: 0, worldW: 820, worldH: 500 };

  function getCachedLogo(dataUrl) {
    if (!dataUrl) return null;
    if (cachedLogoSrc !== dataUrl) {
      cachedLogoSrc = dataUrl;
      cachedLogoImg = new Image();
      cachedLogoImg.onload = () => { staticKey = ''; };
      cachedLogoImg.src = dataUrl;
    }
    return cachedLogoImg && cachedLogoImg.complete ? cachedLogoImg : null;
  }

  function init(canvasEl, callbacks = {}) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d', { alpha: false });
    onSelectEmployee = callbacks.onSelectEmployee || (() => {});
    onClickEmptyDesk = callbacks.onClickEmptyDesk || (() => {});

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') handleMouseMove(e);
    });
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('mouseleave', () => {
      hoveredEmpId = null;
      hoveredEmptyDesk = -1;
      canvas.style.cursor = 'default';
    });
  }

  function getLayout(level) {
    const info = DATA.OFFICE_LEVELS[level] || DATA.OFFICE_LEVELS[0];
    const W = info.width;
    const H = info.height;

    const desks = [];
    const cols = level === 0 ? 2 : level === 1 ? 4 : level === 2 ? 5 : 6;
    const startX = level === 0 ? 230 : 190;
    const startY = 145;
    const gapX = level >= 2 ? 148 : 155;
    const gapY = level >= 2 ? 115 : 130;

    for (let i = 0; i < info.maxStaff; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      desks.push({
        index: i,
        x: startX + c * gapX,
        y: startY + r * gapY
      });
    }

    const ceoDesk = { x: 92, y: 145 };
    const coffeeSpot = { x: W - 95, y: 120 };
    const loungeSpot = { x: W - 110, y: H - 105 };
    const boardSpot = { x: Math.round(W * 0.5), y: 82 };

    return { info, W, H, desks, ceoDesk, coffeeSpot, loungeSpot, boardSpot };
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - transform.offsetX) / transform.scale,
      y: (sy - transform.offsetY) / transform.scale
    };
  }

  function handleMouseMove(e) {
    const state = window.DevCorpSim.getState();
    if (!state) return;
    const layout = getLayout(state.officeLevel);
    const pt = screenToWorld(e.clientX, e.clientY);

    hoveredEmpId = null;
    hoveredEmptyDesk = -1;

    // Проверка наведения на сотрудника
    for (const [id, ag] of agents.entries()) {
      if (id === '__CEO__') continue;
      const dx = pt.x - ag.x;
      const dy = pt.y - (ag.y - 12);
      if (dx * dx + dy * dy < 24 * 24) {
        hoveredEmpId = id;
        canvas.style.cursor = 'pointer';
        return;
      }
    }

    // Проверка наведения на пустой стол
    const occupied = new Set(state.staff.map(s => s.deskIndex));
    for (const d of layout.desks) {
      if (occupied.has(d.index)) continue;
      if (pt.x >= d.x - 42 && pt.x <= d.x + 42 && pt.y >= d.y - 24 && pt.y <= d.y + 34) {
        hoveredEmptyDesk = d.index;
        canvas.style.cursor = 'pointer';
        return;
      }
    }

    canvas.style.cursor = 'default';
  }

  function handleClick() {
    if (hoveredEmpId) {
      window.DevCorpAudio?.click();
      onSelectEmployee(hoveredEmpId);
    } else if (hoveredEmptyDesk !== -1) {
      window.DevCorpAudio?.click();
      onClickEmptyDesk(hoveredEmptyDesk);
    }
  }

  function spawnParticle(x, y, text, color = '#60a5fa') {
    if (particles.length > 40) particles.shift();
    particles.push({
      x: x + (Math.random() * 16 - 8),
      y: y - 28,
      vy: -24 - Math.random() * 14,
      life: 1.5,
      maxLife: 1.5,
      text,
      color
    });
  }

  function syncAgents(state, layout) {
    const validIds = new Set(['__CEO__', ...state.staff.map(s => s.id)]);
    for (const id of agents.keys()) {
      if (!validIds.has(id)) agents.delete(id);
    }

    if (!agents.has('__CEO__')) {
      agents.set('__CEO__', {
        id: '__CEO__',
        x: layout.ceoDesk.x,
        y: layout.ceoDesk.y + 24,
        targetX: layout.ceoDesk.x,
        targetY: layout.ceoDesk.y + 24,
        mode: 'work',
        timer: 3 + Math.random() * 5,
        bob: 0,
        bubbleTimer: 1.2
      });
    }

    for (const emp of state.staff) {
      if (!agents.has(emp.id)) {
        const desk = layout.desks[emp.deskIndex] || layout.desks[0];
        agents.set(emp.id, {
          id: emp.id,
          x: layout.W * 0.5,
          y: layout.H - 40,
          targetX: desk.x,
          targetY: desk.y + 22,
          mode: 'work',
          timer: 4 + Math.random() * 6,
          bob: Math.random() * Math.PI * 2,
          bubbleTimer: 1 + Math.random() * 2.5
        });
      }
    }
  }

  function update(dt, state) {
    if (!state || !canvas) return;
    const layout = getLayout(state.officeLevel);
    syncAgents(state, layout);

    const speedFactor = state.speed === 0 ? 0 : state.speed === 4 ? 2.2 : state.speed === 2 ? 1.5 : 1.0;

    // Обновление агентов
    for (const [id, ag] of agents.entries()) {
      const emp = id === '__CEO__' ? null : state.staff.find(s => s.id === id);
      const desk = id === '__CEO__'
        ? layout.ceoDesk
        : (layout.desks[emp ? emp.deskIndex : 0] || layout.desks[0]);

      if (state.speed > 0) {
        ag.timer -= dt * speedFactor;
        ag.bubbleTimer -= dt * speedFactor;
      }

      // Выбор цели
      if (emp && emp.energy < 24) {
        ag.mode = 'coffee';
        ag.targetX = layout.coffeeSpot.x - 16 + (Math.random() * 10 - 5);
        ag.targetY = layout.coffeeSpot.y + 24;
      } else if (ag.timer <= 0) {
        if (ag.mode === 'work' && Math.random() < 0.22) {
          ag.mode = Math.random() < 0.55 ? 'coffee' : 'lounge';
          const spot = ag.mode === 'coffee' ? layout.coffeeSpot : layout.loungeSpot;
          ag.targetX = spot.x - 15 + (Math.random() * 24 - 12);
          ag.targetY = spot.y + 22 + (Math.random() * 12 - 6);
          ag.timer = 2.5 + Math.random() * 2.5;
        } else {
          ag.mode = 'work';
          ag.targetX = desk.x;
          ag.targetY = desk.y + 22;
          ag.timer = 5 + Math.random() * 8;
        }
      } else if (ag.mode === 'work') {
        ag.targetX = desk.x;
        ag.targetY = desk.y + 22;
      }

      // Движение
      const dx = ag.targetX - ag.x;
      const dy = ag.targetY - ag.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2) {
        const moveSpd = 95 * (state.speed === 0 ? 0.5 : speedFactor);
        const step = Math.min(dist, moveSpd * dt);
        ag.x += (dx / dist) * step;
        ag.y += (dy / dist) * step;
        ag.bob += dt * 11 * (state.speed === 0 ? 0.4 : speedFactor);
      } else {
        ag.bob = 0;
      }

      // Всплывающие частицы работы
      if (state.speed > 0 && dist <= 4 && ag.bubbleTimer <= 0) {
        const I18n = window.DevCorpI18n;
        const tr = (k, fb) => (I18n ? I18n.t(k) : fb);
        ag.bubbleTimer = 1.8 + Math.random() * 2.4;
        if (ag.mode === 'coffee') {
          spawnParticle(ag.x, ag.y, tr('bubbleEnergy', '☕ +Энергия'), '#fbbf24');
        } else if (state.activeProject) {
          const role = emp ? emp.role : 'programmer';
          const map = {
            programmer: [tr('bubbleCode', '+Код'), '#60a5fa'],
            engineer: [tr('bubbleHw', '+Железо'), '#fbbf24'],
            designer: [tr('bubbleDesign', '+Дизайн'), '#f472b6'],
            marketer: [tr('bubbleHype', '+Хайп'), '#34d399'],
            researcher: ['+RP', '#c084fc']
          };
          const [txt, col] = map[role] || [tr('bubbleWork', '+Работа'), '#60a5fa'];
          spawnParticle(ag.x, ag.y, txt, col);
        } else if (state.activeResearch) {
          spawnParticle(ag.x, ag.y, '🔬 +R&D', '#c084fc');
        } else if (Math.random() < 0.45) {
          spawnParticle(ag.x, ag.y, '💡 +RP', '#a78bfa');
        }
      }
    }

    // Обновление частиц
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawRoundedRect(x, y, w, h, r, c = ctx) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function ensureStaticLayer(state, layout) {
    const ownedKey = (state.officeItems || []).join(',');
    const langCode = window.DevCorpI18n ? window.DevCorpI18n.getLang() : 'ru';
    const key = `${langCode}|${state.officeLevel}|${state.company.name}|${state.company.color}|${state.company.logo}|${!!state.company.customLogoDataUrl}|${ownedKey}`;
    if (staticCanvas && staticKey === key) return staticCanvas;

    if (!staticCanvas) staticCanvas = document.createElement('canvas');
    staticCanvas.width = layout.W;
    staticCanvas.height = layout.H;
    const s = staticCanvas.getContext('2d');
    s.clearRect(0, 0, layout.W, layout.H);

    // 1. Пол офиса и сетка плитки
    s.fillStyle = layout.info.floorColor;
    drawRoundedRect(0, 0, layout.W, layout.H, 14, s);
    s.fill();

    s.strokeStyle = 'rgba(255,255,255,0.03)';
    s.lineWidth = 1;
    for (let gx = 40; gx < layout.W; gx += 40) {
      s.beginPath(); s.moveTo(gx, 60); s.lineTo(gx, layout.H); s.stroke();
    }
    for (let gy = 60; gy < layout.H; gy += 40) {
      s.beginPath(); s.moveTo(0, gy); s.lineTo(layout.W, gy); s.stroke();
    }

    // 2. Задняя стена и окна/ворота
    s.fillStyle = layout.info.wallColor;
    drawRoundedRect(0, 0, layout.W, 64, 14, s);
    s.fill();
    s.fillStyle = 'rgba(0,0,0,0.25)';
    s.fillRect(0, 60, layout.W, 6);

    if (state.officeLevel === 0) {
      s.fillStyle = '#334155';
      drawRoundedRect(32, 10, 140, 44, 4, s);
      s.fill();
      s.strokeStyle = '#475569';
      for (let ry = 18; ry < 50; ry += 8) {
        s.beginPath(); s.moveTo(34, ry); s.lineTo(170, ry); s.stroke();
      }
    } else {
      for (let wx = 30; wx < 220; wx += 95) {
        s.fillStyle = '#0ea5e922';
        s.strokeStyle = '#38bdf844';
        drawRoundedRect(wx, 12, 78, 38, 4, s);
        s.fill();
        s.stroke();
      }
    }

    // Вывеска компании на стене
    s.fillStyle = state.company.color;
    s.font = 'bold 18px Inter, system-ui, sans-serif';
    s.textAlign = 'center';
    const customImg = getCachedLogo(state.company.customLogoDataUrl);
    if (customImg) {
      s.drawImage(customImg, layout.W * 0.5 - 106, 12, 28, 28);
      s.fillText(state.company.name.toUpperCase(), layout.W * 0.5 + 14, 34);
    } else {
      s.fillText(`${state.company.logo} ${state.company.name.toUpperCase()}`, layout.W * 0.5, 34);
    }
    s.fillStyle = 'rgba(226,232,240,0.55)';
    s.font = '500 11px Inter, system-ui, sans-serif';
    const officeTitle = window.DevCorpI18n
      ? window.DevCorpI18n.td('OFFICE_LEVELS', state.officeLevel, 'name', layout.info.name)
      : layout.info.name;
    s.fillText(officeTitle, layout.W * 0.5, 50);

    // 3. Зона кофе-бара (статика)
    const ownedItems = new Set(state.officeItems || []);
    const cf = layout.coffeeSpot;
    s.fillStyle = ownedItems.has('espresso_pro') ? '#475569' : '#334155';
    drawRoundedRect(cf.x - 26, cf.y - 16, 52, 30, 6, s);
    s.fill();
    s.fillStyle = ownedItems.has('espresso_pro') ? '#0f172a' : '#1e293b';
    drawRoundedRect(cf.x - 16, cf.y - 14, 32, 20, 4, s);
    s.fill();
    if (ownedItems.has('espresso_pro')) {
      s.strokeStyle = '#f59e0b';
      s.lineWidth = 1.5;
      s.stroke();
    }
    s.font = '14px sans-serif';
    s.fillText('☕', cf.x, cf.y + 1);
    s.fillStyle = ownedItems.has('espresso_pro') ? '#fbbf24' : '#94a3b8';
    s.font = '600 9px Inter, sans-serif';
    const coffeeLbl = window.DevCorpI18n ? window.DevCorpI18n.t('canvasCoffee') : 'Кофе-бар';
    s.fillText(ownedItems.has('espresso_pro') ? 'Barista Pro' : coffeeLbl, cf.x, cf.y + 23);

    // 4. Зона отдыха / диван (статика)
    const lg = layout.loungeSpot;
    if (state.officeLevel === 0) {
      s.fillStyle = '#92400e';
      drawRoundedRect(lg.x - 24, lg.y - 12, 22, 18, 3, s); s.fill();
      s.fillStyle = '#b45309';
      drawRoundedRect(lg.x + 2, lg.y - 8, 18, 15, 3, s); s.fill();
    } else {
      s.fillStyle = '#3b4963';
      drawRoundedRect(lg.x - 36, lg.y - 14, 72, 26, 8, s);
      s.fill();
      s.fillStyle = '#475569';
      drawRoundedRect(lg.x - 32, lg.y - 14, 64, 10, 4, s);
      s.fill();
      s.fillStyle = '#10b981';
      s.beginPath();
      s.arc(lg.x - 46, lg.y, 9, 0, Math.PI * 2);
      s.fill();
    }

    staticKey = key;
    return staticCanvas;
  }

  function drawDesk(x, y, isOccupied, isCEO, isHovered, brandColor, time) {
    // Тень стола
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    drawRoundedRect(x - 42, y - 16, 84, 42, 8);
    ctx.fill();

    // Столешница
    ctx.fillStyle = isCEO ? '#3f3222' : isHovered ? '#334155' : '#263044';
    ctx.strokeStyle = isCEO ? '#f59e0b' : isHovered ? '#60a5fa' : '#3b4a66';
    ctx.lineWidth = isHovered || isCEO ? 2 : 1.2;
    drawRoundedRect(x - 40, y - 18, 80, 36, 7);
    ctx.fill();
    ctx.stroke();

    // Монитор
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(x - 18, y - 15, 36, 18, 3);
    ctx.fill();

    // Экран светится если занято
    if (isOccupied) {
      if (!ecoMode) {
        ctx.fillStyle = isCEO ? 'rgba(251, 191, 36, 0.12)' : 'rgba(56, 189, 248, 0.10)';
        ctx.beginPath();
        ctx.arc(x, y - 6, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = isCEO ? '#1e3a8a' : '#0f2942';
      ctx.fillRect(x - 15, y - 12, 30, 12);
      const offset = Math.floor(time * 4) % 3;
      ctx.fillStyle = isCEO ? '#fbbf24' : brandColor;
      ctx.fillRect(x - 13, y - 10 + offset * 3, 16, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 13, y - 10 + ((offset + 1) % 3) * 3, 22, 2);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x - 15, y - 12, 30, 12);
    }

    // Клавиатура
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 10, y + 6, 20, 5);

    // Стул (ниже стола)
    ctx.fillStyle = isCEO ? '#b45309' : '#334155';
    drawRoundedRect(x - 12, y + 20, 24, 14, 5);
    ctx.fill();

    if (!isOccupied) {
      ctx.fillStyle = isHovered ? '#93c5fd' : 'rgba(148,163,184,0.45)';
      ctx.font = '600 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      const freeTxt = window.DevCorpI18n ? window.DevCorpI18n.t('canvasFree') : 'Свободно';
      const hireTxt = window.DevCorpI18n ? window.DevCorpI18n.t('canvasHireHere') : '+ Нанять сюда';
      ctx.fillText(isHovered ? hireTxt : freeTxt, x, y + 46);
    }
  }

  function drawCharacter(ag, info, isHovered, isCEO) {
    const bobOffset = Math.abs(Math.sin(ag.bob)) * 3.5;
    const cx = ag.x;
    const cy = ag.y - bobOffset;

    // Тень
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(ag.x, ag.y + 8, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Выделение при наведении
    if (isHovered) {
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy - 8, 22, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Тело (рубашка)
    ctx.fillStyle = info.shirt;
    drawRoundedRect(cx - 10, cy - 11, 20, 18, 6);
    ctx.fill();

    // Голова
    ctx.fillStyle = info.skin;
    ctx.beginPath();
    ctx.arc(cx, cy - 19, 10, 0, Math.PI * 2);
    ctx.fill();

    // Причёска
    ctx.fillStyle = info.hair;
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 10, Math.PI, Math.PI * 2);
    ctx.fill();

    // Глаза / очки
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 4, cy - 20, 2, 2);
    ctx.fillRect(cx + 2, cy - 20, 2, 2);
    if (info.glasses) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 6, cy - 21.5, 5, 4);
      ctx.strokeRect(cx + 1, cy - 21.5, 5, 4);
    }

    // Корона/бейдж CEO
    if (isCEO) {
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👑', cx, cy - 32);
    }

    // Имя под персонажем
    ctx.font = '600 10.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    const label = isCEO ? `CEO ${info.label}` : info.label;
    const tw = ctx.measureText(label).width + 10;
    ctx.fillStyle = isHovered ? 'rgba(37, 99, 235, 0.92)' : 'rgba(15, 23, 42, 0.78)';
    drawRoundedRect(cx - tw / 2, ag.y + 11, tw, 15, 4);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(label, cx, ag.y + 22);
  }

  function render(state, timeSec) {
    if (!canvas || !ctx || !state) return;

    const parent = canvas.parentElement;
    const dpr = ecoMode ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const cw = parent.clientWidth;
    const ch = parent.clientHeight;
    if (cw <= 0 || ch <= 0) return;

    if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#090e1a';
    ctx.fillRect(0, 0, cw, ch);

    const layout = getLayout(state.officeLevel);
    const pad = 16;
    const scale = Math.min((cw - pad * 2) / layout.W, (ch - pad * 2) / layout.H);
    const offsetX = (cw - layout.W * scale) / 2;
    const offsetY = (ch - layout.H * scale) / 2;
    transform = { scale, offsetX, offsetY, worldW: layout.W, worldH: layout.H };

    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Отрисовка кэшированного статичного слоя одним вызовом!
    const bgLayer = ensureStaticLayer(state, layout);
    ctx.drawImage(bgLayer, 0, 0);

    const ownedItems = new Set(state.officeItems || []);

    // Пар над кофемашиной (анимация)
    if (!ecoMode) {
      const cf = layout.coffeeSpot;
      for (let i = 0; i < 3; i++) {
        const phase = (timeSec * 0.9 + i * 0.33) % 1;
        const sx = cf.x - 6 + i * 6 + Math.sin(timeSec * 3 + i) * 2;
        const sy = cf.y - 16 - phase * 16;
        ctx.fillStyle = `rgba(226, 232, 240, ${(1 - phase) * 0.38})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 + phase * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Стол для пинг-понга
    if (ownedItems.has('pingpong')) {
      const px = layout.W - 96;
      const py = Math.round(layout.H * 0.52);
      ctx.fillStyle = '#065f46';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      drawRoundedRect(px - 32, py - 20, 64, 40, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py - 20); ctx.lineTo(px, py + 20); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(px + Math.sin(timeSec * 5) * 20, py + Math.cos(timeSec * 3) * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3D-принтер прототипов
    if (ownedItems.has('printer_3d')) {
      const prX = 36;
      const prY = 230;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      drawRoundedRect(prX, prY, 34, 34, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(prX + 8 + Math.sin(timeSec * 4) * 6, prY + 14, 10, 3);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 8.5px Inter, sans-serif';
      ctx.fillText('3D', prX + 17, prY + 45);
    }

    // Серверный кластер GPU (или стандартная стойка со 2-го уровня)
    if (state.officeLevel >= 2 || ownedItems.has('server_rack')) {
      const hasGpu = ownedItems.has('server_rack');
      ctx.fillStyle = '#0f172a';
      drawRoundedRect(28, layout.H - 110, 34, 76, 5);
      ctx.fill();
      ctx.strokeStyle = hasGpu ? '#06b6d4' : '#334155';
      ctx.lineWidth = hasGpu ? 1.8 : 1;
      ctx.stroke();
      for (let sy = layout.H - 100; sy < layout.H - 42; sy += 14) {
        ctx.fillStyle = Math.sin(timeSec * 6 + sy) > 0 ? (hasGpu ? '#22d3ee' : '#22c55e') : '#3b82f6';
        ctx.fillRect(36, sy, 5, 4);
        ctx.fillStyle = '#334155';
        ctx.fillRect(44, sy, 12, 4);
      }
    }

    // Панорамный аквариум
    if (ownedItems.has('aquarium')) {
      const aqX = layout.W * 0.5 - 55;
      const aqY = layout.H - 44;
      ctx.fillStyle = '#0c4a6e';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      drawRoundedRect(aqX, aqY, 110, 26, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(aqX + 55 + Math.sin(timeSec * 1.8) * 35, aqY + 13, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(aqX + 55 - Math.cos(timeSec * 1.4) * 32, aqY + 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Робо-собака талисман
    if (ownedItems.has('robodog')) {
      const rx = 115 + Math.sin(timeSec * 1.2) * 35;
      const ry = layout.H - 60 + Math.cos(timeSec * 0.9) * 14;
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🐕', rx, ry);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(rx + 6, ry - 12, 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // 5. Стол CEO
    drawDesk(layout.ceoDesk.x, layout.ceoDesk.y, true, true, false, state.company.color, timeSec);

    // 6. Столы сотрудников
    const deskMap = new Map();
    for (const emp of state.staff) deskMap.set(emp.deskIndex, emp);

    for (const d of layout.desks) {
      const emp = deskMap.get(d.index);
      const occupied = !!emp;
      drawDesk(d.x, d.y, occupied, false, hoveredEmptyDesk === d.index, state.company.color, timeSec);
    }

    // 7. Сортируем персонажей по Y для правильной глубины
    const drawList = [];
    for (const [id, ag] of agents.entries()) {
      if (id === '__CEO__') {
        drawList.push({
          ag,
          isCEO: true,
          isHovered: false,
          info: {
            skin: '#f5cba7',
            hair: '#1f2937',
            shirt: state.company.color,
            glasses: true,
            label: state.company.ceo
          }
        });
      } else {
        const emp = state.staff.find(s => s.id === id);
        if (emp) {
          drawList.push({
            ag,
            isCEO: false,
            isHovered: hoveredEmpId === emp.id,
            info: {
              ...emp.avatar,
              label: emp.name.split(' ')[0]
            }
          });
        }
      }
    }
    drawList.sort((a, b) => a.ag.y - b.ag.y);

    for (const item of drawList) {
      drawCharacter(item.ag, item.info, item.isHovered, item.isCEO);
    }

    // 8. Голограмма активного проекта над столом CEO и фоновые частицы
    if (!ecoMode && state.activeProject) {
      const holoY = layout.ceoDesk.y - 28 + Math.sin(timeSec * 3) * 3;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.beginPath();
      ctx.arc(layout.ceoDesk.x, holoY, 12, 0, Math.PI * 2);
      ctx.fill();
      const ptIcon = DATA.PRODUCT_TYPES[state.activeProject.typeId]?.icon || '✨';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ptIcon, layout.ceoDesk.x, holoY + 4);
    }

    if (!ecoMode) {
      ctx.fillStyle = 'rgba(96, 165, 250, 0.18)';
      for (const m of ambientMotes) {
        const mx = (m.x + timeSec * m.sp) % layout.W;
        const my = m.y + Math.sin(timeSec * 1.4 + m.phase) * 8;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Всплывающие частицы
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
    }

    // Подсказка внизу канваса
    ctx.fillStyle = 'rgba(148,163,184,0.6)';
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    const hintTxt = window.DevCorpI18n
      ? window.DevCorpI18n.t('canvasHint')
      : 'Кликните по сотруднику для управления или по пустому столу для найма';
    ctx.fillText(hintTxt, 18, layout.H - 14);

    ctx.restore();
  }

  return {
    init,
    update,
    render,
    setEcoMode(val) { ecoMode = !!val; },
    isEcoMode() { return ecoMode; }
  };
})();
