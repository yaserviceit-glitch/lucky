/**
 * ລະບົບຄວບຄຸມເກມ "ວົງລໍ້ມະຫາໂຊກ ໝຸນລຸ້ນລ້ານ" (50 ຊ່ອງ - ບໍ່ມີຕອບຄຳຖາມ)
 * - ລາງວັນໃຫຍ່ ເງິນສົດ 300.000 ກີບ × 10 ຊ່ອງ (ລວມ 3.000.000 ກີບ)
 * - ພາລະກິດສຸດຮາ 40 ຊ່ອງ (4 ໝວດ × 10 ຊ່ອງ)
 * - ສະໂລແກນ: ໝຸນໃຫ້ສຸດ ລຸ້ນໃຫ້ມັນ ໄດ້ເງິນກໍດີ ໄດ້ອາຍກໍມ່ວນ! 🤣🍻
 */

const WHEEL_V2_STATES = {
  READY: 'READY',
  SPINNING: 'SPINNING',
  PRIZE_WON: 'PRIZE_WON',
  OUT_OF_STOCK: 'OUT_OF_STOCK'
};

const WHEEL_V2_CATEGORIES = {
  cash: {
    id: 'cash',
    label: 'ເງິນສົດ 300.000 ກີບ',
    icon: '🟡',
    badgeIcon: '💰',
    color: '#F59E0B',
    textColor: '#1C1917'
  },
  beer: {
    id: 'beer',
    label: 'ໝວດມ່ວນໆໃນວົງເບຍ',
    icon: '🔵',
    badgeIcon: '🍻',
    color: '#2563EB',
    textColor: '#FFFFFF'
  },
  funny: {
    id: 'funny',
    label: 'ໝວດພາລະກິດສຸດຮາ',
    icon: '🔴',
    badgeIcon: '😂',
    color: '#DC2626',
    textColor: '#FFFFFF'
  },
  office: {
    id: 'office',
    label: 'ໝວດແຊວກັນໃນບໍລິສັດ',
    icon: '🟣',
    badgeIcon: '🤭',
    color: '#7C3AED',
    textColor: '#FFFFFF'
  },
  troll: {
    id: 'troll',
    label: 'ໝວດກວນໆ ລຸ້ນໆ ປັ່ນປ່ວນ',
    icon: '🟢',
    badgeIcon: '😈',
    color: '#059669',
    textColor: '#FFFFFF'
  }
};

const _BEER_MISSIONS = [
  { num: 1, icon: '🍻', text: 'ຊົນຈອກກັບຫົວໜ້າ' },
  { num: 2, icon: '🥂', text: 'ຊົນຈອກຮອບໂຕະ' },
  { num: 3, icon: '😎', text: 'ເລືອກຄົນມາຊົນ 3 ຄົນ' },
  { num: 4, icon: '🍺', text: 'ກ່າວຄຳອວຍພອນກ່ອນຊົນ' },
  { num: 5, icon: '🤝', text: 'ຊົນຈອກກັບຄົນຕ່າງພະແນກ' },
  { num: 6, icon: '💕', text: 'ຊົນຈອກກັບຄົນທີ່ປື້ມ' },
  { num: 7, icon: '👑', text: 'ເປັນປະທານວົງ 5 ນາທີ' },
  { num: 8, icon: '📢', text: 'ນຳພາທຸກຄົນໂຮຮ້ອງ' },
  { num: 9, icon: '🕺', text: 'ຊົນຈອກພ້ອມເຕັ້ນ' },
  { num: 10, icon: '🫶', text: 'ຊົນຈອກກັບຄົນຊ້າຍ-ຂວາ' }
];

const _FUNNY_MISSIONS = [
  { num: 11, icon: '💃', text: 'ເຕັ້ນໂຊ 15 ວິນາທີ' },
  { num: 12, icon: '🎤', text: 'ຮ້ອງເພງ 1 ທ່ອນ' },
  { num: 13, icon: '🐔', text: 'ເຕັ້ນທ່າໄກ່ຕີ' },
  { num: 14, icon: '🐱', text: 'ຮ້ອງສຽງແມວ 5 ເທື່ອ' },
  { num: 15, icon: '👠', text: 'ຍ່າງແບບນາງງາມ' },
  { num: 16, icon: '🤣', text: 'ຫົວແບບຕົວຮ້າຍ 10 ວິ' },
  { num: 17, icon: '🐒', text: 'ສະແດງທ່າລິງ' },
  { num: 18, icon: '🎭', text: 'ສະແດງລະຄອນອົກຫັກ' },
  { num: 19, icon: '📸', text: 'ເຮັດໜ້າຕະຫຼົກໃຫ້ຖ່າຍຮູບ' },
  { num: 20, icon: '🤖', text: 'ເຕັ້ນທ່າຫຸ່ນຍົນ' }
];

const _OFFICE_MISSIONS = [
  { num: 21, icon: '💸', text: 'ຂໍຂຶ້ນເງິນເດືອນກາງງານ' },
  { num: 22, icon: '😂', text: 'ລຽນແບບທ່າທາງຫົວໜ້າ' },
  { num: 23, icon: '❤️', text: 'ບອກຮັກບໍລິສັດດັງໆ' },
  { num: 24, icon: '🤑', text: 'ຂໍໂບນັດດ້ວຍສຽງອ້ອນ' },
  { num: 25, icon: '👏', text: 'ຍ້ອງຫົວໜ້າ 3 ຂໍ້' },
  { num: 26, icon: '🤫', text: 'ເລົ່າເລື່ອງເປີນໆຕອນເຮັດວຽກ' },
  { num: 27, icon: '😴', text: 'ສະແດງທ່າງ່ວງຕອນປະຊຸມ' },
  { num: 28, icon: '📞', text: 'ສະແດງທ່າໂທລາວຽກ' },
  { num: 29, icon: '🏆', text: 'ຍ້ອງຕົນເອງ 5 ຂໍ້' },
  { num: 30, icon: '🎤', text: 'ເປັນພິທີກອນ 1 ນາທີ' }
];

const _TROLL_MISSIONS = [
  { num: 31, icon: '🎉', text: 'ລອດຕົວໄປ ໂຊກດີເດີ!' },
  { num: 32, icon: '💰', text: 'ເກືອບລວຍແລ້ວອີກໜ້ອຍດຽວ' },
  { num: 33, icon: '🤣', text: '3 ແສນບໍ່ໄດ້ ໄດ້ 3 ທ່າເຕັ້ນ' },
  { num: 34, icon: '🫰', text: 'ໄດ້ 300.000 ຄວາມຮັກ' },
  { num: 35, icon: '👯', text: 'ເລືອກໝູ່ມາເຕັ້ນນຳ 1 ຄົນ' },
  { num: 36, icon: '🥳', text: 'ພາທັງໂຕະເຕັ້ນ 10 ວິ' },
  { num: 37, icon: '😜', text: 'ເງິນບໍ່ໄດ້ ໄດ້ສຽງຕົບມື' },
  { num: 38, icon: '😭', text: 'ຮ້ອງໄຫ້ເສຍດາຍ 3 ແສນ' },
  { num: 39, icon: '💃', text: 'ຟ້ອນລຳວົງ 1 ຮອບ' },
  { num: 40, icon: '😂', text: 'ຊາດນີ້ບໍ່ໄດ້ ປີໜ້າມາໃໝ່' }
];

function _makeMissionSlice(item, categoryKey) {
  const cat = WHEEL_V2_CATEGORIES[categoryKey];
  const padNum = String(item.num).padStart(2, '0');
  const desc = categoryKey === 'beer'
    ? '🥤 ການຊົນຈອກໃຊ້ນ້ຳຫຍັງກໍໄດ້! ຖ້າບໍ່ສະດວກສາມາດກົດປ່ຽນພາລະກິດໄດ້'
    : '🎉 ຖ້າບໍ່ສະດວກສາມາດກົດປ່ຽນພາລະກິດໃໝ່ໄດ້';
  return {
    id: `mission_${padNum}`,
    number: item.num,
    name: item.text,
    short: item.text,
    icon: item.icon,
    category: categoryKey,
    categoryLabel: cat.label,
    color: cat.color,
    textColor: cat.textColor,
    type: 'mission',
    cashAmount: 0,
    isWin: true,
    weight: 1,
    active: true,
    desc
  };
}

function _buildDefault50Slices() {
  const slices = [];
  for (let k = 0; k < 10; k++) {
    const cashPad = String(k + 1).padStart(2, '0');
    slices.push({
      id: `cash_${cashPad}`,
      number: k + 1,
      name: 'ລາງວັນໃຫຍ່ ເງິນສົດ 300.000 ກີບ',
      short: '300.000 ກີບ',
      icon: '💰',
      category: 'cash',
      categoryLabel: WHEEL_V2_CATEGORIES.cash.label,
      color: WHEEL_V2_CATEGORIES.cash.color,
      textColor: WHEEL_V2_CATEGORIES.cash.textColor,
      type: 'cash',
      cashAmount: 300000,
      isWin: true,
      weight: 1,
      active: true,
      desc: '🎊 ຍິນດີນຳຢ່າງສູງ! ທ່ານໄດ້ຮັບລາງວັນໃຫຍ່ເງິນສົດ 300.000 ກີບ ກະລຸນາສະແດງລະຫັດເພື່ອຮັບລາງວັນ'
    });
    slices.push(_makeMissionSlice(_BEER_MISSIONS[k], 'beer'));
    slices.push(_makeMissionSlice(_FUNNY_MISSIONS[k], 'funny'));
    slices.push(_makeMissionSlice(_OFFICE_MISSIONS[k], 'office'));
    slices.push(_makeMissionSlice(_TROLL_MISSIONS[k], 'troll'));
  }
  return slices;
}

const DEFAULT_50_SLICES = _buildDefault50Slices();

const V2_SLICES_KEY = 'lap_wheel_v2_50_slices';
const V2_HISTORY_KEY = 'lap_wheel_v2_50_history';
const V2_SETTINGS_KEY = 'lap_wheel_v2_50_settings';

function _getDefaultSettings() {
  return {
    removeOnWin: true,
    spinDurationMs: 5400,
    showSidePanel: false
  };
}

function _normalizeSlice(slice, fallbackIndex = 0) {
  const catKey = (slice && WHEEL_V2_CATEGORIES[slice.category]) ? slice.category : (slice && slice.type === 'cash' ? 'cash' : 'funny');
  const cat = WHEEL_V2_CATEGORIES[catKey];
  const isCash = catKey === 'cash' || (slice && slice.type === 'cash');
  const rawCash = slice && slice.cashAmount !== undefined ? parseInt(slice.cashAmount, 10) : (isCash ? 300000 : 0);
  const cashAmount = Number.isNaN(rawCash) ? (isCash ? 300000 : 0) : Math.max(0, rawCash);
  const rawWeight = slice && slice.weight !== undefined ? parseFloat(slice.weight) : 1;
  const weight = Number.isNaN(rawWeight) ? 1 : Math.max(0.1, rawWeight);
  const defaultDesc = isCash
    ? '🎊 ຍິນດີນຳຢ່າງສູງ! ທ່ານໄດ້ຮັບລາງວັນໃຫຍ່ເງິນສົດ 300.000 ກີບ ກະລຸນາສະແດງລະຫັດເພື່ອຮັບລາງວັນ'
    : (catKey === 'beer'
      ? '🥤 ການຊົນຈອກໃຊ້ນ້ຳຫຍັງກໍໄດ້! ຖ້າບໍ່ສະດວກສາມາດກົດປ່ຽນພາລະກິດໄດ້'
      : '🎉 ຖ້າບໍ່ສະດວກສາມາດກົດປ່ຽນພາລະກິດໃໝ່ໄດ້');

  return {
    id: slice && slice.id ? String(slice.id) : `slice_${Date.now()}_${fallbackIndex}`,
    number: slice && slice.number ? parseInt(slice.number, 10) || (fallbackIndex + 1) : (fallbackIndex + 1),
    name: slice && slice.name ? String(slice.name) : (isCash ? 'ລາງວັນໃຫຍ່ ເງິນສົດ 300.000 ກີບ' : 'ພາລະກິດສຸດຮາ'),
    short: slice && slice.short ? String(slice.short) : (slice && slice.name ? String(slice.name) : (isCash ? '300.000 ກີບ' : 'ພາລະກິດ')),
    icon: slice && slice.icon ? String(slice.icon) : cat.badgeIcon,
    category: catKey,
    categoryLabel: cat.label,
    color: slice && slice.color ? String(slice.color) : cat.color,
    textColor: slice && slice.textColor ? String(slice.textColor) : cat.textColor,
    type: isCash ? 'cash' : 'mission',
    cashAmount,
    isWin: true,
    weight,
    active: slice && slice.active !== undefined ? Boolean(slice.active) : true,
    desc: slice && slice.desc !== undefined ? String(slice.desc) : defaultDesc
  };
}

function _cloneDefault50() {
  return DEFAULT_50_SLICES.map((s, idx) => _normalizeSlice(s, idx));
}

function _escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

class WheelOnlyGameManager {
  constructor(options = {}) {
    this.onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;

    this.slices = [];
    this.history = [];
    this.settings = _getDefaultSettings();

    this.loadSettings();
    this.loadSlices(options.slices);
    this.loadHistory();

    this.totalSpins = this.history.length;
    this.state = this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK;
  }

  _hasStorage() {
    try {
      return typeof localStorage !== 'undefined' && localStorage !== null;
    } catch (e) {
      return false;
    }
  }

  loadSettings() {
    const defaults = _getDefaultSettings();
    if (!this._hasStorage()) {
      this.settings = defaults;
      return this.settings;
    }
    try {
      const raw = localStorage.getItem(V2_SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          this.settings = {
            removeOnWin: parsed.removeOnWin !== undefined ? Boolean(parsed.removeOnWin) : defaults.removeOnWin,
            spinDurationMs: Math.max(1000, parseInt(parsed.spinDurationMs, 10) || defaults.spinDurationMs),
            showSidePanel: parsed.showSidePanel !== undefined ? Boolean(parsed.showSidePanel) : defaults.showSidePanel
          };
          return this.settings;
        }
      }
    } catch (e) {}
    this.settings = defaults;
    return this.settings;
  }

  saveSettings() {
    if (!this._hasStorage()) return;
    try {
      localStorage.setItem(V2_SETTINGS_KEY, JSON.stringify(this.settings));
    } catch (e) {}
  }

  loadSlices(override = null) {
    if (Array.isArray(override) && override.length > 0) {
      this.slices = override.map((s, idx) => _normalizeSlice(s, idx));
      return this.slices;
    }
    if (this._hasStorage()) {
      try {
        const raw = localStorage.getItem(V2_SLICES_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.slices = parsed.map((s, idx) => _normalizeSlice(s, idx));
            return this.slices;
          }
        }
      } catch (e) {}
    }
    this.slices = _cloneDefault50();
    return this.slices;
  }

  saveSlices() {
    if (!this._hasStorage()) return;
    try {
      localStorage.setItem(V2_SLICES_KEY, JSON.stringify(this.slices));
    } catch (e) {}
  }

  loadHistory() {
    if (!this._hasStorage()) {
      this.history = [];
      return this.history;
    }
    try {
      const raw = localStorage.getItem(V2_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.history = parsed;
          return this.history;
        }
      }
    } catch (e) {}
    this.history = [];
    return this.history;
  }

  saveHistory() {
    if (!this._hasStorage()) return;
    try {
      localStorage.setItem(V2_HISTORY_KEY, JSON.stringify(this.history));
    } catch (e) {}
  }

  setState(newState) {
    this.state = newState;
    if (this.onStateChange) {
      this.onStateChange(this.state);
    }
  }

  getActiveSlices() {
    return this.slices.filter(s => s.active !== false);
  }

  canSpin() {
    return this.getActiveSlices().length > 0;
  }

  pickNextSliceIndex(activeSlices = this.getActiveSlices()) {
    if (!Array.isArray(activeSlices) || activeSlices.length === 0) {
      return -1;
    }
    const totalWeight = activeSlices.reduce((sum, s) => sum + ((typeof s.weight === 'number' && s.weight > 0) ? s.weight : 1), 0);
    let r = Math.random() * totalWeight;
    for (let i = 0; i < activeSlices.length; i++) {
      const w = (typeof activeSlices[i].weight === 'number' && activeSlices[i].weight > 0) ? activeSlices[i].weight : 1;
      if (r < w) return i;
      r -= w;
    }
    return activeSlices.length - 1;
  }

  _generateClaimCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let randCode = '';
    for (let i = 0; i < 6; i++) {
      randCode += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'LAP-' + randCode;
  }

  recordSpinResult(slice) {
    if (!slice) return null;

    this.totalSpins += 1;

    if (this.settings.removeOnWin) {
      const target = this.slices.find(s => s.id === slice.id);
      if (target) {
        target.active = false;
        this.saveSlices();
      }
    }

    const cat = WHEEL_V2_CATEGORIES[slice.category] || WHEEL_V2_CATEGORIES.funny;
    const isCash = slice.type === 'cash' || slice.category === 'cash';

    const parsedCash = slice.cashAmount !== undefined ? parseInt(slice.cashAmount, 10) : (isCash ? 300000 : 0);
    const safeCashAmount = isCash ? (Number.isNaN(parsedCash) ? 300000 : Math.max(0, parsedCash)) : 0;

    const record = {
      id: slice.id,
      number: slice.number || 0,
      name: slice.name,
      short: slice.short || slice.name,
      icon: slice.icon || cat.badgeIcon,
      category: slice.category || (isCash ? 'cash' : 'funny'),
      categoryLabel: slice.categoryLabel || cat.label,
      color: slice.color || cat.color,
      textColor: slice.textColor || cat.textColor,
      type: isCash ? 'cash' : 'mission',
      cashAmount: safeCashAmount,
      isWin: true,
      desc: slice.desc || '',
      timestamp: new Date().toISOString(),
      code: this._generateClaimCode(),
      spinNumber: this.totalSpins,
      swapped: false
    };

    this.history.unshift(record);
    this.saveHistory();

    this.setState(WHEEL_V2_STATES.PRIZE_WON);
    return record;
  }

  swapLatestMission() {
    if (this.history.length === 0) return null;
    const current = this.history[0];
    if (!current || current.type === 'cash' || current.category === 'cash') {
      return null;
    }

    // Prefer remaining active mission slices different from current
    let candidates = this.slices.filter(s => s.type !== 'cash' && s.category !== 'cash' && s.active !== false && s.id !== current.id);
    // Fallback to any other mission slice in the pool
    if (candidates.length === 0) {
      candidates = this.slices.filter(s => s.type !== 'cash' && s.category !== 'cash' && s.id !== current.id);
    }
    if (candidates.length === 0) {
      return null;
    }

    const replacement = candidates[Math.floor(Math.random() * candidates.length)];

    if (this.settings.removeOnWin) {
      const skipped = this.slices.find(s => s.id === current.id);
      if (skipped) skipped.active = true;
      replacement.active = false;
      this.saveSlices();
    }

    const cat = WHEEL_V2_CATEGORIES[replacement.category] || WHEEL_V2_CATEGORIES.funny;
    const updatedRecord = {
      ...current,
      id: replacement.id,
      number: replacement.number || 0,
      name: replacement.name,
      short: replacement.short || replacement.name,
      icon: replacement.icon || cat.badgeIcon,
      category: replacement.category,
      categoryLabel: replacement.categoryLabel || cat.label,
      color: replacement.color || cat.color,
      textColor: replacement.textColor || cat.textColor,
      type: 'mission',
      cashAmount: 0,
      desc: replacement.desc || '',
      swapped: true
    };

    this.history[0] = updatedRecord;
    this.saveHistory();
    return updatedRecord;
  }

  getStats() {
    const remainingByCategory = { cash: 0, beer: 0, funny: 0, office: 0, troll: 0 };
    const totalByCategory = { cash: 0, beer: 0, funny: 0, office: 0, troll: 0 };
    let totalCashCount = 0;
    let remainingCashCount = 0;
    let totalCashValue = 0;
    let remainingCashValue = 0;

    this.slices.forEach(s => {
      const cat = WHEEL_V2_CATEGORIES[s.category] ? s.category : 'funny';
      totalByCategory[cat] += 1;
      if (s.active !== false) remainingByCategory[cat] += 1;
      if (s.type === 'cash' || s.category === 'cash') {
        const parsed = s.cashAmount !== undefined ? parseInt(s.cashAmount, 10) : 300000;
        const amt = Number.isNaN(parsed) ? 300000 : Math.max(0, parsed);
        totalCashCount += 1;
        totalCashValue += amt;
        if (s.active !== false) {
          remainingCashCount += 1;
          remainingCashValue += amt;
        }
      }
    });

    const awardedCashValue = this.history.reduce((sum, item) => {
      if (item && (item.type === 'cash' || item.category === 'cash')) {
        const parsed = item.cashAmount !== undefined ? parseInt(item.cashAmount, 10) : 300000;
        return sum + (Number.isNaN(parsed) ? 300000 : Math.max(0, parsed));
      }
      return sum;
    }, 0);

    return {
      totalSlices: this.slices.length,
      remainingSlices: this.getActiveSlices().length,
      totalCashCount,
      remainingCashCount,
      totalCashValue,
      remainingCashValue,
      awardedCashValue,
      remainingByCategory,
      totalByCategory
    };
  }

  setRemoveOnWin(enabled) {
    this.settings.removeOnWin = Boolean(enabled);
    this.saveSettings();
    this.setState(this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
    return this.settings.removeOnWin;
  }

  setShowSidePanel(visible) {
    this.settings.showSidePanel = Boolean(visible);
    this.saveSettings();
    return this.settings.showSidePanel;
  }

  restoreAllSlices() {
    this.slices.forEach(s => { s.active = true; });
    this.saveSlices();
    this.setState(this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
    return this.getActiveSlices();
  }

  addSlice(sliceData) {
    const maxNum = this.slices.reduce((m, s) => Math.max(m, s.number || 0), 0);
    const newSlice = _normalizeSlice({
      ...sliceData,
      id: `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      number: maxNum + 1,
      active: true
    }, this.slices.length);
    this.slices.push(newSlice);
    this.saveSlices();
    this.setState(this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
    return newSlice;
  }

  updateSlice(id, patch) {
    const idx = this.slices.findIndex(s => s.id === id);
    if (idx < 0) return null;
    const updated = _normalizeSlice({ ...this.slices[idx], ...patch, id }, idx);
    this.slices[idx] = updated;
    this.saveSlices();
    this.setState(this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
    return updated;
  }

  deleteSlice(id) {
    if (this.slices.length <= 1) return false;
    const before = this.slices.length;
    this.slices = this.slices.filter(s => s.id !== id);
    if (this.slices.length !== before) {
      this.saveSlices();
      this.setState(this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
      return true;
    }
    return false;
  }

  toggleSliceActive(id) {
    const slice = this.slices.find(s => s.id === id);
    if (!slice) return null;
    slice.active = !(slice.active !== false);
    this.saveSlices();
    this.setState(this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
    return slice;
  }

  resetToDefault50() {
    this.slices = _cloneDefault50();
    if (this._hasStorage()) {
      try {
        localStorage.removeItem(V2_SLICES_KEY);
      } catch (e) {}
    }
    this.setState(WHEEL_V2_STATES.READY);
    return this.getActiveSlices();
  }

  distributeSlicesEvenly() {
    const total = this.slices.length;
    if (total <= 2) return this.getActiveSlices();

    const buckets = new Map();
    const order = ['cash', 'beer', 'funny', 'office', 'troll'];
    order.forEach(k => buckets.set(k, []));

    this.slices.forEach(s => {
      const k = WHEEL_V2_CATEGORIES[s.category] ? s.category : 'funny';
      buckets.get(k).push(s);
    });

    // Proportional placement so every category (especially cash) spreads evenly across the circle
    const positioned = [];
    order.forEach((catKey, catOffset) => {
      const list = buckets.get(catKey);
      const len = list.length;
      if (len === 0) return;
      list.forEach((slice, idx) => {
        // Slightly staggered fractional position in [0, 1) to avoid ties
        const pos = (idx + 0.01 * catOffset) / len;
        positioned.push({ pos, catOffset, idx, slice });
      });
    });

    positioned.sort((a, b) => {
      if (Math.abs(a.pos - b.pos) > 1e-9) return a.pos - b.pos;
      return a.catOffset - b.catOffset;
    });

    this.slices = positioned.map(entry => entry.slice);
    this.saveSlices();
    this.setState(this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
    return this.getActiveSlices();
  }

  exportSlicesJSON() {
    return JSON.stringify(this.slices, null, 2);
  }

  importSlices(list) {
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error('ຂໍ້ມູນ JSON ບໍ່ຖືກຕ້ອງ (ຕ້ອງເປັນ Array ຂອງຊ່ອງວົງລໍ້)');
    }
    const valid = list.every(item => item && typeof item === 'object' && (item.name || item.short));
    if (!valid) {
      throw new Error('ໂຄງສ້າງຂໍ້ມູນບໍ່ຖືກຕ້ອງ (ແຕ່ລະຊ່ອງຕ້ອງມີ name ຫຼື short)');
    }
    this.slices = list.map((s, idx) => _normalizeSlice(s, idx));
    this.saveSlices();
    this.setState(this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
    return this.getActiveSlices();
  }

  clearHistory() {
    this.history = [];
    this.totalSpins = 0;
    this.saveHistory();
    this.setState(this.canSpin() ? WHEEL_V2_STATES.READY : WHEEL_V2_STATES.OUT_OF_STOCK);
  }

  exportHistoryCSV() {
    const header = 'Spin,Time,Category,Prize,CashLAK,ClaimCode';
    const rows = this.history.map(item => [
      _escapeCsvCell(item.spinNumber || ''),
      _escapeCsvCell(item.timestamp || ''),
      _escapeCsvCell(item.categoryLabel || item.category || ''),
      _escapeCsvCell(item.name || ''),
      _escapeCsvCell(item.type === 'cash' ? (item.cashAmount !== undefined ? item.cashAmount : 300000) : 0),
      _escapeCsvCell(item.code || '')
    ].join(','));
    return '\uFEFF' + [header, ...rows].join('\r\n');
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    WHEEL_V2_STATES,
    WHEEL_V2_CATEGORIES,
    DEFAULT_50_SLICES,
    V2_SLICES_KEY,
    V2_HISTORY_KEY,
    V2_SETTINGS_KEY,
    WheelOnlyGameManager
  };
} else if (typeof window !== 'undefined') {
  window.WHEEL_V2_STATES = WHEEL_V2_STATES;
  window.WHEEL_V2_CATEGORIES = WHEEL_V2_CATEGORIES;
  window.DEFAULT_50_SLICES = DEFAULT_50_SLICES;
  window.V2_SLICES_KEY = V2_SLICES_KEY;
  window.V2_HISTORY_KEY = V2_HISTORY_KEY;
  window.V2_SETTINGS_KEY = V2_SETTINGS_KEY;
  window.WheelOnlyGameManager = WheelOnlyGameManager;
}
