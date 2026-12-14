// Точка входа и игровой цикл DevCorp Tycoon
window.addEventListener('DOMContentLoaded', () => {
  const Sim = window.DevCorpSim;
  const UI = window.DevCorpUI;
  const Office = window.DevCorpOffice;
  const Audio = window.DevCorpAudio;

  const I18n = window.DevCorpI18n;
  if (I18n) I18n.applyStaticDOM();

  // Инициализация Canvas офиса
  const canvas = document.getElementById('office-canvas');
  Office.init(canvas, {
    onSelectEmployee: (empId) => UI.openEmployeeModal(empId),
    onClickEmptyDesk: () => UI.switchTab('staff')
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
      UI.showToast('Офис успешно расширен!', 'positive');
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
      UI.showToast('Список кандидатов обновлён!', 'info');
      UI.renderActiveTab();
      UI.renderHUD();
    } else {
      Audio.alert();
      UI.showToast('Не хватает $500 на поиск кандидатов.', 'warning');
    }
  });

  // Звуковые эффекты и фоновая музыка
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

  // Восстанавливаем режим оптимизации
  try {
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
        <button class="btn btn-danger" onclick="if(confirm('${tr('menuResetConfirm', 'Сбросить?')}')){window.DevCorpSim.deleteSave(); location.reload();}">${tr('menuResetBtn', '🗑️ Сбросить')}</button>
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
      UI.showToast(`С возвращением в ${Sim.getState().company.name}!`, 'info');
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

  // Реакция UI на события симуляции
  Sim.on('dayTick', () => {
    UI.renderHUD();
    const tab = UI.getCurrentTab();
    if (tab === 'office') UI.renderOfficeOverlay();
  });

  Sim.on('weeklySales', (rev) => {
    const tab = UI.getCurrentTab();
    if (tab === 'products' || tab === 'finance' || tab === 'factory') {
      UI.renderActiveTab();
    }
  });

  Sim.on('researchCompleted', (tech) => {
    Audio.researchDone();
    UI.showToast(`Исследование завершено: ${tech.icon} ${tech.name}!`, 'positive');
    UI.renderHUD();
    UI.renderActiveTab();
  });

  Sim.on('productReleased', (product) => {
    Audio.release();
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

  // Главный цикл (60 FPS или 24 FPS в режиме оптимизации)
  let lastTime = performance.now();
  let lastRenderTime = performance.now();
  let dayAccumulator = 0;

  function loop(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    const st = Sim.getState();
    const menuVisible = !document.getElementById('main-menu')?.classList.contains('hidden');
    if (st && !menuVisible && !document.hidden) {
      if (st.speed > 0) {
        const dayInterval = st.speed === 4 ? 0.16 : st.speed === 2 ? 0.36 : 0.72;
        dayAccumulator += dt;
        while (dayAccumulator >= dayInterval) {
          dayAccumulator -= dayInterval;
          Sim.tickDay();
        }
      } else {
        dayAccumulator = 0;
      }

      Office.update(dt, st);
      if (UI.getCurrentTab() === 'office') {
        const minFrameMs = Office.isEcoMode() ? 42 : 0; // ~24 FPS в эконом-режиме
        if (now - lastRenderTime >= minFrameMs) {
          lastRenderTime = now;
          Office.render(st, now / 1000);
        }
      }
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
});
