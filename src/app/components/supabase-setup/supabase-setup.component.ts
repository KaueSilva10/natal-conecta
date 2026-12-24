import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-supabase-setup',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen natal-bg flex items-center justify-center p-4 relative z-30">
      <div class="glass-gold max-w-xl w-full rounded-3xl p-6 md:p-8 animate-pop-in">
        <div class="text-center mb-6">
          <div class="text-4xl mb-2">🎄✨</div>
          <h1 class="text-2xl md:text-3xl font-bold text-gold-gradient">Conectar ao Supabase</h1>
          <p class="text-sm text-[#FFFDF7]/80 mt-2">
            O <strong>Natal Conecta</strong> usa PostgreSQL, Realtime e Storage do Supabase para sincronizar
            TV, Administrador e Celulares em tempo real.
          </p>
        </div>

        <ol class="text-xs md:text-sm space-y-2 mb-6 bg-[#0F172A]/60 rounded-2xl p-4 border border-[#D4AF37]/25 text-[#FFFDF7]/85">
          <li><strong>1.</strong> No SQL Editor do seu projeto Supabase, execute <code class="text-[#D4AF37]">supabase/schema.sql</code>.</li>
          <li><strong>2.</strong> Em seguida execute <code class="text-[#D4AF37]">supabase/seed_questions.sql</code> (70 perguntas bíblicas).</li>
          <li><strong>3.</strong> Cole abaixo a <strong>Project URL</strong> e a <strong>Anon Public Key</strong> (ou defina <code class="text-[#D4AF37]">SUPABASE_URL</code> e <code class="text-[#D4AF37]">SUPABASE_ANON_KEY</code> na Vercel).</li>
        </ol>

        <form (ngSubmit)="connect()" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-[#D4AF37] mb-1">
              Supabase Project URL
            </label>
            <input
              type="url"
              [(ngModel)]="url"
              name="url"
              required
              placeholder="https://seu-projeto.supabase.co"
              class="w-full rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-4 py-3 text-sm text-[#FFFDF7] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-[#D4AF37] mb-1">
              Supabase Anon Public Key
            </label>
            <input
              type="password"
              [(ngModel)]="anonKey"
              name="anonKey"
              required
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
              class="w-full rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-4 py-3 text-sm text-[#FFFDF7] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          @if (errorMsg()) {
            <div class="rounded-xl bg-[#991B1B]/50 border border-rose-400/40 px-4 py-2.5 text-xs text-rose-100">
              {{ errorMsg() }}
            </div>
          }

          <button
            type="submit"
            [disabled]="connecting()"
            class="w-full py-3.5 rounded-xl font-bold text-[#0F172A] bg-gradient-to-r from-[#F5D77A] via-[#D4AF37] to-[#E5C158] hover:brightness-110 transition cursor-pointer disabled:opacity-50 shadow-lg shadow-[#D4AF37]/25"
          >
            {{ connecting() ? 'Conectando...' : '✨ Conectar e Abrir Natal Conecta' }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class SupabaseSetupComponent {
  @Output() configured = new EventEmitter<void>();
  private readonly sb = inject(SupabaseService);

  url = '';
  anonKey = '';
  readonly connecting = signal(false);
  readonly errorMsg = signal<string | null>(null);

  async connect(): Promise<void> {
    this.errorMsg.set(null);
    if (!this.url.trim().startsWith('http')) {
      this.errorMsg.set('Informe uma URL válida do Supabase (ex: https://xxx.supabase.co).');
      return;
    }
    this.connecting.set(true);
    try {
      this.sb.saveRuntimeConfig(this.url, this.anonKey);
      const room = await this.sb.connectRoom();
      if (!room) {
        this.errorMsg.set(
          this.sb.error() || 'Não foi possível conectar. Verifique as chaves e se o schema.sql já foi executado.'
        );
        return;
      }
      this.configured.emit();
    } finally {
      this.connecting.set(false);
    }
  }
}
