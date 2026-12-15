// Procedural Web Audio API soundscape for LOVE UUUU MOMMMM
// Zero external audio assets required; warm luxury ambient pads, petal whooshes, sparkles, and finale swell.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.isMuted = false;
    this.isInitialized = false;
    this.ambientInterval = null;
    this.chordIndex = 0;
  }

  init() {
    if (this.isInitialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.72, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.ambientGain.connect(this.masterGain);

    this.isInitialized = true;
    this.startAmbientPad();
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.15);
  }

  toggleMute() {
    if (!this.isInitialized) {
      this.init();
    }
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  startAmbientPad() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.linearRampToValueAtTime(0.24, now + 2.5);

    // Dreamy luxury major 7th / add9 chord progression (Fmaj7 -> Cmaj7 -> Dm9 -> Bbmaj7)
    const chords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [146.83, 220.0, 261.63, 329.63], // Dm9
      [116.54, 174.61, 220.0, 293.66], // Bbmaj7
    ];

    const playChord = () => {
      if (!this.ctx || this.ctx.state === 'closed') return;
      const t = this.ctx.currentTime;
      const freqs = chords[this.chordIndex % chords.length];
      this.chordIndex += 1;

      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        // Subtle warm detune
        osc.detune.setValueAtTime((idx - 1.5) * 4, t);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(650, t);
        filter.frequency.linearRampToValueAtTime(1100, t + 2.5);
        filter.frequency.linearRampToValueAtTime(550, t + 5.5);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.065, t + 1.8);
        gain.gain.linearRampToValueAtTime(0.0001, t + 6.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ambientGain);

        osc.start(t);
        osc.stop(t + 6.4);
      });
    };

    playChord();
    this.ambientInterval = window.setInterval(playChord, 5400);
  }

  playSparkle(pitchOffset = 0) {
    if (!this.isInitialized) this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51];
    const count = 3;

    for (let i = 0; i < count; i++) {
      const freq = notes[(i + pitchOffset) % notes.length] * (i === 2 ? 1.5 : 1);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);

      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.045, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 1.1);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 1.2);
    }
  }

  playPetalWhoosh(duration = 1.6) {
    if (!this.isInitialized) this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.8, now);
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + duration * 0.45);
    filter.frequency.exponentialRampToValueAtTime(280, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + duration + 0.05);
  }

  playTransition(index = 0) {
    if (!this.isInitialized) this.init();
    if (!this.ctx || this.isMuted) return;

    this.playPetalWhoosh(1.2);
    this.playSparkle(index * 2);
  }

  playFinale() {
    if (!this.isInitialized) this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    // Warm rising golden arpeggio
    const finaleNotes = [261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 1046.5];
    finaleNotes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.14;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.06, start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.8);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 2.9);
    });
  }

  dispose() {
    if (this.ambientInterval) {
      clearInterval(this.ambientInterval);
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close();
    }
  }
}

export const soundEngine = new SoundEngine();
