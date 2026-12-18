// Ядро симуляции экономики, персонала, биржи, экосистемы, B2B и производства DevCorp Tycoon
window.DevCorpSim = (function () {
  const DATA = window.DEVCORP_DATA;
  const SAVE_KEY = 'devcorp_tycoon_save_v2';

  function tr(key, params) {
    return window.DevCorpI18n ? window.DevCorpI18n.t(key, params) : key;
  }

  function td(group, id, field, fallback) {
    return window.DevCorpI18n ? window.DevCorpI18n.td(group, id, field, fallback) : fallback;
  }

  let state = null;
  let listeners = {};

  function on(event, cb) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(cb);
  }

  function emit(event, payload) {
    if (!listeners[event]) return;
    for (const cb of listeners[event]) cb(payload);
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function uid() {
    return 'id_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function generateAvatar() {
    const skins = ['#f5cba7', '#e0ac69', '#c68642', '#fde2c4'];
    const hairs = ['#1f2937', '#4a3525', '#92400e', '#d97706', '#6b7280', '#dc2626', '#2563eb'];
    const shirts = ['#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4', '#6366f1', '#ef4444'];
    return {
      skin: pick(skins),
      hair: pick(hairs),
      shirt: pick(shirts),
      glasses: Math.random() < 0.35
    };
  }

  function generateCandidate(tierBias = 0) {
    const roleKeys = Object.keys(DATA.ROLES);
    const roleKey = pick(roleKeys);
    const role = DATA.ROLES[roleKey];
    const roll = Math.random() + tierBias * 0.14;
    let tier = 'Junior';
    let level = randInt(1, 2);
    let baseSkill = randInt(13, 24);

    if (roll > 0.92) {
      tier = 'Легенда';
      level = randInt(7, 9);
      baseSkill = randInt(60, 82);
    } else if (roll > 0.72) {
      tier = 'Senior';
      level = randInt(4, 6);
      baseSkill = randInt(40, 58);
    } else if (roll > 0.38) {
      tier = 'Middle';
      level = randInt(2, 4);
      baseSkill = randInt(26, 40);
    }

    const skills = {
      code: Math.round(baseSkill * role.weights.code * (0.85 + Math.random() * 0.3)),
      hardware: Math.round(baseSkill * role.weights.hardware * (0.85 + Math.random() * 0.3)),
      design: Math.round(baseSkill * role.weights.design * (0.85 + Math.random() * 0.3)),
      marketing: Math.round(baseSkill * role.weights.marketing * (0.85 + Math.random() * 0.3)),
      research: Math.round(baseSkill * role.weights.research * (0.85 + Math.random() * 0.3))
    };

    const trait = Math.random() < 0.75 ? pick(DATA.TRAITS) : null;
    const totalPower = skills.code + skills.hardware + skills.design + skills.marketing + skills.research;
    let salary = Math.round((1300 + totalPower * 25) / 50) * 50;
    if (trait && trait.salaryMod) salary = Math.round((salary * trait.salaryMod) / 50) * 50;
    const hireCost = Math.round(salary * 0.9);

    return {
      id: uid(),
      name: `${pick(DATA.FIRST_NAMES)} ${pick(DATA.LAST_NAMES)}`,
      role: roleKey,
      tier,
      level,
      xp: 0,
      xpNext: level * 120,
      skills,
      salary,
      hireCost,
      mood: randInt(80, 96),
      energy: 100,
      trait,
      avatar: generateAvatar(),
      deskIndex: -1
    };
  }

  function refreshCandidates(free = false) {
    if (!state) return false;
    if (!free) {
      if (state.money < 600) return false;
      state.money -= 600;
      state.monthStats.expenses += 600;
    }
    const repBonus = (state.reputation || 10) / 110;
    state.candidates = [];
    for (let i = 0; i < 6; i++) {
      state.candidates.push(generateCandidate(repBonus));
    }
    emit('stateChanged');
    return true;
  }

  function newGame({ companyName, ceoName, logo, customLogoDataUrl, color, difficultyId }) {
    const diff = DATA.DIFFICULTIES[difficultyId] || DATA.DIFFICULTIES.garage;
    state = {
      version: 2,
      company: {
        name: (companyName || '').trim() || 'DevCorp',
        ceo: (ceoName || '').trim() || 'Алекс',
        logo: logo || '⚡',
        customLogoDataUrl: customLogoDataUrl || null,
        color: color || '#3b82f6',
        difficulty: diff.id,
        marketMultiplier: diff.marketMultiplier
      },
      date: {
        year: 2014,
        month: 1,
        week: 1,
        day: 1,
        totalDays: 0
      },
      speed: 1,
      money: diff.startMoney,
      rp: diff.startRP,
      fans: 200,
      reputation: 10,
      officeLevel: 0,
      officeItems: [],
      factoryLevel: 0,
      factoryUpgrades: { speed: false, qc: false, eco: false },
      ipo: {
        isPublic: false,
        sharesSoldPct: 0,
        sharePrice: 12,
        dividendRate: 0.05
      },
      b2bOffers: [],
      activeB2B: null,
      staff: [],
      candidates: [],
      unlockedTech: ['simple_apps', 'basic_phone'],
      activeResearch: null,
      activeProject: null,
      products: [],
      competitors: DATA.COMPETITORS.map(c => ({ ...c })),
      activeEvents: [],
      financeHistory: [],
      monthStats: {
        salesRevenue: 0, salaries: 0, rent: 0, factoryUpkeep: 0,
        rndCost: 0, marketingCost: 0, manufacturingCost: 0, expenses: 0
      },
      logs: [],
      totalRevenue: 0,
      totalUnitsSold: 0
    };

    refreshCandidates(true);
    addLog(tr('logFounded', { name: state.company.name }), 'info');
    saveGame();
    emit('newGame', state);
    emit('stateChanged');
    return state;
  }

  function setCompanyAppearance({ logo, customLogoDataUrl, color }) {
    if (!state) return;
    if (logo !== undefined) state.company.logo = logo;
    if (customLogoDataUrl !== undefined) state.company.customLogoDataUrl = customLogoDataUrl;
    if (color) state.company.color = color;
    saveGame();
    emit('stateChanged');
  }

  function addLog(text, type = 'info') {
    if (!state) return;
    const d = state.date;
    const stamp = `${String(d.month).padStart(2, '0')}/${d.year}`;
    state.logs.unshift({ id: uid(), stamp, text, type });
    if (state.logs.length > 55) state.logs.pop();
    emit('logAdded', state.logs[0]);
  }

  function getState() {
    return state;
  }

  function setSpeed(spd) {
    if (!state) return;
    state.speed = spd;
    emit('speedChanged', spd);
  }

  function hasTech(techId) {
    return state && state.unlockedTech.includes(techId);
  }

  function isItemUnlocked(itemObj) {
    if (!state || !itemObj) return false;
    const techOk = !itemObj.reqTech || hasTech(itemObj.reqTech);
    const yearOk = !itemObj.minYear || state.date.year >= itemObj.minYear;
    return techOk && yearOk;
  }

  function canResearch(techId) {
    if (!state || state.activeResearch) return { ok: false, reason: tr('simResearchBusy') };
    const tech = DATA.TECH_TREE.find(t => t.id === techId);
    if (!tech) return { ok: false, reason: tr('simTechNotFound') };
    if (hasTech(techId)) return { ok: false, reason: tr('simTechDone') };
    if (tech.minYear && state.date.year < tech.minYear) {
      return { ok: false, reason: tr('simTechEra', { y: tech.minYear, cur: state.date.year }) };
    }
    for (const req of tech.requires) {
      if (!hasTech(req)) {
        const reqObj = DATA.TECH_TREE.find(t => t.id === req);
        const reqName = reqObj ? td('TECH_TREE', reqObj.id, 'name', reqObj.name) : req;
        return { ok: false, reason: tr('simTechReq', { name: reqName }) };
      }
    }
    if (state.rp < tech.rpCost) return { ok: false, reason: tr('simNeedRP', { n: tech.rpCost }) };
    if (state.money < tech.moneyCost) return { ok: false, reason: tr('simNeedMoney', { amt: '$' + tech.moneyCost.toLocaleString('en-US') }) };
    return { ok: true };
  }

  function startResearch(techId) {
    const check = canResearch(techId);
    if (!check.ok) return check;
    const tech = DATA.TECH_TREE.find(t => t.id === techId);
    state.rp -= tech.rpCost;
    state.money -= tech.moneyCost;
    state.monthStats.rndCost += tech.moneyCost;
    state.monthStats.expenses += tech.moneyCost;
    state.activeResearch = {
      techId: tech.id,
      name: tech.name,
      icon: tech.icon,
      progressDays: 0,
      totalDays: tech.days
    };
    addLog(tr('logResStart', { icon: tech.icon, name: td('TECH_TREE', tech.id, 'name', tech.name) }), 'info');
    emit('stateChanged');
    return { ok: true };
  }

  // Магазин обустройства офиса
  function getOfficeBuffs() {
    const buffs = {
      coffeeRecovery: 1.0,
      moodBonus: 0,
      hardwareMult: 1.0,
      codeMult: 1.0,
      designMult: 1.0,
      bugFixBoost: 0,
      bonusRP: 0
    };
    if (!state || !state.officeItems) return buffs;
    for (const itemId of state.officeItems) {
      const item = DATA.OFFICE_SHOP.find(x => x.id === itemId);
      if (!item || !item.buff) continue;
      if (item.buff.coffeeRecovery) buffs.coffeeRecovery = Math.max(buffs.coffeeRecovery, item.buff.coffeeRecovery);
      if (item.buff.moodBonus) buffs.moodBonus += item.buff.moodBonus;
      if (item.buff.hardwareMult) buffs.hardwareMult *= item.buff.hardwareMult;
      if (item.buff.codeMult) buffs.codeMult *= item.buff.codeMult;
      if (item.buff.designMult) buffs.designMult *= item.buff.designMult;
      if (item.buff.bugFixBoost) buffs.bugFixBoost += item.buff.bugFixBoost;
      if (item.buff.bonusRP) buffs.bonusRP += item.buff.bonusRP;
    }
    return buffs;
  }

  function buyOfficeItem(itemId) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    if (state.officeItems.includes(itemId)) return { ok: false, reason: tr('simAlreadyOwned') };
    const item = DATA.OFFICE_SHOP.find(x => x.id === itemId);
    if (!item) return { ok: false, reason: tr('simItemNotFound') };
    if (state.officeLevel < item.minOfficeLevel) {
      const reqOff = DATA.OFFICE_LEVELS[item.minOfficeLevel];
      return { ok: false, reason: tr('simNeedOffice', { name: td('OFFICE_LEVELS', reqOff.level, 'name', reqOff.name) }) };
    }
    if (state.money < item.cost) return { ok: false, reason: tr('simNeedMoney', { amt: '$' + item.cost.toLocaleString('en-US') }) };

    state.money -= item.cost;
    state.monthStats.expenses += item.cost;
    state.officeItems.push(itemId);
    state.reputation = clamp(state.reputation + 2, 1, 100);
    addLog(tr('logOfficeShop', { icon: item.icon, name: td('OFFICE_SHOP', item.id, 'name', item.name) }), 'positive');
    emit('stateChanged');
    return { ok: true };
  }

  // Экосистема
  function getEcosystemInfo() {
    if (!state) return { level: 0, categories: 0, hasOwnOS: false, hasOwnChip: false, demandMult: 1.0, scoreBonus: 0 };
    const hasOwnOS = hasTech('mobile_os');
    const hasOwnChip = hasTech('custom_silicon');
    const ecoCats = new Set();
    for (const p of state.products) {
      if (p.score >= 5.5 && (p.usesOwnOS || p.isSoftware)) {
        ecoCats.add(p.typeId);
      }
    }
    let level = 0;
    if (hasOwnOS && ecoCats.size >= 1) level = 1;
    if (hasOwnOS && ecoCats.size >= 2) level = 2;
    if (hasOwnOS && ecoCats.size >= 3) level = 3;
    if (hasOwnOS && ecoCats.size >= 4 && hasOwnChip) level = 4;
    if (hasOwnOS && ecoCats.size >= 5 && hasOwnChip) level = 5;

    return {
      level,
      categories: ecoCats.size,
      hasOwnOS,
      hasOwnChip,
      demandMult: 1 + level * 0.12,
      scoreBonus: Number((level * 0.14).toFixed(2))
    };
  }

  // Персонал
  function hireCandidate(candidateId, preferredDesk = null) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    const office = DATA.OFFICE_LEVELS[state.officeLevel];
    if (state.staff.length >= office.maxStaff) {
      return { ok: false, reason: tr('simOfficeFull', { cur: office.maxStaff, max: office.maxStaff }) };
    }
    const idx = state.candidates.findIndex(c => c.id === candidateId);
    if (idx === -1) return { ok: false, reason: tr('simAlreadyHired') };
    const cand = state.candidates[idx];
    if (state.money < cand.hireCost) {
      return { ok: false, reason: tr('simNeedMoney', { amt: '$' + cand.hireCost.toLocaleString('en-US') }) };
    }
    state.money -= cand.hireCost;
    state.monthStats.expenses += cand.hireCost;

    const usedDesks = new Set(state.staff.map(s => s.deskIndex));
    let freeDesk = 0;
    if (
      typeof preferredDesk === 'number' &&
      preferredDesk >= 0 &&
      preferredDesk < office.maxStaff &&
      !usedDesks.has(preferredDesk)
    ) {
      freeDesk = preferredDesk;
    } else {
      while (usedDesks.has(freeDesk)) freeDesk++;
    }
    cand.deskIndex = freeDesk;

    state.staff.push(cand);
    state.candidates.splice(idx, 1);
    state.candidates.push(generateCandidate((state.reputation || 10) / 110));

    addLog(tr('logHired', {
      role: td('ROLES', cand.role, 'name', DATA.ROLES[cand.role].name),
      name: cand.name,
      tier: td('EMP_TIERS', cand.tier, 'name', cand.tier)
    }), 'positive');
    emit('staffChanged');
    emit('stateChanged');
    return { ok: true, employee: cand };
  }

  function fireEmployee(empId) {
    if (!state) return false;
    const idx = state.staff.findIndex(s => s.id === empId);
    if (idx === -1) return false;
    const emp = state.staff[idx];
    state.staff.splice(idx, 1);
    addLog(tr('logFired', { name: emp.name }), 'warning');
    emit('staffChanged');
    emit('stateChanged');
    return true;
  }

  function trainEmployee(empId) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    const emp = state.staff.find(s => s.id === empId);
    if (!emp) return { ok: false, reason: tr('simNotFound') };
    const cost = 1800 + emp.level * 700;
    if (state.money < cost) return { ok: false, reason: tr('simNeedMoney', { amt: '$' + cost.toLocaleString('en-US') }) };
    state.money -= cost;
    state.monthStats.expenses += cost;
    const roleW = DATA.ROLES[emp.role].weights;
    emp.skills.code += Math.max(1, Math.round(4 * roleW.code));
    emp.skills.hardware += Math.max(1, Math.round(4 * roleW.hardware));
    emp.skills.design += Math.max(1, Math.round(4 * roleW.design));
    emp.skills.marketing += Math.max(1, Math.round(4 * roleW.marketing));
    emp.skills.research += Math.max(1, Math.round(4 * roleW.research));
    emp.xp += 60;
    if (emp.xp >= emp.xpNext) {
      emp.level++;
      emp.xp -= emp.xpNext;
      emp.xpNext = emp.level * 120;
    }
    emp.mood = clamp(emp.mood + 8, 0, 100);
    state.rp += 4;
    addLog(tr('logTrained', { name: emp.name }), 'positive');
    emit('stateChanged');
    return { ok: true };
  }

  function bonusEmployee(empId) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    const emp = state.staff.find(s => s.id === empId);
    if (!emp) return { ok: false, reason: tr('simNotFound') };
    const cost = 1200;
    if (state.money < cost) return { ok: false, reason: tr('simNeedMoney', { amt: '$1,200' }) };
    state.money -= cost;
    state.monthStats.expenses += cost;
    emp.mood = clamp(emp.mood + 28, 0, 100);
    emp.energy = clamp(emp.energy + 25, 0, 100);
    addLog(tr('logBonus', { name: emp.name }), 'positive');
    emit('stateChanged');
    return { ok: true };
  }

  function upgradeOffice() {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    const nextLvl = state.officeLevel + 1;
    if (nextLvl >= DATA.OFFICE_LEVELS.length) return { ok: false, reason: tr('simMaxOffice') };
    const nextOffice = DATA.OFFICE_LEVELS[nextLvl];
    if (state.money < nextOffice.upgradeCost) {
      return { ok: false, reason: tr('simNeedMoney', { amt: '$' + nextOffice.upgradeCost.toLocaleString('en-US') }) };
    }
    state.money -= nextOffice.upgradeCost;
    state.monthStats.expenses += nextOffice.upgradeCost;
    state.officeLevel = nextLvl;
    state.reputation = clamp(state.reputation + 8, 0, 100);
    addLog(tr('logOfficeUpg', { name: td('OFFICE_LEVELS', nextOffice.level, 'name', nextOffice.name), max: nextOffice.maxStaff }), 'positive');
    emit('officeUpgraded', nextLvl);
    emit('stateChanged');
    return { ok: true };
  }

  // Завод
  function getFactoryCapacityPerMonth() {
    if (!state || state.factoryLevel === 0) return 0;
    const base = DATA.FACTORY_LEVELS[state.factoryLevel].capacityPerMonth;
    return state.factoryUpgrades.speed ? Math.round(base * 1.35) : base;
  }

  function getUnitCostMultiplier() {
    if (!state) return 1.45;
    const f = DATA.FACTORY_LEVELS[state.factoryLevel];
    let mult = f.costMultiplier;
    if (state.factoryLevel === 0 && state.activeEvents.some(e => e.effect === 'contractorPenalty')) {
      mult *= 1.28;
    }
    return mult;
  }

  function buildOrUpgradeFactory() {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    const nextLvl = state.factoryLevel + 1;
    if (nextLvl >= DATA.FACTORY_LEVELS.length) return { ok: false, reason: tr('simMaxFactory') };
    const f = DATA.FACTORY_LEVELS[nextLvl];
    if (f.reqTech && !hasTech(f.reqTech)) {
      const tech = DATA.TECH_TREE.find(t => t.id === f.reqTech);
      const tName = tech ? td('TECH_TREE', tech.id, 'name', tech.name) : f.reqTech;
      return { ok: false, reason: tr('simStudyFirst', { name: tName }) };
    }
    if (state.money < f.buildCost) {
      return { ok: false, reason: tr('simNeedMoney', { amt: '$' + f.buildCost.toLocaleString('en-US') }) };
    }
    state.money -= f.buildCost;
    state.monthStats.expenses += f.buildCost;
    state.factoryLevel = nextLvl;
    state.reputation = clamp(state.reputation + 10, 0, 100);
    addLog(tr('logFactoryBuilt', { name: td('FACTORY_LEVELS', f.level, 'name', f.name) }), 'positive');
    emit('stateChanged');
    return { ok: true };
  }

  function buyFactoryUpgrade(key) {
    if (!state || state.factoryLevel === 0) return { ok: false, reason: tr('simNeedFactory') };
    if (state.factoryUpgrades[key]) return { ok: false, reason: tr('simAlreadyBuilt') };
    const prices = { speed: 50000, qc: 62000, eco: 40000 };
    const cost = prices[key];
    if (state.money < cost) return { ok: false, reason: tr('simNeedMoney', { amt: '$' + cost.toLocaleString('en-US') }) };
    state.money -= cost;
    state.monthStats.expenses += cost;
    state.factoryUpgrades[key] = true;
    addLog(tr('logFactoryUpg'), 'positive');
    emit('stateChanged');
    return { ok: true };
  }

  // B2B-контракты
  function generateB2BOffer() {
    if (!state || state.factoryLevel === 0) return;
    const unlockedTpls = DATA.B2B_TEMPLATES.filter(tpl => {
      const tech = DATA.TECH_TREE.find(t => t.unlocksProduct === tpl.typeId);
      return !tech || hasTech(tech.id);
    });
    if (unlockedTpls.length === 0) return;
    const tpl = pick(unlockedTpls);
    const pType = DATA.PRODUCT_TYPES[tpl.typeId];
    const qty = tpl.qty + state.factoryLevel * 800;
    const payout = Math.round(qty * pType.basePrice * tpl.bonusMult);
    state.b2bOffers.unshift({
      id: uid(),
      title: tpl.title,
      typeId: tpl.typeId,
      qty,
      produced: 0,
      payout,
      weeksLeft: tpl.weeks
    });
    if (state.b2bOffers.length > 3) state.b2bOffers.pop();
  }

  function acceptB2B(offerId) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    if (state.factoryLevel === 0) return { ok: false, reason: tr('simB2bNeedFactory') };
    if (state.activeB2B) return { ok: false, reason: tr('simB2bActive') };
    const idx = state.b2bOffers.findIndex(o => o.id === offerId);
    if (idx === -1) return { ok: false, reason: tr('simB2bExpired') };
    const offer = state.b2bOffers[idx];
    const materialCost = Math.round(offer.qty * (DATA.PRODUCT_TYPES[offer.typeId].baseCost || 30) * getUnitCostMultiplier() * 0.7);
    if (state.money < materialCost) {
      return { ok: false, reason: tr('simNeedMoney', { amt: '$' + materialCost.toLocaleString('en-US') }) };
    }
    state.money -= materialCost;
    state.monthStats.manufacturingCost += materialCost;
    state.monthStats.expenses += materialCost;
    state.b2bOffers.splice(idx, 1);
    state.activeB2B = { ...offer };
    addLog(tr('logB2bStart', { title: offer.title, qty: offer.qty, pay: '$' + offer.payout.toLocaleString('en-US') }), 'info');
    emit('stateChanged');
    return { ok: true };
  }

  // Фондовая биржа и поглощения
  function getCompanyValuation() {
    if (!state) return 0;
    const officeVal = DATA.OFFICE_LEVELS[state.officeLevel].upgradeCost * 0.8;
    const factoryVal = DATA.FACTORY_LEVELS[state.factoryLevel].buildCost * 0.9;
    const eco = getEcosystemInfo();
    return Math.max(15000, Math.round(
      state.money +
      state.fans * 16 +
      state.unlockedTech.length * 14000 +
      officeVal +
      factoryVal +
      eco.level * 45000
    ));
  }

  function launchIPO(pct = 25) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    if (state.ipo.isPublic) return { ok: false, reason: tr('simAlreadyPublic') };
    const val = getCompanyValuation();
    if (val < 180000) return { ok: false, reason: tr('simIpoMinVal') };
    const raised = Math.round(val * (pct / 100));
    state.money += raised;
    state.ipo.isPublic = true;
    state.ipo.sharesSoldPct = pct;
    state.ipo.sharePrice = Math.max(10, Math.round((val / 10000) * 100) / 100);
    state.reputation = clamp(state.reputation + 8, 1, 100);
    addLog(tr('logIpo', { pct, amt: '$' + raised.toLocaleString('en-US') }), 'positive');
    emit('stateChanged');
    return { ok: true, raised };
  }

  function buyCompetitorShares(compId) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    const comp = state.competitors.find(c => c.id === compId);
    if (!comp || comp.acquired) return { ok: false, reason: tr('simAlreadyAcquired') };
    const cost = Math.round(comp.valuation * 0.25);
    if (state.money < cost) return { ok: false, reason: tr('simNeedMoney', { amt: '$' + cost.toLocaleString('en-US') }) };

    state.money -= cost;
    state.monthStats.expenses += cost;
    comp.ownedPct = Math.min(100, (comp.ownedPct || 0) + 25);

    if (comp.ownedPct >= 100) {
      comp.acquired = true;
      const gainedFans = Math.round(comp.valuation * 0.008);
      state.fans += gainedFans;
      state.rp += 45;
      state.reputation = clamp(state.reputation + 12, 1, 100);
      addLog(tr('logBuyout', { icon: comp.icon, name: comp.name, fans: gainedFans }), 'positive');
    } else {
      addLog(tr('logShareBuy', { icon: comp.icon, name: comp.name, pct: comp.ownedPct }), 'info');
    }
    emit('stateChanged');
    return { ok: true, acquired: comp.acquired };
  }

  // Стоимость компонентов и проверка на анти-клон
  function calculateComponentCost(typeId, components, tierId = 'standard') {
    const pType = DATA.PRODUCT_TYPES[typeId];
    if (!pType || pType.isSoftware) return 0;
    let compSum = 0;
    if (components) {
      for (const slot of ['cpu', 'display', 'battery', 'body', 'software_stack', 'camera_optics']) {
        const compId = components[slot];
        if (!compId) continue;
        const found = (DATA.COMPONENTS[slot] || []).find(c => c.id === compId);
        if (found) compSum += found.cost;
      }
    }
    let compScale = 1.0;
    if (typeId === 'phone_basic') compScale = 0.22;
    else if (typeId === 'smartwatch' || typeId === 'smart_home') compScale = 0.55;
    else if (typeId === 'laptop' || typeId === 'smart_tv' || typeId === 'console') compScale = 1.25;
    else if (typeId === 'vr_headset' || typeId === 'workstation' || typeId === 'robot') compScale = 1.45;

    const raw = (pType.baseCost || 20) * 0.6 + compSum * compScale;
    const tier = DATA.PRODUCT_TIERS[tierId] || DATA.PRODUCT_TIERS.standard;
    return Math.max(8, Math.round(raw * tier.costMult * getUnitCostMultiplier()));
  }

  function checkProductOriginality(config) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    const cleanName = (config.name || '').trim().toLowerCase();
    if (!cleanName) return { ok: false, reason: tr('simEnterName') };

    // 1. Запрет на точно такое же название
    if (state.products.some(p => p.name.trim().toLowerCase() === cleanName)) {
      return { ok: false, reason: tr('simDupName') };
    }

    // 2. Защита от спама одинакового продукта без улучшений
    const sameTypeProducts = state.products.filter(p => p.typeId === config.typeId);
    if (sameTypeProducts.length > 0) {
      const latest = sameTypeProducts[0]; // самый свежий продукт этой категории
      const ageDays = state.date.totalDays - (latest.releaseTotalDays || 0);
      const compSig = JSON.stringify(config.components || {});
      const latestSig = JSON.stringify(latest.components || {});
      const sameComps = compSig === latestSig;
      const sameTier = (config.tierId || 'standard') === (latest.tierId || 'standard');

      if (!config.isSequel && latest.activeOnMarket && sameComps && sameTier) {
        return {
          ok: false,
          reason: tr('simDupGuard', { name: latest.name })
        };
      }

      if (ageDays < 35 && sameComps && sameTier) {
        return {
          ok: false,
          reason: tr('simCooldown', { name: latest.name, w: Math.ceil((35 - ageDays) / 7) })
        };
      }
    }

    return { ok: true };
  }

  function startProject(config) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    if (state.activeProject) return { ok: false, reason: tr('simProjectBusy') };
    const pType = DATA.PRODUCT_TYPES[config.typeId];
    if (!pType) return { ok: false, reason: tr('simUnknownType') };

    const origCheck = checkProductOriginality(config);
    if (!origCheck.ok) return origCheck;

    const marketing = DATA.MARKETING_CAMPAIGNS.find(m => m.id === config.marketingId) || DATA.MARKETING_CAMPAIGNS[0];
    const tierId = config.tierId || 'standard';
    const unitCost = calculateComponentCost(config.typeId, config.components, tierId);
    const batchSize = pType.isSoftware ? 0 : Math.max(500, Number(config.batchSize) || 2000);

    const productionUpfront = pType.isSoftware ? 0 : unitCost * batchSize;
    const keynoteCost = Number(config.keynoteCost) || 0;
    const totalUpfront = marketing.cost + productionUpfront + keynoteCost;

    if (state.money < totalUpfront) {
      return { ok: false, reason: tr('simNeedLaunch', { amt: '$' + totalUpfront.toLocaleString('en-US') }) };
    }

    state.money -= totalUpfront;
    state.monthStats.marketingCost += marketing.cost;
    state.monthStats.manufacturingCost += productionUpfront;
    state.monthStats.expenses += totalUpfront;

    const usesOwnOS = !!(
      pType.isSoftware ||
      (config.components && (config.components.software_stack === 'sw_os' || config.components.software_stack === 'sw_ai'))
    );

    const dfRaw = config.devFocus || { a: 25, b: 25, c: 25, d: 25 };
    const dfSum = Math.max(1, (Number(dfRaw.a) || 0) + (Number(dfRaw.b) || 0) + (Number(dfRaw.c) || 0) + (Number(dfRaw.d) || 0));
    const devFocus = {
      a: Math.round(((Number(dfRaw.a) || 25) / dfSum) * 100),
      b: Math.round(((Number(dfRaw.b) || 25) / dfSum) * 100),
      c: Math.round(((Number(dfRaw.c) || 25) / dfSum) * 100),
      d: Math.round(((Number(dfRaw.d) || 25) / dfSum) * 100)
    };

    state.activeProject = {
      id: uid(),
      name: config.name.trim(),
      typeId: config.typeId,
      tierId,
      generation: Number(config.generation) || 1,
      lineageId: config.lineageId || uid(),
      isSequel: !!config.isSequel,
      segment: config.segment || pType.segments[0],
      isSoftware: pType.isSoftware,
      usesOwnOS,
      deviceColor: config.deviceColor || state.company.color,
      design: config.design ? JSON.parse(JSON.stringify(config.design)) : null,
      designBonus: Number(config.designBonus) || 0,
      designEval: config.designEval || null,
      devFocus,
      components: config.components || {},
      marketingId: marketing.id,
      marketingHype: marketing.hype,
      hasKeynote: !!marketing.hasKeynote,
      keynoteBonus: Number(config.keynoteBonus) || 0,
      unitCost,
      retailPrice: Number(config.retailPrice) || pType.basePrice,
      batchSize,
      autoRestock: !!config.autoRestock,
      progress: 0,
      targetWork: pType.baseDevWork + (tierId === 'ultra' ? 80 : tierId === 'pro' ? 40 : 0),
      points: { code: 0, hardware: 0, design: 0, marketing: 0 },
      bugs: 0,
      bugsFixed: 0
    };

    addLog(tr('logProjStart', { icon: pType.icon, name: state.activeProject.name }), 'info');
    emit('stateChanged');
    return { ok: true };
  }

  function applyKeynoteOutcome(projId, hypeAdd, fansAdd) {
    if (!state) return;
    const prod = state.products.find(p => p.id === projId);
    if (prod) {
      prod.hype = Number((prod.hype + hypeAdd).toFixed(2));
      state.fans += fansAdd;
      addLog(tr('logKeynote', { name: prod.name, fans: fansAdd, hype: Math.round(hypeAdd * 100) }), 'positive');
      emit('stateChanged');
    }
  }

  function finishProject() {
    const proj = state.activeProject;
    if (!proj) return;
    const pType = DATA.PRODUCT_TYPES[proj.typeId];
    const tier = DATA.PRODUCT_TIERS[proj.tierId] || DATA.PRODUCT_TIERS.standard;

    let compPower = 50;
    if (!proj.isSoftware && proj.components) {
      let sum = 0;
      let count = 0;
      for (const slot of ['cpu', 'display', 'battery', 'body', 'software_stack', 'camera_optics']) {
        const found = (DATA.COMPONENTS[slot] || []).find(c => c.id === proj.components[slot]);
        if (found) { sum += found.power; count++; }
      }
      compPower = count > 0 ? sum / count : 42;
    } else if (proj.isSoftware) {
      const feat = proj.components && proj.components.app_features
        ? (DATA.COMPONENTS.app_features || []).find(c => c.id === proj.components.app_features)
        : null;
      const baseSw = hasTech('pro_apps') ? 82 : hasTech('mobile_os') ? 66 : 46;
      compPower = feat ? Math.round((baseSw + feat.power) * 0.52) : baseSw;
    }

    // Ожидания рынка растут с разумным потолком для поздних лет (2025+)
    const yearDiff = Math.max(0, state.date.year - 2014);
    const yearExpect = Math.min(10, yearDiff) * 4.4 + Math.max(0, yearDiff - 10) * 0.9;
    const activeRivalsAvgTech = state.competitors.filter(c => !c.acquired).reduce((a, c) => a + c.techLevel, 0) / Math.max(1, state.competitors.filter(c => !c.acquired).length);
    const marketExpectation = Math.min(96, 36 + yearExpect + activeRivalsAvgTech * 1.6);

    const compScore = clamp((compPower / marketExpectation) * 5.2, 2.0, 6.2);

    const pts = proj.points;
    const w = pType.weights;
    const weightedWork =
      pts.code * w.code +
      pts.hardware * w.hardware +
      pts.design * w.design +
      pts.marketing * w.marketing;
    const teamScore = clamp((weightedWork / (proj.targetWork * 0.72)) * 3.1, 0.9, 3.5);

    const eco = getEcosystemInfo();
    let techBonus = eco.scoreBonus;
    if (hasTech('mobile_os')) techBonus += 0.3;
    if (proj.components && proj.components.cpu === 'cpu_custom') techBonus += 0.75;
    if (state.factoryLevel > 0 && state.factoryUpgrades.qc) techBonus += 0.55;

    const fairPrice = proj.isSoftware ? pType.basePrice * 1.35 * tier.priceMult : Math.max(pType.basePrice * tier.priceMult, proj.unitCost * 2.05);
    const priceRatio = proj.retailPrice / fairPrice;
    let pricePenalty = 0;
    if (priceRatio > 1.45) pricePenalty = (priceRatio - 1.45) * 1.5;

    const unfixedBugs = Math.max(0, proj.bugs - proj.bugsFixed);
    const bugPenalty = Math.min(1.6, unfixedBugs * 0.13);

    const perfectBonus = state.staff.some(s => s.trait && s.trait.id === 'perfectionist') ? 0.3 : 0;
    const designBonus = clamp(Number(proj.designBonus) || 0, -0.45, 1.15);

    const idealFocus = (DATA.DEV_FOCUS_PRESETS && (DATA.DEV_FOCUS_PRESETS[proj.segment] || DATA.DEV_FOCUS_PRESETS.default)) || { a: 25, b: 25, c: 25, d: 25 };
    const df = proj.devFocus || { a: 25, b: 25, c: 25, d: 25 };
    const diffFocus = Math.abs(df.a - idealFocus.a) + Math.abs(df.b - idealFocus.b) + Math.abs(df.c - idealFocus.c) + Math.abs(df.d - idealFocus.d);
    const focusBonus = Number(clamp(0.45 - diffFocus * 0.006, -0.1, 0.45).toFixed(2));

    // Бонус за удачный сиквел (если улучшились по сравнению с предыдущим поколением)
    const sequelBonus = proj.isSequel ? 0.25 : 0;

    let rawScore = compScore + teamScore + techBonus + perfectBonus + designBonus + focusBonus + tier.scoreMod + sequelBonus - pricePenalty - bugPenalty;
    if (state.company.difficulty === 'hardcore') rawScore -= 0.45;
    const finalScore = Number(clamp(rawScore + (Math.random() * 0.6 - 0.3), 2.2, 9.9).toFixed(1));

    const designEvalPct = proj.designEval ? proj.designEval.percent : 68;
    const subScores = {
      design: Number(clamp(4.0 + (designEvalPct / 100) * 5.2 + (designBonus * 0.8), 1.5, 10.0).toFixed(1)),
      tech: Number(clamp((compScore / 6.2) * 8.6 + focusBonus + (teamScore * 0.28), 1.5, 10.0).toFixed(1)),
      value: Number(clamp(8.8 - pricePenalty * 2.1 + (tier.scoreMod * 0.4) - bugPenalty * 0.8, 1.5, 10.0).toFixed(1)),
      innovation: Number(clamp(4.5 + techBonus * 2.2 + sequelBonus + (proj.usesOwnOS ? 1.1 : 0) + (proj.components?.cpu === 'cpu_custom' ? 1.0 : 0), 1.5, 10.0).toFixed(1))
    };

    const pTypeName = td('PRODUCT_TYPES', pType.id, 'name', pType.name).toLowerCase();
    const segName = td('SEGMENTS', proj.segment, 'name', proj.segment);
    const reviews = [
      {
        outlet: 'TechPulse',
        score: Number(clamp(finalScore + (Math.random() * 0.6 - 0.3), 2, 10).toFixed(1)),
        quote: finalScore >= 8
          ? tr('revGreat', { name: proj.name, seg: segName })
          : finalScore >= 6
            ? tr('revGood', { type: pTypeName })
            : tr('revWeak')
      },
      {
        outlet: 'GadgetLab',
        score: Number(clamp(finalScore + (Math.random() * 0.8 - 0.4), 2, 10).toFixed(1)),
        quote: proj.components?.cpu === 'cpu_custom'
          ? tr('revCpu')
          : designBonus >= 0.45
            ? tr('revDesign')
            : tr('revBuild')
      },
      {
        outlet: 'DevReview',
        score: Number(clamp(finalScore + (Math.random() * 0.6 - 0.3), 2, 10).toFixed(1)),
        quote: eco.level >= 2 && proj.usesOwnOS
          ? tr('revEco')
          : unfixedBugs > 4
            ? tr('revBugs')
            : tr('revStable')
      }
    ];

    const gainedFans = Math.round((finalScore * 110 + state.reputation * 16) * proj.marketingHype);
    const gainedRP = Math.round(8 + finalScore * 2.1);
    state.fans += gainedFans;
    state.rp += gainedRP;
    state.reputation = clamp(state.reputation + (finalScore >= 7.5 ? 6 : finalScore >= 5.5 ? 2 : -3), 1, 100);

    // При наличии завода часть партии отгружается предсерийно к дню релиза, чтобы старт продаж не шёл в ноль
    let launchStock = 0;
    let pendingUnits = 0;
    if (proj.isSoftware) {
      launchStock = 99999999;
    } else if (state.factoryLevel === 0) {
      launchStock = proj.batchSize;
    } else {
      const capPerDay = Math.max(50, Math.round(getFactoryCapacityPerMonth() / 28));
      launchStock = Math.min(proj.batchSize, Math.max(200, capPerDay * 5));
      pendingUnits = Math.max(0, proj.batchSize - launchStock);
    }

    const released = {
      id: proj.id,
      name: proj.name,
      typeId: proj.typeId,
      tierId: proj.tierId,
      generation: proj.generation,
      lineageId: proj.lineageId,
      segment: proj.segment,
      isSoftware: proj.isSoftware,
      usesOwnOS: proj.usesOwnOS,
      deviceColor: proj.deviceColor,
      design: proj.design || null,
      designEval: proj.designEval || null,
      devFocus: proj.devFocus || null,
      subScores,
      components: proj.components || {},
      score: finalScore,
      reviews,
      releaseDate: `${String(state.date.month).padStart(2, '0')}/${state.date.year}`,
      releaseTotalDays: state.date.totalDays,
      retailPrice: proj.retailPrice,
      unitCost: proj.unitCost,
      stock: launchStock,
      pendingFactoryUnits: pendingUnits,
      producedTotal: proj.batchSize,
      soldTotal: 0,
      weeklySales: 0,
      revenueTotal: 0,
      profitTotal: -(proj.isSoftware ? 0 : proj.unitCost * proj.batchSize),
      activeOnMarket: true,
      autoRestock: proj.autoRestock,
      weeksOnMarket: 0,
      maxWeeks: pType.lifeWeeks,
      hype: proj.marketingHype,
      hasKeynote: proj.hasKeynote,
      history: []
    };

    state.products.unshift(released);
    state.activeProject = null;

    addLog(tr('logRelease', { name: released.name, score: released.score, rp: gainedRP, fans: gainedFans }), finalScore >= 7.5 ? 'positive' : 'info');
    saveGame();
    emit('productReleased', released);
    emit('stateChanged');
  }

  function orderAdditionalBatch(productId, amount) {
    if (!state) return { ok: false, reason: tr('simNoGame') };
    const prod = state.products.find(p => p.id === productId);
    if (!prod || prod.isSoftware) return { ok: false, reason: tr('simNotAvail') };
    const total = Math.round(prod.unitCost) * amount;
    if (state.money < total) return { ok: false, reason: tr('simNeedMoney', { amt: '$' + total.toLocaleString('en-US') }) };

    state.money -= total;
    state.monthStats.manufacturingCost += total;
    state.monthStats.expenses += total;
    prod.profitTotal -= total;
    prod.producedTotal += amount;

    if (state.factoryLevel === 0) {
      prod.stock += amount;
      addLog(tr('logBatchSent', { qty: amount.toLocaleString('en-US'), name: prod.name }), 'info');
    } else {
      prod.pendingFactoryUnits += amount;
      addLog(tr('logBatchSent', { qty: amount.toLocaleString('en-US'), name: prod.name }), 'info');
    }
    emit('stateChanged');
    return { ok: true };
  }

  function toggleAutoRestock(productId) {
    const prod = state?.products.find(p => p.id === productId);
    if (!prod) return;
    prod.autoRestock = !prod.autoRestock;
    emit('stateChanged');
  }

  function discontinueProduct(productId) {
    const prod = state?.products.find(p => p.id === productId);
    if (!prod) return;
    prod.activeOnMarket = false;
    addLog(tr('logStopped', { name: prod.name }), 'info');
    emit('stateChanged');
  }

  // Ежедневный тик симуляции
  function tickDay() {
    if (!state || state.speed === 0) return;

    state.date.totalDays++;
    state.date.day++;

    const buffs = getOfficeBuffs();
    let dailyRP = 0.22 + buffs.bonusRP;

    if (state.activeProject) {
      const p = state.activeProject;
      const ratio = p.progress / Math.max(1, p.targetWork);
      const phase = ratio < 0.34 ? 1 : ratio < 0.75 ? 2 : 3;
      const df = p.devFocus || { a: 25, b: 25, c: 25, d: 25 };
      p.progress += 2.3;
      p.points.code += 1.3 * buffs.codeMult * (0.75 + df.a / 100);
      p.points.design += 1.1 * buffs.designMult * (0.75 + (df.b + (phase === 1 ? 15 : 0)) / 100);
      p.points.hardware += 1.1 * buffs.hardwareMult * (0.75 + (df.c + (phase === 2 ? 15 : 0)) / 100);
      p.points.marketing += 0.7 * (0.75 + df.d / 100);
    }

    const teamMoodAura = state.staff.filter(s => s.trait && s.trait.id === 'team_player').length * 0.08;

    for (const emp of state.staff) {
      const speedTrait = emp.trait?.speedMod || 1;
      const drainTrait = emp.trait?.energyDrain || 1;

      if (emp.energy < 22) {
        const coffeeBoost = (emp.trait?.coffeeBoost || 1) * buffs.coffeeRecovery;
        emp.energy = clamp(emp.energy + 26 * coffeeBoost, 0, 100);
        emp.mood = clamp(emp.mood + 1.5 + buffs.moodBonus * 5, 10, 100);
        continue;
      }

      const efficiency = (0.55 + emp.mood / 185) * speedTrait;
      emp.energy = clamp(emp.energy - 4.4 * drainTrait * (1 - Math.min(0.25, buffs.moodBonus)), 0, 100);
      emp.mood = clamp(emp.mood - 0.16 + teamMoodAura + buffs.moodBonus * 0.4, 15, 100);

      const rpGain = (emp.skills.research * 0.013) * (emp.trait?.rpMod || 1) * efficiency;
      dailyRP += rpGain;

      emp.xp += 2;
      if (emp.xp >= emp.xpNext) {
        emp.level++;
        emp.xp -= emp.xpNext;
        emp.xpNext = emp.level * 120;
        const rw = DATA.ROLES[emp.role].weights;
        emp.skills.code += Math.max(1, Math.round(2 * rw.code));
        emp.skills.hardware += Math.max(1, Math.round(2 * rw.hardware));
        emp.skills.design += Math.max(1, Math.round(2 * rw.design));
        emp.skills.marketing += Math.max(1, Math.round(2 * rw.marketing));
        emp.skills.research += Math.max(1, Math.round(2 * rw.research));
      }

      if (state.activeProject) {
        const proj = state.activeProject;
        const ratio = proj.progress / Math.max(1, proj.targetWork);
        const phase = ratio < 0.34 ? 1 : ratio < 0.75 ? 2 : 3;
        const df = proj.devFocus || { a: 25, b: 25, c: 25, d: 25 };
        const workGain = (3.3 + emp.level * 1.05) * efficiency;
        proj.progress += workGain;
        proj.points.code += emp.skills.code * 0.08 * efficiency * buffs.codeMult * (0.7 + df.a / 90);
        proj.points.design += emp.skills.design * 0.08 * efficiency * buffs.designMult * (0.7 + (df.b + (phase === 1 ? 12 : 0)) / 90);
        proj.points.hardware += emp.skills.hardware * 0.08 * efficiency * buffs.hardwareMult * (0.7 + (df.c + (phase === 2 ? 12 : 0)) / 90);
        proj.points.marketing += emp.skills.marketing * 0.08 * efficiency * (0.7 + df.d / 90);

        if (Math.random() < (phase === 3 ? 0.08 : 0.2)) proj.bugs++;
        const fixChance = (0.42 + buffs.bugFixBoost) * (phase === 3 ? 1.85 : 1.0);
        if (emp.role === 'programmer' && proj.bugs > proj.bugsFixed && Math.random() < fixChance) {
          proj.bugsFixed++;
        }
      }
    }

    state.rp += dailyRP;

    if (state.activeProject && state.activeProject.progress >= state.activeProject.targetWork) {
      finishProject();
    }

    if (state.activeResearch) {
      const researchSpeed = 1 + state.staff.filter(s => s.role === 'researcher').length * 0.24;
      state.activeResearch.progressDays += researchSpeed;
      if (state.activeResearch.progressDays >= state.activeResearch.totalDays) {
        const tech = DATA.TECH_TREE.find(t => t.id === state.activeResearch.techId);
        state.unlockedTech.push(state.activeResearch.techId);
        state.activeResearch = null;
        addLog(tr('logResDone', { icon: tech.icon, name: td('TECH_TREE', tech.id, 'name', tech.name) }), 'positive');
        saveGame();
        emit('researchCompleted', tech);
      }
    }

    // Работа собственного завода (сначала B2B-контракт, затем свои товары)
    if (state.factoryLevel > 0) {
      let dailyCap = Math.max(50, Math.round(getFactoryCapacityPerMonth() / 28));
      if (state.activeB2B && dailyCap > 0) {
        const need = state.activeB2B.qty - state.activeB2B.produced;
        const made = Math.min(dailyCap, need);
        state.activeB2B.produced += made;
        dailyCap -= made;
        if (state.activeB2B.produced >= state.activeB2B.qty) {
          const pay = state.activeB2B.payout;
          state.money += pay;
          state.monthStats.salesRevenue += pay;
          state.totalRevenue += pay;
          state.reputation = clamp(state.reputation + 4, 1, 100);
          addLog(tr('logB2bDone', { title: state.activeB2B.title, pay: '$' + pay.toLocaleString('en-US') }), 'positive');
          state.activeB2B = null;
        }
      }
      for (const prod of state.products) {
        if (!prod.isSoftware && prod.pendingFactoryUnits > 0 && dailyCap > 0) {
          const made = Math.min(dailyCap, prod.pendingFactoryUnits);
          prod.pendingFactoryUnits -= made;
          prod.stock += made;
          dailyCap -= made;
        }
      }
    }

    if (state.date.day > 7) {
      state.date.day = 1;
      state.date.week++;
      tickWeek();
    }

    if (state.date.week > 4) {
      state.date.week = 1;
      state.date.month++;
      tickMonth();
    }

    if (state.date.month > 12) {
      state.date.month = 1;
      state.date.year++;
      addLog(tr('logNewYear', { y: state.date.year }), 'info');
    }

    emit('dayTick', state.date);
    emit('stateChanged');
  }

  function tickWeek() {
    for (let i = state.activeEvents.length - 1; i >= 0; i--) {
      state.activeEvents[i].remainingWeeks--;
      if (state.activeEvents[i].remainingWeeks <= 0) state.activeEvents.splice(i, 1);
    }

    // Дедлайн B2B-контракта
    if (state.activeB2B) {
      state.activeB2B.weeksLeft--;
      if (state.activeB2B.weeksLeft <= 0) {
        addLog(tr('logB2bFail', { title: state.activeB2B.title }), 'negative');
        state.reputation = clamp(state.reputation - 5, 1, 100);
        state.activeB2B = null;
      }
    }

    // Периодическая генерация B2B-заказов
    if (state.factoryLevel > 0 && Math.random() < 0.16 && state.b2bOffers.length < 3) {
      generateB2BOffer();
    }

    // Случайное событие (~10%)
    if (Math.random() < 0.10 && state.date.totalDays > 14) {
      triggerRandomEvent();
    }

    // Активность конкурентов (развитие и запуск продуктов!)
    if (Math.random() < 0.15 && state.date.totalDays > 14) {
      const activeRivals = state.competitors.filter(c => !c.acquired);
      if (activeRivals.length > 0) {
        const rival = pick(activeRivals);
        const rivalScore = (6.5 + rival.techLevel * 0.55 + Math.random() * 1.4).toFixed(1);
        const pType = DATA.PRODUCT_TYPES[rival.specialty] || DATA.PRODUCT_TYPES.smartphone;
        rival.valuation = Math.round(rival.valuation * (1.03 + Math.random() * 0.04));
        if (Math.random() < 0.35 && rival.techLevel < 6) rival.techLevel++;
        addLog(tr('logRivalRelease', { icon: rival.icon, name: rival.name, type: td('PRODUCT_TYPES', pType.id, 'name', pType.name), score: rivalScore }), 'warning');
      }
    }

    const demandBoom = state.activeEvents.some(e => e.effect === 'demandBoost') ? 1.3 : 1.0;
    const eco = getEcosystemInfo();

    let weeklyTotalRev = 0;
    for (const prod of state.products) {
      if (!prod.activeOnMarket) {
        prod.weeklySales = 0;
        continue;
      }

      if (!prod.isSoftware && prod.stock === 0 && prod.pendingFactoryUnits > 0) {
        prod.weeklySales = 0;
        continue;
      }

      prod.weeksOnMarket++;
      if (prod.weeksOnMarket > prod.maxWeeks) {
        prod.activeOnMarket = false;
        prod.weeklySales = 0;
        addLog(tr('logLifecycle', { name: prod.name }), 'info');
        continue;
      }

      const pType = DATA.PRODUCT_TYPES[prod.typeId];
      const tier = DATA.PRODUCT_TIERS[prod.tierId] || DATA.PRODUCT_TIERS.standard;
      const lifeRatio = prod.weeksOnMarket / prod.maxWeeks;
      const curve = lifeRatio < 0.25 ? (0.65 + lifeRatio * 1.4) : Math.max(0.12, 1.15 - lifeRatio * 1.05);

      const scoreMult = Math.pow(prod.score / 5.7, 1.7);
      const fanMult = 1 + Math.log10(Math.max(100, state.fans)) * 0.34;
      const priceFactor = clamp((pType.basePrice * tier.priceMult * 1.2) / Math.max(1, prod.retailPrice), 0.32, 1.75);
      const ecoMult = prod.usesOwnOS ? eco.demandMult : 1.0;

      let potentialDemand = Math.round(
        (pType.baseDemand / 35) *
        tier.demandMult *
        curve *
        scoreMult *
        fanMult *
        ecoMult *
        prod.hype *
        priceFactor *
        demandBoom *
        state.company.marketMultiplier *
        (0.9 + Math.random() * 0.2)
      );

      if (!prod.isSoftware && prod.autoRestock && prod.stock < potentialDemand && prod.pendingFactoryUnits === 0) {
        const restockAmt = Math.max(1000, Math.round(potentialDemand * 1.8));
        const newCost = Math.round(prod.unitCost * restockAmt);
        if (state.money >= newCost) {
          orderAdditionalBatch(prod.id, restockAmt);
        }
      }

      const sold = prod.isSoftware ? potentialDemand : Math.min(potentialDemand, prod.stock);
      if (!prod.isSoftware) prod.stock -= sold;

      const revenue = sold * prod.retailPrice;
      prod.weeklySales = sold;
      prod.soldTotal += sold;
      prod.revenueTotal += revenue;
      prod.profitTotal += revenue;
      prod.history.push(sold);
      if (prod.history.length > 24) prod.history.shift();

      state.money += revenue;
      state.monthStats.salesRevenue += revenue;
      state.totalRevenue += revenue;
      state.totalUnitsSold += sold;
      weeklyTotalRev += revenue;

      if (sold > 0 && prod.score >= 7.0) {
        state.fans += Math.round(sold * 0.018);
      }
    }

    if (weeklyTotalRev > 0) emit('weeklySales', weeklyTotalRev);
  }

  function tickMonth() {
    const office = DATA.OFFICE_LEVELS[state.officeLevel];
    const factory = DATA.FACTORY_LEVELS[state.factoryLevel];

    const salaries = state.staff.reduce((sum, s) => sum + s.salary, 0);
    const rent = office.rentPerMonth;
    let factoryUpkeep = factory.upkeepPerMonth;
    if (state.factoryLevel > 0 && state.factoryUpgrades.eco) {
      factoryUpkeep = Math.round(factoryUpkeep * 0.65);
    }

    // Дивиденды акционерам если вышли на IPO (если месяц реально в плюсе с учётом завода)
    let dividends = 0;
    const operatingFixed = salaries + rent + factoryUpkeep;
    if (state.ipo.isPublic && state.monthStats.salesRevenue > operatingFixed) {
      dividends = Math.round((state.monthStats.salesRevenue - operatingFixed) * (state.ipo.sharesSoldPct / 100) * 0.25);
    }

    const fixedExpenses = salaries + rent + factoryUpkeep + dividends;
    state.money -= fixedExpenses;
    state.monthStats.salaries += salaries;
    state.monthStats.rent += rent;
    state.monthStats.factoryUpkeep += factoryUpkeep;
    state.monthStats.expenses += fixedExpenses;

    // Обновление цены акций игрока
    if (state.ipo.isPublic) {
      const val = getCompanyValuation();
      state.ipo.sharePrice = Math.max(2, Math.round((val / 10000) * 100) / 100);
    }

    const mLabel = `${String(state.date.month).padStart(2, '0')}/${state.date.year}`;
    state.financeHistory.push({
      label: mLabel,
      income: state.monthStats.salesRevenue,
      expenses: state.monthStats.expenses,
      balance: state.money
    });
    if (state.financeHistory.length > 14) state.financeHistory.shift();

    addLog(
      tr('logMonthly', { m: mLabel, inc: '$' + state.monthStats.salesRevenue.toLocaleString('en-US'), exp: '$' + state.monthStats.expenses.toLocaleString('en-US') }),
      state.monthStats.salesRevenue >= state.monthStats.expenses ? 'positive' : 'warning'
    );

    state.monthStats = {
      salesRevenue: 0, salaries: 0, rent: 0, factoryUpkeep: 0,
      rndCost: 0, marketingCost: 0, manufacturingCost: 0, expenses: 0
    };

    // Развитие конкурентов
    for (const comp of state.competitors) {
      if (comp.acquired) continue;
      comp.valuation = Math.round(comp.valuation * (comp.growth + (Math.random() * 0.015 - 0.005)));
      if (state.date.year >= 2016 && comp.techLevel < 2) comp.techLevel = 2;
      if (state.date.year >= 2018 && comp.techLevel < 3) comp.techLevel = 3;
      if (state.date.year >= 2020 && comp.techLevel < 4) comp.techLevel = 4;
    }

    refreshCandidates(true);

    if (state.money < -25000) {
      state.money += 35000;
      addLog(tr('logLoan'), 'warning');
    }

    saveGame();
  }

  function triggerRandomEvent() {
    const ev = pick(DATA.EVENTS);
    if (ev.effect === 'contractorPenalty' || ev.effect === 'demandBoost') {
      if (state.activeEvents.some(e => e.id === ev.id)) return;
      state.activeEvents.push({ ...ev, remainingWeeks: ev.durationWeeks });
    } else if (ev.effect === 'viralFans') {
      state.fans += randInt(250, 950);
      state.rp += 10;
    } else if (ev.effect === 'grant') {
      state.money += randInt(5000, 14000);
      state.rp += 14;
    } else if (ev.effect === 'coffeeBroken') {
      state.money -= 1500;
      state.monthStats.expenses += 1500;
      state.staff.forEach(s => { s.mood = clamp(s.mood - 12, 10, 100); });
    } else if (ev.effect === 'lawsuit') {
      state.money -= 4500;
      state.monthStats.expenses += 4500;
    }
    addLog(tr('logEvent', { title: td('EVENTS', ev.id, 'title', ev.title), desc: td('EVENTS', ev.id, 'desc', ev.desc) }), ev.type);
    emit('randomEvent', ev);
  }

  function saveGame() {
    if (!state) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Ошибка сохранения:', e);
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.company && parsed.date) {
        state = parsed;
        emit('stateChanged');
        return state;
      }
    } catch (e) {
      console.warn('Ошибка загрузки:', e);
    }
    return null;
  }

  function hasSavedGame() {
    return !!localStorage.getItem(SAVE_KEY);
  }

  function deleteSave() {
    localStorage.removeItem(SAVE_KEY);
  }

  return {
    on,
    newGame,
    loadGame,
    saveGame,
    hasSavedGame,
    deleteSave,
    getState,
    setCompanyAppearance,
    setSpeed,
    hasTech,
    isItemUnlocked,
    canResearch,
    startResearch,
    getOfficeBuffs,
    buyOfficeItem,
    getEcosystemInfo,
    hireCandidate,
    fireEmployee,
    trainEmployee,
    bonusEmployee,
    refreshCandidates,
    upgradeOffice,
    buildOrUpgradeFactory,
    buyFactoryUpgrade,
    getFactoryCapacityPerMonth,
    getUnitCostMultiplier,
    calculateComponentCost,
    checkProductOriginality,
    startProject,
    applyKeynoteOutcome,
    orderAdditionalBatch,
    toggleAutoRestock,
    discontinueProduct,
    acceptB2B,
    launchIPO,
    buyCompetitorShares,
    tickDay,
    getCompanyValuation
  };
})();
