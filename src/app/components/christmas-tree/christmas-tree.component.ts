import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, signal } from '@angular/core';
import { Participant } from '../../models/natal.models';

@Component({
  selector: 'app-christmas-tree',
  standalone: true,
  template: `
    <div class="relative w-full max-w-[460px] mx-auto select-none">
      <!-- Halo de luz quando a Estrela de Belém está acesa -->
      @if (starLit) {
        <div
          class="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full opacity-55 blur-3xl transition-all duration-700"
          style="background: radial-gradient(circle, rgba(255,228,128,0.85) 0%, rgba(212,175,55,0.25) 55%, transparent 75%);"
        ></div>
      }

      <!-- Container da Árvore (Proporção fixa para as bolinhas ficarem alinhadas) -->
      <div class="relative w-full aspect-[4/4.6]">
        <!-- Estrela de Belém Clicável no Topo -->
        <button
          type="button"
          (click)="starClick.emit()"
          title="Estrela de Belém"
          class="absolute left-1/2 top-[2.5%] -translate-x-1/2 z-20 cursor-pointer transition-transform hover:scale-110 focus:outline-none"
          [class.animate-star-lit]="starLit"
        >
          <svg class="w-16 h-16 md:w-20 md:h-20" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="starGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" [attr.stop-color]="starLit ? '#FFFDF7' : '#D4AF37'" />
                <stop offset="50%" [attr.stop-color]="starLit ? '#FDE047' : '#A68627'" />
                <stop offset="100%" [attr.stop-color]="starLit ? '#D4AF37' : '#6B5314'" />
              </linearGradient>
            </defs>
            <polygon
              points="50,4 61,35 94,35 67,55 77,88 50,68 23,88 33,55 6,35 39,35"
              fill="url(#starGrad)"
              stroke="#FFFDF7"
              [attr.stroke-opacity]="starLit ? 0.95 : 0.35"
              stroke-width="2"
            />
          </svg>
        </button>

        <!-- SVG da Árvore Natalina -->
        <svg class="w-full h-full drop-shadow-[0_24px_35px_rgba(0,0,0,0.55)]" viewBox="0 0 400 460">
          <defs>
            <linearGradient id="treeLayer1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#14634A" />
              <stop offset="60%" stop-color="#0B3D2E" />
              <stop offset="100%" stop-color="#06231A" />
            </linearGradient>
            <linearGradient id="treeLayer2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#125943" />
              <stop offset="65%" stop-color="#093427" />
              <stop offset="100%" stop-color="#051D15" />
            </linearGradient>
            <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#4A2511" />
              <stop offset="50%" stop-color="#6B381B" />
              <stop offset="100%" stop-color="#3B1D0D" />
            </linearGradient>
          </defs>

          <!-- Sombra no chão -->
          <ellipse cx="200" cy="436" rx="135" ry="14" fill="rgba(0,0,0,0.45)" />

          <!-- Tronco -->
          <rect x="176" y="384" width="48" height="52" rx="6" fill="url(#trunkGrad)" />

          <!-- Camada Inferior -->
          <path
            d="M200 220 L48 394 Q200 412 352 394 Z"
            fill="url(#treeLayer2)"
            stroke="rgba(212,175,55,0.22)"
            stroke-width="1.5"
          />
          <!-- Camada Média-Inferior -->
          <path
            d="M200 150 L72 318 Q200 336 328 318 Z"
            fill="url(#treeLayer1)"
            stroke="rgba(212,175,55,0.24)"
            stroke-width="1.5"
          />
          <!-- Camada Média-Superior -->
          <path
            d="M200 94 L100 236 Q200 252 300 236 Z"
            fill="url(#treeLayer2)"
            stroke="rgba(212,175,55,0.26)"
            stroke-width="1.5"
          />
          <!-- Topo -->
          <path
            d="M200 54 L132 162 Q200 176 268 162 Z"
            fill="url(#treeLayer1)"
            stroke="rgba(212,175,55,0.3)"
            stroke-width="1.5"
          />

          <!-- Guirlandas douradas curvas -->
          <path d="M145 148 Q200 178 255 148" fill="none" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="2.5" stroke-dasharray="6 5" />
          <path d="M112 224 Q200 264 288 224" fill="none" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="2.5" stroke-dasharray="6 5" />
          <path d="M84 304 Q200 350 316 304" fill="none" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="2.5" stroke-dasharray="6 5" />
          <path d="M62 380 Q200 422 338 380" fill="none" stroke="#D4AF37" stroke-opacity="0.45" stroke-width="2.5" stroke-dasharray="6 5" />

          <!-- Mini luzinhas piscando na árvore -->
          @for (light of treeLights; track $index) {
            <circle
              [attr.cx]="light.x"
              [attr.cy]="light.y"
              r="3.2"
              [attr.fill]="light.color"
              class="animate-twinkle"
              [style.--duration]="light.duration + 's'"
              [style.--delay]="light.delay + 's'"
            />
          }

          <!-- Presentes na base -->
          <g transform="translate(88, 396)">
            <rect width="38" height="34" rx="4" fill="#991B1B" stroke="#D4AF37" stroke-width="1.5" />
            <rect x="16" width="6" height="34" fill="#D4AF37" />
            <rect y="14" width="38" height="6" fill="#D4AF37" />
          </g>
          <g transform="translate(268, 400)">
            <rect width="44" height="30" rx="4" fill="#0B3D2E" stroke="#D4AF37" stroke-width="1.5" />
            <rect x="19" width="6" height="30" fill="#D4AF37" />
            <rect y="12" width="44" height="5" fill="#D4AF37" />
          </g>
          <g transform="translate(132, 408)">
            <rect width="30" height="24" rx="3" fill="#D4AF37" stroke="#FFFDF7" stroke-width="1" />
            <rect x="13" width="4" height="24" fill="#991B1B" />
          </g>
        </svg>

        <!-- Enfeites / Bolinhas Interativas de cada Participante -->
        @for (p of participants; track p.id) {
          <button
            type="button"
            (click)="selectParticipant(p)"
            [style.left.%]="p.ornament_x"
            [style.top.%]="p.ornament_y"
            [attr.title]="p.name + (p.wish ? ': ' + p.wish : '')"
            class="absolute -translate-x-1/2 -translate-y-1/2 z-10 group cursor-pointer focus:outline-none transition-all duration-300"
            [class.scale-125]="selected()?.id === p.id"
            [class.z-30]="selected()?.id === p.id"
          >
            <div
              class="w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center text-lg md:text-xl border-2 border-[#FFFDF7]/75 shadow-lg transition-transform group-hover:scale-125"
              [style.background]="'radial-gradient(circle at 30% 30%, #FFFDF7 0%, ' + p.ornament_color + ' 45%, #0F172A 120%)'"
              [style.box-shadow]="'0 0 16px ' + p.ornament_color + '99'"
            >
              <span class="drop-shadow">{{ p.avatar }}</span>
            </div>
            <span
              class="mt-0.5 block px-1.5 py-0.5 rounded-full bg-[#0F172A]/85 border border-[#D4AF37]/40 text-[10px] font-semibold text-[#FFFDF7] whitespace-nowrap max-w-[84px] truncate mx-auto shadow"
            >
              {{ p.name }}
            </span>
          </button>
        }
      </div>

      <!-- Cartão de Destaque do Enfeite / Desejo Selecionado -->
      @if (selected(); as active) {
        <div class="mt-2 glass-gold rounded-2xl px-4 py-3 text-center animate-pop-in">
          <div class="flex items-center justify-center gap-2">
            <span class="text-2xl">{{ active.avatar }}</span>
            <span class="font-bold text-[#FFFDF7]">{{ active.name }}</span>
            @if (active.team) {
              <span
                class="text-[11px] font-bold px-2 py-0.5 rounded-full"
                [class.bg-amber-500/25]="active.team === 'A'"
                [class.text-amber-300]="active.team === 'A'"
                [class.bg-rose-500/25]="active.team === 'B'"
                [class.text-rose-200]="active.team === 'B'"
              >
                Equipe {{ active.team }}
              </span>
            }
          </div>
          <p class="mt-1 text-sm text-[#FFFDF7]/90 italic">
            @if (active.wish) {
              “{{ active.wish }}”
            } @else {
              ✨ Pendurou seu enfeite na Árvore do Natal Conecta!
            }
          </p>
        </div>
      } @else {
        <p class="mt-2 text-center text-xs text-[#FFFDF7]/65">
          🎄 Cada participante conectado acende um enfeite personalizado na árvore!
        </p>
      }
    </div>
  `,
})
export class ChristmasTreeComponent implements OnInit, OnDestroy {
  @Input() participants: Participant[] = [];
  @Input() starLit = false;
  @Input() autoSpotlight = true;
  @Output() starClick = new EventEmitter<void>();

  readonly selected = signal<Participant | null>(null);
  private spotlightTimer: number | null = null;
  private spotlightIdx = 0;

  readonly treeLights = [
    { x: 180, y: 118, color: '#FDE047', duration: 2.1, delay: 0.1 },
    { x: 222, y: 126, color: '#EF4444', duration: 2.5, delay: 0.6 },
    { x: 155, y: 186, color: '#FFFDF7', duration: 1.9, delay: 0.3 },
    { x: 204, y: 196, color: '#D4AF37', duration: 2.7, delay: 0.9 },
    { x: 248, y: 188, color: '#10B981', duration: 2.2, delay: 0.2 },
    { x: 132, y: 266, color: '#EF4444', duration: 2.4, delay: 0.5 },
    { x: 188, y: 274, color: '#FDE047', duration: 1.8, delay: 0.7 },
    { x: 238, y: 268, color: '#FFFDF7', duration: 2.6, delay: 0.1 },
    { x: 276, y: 278, color: '#D4AF37', duration: 2.0, delay: 0.4 },
    { x: 108, y: 348, color: '#D4AF37', duration: 2.3, delay: 0.8 },
    { x: 162, y: 356, color: '#10B981', duration: 2.1, delay: 0.3 },
    { x: 218, y: 350, color: '#EF4444', duration: 2.5, delay: 0.6 },
    { x: 274, y: 358, color: '#FFFDF7', duration: 1.9, delay: 0.2 },
    { x: 312, y: 344, color: '#FDE047', duration: 2.4, delay: 0.9 },
  ];

  ngOnInit(): void {
    if (this.autoSpotlight) {
      this.spotlightTimer = window.setInterval(() => {
        if (!this.participants.length) {
          this.selected.set(null);
          return;
        }
        // Prioriza quem escreveu um desejo, depois rotaciona entre todos
        const withWish = this.participants.filter((p) => p.wish && p.wish.trim().length > 0);
        const pool = withWish.length > 0 ? withWish : this.participants;
        this.spotlightIdx = (this.spotlightIdx + 1) % pool.length;
        this.selected.set(pool[this.spotlightIdx]);
      }, 5500);
    }
  }

  ngOnDestroy(): void {
    if (this.spotlightTimer !== null) {
      window.clearInterval(this.spotlightTimer);
    }
  }

  selectParticipant(p: Participant): void {
    this.selected.set(p);
  }
}
