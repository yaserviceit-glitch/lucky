/**
 * ລະບົບວາດວົງລໍ້ 50 ຊ່ອງ (LuckyWheelV2 - High-FPS Sprite-Cached Canvas Engine)
 * ວາດຊ່ອງທັງໝົດ, ຂອບໄຟ LED 32 ດວງ, ແລະ ໂລໂກ້ກາງລົງ Offscreen Sprite ຄັ້ງດຽວ
 * ແລ້ວນຳມາແປະ (drawImage) ດ້ວຍ GPU ເພື່ອໃຫ້ໝຸນລື່ນ 60fps ບໍ່ກະຕຸກ ບໍ່ຄ້າງ!
 */

const _wheelHelpers = (typeof require === 'function' && typeof module !== 'undefined' && module.exports)
  ? require('./wheel.js')
  : (typeof window !== 'undefined' ? window : {});

const _calcPrizeFromAngle = typeof _wheelHelpers.calculatePrizeFromAngle === 'function'
  ? _wheelHelpers.calculatePrizeFromAngle
  : (angle, prizes) => ({ index: 0, prize: (prizes && prizes[0]) || null });

const _calcTargetAngle = typeof _wheelHelpers.calculateTargetAngle === 'function'
  ? _wheelHelpers.calculateTargetAngle
  : (targetIndex, totalPrizes = 1, minSpins = 8) => minSpins * 2 * Math.PI;

function _hexToRgb(hex) {
  const clean = String(hex || '#1E3A8A').replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 30, g: 58, b: 138 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function _lightenHex(hex, factor = 0.28) {
  const { r, g, b } = _hexToRgb(hex);
  const lr = Math.min(255, Math.round(r + (255 - r) * factor));
  const lg = Math.min(255, Math.round(g + (255 - g) * factor));
  const lb = Math.min(255, Math.round(b + (255 - b) * factor));
  return `rgb(${lr}, ${lg}, ${lb})`;
}

class LuckyWheelV2 {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.prizes = Array.isArray(options.prizes) ? options.prizes : [];
    this.currentAngle = 0;
    this.isSpinning = false;
    this.isAttractMode = false;
    this.attractSpeed = typeof options.attractSpeed === 'number' ? options.attractSpeed : 0.005;
    this._attractRafId = null;
    this._lastAttractTime = 0;
    this.onSpinComplete = typeof options.onSpinComplete === 'function' ? options.onSpinComplete : null;
    this.onTick = typeof options.onTick === 'function' ? options.onTick : null;
    this.lastTickIndex = -1;
    this.pointerBounce = 0;
    this.pointerBounceVelocity = 0;

    this.displaySize = 500;
    this._dpr = 1;

    // Offscreen sprite caches (built only when prizes/size/logo/fonts change)
    this._wheelSprite = null;
    this._bezelSpriteEven = null;
    this._bezelSpriteOdd = null;
    this._hubSprite = null;

    this.centerLogo = null;
    this.cachedCenterHub = null;

    if (typeof Image !== 'undefined') {
      this.centerLogo = new Image();
      this.centerLogo.onload = () => {
        this.cacheCenterLogo(this.centerLogo);
        this._buildHubSprite();
        if (!this.isSpinning && this.ctx) this.draw();
      };
      this.centerLogo.src = 'Pictures/3.jpg';
    }

    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(() => {
        if (this.canvas) {
          this._rebuildSprites();
          if (!this.isSpinning && this.ctx) this.draw();
        }
      }).catch(() => {});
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
      if (typeof window !== 'undefined') {
        window.addEventListener('resize', this._resizeHandler);
      }
    }
  }

  _createOffscreenCanvas(pixelWidth, pixelHeight) {
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
      return null;
    }
    try {
      const c = document.createElement('canvas');
      if (!c) return null;
      c.width = pixelWidth;
      c.height = pixelHeight;
      const ctx = c.getContext ? c.getContext('2d') : null;
      if (!ctx) return null;
      return { canvas: c, ctx };
    } catch (e) {
      return null;
    }
  }

  hasCachedSprites() {
    return Boolean(this._wheelSprite && this._bezelSpriteEven && this._bezelSpriteOdd && this._hubSprite);
  }

  cacheCenterLogo(img, size = 160) {
    const off = this._createOffscreenCanvas(size, size);
    if (!off) return;
    try {
      off.ctx.drawImage(img, 0, 0, size, size);
      this.cachedCenterHub = off.canvas;
    } catch (e) {}
  }

  updatePrizes(newPrizes) {
    this.prizes = Array.isArray(newPrizes) ? newPrizes : [];
    this.lastTickIndex = -1;
    this._wheelSprite = null;
    this._hubSprite = null;
    this._buildWheelSprite();
    this._buildHubSprite();
    if (!this.isSpinning && this.ctx) {
      this.draw();
    }
  }

  setupCanvas(isFocusMode = null) {
    if (!this.canvas) return;
    // Cap DPR at 2 to prevent oversized GPU textures on 3x/4x screens
    const rawDpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
    const dpr = Math.min(Math.max(1, rawDpr), 2);
    const hasFocusClass = typeof document !== 'undefined' &&
      document.body &&
      document.body.classList &&
      document.body.classList.contains('wheel-spin-focus');
    const inFocus = isFocusMode !== null ? isFocusMode : hasFocusClass;

    let size;
    if (inFocus) {
      const vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 800;
      const vh = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 800;
      const maxFocus = Math.min(vw * 0.85, vh * 0.79, 760);
      size = Math.max(300, Math.round(maxFocus));
    } else {
      const parent = this.canvas.parentElement;
      const containerWidth = parent ? parent.clientWidth : 0;
      const maxWheelSize = 580;
      size = Math.max(300, Math.min(containerWidth || maxWheelSize, maxWheelSize));
    }

    const sizeChanged = this.displaySize !== size || this._dpr !== dpr;
    this._dpr = dpr;
    this.displaySize = size;

    this.canvas.width = Math.round(size * dpr);
    this.canvas.height = Math.round(size * dpr);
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

    if (sizeChanged || !this.hasCachedSprites()) {
      this._rebuildSprites();
    }
  }

  _getMetrics() {
    const size = this.displaySize || 500;
    const scale = size / 440;
    const center = size / 2;
    const radius = center - 24 * scale;
    const n = this.prizes.length;
    const hubRadius = Math.max(28, Math.round((n > 24 ? 32 : 38) * scale));
    return { size, scale, center, radius, n, hubRadius, dpr: this._dpr || 1 };
  }

  _truncateText(ctx, text, maxWidth) {
    if (!text) return '';
    if (maxWidth <= 0) return '';
    if (ctx.measureText(text).width <= maxWidth) return text;
    let out = text;
    while (out.length > 1 && ctx.measureText(out + '…').width > maxWidth) {
      out = out.slice(0, -1);
    }
    return out + '…';
  }

  _rebuildSprites() {
    this._buildBezelSprites();
    this._buildWheelSprite();
    this._buildHubSprite();
  }

  _buildBezelSprites() {
    const { size, scale, center, radius, dpr } = this._getMetrics();
    const px = Math.round(size * dpr);

    const buildOne = (phase) => {
      const off = this._createOffscreenCanvas(px, px);
      if (!off) return null;
      const ctx = off.ctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Outer gold & navy bezel
      ctx.beginPath();
      ctx.arc(center, center, radius + 15 * scale, 0, 2 * Math.PI);
      const rimGrad = ctx.createRadialGradient(center, center, radius, center, center, radius + 16 * scale);
      rimGrad.addColorStop(0, '#0B1D47');
      rimGrad.addColorStop(0.28, '#1E3A8A');
      rimGrad.addColorStop(0.68, '#FBBF24');
      rimGrad.addColorStop(0.92, '#D97706');
      rimGrad.addColorStop(1, '#78350F');
      ctx.fillStyle = rimGrad;
      ctx.fill();

      // Fixed 32 chase LED bulbs baked into bezel sprite
      const bulbCount = 32;
      const bulbRadius = Math.max(2.2, 3.2 * scale);
      for (let b = 0; b < bulbCount; b++) {
        const bAngle = (b * 2 * Math.PI) / bulbCount;
        const bx = center + Math.cos(bAngle) * (radius + 7.5 * scale);
        const by = center + Math.sin(bAngle) * (radius + 7.5 * scale);
        const isLit = (phase + b) % 2 === 0;

        // Soft halo circle instead of expensive shadowBlur
        ctx.beginPath();
        ctx.arc(bx, by, bulbRadius * 1.9, 0, 2 * Math.PI);
        ctx.fillStyle = isLit ? 'rgba(96, 165, 250, 0.35)' : 'rgba(245, 158, 11, 0.25)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(bx, by, bulbRadius, 0, 2 * Math.PI);
        ctx.fillStyle = isLit ? '#FFFFFF' : '#FDE047';
        ctx.fill();
      }
      return off.canvas;
    };

    this._bezelSpriteEven = buildOne(0);
    this._bezelSpriteOdd = buildOne(1);
  }

  _buildWheelSprite() {
    const { size, scale, center, radius, n, hubRadius, dpr } = this._getMetrics();
    const px = Math.round(size * dpr);
    const off = this._createOffscreenCanvas(px, px);
    if (!off) {
      this._wheelSprite = null;
      return;
    }

    const ctx = off.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (n === 0) {
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, 2 * Math.PI);
      const doneGrad = ctx.createRadialGradient(center, center, 10, center, center, radius);
      doneGrad.addColorStop(0, '#1E3A8A');
      doneGrad.addColorStop(0.65, '#0F172A');
      doneGrad.addColorStop(1, '#78350F');
      ctx.fillStyle = doneGrad;
      ctx.fill();
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 3 * scale;
      ctx.stroke();

      ctx.fillStyle = '#FDE047';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.max(15, Math.round(18 * scale))}px "Noto Sans Lao", "Phetsarath OT", sans-serif`;
      ctx.fillText('🎉 ແຈກຄົບທຸກຊ່ອງແລ້ວ!', center, center - 8 * scale);
      ctx.font = `600 ${Math.max(11, Math.round(12 * scale))}px "Noto Sans Lao", "Phetsarath OT", sans-serif`;
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('ກົດ "ຄືນທຸກຊ່ອງ" ເພື່ອຫຼິ້ນໃໝ່', center, center + 18 * scale);

      this._wheelSprite = off.canvas;
      return;
    }

    ctx.save();
    ctx.translate(center, center);

    const sliceAngle = (2 * Math.PI) / n;
    const isDense = n > 24;
    const dividerWidth = Math.max(0.7, (isDense ? 1.0 : 1.8) * scale);
    const pegRadius = Math.max(1.4, (isDense ? 1.8 : 2.8) * scale);

    const arcThickness = radius * sliceAngle;
    const rawFontSize = Math.max(8, Math.min(14, arcThickness * 0.42));
    const labelFontSize = Math.max(7.2, rawFontSize * Math.min(1.18, Math.max(0.88, scale * 0.92)));
    const emojiFontSize = isDense
      ? Math.max(8.5, Math.min(13, arcThickness * 0.48))
      : Math.max(12, Math.min(19, 15 * scale));

    const emojiX = radius - (isDense ? 13 : 19) * scale;
    const labelEndX = emojiX - (isDense ? 10 : 14) * scale;
    const labelStartX = hubRadius + 9 * scale;
    const maxLabelWidth = Math.max(20, labelEndX - labelStartX);

    for (let i = 0; i < n; i++) {
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const slice = this.prizes[i];
      const isCash = slice.category === 'cash' || slice.type === 'cash';
      const baseColor = slice.color || (isCash ? '#F59E0B' : '#1E3A8A');

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();

      const sliceGrad = ctx.createRadialGradient(0, 0, hubRadius * 0.5, 0, 0, radius);
      if (isCash) {
        sliceGrad.addColorStop(0, '#FEF08A');
        sliceGrad.addColorStop(0.45, '#F59E0B');
        sliceGrad.addColorStop(1, '#D97706');
      } else {
        sliceGrad.addColorStop(0, _lightenHex(baseColor, 0.34));
        sliceGrad.addColorStop(0.55, baseColor);
        sliceGrad.addColorStop(1, baseColor);
      }
      ctx.fillStyle = sliceGrad;
      ctx.fill();

      if (n > 1) {
        ctx.strokeStyle = isCash ? 'rgba(255, 251, 235, 0.95)' : 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = dividerWidth;
        ctx.stroke();

        const pegX = Math.cos(startAngle) * (radius - 3.5 * scale);
        const pegY = Math.sin(startAngle) * (radius - 3.5 * scale);
        ctx.beginPath();
        ctx.arc(pegX, pegY, pegRadius, 0, 2 * Math.PI);
        ctx.fillStyle = isCash ? '#FEF08A' : '#FFFFFF';
        ctx.fill();
      }

      ctx.save();
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textBaseline = 'middle';

      // Emoji near rim
      ctx.textAlign = 'center';
      ctx.font = `${emojiFontSize}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.fillText(slice.icon || (isCash ? '💰' : '🎉'), emojiX, 0);

      // Text radially inward, baked ONCE into sprite
      ctx.textAlign = 'right';
      const weightCss = isCash ? '900' : '700';
      ctx.font = `${weightCss} ${labelFontSize}px "Noto Sans Lao", "Phetsarath OT", sans-serif`;
      ctx.fillStyle = isCash ? '#1C1917' : (slice.textColor || '#FFFFFF');

      const rawText = String(slice.short || slice.name || '');
      const displayText = this._truncateText(ctx, rawText, maxLabelWidth);
      ctx.fillText(displayText, labelEndX, 0);
      ctx.restore();
    }

    ctx.restore();
    this._wheelSprite = off.canvas;
  }

  _buildHubSprite() {
    const { size, scale, center, hubRadius, dpr } = this._getMetrics();
    const px = Math.round(size * dpr);
    const off = this._createOffscreenCanvas(px, px);
    if (!off) {
      this._hubSprite = null;
      return;
    }

    const ctx = off.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Subtle dark backing ring instead of runtime shadowBlur
    ctx.beginPath();
    ctx.arc(center, center, hubRadius + 4 * scale, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fill();

    const cachedHub = this.cachedCenterHub;
    const hubReady = cachedHub || (this.centerLogo && this.centerLogo.complete && this.centerLogo.naturalWidth > 0);

    if (hubReady) {
      ctx.beginPath();
      ctx.arc(center, center, hubRadius, 0, 2 * Math.PI);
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

      ctx.beginPath();
      ctx.arc(center, center, hubRadius, 0, 2 * Math.PI);
      const goldRim = ctx.createLinearGradient(center - hubRadius, center - hubRadius, center + hubRadius, center + hubRadius);
      goldRim.addColorStop(0, '#FEF08A');
      goldRim.addColorStop(0.35, '#F59E0B');
      goldRim.addColorStop(0.75, '#D97706');
      goldRim.addColorStop(1, '#92400E');
      ctx.strokeStyle = goldRim;
      ctx.lineWidth = Math.max(3, 4 * scale);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(center, center, hubRadius, 0, 2 * Math.PI);
      const centerGrad = ctx.createRadialGradient(center - 4, center - 4, 2, center, center, hubRadius);
      centerGrad.addColorStop(0, '#1E3A8A');
      centerGrad.addColorStop(1, '#0F172A');
      ctx.fillStyle = centerGrad;
      ctx.fill();
      ctx.lineWidth = Math.max(3, 4 * scale);
      ctx.strokeStyle = '#FBBF24';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.max(11, Math.round(13 * scale))}px "Noto Sans Lao", "Phetsarath OT", sans-serif`;
      ctx.fillText('LAP', center, center - 5 * scale);
      ctx.fillStyle = '#FDE047';
      ctx.font = `700 ${Math.max(8, Math.round(9 * scale))}px "Noto Sans Lao", "Phetsarath OT", sans-serif`;
      ctx.fillText('ໝຸນ', center, center + 8 * scale);
    }

    this._hubSprite = off.canvas;
  }

  /**
   * Fast per-frame draw: ONLY 3 GPU drawImage blits + 1 lightweight pointer triangle
   */
  draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const { size, scale, center, radius, n } = this._getMetrics();

    ctx.clearRect(0, 0, size, size);

    if (this._bezelSpriteEven && this._bezelSpriteOdd && this._wheelSprite) {
      // 1. Alternating chase-LED bezel blit
      const phase = Math.floor(this.currentAngle * 4) & 1;
      const bezel = phase === 0 ? this._bezelSpriteEven : this._bezelSpriteOdd;
      ctx.drawImage(bezel, 0, 0, size, size);

      // 2. Rotated wheel disc sprite blit
      if (n > 0) {
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(this.currentAngle);
        ctx.drawImage(this._wheelSprite, -center, -center, size, size);
        ctx.restore();

        // 3. Static center hub blit
        if (this._hubSprite) {
          ctx.drawImage(this._hubSprite, 0, 0, size, size);
        }
      } else {
        ctx.drawImage(this._wheelSprite, 0, 0, size, size);
      }

      // 4. Lightweight hinged top pointer
      this.drawPointer(center, center - radius, scale);
      return;
    }

    // Safe fallback if offscreen canvas is unavailable
    this._rebuildSprites();
    this.drawPointer(center, center - radius, scale);
  }

  drawPointer(centerX, targetY, scale = 1) {
    const ctx = this.ctx;
    ctx.save();

    const pw = 14 * scale;
    const ph = 26 * scale;
    const rivetY = targetY - 4 * scale;

    ctx.translate(centerX, rivetY);
    ctx.rotate(this.pointerBounce);

    // Lightweight offset shadow triangle (zero shadowBlur cost)
    ctx.beginPath();
    ctx.moveTo(0, ph + 3 * scale);
    ctx.lineTo(-pw * 0.85, -pw * 0.15);
    ctx.lineTo(pw * 0.85, -pw * 0.15);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fill();

    // Pointer blade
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
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.strokeStyle = '#FEF08A';
    ctx.stroke();

    // Top rivet pin
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(3.5, 4.5 * scale), 0, 2 * Math.PI);
    ctx.fillStyle = '#FBBF24';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();

    ctx.restore();
  }

  startAttractMode(speed = 0.005) {
    if (this.isSpinning || this.prizes.length === 0) return;
    this.isAttractMode = true;
    this.attractSpeed = speed;
    this._lastAttractTime = (typeof performance !== 'undefined' && performance.now)
      ? performance.now()
      : Date.now();

    if (typeof requestAnimationFrame === 'undefined') return;
    if (this._attractRafId) return;

    const loop = (now) => {
      if (!this.isAttractMode || this.isSpinning) {
        this._attractRafId = null;
        return;
      }

      const currentTime = now || ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());
      const rawDelta = currentTime - (this._lastAttractTime || currentTime);
      const deltaMs = (!rawDelta || Number.isNaN(rawDelta) || rawDelta < 0) ? 16.67 : Math.min(rawDelta, 100);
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
    const safeDelta = (!deltaMs || Number.isNaN(deltaMs) || deltaMs < 0) ? 16 : deltaMs;
    const angularSpeed = this.attractSpeed * 60;
    this.currentAngle = ((this.currentAngle + angularSpeed * (safeDelta / 1000)) % (2 * Math.PI) + (2 * Math.PI)) % (2 * Math.PI);
    this.pointerBounce = 0;
    if (this.ctx) this.draw();
    return this.currentAngle;
  }

  spin(targetIndex = null, durationMs = 5400) {
    if (this.isSpinning) return Promise.reject(new Error('Already spinning'));
    if (this.prizes.length === 0) return Promise.reject(new Error('No active slices'));

    this.stopAttractMode();
    this.isSpinning = true;

    const finalIndex = (targetIndex !== null && targetIndex >= 0 && targetIndex < this.prizes.length)
      ? targetIndex
      : Math.floor(Math.random() * this.prizes.length);

    const targetDelta = _calcTargetAngle(finalIndex, this.prizes.length, 8, this.currentAngle);
    const startAngle = this.currentAngle;
    const startTime = (typeof performance !== 'undefined' && performance.now)
      ? performance.now()
      : Date.now();

    return new Promise((resolve) => {
      const animate = (now) => {
        const currentNow = now || ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());
        const elapsed = currentNow - startTime;
        const progress = Math.max(0, Math.min(elapsed / durationMs, 1));

        // Smooth mechanical deceleration
        const easeOut = 1 - Math.pow(1 - progress, 2.5);
        this.currentAngle = startAngle + targetDelta * easeOut;

        const { index, prize } = _calcPrizeFromAngle(this.currentAngle, this.prizes);
        if (index !== this.lastTickIndex) {
          this.lastTickIndex = index;
          this.pointerBounce = -0.22;
          this.pointerBounceVelocity = 0.08;
          if (this.onTick) this.onTick(prize, index);
        } else {
          if (Math.abs(this.pointerBounce) > 0.001 || Math.abs(this.pointerBounceVelocity) > 0.001) {
            this.pointerBounceVelocity += (-this.pointerBounce * 0.42);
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

          const result = _calcPrizeFromAngle(this.currentAngle, this.prizes);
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
    if (this._resizeHandler && typeof window !== 'undefined') {
      window.removeEventListener('resize', this._resizeHandler);
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LuckyWheelV2 };
} else if (typeof window !== 'undefined') {
  window.LuckyWheelV2 = LuckyWheelV2;
}
