/**
 * ລະບົບວົງລໍ້ໂຊກລາບ (Lucky Wheel Engine) - Lanexang Assurance (LAP) Edition
 * ວາດດ້ວຍ HTML5 Canvas ພ້ອມຟີຊິກການໝຸນ, ສຽງຕິກເກີ, ແລະ ການຄິດໄລ່ລາງວັນ
 */

const BASE_PRIZES = {
  shirt: { 
    id: 'shirt', 
    name: 'ເສື້ອຍືດພຣີມ້ຽມ LAP', 
    short: 'ເສື້ອຍືດ LAP', 
    icon: '👕', 
    image: 'Pictures/DesignFinal.jpg',
    color: '#0F2D6B', 
    textColor: '#FFFFFF', 
    isWin: true, 
    type: 'gift', 
    desc: 'ເສື້ອຢືດ LAP ພຣີມ້ຽມ Cotton 100% ສະກຣີນໂລໂກ້ ລ້ານຊ້າງປະກັນໄພ' 
  },
  tumbler: { 
    id: 'tumbler', 
    name: 'ຈອກເກັບຄວາມເຢັນ', 
    short: 'ຈອກ LAP', 
    icon: '🥤', 
    image: 'Pictures/Untitled-1.png',
    color: '#0D9488', 
    textColor: '#FFFFFF', 
    isWin: true, 
    type: 'gift', 
    desc: 'ຈອກສະແຕນເລດ LAP ເກັບຄວາມເຢັນ-ຮ້ອນ ໄດ້ດົນເຖິງ 12 ຊົ່ວໂມງ' 
  },
  bag: { 
    id: 'bag', 
    name: 'ກະເປົາຜ້າພຣີມ້ຽມ LAP', 
    short: 'ກະເປົາ LAP', 
    icon: '👜', 
    image: 'Pictures/Untitled-2.png',
    color: '#D97706', 
    textColor: '#FFFFFF', 
    isWin: true, 
    type: 'gift', 
    desc: 'ກະເປົາຜ້າ LAP ພຣີມ້ຽມ ສະຫຼອງຄົບຮອບ 15 ປີ ສວຍງາມ ທົນທານ' 
  },
  // ລາງວັນທີ່ໝົດ/ຖືກລົບອອກຕາມຄຳຮ້ອງຂໍ:
  // - ບັດສ່ວນຫຼຸດ (voucher): ລົບອອກແລ້ວ
  // - ຄັນຮົ່ມ (umbrella): ໝົດແລ້ວ
  voucher: { 
    id: 'voucher', 
    name: 'ຄູປອງສ່ວນຫຼຸດ 30% LAP Safety', 
    short: 'ບັດຫຼຸດ 30%', 
    icon: '🎟️', 
    image: 'Pictures/voucher-30.png', 
    color: '#BE123C', 
    textColor: '#FFFFFF', 
    isWin: true, 
    type: 'voucher', 
    desc: 'ຄູປອງສ່ວນຫຼຸດ 30% ສຳລັບປະກັນອຸບັດຕິເຫດ LAP Safety (3 ເດືອນ)' 
  }
};

/**
 * ຄ່າເລີ່ມຕົ້ນຂອງລາຍການລາງວັນ (Default Configurable Prizes)
 * ແຕ່ລະລາງວັນມີ: id, name, short, icon, image, color, isWin, type, desc, count (ຈຳນວນຊ່ອງ), weight (ອັດຕາລວມ %)
 */
const DEFAULT_PRIZE_DEFINITIONS = [
  {
    id: 'shirt',
    name: 'ເສື້ອຍືດພຣີມ້ຽມ LAP',
    short: 'ເສື້ອຍືດ LAP',
    icon: '👕',
    image: 'Pictures/DesignFinal.jpg',
    color: '#0F2D6B',
    textColor: '#FFFFFF',
    isWin: true,
    type: 'gift',
    desc: 'ເສື້ອຢືດ LAP ພຣີມ້ຽມ Cotton 100% ສະກຣີນໂລໂກ້ ລ້ານຊ້າງປະກັນໄພ',
    count: 4,
    weight: 60
  },
  {
    id: 'bag',
    name: 'ກະເປົາຜ້າພຣີມ້ຽມ LAP',
    short: 'ກະເປົາ LAP',
    icon: '👜',
    image: 'Pictures/Untitled-2.png',
    color: '#D97706',
    textColor: '#FFFFFF',
    isWin: true,
    type: 'gift',
    desc: 'ກະເປົາຜ້າ LAP ພຣີມ້ຽມ ສະຫຼອງຄົບຮອບ 15 ປີ ສວຍງາມ ທົນທານ',
    count: 3,
    weight: 35
  },
  {
    id: 'tumbler',
    name: 'ຈອກເກັບຄວາມເຢັນ',
    short: 'ຈອກ LAP',
    icon: '🥤',
    image: 'Pictures/Untitled-1.png',
    color: '#0D9488',
    textColor: '#FFFFFF',
    isWin: true,
    type: 'gift',
    desc: 'ຈອກສະແຕນເລດ LAP ເກັບຄວາມເຢັນ-ຮ້ອນ ໄດ້ດົນເຖິງ 12 ຊົ່ວໂມງ',
    count: 1,
    weight: 5
  }
];

function getStoredPrizes() {
  if (typeof localStorage === 'undefined') return DEFAULT_PRIZE_DEFINITIONS;
  try {
    const raw = localStorage.getItem('lap_wheel_prizes_custom');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}
  return DEFAULT_PRIZE_DEFINITIONS;
}

function saveStoredPrizes(prizes) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem('lap_wheel_prizes_custom', JSON.stringify(prizes));
  } catch (e) {}
}

function resetStoredPrizes() {
  if (typeof localStorage === 'undefined') return DEFAULT_PRIZE_DEFINITIONS;
  try {
    localStorage.removeItem('lap_wheel_prizes_custom');
  } catch (e) {}
  return DEFAULT_PRIZE_DEFINITIONS;
}

/**
 * ສ້າງລາຍການຊ່ອງວົງລໍ້ (Wheel Slices) ແບບ Interleaved / Alternating
 * ຈາກລາຍການຂອງລາງວັນທີ່ກຳນົດເອງ
 */
function buildWheelSlices(prizesList) {
  if (!Array.isArray(prizesList) || prizesList.length === 0) {
    prizesList = DEFAULT_PRIZE_DEFINITIONS;
  }

  // Canonical 8-slice alternating pattern for default 3 prizes (shirt: 4, bag: 3, tumbler: 1)
  const isDefaultSetup = prizesList.length === 3 &&
    prizesList.some(p => p.id === 'shirt' && p.count === 4) &&
    prizesList.some(p => p.id === 'bag' && p.count === 3) &&
    prizesList.some(p => p.id === 'tumbler' && p.count === 1);

  if (isDefaultSetup) {
    const shirt = prizesList.find(p => p.id === 'shirt');
    const bag = prizesList.find(p => p.id === 'bag');
    const tumbler = prizesList.find(p => p.id === 'tumbler');
    return [
      { ...shirt, weight: 15.0 },
      { ...bag, weight: 11.67 },
      { ...shirt, weight: 15.0 },
      { ...tumbler, weight: 5.0 },
      { ...shirt, weight: 15.0 },
      { ...bag, weight: 11.67 },
      { ...shirt, weight: 15.0 },
      { ...bag, weight: 11.66 }
    ];
  }

  // Dynamic distribution for custom prizes
  const totalWeight = prizesList.reduce((sum, p) => sum + (parseFloat(p.weight) || 1), 0);
  const normalizedScale = totalWeight > 0 ? (100 / totalWeight) : 1;

  const items = [];
  prizesList.forEach(p => {
    const count = Math.max(1, parseInt(p.count, 10) || 1);
    const pWeight = (parseFloat(p.weight) || 1) * normalizedScale;
    const sliceWeight = +(pWeight / count).toFixed(2);
    for (let c = 0; c < count; c++) {
      items.push({
        ...p,
        weight: sliceWeight
      });
    }
  });

  const totalSlices = items.length;
  if (totalSlices <= 1) return items;

  const groups = {};
  items.forEach(it => {
    if (!groups[it.id]) groups[it.id] = [];
    groups[it.id].push(it);
  });

  const sortedKeys = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length);
  const result = new Array(totalSlices);
  let cur = 0;

  sortedKeys.forEach(key => {
    const list = groups[key];
    list.forEach(item => {
      while (result[cur] !== undefined) {
        cur = (cur + 1) % totalSlices;
      }
      result[cur] = item;
      cur = (cur + 2) % totalSlices;
    });
  });

  for (let i = 0; i < totalSlices; i++) {
    if (!result[i]) result[i] = items.shift();
  }

  return result;
}

/**
 * ລາຍການຊ່ອງຂອງວົງລໍ້ (Active Slices) ຖືກໂຫຼດຈາກ localStorage ຫຼື ຄ່າເລີ່ມຕົ້ນ
 */
const WHEEL_PRIZES = buildWheelSlices(getStoredPrizes());

/**
 * ອັບເດດລາຍການຂອງລາງວັນ, ບັນທຶກລົງ localStorage ແລະ ຄິດໄລ່ຊ່ອງວົງລໍ້ໃໝ່
 */
function updateWheelPrizes(newPrizesList) {
  saveStoredPrizes(newPrizesList);
  const slices = buildWheelSlices(newPrizesList);
  WHEEL_PRIZES.length = 0;
  slices.forEach(s => WHEEL_PRIZES.push(s));
  return WHEEL_PRIZES;
}

/**
 * ສຸ່ມເລືອກ Index ຂອງລາງວັນຕາມນ້ຳໜັກຄວາມເປັນໄປໄດ້ (Probability Weight)
 * ຄ່າຫຼາຍ = ອອກງ່າຍ / ອອກຫຼາຍທີ່ສຸດ, ຄ່ານ້ອຍ = ອອກຍາກ / ອອກໜ້ອຍທີ່ສຸດ
 * ຈອກ: 5% (ອອກຍາກທີ່ສຸດ), ກະເປົາ: 35%, ເສື້ອຍືດ: 60%
 */
function pickWeightedPrizeIndex(prizes = WHEEL_PRIZES) {
  if (!Array.isArray(prizes) || prizes.length === 0) return 0;
  const totalWeight = prizes.reduce((sum, p) => sum + (typeof p.weight === 'number' && p.weight > 0 ? p.weight : 1), 0);
  let randomVal = Math.random() * totalWeight;
  for (let i = 0; i < prizes.length; i++) {
    const w = typeof prizes[i].weight === 'number' && prizes[i].weight > 0 ? prizes[i].weight : 1;
    if (randomVal < w) {
      return i;
    }
    randomVal -= w;
  }
  return prizes.length - 1;
}

/**
 * ຄິດໄລ່ລາງວັນທີ່ວົງລໍ້ຊີ້ຢູ່ ຕາມມຸມປັດຈຸບັນ
 * ຕົວຊີ້ຢູ່ເທິງສຸດ (Top Pointer: 270 deg ຫຼື 3*PI/2)
 */
function calculatePrizeFromAngle(angleRad, prizes = WHEEL_PRIZES) {
  if (isNaN(angleRad)) return { index: 0, prize: prizes[0] };
  const n = prizes.length;
  const sliceAngle = (2 * Math.PI) / n;
  const pointerAngle = (3 * Math.PI) / 2; // 270 ອົງສາ

  // ມຸມທຽບກັບລະບົບພິກັດຂອງວົງລໍ້
  let localAngle = (pointerAngle - angleRad) % (2 * Math.PI);
  if (localAngle < 0) {
    localAngle += 2 * Math.PI;
  }

  const index = Math.floor(localAngle / sliceAngle) % n;
  return { index, prize: prizes[index] };
}

/**
 * ຄິດໄລ່ມຸມ delta ເພື່ອໃຫ້ໝຸນໄປຕົກຢູ່ຊ່ອງທີ່ຕ້ອງການ
 * ຮອງຮັບທັງການໝຸນຮອບທຳອິດ (currentAngle=0) ແລະ ຮອບຕໍ່ໆໄປ (currentAngle > 0)
 */
function calculateTargetAngle(targetIndex, totalPrizes = WHEEL_PRIZES.length, minSpins = 8, currentAngle = 0) {
  const sliceAngle = (2 * Math.PI) / totalPrizes;
  const pointerAngle = (3 * Math.PI) / 2;
  
  // ສຸ່ມຕຳແໜ່ງຕົກໃຫ້ມີຄວາມຫຼາກຫຼາຍ ແລະ ລຸ້ນລະທຶກ (15% ຫາ 85% ຂອງຊ່ອງ) ບໍ່ໃຫ້ລົງແຕ່ກາງຢ່າງດຽວ
  const sliceFraction = 0.15 + Math.random() * 0.70;
  const targetSliceMid = (targetIndex + sliceFraction) * sliceAngle;

  // ຄິດໄລ່ delta ທີ່ຕ້ອງໝຸນຕື່ມຈາກ currentAngle ເພື່ອໃຫ້ (pointerAngle - finalAngle) % 2PI = targetSliceMid
  let deltaToLand = (pointerAngle - currentAngle - targetSliceMid) % (2 * Math.PI);
  if (deltaToLand < 0) {
    deltaToLand += 2 * Math.PI;
  }

  // ໝຸນແຮງ ແລະ ໄວ (8 ຫາ 10 ຮອບເຕັມ) ເພື່ອຄວາມຕື່ນເຕັ້ນ ແລະ ສົມຈິງ
  const extraSpins = minSpins + Math.floor(Math.random() * 3);
  return extraSpins * 2 * Math.PI + deltaToLand;
}

class LuckyWheel {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.prizes = options.prizes || WHEEL_PRIZES;
    this.currentAngle = 0;
    this.isSpinning = false;
    this.isAttractMode = false;
    this.attractSpeed = options.attractSpeed || 0.008;
    this._attractRafId = null;
    this._lastAttractTime = 0;
    this.onSpinComplete = options.onSpinComplete || null;
    this.onTick = options.onTick || null;
    this.lastTickIndex = -1;
    this.pointerBounce = 0;
    this.pointerBounceVelocity = 0;

    // Load images for slice thumbnails and center hub (safe in node and browser)
    this.prizeImages = {};
    this.cachedThumbnails = {};
    this.centerLogo = null;
    this.cachedCenterHub = null;

    if (typeof Image !== 'undefined') {
      const loadedImages = new Set();
      this.prizes.forEach(prize => {
        if (prize.image && !loadedImages.has(prize.id)) {
          loadedImages.add(prize.id);
          const img = new Image();
          img.onload = () => {
            this.cacheThumbnail(prize.id, img);
            if (!this.isSpinning && this.ctx) this.draw();
          };
          img.src = prize.image;
          this.prizeImages[prize.id] = img;
        }
      });

      this.centerLogo = new Image();
      this.centerLogo.onload = () => {
        this.cacheCenterLogo(this.centerLogo);
        if (!this.isSpinning && this.ctx) this.draw();
      };
      this.centerLogo.src = 'Pictures/3.jpg';
    }

    if (this.canvas) {
      this.setupCanvas();
      this.draw();
      this._resizeHandler = () => {
        if (!this.isSpinning) {
          this.setupCanvas();
          this.draw();
        }
      };
      window.addEventListener('resize', this._resizeHandler);
    }
  }

  updatePrizes(newPrizes) {
    this.prizes = newPrizes || (typeof WHEEL_PRIZES !== 'undefined' ? WHEEL_PRIZES : []);
    if (typeof Image !== 'undefined') {
      this.prizes.forEach(prize => {
        if (prize.image && !this.prizeImages[prize.id]) {
          const img = new Image();
          img.onload = () => {
            this.cacheThumbnail(prize.id, img);
            if (!this.isSpinning && this.ctx) this.draw();
          };
          img.src = prize.image;
          this.prizeImages[prize.id] = img;
        }
      });
    }
    if (!this.isSpinning && this.ctx) {
      this.draw();
    }
  }

  cacheThumbnail(prizeId, img, size = 64) {
    if (typeof document === 'undefined') return;
    try {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = size;
      offCanvas.height = size;
      const offCtx = offCanvas.getContext('2d');
      if (!offCtx) return;

      if (prizeId === 'voucher') {
        const nw = img.naturalWidth || 1774;
        const nh = img.naturalHeight || 887;
        let sx, sy, sw, sh;
        if (nw === 977 && nh === 450) {
          sx = 106; sy = 90; sw = 290; sh = 290;
        } else {
          sx = nw * 0.028;
          sy = nh * 0.158;
          sw = nw * 0.35;
          sh = nh * 0.70;
        }
        offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
      } else {
        const aspect = (img.naturalWidth && img.naturalHeight) ? (img.naturalWidth / img.naturalHeight) : 1;
        if (aspect > 1) {
          const dw = size * aspect;
          offCtx.drawImage(img, (size - dw) / 2, 0, dw, size);
        } else if (aspect < 1) {
          const dh = size / aspect;
          offCtx.drawImage(img, 0, (size - dh) / 2, size, dh);
        } else {
          offCtx.drawImage(img, 0, 0, size, size);
        }
      }
      this.cachedThumbnails[prizeId] = offCanvas;
    } catch (e) {
      // safe fallback if offscreen canvas fails
    }
  }

  cacheCenterLogo(img, size = 160) {
    if (typeof document === 'undefined') return;
    try {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = size;
      offCanvas.height = size;
      const offCtx = offCanvas.getContext('2d');
      if (!offCtx) return;
      offCtx.drawImage(img, 0, 0, size, size);
      this.cachedCenterHub = offCanvas;
    } catch (e) {
      // safe fallback if offscreen canvas fails
    }
  }

  setupCanvas(isFocusMode = null) {
    if (!this.canvas) return;
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
    const hasFocusClass = typeof document !== 'undefined' && document.body && document.body.classList && document.body.classList.contains('wheel-spin-focus');
    const inFocus = isFocusMode !== null ? isFocusMode : hasFocusClass;

    let size;
    if (inFocus) {
      const vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 800;
      const vh = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 800;
      // Guarantee perfect 1:1 square ratio based on shortest viewport dimension
      const maxFocus = Math.min(vw * 0.85, vh * 0.82, 760);
      size = Math.max(320, Math.round(maxFocus));
    } else {
      const parent = this.canvas.parentElement;
      const containerWidth = parent ? parent.clientWidth : 0;
      const maxWheelSize = 580;
      size = Math.max(300, Math.min(containerWidth || maxWheelSize, maxWheelSize));
    }

    this.canvas.width = size * dpr;
    this.canvas.height = size * dpr;
    if (this.canvas.style) {
      this.canvas.style.width = `${size}px`;
      this.canvas.style.height = `${size}px`;
      this.canvas.style.maxWidth = inFocus ? `${size}px` : '580px';
      this.canvas.style.maxHeight = inFocus ? `${size}px` : '580px';
      this.canvas.style.aspectRatio = '1 / 1';
    }
    if (this.ctx) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.scale(dpr, dpr);
    }
    this.displaySize = size;
  }

  draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const size = this.displaySize || 420;
    const scale = size / 440;
    const center = size / 2;
    const radius = center - 24 * scale;

    ctx.clearRect(0, 0, size, size);

    // 1. ແຕ້ມຂອບນອກຂອງວົງລໍ້ (Outer Royal Blue & Golden Rim with Bulbs)
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, radius + 14 * scale, 0, 2 * Math.PI);
    const rimGrad = ctx.createRadialGradient(center, center, radius, center, center, radius + 15 * scale);
    rimGrad.addColorStop(0, '#0F2D6B');
    rimGrad.addColorStop(0.3, '#1E40AF');
    rimGrad.addColorStop(0.7, '#FBBF24');
    rimGrad.addColorStop(1, '#B45309');
    ctx.fillStyle = rimGrad;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.restore();

    // 2. ແຕ້ມໄຟປະດັບຮອບຂອບ (Perimeter Glowing Bulbs: 2 ດວງຕໍ່ຊ່ອງ = 28 ດວງ ສຳລັບ 14 ຊ່ອງ)
    const bulbCount = this.prizes.length * 2;
    for (let b = 0; b < bulbCount; b++) {
      const bAngle = (b * 2 * Math.PI) / bulbCount;
      const bx = center + Math.cos(bAngle) * (radius + 7 * scale);
      const by = center + Math.sin(bAngle) * (radius + 7 * scale);
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(2.5, 3.5 * scale), 0, 2 * Math.PI);
      const isLit = (Math.floor(this.currentAngle * 5) + b) % 2 === 0;
      ctx.fillStyle = isLit ? '#FFFFFF' : '#FDE047';
      ctx.shadowColor = isLit ? '#60A5FA' : '#F59E0B';
      ctx.shadowBlur = isLit ? 8 : 4;
      ctx.fill();
      ctx.restore();
    }

    // 3. ແຕ້ມແຕ່ລະຊ່ອງລາງວັນ (15 Slices)
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(this.currentAngle);

    const n = this.prizes.length;
    const sliceAngle = (2 * Math.PI) / n;

    for (let i = 0; i < n; i++) {
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const prize = this.prizes[i];

      // Slice background
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();

      const sliceGrad = ctx.createRadialGradient(0, 0, 20 * scale, 0, 0, radius);
      sliceGrad.addColorStop(0, '#FFFFFF');
      sliceGrad.addColorStop(0.18, prize.color);
      sliceGrad.addColorStop(1, prize.color);
      ctx.fillStyle = sliceGrad;
      ctx.fill();

      // ຂອບເສັ້ນຂັ້ນລະຫວ່າງຊ່ອງ
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = Math.max(1.5, 2 * scale);
      ctx.stroke();

      // ແຕ້ມໝຸດໂລຫະປາຍຊ່ອງ (Pegs)
      const pegX = Math.cos(startAngle) * (radius - 5 * scale);
      const pegY = Math.sin(startAngle) * (radius - 5 * scale);
      ctx.save();
      ctx.beginPath();
      ctx.arc(pegX, pegY, Math.max(2, 3 * scale), 0, 2 * Math.PI);
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 3;
      ctx.fill();
      ctx.restore();

      // ແຕ້ມຂໍ້ຄວາມ ແລະ ໄອຄອນ/ຮູບພາບລາງວັນ
      ctx.save();
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const cached = this.cachedThumbnails ? this.cachedThumbnails[prize.id] : null;
      const img = this.prizeImages ? this.prizeImages[prize.id] : null;
      const hasImage = cached || (img && img.complete && img.naturalWidth > 0);

      if (hasImage) {
        const thumbRadius = Math.max(13, Math.round(16 * scale));
        const thumbX = radius - 24 * scale;
        const thumbY = 0;

        // Circular background behind image
        ctx.save();
        ctx.beginPath();
        ctx.arc(thumbX, thumbY, thumbRadius, 0, 2 * Math.PI);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 4;
        ctx.fill();

        // Clip and draw image
        ctx.beginPath();
        ctx.arc(thumbX, thumbY, thumbRadius - 1, 0, 2 * Math.PI);
        ctx.clip();

        const dSize = thumbRadius * 2;
        if (cached) {
          ctx.drawImage(cached, thumbX - thumbRadius, thumbY - thumbRadius, dSize, dSize);
        } else if (img) {
          if (prize.id === 'voucher') {
            const nw = img.naturalWidth || 1774;
            const nh = img.naturalHeight || 887;
            let sx, sy, sw, sh;
            if (nw === 977 && nh === 450) {
              sx = 106; sy = 90; sw = 290; sh = 290;
            } else {
              sx = nw * 0.028;
              sy = nh * 0.158;
              sw = nw * 0.35;
              sh = nh * 0.70;
            }
            ctx.drawImage(img, sx, sy, sw, sh, thumbX - thumbRadius, thumbY - thumbRadius, dSize, dSize);
          } else {
            const aspect = (img.naturalWidth && img.naturalHeight) ? (img.naturalWidth / img.naturalHeight) : 1;
            if (aspect > 1) {
              const dw = dSize * aspect;
              ctx.drawImage(img, thumbX - dw / 2, thumbY - thumbRadius, dw, dSize);
            } else if (aspect < 1) {
              const dh = dSize / aspect;
              ctx.drawImage(img, thumbX - thumbRadius, thumbY - dh / 2, dSize, dh);
            } else {
              ctx.drawImage(img, thumbX - thumbRadius, thumbY - thumbRadius, dSize, dSize);
            }
          }
        }
        ctx.restore();

        // Gold border around thumbnail
        ctx.save();
        ctx.beginPath();
        ctx.arc(thumbX, thumbY, thumbRadius, 0, 2 * Math.PI);
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = Math.max(1.5, 2 * scale);
        ctx.stroke();
        ctx.restore();
      } else {
        // Fallback to emoji icon
        const iconSize = Math.max(14, Math.round(18 * scale));
        ctx.font = `${iconSize}px sans-serif`;
        ctx.fillText(prize.icon, radius - 18 * scale, 0);
      }

      // ຊື່ລາງວັນ (Lao Font)
      ctx.fillStyle = prize.textColor || '#FFFFFF';
      const fontSize = Math.max(9.5, Math.round(11 * scale));
      ctx.font = `bold ${fontSize}px "Noto Sans Lao", "Phetsarath OT", sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.75)';
      ctx.shadowBlur = 4;
      ctx.fillText(prize.short || prize.name, radius - 45 * scale, 0);
      ctx.restore();
    }

    ctx.restore();

    // 4. ແຕ້ມປຸ່ມກາງວົງລໍ້ (Center Cap / Hub - LAP Branded with Pictures/3.jpg)
    const hubRadius = Math.max(30, Math.round(40 * scale));
    const cachedHub = this.cachedCenterHub;
    const hubReady = cachedHub || (this.centerLogo && this.centerLogo.complete && this.centerLogo.naturalWidth > 0);

    if (hubReady) {
      ctx.save();
      // Circular hub clip & shadow
      ctx.beginPath();
      ctx.arc(center, center, hubRadius, 0, 2 * Math.PI);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#F59E0B';
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, hubRadius - 1, 0, 2 * Math.PI);
      ctx.clip();
      if (cachedHub) {
        ctx.drawImage(cachedHub, center - hubRadius, center - hubRadius, hubRadius * 2, hubRadius * 2);
      } else {
        ctx.drawImage(this.centerLogo, center - hubRadius, center - hubRadius, hubRadius * 2, hubRadius * 2);
      }
      ctx.restore();

      // Rich golden safety yellow rim around logo hub
      ctx.beginPath();
      ctx.arc(center, center, hubRadius, 0, 2 * Math.PI);
      const goldRim = ctx.createLinearGradient(center - hubRadius, center - hubRadius, center + hubRadius, center + hubRadius);
      goldRim.addColorStop(0, '#FDE047');
      goldRim.addColorStop(0.3, '#F59E0B');
      goldRim.addColorStop(0.7, '#D97706');
      goldRim.addColorStop(1, '#92400E');
      ctx.strokeStyle = goldRim;
      ctx.lineWidth = Math.max(3.5, 4.5 * scale);
      ctx.stroke();

      // Inner subtle glow ring
      ctx.beginPath();
      ctx.arc(center, center, hubRadius - 3.5 * scale, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, hubRadius, 0, 2 * Math.PI);
      const centerGrad = ctx.createRadialGradient(center - 5, center - 5, 2, center, center, hubRadius);
      centerGrad.addColorStop(0, '#1E3A8A');
      centerGrad.addColorStop(0.7, '#0F172A');
      centerGrad.addColorStop(1, '#070D1E');
      ctx.fillStyle = centerGrad;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
      ctx.shadowBlur = 12;
      ctx.fill();

      // Gold border around hub
      ctx.lineWidth = Math.max(3, 4 * scale);
      const goldRim = ctx.createLinearGradient(center - hubRadius, center - hubRadius, center + hubRadius, center + hubRadius);
      goldRim.addColorStop(0, '#FDE047');
      goldRim.addColorStop(0.5, '#EAB308');
      goldRim.addColorStop(1, '#CA8A04');
      ctx.strokeStyle = goldRim;
      ctx.stroke();

      // LAP Acronym text
      const lapFontSize = Math.max(12, Math.round(15 * scale));
      ctx.font = `900 ${lapFontSize}px "Noto Sans Lao", "Phetsarath OT", sans-serif`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 3;
      ctx.fillText('LAP', center, center - 6 * scale);

      // SPIN subtext
      const spinFontSize = Math.max(8, Math.round(10 * scale));
      ctx.font = `800 ${spinFontSize}px "Noto Sans Lao", "Phetsarath OT", sans-serif`;
      ctx.fillStyle = '#FDE047';
      ctx.fillText('SPIN', center, center + 9 * scale);
      ctx.restore();
    }

    // 5. ແຕ້ມເຂັມຊີ້ (Top Pointer with red LAP accent)
    this.drawPointer(center, center - radius, scale);
  }

  drawPointer(centerX, targetY, scale = 1) {
    const ctx = this.ctx;
    ctx.save();

    // Pivot at the stationary top rivet pin for authentic mechanical hinging
    const pw = 14 * scale;
    const ph = 26 * scale;
    const rivetY = targetY - 4 * scale;

    ctx.translate(centerX, rivetY);
    ctx.rotate(this.pointerBounce);

    // Drop shadow behind pointer
    ctx.beginPath();
    ctx.moveTo(0, ph);
    ctx.lineTo(-pw * 0.85, -pw * 0.25);
    ctx.lineTo(pw * 0.85, -pw * 0.25);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = Math.round(6 * scale);
    ctx.fill();

    // Red pointer blade
    ctx.beginPath();
    ctx.moveTo(0, ph);
    ctx.lineTo(-pw * 0.85, -pw * 0.25);
    ctx.lineTo(pw * 0.85, -pw * 0.25);
    ctx.closePath();

    const ptrGrad = ctx.createLinearGradient(-pw, -pw * 0.25, pw, ph);
    ptrGrad.addColorStop(0, '#EF4444');
    ptrGrad.addColorStop(0.5, '#DC2626');
    ptrGrad.addColorStop(1, '#991B1B');
    ctx.fillStyle = ptrGrad;
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.fill();

    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    // Golden stationary center rivet with metallic sheen
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(3.5, 4.5 * scale), 0, 2 * Math.PI);
    const rivetGrad = ctx.createRadialGradient(-1, -1, 1, 0, 0, Math.max(3.5, 4.5 * scale));
    rivetGrad.addColorStop(0, '#FEF08A');
    rivetGrad.addColorStop(0.5, '#FBBF24');
    rivetGrad.addColorStop(1, '#B45309');
    ctx.fillStyle = rivetGrad;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();

    ctx.restore();
  }

  /**
   * ໂໝດໝຸນໂຊຂອງລາງວັນ (Attract / Showcase Mode)
   * ວົງລໍ້ຈະໝຸນໄປເລື້ອຍໆ ຢ່າງສະໝໍ່າສະເໝີ ແລະ ນຸ້ມນວນ ເພື່ອໂຊຂອງລາງວັນທັງໝົດ
   */
  startAttractMode(speed = 0.008) {
    if (this.isSpinning) return;
    this.isAttractMode = true;
    this.attractSpeed = speed;
    this._lastAttractTime = (typeof performance !== 'undefined' && performance.now) 
      ? performance.now() 
      : Date.now();

    if (typeof requestAnimationFrame === 'undefined') {
      return;
    }

    if (this._attractRafId) return;

    const loop = (now) => {
      if (!this.isAttractMode || this.isSpinning) {
        this._attractRafId = null;
        return;
      }

      const currentTime = now || ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());
      const rawDelta = currentTime - (this._lastAttractTime || currentTime);
      const deltaMs = (!rawDelta || isNaN(rawDelta) || rawDelta < 0) ? 16.67 : Math.min(rawDelta, 100);
      this._lastAttractTime = currentTime;

      const angularSpeed = this.attractSpeed * 60;
      this.currentAngle = ((this.currentAngle + angularSpeed * (deltaMs / 1000)) % (2 * Math.PI) + (2 * Math.PI)) % (2 * Math.PI);
      this.pointerBounce = 0;
      this.draw();

      this._attractRafId = requestAnimationFrame(loop);
    };

    this._attractRafId = requestAnimationFrame(loop);
  }

  stopAttractMode() {
    this.isAttractMode = false;
    if (this._attractRafId) {
      if (typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(this._attractRafId);
      }
      this._attractRafId = null;
    }
  }

  stepAttract(deltaMs = 16) {
    const safeDelta = (!deltaMs || isNaN(deltaMs) || deltaMs < 0) ? 16 : deltaMs;
    const angularSpeed = this.attractSpeed * 60;
    this.currentAngle = ((this.currentAngle + angularSpeed * (safeDelta / 1000)) % (2 * Math.PI) + (2 * Math.PI)) % (2 * Math.PI);
    this.pointerBounce = 0;
    if (this.ctx) this.draw();
    return this.currentAngle;
  }

  spin(targetIndex = null, durationMs = 4600) {
    if (this.isSpinning) return Promise.reject(new Error('Already spinning'));
    this.stopAttractMode();
    this.isSpinning = true;

    // ຖ້າບໍ່ໄດ້ລະບຸ targetIndex ໃຫ້ສຸ່ມຕາມນ້ຳໜັກຄວາມເປັນໄປໄດ້ (Weighted Random: 52%, 40%, 3%, 3%, 2%)
    const finalIndex = targetIndex !== null 
      ? targetIndex 
      : pickWeightedPrizeIndex(this.prizes);

    // ໝຸນແຮງ ແລະ ໄວ (8 ຫາ 10 ຮອບເຕັມ)
    const targetDelta = calculateTargetAngle(finalIndex, this.prizes.length, 8, this.currentAngle);
    const startAngle = this.currentAngle;
    const finalAngle = startAngle + targetDelta;
    const startTime = performance.now();

    return new Promise((resolve) => {
      const animate = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);

        // ຟີຊິກການໝຸນແບບທຳມະຊາດ (Smooth Mechanical Deceleration / Realistic Friction Curve)
        // ໝຸນແຮງໄວໃນຊ່ວງຕົ້ນ ແລະ ຄ່ອຍໆຜ່ອນຊ້າລົງຢ່າງຕໍ່ເນື່ອງເປັນທຳມະຊາດ ບໍ່ເຟກ ບໍ່ເລື້ອຍຊ້າຜິດປົກກະຕິ
        const easeOut = 1 - Math.pow(1 - progress, 2.2);
        this.currentAngle = startAngle + targetDelta * easeOut;

        // ຄິດໄລ່ການສັ່ນຂອງເຂັມ (Spring Damped Flapper) ແລະ ສຽງຕິກເກີເມື່ອໝຸດຜ່ານ
        const { index } = calculatePrizeFromAngle(this.currentAngle, this.prizes);
        if (index !== this.lastTickIndex) {
          this.lastTickIndex = index;
          // ເຂັມຖືກໝຸດດີດໄປຂ້າງໜ້າ ພ້ອມແຮງດີດສະປຣິງກັບຄືນ
          this.pointerBounce = -0.24;
          this.pointerBounceVelocity = 0.08;
          if (this.onTick) this.onTick();
        } else {
          // ແຮງສະປຣິງດີດກັບຄືນແບບທຳມະຊາດ (Damped Harmonic Spring Oscillation)
          if (Math.abs(this.pointerBounce) > 0.001 || Math.abs(this.pointerBounceVelocity) > 0.001) {
            this.pointerBounceVelocity += (-this.pointerBounce * 0.40);
            this.pointerBounceVelocity *= 0.70;
            this.pointerBounce += this.pointerBounceVelocity;
          } else {
            this.pointerBounce = 0;
            this.pointerBounceVelocity = 0;
          }
        }

        this.draw();

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          this.isSpinning = false;
          this.currentAngle = ((this.currentAngle % (2 * Math.PI)) + (2 * Math.PI)) % (2 * Math.PI);
          this.pointerBounce = 0;
          this.pointerBounceVelocity = 0;
          this.draw();

          const result = calculatePrizeFromAngle(this.currentAngle, this.prizes);
          if (this.onSpinComplete) {
            this.onSpinComplete(result.prize, result.index);
          }
          resolve(result);
        }
      };

      requestAnimationFrame(animate);
    });
  }

  destroy() {
    this.stopAttractMode();
    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler);
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    BASE_PRIZES,
    DEFAULT_PRIZE_DEFINITIONS,
    getStoredPrizes,
    saveStoredPrizes,
    resetStoredPrizes,
    buildWheelSlices,
    updateWheelPrizes,
    WHEEL_PRIZES,
    calculatePrizeFromAngle,
    calculateTargetAngle,
    pickWeightedPrizeIndex,
    LuckyWheel
  };
} else if (typeof window !== 'undefined') {
  window.BASE_PRIZES = BASE_PRIZES;
  window.DEFAULT_PRIZE_DEFINITIONS = DEFAULT_PRIZE_DEFINITIONS;
  window.getStoredPrizes = getStoredPrizes;
  window.saveStoredPrizes = saveStoredPrizes;
  window.resetStoredPrizes = resetStoredPrizes;
  window.buildWheelSlices = buildWheelSlices;
  window.updateWheelPrizes = updateWheelPrizes;
  window.WHEEL_PRIZES = WHEEL_PRIZES;
  window.calculatePrizeFromAngle = calculatePrizeFromAngle;
  window.calculateTargetAngle = calculateTargetAngle;
  window.pickWeightedPrizeIndex = pickWeightedPrizeIndex;
  window.LuckyWheel = LuckyWheel;
}
