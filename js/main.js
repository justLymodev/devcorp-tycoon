// Точка входа и игровой цикл DevCorp Tycoon
window.addEventListener('DOMContentLoaded', () => {
  const Sim = window.DevCorpSim;
  const UI = window.DevCorpUI;
  const Office = window.DevCorpOffice;
  const Audio = window.DevCorpAudio;

  const I18n = window.DevCorpI18n;
  if (I18n) I18n.applyStaticDOM();

  // Инициализация Canvas офиса (включая быстрый найм по столу и индикатор зума)
  const canvas = document.getElementById('office-canvas');
  const zoomResetBtn = document.getElementById('btn-zoom-reset');
  let forceNextOfficeFrame = false;
  Office.init(canvas, {
    onSelectEmployee: (empId) => UI.openEmployeeModal(empId),
    onClickEmptyDesk: (deskIdx) => UI.openQuickHireModal(deskIdx),
    onZoomChange: (z) => {
      forceNextOfficeFrame = true;
      if (zoomResetBtn) zoomResetBtn.textContent = `${Math.round(z * 100)}%`;
    }
  });

  document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
    Audio.click();
    Office.zoomBy(0.25);
  });
  document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
    Audio.click();
    Office.zoomBy(-0.25);
  });
  zoomResetBtn?.addEventListener('click', () => {
    Audio.click();
    Office.resetView();
  });

  document.getElementById('hud-company')?.addEventListener('click', () => {
    Audio.click();
    UI.switchTab('office');
  });

  document.getElementById('feed-header-toggle')?.addEventListener('click', () => {
    const lay = document.getElementById('office-layout');
    const btn = document.getElementById('btn-feed-expand');
    if (!lay) return;
    const expanded = lay.classList.toggle('feed-expanded');
    if (btn) btn.textContent = expanded ? '⤡' : '⤢';
  });

  // Навигация
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Audio.click();
      UI.switchTab(btn.dataset.tab);
    });
  });

  // Скорость времени
  document.querySelectorAll('.spd-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Audio.click();
      Sim.setSpeed(Number(btn.dataset.speed));
      UI.renderHUD();
    });
  });

  // Кнопки создания продукта
  document.getElementById('btn-open-creator').addEventListener('click', () => {
    Audio.click();
    UI.openProductCreator();
  });
  document.getElementById('btn-products-new').addEventListener('click', () => {
    Audio.click();
    UI.openProductCreator();
  });

  // Кнопка магазина офиса и расширения офиса
  document.getElementById('btn-office-shop').addEventListener('click', () => {
    Audio.click();
    UI.openOfficeShopModal();
  });

  document.getElementById('btn-upgrade-office').addEventListener('click', () => {
    const res = Sim.upgradeOffice();
    if (res.ok) {
      Audio.release();
      Office.triggerCelebration(Sim.getState()?.company?.color || '#38bdf8');
      UI.showToast(I18n ? I18n.t('toastOfficeUpgraded') : 'Офис успешно расширен!', 'positive');
      UI.renderHUD();
      UI.renderActiveTab();
    } else {
      Audio.alert();
      UI.showToast(res.reason, 'warning');
    }
  });

  // Обновление резюме кандидатов
  document.getElementById('btn-refresh-candidates').addEventListener('click', () => {
    if (Sim.refreshCandidates(false)) {
      Audio.click();
      UI.showToast(I18n ? I18n.t('toastCandRefreshed') : 'Список кандидатов обновлён!', 'info');
      UI.renderActiveTab();
      UI.renderHUD();
    } else {
      Audio.alert();
      UI.showToast(I18n ? I18n.t('toastCandNoMoney') : 'Не хватает $600 на поиск кандидатов.', 'warning');
    }
  });

  // Анимации, звуковые эффекты и фоновая музыка
  const animBtn = document.getElementById('btn-anim');
  if (animBtn) {
    animBtn.addEventListener('click', () => {
      const next = !UI.areAnimationsEnabled();
      UI.setAnimations(next);
      Audio.click();
      const label = I18n ? I18n.t('setAnimTitle') : '✨ Анимации';
      const stateTxt = I18n ? I18n.t(next ? 'on' : 'off') : (next ? 'ВКЛ' : 'ВЫКЛ');
      UI.showToast(`${label}: ${stateTxt}`, 'info');
    });
  }

  const soundBtn = document.getElementById('btn-sound');
  soundBtn.addEventListener('click', () => {
    const next = !Audio.isEnabled();
    Audio.setEnabled(next);
    soundBtn.textContent = next ? '🔊' : '🔇';
    if (next) Audio.click();
  });

  const musicToggleBtn = document.getElementById('btn-music-toggle');
  const musicNextBtn = document.getElementById('btn-music-next');
  const musicTrackLabel = document.getElementById('music-track-name');

  function updateMusicHud() {
    const on = Audio.isMusicEnabled();
    const track = Audio.getCurrentTrack();
    const trMap = I18n ? I18n.t('tracks') : null;
    const trName = (trMap && trMap[track.id]) || track.name;
    musicToggleBtn.textContent = on ? '🎵' : '🔕';
    musicTrackLabel.textContent = on ? trName : (I18n ? I18n.t('musicOff') : 'Музыка выкл.');
    musicTrackLabel.style.opacity = on ? '1' : '0.5';
  }
  UI.syncMusicHud = updateMusicHud;
  updateMusicHud();

  // Переключатель языка в главном меню
  document.querySelectorAll('#menu-lang-pills .lang-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      Audio.click();
      UI.changeLanguage(btn.dataset.lang);
    });
  });

  // Восстанавливаем настройки анимаций и оптимизации
  try {
    if (localStorage.getItem('devcorp_anim_v1') === '0') {
      UI.setAnimations(false);
    } else {
      UI.setAnimations(true);
    }
    if (localStorage.getItem('devcorp_eco_mode_v1') === '1') {
      UI.setEcoMode(true);
    }
  } catch (e) {}

  musicToggleBtn.addEventListener('click', () => {
    const next = !Audio.isMusicEnabled();
    Audio.setMusicEnabled(next);
    updateMusicHud();
    if (next) {
      const tr = Audio.getCurrentTrack();
      const trMap = I18n ? I18n.t('tracks') : null;
      UI.showToast(`🎵 ${(trMap && trMap[tr.id]) || tr.name}`, 'info');
    }
  });

  musicNextBtn.addEventListener('click', () => {
    if (!Audio.isMusicEnabled()) Audio.setMusicEnabled(true);
    const track = Audio.nextTrack();
    updateMusicHud();
    const trMap = I18n ? I18n.t('tracks') : null;
    UI.showToast(`⏭ ${(trMap && trMap[track.id]) || track.name}`, 'info');
  });

  // Автосохранение и экономия батареи при сворачивании на Android
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (Sim.getState()) Sim.saveGame();
      if (Audio.pauseForBackground) Audio.pauseForBackground();
    } else {
      if (Audio.resumeFromBackground) Audio.resumeFromBackground();
    }
  });

  // Автозапуск фоновой музыки при первом клике игрока (требование браузеров)
  const firstUnlock = () => {
    Audio.unlockAndStartMusic();
    window.removeEventListener('pointerdown', firstUnlock);
  };
  window.addEventListener('pointerdown', firstUnlock);

  // Настройки / Сохранение / Меню
  document.getElementById('btn-menu').addEventListener('click', () => {
    Audio.click();
    const tr = (k, fb) => (I18n ? I18n.t(k) : fb);
    UI.openModal(`
      <div class="modal-header">
        <h2>${tr('menuModalTitle', '⚙️ Меню игры')}</h2>
        <button class="modal-close" onclick="window.DevCorpUI.closeModal()">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button class="btn btn-primary" onclick="window.DevCorpSim.saveGame(); window.DevCorpUI.showToast('OK!', 'positive'); window.DevCorpUI.closeModal();">${tr('menuSaveBtn', '💾 Сохранить')}</button>
        <button class="btn btn-secondary" onclick="window.DevCorpUI.openSettingsModal();">${tr('btnSettings', '⚙️ Настройки')}</button>
        <button class="btn btn-secondary" onclick="window.DevCorpUI.openAboutModal();">${tr('btnAbout', '💎 Об игре')}</button>
        <button class="btn btn-secondary" onclick="window.DevCorpUI.closeModal(); window.DevCorpSim.setSpeed(0); window.DevCorpUI.showMainMenu();">${tr('menuMainBtn', '🏠 В главное меню')}</button>
        <button class="btn btn-secondary" onclick="window.DevCorpUI.openNewGameModal(true);">${tr('btnNewCompany', '🏢 Новая компания')}</button>
        <button class="btn btn-danger" onclick="window.DevCorpUI.openResetConfirmModal();">${tr('menuResetBtn', '🗑️ Сбросить')}</button>
      </div>
      <p class="muted" style="margin-top:14px; font-size:0.8rem;">${tr('menuHotkeys', '')}</p>
    `, 'narrow');
  });

  // Кнопки главного меню
  document.getElementById('menu-continue-btn').addEventListener('click', () => {
    Audio.click();
    if (Sim.loadGame()) {
      UI.hideMainMenu();
      UI.renderHUD();
      UI.renderActiveTab();
      const name = Sim.getState().company.name;
      UI.showToast(I18n ? I18n.t('toastWelcomeBack', { name }) : `С возвращением в ${name}!`, 'info');
    }
  });
  document.getElementById('menu-new-btn').addEventListener('click', () => {
    Audio.click();
    UI.openNewGameModal(true);
  });
  document.getElementById('menu-settings-btn').addEventListener('click', () => {
    Audio.click();
    UI.openSettingsModal();
  });
  document.getElementById('menu-about-btn').addEventListener('click', () => {
    Audio.click();
    UI.openAboutModal();
  });

  // Горячие клавиши
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
    if (e.code === 'Space') {
      e.preventDefault();
      const st = Sim.getState();
      if (!st) return;
      Sim.setSpeed(st.speed === 0 ? 1 : 0);
      UI.renderHUD();
    } else if (e.key === '1') {
      Sim.setSpeed(1); UI.renderHUD();
    } else if (e.key === '2') {
      Sim.setSpeed(2); UI.renderHUD();
    } else if (e.key === '3') {
      Sim.setSpeed(4); UI.renderHUD();
    }
  });

  let lastSalesUiSync = 0;
  let pendingSalesSync = false;

  // Реакция UI на события симуляции
  Sim.on('dayTick', () => {
    Office.requestFrame();
    UI.renderHUD();
    const tab = UI.getCurrentTab();
    if (tab === 'office') UI.renderOfficeOverlay();
  });

  Sim.on('weeklySales', () => {
    const tab = UI.getCurrentTab();
    if (tab === 'products' || tab === 'finance' || tab === 'factory') {
      const now = performance.now();
      if (now - lastSalesUiSync >= 480) {
        lastSalesUiSync = now;
        pendingSalesSync = false;
        UI.renderActiveTab();
      } else {
        pendingSalesSync = true;
      }
    }
  });

  Sim.on('researchCompleted', (tech) => {
    Audio.researchDone();
    Office.triggerCelebration('#c084fc');
    const tName = I18n ? I18n.td('TECH_TREE', tech.id, 'name', tech.name) : tech.name;
    UI.showToast(I18n ? I18n.t('toastResearchDone', { icon: tech.icon, name: tName }) : `Исследование завершено: ${tech.icon} ${tName}!`, 'positive');
    UI.renderHUD();
    UI.renderActiveTab();
  });

  Sim.on('productReleased', (product) => {
    Audio.release();
    Office.triggerCelebration(product.deviceColor || '#38bdf8');
    Sim.setSpeed(0);
    UI.renderHUD();
    UI.renderActiveTab();
    if (product.hasKeynote) {
      UI.openKeynoteModal(product, () => UI.openReleaseModal(product));
    } else {
      UI.openReleaseModal(product);
    }
  });

  Sim.on('staffChanged', () => {
    Office.requestFrame();
    UI.renderHUD();
    if (UI.getCurrentTab() === 'staff' || UI.getCurrentTab() === 'office') {
      UI.renderActiveTab();
    }
  });

  Sim.on('randomEvent', (ev) => {
    if (ev.type === 'positive') Audio.cash();
    else Audio.alert();
    UI.showToast(`${ev.title}`, ev.type);
    if (UI.getCurrentTab() === 'office') UI.renderOfficeOverlay();
  });

  // Предзагрузка сохранения для кнопки "Продолжить" и заставка -> Главное меню
  Sim.loadGame();
  if (Sim.getState()) {
    UI.renderHUD();
    UI.renderActiveTab();
  }

  const splashEl = document.getElementById('splash-screen');
  let splashDone = false;
  function finishSplash() {
    if (splashDone) return;
    splashDone = true;
    UI.showMainMenu();
    if (splashEl) {
      splashEl.classList.add('fade-out');
      setTimeout(() => splashEl.classList.add('hidden'), 460);
    }
  }
  if (splashEl) {
    splashEl.addEventListener('click', finishSplash);
    setTimeout(finishSplash, 1850);
  } else {
    UI.showMainMenu();
  }

  // Автоопределение слабого железа и адаптивная оптимизация цикла
  let lastTime = performance.now();
  let lastRenderTime = performance.now();
  let lastHiddenUpdate = performance.now();
  let dayAccumulator = 0;
  let emaFrameMs = 8;
  let slowFrameStreak = 0;
  const menuEl = document.getElementById('main-menu');
  const modalBackdropEl = document.getElementById('modal-backdrop');
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const lowHardware = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4);
  if (lowHardware) {
    document.body.classList.add('low-perf');
    Office.setLowPerf(true);
  }
  window.addEventListener('resize', () => Office.requestFrame(), { passive: true });

  function loop(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    const st = Sim.getState();
    const menuVisible = !menuEl?.classList.contains('hidden');
    if (st && !menuVisible && !document.hidden) {
      if (st.speed > 0) {
        const dayInterval = st.speed === 4 ? 0.16 : st.speed === 2 ? 0.36 : 0.72;
        dayAccumulator += dt;
        let ticks = 0;
        while (dayAccumulator >= dayInterval && ticks < 4) {
          dayAccumulator -= dayInterval;
          Sim.tickDay();
          ticks++;
        }
        if (ticks >= 4) dayAccumulator = 0;
      } else {
        dayAccumulator = 0;
      }

      if (pendingSalesSync && now - lastSalesUiSync >= 480) {
        pendingSalesSync = false;
        lastSalesUiSync = now;
        const tabNow = UI.getCurrentTab();
        if (tabNow === 'products' || tabNow === 'finance' || tabNow === 'factory') {
          UI.renderActiveTab();
        }
      }

      const modalOpen = !modalBackdropEl?.classList.contains('hidden');
      const isOfficeVisible = UI.getCurrentTab() === 'office' && !modalOpen;
      if (isOfficeVisible) {
        const idleStatic = st.speed === 0 && !Office.hasDynamicMotion(st) && !Office.areAnimationsEnabled();
        let minFrameMs = 16;
        if (forceNextOfficeFrame || Office.consumeDirty()) {
          forceNextOfficeFrame = false;
          minFrameMs = 0;
        } else if (idleStatic) {
          minFrameMs = 1e9; // В полной статике не перерисовываем канвас вообще
        } else if (Office.isEcoMode()) {
          minFrameMs = 52; // ~19 FPS в эконом-режиме
        } else if (Office.isLowPerf()) {
          minFrameMs = st.speed === 0 ? 110 : 40; // ~25 FPS на слабых устройствах
        } else if (!Office.areAnimationsEnabled() && !Office.hasDynamicMotion(st)) {
          minFrameMs = 240;
        } else if (st.speed === 0 && !Office.hasDynamicMotion(st)) {
          minFrameMs = 100;
        } else if (isTouchDevice) {
          minFrameMs = 34; // ~29 FPS на телефонах
        }

        const elapsedSinceRender = now - lastRenderTime;
        if (elapsedSinceRender >= minFrameMs) {
          const stepDt = Math.min(0.15, elapsedSinceRender / 1000);
          lastRenderTime = now;
          const t0 = performance.now();
          Office.update(stepDt, st);
          Office.render(st, now / 1000);
          const frameCost = performance.now() - t0;
          emaFrameMs = emaFrameMs * 0.85 + frameCost * 0.15;
          if (!Office.isLowPerf() && emaFrameMs > 18) {
            slowFrameStreak++;
            if (slowFrameStreak >= 10) {
              document.body.classList.add('low-perf');
              Office.setLowPerf(true);
            }
          } else if (emaFrameMs <= 14) {
            slowFrameStreak = 0;
          }
        }
      } else if (now - lastHiddenUpdate >= 260) {
        const bgDt = Math.min(0.3, (now - lastHiddenUpdate) / 1000);
        lastHiddenUpdate = now;
        Office.update(bgDt, st);
      }
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
});
