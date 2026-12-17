// Интерфейс, дерево технологий, конструктор продуктов, HR, завод и локализация DevCorp Tycoon
window.DevCorpUI = (function () {
  const DATA = window.DEVCORP_DATA;

  let currentTab = 'office';
  let creatorDraft = null;

  // Кэш для предотвращения лишних перерисовок DOM на Android/слабых ПК
  let lastHudBarsHtml = '';
  let lastFeedSig = '';
  let lastEventsSig = '';
  let lastUpgradeSig = '';
  let lastHudVals = {};

  function popStatPill(selector) {
    if (document.body.classList.contains('no-anim') || document.body.classList.contains('eco-mode')) return;
    const pill = document.querySelector(`.stat-pill.${selector}`);
    if (!pill) return;
    pill.classList.remove('pop');
    void pill.offsetWidth;
    pill.classList.add('pop');
  }

  function renderSparklineSvg(values, color = '#34d399') {
    if (!values || values.length < 2) return '';
    const w = 140;
    const h = 28;
    const maxV = Math.max(1, ...values);
    const minV = Math.min(...values);
    const span = Math.max(1, maxV - minV);
    const pts = values.map((v, idx) => {
      const x = ((idx / (values.length - 1)) * (w - 4) + 2).toFixed(1);
      const y = (h - 3 - ((v - minV) / span) * (h - 6)).toFixed(1);
      return `${x},${y}`;
    }).join(' ');
    const lastPt = pts.split(' ').pop().split(',');
    return `
      <svg width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="display:block;">
        <polygon points="2,${h} ${pts} ${w - 2},${h}" fill="${color}" fill-opacity="0.14" />
        <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="${lastPt[0]}" cy="${lastPt[1]}" r="2.6" fill="${color}" />
      </svg>
    `;
  }

  function renderFinanceChartSvg(history) {
    if (!history || history.length < 2) return '';
    const w = 440;
    const h = 110;
    const maxVal = Math.max(100, ...history.map(x => Math.max(x.income, x.expenses)));
    const mkPts = (key) => history.map((item, idx) => {
      const x = ((idx / (history.length - 1)) * (w - 16) + 8).toFixed(1);
      const y = (h - 12 - (item[key] / maxVal) * (h - 24)).toFixed(1);
      return `${x},${y}`;
    }).join(' ');
    const incPts = mkPts('income');
    const expPts = mkPts('expenses');
    return `
      <svg width="100%" height="110" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="display:block;">
        <line x1="8" y1="${h - 12}" x2="${w - 8}" y2="${h - 12}" stroke="#334155" stroke-width="1" />
        <line x1="8" y1="${h * 0.5}" x2="${w - 8}" y2="${h * 0.5}" stroke="#1e293b" stroke-dasharray="4,4" stroke-width="1" />
        <polygon points="8,${h - 12} ${incPts} ${w - 8},${h - 12}" fill="#34d399" fill-opacity="0.12" />
        <polyline points="${expPts}" fill="none" stroke="#f87171" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <polyline points="${incPts}" fill="none" stroke="#34d399" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
  }

  function t(key, params) {
    return window.DevCorpI18n ? window.DevCorpI18n.t(key, params) : key;
  }

  function td(group, id, field, fallback) {
    return window.DevCorpI18n ? window.DevCorpI18n.td(group, id, field, fallback) : fallback;
  }

  function fmtMoney(n) {
    const sign = n < 0 ? '-' : '';
    return `${sign}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
  }

  function fmtNum(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  function showToast(text, type = 'info') {
    const box = document.getElementById('toast-container');
    if (!box) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = text;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  function openModal(html, size = '') {
    const backdrop = document.getElementById('modal-backdrop');
    const box = document.getElementById('modal-box');
    box.className = `modal-box ${size}`;
    box.innerHTML = html;
    backdrop.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
    creatorDraft = null;
  }

  function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-view').forEach(v => {
      v.classList.toggle('active', v.id === `tab-${tabId}`);
    });
    renderActiveTab();
  }

  function invalidateCache() {
    lastHudBarsHtml = '';
    lastFeedSig = '';
    lastEventsSig = '';
    lastUpgradeSig = '';
    lastHudVals = {};
  }

  function renderHUD() {
    const st = window.DevCorpSim.getState();
    if (!st) return;

    const logoEl = document.getElementById('hud-logo');
    const wantImg = !!st.company.customLogoDataUrl;
    if (wantImg) {
      if (!logoEl.dataset.imgSrc || logoEl.dataset.imgSrc !== st.company.customLogoDataUrl) {
        logoEl.dataset.imgSrc = st.company.customLogoDataUrl;
        logoEl.innerHTML = `<img src="${st.company.customLogoDataUrl}" alt="logo" style="width:28px;height:28px;object-fit:contain;border-radius:6px;display:block;" />`;
      }
    } else {
      if (logoEl.dataset.imgSrc) delete logoEl.dataset.imgSrc;
      if (logoEl.textContent !== st.company.logo) logoEl.textContent = st.company.logo;
    }

    if (lastHudVals.name !== st.company.name) {
      lastHudVals.name = st.company.name;
      document.getElementById('hud-name').textContent = st.company.name;
    }
    const office = DATA.OFFICE_LEVELS[st.officeLevel];
    const offTitle = td('OFFICE_LEVELS', st.officeLevel, 'name', office.name);
    if (lastHudVals.office !== offTitle) {
      lastHudVals.office = offTitle;
      document.getElementById('hud-office-name').textContent = offTitle;
    }

    const moneyTxt = fmtMoney(st.money);
    if (lastHudVals.money !== moneyTxt) {
      const prevM = lastHudVals.moneyRaw;
      lastHudVals.money = moneyTxt;
      lastHudVals.moneyRaw = st.money;
      const moneyEl = document.getElementById('hud-money');
      moneyEl.textContent = moneyTxt;
      moneyEl.style.color = st.money < 0 ? '#f87171' : '#34d399';
      if (prevM !== undefined && st.money - prevM >= 1500) popStatPill('money');
    }

    const rpTxt = `${Math.floor(st.rp)} RP`;
    if (lastHudVals.rp !== rpTxt) {
      lastHudVals.rp = rpTxt;
      document.getElementById('hud-rp').textContent = rpTxt;
    }

    const fansTxt = fmtNum(st.fans);
    if (lastHudVals.fans !== fansTxt) {
      const prevF = lastHudVals.fansRaw;
      lastHudVals.fans = fansTxt;
      lastHudVals.fansRaw = st.fans;
      document.getElementById('hud-fans').textContent = fansTxt;
      if (prevF !== undefined && st.fans - prevF >= 80) popStatPill('fans');
    }

    const repTxt = `${Math.round(st.reputation)}%`;
    if (lastHudVals.rep !== repTxt) {
      lastHudVals.rep = repTxt;
      document.getElementById('hud-rep').textContent = repTxt;
    }

    const months = t('months');
    const mName = Array.isArray(months) ? months[st.date.month - 1] : st.date.month;
    const dateTxt = t('hudWeek', { w: st.date.week, m: mName, y: st.date.year });
    if (lastHudVals.date !== dateTxt) {
      lastHudVals.date = dateTxt;
      document.getElementById('hud-date').textContent = dateTxt;
    }

    if (lastHudVals.speed !== st.speed) {
      lastHudVals.speed = st.speed;
      document.querySelectorAll('.spd-btn').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.speed) === st.speed);
      });
    }

    const staffTxt = `${st.staff.length}/${office.maxStaff}`;
    if (lastHudVals.staff !== staffTxt) {
      lastHudVals.staff = staffTxt;
      document.getElementById('badge-staff').textContent = staffTxt;
    }

    const activeProdCount = st.products.filter(p => p.activeOnMarket).length;
    if (lastHudVals.activeProd !== activeProdCount) {
      lastHudVals.activeProd = activeProdCount;
      const prodBadge = document.getElementById('badge-products');
      prodBadge.textContent = activeProdCount;
      prodBadge.classList.toggle('hidden', activeProdCount === 0);
    }

    const resAvail = !st.activeResearch && DATA.TECH_TREE.some(tech =>
      !st.unlockedTech.includes(tech.id) &&
      (!tech.minYear || st.date.year >= tech.minYear) &&
      tech.requires.every(r => st.unlockedTech.includes(r)) &&
      st.rp >= tech.rpCost && st.money >= tech.moneyCost
    );
    if (lastHudVals.resAvail !== resAvail) {
      lastHudVals.resAvail = resAvail;
      document.getElementById('badge-research')?.classList.toggle('hidden', !resAvail);
    }

    const bars = document.getElementById('hud-status-bars');
    let html = '';
    if (st.activeProject) {
      const pct = Math.min(100, Math.round((st.activeProject.progress / st.activeProject.targetWork) * 100));
      const pType = DATA.PRODUCT_TYPES[st.activeProject.typeId];
      html += `
        <div class="hud-progress-pill" onclick="window.DevCorpUI.switchTab('office')">
          <div class="hud-progress-top">
            <span>${pType.icon} ${st.activeProject.name}</span>
            <span>${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>`;
    }
    if (st.activeResearch) {
      const pct = Math.min(100, Math.round((st.activeResearch.progressDays / st.activeResearch.totalDays) * 100));
      const rName = td('TECH_TREE', st.activeResearch.techId, 'name', st.activeResearch.name);
      html += `
        <div class="hud-progress-pill" onclick="window.DevCorpUI.switchTab('research')">
          <div class="hud-progress-top">
            <span>🔬 ${rName}</span>
            <span>${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill purple" style="width:${pct}%"></div></div>
        </div>`;
    }
    if (!st.activeProject && !st.activeResearch) {
      html = `<span class="muted idle-hint" style="font-size:0.8rem; white-space:nowrap;">${t('hudIdle')}</span>`;
    }
    if (html !== lastHudBarsHtml) {
      lastHudBarsHtml = html;
      bars.innerHTML = html;
    }
  }

  function renderOfficeOverlay() {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    const office = DATA.OFFICE_LEVELS[st.officeLevel];
    document.getElementById('office-capacity-chip').textContent = t('officeSeats', { cur: st.staff.length, max: office.maxStaff });
    document.getElementById('office-tap-hint')?.classList.toggle('hidden', st.staff.length > 0);

    const upgBtn = document.getElementById('btn-upgrade-office');
    const nextOffice = DATA.OFFICE_LEVELS[st.officeLevel + 1];
    const lang = window.DevCorpI18n ? window.DevCorpI18n.getLang() : 'ru';
    const upgSig = nextOffice ? `${lang}|${st.officeLevel}|${st.money >= nextOffice.upgradeCost}` : `max`;
    if (upgSig !== lastUpgradeSig) {
      lastUpgradeSig = upgSig;
      if (nextOffice) {
        upgBtn.classList.remove('hidden');
        const nName = td('OFFICE_LEVELS', nextOffice.level, 'name', nextOffice.name);
        upgBtn.textContent = `⬆️ ${nName} (${fmtMoney(nextOffice.upgradeCost)})`;
        const canAfford = st.money >= nextOffice.upgradeCost;
        upgBtn.disabled = !canAfford;
        upgBtn.classList.toggle('can-afford', canAfford);
      } else {
        upgBtn.classList.add('hidden');
        upgBtn.classList.remove('can-afford');
      }
    }

    const evSig = `${lang}|` + st.activeEvents.map(e => `${e.id}:${e.remainingWeeks}`).join(',');
    if (evSig !== lastEventsSig) {
      lastEventsSig = evSig;
      const evBox = document.getElementById('active-events-box');
      evBox.innerHTML = st.activeEvents.map(e => {
        const evTitle = td('EVENTS', e.id, 'title', e.title);
        return `
        <div class="event-banner ${e.type}">
          <b>${evTitle}</b> (${e.remainingWeeks})
        </div>
      `; }).join('');
    }

    const feedSig = `${st.logs.length}|${st.logs[0] ? st.logs[0].id : ''}`;
    if (feedSig !== lastFeedSig) {
      lastFeedSig = feedSig;
      const preview = document.getElementById('feed-latest-preview');
      if (preview) {
        const latest = st.logs[0];
        preview.textContent = latest ? `📰 [${latest.stamp}] ${latest.text}` : t('feedTitle');
      }
      const feed = document.getElementById('feed-list');
      feed.innerHTML = st.logs.map(l => `
        <div class="feed-item ${l.type}">
          <span class="feed-stamp">[${l.stamp}]</span>${l.text}
        </div>
      `).join('');
    }
  }

  function renderResearchTree() {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    const container = document.getElementById('tech-tree-container');

    const colW = 250;
    const rowH = 148;
    const padX = 20;
    const padY = 20;

    function pos(t) {
      return { x: padX + t.col * colW, y: padY + t.row * rowH };
    }

    let svgLines = '<svg class="tech-svg-lines">';
    for (const tech of DATA.TECH_TREE) {
      const p2 = pos(tech);
      for (const reqId of tech.requires) {
        const req = DATA.TECH_TREE.find(t => t.id === reqId);
        if (!req) continue;
        const p1 = pos(req);
        const x1 = p1.x + 215;
        const y1 = p1.y + 58;
        const x2 = p2.x;
        const y2 = p2.y + 58;
        const done = st.unlockedTech.includes(reqId) && st.unlockedTech.includes(tech.id);
        const avail = st.unlockedTech.includes(reqId);
        const isFlow = st.activeResearch && st.activeResearch.techId === tech.id && avail;
        const stroke = done ? '#10b981' : isFlow ? '#c084fc' : avail ? '#3b82f6' : '#334155';
        const mx = (x1 + x2) / 2;
        const clsAttr = isFlow ? 'class="tech-line-active"' : '';
        svgLines += `<path ${clsAttr} d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${isFlow ? '3' : '2.5'}" stroke-dasharray="${isFlow ? '8,6' : avail ? 'none' : '5,5'}" />`;
      }
    }
    svgLines += '</svg>';

    let nodesHtml = '';
    for (const tech of DATA.TECH_TREE) {
      const p = pos(tech);
      const isDone = st.unlockedTech.includes(tech.id);
      const isResearching = st.activeResearch && st.activeResearch.techId === tech.id;
      const reqsMet = tech.requires.every(r => st.unlockedTech.includes(r));
      const eraMet = !tech.minYear || st.date.year >= tech.minYear;

      let cls = 'locked';
      if (isDone) cls = 'done';
      else if (isResearching) cls = 'researching';
      else if (reqsMet && eraMet) cls = 'available';

      let foot = '';
      if (isDone) {
        foot = `<span style="color:#34d399;">${t('techDone')}</span><span>${tech.minYear || 2014}</span>`;
      } else if (isResearching) {
        const pct = Math.min(100, Math.round((st.activeResearch.progressDays / st.activeResearch.totalDays) * 100));
        foot = `<span style="color:#c084fc;">${t('techProgress', { pct })}</span><span>${t('techDays', { d: tech.days })}</span>`;
      } else if (!eraMet) {
        foot = `<span style="color:#fbbf24;">${t('techEraLock', { y: tech.minYear })}</span><span class="muted">${tech.rpCost} RP</span>`;
      } else {
        foot = `
          <span style="color:${st.rp >= tech.rpCost ? '#c084fc' : '#f87171'};">${tech.rpCost} RP</span>
          <span style="color:${st.money >= tech.moneyCost ? '#34d399' : '#f87171'};">${fmtMoney(tech.moneyCost)}</span>
        `;
      }

      const tName = td('TECH_TREE', tech.id, 'name', tech.name);
      const tDesc = td('TECH_TREE', tech.id, 'desc', tech.desc);

      nodesHtml += `
        <div class="tech-node ${cls}" style="left:${p.x}px; top:${p.y}px;"
          data-tech-id="${tech.id}"
          title="${tDesc}">
          <div class="tech-node-top">
            <span>${tech.icon}</span>
            <span>${tName}</span>
          </div>
          <div class="tech-node-desc">${tDesc}</div>
          <div class="tech-node-foot">${foot}</div>
        </div>
      `;
    }

    container.innerHTML = svgLines + nodesHtml;

    container.querySelectorAll('.tech-node.available').forEach(node => {
      node.addEventListener('click', () => {
        const res = window.DevCorpSim.startResearch(node.dataset.techId);
        if (res.ok) {
          window.DevCorpAudio?.click();
          showToast(t('toastOk'), 'info');
          renderResearchTree();
          renderHUD();
        } else {
          window.DevCorpAudio?.alert();
          showToast(res.reason, 'warning');
        }
      });
    });
  }

  function renderProductsTab() {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    const container = document.getElementById('products-list');
    const eco = window.DevCorpSim.getEcosystemInfo();

    const ecoHtml = `
      <div class="eco-banner" style="grid-column: 1 / -1;">
        <div>
          <div style="font-weight:700; font-size:0.98rem;">${t('ecoTitle', { name: st.company.name, lvl: eco.level })}</div>
          <div class="muted" style="font-size:0.8rem;">
            ${eco.hasOwnOS ? t('ecoDescOn', { cats: eco.categories }) : t('ecoDescOff')}
          </div>
        </div>
        <div style="display:flex; gap:14px; font-size:0.86rem;">
          <span>${t('ecoDemand')} <b style="color:#34d399;">+${Math.round((eco.demandMult - 1) * 100)}%</b></span>
          <span>${t('ecoScore')} <b style="color:#c084fc;">+${eco.scoreBonus}</b></span>
          <span>DevChip: <b>${eco.hasOwnChip ? '✓' : '—'}</b></span>
        </div>
      </div>
    `;

    if (st.products.length === 0) {
      container.innerHTML = ecoHtml + `
        <div class="panel-card" style="grid-column: 1 / -1; text-align:center; padding:42px;">
          <h3>${t('prodEmptyTitle')}</h3>
          <p class="muted" style="margin:8px 0 16px;">${t('prodEmptyDesc')}</p>
          <button class="btn btn-primary" onclick="window.DevCorpUI.openProductCreator()">${t('prodEmptyBtn')}</button>
        </div>
      `;
      return;
    }

    container.innerHTML = ecoHtml + st.products.map((p, idx) => {
      const pType = DATA.PRODUCT_TYPES[p.typeId];
      const pTypeName = td('PRODUCT_TYPES', p.typeId, 'name', pType.name);
      const tier = DATA.PRODUCT_TIERS[p.tierId] || DATA.PRODUCT_TIERS.standard;
      const scoreCls = p.score >= 7.5 ? 'score-high' : p.score >= 5.5 ? 'score-mid' : 'score-low';
      const stockTxt = p.isSoftware
        ? t('prodDigital')
        : `${fmtNum(p.stock)}${p.pendingFactoryUnits > 0 ? ` ${t('prodInFactory', { n: fmtNum(p.pendingFactoryUnits) })}` : ''}`;
      const sparkHtml = p.history && p.history.length >= 2 ? `
        <div class="sparkline-box">
          <div class="sparkline-head">
            <span>${t('prodTrend')}</span>
            <b>${fmtNum(p.weeklySales)}/wk</b>
          </div>
          ${renderSparklineSvg(p.history, p.activeOnMarket ? '#34d399' : '#64748b')}
        </div>
      ` : '';

      return `
        <div class="product-card" style="--i:${idx};">
          <div class="product-card-head">
            <div style="display:flex; gap:10px; align-items:center;">
              ${p.design && window.DevCorpDesigner ? window.DevCorpDesigner.renderThumbnailSvg(p.design, 44, 56) : ''}
              <div>
                <div style="font-weight:700; font-size:1.02rem;">${pType.icon} ${p.name}</div>
                <div class="muted" style="font-size:0.78rem;">${pTypeName} · ${t('prodGen', { g: p.generation || 1 })} (${tier.name}) · ${p.releaseDate}</div>
              </div>
            </div>
            <div class="score-badge ${scoreCls}">${p.score}/10</div>
          </div>

          <div class="product-stats-row">
            <div><span class="muted">${t('prodPrice')}</span><b>${fmtMoney(p.retailPrice)}</b></div>
            <div><span class="muted">${t('prodSold')}</span><b>${fmtNum(p.soldTotal)}</b></div>
            <div><span class="muted">${t('prodProfit')}</span><b style="color:${p.profitTotal >= 0 ? '#34d399' : '#f87171'};">${fmtMoney(p.profitTotal)}</b></div>
          </div>

          ${sparkHtml}

          <div style="display:flex; justify-content:space-between; font-size:0.8rem;">
            <span class="muted">${t('prodStock')} <b style="color:#f1f5f9;">${stockTxt}</b></span>
            <span style="color:${p.activeOnMarket ? '#34d399' : '#94a3b8'};">
              ${p.activeOnMarket ? t('prodOnSale', { n: p.weeklySales }) : t('prodStopped')}
            </span>
          </div>

          <div class="product-actions">
            <button class="btn btn-sm btn-primary" onclick="window.DevCorpUI.openSequelCreator('${p.id}')">${t('prodSequelBtn')}</button>
            ${!p.isSoftware && p.activeOnMarket ? `
              <button class="btn btn-sm btn-secondary" onclick="window.DevCorpUI.batchProduct('${p.id}', 2000)">+2,000</button>
              <button class="btn btn-sm btn-secondary" onclick="window.DevCorpUI.batchProduct('${p.id}', 10000)">+10,000</button>
              ${st.factoryLevel >= 3 ? `<button class="btn btn-sm btn-secondary" onclick="window.DevCorpUI.batchProduct('${p.id}', 50000)">+50,000</button>` : ''}
              <button class="btn btn-sm ${p.autoRestock ? 'btn-success' : 'btn-secondary'}" onclick="window.DevCorpUI.toggleRestock('${p.id}')">
                ${p.autoRestock ? t('prodAutoOn') : t('prodAutoOff')}
              </button>
            ` : ''}
            ${p.activeOnMarket ? `
              <button class="btn btn-sm btn-danger" onclick="window.DevCorpUI.stopProduct('${p.id}')">${t('prodStopBtn')}</button>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderStaffTab() {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    const office = DATA.OFFICE_LEVELS[st.officeLevel];
    document.getElementById('hr-capacity-chip').textContent = t('hrStaffChip', { cur: st.staff.length, max: office.maxStaff });

    const staffEl = document.getElementById('staff-list');
    if (st.staff.length === 0) {
      staffEl.innerHTML = `<div class="panel-card muted">${t('hrSoloHint')}</div>`;
    } else {
      staffEl.innerHTML = st.staff.map(emp => {
        const role = DATA.ROLES[emp.role];
        const roleName = td('ROLES', emp.role, 'name', role.name);
        return `
          <div class="emp-card">
            <div class="emp-head">
              <div>
                <div style="font-weight:700;">${emp.name}</div>
                <div class="muted" style="font-size:0.75rem;">${t('hrLvl', { lvl: emp.level })} · ${td('EMP_TIERS', emp.tier, 'name', emp.tier)} · ${t('hrSalaryMo', { s: fmtMoney(emp.salary) })}</div>
              </div>
              <span class="emp-role-pill">${role.icon} ${roleName}</span>
            </div>
            ${emp.trait ? `<div class="trait-tag" title="${td('TRAITS', emp.trait.id, 'desc', emp.trait.desc)}">✨ ${td('TRAITS', emp.trait.id, 'name', emp.trait.name)}: ${td('TRAITS', emp.trait.id, 'desc', emp.trait.desc)}</div>` : ''}
            <div class="skill-mini-grid">
              <span>${t('hrCode')} <b>${emp.skills.code}</b></span>
              <span>${t('hrHw')} <b>${emp.skills.hardware}</b></span>
              <span>${t('hrDesign')} <b>${emp.skills.design}</b></span>
              <span>R&D: <b>${emp.skills.research}</b></span>
            </div>
            <div style="display:flex; gap:10px; font-size:0.75rem; color:#94a3b8;">
              <span>${t('hrEnergy', { v: Math.round(emp.energy) })}</span>
              <span>${t('hrMood', { v: Math.round(emp.mood) })}</span>
            </div>
            <div style="display:flex; gap:6px; margin-top:4px; flex-wrap:wrap;">
              <button class="btn btn-sm btn-primary" onclick="window.DevCorpUI.trainEmp('${emp.id}')">${t('hrTrain')}</button>
              <button class="btn btn-sm btn-secondary" onclick="window.DevCorpUI.bonusEmp('${emp.id}')">${t('hrBonus')}</button>
              <button class="btn btn-sm btn-danger" onclick="window.DevCorpUI.fireEmp('${emp.id}')">${t('hrFire')}</button>
            </div>
          </div>
        `;
      }).join('');
    }

    const candEl = document.getElementById('candidates-list');
    candEl.innerHTML = st.candidates.map(c => {
      const role = DATA.ROLES[c.role];
      const roleName = td('ROLES', c.role, 'name', role.name);
      const full = st.staff.length >= office.maxStaff;
      return `
        <div class="emp-card">
          <div class="emp-head">
            <div>
              <div style="font-weight:700;">${c.name}</div>
              <div class="muted" style="font-size:0.75rem;">${td('EMP_TIERS', c.tier, 'name', c.tier)} · ${t('hrSalary', { s: fmtMoney(c.salary) })}</div>
            </div>
            <span class="emp-role-pill">${role.icon} ${roleName}</span>
          </div>
          ${c.trait ? `<div class="trait-tag">${td('TRAITS', c.trait.id, 'name', c.trait.name)}: ${td('TRAITS', c.trait.id, 'desc', c.trait.desc)}</div>` : ''}
          <div class="skill-mini-grid">
            <span>${t('hrCode')} <b>${c.skills.code}</b></span>
            <span>${t('hrHw')} <b>${c.skills.hardware}</b></span>
            <span>${t('hrDesign')} <b>${c.skills.design}</b></span>
            <span>R&D: <b>${c.skills.research}</b></span>
          </div>
          <button class="btn btn-sm btn-success" ${full ? 'disabled' : ''} onclick="window.DevCorpUI.hireCand('${c.id}')">
            ${full ? t('hrNoSeats') : t('hrHire', { c: fmtMoney(c.hireCost) })}
          </button>
        </div>
      `;
    }).join('');
  }

  function renderFactoryTab() {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    const container = document.getElementById('factory-content');
    const current = DATA.FACTORY_LEVELS[st.factoryLevel];
    const next = DATA.FACTORY_LEVELS[st.factoryLevel + 1];
    const cap = window.DevCorpSim.getFactoryCapacityPerMonth();
    const costMult = window.DevCorpSim.getUnitCostMultiplier();

    const curName = td('FACTORY_LEVELS', current.level, 'name', current.name);
    const curDesc = td('FACTORY_LEVELS', current.level, 'desc', current.desc);
    const activeQueue = st.products.filter(p => !p.isSoftware && p.pendingFactoryUnits > 0);

    let nextBtnHtml = '';
    if (next) {
      const hasReq = !next.reqTech || window.DevCorpSim.hasTech(next.reqTech);
      const reqTechObj = next.reqTech ? DATA.TECH_TREE.find(t2 => t2.id === next.reqTech) : null;
      const reqTechName = reqTechObj ? td('TECH_TREE', reqTechObj.id, 'name', reqTechObj.name) : next.reqTech;
      const nextName = td('FACTORY_LEVELS', next.level, 'name', next.name);
      nextBtnHtml = `
        <button class="btn btn-success" id="btn-build-factory" ${(!hasReq || st.money < next.buildCost) ? 'disabled' : ''}>
          ${hasReq
            ? t('facBuildBtn', { action: st.factoryLevel === 0 ? t('facBuildVerb') : t('facUpgVerb'), name: nextName, cost: fmtMoney(next.buildCost) })
            : t('facNeedTech', { name: reqTechName })}
        </button>
      `;
    } else {
      nextBtnHtml = `<span class="score-badge score-high">${t('facMaxBadge')}</span>`;
    }

    container.innerHTML = `
      <div class="factory-hero">
        <div>
          <div class="muted" style="font-size:0.8rem;">${t('facCurLabel')}</div>
          <h3 style="font-size:1.35rem; margin:4px 0;">🏭 ${curName}</h3>
          <p class="muted">${curDesc}</p>
          <div style="display:flex; gap:18px; margin-top:10px; font-size:0.9rem; flex-wrap:wrap;">
            <span>${t('facCostMult')} <b style="color:${costMult > 1 ? '#f87171' : '#34d399'};">${Math.round(costMult * 100)}%</b></span>
            <span>${t('facCap')} <b>${cap > 0 ? t('facUnitsMo', { n: fmtNum(cap) }) : t('facContractorCap')}</b></span>
          </div>
        </div>
        <div>${nextBtnHtml}</div>
      </div>

      ${st.factoryLevel > 0 ? `
        <div class="panel-card">
          <h3>${t('facLinesTitle')}</h3>
          <div class="conveyor-anim" style="margin-bottom:12px;"></div>
          ${activeQueue.length > 0 ? `
            <p style="font-size:0.85rem; margin-bottom:10px;">${t('facQueueTitle')}</p>
            ${activeQueue.map(p => `<div style="margin-bottom:6px;">${t('facQueueItem', { name: p.name, n: fmtNum(p.pendingFactoryUnits) })}</div>`).join('')}
          ` : `<p class="muted">${t('facReadyHint')}</p>`}
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
            <button class="btn btn-sm ${st.factoryUpgrades.speed ? 'btn-success' : 'btn-secondary'}" ${st.factoryUpgrades.speed ? 'disabled' : ''} onclick="window.DevCorpUI.buyFUpgrade('speed')">
              ${st.factoryUpgrades.speed ? t('facUpgSpeedOn') : t('facUpgSpeedOff')}
            </button>
            <button class="btn btn-sm ${st.factoryUpgrades.qc ? 'btn-success' : 'btn-secondary'}" ${st.factoryUpgrades.qc ? 'disabled' : ''} onclick="window.DevCorpUI.buyFUpgrade('qc')">
              ${st.factoryUpgrades.qc ? t('facUpgQcOn') : t('facUpgQcOff')}
            </button>
            <button class="btn btn-sm ${st.factoryUpgrades.eco ? 'btn-success' : 'btn-secondary'}" ${st.factoryUpgrades.eco ? 'disabled' : ''} onclick="window.DevCorpUI.buyFUpgrade('eco')">
              ${st.factoryUpgrades.eco ? t('facUpgEcoOn') : t('facUpgEcoOff')}
            </button>
          </div>
        </div>

        <div class="panel-card">
          <h3>${t('facB2bTitle')}</h3>
          ${st.activeB2B ? `
            <div style="background:var(--bg-elevated); padding:12px; border-radius:10px; border:1px solid var(--primary); margin-bottom:10px;">
              <div style="font-weight:700;">${t('facB2bActive', { title: st.activeB2B.title })}</div>
              <div class="muted" style="font-size:0.82rem; margin:4px 0;">
                ${t('facB2bProg', { cur: fmtNum(st.activeB2B.produced), qty: fmtNum(st.activeB2B.qty), w: st.activeB2B.weeksLeft, pay: fmtMoney(st.activeB2B.payout) })}
              </div>
              <div class="progress-track"><div class="progress-fill green" style="width:${Math.round((st.activeB2B.produced / st.activeB2B.qty) * 100)}%"></div></div>
            </div>
          ` : ''}
          ${st.b2bOffers && st.b2bOffers.length > 0 ? `
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px;">
              ${st.b2bOffers.map(o => `
                <div style="background:var(--bg-elevated); padding:10px 12px; border-radius:10px; border:1px solid var(--border); display:flex; flex-direction:column; gap:6px;">
                  <div style="font-weight:700; font-size:0.88rem;">${o.title}</div>
                  <div class="muted" style="font-size:0.78rem;">${t('facB2bVol', { qty: fmtNum(o.qty), w: o.weeksLeft })}</div>
                  <div style="color:#34d399; font-weight:700;">${t('facB2bPay', { pay: fmtMoney(o.payout) })}</div>
                  <button class="btn btn-sm btn-primary" ${st.activeB2B ? 'disabled' : ''} onclick="window.DevCorpUI.acceptB2B('${o.id}')">${t('facB2bAccept')}</button>
                </div>
              `).join('')}
            </div>
          ` : `<p class="muted">${t('facB2bEmpty')}</p>`}
        </div>
      ` : ''}

      <div class="factory-tiers">
        ${DATA.FACTORY_LEVELS.map(f => `
          <div class="factory-tier-card ${st.factoryLevel === f.level ? 'active' : ''}">
            <div style="font-weight:700;">${t('facTierTitle', { lvl: f.level, name: td('FACTORY_LEVELS', f.level, 'name', f.name) })}</div>
            <div class="muted" style="font-size:0.8rem;">${td('FACTORY_LEVELS', f.level, 'desc', f.desc)}</div>
            <div style="font-size:0.82rem; margin-top:auto; padding-top:8px; border-top:1px solid var(--border);">
              <div>${t('facTierCost')} <b>${Math.round(f.costMultiplier * 100)}%</b></div>
              <div>${t('facTierCap')} <b>${f.capacityPerMonth ? fmtNum(f.capacityPerMonth) : t('facContractorShort')}</b></div>
              <div>${t('facTierUpkeep')} <b>${fmtMoney(f.upkeepPerMonth)}</b></div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const buildBtn = document.getElementById('btn-build-factory');
    if (buildBtn) {
      buildBtn.addEventListener('click', () => {
        const res = window.DevCorpSim.buildOrUpgradeFactory();
        if (res.ok) {
          window.DevCorpAudio?.release();
          showToast('OK!', 'positive');
          renderFactoryTab();
          renderHUD();
        } else {
          window.DevCorpAudio?.alert();
          showToast(res.reason, 'warning');
        }
      });
    }
  }

  function renderFinanceTab() {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    const container = document.getElementById('finance-content');

    const myVal = window.DevCorpSim.getCompanyValuation();
    const ranking = [
      ...st.competitors.map(c => ({ ...c, isPlayer: false })),
      { id: 'player', name: st.company.name, icon: st.company.logo, valuation: myVal, isPlayer: true }
    ].sort((a, b) => b.valuation - a.valuation);

    const topComp = ranking[0];
    const goalText = topComp && topComp.isPlayer
      ? t('finGoalTop')
      : t('finGoalLead', { name: topComp.name, val: fmtMoney(topComp.valuation), diff: fmtMoney(Math.max(0, topComp.valuation - myVal)) });
    const chartSvg = renderFinanceChartSvg(st.financeHistory);

    const rows = st.financeHistory.slice().reverse().map(h => {
      const net = h.income - h.expenses;
      return `
        <tr>
          <td>${h.label}</td>
          <td style="color:#34d399;">+${fmtMoney(h.income)}</td>
          <td style="color:#f87171;">-${fmtMoney(h.expenses)}</td>
          <td style="color:${net >= 0 ? '#34d399' : '#f87171'}; font-weight:700;">${net >= 0 ? '+' : ''}${fmtMoney(net)}</td>
          <td>${fmtMoney(h.balance)}</td>
        </tr>
      `;
    }).join('');

    container.innerHTML = `
      <div class="panel-card">
        <h3>${t('finSummaryTitle')}</h3>
        <div class="goal-banner">${goalText}</div>
        <div class="product-stats-row" style="margin-bottom:14px;">
          <div><span class="muted">${t('finTotalRev')}</span><b style="color:#34d399;">${fmtMoney(st.totalRevenue)}</b></div>
          <div><span class="muted">${t('finTotalSold')}</span><b>${fmtNum(st.totalUnitsSold)}</b></div>
          <div><span class="muted">${t('finValuation')}</span><b style="color:#60a5fa;">${fmtMoney(myVal)}</b></div>
        </div>

        ${chartSvg ? `
          <div class="fin-chart-wrap">
            <div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:6px;">
              <b>${t('finChartTitle')}</b>
              <span><span style="color:#34d399;">● ${t('finColInc')}</span> · <span style="color:#f87171;">● ${t('finColExp')}</span></span>
            </div>
            ${chartSvg}
          </div>
        ` : ''}

        <div style="background:var(--bg-elevated); border:1px solid var(--border); border-radius:10px; padding:12px; margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          ${st.ipo && st.ipo.isPublic ? `
            <div>
              <div style="font-weight:700; color:#34d399;">${t('finIpoDone')}</div>
              <div class="muted" style="font-size:0.8rem;">${t('finIpoShare', { p: st.ipo.sharePrice, pct: st.ipo.sharesSoldPct })}</div>
            </div>
          ` : `
            <div>
              <div style="font-weight:700;">${t('finIpoTitle')}</div>
              <div class="muted" style="font-size:0.8rem;">${t('finIpoDesc')}</div>
            </div>
            <button class="btn btn-sm btn-accent" ${myVal < 180000 ? 'disabled' : ''} onclick="window.DevCorpUI.doIPO()">
              ${t('finIpoBtn', { amt: fmtMoney(Math.round(myVal * 0.25)) })}
            </button>
          `}
        </div>

        <div class="table-scroll">
          <table class="finance-table">
            <thead>
              <tr><th>${t('finColMonth')}</th><th>${t('finColInc')}</th><th>${t('finColExp')}</th><th>${t('finColProfit')}</th><th>${t('finColBal')}</th></tr>
            </thead>
            <tbody>
              ${rows || `<tr><td colspan="5" class="muted">${t('finNoHistory')}</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel-card">
        <h3>${t('finRivalsTitle')}</h3>
        ${ranking.map((c, idx) => {
          const shareCost = !c.isPlayer && !c.acquired ? Math.round(c.valuation * 0.25) : 0;
          return `
            <div class="competitor-row ${c.isPlayer ? 'is-player' : ''}">
              <div>
                <b>#${idx + 1} ${c.icon} ${c.name}</b>
                ${c.isPlayer ? `<span style="font-size:0.74rem; color:#93c5fd;"> ${t('finYou')}</span>` : ''}
                ${!c.isPlayer && c.acquired ? `<span style="font-size:0.74rem; color:#34d399;"> ${t('finAcquired')}</span>` : ''}
                ${!c.isPlayer && !c.acquired && c.ownedPct > 0 ? `<span style="font-size:0.74rem; color:#fbbf24;"> ${t('finShareOwned', { pct: c.ownedPct })}</span>` : ''}
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-weight:700;">${c.acquired ? '—' : fmtMoney(c.valuation)}</span>
                ${!c.isPlayer && !c.acquired ? `
                  <button class="btn btn-sm btn-secondary" ${st.money < shareCost ? 'disabled' : ''} onclick="window.DevCorpUI.buyRival('${c.id}')" title="${t('finBuyShareTitle')}">
                    +25% (${fmtMoney(shareCost)})
                  </button>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderActiveTab() {
    if (currentTab === 'office') renderOfficeOverlay();
    else if (currentTab === 'research') renderResearchTree();
    else if (currentTab === 'products') renderProductsTab();
    else if (currentTab === 'staff') renderStaffTab();
    else if (currentTab === 'factory') renderFactoryTab();
    else if (currentTab === 'finance') renderFinanceTab();
  }

  function openProductCreator(sequelProd = null) {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    if (st.activeProject) {
      showToast(t('toastBusy'), 'warning');
      return;
    }

    const unlockedTypes = Object.values(DATA.PRODUCT_TYPES).filter(pt => {
      const tech = DATA.TECH_TREE.find(t2 => t2.unlocksProduct === pt.id);
      return !tech || window.DevCorpSim.hasTech(tech.id);
    });

    const firstType = sequelProd ? DATA.PRODUCT_TYPES[sequelProd.typeId] : (unlockedTypes[0] || DATA.PRODUCT_TYPES.app_simple);
    const nextGen = sequelProd ? ((sequelProd.generation || 1) + 1) : 1;
    const defSegLabel = td('SEGMENTS', firstType.segments[0], 'name', firstType.segments[0]);
    const baseName = sequelProd
      ? sequelProd.name.replace(/\s+\d+$/, '').replace(/\s+(Lite|Pro|Ultra)$/i, '')
      : `${st.company.name} ${defSegLabel}`;

    creatorDraft = {
      typeId: firstType.id,
      tierId: sequelProd ? (sequelProd.tierId || 'standard') : 'standard',
      generation: nextGen,
      lineageId: sequelProd ? sequelProd.lineageId : null,
      isSequel: !!sequelProd,
      name: sequelProd ? `${baseName} ${nextGen}` : `${baseName} 1`,
      segment: sequelProd ? sequelProd.segment : firstType.segments[0],
      deviceColor: sequelProd ? sequelProd.deviceColor : st.company.color,
      design: window.DevCorpDesigner
        ? (sequelProd && sequelProd.design
          ? JSON.parse(JSON.stringify(sequelProd.design))
          : window.DevCorpDesigner.createDefaultDesign(firstType.id, st.company.logo, st.company.color, st.company.customLogoDataUrl))
        : null,
      components: sequelProd && sequelProd.components
        ? { ...sequelProd.components }
        : {
          cpu: 'cpu_budget',
          display: 'disp_lcd',
          battery: 'bat_std',
          body: 'body_plastic',
          software_stack: 'sw_basic'
        },
      retailPrice: sequelProd ? sequelProd.retailPrice : firstType.basePrice,
      batchSize: 2000,
      autoRestock: true,
      marketingId: 'none'
    };

    if (creatorDraft.design) {
      creatorDraft.design.customLogoDataUrl = st.company.customLogoDataUrl || creatorDraft.design.customLogoDataUrl || null;
      creatorDraft.design.companyLogo = st.company.logo;
    }

    renderCreatorModal();
  }

  function renderCreatorModal() {
    const st = window.DevCorpSim.getState();
    const pType = DATA.PRODUCT_TYPES[creatorDraft.typeId];
    const tier = DATA.PRODUCT_TIERS[creatorDraft.tierId] || DATA.PRODUCT_TIERS.standard;
    const unitCost = window.DevCorpSim.calculateComponentCost(creatorDraft.typeId, creatorDraft.components, creatorDraft.tierId);
    const marketing = DATA.MARKETING_CAMPAIGNS.find(m => m.id === creatorDraft.marketingId);
    const prodUpfront = pType.isSoftware ? 0 : unitCost * creatorDraft.batchSize;
    const totalUpfront = prodUpfront + marketing.cost;
    const profitPerUnit = creatorDraft.retailPrice - unitCost;

    const allCatsHtml = Object.values(DATA.PRODUCT_TYPES).map(pt => {
      const tech = DATA.TECH_TREE.find(t2 => t2.unlocksProduct === pt.id);
      const unlocked = !tech || window.DevCorpSim.hasTech(tech.id);
      const active = creatorDraft.typeId === pt.id;
      const disabledSwitch = creatorDraft.isSequel && !active;
      const ptName = td('PRODUCT_TYPES', pt.id, 'name', pt.name);
      return `
        <button class="cat-btn ${active ? 'active' : ''} ${unlocked && !disabledSwitch ? '' : 'locked'}"
          ${unlocked && !disabledSwitch ? `onclick="window.DevCorpUI.selectCreatorType('${pt.id}')"` : ''}>
          <div style="font-size:1.25rem;">${pt.icon}</div>
          <div>${ptName}</div>
          ${!unlocked ? `<div style="font-size:0.68rem; color:#f87171;">${t('crLockHint')}</div>` : ''}
        </button>
      `;
    }).join('');

    const compSelect = (slot, label) => {
      if (pType.isSoftware) return '';
      const allOpts = DATA.COMPONENTS[slot] || [];
      return `
        <div class="form-group">
          <label>${label}</label>
          <select class="select" onchange="window.DevCorpUI.setCreatorComp('${slot}', this.value)">
            ${allOpts.map(o => {
              const unlocked = window.DevCorpSim.isItemUnlocked(o);
              const lockNote = unlocked ? '' : `🔒${o.minYear > st.date.year ? ' (' + o.minYear + '+)' : ''}`;
              return `<option value="${o.id}" ${creatorDraft.components[slot] === o.id ? 'selected' : ''} ${unlocked ? '' : 'disabled'}>
                ${td('COMPONENTS', o.id, 'name', o.name)} (${o.cost > 0 ? '+' + fmtMoney(o.cost) : 'base'}) ${lockNote}
              </option>`;
            }).join('')}
          </select>
        </div>
      `;
    };

    openModal(`
      <div class="modal-header">
        <h2>${creatorDraft.isSequel ? t('crTitleSeq', { g: creatorDraft.generation }) : t('crTitleNew')}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>

      <div class="form-group">
        <label>${t('crCatLabel')}</label>
        <div class="cat-grid">${allCatsHtml}</div>
      </div>

      <div class="creator-grid">
        <div>
          <div class="form-group">
            <label>${t('crNameLabel')}</label>
            <input class="input" id="cr-name" value="${creatorDraft.name}" oninput="window.DevCorpUI.setCreatorField('name', this.value)" />
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div class="form-group">
              <label>${t('crTierLabel')}</label>
              <select class="select" onchange="window.DevCorpUI.setCreatorTier(this.value)">
                ${Object.values(DATA.PRODUCT_TIERS).map(tr => `<option value="${tr.id}" ${creatorDraft.tierId === tr.id ? 'selected' : ''}>${tr.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>${t('crSegLabel')}</label>
              <select class="select" onchange="window.DevCorpUI.setCreatorField('segment', this.value)">
                ${pType.segments.map(s => `<option value="${s}" ${creatorDraft.segment === s ? 'selected' : ''}>${td('SEGMENTS', s, 'name', s)}</option>`).join('')}
              </select>
            </div>
          </div>

          ${compSelect('cpu', t('crCpu'))}
          ${compSelect('display', t('crDisp'))}
          ${compSelect('battery', t('crBat'))}
          ${compSelect('body', t('crBody'))}
          ${compSelect('software_stack', t('crSw'))}

          <div class="form-group">
            <label>${t('crPriceLabel')} <b id="cr-price-val" style="color:#34d399;">${fmtMoney(creatorDraft.retailPrice)}</b>
              ${!pType.isSoftware ? `<span id="cr-margin-val">(${t('crMargin')} <b style="color:${profitPerUnit > 0 ? '#34d399' : '#f87171'};">${fmtMoney(profitPerUnit)}</b>)</span>` : ''}
            </label>
            <div class="slider-row">
              <input type="range" min="${pType.isSoftware ? 1 : Math.max(15, Math.round(unitCost * 0.8))}" max="${Math.round(pType.maxPrice * tier.priceMult)}" value="${creatorDraft.retailPrice}"
                oninput="window.DevCorpUI.updateCreatorSlider('retailPrice', Number(this.value))" />
            </div>
          </div>

          ${!pType.isSoftware ? `
            <div class="form-group">
              <label>${t('crBatchLabel')} <b id="cr-batch-val">${fmtNum(creatorDraft.batchSize)}</b>
                (${st.factoryLevel === 0 ? t('crContractorTag') : t('crFactoryTag')})
              </label>
              <div class="slider-row">
                <input type="range" min="500" max="50000" step="500" value="${creatorDraft.batchSize}"
                  oninput="window.DevCorpUI.updateCreatorSlider('batchSize', Number(this.value))" />
              </div>
            </div>
          ` : ''}

          <div class="form-group">
            <label>${t('crMktLabel')}</label>
            <select class="select" onchange="window.DevCorpUI.setCreatorField('marketingId', this.value)">
              ${DATA.MARKETING_CAMPAIGNS.map(m => `<option value="${m.id}" ${creatorDraft.marketingId === m.id ? 'selected' : ''}>${td('MARKETING_CAMPAIGNS', m.id, 'name', m.name)} (${fmtMoney(m.cost)}) — ${td('MARKETING_CAMPAIGNS', m.id, 'desc', m.desc)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="device-preview-box">
          <div style="font-weight:700; width:100%; display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <span>${t('crStudioLabel')} ${pType.icon} <span id="cr-preview-title">${creatorDraft.name}</span></span>
            <label class="btn btn-sm btn-secondary" style="cursor:pointer; margin:0;">
              ${t('crMyLogo')}
              <input type="file" accept=".png,.svg,image/png,image/svg+xml" id="cr-logo-upload" class="hidden" />
            </label>
          </div>
          <div id="cr-design-studio" class="designer-wrap"></div>
          <div class="picker-row" style="align-items:center;">
            ${DATA.BRAND_COLORS.slice(0, 6).map(col => `<div class="color-dot ${creatorDraft.deviceColor === col ? 'active' : ''}" style="background:${col};" onclick="window.DevCorpUI.setCreatorField('deviceColor', '${col}')"></div>`).join('')}
            <button type="button" class="btn btn-sm btn-secondary" onclick="window.DevCorpUI.openCreatorColorPicker()">${t('ngPaletteBtn')}</button>
          </div>
          <div id="cr-summary-box" style="width:100%; background:var(--bg-card); padding:12px; border-radius:10px; font-size:0.84rem; display:flex; flex-direction:column; gap:6px;">
            ${!pType.isSoftware ? `<div>${t('crUnitCost')} <b>${fmtMoney(unitCost)}</b></div>` : `<div><b>${t('crDigitalType')}</b></div>`}
            <div>${t('crMktCost')} <b>${fmtMoney(marketing.cost)}</b></div>
            ${!pType.isSoftware ? `<div>${t('crBatchCost', { n: fmtNum(creatorDraft.batchSize) })} <b>${fmtMoney(prodUpfront)}</b></div>` : ''}
            <div style="border-top:1px solid var(--border); padding-top:6px; font-size:0.95rem;">
              ${t('crTotalCost')} <b style="color:${st.money >= totalUpfront ? '#34d399' : '#f87171'};">${fmtMoney(totalUpfront)}</b>
            </div>
          </div>
          <button id="cr-launch-btn" class="btn btn-primary" style="width:100%;" ${st.money < totalUpfront ? 'disabled' : ''} onclick="window.DevCorpUI.launchCreatorProject()">
            ${t('crLaunchBtn')}
          </button>
        </div>
      </div>
    `, 'wide');

    const logoInput = document.getElementById('cr-logo-upload');
    if (logoInput && window.DevCorpDesigner) {
      logoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        window.DevCorpDesigner.readLogoFile(file, (dataUrl) => {
          window.DevCorpSim.setCompanyAppearance({ customLogoDataUrl: dataUrl });
          if (creatorDraft.design) creatorDraft.design.customLogoDataUrl = dataUrl;
          renderHUD();
          renderCreatorModal();
          showToast('OK!', 'positive');
        });
      });
    }

    if (window.DevCorpDesigner && creatorDraft.design) {
      const studioEl = document.getElementById('cr-design-studio');
      window.DevCorpDesigner.mountStudio(studioEl, creatorDraft.design);
    }
  }

  function openNewGameModal(canCancel = false) {
    const hasSave = window.DevCorpSim.hasSavedGame();
    let selectedLogo = DATA.COMPANY_LOGOS[0].icon;
    let customLogoDataUrl = null;
    let selectedColor = DATA.BRAND_COLORS[0];
    let selectedDiff = 'garage';

    openModal(`
      <div class="modal-header">
        <h2>${t('ngTitle')}</h2>
        ${canCancel ? `<button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>` : ''}
      </div>
      <p class="muted" style="margin-bottom:16px;">${t('ngDesc')}</p>

      <div class="form-group">
        <label>${t('ngCompLabel')}</label>
        <input class="input" id="ng-company" value="DevCorp" maxlength="24" />
      </div>

      <div class="form-group">
        <label>${t('ngCeoLabel')}</label>
        <input class="input" id="ng-ceo" value="Alex" maxlength="20" />
      </div>

      <div class="form-group">
        <label>${t('ngLogoLabel')}</label>
        <div class="picker-row" id="ng-logos" style="align-items:center;">
          ${DATA.COMPANY_LOGOS.map((l, i) => `<div class="picker-chip ${i === 0 ? 'active' : ''}" data-logo="${l.icon}">${l.icon}</div>`).join('')}
          <label class="btn btn-sm btn-secondary" style="cursor:pointer; margin:0;">
            ${t('ngUploadLogo')}
            <input type="file" accept=".png,.svg,image/png,image/svg+xml" id="ng-logo-file" class="hidden" />
          </label>
          <span id="ng-custom-logo-preview"></span>
        </div>
      </div>

      <div class="form-group">
        <label>${t('ngColorLabel')}</label>
        <div class="picker-row" id="ng-colors" style="align-items:center;">
          ${DATA.BRAND_COLORS.map((c, i) => `<div class="color-dot ${i === 0 ? 'active' : ''}" style="background:${c};" data-color="${c}"></div>`).join('')}
          <button type="button" class="btn btn-sm btn-secondary" id="ng-open-cp">${t('ngPaletteBtn')}</button>
          <span id="ng-color-badge" style="width:24px;height:24px;border-radius:6px;background:${selectedColor};border:1px solid #fff;"></span>
        </div>
      </div>

      <div class="form-group">
        <label>${t('ngDiffLabel')}</label>
        <select class="select" id="ng-diff">
          ${Object.values(DATA.DIFFICULTIES).map(d => `<option value="${d.id}">${td('DIFFICULTIES', d.id, 'name', d.name)} — ${td('DIFFICULTIES', d.id, 'desc', d.desc)}</option>`).join('')}
        </select>
      </div>

      <div style="display:flex; gap:10px; margin-top:18px;">
        <button class="btn btn-primary" style="flex:1;" id="ng-start-btn">${t('ngStartBtn')}</button>
        ${hasSave && !canCancel ? `<button class="btn btn-success" id="ng-continue-btn">${t('ngContBtn')}</button>` : ''}
      </div>
    `, 'narrow');

    document.querySelectorAll('#ng-logos .picker-chip').forEach(el => {
      el.addEventListener('click', () => {
        document.querySelectorAll('#ng-logos .picker-chip').forEach(x => x.classList.remove('active'));
        el.classList.add('active');
        selectedLogo = el.dataset.logo;
        customLogoDataUrl = null;
        document.getElementById('ng-custom-logo-preview').innerHTML = '';
      });
    });

    document.getElementById('ng-logo-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file || !window.DevCorpDesigner) return;
      window.DevCorpDesigner.readLogoFile(file, (dataUrl) => {
        customLogoDataUrl = dataUrl;
        document.querySelectorAll('#ng-logos .picker-chip').forEach(x => x.classList.remove('active'));
        document.getElementById('ng-custom-logo-preview').innerHTML = `<img src="${dataUrl}" style="width:30px;height:30px;object-fit:contain;border-radius:6px;border:1px solid var(--primary);"/>`;
      });
    });

    document.querySelectorAll('#ng-colors .color-dot').forEach(el => {
      el.addEventListener('click', () => {
        document.querySelectorAll('#ng-colors .color-dot').forEach(x => x.classList.remove('active'));
        el.classList.add('active');
        selectedColor = el.dataset.color;
        document.getElementById('ng-color-badge').style.background = selectedColor;
      });
    });

    document.getElementById('ng-open-cp').addEventListener('click', () => {
      if (!window.DevCorpDesigner) return;
      window.DevCorpDesigner.openColorPickerModal(selectedColor, (hex) => {
        selectedColor = hex;
        document.querySelectorAll('#ng-colors .color-dot').forEach(x => x.classList.remove('active'));
        document.getElementById('ng-color-badge').style.background = hex;
      });
    });

    document.getElementById('ng-start-btn').addEventListener('click', () => {
      const companyName = document.getElementById('ng-company').value;
      const ceoName = document.getElementById('ng-ceo').value;
      selectedDiff = document.getElementById('ng-diff').value;
      window.DevCorpAudio?.hire();
      window.DevCorpSim.newGame({
        companyName,
        ceoName,
        logo: selectedLogo,
        customLogoDataUrl,
        color: selectedColor,
        difficultyId: selectedDiff
      });
      invalidateCache();
      closeModal();
      hideMainMenu();
      renderHUD();
      renderActiveTab();
    });

    const contBtn = document.getElementById('ng-continue-btn');
    if (contBtn) {
      contBtn.addEventListener('click', () => {
        window.DevCorpSim.loadGame();
        invalidateCache();
        closeModal();
        hideMainMenu();
        renderHUD();
        renderActiveTab();
      });
    }
  }

  function showMainMenu() {
    const menu = document.getElementById('main-menu');
    const contBtn = document.getElementById('menu-continue-btn');
    if (contBtn) {
      const hasSave = window.DevCorpSim.hasSavedGame();
      contBtn.classList.toggle('hidden', !hasSave);
      if (hasSave && window.DevCorpSim.getState()) {
        const st = window.DevCorpSim.getState();
        contBtn.textContent = t('btnContinueFmt', { name: st.company.name, year: st.date.year });
      }
    }
    const curLang = window.DevCorpI18n ? window.DevCorpI18n.getLang() : 'ru';
    document.querySelectorAll('#menu-lang-pills .lang-pill').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === curLang);
    });
    if (menu) menu.classList.remove('hidden');
  }

  function hideMainMenu() {
    const menu = document.getElementById('main-menu');
    if (menu) menu.classList.add('hidden');
  }

  function openAboutModal() {
    openModal(`
      <div class="modal-header">
        <h2>${t('btnAbout')}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <div class="about-box">
        <img src="assets/lymo-logo.png" alt="Lymo" class="about-lymo-logo" />
        <div class="about-title">${t('createdBy')}</div>
        <div class="about-love">${t('withLove')}</div>
        <p class="muted" style="max-width:340px; margin-top:4px;">${t('aboutDesc')}</p>
        <a href="https://lymo.pages.dev" target="_blank" rel="noopener noreferrer"
          class="btn btn-primary" style="width:100%; margin-top:12px; text-decoration:none;">
          ${t('visitLymo')}
        </a>
      </div>
    `, 'narrow');
  }

  function openSettingsModal() {
    const animOn = !document.body.classList.contains('no-anim');
    const ecoOn = document.body.classList.contains('eco-mode');
    const sfxOn = window.DevCorpAudio ? window.DevCorpAudio.isEnabled() : true;
    const musOn = window.DevCorpAudio ? window.DevCorpAudio.isMusicEnabled() : true;
    const tracks = window.DevCorpAudio ? window.DevCorpAudio.getTracks() : [];
    const curTrack = window.DevCorpAudio ? window.DevCorpAudio.getCurrentTrack() : null;
    const curLang = window.DevCorpI18n ? window.DevCorpI18n.getLang() : 'ru';
    const langs = window.DevCorpI18n ? window.DevCorpI18n.LANGS : [];
    const trackNames = t('tracks');

    openModal(`
      <div class="modal-header">
        <h2>${t('setTitle')}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="panel-card" style="padding:12px; display:flex; flex-direction:column; gap:8px;">
          <div>
            <div style="font-weight:700;">${t('setLangTitle')}</div>
            <div class="muted" style="font-size:0.78rem;">${t('setLangDesc')}</div>
          </div>
          <select class="select" id="set-lang-sel">
            ${langs.map(l => `<option value="${l.code}" ${curLang === l.code ? 'selected' : ''}>${l.name} (${l.short})</option>`).join('')}
          </select>
        </div>

        <div class="panel-card" style="padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <div style="font-weight:700;">${t('setAnimTitle')}</div>
            <div class="muted" style="font-size:0.78rem;">${t('setAnimDesc')}</div>
          </div>
          <button class="btn btn-sm ${animOn ? 'btn-success' : 'btn-secondary'}" id="set-anim-btn">
            ${animOn ? t('on') : t('off')}
          </button>
        </div>

        <div class="panel-card" style="padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <div style="font-weight:700;">${t('setEcoTitle')}</div>
            <div class="muted" style="font-size:0.78rem;">${t('setEcoDesc')}</div>
          </div>
          <button class="btn btn-sm ${ecoOn ? 'btn-success' : 'btn-secondary'}" id="set-eco-btn">
            ${ecoOn ? t('on') : t('off')}
          </button>
        </div>

        <div class="panel-card" style="padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <div style="font-weight:700;">${t('setSfxTitle')}</div>
            <div class="muted" style="font-size:0.78rem;">${t('setSfxDesc')}</div>
          </div>
          <button class="btn btn-sm ${sfxOn ? 'btn-success' : 'btn-secondary'}" id="set-sfx-btn">
            ${sfxOn ? t('on') : t('off')}
          </button>
        </div>

        <div class="panel-card" style="padding:12px; display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div style="font-weight:700;">${t('setMusTitle')}</div>
              <div class="muted" style="font-size:0.78rem;">${t('setMusDesc')}</div>
            </div>
            <button class="btn btn-sm ${musOn ? 'btn-success' : 'btn-secondary'}" id="set-mus-btn">
              ${musOn ? t('on') : t('off')}
            </button>
          </div>
          <select class="select" id="set-track-sel">
            ${tracks.map((tr, i) => `<option value="${i}" ${curTrack && curTrack.id === tr.id ? 'selected' : ''}>${(trackNames && trackNames[tr.id]) || tr.name}</option>`).join('')}
          </select>
        </div>
      </div>
    `, 'narrow');

    document.getElementById('set-lang-sel').addEventListener('change', (e) => {
      window.DevCorpUI.changeLanguage(e.target.value);
      openSettingsModal();
    });

    document.getElementById('set-anim-btn').addEventListener('click', () => {
      const next = document.body.classList.contains('no-anim');
      window.DevCorpUI.setAnimations(next);
      window.DevCorpAudio?.click();
      openSettingsModal();
    });

    document.getElementById('set-eco-btn').addEventListener('click', () => {
      const next = !document.body.classList.contains('eco-mode');
      window.DevCorpUI.setEcoMode(next);
      window.DevCorpAudio?.click();
      openSettingsModal();
    });

    document.getElementById('set-sfx-btn').addEventListener('click', () => {
      if (!window.DevCorpAudio) return;
      const next = !window.DevCorpAudio.isEnabled();
      window.DevCorpAudio.setEnabled(next);
      const hudSfx = document.getElementById('btn-sound');
      if (hudSfx) hudSfx.textContent = next ? '🔊' : '🔇';
      if (next) window.DevCorpAudio.click();
      openSettingsModal();
    });

    document.getElementById('set-mus-btn').addEventListener('click', () => {
      if (!window.DevCorpAudio) return;
      const next = !window.DevCorpAudio.isMusicEnabled();
      window.DevCorpAudio.setMusicEnabled(next);
      if (window.DevCorpUI.syncMusicHud) window.DevCorpUI.syncMusicHud();
      openSettingsModal();
    });

    document.getElementById('set-track-sel').addEventListener('change', (e) => {
      if (!window.DevCorpAudio) return;
      window.DevCorpAudio.setTrack(Number(e.target.value));
      if (window.DevCorpUI.syncMusicHud) window.DevCorpUI.syncMusicHud();
    });
  }

  function openOfficeShopModal() {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    const owned = new Set(st.officeItems || []);
    openModal(`
      <div class="modal-header">
        <h2>${t('shopTitle')}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <p class="muted" style="margin-bottom:14px;">${t('shopDesc')}</p>
      <div class="shop-grid">
        ${DATA.OFFICE_SHOP.map(item => {
          const isOwned = owned.has(item.id);
          const lvlOk = st.officeLevel >= item.minOfficeLevel;
          const reqOff = DATA.OFFICE_LEVELS[item.minOfficeLevel];
          const iName = td('OFFICE_SHOP', item.id, 'name', item.name);
          const iDesc = td('OFFICE_SHOP', item.id, 'desc', item.desc);
          const reqName = td('OFFICE_LEVELS', item.minOfficeLevel, 'name', reqOff.name);
          return `
            <div class="shop-card ${isOwned ? 'owned' : ''}">
              <div style="font-size:1.6rem;">${item.icon}</div>
              <div style="font-weight:700;">${iName}</div>
              <div class="muted" style="font-size:0.8rem; flex:1;">${iDesc}</div>
              ${isOwned
                ? `<span style="color:#34d399; font-weight:700; font-size:0.85rem;">${t('shopOwned')}</span>`
                : !lvlOk
                  ? `<span style="color:#fbbf24; font-size:0.8rem;">${t('shopNeedOffice', { name: reqName })}</span>`
                  : `<button class="btn btn-sm btn-primary" ${st.money < item.cost ? 'disabled' : ''} onclick="window.DevCorpUI.buyShopItem('${item.id}')">${t('shopBuy', { c: fmtMoney(item.cost) })}</button>`}
            </div>
          `;
        }).join('')}
      </div>
    `, 'wide');
  }

  function openKeynoteModal(product, onDone) {
    const pType = DATA.PRODUCT_TYPES[product.typeId];
    let picked = [];
    let finished = false;

    function renderKeynote() {
      openModal(`
        <div class="modal-header">
          <h2>${t('knTitle', { name: product.name })}</h2>
          <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
        </div>
        <div class="keynote-stage">
          <div style="font-size:1.1rem; font-weight:700; margin-bottom:6px;">${t('knStageTitle')}</div>
          <div class="muted">${t('knStageDesc', { cur: picked.length })}</div>
        </div>
        <div class="keynote-accents">
          ${DATA.KEYNOTE_ACCENTS.map(acc => {
            const active = picked.includes(acc.id);
            return `<button type="button" class="btn ${active ? 'btn-primary' : 'btn-secondary'}" data-kn-id="${acc.id}" ${finished ? 'disabled' : ''}>
              ${td('KEYNOTE_ACCENTS', acc.id, 'label', acc.label)}
            </button>`;
          }).join('')}
        </div>
        <button class="btn btn-success" style="width:100%;" id="kn-launch-btn" ${picked.length < 3 ? 'disabled' : ''}>
          ${t('knFinishBtn')}
        </button>
      `, 'narrow');

      document.querySelectorAll('[data-kn-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.knId;
          if (picked.includes(id)) picked = picked.filter(x => x !== id);
          else if (picked.length < 3) picked.push(id);
          window.DevCorpAudio?.click();
          renderKeynote();
        });
      });

      document.getElementById('kn-launch-btn').addEventListener('click', () => {
        if (picked.length < 3 || finished) return;
        finished = true;
        let hits = 1;
        if (picked.includes('power') && (product.components?.cpu === 'cpu_pro' || product.components?.cpu === 'cpu_custom')) hits++;
        if (picked.includes('display') && (product.components?.display === 'disp_oled' || product.components?.display === 'disp_microled' || product.isSoftware)) hits++;
        if (picked.includes('battery') && (product.components?.battery === 'bat_fast' || product.components?.battery === 'bat_silicon')) hits++;
        if (picked.includes('design') && product.score >= 7.0) hits++;
        if (picked.includes('price') && product.retailPrice <= pType.basePrice * 1.15) hits++;
        if (picked.includes('ecosystem') && product.usesOwnOS) hits++;

        const hypeAdd = Number((0.15 + hits * 0.14).toFixed(2));
        const fansAdd = 350 + hits * 420;
        window.DevCorpSim.applyKeynoteOutcome(product.id, hypeAdd, fansAdd);
        window.DevCorpAudio?.release();
        showToast(`+${fansAdd} fans / +${Math.round(hypeAdd * 100)}% hype!`, 'positive');
        closeModal();
        if (onDone) onDone();
      });
    }

    renderKeynote();
  }

  function openEmployeeModal(empId) {
    const st = window.DevCorpSim.getState();
    const emp = st?.staff.find(s => s.id === empId);
    if (!emp) return;
    const role = DATA.ROLES[emp.role];
    const roleName = td('ROLES', emp.role, 'name', role.name);
    const trainCost = 1800 + emp.level * 700;

    openModal(`
      <div class="modal-header">
        <h2>${role.icon} ${emp.name}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <p class="muted" style="margin-bottom:12px;">${roleName} · ${td('EMP_TIERS', emp.tier, 'name', emp.tier)} · ${t('hrLvl', { lvl: emp.level })} · ${t('hrSalaryMo', { s: fmtMoney(emp.salary) })}</p>
      ${emp.trait ? `<div class="trait-tag" style="margin-bottom:12px;">✨ ${td('TRAITS', emp.trait.id, 'name', emp.trait.name)}: ${td('TRAITS', emp.trait.id, 'desc', emp.trait.desc)}</div>` : ''}
      <div class="panel-card" style="margin-bottom:14px;">
        <div class="skill-mini-grid" style="font-size:0.9rem;">
          <span>💻 ${t('hrCode')} <b>${emp.skills.code}</b></span>
          <span>🔧 ${t('hrHw')} <b>${emp.skills.hardware}</b></span>
          <span>🎨 ${t('hrDesign')} <b>${emp.skills.design}</b></span>
          <span>🔬 R&D: <b>${emp.skills.research}</b></span>
          <span>${t('hrEnergy', { v: Math.round(emp.energy) })}</span>
          <span>${t('hrMood', { v: Math.round(emp.mood) })}</span>
        </div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="window.DevCorpUI.trainEmp('${emp.id}', true)">${t('hrTrain')} (${fmtMoney(trainCost)})</button>
        <button class="btn btn-secondary" onclick="window.DevCorpUI.bonusEmp('${emp.id}', true)">${t('hrBonus')} ($1,200)</button>
        <button class="btn btn-danger" onclick="window.DevCorpUI.fireEmp('${emp.id}', true)">${t('hrFire')}</button>
      </div>
    `, 'narrow');
  }

  function openReleaseModal(product) {
    const pType = DATA.PRODUCT_TYPES[product.typeId];
    const scoreCls = product.score >= 7.5 ? 'score-high' : product.score >= 5.5 ? 'score-mid' : 'score-low';
    openModal(`
      <div class="modal-header">
        <h2>${t('relTitle', { icon: pType.icon, name: product.name })}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <div style="display:flex; align-items:center; gap:16px; margin-bottom:16px;">
        ${product.design && window.DevCorpDesigner ? window.DevCorpDesigner.renderThumbnailSvg(product.design, 58, 74) : ''}
        <div class="score-badge ${scoreCls}" style="font-size:2rem; padding:12px 20px;">${product.score} / 10</div>
        <div>
          <div style="font-weight:700; font-size:1.05rem;">${product.score >= 8 ? t('relHit') : product.score >= 6 ? t('relGood') : t('relWeak')}</div>
          <div class="muted">${t('relSub', { price: fmtMoney(product.retailPrice), seg: td('SEGMENTS', product.segment, 'name', product.segment) })}</div>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:16px;">
        ${product.reviews.map(r => `
          <div class="panel-card" style="padding:10px 12px;">
            <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:4px;">
              <span>📰 ${r.outlet}</span>
              <span>${r.score}/10</span>
            </div>
            <div class="muted">${r.quote}</div>
          </div>
        `).join('')}
      </div>
      <button class="btn btn-primary" style="width:100%;" onclick="window.DevCorpUI.closeModal()">${t('relOkBtn')}</button>
    `, 'narrow');
  }

  function openQuickHireModal(deskIndex = null) {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    const office = DATA.OFFICE_LEVELS[st.officeLevel];
    const full = st.staff.length >= office.maxStaff;
    const seatNo = (typeof deskIndex === 'number' ? deskIndex : st.staff.length) + 1;

    openModal(`
      <div class="modal-header">
        <h2>${t('quickHireTitle', { n: seatNo })}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <p class="muted" style="margin-bottom:12px;">${t('quickHireSub')}</p>
      <div class="cards-grid" style="max-height:55vh;">
        ${st.candidates.map(c => {
          const role = DATA.ROLES[c.role];
          const roleName = td('ROLES', c.role, 'name', role.name);
          return `
            <div class="emp-card">
              <div class="emp-head">
                <div>
                  <div style="font-weight:700;">${c.name}</div>
                  <div class="muted" style="font-size:0.75rem;">${td('EMP_TIERS', c.tier, 'name', c.tier)} · ${t('hrSalary', { s: fmtMoney(c.salary) })}</div>
                </div>
                <span class="emp-role-pill">${role.icon} ${roleName}</span>
              </div>
              ${c.trait ? `<div class="trait-tag">${td('TRAITS', c.trait.id, 'name', c.trait.name)}: ${td('TRAITS', c.trait.id, 'desc', c.trait.desc)}</div>` : ''}
              <div class="skill-mini-grid">
                <span>${t('hrCode')} <b>${c.skills.code}</b></span>
                <span>${t('hrHw')} <b>${c.skills.hardware}</b></span>
                <span>${t('hrDesign')} <b>${c.skills.design}</b></span>
                <span>R&D: <b>${c.skills.research}</b></span>
              </div>
              <button class="btn btn-sm btn-success" ${full || st.money < c.hireCost ? 'disabled' : ''} onclick="window.DevCorpUI.quickHireCand('${c.id}', ${deskIndex === null ? 'null' : deskIndex})">
                ${full ? t('hrNoSeats') : t('hrHire', { c: fmtMoney(c.hireCost) })}
              </button>
            </div>
          `;
        }).join('')}
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;">
        <button class="btn btn-secondary" style="flex:1;" id="qh-refresh-btn">${t('hrRefreshBtn')}</button>
        <button class="btn btn-primary" style="flex:1;" onclick="window.DevCorpUI.closeModal(); window.DevCorpUI.switchTab('staff');">${t('quickHireOpenHr')}</button>
      </div>
    `, 'wide');

    document.getElementById('qh-refresh-btn')?.addEventListener('click', () => {
      if (window.DevCorpSim.refreshCandidates(false)) {
        window.DevCorpAudio?.click();
        showToast(t('toastCandRefreshed'), 'info');
        renderHUD();
        openQuickHireModal(deskIndex);
      } else {
        window.DevCorpAudio?.alert();
        showToast(t('toastCandNoMoney'), 'warning');
      }
    });
  }

  function openResetConfirmModal() {
    openModal(`
      <div class="modal-header">
        <h2>${t('menuResetBtn')}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <p style="margin-bottom:18px;">${t('menuResetConfirm')}</p>
      <div style="display:flex; gap:10px;">
        <button class="btn btn-secondary" style="flex:1;" onclick="window.DevCorpUI.closeModal()">${t('confirmCancel')}</button>
        <button class="btn btn-danger" style="flex:1;" id="confirm-reset-yes">${t('menuResetBtn')}</button>
      </div>
    `, 'narrow');
    document.getElementById('confirm-reset-yes').addEventListener('click', () => {
      window.DevCorpSim.deleteSave();
      location.reload();
    });
  }

  return {
    getCurrentTab() { return currentTab; },
    switchTab,
    renderHUD,
    renderActiveTab,
    renderOfficeOverlay,
    invalidateCache,
    showToast,
    openModal,
    closeModal,
    openProductCreator,
    openNewGameModal,
    openEmployeeModal,
    openQuickHireModal,
    openReleaseModal,
    openOfficeShopModal,
    openKeynoteModal,
    openAboutModal,
    openSettingsModal,
    openResetConfirmModal,
    showMainMenu,
    hideMainMenu,
    changeLanguage(code) {
      if (!window.DevCorpI18n) return;
      window.DevCorpI18n.setLang(code);
      invalidateCache();
      if (this.syncMusicHud) this.syncMusicHud();
      renderHUD();
      renderActiveTab();
      const menuVisible = !document.getElementById('main-menu')?.classList.contains('hidden');
      if (menuVisible) showMainMenu();
    },
    setAnimations(enabled) {
      const on = !!enabled;
      document.body.classList.toggle('no-anim', !on);
      const hudBtn = document.getElementById('btn-anim');
      if (hudBtn) hudBtn.classList.toggle('is-off', !on);
      if (window.DevCorpOffice && window.DevCorpOffice.setAnimations) {
        window.DevCorpOffice.setAnimations(on);
      }
      try { localStorage.setItem('devcorp_anim_v1', on ? '1' : '0'); } catch (e) {}
    },
    areAnimationsEnabled() {
      return !document.body.classList.contains('no-anim');
    },
    setEcoMode(enabled) {
      document.body.classList.toggle('eco-mode', !!enabled);
      if (window.DevCorpOffice && window.DevCorpOffice.setEcoMode) {
        window.DevCorpOffice.setEcoMode(!!enabled);
      }
      try { localStorage.setItem('devcorp_eco_mode_v1', enabled ? '1' : '0'); } catch (e) {}
    },

    openSequelCreator(prodId) {
      const st = window.DevCorpSim.getState();
      const prod = st?.products.find(p => p.id === prodId);
      if (prod) openProductCreator(prod);
    },
    selectCreatorType(typeId) {
      const st = window.DevCorpSim.getState();
      const pt = DATA.PRODUCT_TYPES[typeId];
      creatorDraft.typeId = typeId;
      creatorDraft.segment = pt.segments[0];
      creatorDraft.name = `${st.company.name} ${td('SEGMENTS', pt.segments[0], 'name', pt.segments[0])} 1`;
      creatorDraft.retailPrice = pt.basePrice;
      if (window.DevCorpDesigner) {
        creatorDraft.design = window.DevCorpDesigner.createDefaultDesign(typeId, st.company.logo, creatorDraft.deviceColor, st.company.customLogoDataUrl);
      }
      renderCreatorModal();
    },
    setCreatorTier(tierId) {
      creatorDraft.tierId = tierId;
      const pt = DATA.PRODUCT_TYPES[creatorDraft.typeId];
      const tier = DATA.PRODUCT_TIERS[tierId] || DATA.PRODUCT_TIERS.standard;
      creatorDraft.retailPrice = Math.round(pt.basePrice * tier.priceMult);
      renderCreatorModal();
    },
    setCreatorComp(slot, val) {
      creatorDraft.components[slot] = val;
      renderCreatorModal();
    },
    setCreatorField(field, val) {
      creatorDraft[field] = val;
      if (field === 'deviceColor' && creatorDraft.design) {
        creatorDraft.design.color = val;
      }
      if (field === 'name') {
        const titleEl = document.getElementById('cr-preview-title');
        if (titleEl) titleEl.textContent = val;
      } else {
        renderCreatorModal();
      }
    },
    openCreatorColorPicker() {
      if (!window.DevCorpDesigner) return;
      window.DevCorpDesigner.openColorPickerModal(creatorDraft.deviceColor, (hex) => {
        creatorDraft.deviceColor = hex;
        if (creatorDraft.design) creatorDraft.design.color = hex;
        renderCreatorModal();
      });
    },
    updateCreatorSlider(field, val) {
      creatorDraft[field] = val;
      const st = window.DevCorpSim.getState();
      const pType = DATA.PRODUCT_TYPES[creatorDraft.typeId];
      const unitCost = window.DevCorpSim.calculateComponentCost(creatorDraft.typeId, creatorDraft.components, creatorDraft.tierId);
      const marketing = DATA.MARKETING_CAMPAIGNS.find(m => m.id === creatorDraft.marketingId);
      const prodUpfront = pType.isSoftware ? 0 : unitCost * creatorDraft.batchSize;
      const totalUpfront = prodUpfront + marketing.cost;
      const profitPerUnit = creatorDraft.retailPrice - unitCost;

      const priceEl = document.getElementById('cr-price-val');
      if (priceEl) priceEl.textContent = fmtMoney(creatorDraft.retailPrice);
      const marginEl = document.getElementById('cr-margin-val');
      if (marginEl) marginEl.innerHTML = `(${t('crMargin')} <b style="color:${profitPerUnit > 0 ? '#34d399' : '#f87171'};">${fmtMoney(profitPerUnit)}</b>)`;
      const batchEl = document.getElementById('cr-batch-val');
      if (batchEl) batchEl.textContent = `${fmtNum(creatorDraft.batchSize)}`;

      const summary = document.getElementById('cr-summary-box');
      if (summary) {
        summary.innerHTML = `
          ${!pType.isSoftware ? `<div>${t('crUnitCost')} <b>${fmtMoney(unitCost)}</b></div>` : `<div><b>${t('crDigitalType')}</b></div>`}
          <div>${t('crMktCost')} <b>${fmtMoney(marketing.cost)}</b></div>
          ${!pType.isSoftware ? `<div>${t('crBatchCost', { n: fmtNum(creatorDraft.batchSize) })} <b>${fmtMoney(prodUpfront)}</b></div>` : ''}
          <div style="border-top:1px solid var(--border); padding-top:6px; font-size:0.95rem;">
            ${t('crTotalCost')} <b style="color:${st.money >= totalUpfront ? '#34d399' : '#f87171'};">${fmtMoney(totalUpfront)}</b>
          </div>
        `;
      }
      const launchBtn = document.getElementById('cr-launch-btn');
      if (launchBtn) launchBtn.disabled = st.money < totalUpfront;
    },
    launchCreatorProject() {
      const designEval = (window.DevCorpDesigner && creatorDraft.design)
        ? window.DevCorpDesigner.evaluateDesign(creatorDraft.design)
        : { bonus: 0 };
      const payload = {
        ...creatorDraft,
        designBonus: designEval.bonus
      };
      const res = window.DevCorpSim.startProject(payload);
      if (res.ok) {
        window.DevCorpAudio?.click();
        closeModal();
        switchTab('office');
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    hireCand(id, deskIndex = null) {
      const res = window.DevCorpSim.hireCandidate(id, deskIndex);
      if (res.ok) {
        window.DevCorpAudio?.hire();
        showToast(res.employee.name, 'positive');
        renderStaffTab();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    quickHireCand(id, deskIndex = null) {
      const res = window.DevCorpSim.hireCandidate(id, deskIndex);
      if (res.ok) {
        window.DevCorpAudio?.hire();
        showToast(res.employee.name, 'positive');
        closeModal();
        renderOfficeOverlay();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    fireEmp(id, fromModal = false) {
      window.DevCorpSim.fireEmployee(id);
      window.DevCorpAudio?.click();
      if (fromModal) closeModal();
      renderActiveTab();
      renderHUD();
    },
    trainEmp(id, fromModal = false) {
      const res = window.DevCorpSim.trainEmployee(id);
      if (res.ok) {
        window.DevCorpAudio?.click();
        if (fromModal) openEmployeeModal(id);
        renderActiveTab();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    bonusEmp(id, fromModal = false) {
      const res = window.DevCorpSim.bonusEmployee(id);
      if (res.ok) {
        window.DevCorpAudio?.cash();
        if (fromModal) openEmployeeModal(id);
        renderActiveTab();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    batchProduct(id, amount) {
      const res = window.DevCorpSim.orderAdditionalBatch(id, amount);
      if (res.ok) {
        window.DevCorpAudio?.click();
        renderProductsTab();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    toggleRestock(id) {
      window.DevCorpSim.toggleAutoRestock(id);
      window.DevCorpAudio?.click();
      renderProductsTab();
    },
    stopProduct(id) {
      window.DevCorpSim.discontinueProduct(id);
      window.DevCorpAudio?.click();
      renderProductsTab();
    },
    buyFUpgrade(key) {
      const res = window.DevCorpSim.buyFactoryUpgrade(key);
      if (res.ok) {
        window.DevCorpAudio?.release();
        renderFactoryTab();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    buyShopItem(id) {
      const res = window.DevCorpSim.buyOfficeItem(id);
      if (res.ok) {
        window.DevCorpAudio?.hire();
        window.DevCorpOffice?.triggerCelebration('#fbbf24');
        openOfficeShopModal();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    acceptB2B(id) {
      const res = window.DevCorpSim.acceptB2B(id);
      if (res.ok) {
        window.DevCorpAudio?.click();
        renderFactoryTab();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    doIPO() {
      const res = window.DevCorpSim.launchIPO(25);
      if (res.ok) {
        window.DevCorpAudio?.release();
        window.DevCorpOffice?.triggerCelebration('#34d399');
        showToast(`+${fmtMoney(res.raised)}!`, 'positive');
        renderFinanceTab();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    buyRival(compId) {
      const res = window.DevCorpSim.buyCompetitorShares(compId);
      if (res.ok) {
        if (res.acquired) {
          window.DevCorpAudio?.release();
          window.DevCorpOffice?.triggerCelebration('#c084fc');
        } else {
          window.DevCorpAudio?.cash();
        }
        renderFinanceTab();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    }
  };
})();
