/**
 * ລະບົບປະສານງານ UI: "ວົງລໍ້ມະຫາໂຊກ ໝຸນລຸ້ນລ້ານ" (50 ຊ່ອງ - ບໍ່ມີຕອບຄຳຖາມ)
 * ເຊື່ອມຕໍ່ LuckyWheelV2, WheelOnlyGameManager, Audio ແລະ Confetti
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Safe Formatting & Escaping Helpers
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatSafeColor(color, fallback = '#F59E0B') {
    const c = String(color || '').trim();
    return /^#[0-9A-F]{3,8}$/i.test(c) ? c : fallback;
  }

  function formatLak(amount) {
    const num = Math.max(0, parseInt(amount, 10) || 0);
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function formatTime(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // 2. Initialize Engines
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confetti = typeof ConfettiCannon === 'function' ? new ConfettiCannon(confettiCanvas) : null;

  const manager = new WheelOnlyGameManager();
  const wheelCanvas = document.getElementById('lucky-wheel-canvas');
  let wheel = null;
  let activeBoardFilter = 'ALL';
  let activeHistoryFilter = 'all';
  let isSidebarOpen = false;

  let lastTickAudioMs = 0;
  let lastTickerDomMs = 0;

  if (wheelCanvas && typeof LuckyWheelV2 === 'function') {
    wheel = new LuckyWheelV2(wheelCanvas, {
      prizes: manager.getActiveSlices(),
      onTick: (prize) => {
        const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (window.soundSystem && now - lastTickAudioMs >= 45) {
          lastTickAudioMs = now;
          window.soundSystem.playWheelTick();
        }
        if (now - lastTickerDomMs >= 50) {
          lastTickerDomMs = now;
          updateLiveTicker(prize);
        }
      },
      onSpinComplete: (prize) => {
        handleSpinComplete(prize);
      }
    });
  }

  // One-time browser audio unlock
  const unlockAudio = () => {
    if (window.soundSystem) window.soundSystem.init();
    document.removeEventListener('click', unlockAudio);
    document.removeEventListener('touchstart', unlockAudio);
    document.removeEventListener('keydown', unlockAudio);
  };
  document.addEventListener('click', unlockAudio, { once: true });
  document.addEventListener('touchstart', unlockAudio, { once: true });
  document.addEventListener('keydown', unlockAudio, { once: true });

  // 3. DOM References
  const navSpinsCount = document.getElementById('nav-spins-count');
  const badgePrizesCount = document.getElementById('badge-prizes-count');
  const btnToggleRemoveMode = document.getElementById('btn-toggle-remove-mode');
  const modePillIcon = document.getElementById('mode-pill-icon');
  const modePillText = document.getElementById('mode-pill-text');
  const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
  const btnCloseSidebar = document.getElementById('btn-close-sidebar');
  const btnBackpack = document.getElementById('btn-backpack');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const fsIcon = document.getElementById('fs-icon');
  const btnManagePrizes = document.getElementById('btn-manage-prizes');
  const btnBoardManage = document.getElementById('btn-board-manage');
  const btnRules = document.getElementById('btn-rules');

  const v2CashBadge = document.getElementById('v2-cash-badge');
  const v2CashLeft = document.getElementById('v2-cash-left');
  const v2CashAmountLeft = document.getElementById('v2-cash-amount-left');
  const v2SlicesLeft = document.getElementById('v2-slices-left');

  const v2LiveTicker = document.getElementById('v2-live-ticker');
  const v2TickerDot = document.getElementById('v2-ticker-dot');
  const v2TickerIcon = document.getElementById('v2-ticker-icon');
  const v2TickerText = document.getElementById('v2-ticker-text');

  const btnSpinWheel = document.getElementById('btn-spin-wheel');
  const btnSpinWheelText = document.getElementById('btn-spin-wheel-text');
  const btnRestoreAll = document.getElementById('btn-restore-all');
  const btnRestoreAllText = document.getElementById('btn-restore-all-text');

  const v2CategorySummary = document.getElementById('v2-category-summary');
  const v2PrizeBoardList = document.getElementById('v2-prize-board-list');
  const v2RecentList = document.getElementById('v2-recent-list');
  const v2RecentCount = document.getElementById('v2-recent-count');
  const btnQuickHistory = document.getElementById('btn-quick-history');
  const btnQuickExportCsv = document.getElementById('btn-quick-export-csv');

  // Modal 1: Prize / Mission Result
  const modalPrize = document.getElementById('modal-prize');
  const modalPrizeCard = document.getElementById('modal-prize-card');
  const btnClosePrizeModal = document.getElementById('btn-close-prize-modal');
  const modalPrizeCategory = document.getElementById('modal-prize-category');
  const modalPrizeIcon = document.getElementById('modal-prize-icon');
  const modalPrizeTitle = document.getElementById('modal-prize-title');
  const modalPrizeName = document.getElementById('modal-prize-name');
  const modalPrizeDesc = document.getElementById('modal-prize-desc');
  const modalStockNote = document.getElementById('modal-stock-note');
  const modalClaimBox = document.getElementById('modal-claim-box');
  const modalClaimCode = document.getElementById('modal-claim-code');
  const btnModalSpinAgain = document.getElementById('btn-modal-spin-again');
  const btnModalViewBackpack = document.getElementById('btn-modal-view-backpack');

  // Modal 2: Full History
  const modalInventory = document.getElementById('modal-inventory');
  const btnCloseInventoryModal = document.getElementById('btn-close-inventory-modal');
  const historySummaryLine = document.getElementById('history-summary-line');
  const historyFilterTabs = document.getElementById('history-filter-tabs');
  const inventoryItemsContainer = document.getElementById('inventory-items-container');
  const btnExportCsv = document.getElementById('btn-export-csv');
  const btnClearInventory = document.getElementById('btn-clear-inventory');
  const btnInventoryClose = document.getElementById('btn-inventory-close');

  // Modal 3: Rules
  const modalRules = document.getElementById('modal-rules');
  const btnCloseRulesModal = document.getElementById('btn-close-rules-modal');
  const btnCloseRulesConfirm = document.getElementById('btn-close-rules-confirm');
  const rulesOverviewLine = document.getElementById('rules-overview-line');
  const rulesCashLine = document.getElementById('rules-cash-line');
  const rulesMissionLine = document.getElementById('rules-mission-line');
  const rulesColorList = document.getElementById('rules-color-list');

  // Modal 4: 50-Slice Manager
  const modalManagePrizes = document.getElementById('modal-manage-prizes');
  const btnCloseManagePrizesModal = document.getElementById('btn-close-manage-prizes-modal');
  const managePrizesSearch = document.getElementById('manage-prizes-search');
  const manageCategoryFilter = document.getElementById('manage-category-filter');
  const btnAddPrize = document.getElementById('btn-add-prize');
  const btnDistributeSlices = document.getElementById('btn-distribute-slices');
  const btnCopySlicesJson = document.getElementById('btn-copy-slices-json');
  const btnExportSlicesJson = document.getElementById('btn-export-slices-json');
  const inputImportSlicesJson = document.getElementById('input-import-slices-json');
  const btnRestoreAllPrizes = document.getElementById('btn-restore-all-prizes');
  const btnResetPrizes = document.getElementById('btn-reset-prizes');
  const managePrizesTotalItems = document.getElementById('manage-prizes-total-items');
  const managePrizesTotalSlices = document.getElementById('manage-prizes-total-slices');
  const managePrizesTotalCash = document.getElementById('manage-prizes-total-cash');
  const managePrizesList = document.getElementById('manage-prizes-list');

  // Modal 5: Edit / Add Slice
  const modalEditPrize = document.getElementById('modal-edit-prize');
  const btnCloseEditPrizeModal = document.getElementById('btn-close-edit-prize-modal');
  const btnCancelEditPrize = document.getElementById('btn-cancel-edit-prize');
  const formEditPrize = document.getElementById('form-edit-prize');
  const editPrizeFormTitle = document.getElementById('edit-prize-form-title');
  const editPrizeFormSub = document.getElementById('edit-prize-form-sub');
  const editPrizeId = document.getElementById('edit-prize-id');
  const editPrizeName = document.getElementById('edit-prize-name');
  const editPrizeShort = document.getElementById('edit-prize-short');
  const editPrizeCategory = document.getElementById('edit-prize-category');
  const editPrizeIcon = document.getElementById('edit-prize-icon');
  const editPrizeColor = document.getElementById('edit-prize-color');
  const editPrizeColorText = document.getElementById('edit-prize-color-text');
  const editPrizeCash = document.getElementById('edit-prize-cash');
  const editPrizeWeight = document.getElementById('edit-prize-weight');
  const editPrizeDesc = document.getElementById('edit-prize-desc');

  const toastNotification = document.getElementById('toast-notification');
  let toastTimer = null;

  function showToast(message, duration = 2800) {
    if (!toastNotification) return;
    toastNotification.textContent = message;
    toastNotification.classList.add('active');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastNotification.classList.remove('active'), duration);
  }

  function hasActiveModal() {
    return Boolean(document.querySelector('.modal-overlay.active'));
  }

  function syncAttractMode() {
    if (!wheel) return;
    const isFocus = document.body.classList.contains('wheel-spin-focus');
    if (!wheel.isSpinning && !isFocus && !hasActiveModal() && manager.canSpin()) {
      if (!wheel.isAttractMode) wheel.startAttractMode(0.005);
    } else {
      wheel.stopAttractMode();
    }
  }

  function updateLiveTicker(slice = null) {
    if (!v2LiveTicker || !v2TickerDot || !v2TickerIcon || !v2TickerText) return;
    if (!slice) {
      const stats = manager.getStats();
      v2TickerDot.style.backgroundColor = '#F59E0B';
      v2LiveTicker.style.borderColor = 'rgba(251, 191, 36, 0.55)';
      if (stats.remainingSlices === 0) {
        v2TickerIcon.textContent = '🎉';
        v2TickerText.textContent = 'ແຈກຄົບທຸກຊ່ອງແລ້ວ! ກົດຣີເຊັດເພື່ອຫຼິ້ນໃໝ່';
      } else {
        v2TickerIcon.textContent = '🎡';
        v2TickerText.textContent = `ພ້ອມໜຸນແລ້ວ! ຍັງເຫຼືອເງິນສົດ ${stats.remainingCashCount} ລາງວັນ (${formatLak(stats.remainingCashValue)} ກີບ)`;
      }
      return;
    }

    const color = formatSafeColor(slice.color, '#F59E0B');
    v2TickerDot.style.backgroundColor = color;
    v2LiveTicker.style.borderColor = color;
    v2TickerIcon.textContent = slice.icon || '🎡';
    v2TickerText.textContent = slice.short || slice.name || '';
  }

  function syncRulesModal() {
    const stats = manager.getStats();
    const missionTotal = Math.max(0, stats.totalSlices - stats.totalCashCount);

    if (rulesOverviewLine) {
      rulesOverviewLine.innerHTML = `<strong>1. ໂຄງສ້າງວົງລໍ້ ${stats.totalSlices} ຊ່ອງ (ລວມມູນຄ່າເງິນສົດ ${formatLak(stats.totalCashValue)} ກີບ):</strong>`;
    }
    if (rulesCashLine) {
      rulesCashLine.innerHTML = `💰 <strong>ລາງວັນໃຫຍ່ ເງິນສົດ × ${stats.totalCashCount} ລາງວັນ</strong> (ລວມ ${formatLak(stats.totalCashValue)} ກີບ)`;
    }
    if (rulesMissionLine) {
      rulesMissionLine.innerHTML = `😂 <strong>ລາງວັນພາລະກິດສຸດຮາ ${missionTotal} ຊ່ອງ</strong>`;
    }
    if (rulesColorList) {
      const catDefs = [
        { key: 'cash', colorName: 'ສີທອງ', label: 'ເງິນສົດ' },
        { key: 'beer', colorName: 'ສີຟ້າ', label: 'ເກມໃນວົງເບຍ' },
        { key: 'funny', colorName: 'ສີແດງ', label: 'ພາລະກິດສຸດຮາ' },
        { key: 'office', colorName: 'ສີມ່ວງ', label: 'ແຊວກັນໃນບໍລິສັດ' },
        { key: 'troll', colorName: 'ສີຂຽວ', label: 'ລາງວັນກວນໆ' }
      ];
      rulesColorList.innerHTML = catDefs.map(c => {
        const meta = WHEEL_V2_CATEGORIES[c.key];
        const total = stats.totalByCategory[c.key] || 0;
        return `<li>${meta.icon} <strong>${c.colorName}:</strong> ${c.label} (${total} ຊ່ອງ)</li>`;
      }).join('');
    }
  }

  function refreshWheelCanvasToActive() {
    if (wheel) {
      wheel.updatePrizes(manager.getActiveSlices());
    }
    updateStatusUI();
    renderCategorySummary();
    renderPrizeBoard();
    syncRulesModal();
    updateLiveTicker(null);
  }

  function updateSoundIcon() {
    if (!soundIcon) return;
    soundIcon.textContent = (window.soundSystem && window.soundSystem.isMuted()) ? '🔇' : '🔊';
  }

  function updateSidebarVisibility() {
    document.body.classList.toggle('v2-sidebar-hidden', !isSidebarOpen);
    if (btnToggleSidebar) {
      btnToggleSidebar.classList.toggle('v2-icon-active', isSidebarOpen);
      btnToggleSidebar.title = isSidebarOpen ? 'ເຊື່ອງແຜງຂອງລາງວັນ' : 'ສະແດງແຜງຂອງລາງວັນ';
    }
  }

  function updateHeaderStats() {
    if (navSpinsCount) navSpinsCount.textContent = String(manager.totalSpins);
    if (badgePrizesCount) {
      if (manager.totalSpins > 0) {
        badgePrizesCount.style.display = 'flex';
        badgePrizesCount.textContent = String(manager.totalSpins);
      } else {
        badgePrizesCount.style.display = 'none';
      }
    }

    const removeOnWin = Boolean(manager.settings.removeOnWin);
    if (btnToggleRemoveMode) {
      btnToggleRemoveMode.classList.toggle('stock-active', removeOnWin);
    }
    if (modePillIcon) modePillIcon.textContent = removeOnWin ? '✂️' : '♾️';
    if (modePillText) modePillText.textContent = removeOnWin ? 'ລຶບຊ່ອງອອກອັດຕະໂນມັດ' : 'ໝຸນຊ້ຳໄດ້';
  }

  function updateStatusUI() {
    const stats = manager.getStats();
    const canSpinNow = manager.canSpin();
    const spinning = Boolean(wheel && wheel.isSpinning);

    if (v2CashLeft) v2CashLeft.textContent = `${stats.remainingCashCount}/${stats.totalCashCount}`;
    if (v2CashAmountLeft) v2CashAmountLeft.textContent = formatLak(stats.remainingCashValue);
    if (v2CashBadge) v2CashBadge.classList.toggle('is-empty', stats.remainingCashCount === 0);
    if (v2SlicesLeft) v2SlicesLeft.textContent = `${stats.remainingSlices}/${stats.totalSlices}`;

    if (btnSpinWheel && btnSpinWheelText) {
      btnSpinWheel.disabled = spinning || !canSpinNow;
      if (spinning) {
        btnSpinWheelText.textContent = 'ກຳລັງໜຸນວົງລໍ້...';
      } else if (!canSpinNow) {
        btnSpinWheelText.textContent = 'ແຈກຄົບທຸກຊ່ອງແລ້ວ!';
      } else {
        btnSpinWheelText.textContent = 'ກົດໜູນວົງລໍ້ເລີຍ! (SPIN)';
      }
    }

    if (btnRestoreAll) {
      btnRestoreAll.style.display = (!canSpinNow && !spinning) ? 'inline-flex' : 'none';
    }
    if (btnRestoreAllText) {
      btnRestoreAllText.textContent = `ຄືນຄົບ ${stats.totalSlices} ຊ່ອງ`;
    }
  }

  function renderCategorySummary() {
    if (!v2CategorySummary) return;
    const stats = manager.getStats();
    const cats = [
      { key: 'ALL', label: 'ທັງໝົດ', color: '#94A3B8', count: stats.remainingSlices, total: stats.totalSlices },
      { key: 'cash', label: 'ເງິນສົດ', color: WHEEL_V2_CATEGORIES.cash.color, count: stats.remainingByCategory.cash, total: stats.totalByCategory.cash },
      { key: 'beer', label: 'ວົງເບຍ', color: WHEEL_V2_CATEGORIES.beer.color, count: stats.remainingByCategory.beer, total: stats.totalByCategory.beer },
      { key: 'funny', label: 'ສຸດຮາ', color: WHEEL_V2_CATEGORIES.funny.color, count: stats.remainingByCategory.funny, total: stats.totalByCategory.funny },
      { key: 'office', label: 'ບໍລິສັດ', color: WHEEL_V2_CATEGORIES.office.color, count: stats.remainingByCategory.office, total: stats.totalByCategory.office },
      { key: 'troll', label: 'ກວນໆ', color: WHEEL_V2_CATEGORIES.troll.color, count: stats.remainingByCategory.troll, total: stats.totalByCategory.troll }
    ];

    v2CategorySummary.innerHTML = cats.map(c => {
      const isActive = activeBoardFilter === c.key;
      const activeStyle = isActive && c.key !== 'ALL' ? `background:${c.color}33;border-color:${c.color};` : '';
      return `
        <button class="v2-cat-pill ${isActive ? 'active' : ''} ${c.count === 0 && c.key !== 'ALL' ? 'is-empty' : ''}"
          data-cat="${c.key}" style="${activeStyle}" title="ກັ່ນຕອງ ${escapeHtml(c.label)}">
          <span class="v2-cat-dot" style="background:${c.color};"></span>
          <span>${escapeHtml(c.label)}</span>
          <strong>${c.count}/${c.total}</strong>
        </button>
      `;
    }).join('');

    v2CategorySummary.querySelectorAll('.v2-cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        activeBoardFilter = btn.getAttribute('data-cat') || 'ALL';
        renderCategorySummary();
        renderPrizeBoard();
      });
    });
  }

  function renderPrizeBoard() {
    if (!v2PrizeBoardList) return;
    const list = manager.slices.filter(s => activeBoardFilter === 'ALL' || s.category === activeBoardFilter);

    // Show remaining slices first, then already-drawn slices
    const sorted = [...list].sort((a, b) => {
      const aActive = a.active !== false ? 0 : 1;
      const bActive = b.active !== false ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      return (a.number || 0) - (b.number || 0);
    });

    if (sorted.length === 0) {
      v2PrizeBoardList.innerHTML = '<div class="v2-empty-state">ບໍ່ມີຊ່ອງໃນໝວດນີ້</div>';
      return;
    }

    v2PrizeBoardList.innerHTML = sorted.map(s => {
      const isActive = s.active !== false;
      const safeColor = formatSafeColor(s.color, '#F59E0B');
      const safeIcon = escapeHtml(s.icon || '🎉');
      const safeName = escapeHtml(s.name || '');
      return `
        <div class="v2-prize-row ${isActive ? '' : 'is-depleted'}" style="border-left-color: ${safeColor};">
          <span class="v2-slice-emoji">${safeIcon}</span>
          <div class="v2-prize-info">
            <div class="v2-prize-name">${safeName}</div>
          </div>
          <span class="v2-stock-chip ${isActive ? 'available' : 'depleted'}">${isActive ? 'ເຫຼືອ' : 'ອອກແລ້ວ'}</span>
        </div>
      `;
    }).join('');
  }

  function renderRecentSpins() {
    if (!v2RecentList) return;
    if (v2RecentCount) v2RecentCount.textContent = `${manager.totalSpins} ຮອບ`;

    const latest = manager.history.slice(0, 6);
    if (latest.length === 0) {
      v2RecentList.innerHTML = `
        <div class="v2-empty-state">
          ຍັງບໍ່ມີຜົນການໜຸນ<br>
          ກົດ <strong>"ກົດໜູນວົງລໍ້ເລີຍ!"</strong> ເພື່ອເລີ່ມລຸ້ນລ້ານ
        </div>
      `;
      return;
    }

    v2RecentList.innerHTML = latest.map(item => {
      const isCash = item.type === 'cash' || item.category === 'cash';
      const safeColor = formatSafeColor(item.color, '#38BDF8');
      const safeIcon = escapeHtml(item.icon || '🎁');
      const safeName = escapeHtml(item.name || '');
      const timeStr = formatTime(item.timestamp);
      const swapTag = item.swapped ? ' • ປ່ຽນແລ້ວ' : '';

      return `
        <div class="v2-recent-row ${isCash ? 'is-cash' : ''}" style="border-left-color: ${safeColor};">
          <span class="v2-recent-icon">${safeIcon}</span>
          <div class="v2-recent-info">
            <div class="v2-recent-name">${safeName}</div>
            <div class="v2-recent-time">ຮອບ #${item.spinNumber || ''}${timeStr ? ' • ' + timeStr : ''}${swapTag}</div>
          </div>
          <span class="v2-recent-code ${isCash ? 'cash-pill' : ''}">${isCash ? escapeHtml(item.code || '300K') : 'ພາລະກິດ'}</span>
        </div>
      `;
    }).join('');
  }

  function renderHistoryModal() {
    if (!inventoryItemsContainer) return;
    const stats = manager.getStats();
    if (historySummaryLine) {
      historySummaryLine.textContent = `ລວມທັງໝົດ ${manager.totalSpins} ຮອບ • ແຈກເງິນສົດແລ້ວ ${formatLak(stats.awardedCashValue)} ກີບ (ຄົງເຫຼືອ ${stats.remainingCashCount} ລາງວັນ)`;
    }

    const items = manager.history.filter(item => {
      if (activeHistoryFilter === 'cash') return item.type === 'cash' || item.category === 'cash';
      if (activeHistoryFilter === 'mission') return item.type !== 'cash' && item.category !== 'cash';
      return true;
    });

    if (items.length === 0) {
      inventoryItemsContainer.innerHTML = `
        <div class="empty-inventory-state">
          <p style="font-size: 2rem; margin-bottom: 0.45rem;">🎒</p>
          <p>ຍັງບໍ່ມີປະຫວັດໃນໝວດນີ້</p>
        </div>
      `;
      return;
    }

    inventoryItemsContainer.innerHTML = items.map(item => {
      const isCash = item.type === 'cash' || item.category === 'cash';
      const safeColor = formatSafeColor(item.color, '#38BDF8');
      const timeStr = formatTime(item.timestamp);
      const swapTag = item.swapped ? ' • 🔀 ປ່ຽນພາລະກິດແລ້ວ' : '';

      return `
        <div class="inventory-item" style="border-left: 4px solid ${safeColor};">
          <div class="inv-icon" style="font-size: 1.75rem;">${escapeHtml(item.icon || '🎁')}</div>
          <div class="inv-info">
            <div class="inv-name">${escapeHtml(item.name || '')}</div>
            <div class="inv-meta">ຮອບ #${item.spinNumber || ''} • ${escapeHtml(item.categoryLabel || '')}${timeStr ? ' • ' + timeStr : ''}${swapTag}</div>
          </div>
          <div class="inv-code" style="${isCash ? 'color:#fef08a;border-color:#fbbf24;background:rgba(245,158,11,0.25);' : ''}">
            ${isCash ? escapeHtml(item.code || 'LAP-CASH') : 'ພາລະກິດ'}
          </div>
        </div>
      `;
    }).join('');
  }

  // 4. Focus Mode & Spin Workflow
  function enterSpinFocusMode() {
    const wheelStage = document.getElementById('wheel-stage');
    const placeholder = document.getElementById('wheel-stage-placeholder');
    if (wheelStage && placeholder && wheelStage.parentElement) {
      placeholder.style.display = 'block';
      placeholder.style.height = `${wheelStage.offsetHeight || 520}px`;
      document.body.appendChild(wheelStage);
    }
    document.body.classList.add('wheel-spin-focus');
    if (wheel) {
      wheel.setupCanvas(true);
      wheel.draw();
    }
  }

  function exitSpinFocusMode() {
    if (window.soundSystem) window.soundSystem.stopSpinMusic();
    const wheelStage = document.getElementById('wheel-stage');
    const placeholder = document.getElementById('wheel-stage-placeholder');
    if (wheelStage && placeholder && placeholder.parentElement) {
      placeholder.parentElement.insertBefore(wheelStage, placeholder);
      placeholder.style.display = 'none';
    }
    document.body.classList.remove('wheel-spin-focus');
    if (wheel) {
      wheel.setupCanvas(false);
      wheel.draw();
    }
  }

  function spinWheelAction() {
    if (!wheel || wheel.isSpinning) return;

    if (!manager.canSpin()) {
      updateStatusUI();
      showToast('🎉 ແຈກຄົບທຸກຊ່ອງແລ້ວ! ກົດຣີເຊັດຄົບ 50 ຊ່ອງ ເພື່ອຫຼິ້ນໃໝ່');
      return;
    }

    const activeSlices = manager.getActiveSlices();
    wheel.updatePrizes(activeSlices);
    const targetIndex = manager.pickNextSliceIndex(activeSlices);
    if (targetIndex < 0) return;

    const spinDuration = manager.settings.spinDurationMs || 5400;
    manager.setState(WHEEL_V2_STATES.SPINNING);
    updateStatusUI();

    if (window.soundSystem) window.soundSystem.startSpinMusic(spinDuration);
    enterSpinFocusMode();

    wheel.spin(targetIndex, spinDuration).catch(err => {
      console.error('Spin error:', err);
      if (window.soundSystem) window.soundSystem.stopSpinMusic();
      exitSpinFocusMode();
      manager.setState(manager.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
      updateStatusUI();
      syncAttractMode();
    });
  }

  function handleSpinComplete(slice) {
    if (window.soundSystem) window.soundSystem.stopSpinMusic();
    if (wheel) wheel.stopAttractMode();

    // Record spin strictly inside onSpinComplete (persists removal immediately)
    const record = manager.recordSpinResult(slice);
    updateLiveTicker(record);
    updateHeaderStats();
    updateStatusUI();
    renderCategorySummary();
    renderPrizeBoard();
    renderRecentSpins();

    showResultModal(record, true);
  }

  function showResultModal(record, playEffects = false) {
    if (!record || !modalPrize || !modalPrizeCard) return;

    const isCash = record.type === 'cash' || record.category === 'cash';
    const cat = WHEEL_V2_CATEGORIES[record.category] || WHEEL_V2_CATEGORIES.funny;
    const stats = manager.getStats();

    modalPrizeCard.classList.toggle('is-cash-win', isCash);

    if (modalPrizeCategory) {
      modalPrizeCategory.textContent = `${cat.icon} ${record.categoryLabel || cat.label}`;
      modalPrizeCategory.style.background = formatSafeColor(record.color, cat.color);
      modalPrizeCategory.style.color = isCash ? '#1C1917' : '#FFFFFF';
    }

    if (modalPrizeIcon) modalPrizeIcon.textContent = record.icon || (isCash ? '💰' : '😂');
    if (modalPrizeTitle) {
      modalPrizeTitle.textContent = isCash
        ? '🎊 ຍິນດີນຳຢ່າງສູງ! ລາງວັນໃຫຍ່'
        : (record.swapped ? '🔀 ພາລະກິດໃໝ່ຂອງທ່ານ!' : '😂 ພາລະກິດສຸດຮາຂອງທ່ານ!');
    }
    if (modalPrizeName) {
      if (isCash) {
        const rawAmt = record.cashAmount !== undefined ? record.cashAmount : 300000;
        const customTitle = (record.name && record.name !== 'ລາງວັນໃຫຍ່ ເງິນສົດ 300.000 ກີບ')
          ? `${record.name} (${formatLak(rawAmt)} ກີບ)`
          : `💰 ${formatLak(rawAmt)} ກີບ`;
        modalPrizeName.textContent = customTitle;
      } else {
        modalPrizeName.textContent = record.name || '';
      }
    }
    if (modalPrizeDesc) {
      modalPrizeDesc.textContent = record.desc || '';
    }

    if (modalStockNote) {
      const removedNote = manager.settings.removeOnWin ? ' • ຕັດຊ່ອງນີ້ອອກຈາກວົງລໍ້ແລ້ວ' : '';
      modalStockNote.textContent = `💰 ເງິນສົດຄົງເຫຼືອ ${stats.remainingCashCount}/${stats.totalCashCount} • ຊ່ອງຄົງເຫຼືອ ${stats.remainingSlices}/${stats.totalSlices}${removedNote}`;
    }

    if (modalClaimBox && modalClaimCode) {
      if (isCash) {
        modalClaimBox.style.display = 'inline-flex';
        modalClaimCode.textContent = record.code || 'LAP-CASH';
      } else {
        modalClaimBox.style.display = 'none';
      }
    }

    if (btnModalSpinAgain) {
      btnModalSpinAgain.innerHTML = manager.canSpin()
        ? '<span>🎡</span><span>ໜູນຕໍ່ອີກຮອບ!</span>'
        : `<span>🔄</span><span>ປິດ &amp; ຄືນຄົບ ${stats.totalSlices} ຊ່ອງ</span>`;
    }

    if (playEffects) {
      if (window.soundSystem) window.soundSystem.playPrizeWin(isCash);
      if (confetti) confetti.burst({ count: isCash ? 180 : 75 });
    }

    modalPrize.classList.add('active');
  }

  function closeResultModalAndSync() {
    if (modalPrize) modalPrize.classList.remove('active');
    exitSpinFocusMode();
    // Now refresh wheel canvas so removed slice disappears smoothly after user saw it
    refreshWheelCanvasToActive();
    syncAttractMode();
  }

  // 5. CSV Export
  function downloadHistoryCSV() {
    if (manager.history.length === 0) {
      showToast('ℹ️ ຍັງບໍ່ມີປະຫວັດການໜຸນໃຫ້ສົ່ງອອກ');
      return;
    }
    const csv = manager.exportHistoryCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LAP_Wheel_Million_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('📥 ດາວໂຫຼດໄຟລ໌ CSV ສຳເລັດແລ້ວ!');
  }

  // 7. 50-Slice Manager Modal
  function renderManagePrizesList() {
    if (!managePrizesList) return;
    const stats = manager.getStats();
    const search = (managePrizesSearch ? managePrizesSearch.value : '').trim().toLowerCase();
    const catFilter = manageCategoryFilter ? manageCategoryFilter.value : 'ALL';

    if (managePrizesTotalItems) managePrizesTotalItems.textContent = String(stats.totalSlices);
    if (managePrizesTotalSlices) managePrizesTotalSlices.textContent = String(stats.remainingSlices);
    if (managePrizesTotalCash) managePrizesTotalCash.textContent = `${formatLak(stats.remainingCashValue)} ກີບ`;

    const filtered = manager.slices.filter(s => {
      if (catFilter !== 'ALL' && s.category !== catFilter) return false;
      if (!search) return true;
      return (s.name || '').toLowerCase().includes(search) ||
        (s.short || '').toLowerCase().includes(search) ||
        (s.categoryLabel || '').toLowerCase().includes(search);
    });

    if (filtered.length === 0) {
      managePrizesList.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--text-muted);">ບໍ່ພົບຊ່ອງທີ່ຄົ້ນຫາ</div>';
      return;
    }

    managePrizesList.innerHTML = filtered.map(slice => {
      const isActive = slice.active !== false;
      const safeId = escapeHtml(slice.id);
      const safeColor = formatSafeColor(slice.color, '#F59E0B');
      const cat = WHEEL_V2_CATEGORIES[slice.category] || WHEEL_V2_CATEGORIES.funny;
      const isCash = slice.type === 'cash' || slice.category === 'cash';

      return `
        <div class="prize-item-card" style="border-left: 4px solid ${safeColor}; ${isActive ? '' : 'opacity:0.58;'}">
          <div style="display:flex;align-items:center;gap:0.75rem;flex:1;min-width:0;">
            <div class="prize-item-visual" style="background:${safeColor};border-color:#FEF08A;">
              <span>${escapeHtml(slice.icon || cat.badgeIcon)}</span>
            </div>
            <div class="prize-item-details">
              <div class="prize-item-name">
                <span>${escapeHtml(slice.name || '')}</span>
                <span class="prize-badge" style="background:${safeColor}33;border:1px solid ${safeColor};color:#f8fafc;">${escapeHtml(cat.icon)} ${escapeHtml(cat.label)}</span>
                ${isCash ? `<span class="prize-badge prize-badge-rate">${formatLak(slice.cashAmount || 300000)} ກີບ</span>` : ''}
                <span class="prize-badge ${isActive ? 'prize-badge-type' : ''}" style="${isActive ? '' : 'background:rgba(239,68,68,0.2);color:#fca5a5;border:1px solid rgba(239,68,68,0.45);'}">${isActive ? 'ເປີດຢູ່' : 'ອອກແລ້ວ'}</span>
              </div>
              <div class="prize-item-sub">ຊື່ສັ້ນ: <strong>${escapeHtml(slice.short || '')}</strong> • ນ້ຳໜັກ: ${slice.weight || 1}</div>
            </div>
          </div>
          <div class="prize-item-actions">
            <button class="btn-action-toggle ${isActive ? '' : 'is-off'}" data-id="${safeId}" title="ເປີດ/ປິດຊ່ອງນີ້">
              ${isActive ? '✅ ເປີດ' : '↩️ ຄືນ'}
            </button>
            <button class="btn-action-edit" data-id="${safeId}" title="ແກ້ໄຂ">
              ✏️
            </button>
            <button class="btn-action-delete" data-id="${safeId}" title="ລຶບ">
              🗑️
            </button>
          </div>
        </div>
      `;
    }).join('');

    managePrizesList.querySelectorAll('.btn-action-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        manager.toggleSliceActive(btn.getAttribute('data-id'));
        refreshWheelCanvasToActive();
        renderManagePrizesList();
      });
    });

    managePrizesList.querySelectorAll('.btn-action-edit').forEach(btn => {
      btn.addEventListener('click', () => openEditSliceModal(btn.getAttribute('data-id')));
    });

    managePrizesList.querySelectorAll('.btn-action-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (manager.slices.length <= 1) {
          alert('⚠️ ວົງລໍ້ຕ້ອງມີຢ່າງໜ້ອຍ 1 ຊ່ອງ');
          return;
        }
        const target = manager.slices.find(s => s.id === id);
        if (!confirm(`ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລຶບ "${target ? target.name : id}"?`)) return;
        manager.deleteSlice(id);
        refreshWheelCanvasToActive();
        renderManagePrizesList();
        showToast('🗑️ ລຶບຊ່ອງສຳເລັດແລ້ວ');
      });
    });
  }

  function openEditSliceModal(sliceId) {
    if (sliceId) {
      const slice = manager.slices.find(s => s.id === sliceId);
      if (!slice) return;
      if (editPrizeFormTitle) editPrizeFormTitle.innerHTML = '<span>✏️</span> ແກ້ໄຂຊ່ອງວົງລໍ້';
      if (editPrizeFormSub) editPrizeFormSub.textContent = slice.name;
      editPrizeId.value = slice.id;
      editPrizeName.value = slice.name || '';
      editPrizeShort.value = slice.short || '';
      editPrizeCategory.value = slice.category || 'funny';
      editPrizeIcon.value = slice.icon || '🎉';
      const col = formatSafeColor(slice.color, '#2563EB');
      editPrizeColor.value = col;
      editPrizeColorText.value = col;
      editPrizeCash.value = slice.cashAmount || 0;
      editPrizeWeight.value = slice.weight || 1;
      editPrizeDesc.value = slice.desc || '';
    } else {
      if (editPrizeFormTitle) editPrizeFormTitle.innerHTML = '<span>➕</span> ເພີ່ມຊ່ອງໃໝ່';
      if (editPrizeFormSub) editPrizeFormSub.textContent = 'ເພີ່ມພາລະກິດ ຫຼື ລາງວັນເງິນສົດລົງວົງລໍ້';
      editPrizeId.value = '';
      editPrizeName.value = '';
      editPrizeShort.value = '';
      editPrizeCategory.value = 'funny';
      editPrizeIcon.value = '🎉';
      editPrizeColor.value = '#DC2626';
      editPrizeColorText.value = '#DC2626';
      editPrizeCash.value = 0;
      editPrizeWeight.value = 1;
      editPrizeDesc.value = '';
    }
    if (modalEditPrize) modalEditPrize.classList.add('active');
    syncAttractMode();
  }

  function handleSaveSlice(e) {
    if (e) e.preventDefault();
    const id = editPrizeId.value.trim();
    const name = editPrizeName.value.trim();
    const short = editPrizeShort.value.trim();
    const category = editPrizeCategory.value;
    const cat = WHEEL_V2_CATEGORIES[category] || WHEEL_V2_CATEGORIES.funny;
    const icon = editPrizeIcon.value.trim() || cat.badgeIcon;
    const color = formatSafeColor(editPrizeColorText.value || editPrizeColor.value, cat.color);
    const cashAmount = Math.max(0, parseInt(editPrizeCash.value, 10) || 0);
    const weight = Math.max(0.1, parseFloat(editPrizeWeight.value) || 1);
    const desc = editPrizeDesc.value.trim();

    if (!name || !short) {
      alert('ກະລຸນາປ້ອນຊື່ເຕັມ ແລະ ຊື່ສັ້ນໃຫ້ຄົບຖ້ວນ');
      return;
    }

    const payload = {
      name,
      short,
      category,
      categoryLabel: cat.label,
      icon,
      color,
      textColor: category === 'cash' ? '#1C1917' : '#FFFFFF',
      type: category === 'cash' ? 'cash' : 'mission',
      cashAmount: category === 'cash' ? (cashAmount || 300000) : cashAmount,
      weight,
      desc
    };

    if (id) {
      manager.updateSlice(id, payload);
      showToast('✅ ບັນທຶກການແກ້ໄຂແລ້ວ');
    } else {
      manager.addSlice(payload);
      showToast('🎉 ເພີ່ມຊ່ອງໃໝ່ສຳເລັດແລ້ວ');
    }

    refreshWheelCanvasToActive();
    renderManagePrizesList();
    if (modalEditPrize) modalEditPrize.classList.remove('active');
    syncAttractMode();
  }

  function handleRestoreAll() {
    manager.restoreAllSlices();
    refreshWheelCanvasToActive();
    renderManagePrizesList();
    syncAttractMode();
    showToast('🔄 ຄືນສະຖານະທຸກຊ່ອງໃຫ້ຄົບແລ້ວ!');
  }

  function handleResetDefault50() {
    if (!confirm('ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການຣີເຊັດກັບຄືນເປັນ 50 ຊ່ອງຕົ້ນສະບັບ (ເງິນສົດ 10 × 300.000 ກີບ + ພາລະກິດ 40)?')) return;
    manager.resetToDefault50();
    activeBoardFilter = 'ALL';
    refreshWheelCanvasToActive();
    renderManagePrizesList();
    syncAttractMode();
    showToast('♻️ ຣີເຊັດຄົບ 50 ຊ່ອງຕົ້ນສະບັບແລ້ວ!');
  }

  // 8. Event Listeners
  if (btnSpinWheel) btnSpinWheel.addEventListener('click', spinWheelAction);
  if (wheelCanvas) {
    wheelCanvas.addEventListener('click', spinWheelAction);
    wheelCanvas.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        spinWheelAction();
      }
    });
  }

  if (btnRestoreAll) btnRestoreAll.addEventListener('click', handleRestoreAll);

  if (btnToggleRemoveMode) {
    btnToggleRemoveMode.addEventListener('click', () => {
      const enabled = manager.setRemoveOnWin(!manager.settings.removeOnWin);
      updateHeaderStats();
      updateStatusUI();
      showToast(enabled ? '✂️ ເປີດໂໝດລຶບຊ່ອງອອກອັດຕະໂນມັດແລ້ວ' : '♾️ ເປີດໂໝດໝຸນຊ້ຳໄດ້ແລ້ວ');
    });
  }

  if (btnToggleSidebar) {
    btnToggleSidebar.addEventListener('click', () => {
      isSidebarOpen = !isSidebarOpen;
      manager.setShowSidePanel(isSidebarOpen);
      updateSidebarVisibility();
    });
  }

  if (btnCloseSidebar) {
    btnCloseSidebar.addEventListener('click', () => {
      isSidebarOpen = false;
      manager.setShowSidePanel(false);
      updateSidebarVisibility();
    });
  }

  if (btnSoundToggle) {
    btnSoundToggle.addEventListener('click', () => {
      if (window.soundSystem) {
        window.soundSystem.toggleMute();
        updateSoundIcon();
        if (!window.soundSystem.isMuted()) window.soundSystem.playClick();
      }
    });
  }

  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
        else if (document.documentElement.webkitRequestFullscreen) document.documentElement.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    });
    const updateFsIcon = () => {
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (fsIcon) fsIcon.textContent = isFs ? '🗗' : '📺';
    };
    document.addEventListener('fullscreenchange', updateFsIcon);
    document.addEventListener('webkitfullscreenchange', updateFsIcon);
  }

  // History modal
  function openHistoryModal() {
    renderHistoryModal();
    if (modalInventory) modalInventory.classList.add('active');
    syncAttractMode();
  }
  if (btnBackpack) btnBackpack.addEventListener('click', openHistoryModal);
  if (btnQuickHistory) btnQuickHistory.addEventListener('click', openHistoryModal);
  if (btnCloseInventoryModal) btnCloseInventoryModal.addEventListener('click', () => { modalInventory.classList.remove('active'); syncAttractMode(); });
  if (btnInventoryClose) btnInventoryClose.addEventListener('click', () => { modalInventory.classList.remove('active'); syncAttractMode(); });
  if (btnExportCsv) btnExportCsv.addEventListener('click', downloadHistoryCSV);
  if (btnQuickExportCsv) btnQuickExportCsv.addEventListener('click', downloadHistoryCSV);

  if (historyFilterTabs) {
    historyFilterTabs.querySelectorAll('.history-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        activeHistoryFilter = tab.getAttribute('data-filter') || 'all';
        historyFilterTabs.querySelectorAll('.history-tab').forEach(t => t.classList.toggle('active', t === tab));
        renderHistoryModal();
      });
    });
  }

  if (btnClearInventory) {
    btnClearInventory.addEventListener('click', () => {
      if (manager.history.length === 0) return;
      if (!confirm('ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລຶບປະຫວັດການໜຸນທັງໝົດ?')) return;
      manager.clearHistory();
      updateHeaderStats();
      renderRecentSpins();
      renderHistoryModal();
      updateStatusUI();
      showToast('🗑️ ລຶບປະຫວັດການໜຸນແລ້ວ');
    });
  }

  // Result modal
  if (btnClosePrizeModal) btnClosePrizeModal.addEventListener('click', closeResultModalAndSync);
  if (btnModalSpinAgain) btnModalSpinAgain.addEventListener('click', closeResultModalAndSync);
  if (btnModalViewBackpack) {
    btnModalViewBackpack.addEventListener('click', () => {
      closeResultModalAndSync();
      openHistoryModal();
    });
  }

  // Rules modal
  if (btnRules) btnRules.addEventListener('click', () => { syncRulesModal(); modalRules.classList.add('active'); syncAttractMode(); });
  if (btnCloseRulesModal) btnCloseRulesModal.addEventListener('click', () => { modalRules.classList.remove('active'); syncAttractMode(); });
  if (btnCloseRulesConfirm) btnCloseRulesConfirm.addEventListener('click', () => { modalRules.classList.remove('active'); syncAttractMode(); });

  // Slice manager modal
  function openSliceManager() {
    renderManagePrizesList();
    if (modalManagePrizes) modalManagePrizes.classList.add('active');
    syncAttractMode();
  }
  if (btnManagePrizes) btnManagePrizes.addEventListener('click', openSliceManager);
  if (btnBoardManage) btnBoardManage.addEventListener('click', openSliceManager);
  if (btnCloseManagePrizesModal) btnCloseManagePrizesModal.addEventListener('click', () => { modalManagePrizes.classList.remove('active'); syncAttractMode(); });
  if (managePrizesSearch) managePrizesSearch.addEventListener('input', renderManagePrizesList);
  if (manageCategoryFilter) manageCategoryFilter.addEventListener('change', renderManagePrizesList);
  if (btnAddPrize) btnAddPrize.addEventListener('click', () => openEditSliceModal(null));
  if (btnDistributeSlices) {
    btnDistributeSlices.addEventListener('click', () => {
      manager.distributeSlicesEvenly();
      refreshWheelCanvasToActive();
      renderManagePrizesList();
      showToast('🔀 ກະຈາຍຊ່ອງໃຫ້ສະໝໍ່າສະເໝີທົ່ວວົງລໍ້ແລ້ວ!');
    });
  }
  if (btnCopySlicesJson) {
    btnCopySlicesJson.addEventListener('click', async () => {
      const jsonStr = manager.exportSlicesJSON();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(jsonStr);
        } else {
          const ta = document.createElement('textarea');
          ta.value = jsonStr;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        showToast('📋 ຄັດລອກຂໍ້ມູນ JSON ແລ້ວ! ສາມາດວາງສົ່ງໃນແຊັດໄດ້ເລີຍ');
      } catch (err) {
        showToast('⚠️ ຄັດລອກບໍ່ສຳເລັດ ກະລຸນາກົດ "ສົ່ງອອກ JSON" ແທນ');
      }
    });
  }
  if (btnExportSlicesJson) {
    btnExportSlicesJson.addEventListener('click', () => {
      const jsonStr = manager.exportSlicesJSON();
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `LAP_Wheel_Slices_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('💾 ສົ່ງອອກໄຟລ໌ JSON ສຳເລັດແລ້ວ!');
    });
  }
  if (inputImportSlicesJson) {
    inputImportSlicesJson.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(String(ev.target.result || ''));
          manager.importSlices(parsed);
          refreshWheelCanvasToActive();
          renderManagePrizesList();
          showToast(`📂 ນຳເຂົ້າ ${manager.slices.length} ຊ່ອງສຳເລັດແລ້ວ!`);
        } catch (err) {
          alert('ເກີດຂໍ້ຜິດພາດໃນການນຳເຂົ້າ JSON:\n' + err.message);
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file);
    });
  }
  if (btnRestoreAllPrizes) btnRestoreAllPrizes.addEventListener('click', handleRestoreAll);
  if (btnResetPrizes) btnResetPrizes.addEventListener('click', handleResetDefault50);

  if (btnCloseEditPrizeModal) btnCloseEditPrizeModal.addEventListener('click', () => { modalEditPrize.classList.remove('active'); syncAttractMode(); });
  if (btnCancelEditPrize) btnCancelEditPrize.addEventListener('click', () => { modalEditPrize.classList.remove('active'); syncAttractMode(); });
  if (formEditPrize) formEditPrize.addEventListener('submit', handleSaveSlice);

  if (editPrizeCategory) {
    editPrizeCategory.addEventListener('change', () => {
      const cat = WHEEL_V2_CATEGORIES[editPrizeCategory.value];
      if (!cat) return;
      editPrizeColor.value = cat.color;
      editPrizeColorText.value = cat.color;
      if (editPrizeCategory.value === 'cash' && (!editPrizeCash.value || parseInt(editPrizeCash.value, 10) === 0)) {
        editPrizeCash.value = '300000';
      } else if (editPrizeCategory.value !== 'cash') {
        editPrizeCash.value = '0';
      }
    });
  }

  if (editPrizeColor && editPrizeColorText) {
    editPrizeColor.addEventListener('input', () => { editPrizeColorText.value = editPrizeColor.value; });
    editPrizeColorText.addEventListener('input', () => {
      if (/^#[0-9A-F]{6}$/i.test(editPrizeColorText.value)) editPrizeColor.value = editPrizeColorText.value;
    });
  }

  // Backdrop click close
  [modalPrize, modalInventory, modalRules, modalManagePrizes, modalEditPrize].forEach(m => {
    if (!m) return;
    m.addEventListener('click', (e) => {
      if (e.target === m) {
        if (m === modalPrize) {
          closeResultModalAndSync();
        } else {
          m.classList.remove('active');
          syncAttractMode();
        }
      }
    });
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'Escape') {
      const activeModal = document.querySelector('.modal-overlay.active');
      if (activeModal) {
        if (activeModal === modalPrize) {
          closeResultModalAndSync();
        } else {
          activeModal.classList.remove('active');
          syncAttractMode();
        }
      } else if (isSidebarOpen) {
        isSidebarOpen = false;
        manager.setShowSidePanel(false);
        updateSidebarVisibility();
      }
      return;
    }

    if (hasActiveModal()) return;
    if (wheel && wheel.isSpinning) return;

    if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault();
      spinWheelAction();
    }
  });

  // 9. Initial Render
  updateSidebarVisibility();
  updateHeaderStats();
  updateSoundIcon();
  updateStatusUI();
  renderCategorySummary();
  renderPrizeBoard();
  renderRecentSpins();
  syncRulesModal();
  updateLiveTicker(null);
  syncAttractMode();
});
