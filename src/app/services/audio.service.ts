import { Injectable, signal } from '@angular/core';
import {
  KaraokeLine,
  SINO_DE_BELEM_LYRICS,
  SINO_DE_BELEM_SYNTH_LYRICS,
} from '../models/natal.models';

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
  A5: 880.0,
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
  { freq: NOTE['A5'], startBeat: 120, beats: 1 },
  { freq: NOTE['G5'], startBeat: 121, beats: 1 },
  { freq: NOTE['F5'], startBeat: 122, beats: 1 },
  { freq: NOTE['D5'], startBeat: 123, beats: 1 },
  { freq: NOTE['C5'], startBeat: 124, beats: 4 },
];

@Injectable({ providedIn: 'root' })
export class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private scheduledTimers: number[] = [];
  private activeNodes: AudioScheduledSourceNode[] = [];
  private lyricInterval: number | null = null;
  private pendingMidnightAudioUrl: string | null | undefined = undefined;
  private wantsMidnightSong = false;

  readonly isUnlocked = signal(false);
  readonly isPlayingMidnightSong = signal(false);
  readonly audioBlockedByBrowser = signal(false);
  readonly currentLyricIndex = signal(0);
  readonly activeLyrics = signal<KaraokeLine[]>(SINO_DE_BELEM_LYRICS);
  readonly playbackProgress = signal(0);
  readonly isMuted = signal(false);

  constructor() {
    this.installAutoUnlockListeners();
  }

  /** Desbloqueia o áudio automaticamente no primeiro clique, toque ou tecla na TV */
  private installAutoUnlockListeners(): void {
    if (typeof window === 'undefined') return;
    const onUserGesture = () => {
      this.unlock(false).then((ok) => {
        if (ok && this.wantsMidnightSong && !this.isPlayingMidnightSong() && !this.isMuted()) {
          this.playSinoDeBelem(this.pendingMidnightAudioUrl);
        }
      });
    };
    window.addEventListener('pointerdown', onUserGesture, { passive: true });
    window.addEventListener('keydown', onUserGesture, { passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
        compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
        this.masterGain.connect(compressor);
        compressor.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.isUnlocked.set(true);
      this.audioBlockedByBrowser.set(false);
    }
    return this.ctx;
  }

  async unlock(playChime = true): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const running = ctx.state === 'running';
      this.isUnlocked.set(running);
      if (running) {
        this.audioBlockedByBrowser.set(false);
        if (playChime && !this.isMuted() && !this.wantsMidnightSong) {
          this.playBellNote(NOTE['C5'], 0.14, 0.25, 0);
          this.playBellNote(NOTE['E5'], 0.14, 0.25, 0.09);
          this.playBellNote(NOTE['G5'], 0.16, 0.35, 0.18);
        }
      }
      return running;
    } catch {
      return false;
    }
  }

  toggleMute(): void {
    const next = !this.isMuted();
    this.isMuted.set(next);
    if (this.customAudio) {
      this.customAudio.muted = next;
    }
    if (next) {
      this.stopMidnightSong(false);
    } else if (this.wantsMidnightSong) {
      this.playSinoDeBelem(this.pendingMidnightAudioUrl);
    }
  }

  /** Toca "Sino de Belém" (áudio customizado se houver, senão sintetizador de sinos natalinos) */
  async playSinoDeBelem(customAudioUrl?: string | null): Promise<void> {
    this.wantsMidnightSong = true;
    this.pendingMidnightAudioUrl = customAudioUrl;

    if (this.isMuted()) return;
    this.stopMidnightSong(false);
    this.currentLyricIndex.set(0);

    // 1. Tenta áudio customizado (MP3) se o Admin subiu um — sincronizado pelo currentTime real do áudio!
    if (customAudioUrl && customAudioUrl.trim().length > 0) {
      try {
        const audioEl = new Audio(customAudioUrl);
        audioEl.loop = true;
        audioEl.volume = 0.92;
        this.customAudio = audioEl;
        this.activeLyrics.set(SINO_DE_BELEM_LYRICS);

        await audioEl.play();
        this.isPlayingMidnightSong.set(true);
        this.audioBlockedByBrowser.set(false);
        this.isUnlocked.set(true);
        this.startKaraokeSyncFromAudio(audioEl, SINO_DE_BELEM_LYRICS);
        return;
      } catch (err: unknown) {
        const isNotAllowed =
          err instanceof DOMException && err.name === 'NotAllowedError';
        this.customAudio = null;
        if (isNotAllowed) {
          // Navegador bloqueou autoplay do MP3 antes do clique: aguarda clique sem cair no synth!
          this.isPlayingMidnightSong.set(false);
          this.audioBlockedByBrowser.set(true);
          this.activeLyrics.set(SINO_DE_BELEM_LYRICS);
          return;
        }
        // Outro erro (ex: URL indisponível): cai para o sintetizador nativo abaixo
      }
    }

    // 2. Tenta sintetizador nativo de sinos (Web Audio API)
    this.activeLyrics.set(SINO_DE_BELEM_SYNTH_LYRICS);
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Navegador bloqueou autoplay sem clique prévio
      }
    }

    // Verifica de verdade se o navegador liberou o áudio!
    if (ctx.state !== 'running') {
      this.isPlayingMidnightSong.set(false);
      this.audioBlockedByBrowser.set(true);
      return;
    }

    this.isUnlocked.set(true);
    this.audioBlockedByBrowser.set(false);
    this.isPlayingMidnightSong.set(true);
    this.startKaraokeSync(Date.now(), SINO_DE_BELEM_SYNTH_LYRICS);
    this.playSynthesizedSinoDeBelem(ctx);
  }

  private playSynthesizedSinoDeBelem(ctx: AudioContext): void {
    const bpm = 152;
    const secPerBeat = 60 / bpm;
    const totalBeats = 128;
    const loopDurationMs = totalBeats * secPerBeat * 1000;

    const schedulePass = () => {
      if (!this.isPlayingMidnightSong() || this.isMuted() || ctx.state !== 'running') return;
      const now = ctx.currentTime + 0.06;

      // Acordes de acompanhamento natalino caloroso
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
          this.schedulePadNote(ctx, f, now + chord.beat * secPerBeat, secPerBeat * 4, 0.08);
        }
      }

      // Melodia principal em timbre de sino cristalino forte e nítido
      for (const n of SINO_DE_BELEM_MELODY) {
        const startAt = now + n.startBeat * secPerBeat;
        const duration = n.beats * secPerBeat * 0.92;
        this.scheduleBellAt(ctx, n.freq, startAt, duration, 0.34);
      }

      // Loop suave enquanto estiver na tela de meia-noite
      const timer = window.setTimeout(() => {
        if (this.isPlayingMidnightSong() && !this.isMuted()) {
          this.startKaraokeSync(Date.now(), SINO_DE_BELEM_SYNTH_LYRICS);
          schedulePass();
        }
      }, loopDurationMs);
      this.scheduledTimers.push(timer);
    };

    schedulePass();
  }

  /** Sincroniza letra diretamente pelo currentTime real do elemento HTMLAudioElement (precisão exata!) */
  private startKaraokeSyncFromAudio(audioEl: HTMLAudioElement, lyrics: KaraokeLine[]): void {
    if (this.lyricInterval !== null) {
      window.clearInterval(this.lyricInterval);
    }
    this.currentLyricIndex.set(0);
    this.playbackProgress.set(0);

    const update = () => {
      const t = audioEl.currentTime || 0;
      const dur = audioEl.duration && isFinite(audioEl.duration) ? audioEl.duration : 153;
      this.playbackProgress.set(Math.min(100, Math.max(0, (t / dur) * 100)));

      let idx = 0;
      for (let i = 0; i < lyrics.length; i++) {
        if (t >= lyrics[i].timeSec) {
          idx = i;
        }
      }
      this.currentLyricIndex.set(idx);
    };

    audioEl.addEventListener('timeupdate', update);
    this.lyricInterval = window.setInterval(update, 100);
  }

  private startKaraokeSync(startTimeMs: number, lyrics: KaraokeLine[]): void {
    if (this.lyricInterval !== null) {
      window.clearInterval(this.lyricInterval);
    }
    this.currentLyricIndex.set(0);
    this.playbackProgress.set(0);
    this.lyricInterval = window.setInterval(() => {
      const elapsedSec = (Date.now() - startTimeMs) / 1000;
      this.playbackProgress.set(Math.min(100, (elapsedSec / 50.5) * 100));
      let idx = 0;
      for (let i = 0; i < lyrics.length; i++) {
        if (elapsedSec >= lyrics[i].timeSec) {
          idx = i;
        }
      }
      this.currentLyricIndex.set(idx);
    }, 120);
  }

  stopMidnightSong(clearIntent = true): void {
    if (clearIntent) {
      this.wantsMidnightSong = false;
      this.audioBlockedByBrowser.set(false);
    }
    this.isPlayingMidnightSong.set(false);
    for (const t of this.scheduledTimers) {
      window.clearTimeout(t);
    }
    this.scheduledTimers = [];
    for (const node of this.activeNodes) {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // já finalizado
      }
    }
    this.activeNodes = [];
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
    const dest = this.masterGain ?? ctx.destination;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.32, startTime);

    const osc3Gain = ctx.createGain();
    osc3Gain.gain.setValueAtTime(0.12, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(duration, 0.35) + 0.4);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    osc3.connect(osc3Gain);
    osc3Gain.connect(gain);
    gain.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    const stopAt = startTime + duration + 0.48;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);

    this.activeNodes.push(osc1, osc2, osc3);
  }

  private schedulePadNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    const dest = this.masterGain ?? ctx.destination;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.1);
    this.activeNodes.push(osc);
  }

  playBellNote(freq: number, volume = 0.18, duration = 0.3, delaySec = 0): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    this.scheduleBellAt(ctx, freq, ctx.currentTime + delaySec, duration, volume);
  }

  playJoinChime(): void {
    this.playBellNote(NOTE['E5'], 0.14, 0.25, 0);
    this.playBellNote(NOTE['G5'], 0.16, 0.35, 0.1);
  }

  playDuelBell(): void {
    this.playBellNote(NOTE['C5'], 0.18, 0.25, 0);
    this.playBellNote(NOTE['E5'], 0.18, 0.25, 0.12);
    this.playBellNote(NOTE['G5'], 0.22, 0.45, 0.24);
  }

  playCorrectChime(): void {
    this.playBellNote(NOTE['C5'], 0.16, 0.2, 0);
    this.playBellNote(NOTE['E5'], 0.16, 0.2, 0.09);
    this.playBellNote(NOTE['G5'], 0.18, 0.25, 0.18);
    this.playBellNote(NOTE['C5'] * 2, 0.22, 0.45, 0.27);
  }

  playWrongTone(): void {
    this.playBellNote(NOTE['D4'], 0.14, 0.25, 0);
    this.playBellNote(NOTE['C4'], 0.14, 0.35, 0.15);
  }

  playCountdownTick(urgent = false): void {
    this.playBellNote(urgent ? NOTE['G5'] : NOTE['C5'], urgent ? 0.16 : 0.09, 0.12, 0);
  }
}
