import { Injectable, signal } from '@angular/core';
import { SINO_DE_BELEM_LYRICS } from '../models/natal.models';

interface MelodyNote {
  freq: number;
  startBeat: number;
  beats: number;
}

const NOTE: Record<string, number> = {
  G3: 196.0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

// Melodia tradicional de "Sino de Belém" (Jingle Bells) — Refrão + Estrofe
const SINO_DE_BELEM_MELODY: MelodyNote[] = [
  // "Toca o sino, pequenino, sino de Belém"
  { freq: NOTE['E5'], startBeat: 0, beats: 1 },
  { freq: NOTE['E5'], startBeat: 1, beats: 1 },
  { freq: NOTE['E5'], startBeat: 2, beats: 2 },
  { freq: NOTE['E5'], startBeat: 4, beats: 1 },
  { freq: NOTE['E5'], startBeat: 5, beats: 1 },
  { freq: NOTE['E5'], startBeat: 6, beats: 2 },
  { freq: NOTE['E5'], startBeat: 8, beats: 1 },
  { freq: NOTE['G5'], startBeat: 9, beats: 1 },
  { freq: NOTE['C5'], startBeat: 10, beats: 1.5 },
  { freq: NOTE['D5'], startBeat: 11.5, beats: 0.5 },
  { freq: NOTE['E5'], startBeat: 12, beats: 4 },

  // "Já nasceu o Deus Menino para o nosso bem"
  { freq: NOTE['F5'], startBeat: 16, beats: 1 },
  { freq: NOTE['F5'], startBeat: 17, beats: 1 },
  { freq: NOTE['F5'], startBeat: 18, beats: 1.5 },
  { freq: NOTE['F5'], startBeat: 19.5, beats: 0.5 },
  { freq: NOTE['F5'], startBeat: 20, beats: 1 },
  { freq: NOTE['E5'], startBeat: 21, beats: 1 },
  { freq: NOTE['E5'], startBeat: 22, beats: 1 },
  { freq: NOTE['E5'], startBeat: 23, beats: 1 },
  { freq: NOTE['E5'], startBeat: 24, beats: 1 },
  { freq: NOTE['D5'], startBeat: 25, beats: 1 },
  { freq: NOTE['D5'], startBeat: 26, beats: 1 },
  { freq: NOTE['E5'], startBeat: 27, beats: 1 },
  { freq: NOTE['D5'], startBeat: 28, beats: 2 },
  { freq: NOTE['G5'], startBeat: 30, beats: 2 },

  // "Paz na Terra pede o sino alegre a cantar"
  { freq: NOTE['E5'], startBeat: 32, beats: 1 },
  { freq: NOTE['E5'], startBeat: 33, beats: 1 },
  { freq: NOTE['E5'], startBeat: 34, beats: 2 },
  { freq: NOTE['E5'], startBeat: 36, beats: 1 },
  { freq: NOTE['E5'], startBeat: 37, beats: 1 },
  { freq: NOTE['E5'], startBeat: 38, beats: 2 },
  { freq: NOTE['E5'], startBeat: 40, beats: 1 },
  { freq: NOTE['G5'], startBeat: 41, beats: 1 },
  { freq: NOTE['C5'], startBeat: 42, beats: 1.5 },
  { freq: NOTE['D5'], startBeat: 43.5, beats: 0.5 },
  { freq: NOTE['E5'], startBeat: 44, beats: 4 },

  // "Abençoe, Deus Menino, este nosso lar"
  { freq: NOTE['F5'], startBeat: 48, beats: 1 },
  { freq: NOTE['F5'], startBeat: 49, beats: 1 },
  { freq: NOTE['F5'], startBeat: 50, beats: 1.5 },
  { freq: NOTE['F5'], startBeat: 51.5, beats: 0.5 },
  { freq: NOTE['F5'], startBeat: 52, beats: 1 },
  { freq: NOTE['E5'], startBeat: 53, beats: 1 },
  { freq: NOTE['E5'], startBeat: 54, beats: 1 },
  { freq: NOTE['E5'], startBeat: 55, beats: 1 },
  { freq: NOTE['G5'], startBeat: 56, beats: 1 },
  { freq: NOTE['G5'], startBeat: 57, beats: 1 },
  { freq: NOTE['F5'], startBeat: 58, beats: 1 },
  { freq: NOTE['D5'], startBeat: 59, beats: 1 },
  { freq: NOTE['C5'], startBeat: 60, beats: 4 },

  // Estrofe: "Hoje a noite é bela, juntos eu e ela..."
  { freq: NOTE['G4'], startBeat: 64, beats: 1 },
  { freq: NOTE['E5'], startBeat: 65, beats: 1 },
  { freq: NOTE['D5'], startBeat: 66, beats: 1 },
  { freq: NOTE['C5'], startBeat: 67, beats: 1 },
  { freq: NOTE['G4'], startBeat: 68, beats: 3 },
  { freq: NOTE['G4'], startBeat: 71, beats: 1 },
  { freq: NOTE['G4'], startBeat: 72, beats: 1 },
  { freq: NOTE['E5'], startBeat: 73, beats: 1 },
  { freq: NOTE['D5'], startBeat: 74, beats: 1 },
  { freq: NOTE['C5'], startBeat: 75, beats: 1 },
  { freq: NOTE['A4'], startBeat: 76, beats: 4 },

  { freq: NOTE['A4'], startBeat: 80, beats: 1 },
  { freq: NOTE['F5'], startBeat: 81, beats: 1 },
  { freq: NOTE['E5'], startBeat: 82, beats: 1 },
  { freq: NOTE['D5'], startBeat: 83, beats: 1 },
  { freq: NOTE['B4'], startBeat: 84, beats: 4 },
  { freq: NOTE['G5'], startBeat: 88, beats: 1 },
  { freq: NOTE['G5'], startBeat: 89, beats: 1 },
  { freq: NOTE['F5'], startBeat: 90, beats: 1 },
  { freq: NOTE['D5'], startBeat: 91, beats: 1 },
  { freq: NOTE['E5'], startBeat: 92, beats: 4 },

  // "Ao soar o sino, sino pequenino, vai o Deus Menino nos abençoar!"
  { freq: NOTE['G4'], startBeat: 96, beats: 1 },
  { freq: NOTE['E5'], startBeat: 97, beats: 1 },
  { freq: NOTE['D5'], startBeat: 98, beats: 1 },
  { freq: NOTE['C5'], startBeat: 99, beats: 1 },
  { freq: NOTE['G4'], startBeat: 100, beats: 4 },
  { freq: NOTE['G4'], startBeat: 104, beats: 1 },
  { freq: NOTE['E5'], startBeat: 105, beats: 1 },
  { freq: NOTE['D5'], startBeat: 106, beats: 1 },
  { freq: NOTE['C5'], startBeat: 107, beats: 1 },
  { freq: NOTE['A4'], startBeat: 108, beats: 4 },
  { freq: NOTE['A4'], startBeat: 112, beats: 1 },
  { freq: NOTE['F5'], startBeat: 113, beats: 1 },
  { freq: NOTE['E5'], startBeat: 114, beats: 1 },
  { freq: NOTE['D5'], startBeat: 115, beats: 1 },
  { freq: NOTE['G5'], startBeat: 116, beats: 1 },
  { freq: NOTE['G5'], startBeat: 117, beats: 1 },
  { freq: NOTE['G5'], startBeat: 118, beats: 1 },
  { freq: NOTE['G5'], startBeat: 119, beats: 1 },
  { freq: NOTE['A4'] * 2, startBeat: 120, beats: 1 },
  { freq: NOTE['G5'], startBeat: 121, beats: 1 },
  { freq: NOTE['F5'], startBeat: 122, beats: 1 },
  { freq: NOTE['D5'], startBeat: 123, beats: 1 },
  { freq: NOTE['C5'], startBeat: 124, beats: 4 },
];

@Injectable({ providedIn: 'root' })
export class AudioService {
  private ctx: AudioContext | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private scheduledTimers: number[] = [];
  private lyricInterval: number | null = null;

  readonly isUnlocked = signal(false);
  readonly isPlayingMidnightSong = signal(false);
  readonly currentLyricIndex = signal(0);
  readonly isMuted = signal(false);

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.isUnlocked.set(true);
    }
    return this.ctx;
  }

  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    ctx.resume().then(() => {
      this.isUnlocked.set(true);
      this.playBellNote(NOTE['C5'], 0.08, 0.25);
      this.playBellNote(NOTE['E5'], 0.08, 0.25, 0.09);
      this.playBellNote(NOTE['G5'], 0.08, 0.35, 0.18);
    }).catch(() => {});
  }

  toggleMute(): void {
    const next = !this.isMuted();
    this.isMuted.set(next);
    if (this.customAudio) {
      this.customAudio.muted = next;
    }
    if (next) {
      this.stopMidnightSong();
    }
  }

  /** Toca "Sino de Belém" (áudio customizado se houver, senão sintetizador de sinos natalinos) */
  playSinoDeBelem(customAudioUrl?: string | null): void {
    if (this.isMuted()) return;
    this.stopMidnightSong();
    this.isPlayingMidnightSong.set(true);
    this.currentLyricIndex.set(0);

    const startTimeMs = Date.now();
    this.startKaraokeSync(startTimeMs);

    if (customAudioUrl && customAudioUrl.trim().length > 0) {
      this.customAudio = new Audio(customAudioUrl);
      this.customAudio.loop = true;
      this.customAudio.volume = 0.85;
      this.customAudio.play().catch(() => {
        // Fallback para sintetizador se o áudio externo falhar
        this.playSynthesizedSinoDeBelem();
      });
      return;
    }

    this.playSynthesizedSinoDeBelem();
  }

  private playSynthesizedSinoDeBelem(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bpm = 152;
    const secPerBeat = 60 / bpm;
    const totalBeats = 128;
    const loopDurationMs = totalBeats * secPerBeat * 1000;

    const schedulePass = () => {
      if (!this.isPlayingMidnightSong() || this.isMuted()) return;
      const now = ctx.currentTime + 0.05;

      // Acordes de acompanhamento suave
      const chords: Array<{ beat: number; freqs: number[] }> = [
        { beat: 0, freqs: [NOTE['C4'], NOTE['E4'], NOTE['G4']] },
        { beat: 8, freqs: [NOTE['C4'], NOTE['E4'], NOTE['G4']] },
        { beat: 16, freqs: [NOTE['F4'], NOTE['A4'], NOTE['C5']] },
        { beat: 20, freqs: [NOTE['C4'], NOTE['E4'], NOTE['G4']] },
        { beat: 24, freqs: [NOTE['D4'], NOTE['G4'], NOTE['B4']] },
        { beat: 28, freqs: [NOTE['G3'], NOTE['B4'], NOTE['D4']] },
        { beat: 32, freqs: [NOTE['C4'], NOTE['E4'], NOTE['G4']] },
        { beat: 48, freqs: [NOTE['F4'], NOTE['A4'], NOTE['C5']] },
        { beat: 52, freqs: [NOTE['C4'], NOTE['E4'], NOTE['G4']] },
        { beat: 56, freqs: [NOTE['G3'], NOTE['B4'], NOTE['D4']] },
        { beat: 60, freqs: [NOTE['C4'], NOTE['E4'], NOTE['G4']] },
        { beat: 64, freqs: [NOTE['C4'], NOTE['E4'], NOTE['G4']] },
        { beat: 76, freqs: [NOTE['F4'], NOTE['A4'], NOTE['C5']] },
        { beat: 84, freqs: [NOTE['G3'], NOTE['B4'], NOTE['D4']] },
        { beat: 92, freqs: [NOTE['C4'], NOTE['E4'], NOTE['G4']] },
        { beat: 108, freqs: [NOTE['F4'], NOTE['A4'], NOTE['C5']] },
        { beat: 116, freqs: [NOTE['G3'], NOTE['B4'], NOTE['D4']] },
        { beat: 124, freqs: [NOTE['C4'], NOTE['E4'], NOTE['G4']] },
      ];

      for (const chord of chords) {
        for (const f of chord.freqs) {
          this.schedulePadNote(ctx, f, now + chord.beat * secPerBeat, secPerBeat * 4, 0.04);
        }
      }

      // Melodia em timbre de sino cristalino
      for (const n of SINO_DE_BELEM_MELODY) {
        const startAt = now + n.startBeat * secPerBeat;
        const duration = n.beats * secPerBeat * 0.92;
        this.scheduleBellAt(ctx, n.freq, startAt, duration, 0.18);
      }

      // Loop suave enquanto estiver na tela de meia-noite
      const timer = window.setTimeout(() => {
        if (this.isPlayingMidnightSong() && !this.isMuted()) {
          this.startKaraokeSync(Date.now());
          schedulePass();
        }
      }, loopDurationMs);
      this.scheduledTimers.push(timer);
    };

    schedulePass();
  }

  private startKaraokeSync(startTimeMs: number): void {
    if (this.lyricInterval !== null) {
      window.clearInterval(this.lyricInterval);
    }
    this.currentLyricIndex.set(0);
    this.lyricInterval = window.setInterval(() => {
      const elapsedSec = (Date.now() - startTimeMs) / 1000;
      let idx = 0;
      for (let i = 0; i < SINO_DE_BELEM_LYRICS.length; i++) {
        if (elapsedSec >= SINO_DE_BELEM_LYRICS[i].timeSec) {
          idx = i;
        }
      }
      this.currentLyricIndex.set(idx);
    }, 200);
  }

  stopMidnightSong(): void {
    this.isPlayingMidnightSong.set(false);
    for (const t of this.scheduledTimers) {
      window.clearTimeout(t);
    }
    this.scheduledTimers = [];
    if (this.lyricInterval !== null) {
      window.clearInterval(this.lyricInterval);
      this.lyricInterval = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.currentTime = 0;
      this.customAudio = null;
    }
  }

  private scheduleBellAt(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.28, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(duration, 0.35) + 0.35);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.45);
    osc2.stop(startTime + duration + 0.45);
  }

  private schedulePadNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.1);
  }

  playBellNote(freq: number, volume = 0.14, duration = 0.3, delaySec = 0): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.scheduleBellAt(ctx, freq, ctx.currentTime + delaySec, duration, volume);
  }

  playJoinChime(): void {
    this.playBellNote(NOTE['E5'], 0.1, 0.25, 0);
    this.playBellNote(NOTE['G5'], 0.12, 0.35, 0.1);
  }

  playDuelBell(): void {
    this.playBellNote(NOTE['C5'], 0.15, 0.25, 0);
    this.playBellNote(NOTE['E5'], 0.15, 0.25, 0.12);
    this.playBellNote(NOTE['G5'], 0.18, 0.45, 0.24);
  }

  playCorrectChime(): void {
    this.playBellNote(NOTE['C5'], 0.14, 0.2, 0);
    this.playBellNote(NOTE['E5'], 0.14, 0.2, 0.09);
    this.playBellNote(NOTE['G5'], 0.16, 0.25, 0.18);
    this.playBellNote(NOTE['C5'] * 2, 0.18, 0.45, 0.27);
  }

  playWrongTone(): void {
    this.playBellNote(NOTE['D4'], 0.12, 0.25, 0);
    this.playBellNote(NOTE['C4'], 0.12, 0.35, 0.15);
  }

  playCountdownTick(urgent = false): void {
    this.playBellNote(urgent ? NOTE['G5'] : NOTE['C5'], urgent ? 0.12 : 0.06, 0.12, 0);
  }
}
