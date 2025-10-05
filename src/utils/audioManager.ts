import { Howl } from 'howler';

// Simple audio manager for game sounds
class AudioManager {
  private sounds: { [key: string]: Howl } = {};
  private isEnabled: boolean = true;

  constructor() {
    this.initializeSounds();
  }

  private initializeSounds() {
    // Create simple tone sounds using Web Audio API
    this.sounds = {
      move: this.createTone(200, 0.1, 'sine'),
      rotate: this.createTone(300, 0.1, 'sine'),
      drop: this.createTone(150, 0.2, 'sine'),
      lock: this.createTone(100, 0.3, 'square'),
      lineClear: this.createTone(400, 0.5, 'sine'),
      halfClear: this.createTone(250, 0.3, 'triangle'),
      levelUp: this.createTone(500, 0.8, 'sine'),
      gameOver: this.createTone(150, 1.0, 'sawtooth'),
    };
  }

  private createTone(frequency: number, duration: number, type: OscillatorType): Howl {
    // Create a simple tone using Web Audio API
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    return new Howl({
      src: [this.generateToneData(frequency, duration, type)],
      volume: 0.3,
    });
  }

  private generateToneData(frequency: number, duration: number, type: OscillatorType): string {
    // Generate a simple tone data URL
    const sampleRate = 44100;
    const length = sampleRate * duration;
    const buffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(buffer);
    
    // WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };
    
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + length * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, length * 2, true);
    
    // Generate tone data
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      let sample = 0;
      
      switch (type) {
        case 'sine':
          sample = Math.sin(2 * Math.PI * frequency * t);
          break;
        case 'square':
          sample = Math.sin(2 * Math.PI * frequency * t) > 0 ? 1 : -1;
          break;
        case 'triangle':
          sample = 2 * Math.abs(2 * (frequency * t - Math.floor(frequency * t + 0.5))) - 1;
          break;
        case 'sawtooth':
          sample = 2 * (frequency * t - Math.floor(frequency * t + 0.5));
          break;
      }
      
      // Apply envelope
      const envelope = Math.exp(-t * 3);
      sample *= envelope;
      
      view.setInt16(44 + i * 2, sample * 32767, true);
    }
    
    const blob = new Blob([buffer], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  }

  play(soundName: string) {
    if (this.isEnabled && this.sounds[soundName]) {
      this.sounds[soundName].play();
    }
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  isAudioEnabled(): boolean {
    return this.isEnabled;
  }
}

export const audioManager = new AudioManager();
