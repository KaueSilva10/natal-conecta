import { Component, Input } from '@angular/core';

interface Flake {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
}

interface Spark {
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
}

@Component({
  selector: 'app-snow-overlay',
  standalone: true,
  template: `
    <!-- Cordão de Luzes Natalinas no Topo -->
    @if (showLights) {
      <div class="pointer-events-none fixed top-0 left-0 right-0 z-30 flex justify-around px-2 overflow-hidden h-9">
        <svg class="absolute top-0 left-0 w-full h-5 opacity-40" preserveAspectRatio="none" viewBox="0 0 1200 40">
          <path d="M0,6 Q100,26 200,8 T400,10 T600,8 T800,10 T1000,8 T1200,10" fill="none" stroke="#D4AF37" stroke-width="1.5" />
        </svg>
        @for (bulb of bulbs; track $index) {
          <div class="relative flex flex-col items-center pt-1">
            <span class="w-1.5 h-1.5 bg-slate-700 rounded-t-sm"></span>
            <span
              class="w-3 h-4 rounded-full animate-twinkle"
              [style.background]="bulb.color"
              [style.box-shadow]="'0 0 12px ' + bulb.color + ', 0 0 24px ' + bulb.color"
              [style.--duration]="bulb.duration + 's'"
              [style.--delay]="bulb.delay + 's'"
            ></span>
          </div>
        }
      </div>
    }

    <!-- Neve Caindo -->
    <div class="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      @for (f of flakes; track $index) {
        <span
          class="absolute -top-6 rounded-full bg-[#FFFDF7] animate-snowfall"
          [style.left.%]="f.left"
          [style.width.px]="f.size"
          [style.height.px]="f.size"
          [style.opacity]="f.opacity"
          [style.box-shadow]="'0 0 ' + (f.size * 1.8) + 'px rgba(255,253,247,0.75)'"
          [style.--duration]="f.duration + 's'"
          [style.--delay]="f.delay + 's'"
          [style.--drift]="f.drift + 'px'"
        ></span>
      }

      <!-- Partículas Douradas Flutuantes -->
      @for (s of sparks; track $index) {
        <span
          class="absolute rounded-full bg-[#D4AF37] animate-float-gold"
          [style.left.%]="s.left"
          [style.top.%]="s.top"
          [style.width.px]="s.size"
          [style.height.px]="s.size"
          [style.box-shadow]="'0 0 10px rgba(212,175,55,0.9)'"
          [style.--duration]="s.duration + 's'"
          [style.--delay]="s.delay + 's'"
        ></span>
      }
    </div>
  `,
})
export class SnowOverlayComponent {
  @Input() showLights = true;
  @Input() dense = false;

  readonly bulbs = Array.from({ length: 24 }, (_, i) => {
    const colors = ['#D4AF37', '#EF4444', '#10B981', '#FFFDF7', '#F59E0B'];
    return {
      color: colors[i % colors.length],
      duration: 1.8 + (i % 5) * 0.45,
      delay: (i % 7) * 0.3,
    };
  });

  readonly flakes: Flake[] = Array.from({ length: 42 }, (_, i) => ({
    left: (i * 2.4 + (i % 5) * 1.1) % 100,
    size: 2.5 + (i % 5) * 1.4,
    duration: 9 + (i % 7) * 2.2,
    delay: -(i * 0.65),
    drift: ((i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 12)),
    opacity: 0.4 + (i % 5) * 0.13,
  }));

  readonly sparks: Spark[] = Array.from({ length: 18 }, (_, i) => ({
    left: (i * 5.7 + 4) % 96,
    top: (i * 11.3 + 8) % 88,
    size: 2.5 + (i % 3) * 1.4,
    duration: 4 + (i % 4) * 1.3,
    delay: (i % 6) * 0.5,
  }));
}
