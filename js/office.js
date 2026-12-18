// Чёткий 2.5D-вид расширенного офиса DevCorp Tycoon на HTML5 Canvas (HiDPI, зум/панорама, без блюра)
window.DevCorpOffice = (function () {
  const DATA = window.DEVCORP_DATA;

  let canvas = null;
  let ctx = null;
  let agents = new Map();
  let particles = [];
  let confetti = [];
  let hoveredEmpId = null;
  let hoveredEmptyDesk = -1;
  let onSelectEmployee = null;
  let onClickEmptyDesk = null;
  let onZoomChange = null;
  let cachedLogoSrc = null;
  let cachedLogoImg = null;
  let ecoMode = false;
  let lowPerfMode = false;
  let animationsEnabled = true;
  let dirtyFrame = true;
  let lastClickTime = 0;
  const isTouchEnv = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const staffById = new Map();
  const drawListCache = [];
  let cachedOwnedKey = '';
  let cachedOwnedSet = new Set();
  let cachedHintLang = '';
  let cachedHintTxt = '';

  // Камера: зум и панорама
  let userZoom = 1.0;
  let panX = 0;
  let panY = 0;
  let activePointers = new Map();
  let pinchStartDist = 0;
  let pinchStartZoom = 1.0;
  let dragStart = null;
  let movedSinceDown = false;
  let lastOrientationPortrait = null;

  // Offscreen-кэши высокого разрешения (без мыла на телефонах и при зуме)
  let staticCanvas = null;
  let staticKey = '';
  const labelWidthCache = new Map();
  const emojiSpriteCache = new Map();

  let ambientMotes = Array.from({ length: 14 }, (_, i) => ({
    x: (i * 151) % 1000,
    y: 80 + ((i * 89) % 420),
    r: 1.4 + (i % 3) * 0.5,
    sp: 8 + (i % 5) * 4,
    phase: i * 0.9
  }));

  let transform = { scale: 1, offsetX: 0, offsetY: 0, worldW: 900, worldH: 580 };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function getOwnedSet(state) {
    const items = state.officeItems || [];
    const key = items.length ? items.join(',') : '';
    if (key !== cachedOwnedKey) {
      cachedOwnedKey = key;
      cachedOwnedSet = new Set(items);
    }
    return cachedOwnedSet;
  }

  function syncStaffMap(state) {
    staffById.clear();
    const staff = state.staff || [];
    for (let i = 0; i < staff.length; i++) {
      staffById.set(staff[i].id, staff[i]);
    }
    return staffById;
  }

  function isPortraitViewport() {
    if (!canvas || !canvas.parentElement) return false;
    const cw = canvas.parentElement.clientWidth;
    const ch = canvas.parentElement.clientHeight;
    return cw > 0 && ch > 0 && cw < ch * 1.15;
  }

  function notifyZoom() {
    dirtyFrame = true;
    if (onZoomChange) onZoomChange(userZoom);
  }

  function clampPan(cw, ch, layout) {
    const baseScale = Math.min((cw - 16) / layout.W, (ch - 16) / layout.H);
    const effScale = baseScale * userZoom;
    const worldScreenW = layout.W * effScale;
    const worldScreenH = layout.H * effScale;
    const maxPanX = Math.max(0, (worldScreenW - cw) * 0.5 + 48);
    const maxPanY = Math.max(0, (worldScreenH - ch) * 0.5 + 48);
    panX = clamp(panX, -maxPanX, maxPanX);
    panY = clamp(panY, -maxPanY, maxPanY);
  }

  function setZoom(nextZoom) {
    userZoom = clamp(Number(nextZoom) || 1, 1.0, 2.35);
    if (userZoom <= 1.02) {
      userZoom = 1.0;
      panX = 0;
      panY = 0;
    } else if (canvas && canvas.parentElement) {
      const state = window.DevCorpSim?.getState();
      if (state) {
        const layout = getLayout(state.officeLevel, isPortraitViewport());
        clampPan(canvas.parentElement.clientWidth, canvas.parentElement.clientHeight, layout);
      }
    }
    notifyZoom();
  }

  function zoomBy(delta) {
    setZoom(userZoom + delta);
  }

  function resetView() {
    userZoom = 1.0;
    panX = 0;
    panY = 0;
    notifyZoom();
  }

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

  function getEmojiSprite(emoji, px = 22) {
    const key = `${emoji}|${px}`;
    let spr = emojiSpriteCache.get(key);
    if (!spr) {
      const sprScale = 2.5;
      const logical = px + 8;
      const c = document.createElement('canvas');
      c.width = Math.round(logical * sprScale);
      c.height = Math.round(logical * sprScale);
      const sc = c.getContext('2d');
      sc.scale(sprScale, sprScale);
      sc.font = `${px}px sans-serif`;
      sc.textAlign = 'center';
      sc.textBaseline = 'middle';
      sc.fillText(emoji, logical / 2, logical / 2 + 1);
      spr = { canvas: c, size: logical };
      emojiSpriteCache.set(key, spr);
    }
    return spr;
  }

  function init(canvasEl, callbacks = {}) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d', { alpha: false });
    onSelectEmployee = callbacks.onSelectEmployee || (() => {});
    onClickEmptyDesk = callbacks.onClickEmptyDesk || (() => {});
    onZoomChange = callbacks.onZoomChange || null;

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('pointerdown', (e) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const pts = [...activePointers.values()];
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        pinchStartZoom = userZoom;
        movedSinceDown = true;
      } else if (activePointers.size === 1) {
        movedSinceDown = false;
        dragStart = { x: e.clientX, y: e.clientY, panX, panY };
        if (e.pointerType === 'touch') hitTestAt(e.clientX, e.clientY, true);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const pts = [...activePointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (pinchStartDist > 12) {
          setZoom(pinchStartZoom * (dist / pinchStartDist));
          movedSinceDown = true;
        }
      } else if (activePointers.size === 1 && dragStart && userZoom > 1.02) {
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        if (Math.hypot(dx, dy) > 6) {
          movedSinceDown = true;
          panX = dragStart.panX + dx;
          panY = dragStart.panY + dy;
          const st = window.DevCorpSim?.getState();
          if (st && canvas.parentElement) {
            clampPan(canvas.parentElement.clientWidth, canvas.parentElement.clientHeight, getLayout(st.officeLevel, isPortraitViewport()));
          }
          dirtyFrame = true;
        }
      }
    });

    const clearPointer = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) pinchStartDist = 0;
      if (activePointers.size === 0) dragStart = null;
    };
    canvas.addEventListener('pointerup', clearPointer);
    canvas.addEventListener('pointercancel', clearPointer);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 0.18 : -0.18);
    }, { passive: false });

    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('mouseleave', () => {
      hoveredEmpId = null;
      hoveredEmptyDesk = -1;
      canvas.style.cursor = 'default';
    });
  }

  function getLayout(level, portrait = isPortraitViewport()) {
    const info = DATA.OFFICE_LEVELS[level] || DATA.OFFICE_LEVELS[0];
    const desks = [];

    if (portrait) {
      const specs = [
        { W: 500, H: 760, cols: 2, startX: 155, gapX: 190, startY: 268, gapY: 138 },
        { W: 580, H: 860, cols: 3, startX: 126, gapX: 164, startY: 262, gapY: 128 },
        { W: 640, H: 940, cols: 4, startX: 115, gapX: 136, startY: 256, gapY: 134 },
        { W: 720, H: 1020, cols: 4, startX: 128, gapX: 154, startY: 244, gapY: 114 },
        { W: 780, H: 1080, cols: 4, startX: 138, gapX: 168, startY: 232, gapY: 94 }
      ];
      const sp = specs[level] || specs[specs.length - 1];
      const { W, H, cols, startX, gapX, startY, gapY } = sp;

      for (let i = 0; i < info.maxStaff; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        desks.push({ index: i, x: startX + c * gapX, y: startY + r * gapY });
      }

      const botY = H - 56;
      return {
        info, W, H, portrait: true, cols, desks,
        ceoDesk: { x: 96, y: 134 },
        boardSpot: { x: Math.round(W * 0.5), y: 126 },
        coffeeSpot: { x: W - 82, y: 134 },
        workbenchSpot: { x: 100, y: botY },
        printerSpot: { x: Math.round(W * 0.34), y: botY },
        pingpongSpot: { x: Math.round(W * 0.56), y: botY },
        loungeSpot: { x: W - 86, y: botY },
        serverSpot: { x: Math.round(W * 0.69), y: 134 },
        aquariumSpot: { x: Math.round(W * 0.33), y: 134 },
        vrSpot: { x: Math.round(W * 0.76), y: botY },
        quantumSpot: { x: Math.round(W * 0.50), y: 146 },
        robodogHome: { x: Math.round(W * 0.44), y: botY - 10 }
      };
    }

    // Альбомная раскладка для десктопа / планшета (равномерное заполнение без пустых полос)
    const specs = [
      { W: 900, H: 560, cols: 3, startX: 300, gapX: 165, startY: 168, gapY: 145 },
      { W: 1040, H: 620, cols: 5, startX: 255, gapX: 148, startY: 170, gapY: 145 },
      { W: 1180, H: 700, cols: 4, startX: 270, gapX: 175, startY: 165, gapY: 126 },
      { W: 1320, H: 780, cols: 6, startX: 255, gapX: 152, startY: 170, gapY: 134 },
      { W: 1460, H: 860, cols: 8, startX: 240, gapX: 136, startY: 170, gapY: 140 }
    ];
    const sp = specs[level] || specs[specs.length - 1];
    const { W, H, cols, startX, gapX, startY, gapY } = sp;

    for (let i = 0; i < info.maxStaff; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const aisleExtra = level === 4 && c >= 4 ? 42 : 0;
      desks.push({ index: i, x: startX + c * gapX + aisleExtra, y: startY + r * gapY });
    }

    return {
      info, W, H, portrait: false, cols, desks,
      ceoDesk: { x: 108, y: 165 },
      boardSpot: { x: Math.round(W * 0.52), y: 90 },
      coffeeSpot: { x: W - 90, y: 145 },
      workbenchSpot: { x: 108, y: 315 },
      printerSpot: { x: 108, y: 425 },
      pingpongSpot: { x: W - 95, y: Math.round(H * 0.52) },
      loungeSpot: { x: W - 108, y: H - 82 },
      serverSpot: { x: 64, y: H - 108 },
      aquariumSpot: { x: Math.round(W * 0.5), y: H - 64 },
      vrSpot: { x: Math.round(W * 0.30), y: H - 72 },
      quantumSpot: { x: Math.round(W * 0.72), y: H - 74 },
      robodogHome: { x: Math.round(W * 0.40), y: H - 72 }
    };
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

  function hitTestAt(clientX, clientY, isTouch = false) {
    const state = window.DevCorpSim?.getState();
    if (!state) return;
    const layout = getLayout(state.officeLevel, isPortraitViewport());
    const pt = screenToWorld(clientX, clientY);
    const hitR = isTouch ? 36 : 26;

    const prevEmp = hoveredEmpId;
    const prevDesk = hoveredEmptyDesk;
    hoveredEmpId = null;
    hoveredEmptyDesk = -1;

    for (const [id, ag] of agents.entries()) {
      if (id === '__CEO__') continue;
      const dx = pt.x - ag.x;
      const dy = pt.y - (ag.y - 10);
      if (dx * dx + dy * dy < hitR * hitR) {
        hoveredEmpId = id;
        if (hoveredEmpId !== prevEmp || hoveredEmptyDesk !== prevDesk) dirtyFrame = true;
        canvas.style.cursor = 'pointer';
        return;
      }
    }

    const occupied = new Set(state.staff.map(s => s.deskIndex));
    const padX = isTouch ? 50 : 44;
    const padYTop = isTouch ? 30 : 24;
    const padYBot = isTouch ? 46 : 36;
    for (const d of layout.desks) {
      if (occupied.has(d.index)) continue;
      if (pt.x >= d.x - padX && pt.x <= d.x + padX && pt.y >= d.y - padYTop && pt.y <= d.y + padYBot) {
        hoveredEmptyDesk = d.index;
        if (hoveredEmpId !== prevEmp || hoveredEmptyDesk !== prevDesk) dirtyFrame = true;
        canvas.style.cursor = 'pointer';
        return;
      }
    }

    if (hoveredEmpId !== prevEmp || hoveredEmptyDesk !== prevDesk) dirtyFrame = true;
    canvas.style.cursor = userZoom > 1.02 ? 'grab' : 'default';
  }

  function handleMouseMove(e) {
    if (activePointers.size === 0) hitTestAt(e.clientX, e.clientY, false);
  }

  function handleClick(e) {
    if (movedSinceDown) {
      movedSinceDown = false;
      return;
    }
    const now = performance.now();
    if (now - lastClickTime < 120) return;
    lastClickTime = now;

    hitTestAt(e.clientX, e.clientY, e.pointerType === 'touch' || ('ontouchstart' in window));

    if (hoveredEmpId) {
      window.DevCorpAudio?.click();
      onSelectEmployee(hoveredEmpId);
    } else if (hoveredEmptyDesk !== -1) {
      window.DevCorpAudio?.click();
      onClickEmptyDesk(hoveredEmptyDesk);
    }
  }

  function spawnParticle(x, y, text, color = '#60a5fa') {
    if (!animationsEnabled) return;
    if (particles.length > 30) particles.shift();
    particles.push({
      x: x + (Math.random() * 14 - 7),
      y: y - 28,
      vy: -24 - Math.random() * 12,
      life: 1.4,
      maxLife: 1.4,
      text,
      color
    });
  }

  function triggerCelebration(accentColor = '#38bdf8') {
    if (!animationsEnabled || ecoMode || !canvas) return;
    const st = window.DevCorpSim?.getState();
    const layout = getLayout(st ? st.officeLevel : 0, isPortraitViewport());
    const cols = [accentColor, '#34d399', '#fbbf24', '#f472b6', '#a78bfa'];
    const cx = layout.W * 0.5;
    const cy = layout.H * 0.42;
    for (let i = 0; i < 28; i++) {
      const ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.25;
      const spd = 70 + Math.random() * 130;
      confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 3 + Math.random() * 3.5,
        col: cols[i % cols.length],
        life: 1.3 + Math.random() * 0.5,
        maxLife: 1.6
      });
    }
    if (confetti.length > 75) confetti.splice(0, confetti.length - 75);
  }

  function syncAgents(state, layout) {
    const validIds = new Set(['__CEO__', ...state.staff.map(s => s.id)]);
    for (const id of agents.keys()) {
      if (!validIds.has(id)) agents.delete(id);
    }

    const layoutChanged = lastOrientationPortrait !== layout.portrait;
    if (layoutChanged) lastOrientationPortrait = layout.portrait;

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
    } else if (layoutChanged) {
      const ceo = agents.get('__CEO__');
      ceo.targetX = layout.ceoDesk.x;
      ceo.targetY = layout.ceoDesk.y + 24;
      ceo.x = ceo.targetX;
      ceo.y = ceo.targetY;
    }

    for (const emp of state.staff) {
      const desk = layout.desks[emp.deskIndex] || layout.desks[emp.deskIndex % layout.desks.length] || layout.desks[0];
      if (!agents.has(emp.id)) {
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
      } else if (layoutChanged && state.speed === 0) {
        const ag = agents.get(emp.id);
        ag.targetX = desk.x;
        ag.targetY = desk.y + 22;
        ag.x = ag.targetX;
        ag.y = ag.targetY;
      }
    }
  }

  function update(dt, state) {
    if (!state || !canvas) return;
    const layout = getLayout(state.officeLevel, isPortraitViewport());
    syncAgents(state, layout);
    syncStaffMap(state);

    const speedFactor = state.speed === 0 ? 0 : state.speed === 4 ? 2.2 : state.speed === 2 ? 1.5 : 1.0;

    for (const [id, ag] of agents.entries()) {
      const emp = id === '__CEO__' ? null : staffById.get(id);
      const deskIdx = emp ? emp.deskIndex : 0;
      const desk = id === '__CEO__'
        ? layout.ceoDesk
        : (layout.desks[deskIdx] || layout.desks[deskIdx % layout.desks.length] || layout.desks[0]);

      if (state.speed > 0) {
        ag.timer -= dt * speedFactor;
        ag.bubbleTimer -= dt * speedFactor;
      }

      if (emp && emp.energy < 24) {
        ag.mode = 'coffee';
        ag.targetX = layout.coffeeSpot.x - 14 + (Math.random() * 10 - 5);
        ag.targetY = layout.coffeeSpot.y + 24;
      } else if (ag.timer <= 0) {
        if (ag.mode === 'work' && Math.random() < 0.22) {
          ag.mode = Math.random() < 0.55 ? 'coffee' : 'lounge';
          const spot = ag.mode === 'coffee' ? layout.coffeeSpot : layout.loungeSpot;
          ag.targetX = spot.x - 14 + (Math.random() * 22 - 11);
          ag.targetY = spot.y + 20 + (Math.random() * 10 - 5);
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

      const dx = ag.targetX - ag.x;
      const dy = ag.targetY - ag.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2) {
        if (!animationsEnabled) {
          ag.x = ag.targetX;
          ag.y = ag.targetY;
          ag.bob = 0;
        } else {
          const moveSpd = 95 * (state.speed === 0 ? 0.5 : speedFactor);
          const step = Math.min(dist, moveSpd * dt);
          ag.x += (dx / dist) * step;
          ag.y += (dy / dist) * step;
          ag.bob += dt * 11 * (state.speed === 0 ? 0.4 : speedFactor);
        }
      } else {
        ag.bob = 0;
      }

      if (animationsEnabled && state.speed > 0 && dist <= 4 && ag.bubbleTimer <= 0) {
        const I18n = window.DevCorpI18n;
        const tr = (k, fb) => (I18n ? I18n.t(k) : fb);
        ag.bubbleTimer = 2.0 + Math.random() * 2.6;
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
        } else if (Math.random() < 0.4) {
          spawnParticle(ag.x, ag.y, '💡 +RP', '#a78bfa');
        }
      }
    }

    if (!animationsEnabled) {
      particles.length = 0;
      confetti.length = 0;
      return;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 210 * dt;
      c.life -= dt;
      if (c.life <= 0) confetti.splice(i, 1);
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

  function drawPlant(s, x, y, scale = 1) {
    s.fillStyle = '#7c2d12';
    drawRoundedRect(x - 8 * scale, y - 6 * scale, 16 * scale, 12 * scale, 3 * scale, s);
    s.fill();
    s.fillStyle = '#15803d';
    s.beginPath();
    s.arc(x - 5 * scale, y - 10 * scale, 7 * scale, 0, Math.PI * 2);
    s.arc(x + 5 * scale, y - 10 * scale, 7 * scale, 0, Math.PI * 2);
    s.fill();
    s.fillStyle = '#22c55e';
    s.beginPath();
    s.arc(x, y - 14 * scale, 7.5 * scale, 0, Math.PI * 2);
    s.fill();
  }

  function drawStaticDesk(s, x, y, isCEO, isHovered, isOccupied, compactLabels = false) {
    s.fillStyle = 'rgba(0,0,0,0.38)';
    drawRoundedRect(x - 45, y - 16, 90, 44, 9, s);
    s.fill();

    s.fillStyle = isCEO ? '#3f301e' : isHovered ? '#334155' : '#26334a';
    s.strokeStyle = isCEO ? '#f59e0b' : isHovered ? '#60a5fa' : '#475a7d';
    s.lineWidth = isHovered || isCEO ? 2.2 : 1.4;
    drawRoundedRect(x - 43, y - 19, 86, 38, 8, s);
    s.fill();
    s.stroke();

    // Монитор
    s.fillStyle = '#0f172a';
    drawRoundedRect(x - 20, y - 16, 40, 19, 4, s);
    s.fill();
    s.fillStyle = isOccupied ? (isCEO ? '#1d4ed8' : '#0f3052') : '#1e293b';
    s.fillRect(x - 16, y - 13, 32, 13);

    // Клавиатура
    s.fillStyle = '#64748b';
    s.fillRect(x - 12, y + 6, 24, 5);

    // Стул
    s.fillStyle = isCEO ? '#b45309' : '#334155';
    drawRoundedRect(x - 13, y + 21, 26, 14, 5, s);
    s.fill();

    if (!isOccupied) {
      const freeTxt = window.DevCorpI18n ? window.DevCorpI18n.t('canvasFree') : 'Свободно';
      const hireTxt = window.DevCorpI18n ? window.DevCorpI18n.t('canvasHireHere') : '+ Нанять';
      const lbl = isHovered ? hireTxt : freeTxt;
      const fontPx = compactLabels ? 11.5 : 10.5;
      s.font = `700 ${fontPx}px Inter, system-ui, sans-serif`;
      s.textAlign = 'center';
      const bw = s.measureText(lbl).width + 14;
      s.fillStyle = isHovered ? 'rgba(37, 99, 235, 0.92)' : 'rgba(15, 23, 42, 0.78)';
      drawRoundedRect(x - bw / 2, y + 38, bw, 17, 5, s);
      s.fill();
      s.strokeStyle = isHovered ? '#93c5fd' : 'rgba(100, 116, 139, 0.45)';
      s.lineWidth = 1;
      s.stroke();
      s.fillStyle = isHovered ? '#ffffff' : '#cbd5e1';
      s.fillText(lbl, x, y + 50);
    }
  }

  function ensureStaticLayer(state, layout) {
    const ownedKey = (state.officeItems || []).join(',');
    const occKey = state.staff.map(s => s.deskIndex).sort((a, b) => a - b).join(',');
    const langCode = window.DevCorpI18n ? window.DevCorpI18n.getLang() : 'ru';
    const staticScale = ecoMode ? 1.0 : (lowPerfMode ? 1.35 : 2.0);
    const key = `${staticScale}|${layout.portrait ? 'P' : 'L'}|${langCode}|${state.officeLevel}|${state.company.name}|${state.company.color}|${state.company.logo}|${!!state.company.customLogoDataUrl}|${ownedKey}|${occKey}|${hoveredEmptyDesk}`;
    if (staticCanvas && staticKey === key) return staticCanvas;

    if (!staticCanvas) staticCanvas = document.createElement('canvas');
    staticCanvas.width = Math.round(layout.W * staticScale);
    staticCanvas.height = Math.round(layout.H * staticScale);
    const s = staticCanvas.getContext('2d');
    s.setTransform(staticScale, 0, 0, staticScale, 0, 0);
    s.clearRect(0, 0, layout.W, layout.H);
    s.imageSmoothingEnabled = true;
    s.imageSmoothingQuality = ecoMode || lowPerfMode ? 'low' : 'medium';

    // 1. Пол с чёткой architectural-сеткой
    s.fillStyle = layout.info.floorColor;
    drawRoundedRect(0, 0, layout.W, layout.H, 16, s);
    s.fill();
    s.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    s.lineWidth = 1.5;
    s.stroke();

    s.strokeStyle = 'rgba(255,255,255,0.038)';
    s.lineWidth = 1;
    for (let gx = 40; gx < layout.W; gx += 40) {
      s.beginPath(); s.moveTo(gx, 66); s.lineTo(gx, layout.H - 4); s.stroke();
    }
    for (let gy = 66; gy < layout.H; gy += 40) {
      s.beginPath(); s.moveTo(4, gy); s.lineTo(layout.W - 4, gy); s.stroke();
    }

    // Ковровая дорожка / зона рабочих мест
    const minDx = Math.min(...layout.desks.map(d => d.x)) - 58;
    const maxDx = Math.max(...layout.desks.map(d => d.x)) + 58;
    const minDy = Math.min(...layout.desks.map(d => d.y)) - 30;
    const maxDy = Math.max(...layout.desks.map(d => d.y)) + 58;
    s.fillStyle = 'rgba(30, 41, 59, 0.42)';
    s.strokeStyle = 'rgba(71, 85, 105, 0.35)';
    s.lineWidth = 1.2;
    drawRoundedRect(minDx, minDy, maxDx - minDx, maxDy - minDy, 14, s);
    s.fill();
    s.stroke();

    // Ковёр CEO
    s.fillStyle = state.company.color + '22';
    s.strokeStyle = state.company.color + '55';
    s.lineWidth = 1.5;
    drawRoundedRect(layout.ceoDesk.x - 58, layout.ceoDesk.y - 32, 116, 94, 12, s);
    s.fill();
    s.stroke();

    // 2. Задняя стена + ворота / окна
    s.fillStyle = layout.info.wallColor;
    drawRoundedRect(0, 0, layout.W, 66, 14, s);
    s.fill();
    s.fillStyle = 'rgba(0,0,0,0.32)';
    s.fillRect(0, 62, layout.W, 6);

    if (state.officeLevel === 0) {
      // Ворота гаража
      s.fillStyle = '#334155';
      drawRoundedRect(24, 10, 128, 46, 5, s);
      s.fill();
      s.strokeStyle = '#475569';
      s.lineWidth = 1.2;
      for (let ry = 18; ry < 52; ry += 8) {
        s.beginPath(); s.moveTo(26, ry); s.lineTo(150, ry); s.stroke();
      }
      // Доска идей справа на стене
      s.fillStyle = '#e2e8f0';
      drawRoundedRect(layout.W - 142, 12, 114, 42, 4, s);
      s.fill();
      s.strokeStyle = '#64748b';
      s.lineWidth = 2;
      s.stroke();
      s.fillStyle = '#3b82f6'; s.fillRect(layout.W - 130, 20, 32, 4);
      s.fillStyle = '#f59e0b'; s.fillRect(layout.W - 92, 20, 24, 12);
      s.fillStyle = '#10b981'; s.fillRect(layout.W - 130, 30, 48, 4);
      s.fillStyle = '#ec4899'; s.fillRect(layout.W - 60, 20, 22, 16);
    } else {
      const winCount = layout.portrait ? 2 : 3;
      for (let wi = 0; wi < winCount; wi++) {
        const wx = 26 + wi * 92;
        s.fillStyle = 'rgba(56, 189, 248, 0.16)';
        s.strokeStyle = 'rgba(56, 189, 248, 0.42)';
        s.lineWidth = 1.2;
        drawRoundedRect(wx, 12, 76, 38, 4, s);
        s.fill();
        s.stroke();
        s.fillStyle = 'rgba(56, 189, 248, 0.04)';
        s.beginPath();
        s.moveTo(wx, 68);
        s.lineTo(wx + 76, 68);
        s.lineTo(wx + 90, 152);
        s.lineTo(wx - 14, 152);
        s.closePath();
        s.fill();
      }
      // Офисные растения по бокам стены
      drawPlant(s, layout.W - 34, 72, 1);
    }

    // Вывеска компании
    s.fillStyle = state.company.color;
    s.font = 'bold 18px Inter, system-ui, sans-serif';
    s.textAlign = 'center';
    const customImg = getCachedLogo(state.company.customLogoDataUrl);
    if (customImg) {
      s.drawImage(customImg, layout.W * 0.5 - 102, 11, 28, 28);
      s.fillText(state.company.name.toUpperCase(), layout.W * 0.5 + 14, 33);
    } else {
      s.fillText(`${state.company.logo} ${state.company.name.toUpperCase()}`, layout.W * 0.5, 33);
    }
    s.fillStyle = '#cbd5e1';
    s.font = '700 11.5px Inter, system-ui, sans-serif';
    const officeTitle = window.DevCorpI18n
      ? window.DevCorpI18n.td('OFFICE_LEVELS', state.officeLevel, 'name', layout.info.name)
      : layout.info.name;
    s.fillText(officeTitle, layout.W * 0.5, 51);

    // 3. Зона кофе-бара
    const ownedItems = new Set(state.officeItems || []);
    const cf = layout.coffeeSpot;
    s.fillStyle = ownedItems.has('espresso_pro') ? '#475569' : '#334155';
    drawRoundedRect(cf.x - 28, cf.y - 16, 56, 32, 7, s);
    s.fill();
    s.fillStyle = ownedItems.has('espresso_pro') ? '#0f172a' : '#1e293b';
    drawRoundedRect(cf.x - 17, cf.y - 14, 34, 21, 5, s);
    s.fill();
    if (ownedItems.has('espresso_pro')) {
      s.strokeStyle = '#f59e0b';
      s.lineWidth = 1.6;
      s.stroke();
    }
    s.font = '14px sans-serif';
    s.fillText('☕', cf.x, cf.y + 2);
    s.fillStyle = ownedItems.has('espresso_pro') ? '#fbbf24' : '#cbd5e1';
    s.font = '700 10px Inter, sans-serif';
    const coffeeLbl = window.DevCorpI18n ? window.DevCorpI18n.t('canvasCoffee') : 'Кофе-бар';
    s.fillText(ownedItems.has('espresso_pro') ? 'Barista Pro' : coffeeLbl, cf.x, cf.y + 26);

    // 4. Верстак в гараже или переговорный/дизайн-уголок в старших офисах
    const wb = layout.workbenchSpot;
    if (state.officeLevel === 0) {
      s.fillStyle = '#5c4033';
      s.strokeStyle = '#92400e';
      s.lineWidth = 1.4;
      drawRoundedRect(wb.x - 42, wb.y - 14, 84, 26, 5, s);
      s.fill();
      s.stroke();
      s.fillStyle = '#94a3b8';
      s.fillRect(wb.x - 28, wb.y - 8, 16, 6);
      s.fillStyle = '#38bdf8';
      s.fillRect(wb.x - 4, wb.y - 9, 18, 8);
      s.fillStyle = '#f59e0b';
      s.fillRect(wb.x + 22, wb.y - 7, 10, 6);
    } else {
      // Растение + мини-стойка документации
      drawPlant(s, wb.x - 24, wb.y + 4, 1.05);
      s.fillStyle = '#25334a';
      drawRoundedRect(wb.x - 2, wb.y - 12, 42, 22, 6, s);
      s.fill();
    }

    // 5. Зона отдыха / диван
    const lg = layout.loungeSpot;
    if (state.officeLevel === 0) {
      s.fillStyle = '#92400e';
      drawRoundedRect(lg.x - 28, lg.y - 14, 24, 20, 5, s); s.fill();
      s.fillStyle = '#b45309';
      drawRoundedRect(lg.x + 4, lg.y - 10, 22, 17, 5, s); s.fill();
    } else {
      s.fillStyle = '#3b4963';
      drawRoundedRect(lg.x - 36, lg.y - 14, 72, 26, 8, s);
      s.fill();
      s.fillStyle = '#475569';
      drawRoundedRect(lg.x - 32, lg.y - 14, 64, 10, 4, s);
      s.fill();
      drawPlant(s, lg.x - 48, lg.y + 4, 0.9);
    }

    // 6. Столы и стулья
    drawStaticDesk(s, layout.ceoDesk.x, layout.ceoDesk.y, true, false, true, layout.portrait);
    const occupiedSet = new Set(state.staff.map(st => st.deskIndex));
    for (const d of layout.desks) {
      drawStaticDesk(s, d.x, d.y, false, hoveredEmptyDesk === d.index, occupiedSet.has(d.index), layout.portrait);
    }

    staticKey = key;
    return staticCanvas;
  }

  function drawDeskScreenFX(x, y, isCEO, brandColor, time) {
    if (!ecoMode && !lowPerfMode && animationsEnabled) {
      ctx.fillStyle = isCEO ? 'rgba(251, 191, 36, 0.14)' : 'rgba(56, 189, 248, 0.12)';
      ctx.beginPath();
      ctx.arc(x, y - 6, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    const offset = animationsEnabled ? Math.floor(time * 4) % 3 : 0;
    ctx.fillStyle = isCEO ? '#fbbf24' : brandColor;
    ctx.fillRect(x - 14, y - 10 + offset * 3, 18, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x - 14, y - 10 + ((offset + 1) % 3) * 3, 24, 2);
  }

  function drawCharacter(ag, info, isHovered, isCEO, roleColor, energy) {
    const bobOffset = animationsEnabled ? Math.abs(Math.sin(ag.bob)) * 3.5 : 0;
    const cx = ag.x;
    const cy = ag.y - bobOffset;

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(ag.x, ag.y + 8, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isHovered) {
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy - 8, 23, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Рубашка
    ctx.fillStyle = info.shirt;
    drawRoundedRect(cx - 10, cy - 11, 20, 18, 6);
    ctx.fill();

    // Голова и волосы
    ctx.fillStyle = info.skin;
    ctx.beginPath();
    ctx.arc(cx, cy - 19, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = info.hair;
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 10, Math.PI, Math.PI * 2);
    ctx.fill();

    // Глаза и очки
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 4, cy - 20, 2, 2);
    ctx.fillRect(cx + 2, cy - 20, 2, 2);
    if (info.glasses) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(cx - 6, cy - 21.5, 5, 4);
      ctx.strokeRect(cx + 1, cy - 21.5, 5, 4);
    }

    if (isCEO) {
      const spr = getEmojiSprite('👑', 14);
      ctx.drawImage(spr.canvas, cx - spr.size / 2, cy - 37 - spr.size / 2 + 4, spr.size, spr.size);
    }

    const label = isCEO ? `CEO ${info.label}` : info.label;
    ctx.font = '700 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    let tw = labelWidthCache.get(label);
    if (tw === undefined) {
      tw = ctx.measureText(label).width + (isCEO ? 14 : 20);
      if (labelWidthCache.size > 150) labelWidthCache.clear();
      labelWidthCache.set(label, tw);
    }
    ctx.fillStyle = isHovered ? 'rgba(37, 99, 235, 0.94)' : 'rgba(15, 23, 42, 0.88)';
    drawRoundedRect(cx - tw / 2, ag.y + 11, tw, 17, 5);
    ctx.fill();
    ctx.strokeStyle = isCEO ? 'rgba(245, 158, 11, 0.6)' : 'rgba(71, 85, 105, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (!isCEO && roleColor) {
      ctx.fillStyle = roleColor;
      ctx.beginPath();
      ctx.arc(cx - tw / 2 + 7, ag.y + 19.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, cx + 4, ag.y + 23);
    } else {
      ctx.fillStyle = '#fde68a';
      ctx.fillText(label, cx, ag.y + 23);
    }

    // Компактная полоска энергии при усталости (< 70%)
    if (!isCEO && typeof energy === 'number' && energy < 70) {
      const ew = 26;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - ew / 2, ag.y + 30, ew, 3);
      ctx.fillStyle = energy < 30 ? '#ef4444' : '#fbbf24';
      ctx.fillRect(cx - ew / 2, ag.y + 30, (ew * clamp(energy, 0, 100)) / 100, 3);
    }
  }

  function render(state, timeSec) {
    if (!canvas || !ctx || !state) return;

    const parent = canvas.parentElement;
    const cw = parent.clientWidth;
    const ch = parent.clientHeight;
    if (cw <= 0 || ch <= 0) return;

    const rawDpr = window.devicePixelRatio || 1;
    const dpr = ecoMode
      ? 1.0
      : lowPerfMode
        ? Math.min(rawDpr, 1.35)
        : (isTouchEnv ? Math.min(rawDpr, 1.75) : Math.min(rawDpr, 2.0));
    const targetW = Math.floor(cw * dpr);
    const targetH = Math.floor(ch * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      dirtyFrame = true;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = (ecoMode || lowPerfMode) ? 'low' : 'medium';

    // Архитектурный фон вокруг офиса без глухого чёрного пустого пространства
    ctx.fillStyle = '#0c1322';
    ctx.fillRect(0, 0, cw, ch);

    const portrait = isPortraitViewport();
    const layout = getLayout(state.officeLevel, portrait);
    const pad = portrait ? 2 : 6;
    const baseScale = Math.min((cw - pad * 2) / layout.W, (ch - pad * 2) / layout.H);
    const scale = baseScale * userZoom;
    clampPan(cw, ch, layout);

    const offsetX = (cw - layout.W * scale) / 2 + panX;
    const offsetY = (ch - layout.H * scale) / 2 + panY;
    transform = { scale, offsetX, offsetY, worldW: layout.W, worldH: layout.H };

    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // 1. Суперсемплированный статичный слой офиса + столы
    const bgLayer = ensureStaticLayer(state, layout);
    ctx.drawImage(bgLayer, 0, 0, layout.W, layout.H);

    const ownedItems = getOwnedSet(state);
    const animTime = animationsEnabled ? timeSec : 0;

    // 2. Пар над кофемашиной
    if (!ecoMode && !lowPerfMode && animationsEnabled) {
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

    // 3. Покупные предметы офиса (чётко разнесены в обеих раскладках)
    if (ownedItems.has('pingpong')) {
      const px = layout.pingpongSpot.x;
      const py = layout.pingpongSpot.y;
      ctx.fillStyle = '#065f46';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      drawRoundedRect(px - 28, py - 16, 56, 32, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py - 16); ctx.lineTo(px, py + 16); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      const bx = px + (animationsEnabled ? Math.sin(timeSec * 5) * 18 : 7);
      const by = py + (animationsEnabled ? Math.cos(timeSec * 3) * 6 : 0);
      ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (ownedItems.has('printer_3d')) {
      const prX = layout.printerSpot.x - 17;
      const prY = layout.printerSpot.y - 18;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      drawRoundedRect(prX, prY, 34, 32, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      const headOff = animationsEnabled ? Math.sin(timeSec * 4) * 6 : 0;
      ctx.fillRect(prX + 8 + headOff, prY + 13, 10, 3);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 9px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('3D', prX + 17, prY + 42);
    }

    if (state.officeLevel >= 2 || ownedItems.has('server_rack')) {
      const hasGpu = ownedItems.has('server_rack');
      const sx = layout.serverSpot.x - 18;
      const syTop = layout.serverSpot.y - 26;
      ctx.fillStyle = '#0f172a';
      drawRoundedRect(sx, syTop, 36, 52, 5);
      ctx.fill();
      ctx.strokeStyle = hasGpu ? '#06b6d4' : '#475569';
      ctx.lineWidth = hasGpu ? 1.8 : 1.1;
      ctx.stroke();
      for (let sy = syTop + 8; sy < syTop + 44; sy += 12) {
        const blinkOn = !animationsEnabled || Math.sin(timeSec * 6 + sy) > 0;
        ctx.fillStyle = blinkOn ? (hasGpu ? '#22d3ee' : '#22c55e') : '#3b82f6';
        ctx.fillRect(sx + 6, sy, 5, 4);
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx + 14, sy, 14, 4);
      }
    }

    if (ownedItems.has('aquarium')) {
      const aqX = layout.aquariumSpot.x - 44;
      const aqY = layout.aquariumSpot.y - 12;
      ctx.fillStyle = '#0c4a6e';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      drawRoundedRect(aqX, aqY, 88, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(aqX + 44 + (animationsEnabled ? Math.sin(timeSec * 1.8) * 26 : -14), aqY + 12, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(aqX + 44 - (animationsEnabled ? Math.cos(timeSec * 1.4) * 24 : -12), aqY + 9, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (ownedItems.has('vr_lounge')) {
      const vx = layout.vrSpot.x;
      const vy = layout.vrSpot.y;
      ctx.fillStyle = 'rgba(139, 92, 246, 0.2)';
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 1.4;
      drawRoundedRect(vx - 26, vy - 14, 52, 26, 8);
      ctx.fill();
      ctx.stroke();
      const vrSpr = getEmojiSprite('🥽', 16);
      ctx.drawImage(vrSpr.canvas, vx - vrSpr.size / 2, vy - vrSpr.size / 2, vrSpr.size, vrSpr.size);
    }

    if (ownedItems.has('quantum_lab')) {
      const qx = layout.quantumSpot.x;
      const qy = layout.quantumSpot.y;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(qx, qy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const qSpr = getEmojiSprite('⚛️', 17);
      ctx.drawImage(qSpr.canvas, qx - qSpr.size / 2, qy - qSpr.size / 2, qSpr.size, qSpr.size);
    }

    if (ownedItems.has('robodog')) {
      const rx = layout.robodogHome.x + (animationsEnabled ? Math.sin(timeSec * 1.2) * 28 : 0);
      const ry = layout.robodogHome.y + (animationsEnabled ? Math.cos(timeSec * 0.9) * 8 : 0);
      const dogSpr = getEmojiSprite('🐕', 18);
      ctx.drawImage(dogSpr.canvas, rx - dogSpr.size / 2, ry - dogSpr.size / 2, dogSpr.size, dogSpr.size);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(rx + 6, ry - 12, 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // 4. Анимированный свет активных мониторов
    drawDeskScreenFX(layout.ceoDesk.x, layout.ceoDesk.y, true, state.company.color, animTime);
    for (const emp of state.staff) {
      const d = layout.desks[emp.deskIndex] || layout.desks[emp.deskIndex % layout.desks.length];
      if (d) drawDeskScreenFX(d.x, d.y, false, state.company.color, animTime);
    }

    // 5. Персонажи (без лишних аллокаций на каждом кадре)
    syncStaffMap(state);
    drawListCache.length = 0;
    for (const [id, ag] of agents.entries()) {
      if (id === '__CEO__') {
        if (!ag.renderInfo || ag.renderInfo.shirt !== state.company.color || ag.renderInfo.label !== state.company.ceo) {
          ag.renderInfo = {
            skin: '#f5cba7',
            hair: '#1f2937',
            shirt: state.company.color,
            glasses: true,
            label: state.company.ceo
          };
        }
        drawListCache.push({
          ag,
          isCEO: true,
          isHovered: false,
          roleColor: '#f59e0b',
          energy: 100,
          info: ag.renderInfo
        });
      } else {
        const emp = staffById.get(id);
        if (emp) {
          const rObj = DATA.ROLES[emp.role];
          if (!ag.renderInfo || ag.renderInfo._rawName !== emp.name) {
            const sp = emp.name.indexOf(' ');
            ag.renderInfo = {
              skin: emp.avatar.skin,
              hair: emp.avatar.hair,
              shirt: emp.avatar.shirt,
              glasses: emp.avatar.glasses,
              label: sp > 0 ? emp.name.slice(0, sp) : emp.name,
              _rawName: emp.name
            };
          }
          drawListCache.push({
            ag,
            isCEO: false,
            isHovered: hoveredEmpId === emp.id,
            roleColor: rObj ? rObj.color : '#3b82f6',
            energy: emp.energy,
            info: ag.renderInfo
          });
        }
      }
    }
    drawListCache.sort((a, b) => a.ag.y - b.ag.y);

    for (let i = 0; i < drawListCache.length; i++) {
      const item = drawListCache[i];
      drawCharacter(item.ag, item.info, item.isHovered, item.isCEO, item.roleColor, item.energy);
    }

    // 6. Голограмма проекта над столом CEO
    if (!ecoMode && !lowPerfMode && state.activeProject) {
      const holoY = layout.ceoDesk.y - 28 + (animationsEnabled ? Math.sin(timeSec * 3) * 3 : 0);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.beginPath();
      ctx.arc(layout.ceoDesk.x, holoY, 13, 0, Math.PI * 2);
      ctx.fill();
      const ptIcon = DATA.PRODUCT_TYPES[state.activeProject.typeId]?.icon || '✨';
      const holoSpr = getEmojiSprite(ptIcon, 14);
      ctx.drawImage(holoSpr.canvas, layout.ceoDesk.x - holoSpr.size / 2, holoY - holoSpr.size / 2 + 1, holoSpr.size, holoSpr.size);
    }

    // 7. Декоративные частицы + салют конфетти + всплывающий текст
    if (!ecoMode && !lowPerfMode && animationsEnabled) {
      ctx.fillStyle = 'rgba(96, 165, 250, 0.18)';
      for (const m of ambientMotes) {
        const mx = (m.x + timeSec * m.sp) % layout.W;
        const my = (m.y % (layout.H - 80)) + Math.sin(timeSec * 1.4 + m.phase) * 8;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (animationsEnabled && confetti.length > 0) {
      for (const c of confetti) {
        ctx.globalAlpha = Math.max(0, c.life / c.maxLife);
        ctx.fillStyle = c.col;
        ctx.fillRect(c.x - c.size * 0.5, c.y - c.size * 0.5, c.size, c.size * 0.7);
      }
      ctx.globalAlpha = 1;
    }

    if (animationsEnabled && particles.length > 0) {
      ctx.font = 'bold 11.5px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.globalAlpha = 1;
    }

    // 8. Подсказка внизу десктопного канваса
    if (!portrait) {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      const curLang = window.DevCorpI18n ? window.DevCorpI18n.getLang() : 'ru';
      if (cachedHintLang !== curLang) {
        cachedHintLang = curLang;
        cachedHintTxt = window.DevCorpI18n
          ? window.DevCorpI18n.t('canvasHint')
          : 'Кликните по сотруднику для управления или по пустому столу для найма';
      }
      ctx.fillText(cachedHintTxt, 18, layout.H - 12);
    }

    ctx.restore();
    dirtyFrame = false;
  }

  function hasDynamicMotion(state) {
    if (!state) return false;
    if (dirtyFrame || activePointers.size > 0) return true;
    if (particles.length > 0 || confetti.length > 0) return true;
    for (const ag of agents.values()) {
      if (Math.abs(ag.targetX - ag.x) > 2 || Math.abs(ag.targetY - ag.y) > 2) return true;
    }
    return false;
  }

  return {
    init,
    update,
    render,
    zoomBy,
    setZoom,
    resetView,
    getZoom() { return userZoom; },
    triggerCelebration,
    hasDynamicMotion,
    requestFrame() { dirtyFrame = true; },
    consumeDirty() { const d = dirtyFrame; dirtyFrame = false; return d; },
    setEcoMode(val) {
      ecoMode = !!val;
      staticKey = '';
      dirtyFrame = true;
    },
    isEcoMode() { return ecoMode; },
    setLowPerf(val) {
      lowPerfMode = !!val;
      staticKey = '';
      dirtyFrame = true;
    },
    isLowPerf() { return lowPerfMode; },
    setAnimations(val) {
      animationsEnabled = !!val;
      if (!animationsEnabled) {
        particles.length = 0;
        confetti.length = 0;
      }
      dirtyFrame = true;
    },
    areAnimationsEnabled() { return animationsEnabled; }
  };
})();
