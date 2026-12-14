// Интерфейс, дерево технологий, конструктор продуктов, HR и завод DevCorp Tycoon
window.DevCorpUI = (function () {
  const DATA = window.DEVCORP_DATA;
  const MONTHS_RU = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];

  let currentTab = 'office';
  let creatorDraft = null;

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

  function renderHUD() {
    const st = window.DevCorpSim.getState();
    if (!st) return;

    const logoEl = document.getElementById('hud-logo');
    if (st.company.customLogoDataUrl) {
      logoEl.innerHTML = `<img src="${st.company.customLogoDataUrl}" alt="logo" style="width:28px;height:28px;object-fit:contain;border-radius:6px;display:block;" />`;
    } else {
      logoEl.textContent = st.company.logo;
    }
    document.getElementById('hud-name').textContent = st.company.name;
    const office = DATA.OFFICE_LEVELS[st.officeLevel];
    document.getElementById('hud-office-name').textContent = office.name;

    const moneyEl = document.getElementById('hud-money');
    moneyEl.textContent = fmtMoney(st.money);
    moneyEl.style.color = st.money < 0 ? '#f87171' : '#34d399';

    document.getElementById('hud-rp').textContent = `${Math.floor(st.rp)} RP`;
    document.getElementById('hud-fans').textContent = fmtNum(st.fans);
    document.getElementById('hud-rep').textContent = `${Math.round(st.reputation)}%`;

    document.getElementById('hud-date').textContent = `Нед ${st.date.week} · ${MONTHS_RU[st.date.month - 1]} ${st.date.year}`;

    document.querySelectorAll('.spd-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.speed) === st.speed);
    });

    // Бейджи навигации
    document.getElementById('badge-staff').textContent = `${st.staff.length}/${office.maxStaff}`;
    const activeProdCount = st.products.filter(p => p.activeOnMarket).length;
    const prodBadge = document.getElementById('badge-products');
    prodBadge.textContent = activeProdCount;
    prodBadge.classList.toggle('hidden', activeProdCount === 0);

    // Активные полосы прогресса в HUD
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
      html += `
        <div class="hud-progress-pill" onclick="window.DevCorpUI.switchTab('research')">
          <div class="hud-progress-top">
            <span>🔬 ${st.activeResearch.name}</span>
            <span>${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill purple" style="width:${pct}%"></div></div>
        </div>`;
    }
    if (!st.activeProject && !st.activeResearch) {
      html = `<span class="muted idle-hint" style="font-size:0.8rem; white-space:nowrap;">Ожидание проекта</span>`;
    }
    bars.innerHTML = html;
  }

  function renderOfficeOverlay() {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    const office = DATA.OFFICE_LEVELS[st.officeLevel];
    document.getElementById('office-capacity-chip').textContent = `Места: ${st.staff.length} / ${office.maxStaff}`;

    const upgBtn = document.getElementById('btn-upgrade-office');
    const nextOffice = DATA.OFFICE_LEVELS[st.officeLevel + 1];
    if (nextOffice) {
      upgBtn.classList.remove('hidden');
      upgBtn.textContent = `⬆️ ${nextOffice.name} (${fmtMoney(nextOffice.upgradeCost)})`;
      upgBtn.disabled = st.money < nextOffice.upgradeCost;
    } else {
      upgBtn.classList.add('hidden');
    }

    // Активные события
    const evBox = document.getElementById('active-events-box');
    evBox.innerHTML = st.activeEvents.map(e => `
      <div class="event-banner ${e.type}">
        <b>${e.title}</b> (${e.remainingWeeks} нед.)
      </div>
    `).join('');

    // Лента новостей
    const feed = document.getElementById('feed-list');
    feed.innerHTML = st.logs.map(l => `
      <div class="feed-item ${l.type}">
        <span class="feed-stamp">[${l.stamp}]</span>${l.text}
      </div>
    `).join('');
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
      return {
        x: padX + t.col * colW,
        y: padY + t.row * rowH
      };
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
        const stroke = done ? '#10b981' : avail ? '#3b82f6' : '#334155';
        const mx = (x1 + x2) / 2;
        svgLines += `<path d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="${avail ? 'none' : '5,5'}" />`;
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
        foot = `<span style="color:#34d399;">✓ Изучено</span><span>${tech.minYear || 2014} г.</span>`;
      } else if (isResearching) {
        const pct = Math.min(100, Math.round((st.activeResearch.progressDays / st.activeResearch.totalDays) * 100));
        foot = `<span style="color:#c084fc;">Идёт... ${pct}%</span><span>${tech.days} дн.</span>`;
      } else if (!eraMet) {
        foot = `<span style="color:#fbbf24;">🔒 Эпоха ${tech.minYear}+</span><span class="muted">${tech.rpCost} RP</span>`;
      } else {
        foot = `
          <span style="color:${st.rp >= tech.rpCost ? '#c084fc' : '#f87171'};">${tech.rpCost} RP</span>
          <span style="color:${st.money >= tech.moneyCost ? '#34d399' : '#f87171'};">${fmtMoney(tech.moneyCost)}</span>
        `;
      }

      nodesHtml += `
        <div class="tech-node ${cls}" style="left:${p.x}px; top:${p.y}px;"
          data-tech-id="${tech.id}"
          title="${tech.desc}">
          <div class="tech-node-top">
            <span>${tech.icon}</span>
            <span>${tech.name}</span>
          </div>
          <div class="tech-node-desc">${tech.desc}</div>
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
          showToast('Исследование запущено!', 'info');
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
          <div style="font-weight:700; font-size:0.98rem;">🌐 Экосистема ${st.company.name}: Уровень ${eco.level} / 5</div>
          <div class="muted" style="font-size:0.8rem;">
            ${eco.hasOwnOS
              ? `Выпускайте софт и устройства на Фирменной ОС (${eco.categories} катег.), чтобы усилить синергию!`
              : 'Изучите «Своя ОС и Экосистема v1», чтобы устройства усиливали продажи друг друга.'}
          </div>
        </div>
        <div style="display:flex; gap:14px; font-size:0.86rem;">
          <span>Спрос: <b style="color:#34d399;">+${Math.round((eco.demandMult - 1) * 100)}%</b></span>
          <span>Оценка: <b style="color:#c084fc;">+${eco.scoreBonus}</b></span>
          <span>DevChip: <b>${eco.hasOwnChip ? '✓' : '—'}</b></span>
        </div>
      </div>
    `;

    if (st.products.length === 0) {
      container.innerHTML = ecoHtml + `
        <div class="panel-card" style="grid-column: 1 / -1; text-align:center; padding:42px;">
          <h3>У вас пока нет выпущенных продуктов</h3>
          <p class="muted" style="margin:8px 0 16px;">Начните с простого приложения или кнопочного телефона, чтобы заработать первые деньги и RP!</p>
          <button class="btn btn-primary" onclick="window.DevCorpUI.openProductCreator()">✨ Создать первый продукт</button>
        </div>
      `;
      return;
    }

    container.innerHTML = ecoHtml + st.products.map(p => {
      const pType = DATA.PRODUCT_TYPES[p.typeId];
      const tier = DATA.PRODUCT_TIERS[p.tierId] || DATA.PRODUCT_TIERS.standard;
      const scoreCls = p.score >= 7.5 ? 'score-high' : p.score >= 5.5 ? 'score-mid' : 'score-low';
      const stockTxt = p.isSoftware
        ? '∞ (Цифра)'
        : `${fmtNum(p.stock)} шт.${p.pendingFactoryUnits > 0 ? ` (+${fmtNum(p.pendingFactoryUnits)} в цеху)` : ''}`;

      return `
        <div class="product-card">
          <div class="product-card-head">
            <div style="display:flex; gap:10px; align-items:center;">
              ${p.design && window.DevCorpDesigner ? window.DevCorpDesigner.renderThumbnailSvg(p.design, 44, 56) : ''}
              <div>
                <div style="font-weight:700; font-size:1.02rem;">${pType.icon} ${p.name}</div>
                <div class="muted" style="font-size:0.78rem;">${pType.name} · Пок. ${p.generation || 1} (${tier.name}) · ${p.releaseDate}</div>
              </div>
            </div>
            <div class="score-badge ${scoreCls}">${p.score}/10</div>
          </div>

          <div class="product-stats-row">
            <div><span class="muted">Цена</span><b>${fmtMoney(p.retailPrice)}</b></div>
            <div><span class="muted">Продано</span><b>${fmtNum(p.soldTotal)}</b></div>
            <div><span class="muted">Прибыль</span><b style="color:${p.profitTotal >= 0 ? '#34d399' : '#f87171'};">${fmtMoney(p.profitTotal)}</b></div>
          </div>

          <div style="display:flex; justify-content:space-between; font-size:0.8rem;">
            <span class="muted">Склад: <b style="color:#f1f5f9;">${stockTxt}</b></span>
            <span style="color:${p.activeOnMarket ? '#34d399' : '#94a3b8'};">
              ${p.activeOnMarket ? `В продаже (${p.weeklySales}/нед)` : 'Снят с продаж'}
            </span>
          </div>

          <div class="product-actions">
            <button class="btn btn-sm btn-primary" onclick="window.DevCorpUI.openSequelCreator('${p.id}')" title="Выпустить следующее поколение линейки">🧬 Новое поколение</button>
            ${!p.isSoftware && p.activeOnMarket ? `
              <button class="btn btn-sm btn-secondary" onclick="window.DevCorpUI.batchProduct('${p.id}', 2000)">+2,000</button>
              <button class="btn btn-sm btn-secondary" onclick="window.DevCorpUI.batchProduct('${p.id}', 10000)">+10,000</button>
              <button class="btn btn-sm ${p.autoRestock ? 'btn-success' : 'btn-secondary'}" onclick="window.DevCorpUI.toggleRestock('${p.id}')">
                ${p.autoRestock ? '♻️ Авто' : '♻️ Выкл'}
              </button>
            ` : ''}
            ${p.activeOnMarket ? `
              <button class="btn btn-sm btn-danger" onclick="window.DevCorpUI.stopProduct('${p.id}')">Снять</button>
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
    document.getElementById('hr-capacity-chip').textContent = `Штат: ${st.staff.length} / ${office.maxStaff}`;

    const staffEl = document.getElementById('staff-list');
    if (st.staff.length === 0) {
      staffEl.innerHTML = `<div class="panel-card muted">Пока вы работаете в одиночку как CEO. Наймите специалистов справа!</div>`;
    } else {
      staffEl.innerHTML = st.staff.map(emp => {
        const role = DATA.ROLES[emp.role];
        return `
          <div class="emp-card">
            <div class="emp-head">
              <div>
                <div style="font-weight:700;">${emp.name}</div>
                <div class="muted" style="font-size:0.75rem;">Ур. ${emp.level} · ${emp.tier} · ${fmtMoney(emp.salary)}/мес</div>
              </div>
              <span class="emp-role-pill">${role.icon} ${role.name}</span>
            </div>
            ${emp.trait ? `<div class="trait-tag" title="${emp.trait.desc}">✨ ${emp.trait.name}: ${emp.trait.desc}</div>` : ''}
            <div class="skill-mini-grid">
              <span>Код: <b>${emp.skills.code}</b></span>
              <span>Железо: <b>${emp.skills.hardware}</b></span>
              <span>Дизайн: <b>${emp.skills.design}</b></span>
              <span>R&D: <b>${emp.skills.research}</b></span>
            </div>
            <div style="display:flex; gap:10px; font-size:0.75rem; color:#94a3b8;">
              <span>⚡ Энергия: ${Math.round(emp.energy)}%</span>
              <span>😊 Настрой: ${Math.round(emp.mood)}%</span>
            </div>
            <div style="display:flex; gap:6px; margin-top:4px;">
              <button class="btn btn-sm btn-primary" onclick="window.DevCorpUI.trainEmp('${emp.id}')">🎓 Обучить</button>
              <button class="btn btn-sm btn-secondary" onclick="window.DevCorpUI.bonusEmp('${emp.id}')">💵 Премия</button>
              <button class="btn btn-sm btn-danger" onclick="window.DevCorpUI.fireEmp('${emp.id}')">Уволить</button>
            </div>
          </div>
        `;
      }).join('');
    }

    const candEl = document.getElementById('candidates-list');
    candEl.innerHTML = st.candidates.map(c => {
      const role = DATA.ROLES[c.role];
      const full = st.staff.length >= office.maxStaff;
      return `
        <div class="emp-card">
          <div class="emp-head">
            <div>
              <div style="font-weight:700;">${c.name}</div>
              <div class="muted" style="font-size:0.75rem;">${c.tier} · ЗП ${fmtMoney(c.salary)}/мес</div>
            </div>
            <span class="emp-role-pill">${role.icon} ${role.name}</span>
          </div>
          ${c.trait ? `<div class="trait-tag">${c.trait.name}: ${c.trait.desc}</div>` : ''}
          <div class="skill-mini-grid">
            <span>Код: <b>${c.skills.code}</b></span>
            <span>Железо: <b>${c.skills.hardware}</b></span>
            <span>Дизайн: <b>${c.skills.design}</b></span>
            <span>R&D: <b>${c.skills.research}</b></span>
          </div>
          <button class="btn btn-sm btn-success" ${full ? 'disabled' : ''} onclick="window.DevCorpUI.hireCand('${c.id}')">
            ${full ? 'Нет мест в офисе' : `Нанять (${fmtMoney(c.hireCost)})`}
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

    const activeQueue = st.products.filter(p => !p.isSoftware && p.pendingFactoryUnits > 0);

    let nextBtnHtml = '';
    if (next) {
      const hasReq = !next.reqTech || window.DevCorpSim.hasTech(next.reqTech);
      const reqTechObj = next.reqTech ? DATA.TECH_TREE.find(t => t.id === next.reqTech) : null;
      nextBtnHtml = `
        <button class="btn btn-success" id="btn-build-factory" ${(!hasReq || st.money < next.buildCost) ? 'disabled' : ''}>
          ${hasReq
            ? `🏗️ ${st.factoryLevel === 0 ? 'Построить' : 'Улучшить до'}: ${next.name} (${fmtMoney(next.buildCost)})`
            : `🔒 Требуется исследование: ${reqTechObj ? reqTechObj.name : next.reqTech}`}
        </button>
      `;
    } else {
      nextBtnHtml = `<span class="score-badge score-high">🏆 Максимальный уровень производства!</span>`;
    }

    container.innerHTML = `
      <div class="factory-hero">
        <div>
          <div class="muted" style="font-size:0.8rem;">ТЕКУЩАЯ ПРОИЗВОДСТВЕННАЯ БАЗА</div>
          <h3 style="font-size:1.35rem; margin:4px 0;">🏭 ${current.name}</h3>
          <p class="muted">${current.desc}</p>
          <div style="display:flex; gap:18px; margin-top:10px; font-size:0.9rem;">
            <span>Коэффициент себестоимости: <b style="color:${costMult > 1 ? '#f87171' : '#34d399'};">${Math.round(costMult * 100)}%</b></span>
            <span>Мощность: <b>${cap > 0 ? fmtNum(cap) + ' ед./мес' : 'Зависит от подрядчика'}</b></span>
          </div>
        </div>
        <div>${nextBtnHtml}</div>
      </div>

      ${st.factoryLevel > 0 ? `
        <div class="panel-card">
          <h3>⚙️ Конвейерные линии и модернизация</h3>
          <div class="conveyor-anim" style="margin-bottom:12px;"></div>
          ${activeQueue.length > 0 ? `
            <p style="font-size:0.85rem; margin-bottom:10px;">Сейчас в сборке:</p>
            ${activeQueue.map(p => `<div style="margin-bottom:6px;">• <b>${p.name}</b> — осталось собрать <b>${fmtNum(p.pendingFactoryUnits)} шт.</b></div>`).join('')}
          ` : `<p class="muted">Линии готовы к запуску новой партии любого устройства.</p>`}
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
            <button class="btn btn-sm ${st.factoryUpgrades.speed ? 'btn-success' : 'btn-secondary'}" ${st.factoryUpgrades.speed ? 'disabled' : ''} onclick="window.DevCorpUI.buyFUpgrade('speed')">
              ${st.factoryUpgrades.speed ? '✓ Скорость +35%' : '⚡ Ускорить конвейеры ($50,000)'}
            </button>
            <button class="btn btn-sm ${st.factoryUpgrades.qc ? 'btn-success' : 'btn-secondary'}" ${st.factoryUpgrades.qc ? 'disabled' : ''} onclick="window.DevCorpUI.buyFUpgrade('qc')">
              ${st.factoryUpgrades.qc ? '✓ Робот-ОТК (+0.55 к оценке)' : '🔍 Система контроля ОТК ($62,000)'}
            </button>
            <button class="btn btn-sm ${st.factoryUpgrades.eco ? 'btn-success' : 'btn-secondary'}" ${st.factoryUpgrades.eco ? 'disabled' : ''} onclick="window.DevCorpUI.buyFUpgrade('eco')">
              ${st.factoryUpgrades.eco ? '✓ Эко-панели (-35% содержание)' : '☀️ Солнечная энергия ($40,000)'}
            </button>
          </div>
        </div>

        <div class="panel-card">
          <h3>🤝 B2B-контракты и Госзаказы</h3>
          ${st.activeB2B ? `
            <div style="background:var(--bg-elevated); padding:12px; border-radius:10px; border:1px solid var(--primary); margin-bottom:10px;">
              <div style="font-weight:700;">Выполняется: ${st.activeB2B.title}</div>
              <div class="muted" style="font-size:0.82rem; margin:4px 0;">
                Прогресс: <b>${fmtNum(st.activeB2B.produced)} / ${fmtNum(st.activeB2B.qty)} шт.</b> · Осталось <b>${st.activeB2B.weeksLeft} нед.</b> · Награда: <b style="color:#34d399;">${fmtMoney(st.activeB2B.payout)}</b>
              </div>
              <div class="progress-track"><div class="progress-fill green" style="width:${Math.round((st.activeB2B.produced / st.activeB2B.qty) * 100)}%"></div></div>
            </div>
          ` : ''}
          ${st.b2bOffers && st.b2bOffers.length > 0 ? `
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px;">
              ${st.b2bOffers.map(o => `
                <div style="background:var(--bg-elevated); padding:10px 12px; border-radius:10px; border:1px solid var(--border); display:flex; flex-direction:column; gap:6px;">
                  <div style="font-weight:700; font-size:0.88rem;">${o.title}</div>
                  <div class="muted" style="font-size:0.78rem;">Объём: ${fmtNum(o.qty)} шт. · Срок: ${o.weeksLeft} нед.</div>
                  <div style="color:#34d399; font-weight:700;">Выплата: ${fmtMoney(o.payout)}</div>
                  <button class="btn btn-sm btn-primary" ${st.activeB2B ? 'disabled' : ''} onclick="window.DevCorpUI.acceptB2B('${o.id}')">Принять заказ</button>
                </div>
              `).join('')}
            </div>
          ` : `<p class="muted">Новые B2B-заказы от корпораций и государства появляются по мере работы завода.</p>`}
        </div>
      ` : ''}

      <div class="factory-tiers">
        ${DATA.FACTORY_LEVELS.map(f => `
          <div class="factory-tier-card ${st.factoryLevel === f.level ? 'active' : ''}">
            <div style="font-weight:700;">Уровень ${f.level}: ${f.name}</div>
            <div class="muted" style="font-size:0.8rem;">${f.desc}</div>
            <div style="font-size:0.82rem; margin-top:auto; padding-top:8px; border-top:1px solid var(--border);">
              <div>Себестоимость: <b>${Math.round(f.costMultiplier * 100)}%</b></div>
              <div>Мощность: <b>${f.capacityPerMonth ? fmtNum(f.capacityPerMonth) + '/мес' : 'Подрядчик'}</b></div>
              <div>Содержание: <b>${fmtMoney(f.upkeepPerMonth)}/мес</b></div>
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
          showToast('Производство успешно расширено!', 'positive');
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
        <h3>💵 Финансовая сводка и Фондовая биржа (IPO)</h3>
        <div class="product-stats-row" style="margin-bottom:14px;">
          <div><span class="muted">Всего выручка</span><b style="color:#34d399;">${fmtMoney(st.totalRevenue)}</b></div>
          <div><span class="muted">Продано ед.</span><b>${fmtNum(st.totalUnitsSold)}</b></div>
          <div><span class="muted">Оценка компании</span><b style="color:#60a5fa;">${fmtMoney(myVal)}</b></div>
        </div>

        <div style="background:var(--bg-elevated); border:1px solid var(--border); border-radius:10px; padding:12px; margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          ${st.ipo && st.ipo.isPublic ? `
            <div>
              <div style="font-weight:700; color:#34d399;">📈 Торгуется на бирже (IPO пройдено)</div>
              <div class="muted" style="font-size:0.8rem;">Цена акции: <b>$${st.ipo.sharePrice}</b> · Продано акций: ${st.ipo.sharesSoldPct}%</div>
            </div>
          ` : `
            <div>
              <div style="font-weight:700;">🏛️ Выход на IPO</div>
              <div class="muted" style="font-size:0.8rem;">Привлеките инвестиции, продав 25% акций (нужна оценка от $180,000)</div>
            </div>
            <button class="btn btn-sm btn-accent" ${myVal < 180000 ? 'disabled' : ''} onclick="window.DevCorpUI.doIPO()">
              Выйти на IPO (+${fmtMoney(Math.round(myVal * 0.25))})
            </button>
          `}
        </div>

        <table class="finance-table">
          <thead>
            <tr><th>Месяц</th><th>Доход</th><th>Расход</th><th>Прибыль</th><th>Баланс</th></tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="5" class="muted">Отчёты появятся в конце первого месяца.</td></tr>'}
          </tbody>
        </table>
      </div>

      <div class="panel-card">
        <h3>🏆 Рынок и поглощение конкурентов</h3>
        ${ranking.map((c, idx) => {
          const shareCost = !c.isPlayer && !c.acquired ? Math.round(c.valuation * 0.25) : 0;
          return `
            <div class="competitor-row ${c.isPlayer ? 'is-player' : ''}">
              <div>
                <b>#${idx + 1} ${c.icon} ${c.name}</b>
                ${c.isPlayer ? '<span style="font-size:0.74rem; color:#93c5fd;"> (Вы)</span>' : ''}
                ${!c.isPlayer && c.acquired ? '<span style="font-size:0.74rem; color:#34d399;"> (Поглощена ✓)</span>' : ''}
                ${!c.isPlayer && !c.acquired && c.ownedPct > 0 ? `<span style="font-size:0.74rem; color:#fbbf24;"> (Ваша доля: ${c.ownedPct}%)</span>` : ''}
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-weight:700;">${c.acquired ? '—' : fmtMoney(c.valuation)}</span>
                ${!c.isPlayer && !c.acquired ? `
                  <button class="btn btn-sm btn-secondary" ${st.money < shareCost ? 'disabled' : ''} onclick="window.DevCorpUI.buyRival('${c.id}')" title="Купить 25% акций. При 100% компания перейдёт вам!">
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

  // Генератор SVG превью устройства для конструктора продукта
  function buildDeviceSvg(typeId, color) {
    if (typeId === 'app_simple' || typeId === 'app_pro') {
      return `<svg width="110" height="140" viewBox="0 0 110 140">
        <rect x="15" y="10" width="80" height="120" rx="14" fill="#1e293b" stroke="${color}" stroke-width="3"/>
        <rect x="25" y="26" width="60" height="36" rx="8" fill="${color}" opacity="0.85"/>
        <circle cx="55" cy="44" r="10" fill="#fff" opacity="0.9"/>
        <rect x="25" y="72" width="26" height="22" rx="5" fill="#334155"/>
        <rect x="59" y="72" width="26" height="22" rx="5" fill="#334155"/>
        <rect x="25" y="102" width="60" height="12" rx="4" fill="#3b82f6" opacity="0.6"/>
      </svg>`;
    }
    if (typeId === 'laptop' || typeId === 'workstation') {
      return `<svg width="160" height="120" viewBox="0 0 160 120">
        <rect x="24" y="16" width="112" height="68" rx="6" fill="#0f172a" stroke="${color}" stroke-width="3"/>
        <rect x="31" y="23" width="98" height="54" rx="2" fill="#1e3a8a"/>
        <circle cx="80" cy="50" r="12" fill="${color}" opacity="0.8"/>
        <polygon points="10,88 150,88 142,102 18,102" fill="#475569"/>
      </svg>`;
    }
    if (typeId === 'smart_tv') {
      return `<svg width="170" height="120" viewBox="0 0 170 120">
        <rect x="12" y="14" width="146" height="82" rx="5" fill="#090d16" stroke="${color}" stroke-width="3"/>
        <rect x="18" y="20" width="134" height="70" fill="url(#tvgrad)"/>
        <defs><linearGradient id="tvgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${color}"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>
        <rect x="75" y="96" width="20" height="10" fill="#475569"/>
        <rect x="50" y="106" width="70" height="5" rx="2" fill="#64748b"/>
      </svg>`;
    }
    if (typeId === 'smartwatch') {
      return `<svg width="110" height="140" viewBox="0 0 110 140">
        <rect x="38" y="8" width="34" height="30" rx="5" fill="#334155"/>
        <rect x="38" y="102" width="34" height="30" rx="5" fill="#334155"/>
        <rect x="24" y="34" width="62" height="72" rx="18" fill="#0f172a" stroke="${color}" stroke-width="3.5"/>
        <circle cx="55" cy="70" r="18" fill="none" stroke="${color}" stroke-width="3"/>
        <line x1="55" y1="70" x2="55" y2="57" stroke="#fff" stroke-width="2.5"/>
        <line x1="55" y1="70" x2="66" y2="70" stroke="#38bdf8" stroke-width="2"/>
      </svg>`;
    }
    if (typeId === 'tablet') {
      return `<svg width="140" height="140" viewBox="0 0 140 140">
        <rect x="20" y="12" width="100" height="116" rx="10" fill="#0f172a" stroke="${color}" stroke-width="3.5"/>
        <rect x="28" y="22" width="84" height="94" rx="4" fill="#1e293b"/>
        <circle cx="70" cy="68" r="18" fill="${color}" opacity="0.75"/>
      </svg>`;
    }
    // Смартфон / Кнопочный / Прочие гаджеты
    return `<svg width="110" height="140" viewBox="0 0 110 140">
      <rect x="26" y="10" width="58" height="120" rx="11" fill="#0f172a" stroke="${color}" stroke-width="3.5"/>
      <rect x="32" y="20" width="46" height="${typeId === 'phone_basic' ? '44' : '96'}" rx="5" fill="#1e293b"/>
      <circle cx="55" cy="52" r="11" fill="${color}" opacity="0.8"/>
      ${typeId === 'phone_basic' ? '<rect x="34" y="72" width="42" height="44" rx="4" fill="#334155"/>' : ''}
    </svg>`;
  }

  function openProductCreator(sequelProd = null) {
    const st = window.DevCorpSim.getState();
    if (!st) return;
    if (st.activeProject) {
      showToast('Сначала завершите текущий проект в разработке!', 'warning');
      return;
    }

    const unlockedTypes = Object.values(DATA.PRODUCT_TYPES).filter(pt => {
      const tech = DATA.TECH_TREE.find(t => t.unlocksProduct === pt.id);
      return !tech || window.DevCorpSim.hasTech(tech.id);
    });

    const firstType = sequelProd ? DATA.PRODUCT_TYPES[sequelProd.typeId] : (unlockedTypes[0] || DATA.PRODUCT_TYPES.app_simple);
    const nextGen = sequelProd ? ((sequelProd.generation || 1) + 1) : 1;
    const baseName = sequelProd
      ? sequelProd.name.replace(/\s+\d+$/, '').replace(/\s+(Lite|Pro|Ultra)$/i, '')
      : `${st.company.name} ${firstType.segments[0]}`;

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
      const tech = DATA.TECH_TREE.find(t => t.unlocksProduct === pt.id);
      const unlocked = !tech || window.DevCorpSim.hasTech(tech.id);
      const active = creatorDraft.typeId === pt.id;
      const disabledSwitch = creatorDraft.isSequel && !active;
      return `
        <button class="cat-btn ${active ? 'active' : ''} ${unlocked && !disabledSwitch ? '' : 'locked'}"
          ${unlocked && !disabledSwitch ? `onclick="window.DevCorpUI.selectCreatorType('${pt.id}')"` : `title="${disabledSwitch ? 'Категория закреплена за сиквелом' : 'Откройте в исследованиях: ' + (tech ? tech.name : '')}"`}>
          <div style="font-size:1.25rem;">${pt.icon}</div>
          <div>${pt.name}</div>
          ${!unlocked ? '<div style="font-size:0.68rem; color:#f87171;">🔒 Исследовать</div>' : ''}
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
              const lockNote = unlocked ? '' : `🔒 (Исследовать${o.minYear > st.date.year ? ' с ' + o.minYear + ' г.' : ''})`;
              return `<option value="${o.id}" ${creatorDraft.components[slot] === o.id ? 'selected' : ''} ${unlocked ? '' : 'disabled'}>
                ${o.name} (${o.cost > 0 ? '+' + fmtMoney(o.cost) : 'баз.'}) ${lockNote}
              </option>`;
            }).join('')}
          </select>
        </div>
      `;
    };

    openModal(`
      <div class="modal-header">
        <h2>${creatorDraft.isSequel ? `🧬 Новое поколение #${creatorDraft.generation}` : '✨ Конструктор нового продукта'}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>

      <div class="form-group">
        <label>1. Категория техники или софта</label>
        <div class="cat-grid">${allCatsHtml}</div>
      </div>

      <div class="creator-grid">
        <div>
          <div class="form-group">
            <label>Название продукта</label>
            <input class="input" id="cr-name" value="${creatorDraft.name}" oninput="window.DevCorpUI.setCreatorField('name', this.value)" />
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div class="form-group">
              <label>Класс линейки</label>
              <select class="select" onchange="window.DevCorpUI.setCreatorTier(this.value)">
                ${Object.values(DATA.PRODUCT_TIERS).map(t => `<option value="${t.id}" ${creatorDraft.tierId === t.id ? 'selected' : ''}>${t.name} (${t.desc.split('.')[0]})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Сегмент</label>
              <select class="select" onchange="window.DevCorpUI.setCreatorField('segment', this.value)">
                ${pType.segments.map(s => `<option value="${s}" ${creatorDraft.segment === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
          </div>

          ${compSelect('cpu', 'Процессор (CPU) — только изученные')}
          ${compSelect('display', 'Экран / Матрица')}
          ${compSelect('battery', 'Батарея / Питание')}
          ${compSelect('body', 'Корпус и материалы')}
          ${compSelect('software_stack', 'Программная платформа')}

          <div class="form-group">
            <label>Розничная цена: <b id="cr-price-val" style="color:#34d399;">${fmtMoney(creatorDraft.retailPrice)}</b>
              ${!pType.isSoftware ? `<span id="cr-margin-val">(Маржа: <b style="color:${profitPerUnit > 0 ? '#34d399' : '#f87171'};">${fmtMoney(profitPerUnit)}/шт</b>)</span>` : ''}
            </label>
            <div class="slider-row">
              <input type="range" min="${pType.isSoftware ? 1 : Math.max(15, Math.round(unitCost * 0.8))}" max="${Math.round(pType.maxPrice * tier.priceMult)}" value="${creatorDraft.retailPrice}"
                oninput="window.DevCorpUI.updateCreatorSlider('retailPrice', Number(this.value))" />
            </div>
          </div>

          ${!pType.isSoftware ? `
            <div class="form-group">
              <label>Начальная партия выпуска: <b id="cr-batch-val">${fmtNum(creatorDraft.batchSize)} шт.</b>
                (${st.factoryLevel === 0 ? 'Контрактник +45%' : 'Свой завод!'})
              </label>
              <div class="slider-row">
                <input type="range" min="500" max="50000" step="500" value="${creatorDraft.batchSize}"
                  oninput="window.DevCorpUI.updateCreatorSlider('batchSize', Number(this.value))" />
              </div>
            </div>
          ` : ''}

          <div class="form-group">
            <label>Маркетинговая кампания</label>
            <select class="select" onchange="window.DevCorpUI.setCreatorField('marketingId', this.value)">
              ${DATA.MARKETING_CAMPAIGNS.map(m => `<option value="${m.id}" ${creatorDraft.marketingId === m.id ? 'selected' : ''}>${m.name} (${fmtMoney(m.cost)}) — ${m.desc}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="device-preview-box">
          <div style="font-weight:700; width:100%; display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <span>🎨 Студия: ${pType.icon} <span id="cr-preview-title">${creatorDraft.name}</span></span>
            <label class="btn btn-sm btn-secondary" style="cursor:pointer; margin:0;" title="Загрузить свой PNG или SVG логотип на корпус">
              🖼️ Свой лого
              <input type="file" accept=".png,.svg,image/png,image/svg+xml" id="cr-logo-upload" class="hidden" />
            </label>
          </div>
          <div id="cr-design-studio" class="designer-wrap"></div>
          <div class="picker-row" style="align-items:center;" title="Цвет корпуса / акцента">
            ${DATA.BRAND_COLORS.slice(0, 6).map(col => `<div class="color-dot ${creatorDraft.deviceColor === col ? 'active' : ''}" style="background:${col};" onclick="window.DevCorpUI.setCreatorField('deviceColor', '${col}')"></div>`).join('')}
            <button type="button" class="btn btn-sm btn-secondary" onclick="window.DevCorpUI.openCreatorColorPicker()">🎨 Палитра...</button>
          </div>
          <div id="cr-summary-box" style="width:100%; background:var(--bg-card); padding:12px; border-radius:10px; font-size:0.84rem; display:flex; flex-direction:column; gap:6px;">
            ${!pType.isSoftware ? `<div>Себестоимость 1 шт.: <b>${fmtMoney(unitCost)}</b></div>` : '<div>Тип: <b>Цифровой продукт (без склада)</b></div>'}
            <div>Маркетинг: <b>${fmtMoney(marketing.cost)}</b></div>
            ${!pType.isSoftware ? `<div>Партия (${fmtNum(creatorDraft.batchSize)} шт.): <b>${fmtMoney(prodUpfront)}</b></div>` : ''}
            <div style="border-top:1px solid var(--border); padding-top:6px; font-size:0.95rem;">
              Итого к запуску: <b style="color:${st.money >= totalUpfront ? '#34d399' : '#f87171'};">${fmtMoney(totalUpfront)}</b>
            </div>
          </div>
          <button id="cr-launch-btn" class="btn btn-primary" style="width:100%;" ${st.money < totalUpfront ? 'disabled' : ''} onclick="window.DevCorpUI.launchCreatorProject()">
            🚀 Начать разработку!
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
          showToast('Собственный логотип загружен на корпус!', 'positive');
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
        <h2>🚀 Основание компании — DevCorp Tycoon</h2>
        ${canCancel ? `<button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>` : ''}
      </div>
      <p class="muted" style="margin-bottom:16px;">Создайте свою корпорацию, исследуйте технологии по эпохам и победите сильных конкурентов!</p>

      <div class="form-group">
        <label>Название вашей компании</label>
        <input class="input" id="ng-company" value="DevCorp" maxlength="24" />
      </div>

      <div class="form-group">
        <label>Имя основателя (CEO)</label>
        <input class="input" id="ng-ceo" value="Алекс" maxlength="20" />
      </div>

      <div class="form-group">
        <label>Логотип бренда (иконка или свой PNG / SVG файл)</label>
        <div class="picker-row" id="ng-logos" style="align-items:center;">
          ${DATA.COMPANY_LOGOS.map((l, i) => `<div class="picker-chip ${i === 0 ? 'active' : ''}" data-logo="${l.icon}">${l.icon}</div>`).join('')}
          <label class="btn btn-sm btn-secondary" style="cursor:pointer; margin:0;">
            🖼️ Загрузить PNG/SVG
            <input type="file" accept=".png,.svg,image/png,image/svg+xml" id="ng-logo-file" class="hidden" />
          </label>
          <span id="ng-custom-logo-preview"></span>
        </div>
      </div>

      <div class="form-group">
        <label>Фирменный цвет</label>
        <div class="picker-row" id="ng-colors" style="align-items:center;">
          ${DATA.BRAND_COLORS.map((c, i) => `<div class="color-dot ${i === 0 ? 'active' : ''}" style="background:${c};" data-color="${c}"></div>`).join('')}
          <button type="button" class="btn btn-sm btn-secondary" id="ng-open-cp">🎨 Палитра...</button>
          <span id="ng-color-badge" style="width:24px;height:24px;border-radius:6px;background:${selectedColor};border:1px solid #fff;"></span>
        </div>
      </div>

      <div class="form-group">
        <label>Стартовые условия</label>
        <select class="select" id="ng-diff">
          ${Object.values(DATA.DIFFICULTIES).map(d => `<option value="${d.id}">${d.name} — ${d.desc}</option>`).join('')}
        </select>
      </div>

      <div style="display:flex; gap:10px; margin-top:18px;">
        <button class="btn btn-primary" style="flex:1;" id="ng-start-btn">🏢 Основать компанию</button>
        ${hasSave && !canCancel ? `<button class="btn btn-success" id="ng-continue-btn">▶ Продолжить сохранение</button>` : ''}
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
      closeModal();
      hideMainMenu();
      renderHUD();
      renderActiveTab();
    });

    const contBtn = document.getElementById('ng-continue-btn');
    if (contBtn) {
      contBtn.addEventListener('click', () => {
        window.DevCorpSim.loadGame();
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
        contBtn.textContent = `▶ Продолжить (${st.company.name} · ${st.date.year} г.)`;
      }
    }
    if (menu) menu.classList.remove('hidden');
  }

  function hideMainMenu() {
    const menu = document.getElementById('main-menu');
    if (menu) menu.classList.add('hidden');
  }

  function openAboutModal() {
    openModal(`
      <div class="modal-header">
        <h2>💎 Об игре</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <div class="about-box">
        <img src="assets/lymo-logo.png" alt="Lymo" class="about-lymo-logo" />
        <div class="about-title">Создано Lymo</div>
        <div class="about-love">с любовью ❤️</div>
        <p class="muted" style="max-width:340px; margin-top:4px;">
          DevCorp Tycoon — симулятор создания IT-империи, гаджетов и собственных заводов.
        </p>
        <a href="https://lymo.pages.dev" target="_blank" rel="noopener noreferrer"
          class="btn btn-primary" style="width:100%; margin-top:12px; text-decoration:none;">
          🌐 Перейти на сайт Lymo (lymo.pages.dev)
        </a>
      </div>
    `, 'narrow');
  }

  function openSettingsModal() {
    const ecoOn = document.body.classList.contains('eco-mode');
    const sfxOn = window.DevCorpAudio ? window.DevCorpAudio.isEnabled() : true;
    const musOn = window.DevCorpAudio ? window.DevCorpAudio.isMusicEnabled() : true;
    const tracks = window.DevCorpAudio ? window.DevCorpAudio.getTracks() : [];
    const curTrack = window.DevCorpAudio ? window.DevCorpAudio.getCurrentTrack() : null;

    openModal(`
      <div class="modal-header">
        <h2>⚙️ Настройки и оптимизация</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="panel-card" style="padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <div style="font-weight:700;">⚡ Оптимизация (Экономный режим)</div>
            <div class="muted" style="font-size:0.78rem;">Вырубает анимации, блюр, частицы и сложную рисовку для слабых ПК и Android</div>
          </div>
          <button class="btn btn-sm ${ecoOn ? 'btn-success' : 'btn-secondary'}" id="set-eco-btn">
            ${ecoOn ? 'ВКЛ' : 'ВЫКЛ'}
          </button>
        </div>

        <div class="panel-card" style="padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <div style="font-weight:700;">🔊 Звуковые эффекты</div>
            <div class="muted" style="font-size:0.78rem;">Звуки кликов, найма, релизов и уведомлений</div>
          </div>
          <button class="btn btn-sm ${sfxOn ? 'btn-success' : 'btn-secondary'}" id="set-sfx-btn">
            ${sfxOn ? 'ВКЛ' : 'ВЫКЛ'}
          </button>
        </div>

        <div class="panel-card" style="padding:12px; display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div style="font-weight:700;">🎵 Фоновая музыка</div>
              <div class="muted" style="font-size:0.78rem;">Приятная процедурная музыка</div>
            </div>
            <button class="btn btn-sm ${musOn ? 'btn-success' : 'btn-secondary'}" id="set-mus-btn">
              ${musOn ? 'ВКЛ' : 'ВЫКЛ'}
            </button>
          </div>
          <select class="select" id="set-track-sel">
            ${tracks.map((t, i) => `<option value="${i}" ${curTrack && curTrack.id === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}
          </select>
        </div>
      </div>
    `, 'narrow');

    document.getElementById('set-eco-btn').addEventListener('click', () => {
      const next = !document.body.classList.contains('eco-mode');
      window.DevCorpUI.setEcoMode(next);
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
        <h2>🛋️ Магазин обустройства офиса</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <p class="muted" style="margin-bottom:14px;">Купленные предметы появляются прямо в вашем офисе и дают постоянные бонусы команде!</p>
      <div class="shop-grid">
        ${DATA.OFFICE_SHOP.map(item => {
          const isOwned = owned.has(item.id);
          const lvlOk = st.officeLevel >= item.minOfficeLevel;
          const reqOff = DATA.OFFICE_LEVELS[item.minOfficeLevel];
          return `
            <div class="shop-card ${isOwned ? 'owned' : ''}">
              <div style="font-size:1.6rem;">${item.icon}</div>
              <div style="font-weight:700;">${item.name}</div>
              <div class="muted" style="font-size:0.8rem; flex:1;">${item.desc}</div>
              ${isOwned
                ? `<span style="color:#34d399; font-weight:700; font-size:0.85rem;">✓ Установлено в офисе</span>`
                : !lvlOk
                  ? `<span style="color:#fbbf24; font-size:0.8rem;">🔒 Нужен офис: ${reqOff.name}</span>`
                  : `<button class="btn btn-sm btn-primary" ${st.money < item.cost ? 'disabled' : ''} onclick="window.DevCorpUI.buyShopItem('${item.id}')">Купить (${fmtMoney(item.cost)})</button>`}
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
          <h2>🎤 Живая презентация DevConf: ${product.name}</h2>
          <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
        </div>
        <div class="keynote-stage">
          <div style="font-size:1.1rem; font-weight:700; margin-bottom:6px;">Вы на сцене перед тысячами зрителей и журналистами!</div>
          <div class="muted">Выберите <b>3 главных акцента</b> презентации, чтобы зажечь зал (${picked.length}/3):</div>
        </div>
        <div class="keynote-accents">
          ${DATA.KEYNOTE_ACCENTS.map(acc => {
            const active = picked.includes(acc.id);
            return `<button type="button" class="btn ${active ? 'btn-primary' : 'btn-secondary'}" data-kn-id="${acc.id}" ${finished ? 'disabled' : ''}>
              ${acc.label}
            </button>`;
          }).join('')}
        </div>
        <div id="kn-result-box"></div>
        <button class="btn btn-success" style="width:100%;" id="kn-launch-btn" ${picked.length < 3 ? 'disabled' : ''}>
          🔥 Завершить презентацию и сорвать овации!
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
        // Считаем совпадения с сильными сторонами продукта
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
        showToast(`Овации на DevConf! +${fansAdd} фанатов и +${Math.round(hypeAdd * 100)}% хайпа!`, 'positive');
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
    const trainCost = 1500 + emp.level * 600;

    openModal(`
      <div class="modal-header">
        <h2>${role.icon} ${emp.name}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <p class="muted" style="margin-bottom:12px;">${role.name} · ${emp.tier} · Уровень ${emp.level} · Зарплата ${fmtMoney(emp.salary)}/мес</p>
      ${emp.trait ? `<div class="trait-tag" style="margin-bottom:12px;">✨ ${emp.trait.name}: ${emp.trait.desc}</div>` : ''}
      <div class="panel-card" style="margin-bottom:14px;">
        <div class="skill-mini-grid" style="font-size:0.9rem;">
          <span>💻 Код: <b>${emp.skills.code}</b></span>
          <span>🔧 Железо: <b>${emp.skills.hardware}</b></span>
          <span>🎨 Дизайн: <b>${emp.skills.design}</b></span>
          <span>📣 Маркетинг: <b>${emp.skills.marketing}</b></span>
          <span>🔬 R&D: <b>${emp.skills.research}</b></span>
          <span>⚡ Энергия: <b>${Math.round(emp.energy)}%</b></span>
        </div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="window.DevCorpUI.trainEmp('${emp.id}', true)">🎓 Курсы (${fmtMoney(trainCost)})</button>
        <button class="btn btn-secondary" onclick="window.DevCorpUI.bonusEmp('${emp.id}', true)">💵 Премия ($1,000)</button>
        <button class="btn btn-danger" onclick="window.DevCorpUI.fireEmp('${emp.id}', true)">Уволить</button>
      </div>
    `, 'narrow');
  }

  function openReleaseModal(product) {
    const pType = DATA.PRODUCT_TYPES[product.typeId];
    const scoreCls = product.score >= 7.5 ? 'score-high' : product.score >= 5.5 ? 'score-mid' : 'score-low';
    openModal(`
      <div class="modal-header">
        <h2>🎉 Релиз: ${pType.icon} ${product.name}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <div style="display:flex; align-items:center; gap:16px; margin-bottom:16px;">
        ${product.design && window.DevCorpDesigner ? window.DevCorpDesigner.renderThumbnailSvg(product.design, 58, 74) : ''}
        <div class="score-badge ${scoreCls}" style="font-size:2rem; padding:12px 20px;">${product.score} / 10</div>
        <div>
          <div style="font-weight:700; font-size:1.05rem;">${product.score >= 8 ? 'Абсолютный хит рынка!' : product.score >= 6 ? 'Уверенный старт продаж!' : 'Сдержанные оценки прессы'}</div>
          <div class="muted">Цена: ${fmtMoney(product.retailPrice)} · Сегмент: ${product.segment}</div>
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
      <button class="btn btn-primary" style="width:100%;" onclick="window.DevCorpUI.closeModal()">Отлично, следим за продажами!</button>
    `, 'narrow');
  }

  return {
    getCurrentTab() { return currentTab; },
    switchTab,
    renderHUD,
    renderActiveTab,
    renderOfficeOverlay,
    showToast,
    openModal,
    closeModal,
    openProductCreator,
    openNewGameModal,
    openEmployeeModal,
    openReleaseModal,
    openOfficeShopModal,
    openKeynoteModal,
    openAboutModal,
    openSettingsModal,
    showMainMenu,
    hideMainMenu,
    setEcoMode(enabled) {
      document.body.classList.toggle('eco-mode', !!enabled);
      if (window.DevCorpOffice && window.DevCorpOffice.setEcoMode) {
        window.DevCorpOffice.setEcoMode(!!enabled);
      }
      try { localStorage.setItem('devcorp_eco_mode_v1', enabled ? '1' : '0'); } catch (e) {}
    },

    // Хелперы для inline onclick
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
      creatorDraft.name = `${st.company.name} ${pt.segments[0]} 1`;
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
      if (marginEl) marginEl.innerHTML = `(Маржа: <b style="color:${profitPerUnit > 0 ? '#34d399' : '#f87171'};">${fmtMoney(profitPerUnit)}/шт</b>)`;
      const batchEl = document.getElementById('cr-batch-val');
      if (batchEl) batchEl.textContent = `${fmtNum(creatorDraft.batchSize)} шт.`;

      const summary = document.getElementById('cr-summary-box');
      if (summary) {
        summary.innerHTML = `
          ${!pType.isSoftware ? `<div>Себестоимость 1 шт.: <b>${fmtMoney(unitCost)}</b></div>` : '<div>Тип: <b>Цифровой продукт (без склада)</b></div>'}
          <div>Маркетинг: <b>${fmtMoney(marketing.cost)}</b></div>
          ${!pType.isSoftware ? `<div>Партия (${fmtNum(creatorDraft.batchSize)} шт.): <b>${fmtMoney(prodUpfront)}</b></div>` : ''}
          <div style="border-top:1px solid var(--border); padding-top:6px; font-size:0.95rem;">
            Итого к запуску: <b style="color:${st.money >= totalUpfront ? '#34d399' : '#f87171'};">${fmtMoney(totalUpfront)}</b>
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
        showToast('Разработка началась! Команда уже за работой.', 'positive');
        switchTab('office');
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    },
    hireCand(id) {
      const res = window.DevCorpSim.hireCandidate(id);
      if (res.ok) {
        window.DevCorpAudio?.hire();
        showToast(`Нанят: ${res.employee.name}!`, 'positive');
        renderStaffTab();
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
      showToast('Сотрудник уволен.', 'warning');
      renderActiveTab();
      renderHUD();
    },
    trainEmp(id, fromModal = false) {
      const res = window.DevCorpSim.trainEmployee(id);
      if (res.ok) {
        window.DevCorpAudio?.click();
        showToast('Обучение пройдено! Навыки выросли.', 'positive');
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
        showToast('Премия выдана!', 'positive');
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
        showToast(`Заказана партия ${fmtNum(amount)} шт.`, 'info');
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
        showToast('Завод модернизирован!', 'positive');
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
        showToast('Предмет установлен в офисе!', 'positive');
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
        showToast('B2B-контракт принят в работу!', 'positive');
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
        showToast(`IPO успешно! Привлечено ${fmtMoney(res.raised)}!`, 'positive');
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
        if (res.acquired) window.DevCorpAudio?.release();
        else window.DevCorpAudio?.cash();
        showToast(res.acquired ? 'Конкурент полностью поглощён!' : 'Куплено 25% акций конкурента!', 'positive');
        renderFinanceTab();
        renderHUD();
      } else {
        window.DevCorpAudio?.alert();
        showToast(res.reason, 'warning');
      }
    }
  };
})();
