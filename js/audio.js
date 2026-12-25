/**
 * ລະບົບສຽງເອັບເຟັກ (Sound Effects System via Web Audio API)
 * ໃຊ້ Web Audio API ສັງເຄາະສຽງແບບ Realtime ໂດຍບໍ່ຕ້ອງໂຫຼດໄຟລ໌ສຽງຈາກພາຍນອກ
 */

class SoundSystem {
  constructor() {
    this.audioCtx = null;
    this.muted = false;
    this.loadMuteState();
  }

  init() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  loadMuteState() {
    try {
      const saved = localStorage.getItem('lao_quiz_sound_muted');
      if (saved !== null) {
        this.muted = JSON.parse(saved);
      }
    } catch (e) {
      this.muted = false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopSpinMusic();
    }
    try {
      localStorage.setItem('lao_quiz_sound_muted', JSON.stringify(this.muted));
    } catch (e) {}
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }

  playClick() {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  }

  playQuestionStart() {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const notes = [440, 554.37, 659.25]; // A4, C#5, E5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + idx * 0.07;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  }

  playTimerTick(isUrgent = false) {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const freq = isUrgent ? 880 : 500;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    const dur = isUrgent ? 0.05 : 0.04;
    gain.gain.setValueAtTime(isUrgent ? 0.25 : 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  playTimeUp() {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(140, ctx.currentTime + 0.4);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  }

  playCorrect() {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + idx * 0.09;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0, startTime);
      gain.gain.linearRampToValueAtTime(0.25, startTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.45);
    });
  }

  playWrong() {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const notes = [293.66, 261.63, 220.00]; // D4, C4, A3
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + idx * 0.12;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.25);
    });
  }

  playWheelTick() {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(950, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.03);

    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.03);
  }

  playPrizeWin(isBig = true) {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const chord = isBig 
      ? [523.25, 659.25, 783.99, 1046.50, 1318.51] 
      : [440, 554.37, 659.25, 880];

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + idx * 0.08;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.7);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.7);
    });
  }

  playPrizeEmpty() {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    const ctx = this.audioCtx;
    const notes = [392.00, 329.63]; // G4, E4
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + idx * 0.15;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.35);
    });
  }

  /**
   * ເພງ & ສຽງເອັບເຟັກຕື່ນເຕັ້ນເວລາໜູນວົງລໍ້ (Exciting Suspense Wheel Spin Theme)
   * ສັງເຄາະສຽງດົນຕີແບບ Realtime ດ້ວຍ Web Audio API:
   * - ສຽງເບສ Suspense Drone & Heartbeat Kick
   * - ທຳນອງ Arpeggio ຕື່ນເຕັ້ນທີ່ໝຸນຜັນປ່ຽນຈັງຫວະຕາມການຜ່ອນຄວາມໄວຂອງວົງລໍ້
   * - ສຽງ Riser / Whoosh ລົມພັດສ້າງບັນຍາກາດລຸ້ນຮັບລາງວັນໃຫຍ່
   */
  startSpinMusic(durationMs = 4500) {
    if (this.muted) return;
    this.init();
    if (!this.audioCtx) return;

    this.stopSpinMusic();

    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const dur = durationMs / 1000;
    this._spinMusicActive = true;
    this._spinNodes = [];

    // Master Volume Gain for Spin Suspense Music
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.3, now + 0.12);
    masterGain.gain.setValueAtTime(0.3, now + Math.max(0, dur - 0.35));
    masterGain.gain.linearRampToValueAtTime(0.001, now + dur);
    masterGain.connect(ctx.destination);
    this._spinNodes.push(masterGain);

    // 1. Dramatic Bass Drone / Sub-harmonic Tension (A1, A2, E3)
    [55, 110, 164.81].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + dur);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, now);
      filter.frequency.linearRampToValueAtTime(420, now + dur * 0.75);

      gain.gain.setValueAtTime(0.24 / (i + 1), now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc.stop(now + dur);
      this._spinNodes.push(osc);
    });

    // 2. High-energy Suspense Arpeggio (Game Show / Mystery / Casino thrill)
    const arpeggioNotes = [
      220.00, // A3
      261.63, // C4
      329.63, // E4
      392.00, // G4
      440.00, // A4
      523.25, // C5
      659.25, // E5
      587.33  // D5
    ];

    const totalSteps = 38;
    let stepTime = now + 0.04;
    for (let s = 0; s < totalSteps; s++) {
      const progress = s / totalSteps;
      // Step duration stretches as the wheel eases to a stop (from 0.08s to 0.22s)
      const stepDuration = 0.08 + Math.pow(progress, 2.3) * 0.16;
      if (stepTime > now + dur) break;

      const noteFreq = arpeggioNotes[s % arpeggioNotes.length];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(noteFreq, stepTime);

      gain.gain.setValueAtTime(0.001, stepTime);
      gain.gain.linearRampToValueAtTime(0.18, stepTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, stepTime + stepDuration * 0.88);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(stepTime);
      osc.stop(stepTime + stepDuration);
      this._spinNodes.push(osc);

      // Thumping Heartbeat Kick on alternating beats
      if (s % 2 === 0) {
        const kickOsc = ctx.createOscillator();
        const kickGain = ctx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(115, stepTime);
        kickOsc.frequency.exponentialRampToValueAtTime(42, stepTime + 0.065);

        kickGain.gain.setValueAtTime(0.24, stepTime);
        kickGain.gain.exponentialRampToValueAtTime(0.001, stepTime + 0.075);

        kickOsc.connect(kickGain);
        kickGain.connect(masterGain);

        kickOsc.start(stepTime);
        kickOsc.stop(stepTime + 0.075);
        this._spinNodes.push(kickOsc);
      }

      stepTime += stepDuration;
    }

    // 3. Cinematic Whoosh / Atmospheric Riser
    try {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(750, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(1350, now + dur * 0.45);
      noiseFilter.frequency.exponentialRampToValueAtTime(320, now + dur);
      noiseFilter.Q.setValueAtTime(2.8, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.01, now);
      noiseGain.gain.linearRampToValueAtTime(0.08, now + 0.25);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      whiteNoise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);

      whiteNoise.start(now);
      whiteNoise.stop(now + dur);
      this._spinNodes.push(whiteNoise);
    } catch (e) {
      // Safe fallback if audio buffer creation fails
    }
  }

  stopSpinMusic() {
    this._spinMusicActive = false;
    if (this._spinNodes && this._spinNodes.length > 0) {
      this._spinNodes.forEach(node => {
        try {
          if (node.stop) node.stop();
          if (node.disconnect) node.disconnect();
        } catch (e) {}
      });
      this._spinNodes = [];
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SoundSystem };
} else if (typeof window !== 'undefined') {
  window.soundSystem = new SoundSystem();
}
