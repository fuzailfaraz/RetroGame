
class AudioManager {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  beep(freq = 440, duration = 0.1, type: OscillatorType = 'square') {
    try {
      this.init();
      if (!this.ctx) return;
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      // Audio context might be blocked
    }
  }

  playScore() {
    this.beep(880, 0.2, 'sine');
  }

  playMove() {
    this.beep(220, 0.05, 'triangle');
  }

  playGameOver() {
    this.beep(110, 0.5, 'sawtooth');
  }
}

export const audio = new AudioManager();
