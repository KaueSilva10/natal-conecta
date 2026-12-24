import { Component, OnDestroy, OnInit, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import { SupabaseService } from '../../services/supabase.service';
import { AudioService } from '../../services/audio.service';
import { SnowOverlayComponent } from '../../components/snow-overlay/snow-overlay.component';
import { ChristmasTreeComponent } from '../../components/christmas-tree/christmas-tree.component';
import { SupabaseSetupComponent } from '../../components/supabase-setup/supabase-setup.component';
import { QuizOption } from '../../models/natal.models';

interface CountdownState {
  days: number;
  hours: string;
  minutes: string;
  seconds: string;
  isChristmas: boolean;
  label: string;
}

@Component({
  selector: 'app-tv',
  standalone: true,
  imports: [RouterLink, SnowOverlayComponent, ChristmasTreeComponent, SupabaseSetupComponent],
  template: `
    @if (!sb.isConfigured()) {
      <app-supabase-setup (configured)="onConfigured()" />
    } @else {
      <div class="min-h-screen natal-bg text-[#FFFDF7] relative overflow-hidden flex flex-col">
        <app-snow-overlay [showLights]="true" />

        <!-- Overlay de Torcida ao Vivo (1v1 e reações) -->
        <div class="pointer-events-none fixed inset-x-0 bottom-0 h-80 z-40 overflow-hidden">
          @for (c of sb.liveCheers(); track c.id) {
            <div
              class="absolute bottom-6 animate-cheer flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-gold text-sm font-bold shadow-lg"
              [style.left.%]="c.x"
            >
              <span class="text-xl">{{ c.emoji }}</span>
              <span>{{ c.authorName }}</span>
            </div>
          }
        </div>

        <!-- Barra Superior da TV -->
        <header class="relative z-30 pt-9 px-6 md:px-10 pb-3 flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl glass-gold flex items-center justify-center text-2xl shadow-lg">
              🎄
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-xl md:text-2xl font-extrabold tracking-wide text-gold-gradient">
                  {{ sb.room()?.title || 'Natal Conecta' }}
                </h1>
                @if (sb.room()?.code; as code) {
                  <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#0B3D2E] border border-[#D4AF37]/40 text-[#D4AF37]">
                    SALA {{ code }}
                  </span>
                }
              </div>
              <p class="text-xs text-[#FFFDF7]/65">
                ✝️ Quiz Bíblico Natalino • {{ sb.participants().length }} conectado(s)
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2.5 flex-wrap">
            <!-- Ativar/Silenciar Áudio (Importante para tocar Sino de Belém à 00:00) -->
            <button
              type="button"
              (click)="handleAudioButton()"
              class="px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
              [class.glass-gold]="!audio.isUnlocked() && !audio.isMuted()"
              [class.glass-card]="audio.isUnlocked() || audio.isMuted()"
              [class.animate-pulse]="!audio.isUnlocked() && !audio.isMuted()"
            >
              @if (audio.isMuted()) {
                <span>🔇 Som Silenciado</span>
              } @else if (!audio.isUnlocked()) {
                <span>🔔 Clique para Ativar Som da TV</span>
              } @else {
                <span>🔊 Som Ativo</span>
              }
            </button>

            <button
              type="button"
              (click)="toggleFullscreen()"
              class="px-3 py-2 rounded-xl glass-card text-xs font-semibold hover:border-[#D4AF37]/50 transition cursor-pointer"
              title="Tela Cheia"
            >
              ⛶ Tela Cheia
            </button>

            <button
              type="button"
              (click)="toggleAdminQr()"
              class="px-3 py-2 rounded-xl glass-card text-xs font-semibold text-[#D4AF37] hover:border-[#D4AF37]/60 transition cursor-pointer"
              title="Mostrar QR Code para abrir o Painel Admin no seu celular"
            >
              📱 Admin no Celular
            </button>
            <a
              routerLink="/admin"
              class="px-3 py-2 rounded-xl glass-card text-xs font-semibold text-[#FFFDF7]/75 hover:border-[#D4AF37]/60 transition"
            >
              ⚙️ Admin
            </a>
          </div>
        </header>

        <!-- Modal Discreto: QR Code para abrir o Painel do Administrador no Celular -->
        @if (showAdminQr()) {
          <div
            class="fixed inset-0 z-50 bg-[#0F172A]/80 backdrop-blur-md flex items-center justify-center p-4"
            (click)="showAdminQr.set(false)"
          >
            <div
              class="glass-gold max-w-sm w-full rounded-3xl p-6 text-center space-y-4 animate-pop-in"
              (click)="$event.stopPropagation()"
            >
              <div class="text-lg font-extrabold text-[#F5D77A]">📱 Controle Admin no Celular</div>
              <p class="text-xs text-[#FFFDF7]/80">
                Escaneie com o <strong>seu celular</strong> para controlar o Quiz, o Mural e a Meia-Noite enquanto este notebook fica na TV!
              </p>
              <div class="inline-block bg-[#FFFDF7] p-3 rounded-2xl border-2 border-[#D4AF37]">
                @if (adminQrDataUrl()) {
                  <img [src]="adminQrDataUrl()" alt="QR Code Admin" class="w-48 h-48" />
                }
              </div>
              <div class="text-xs text-[#FFFDF7]/85">
                PIN do Admin: <strong class="text-[#F5D77A] text-sm">{{ sb.room()?.admin_pin || '2512' }}</strong>
              </div>
              <button
                type="button"
                (click)="showAdminQr.set(false)"
                class="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#F5D77A] to-[#D4AF37] text-[#0F172A] font-extrabold text-xs cursor-pointer"
              >
                Fechar e Voltar para a TV
              </button>
            </div>
          </div>
        }

        <!-- Conteúdo Principal por Modo Ativo -->
        <main class="relative z-30 flex-1 px-6 md:px-10 pb-8 flex flex-col justify-center">
          @if (sb.isLoading() && !sb.room()) {
            <div class="text-center py-20">
              <div class="text-5xl animate-bounce mb-4">🎄</div>
              <p class="text-lg text-[#D4AF37]">Conectando à sala do Natal Conecta...</p>
            </div>
          } @else {
            @switch (sb.room()?.active_view || 'lobby') {

              <!-- ============================================================
                   MODO 1: TELA INICIAL (LOBBY)
                   ============================================================ -->
              @case ('lobby') {
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center max-w-[1440px] w-full mx-auto">
                  <!-- Coluna Esquerda: Contagem Regressiva + QR Code + Participantes -->
                  <div class="lg:col-span-7 space-y-5">
                    <!-- Contagem Regressiva para o Natal -->
                    <section class="glass-gold rounded-3xl p-6 md:p-7 relative overflow-hidden">
                      <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                        <span class="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
                          ✨ {{ countdown().label }}
                        </span>
                        <span class="text-xs text-[#FFFDF7]/70">
                          🔔 À meia-noite toca “Sino de Belém”
                        </span>
                      </div>

                      @if (countdown().isChristmas) {
                        <div class="py-3 text-center">
                          <div class="text-4xl md:text-6xl font-extrabold font-natal text-gold-gradient">
                            ✨ FELIZ NATAL! ✨
                          </div>
                          <p class="mt-2 text-sm md:text-base text-[#FFFDF7]/90">
                            Já nasceu o Deus Menino para o nosso bem! 🌟
                          </p>
                        </div>
                      } @else {
                        <div class="grid grid-cols-3 gap-3 md:gap-5 text-center">
                          <div class="bg-[#0F172A]/65 border border-[#D4AF37]/30 rounded-2xl py-4 px-2">
                            <div class="text-4xl md:text-6xl font-extrabold font-natal text-gold-gradient tabular-nums">
                              {{ countdown().hours }}
                            </div>
                            <div class="text-[11px] uppercase tracking-widest text-[#FFFDF7]/65 mt-1">Horas</div>
                          </div>
                          <div class="bg-[#0F172A]/65 border border-[#D4AF37]/30 rounded-2xl py-4 px-2">
                            <div class="text-4xl md:text-6xl font-extrabold font-natal text-gold-gradient tabular-nums">
                              {{ countdown().minutes }}
                            </div>
                            <div class="text-[11px] uppercase tracking-widest text-[#FFFDF7]/65 mt-1">Minutos</div>
                          </div>
                          <div class="bg-[#0F172A]/65 border border-[#D4AF37]/30 rounded-2xl py-4 px-2">
                            <div class="text-4xl md:text-6xl font-extrabold font-natal text-gold-gradient tabular-nums">
                              {{ countdown().seconds }}
                            </div>
                            <div class="text-[11px] uppercase tracking-widest text-[#FFFDF7]/65 mt-1">Segundos</div>
                          </div>
                        </div>
                      }
                    </section>

                    <!-- QR Code + Participantes Conectados -->
                    <div class="grid grid-cols-1 md:grid-cols-12 gap-5">
                      <!-- Card QR Code -->
                      <section class="md:col-span-5 glass-card rounded-3xl p-5 flex flex-col items-center justify-center text-center">
                        <span class="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-3">
                          📱 Escaneie para Entrar
                        </span>
                        <div class="bg-[#FFFDF7] p-3 rounded-2xl shadow-xl border-2 border-[#D4AF37]/70">
                          @if (qrDataUrl()) {
                            <img [src]="qrDataUrl()" alt="QR Code para entrar no Natal Conecta" class="w-40 h-40 md:w-44 md:h-44" />
                          } @else {
                            <div class="w-40 h-40 flex items-center justify-center text-slate-500 text-xs">Gerando QR...</div>
                          }
                        </div>
                        <p class="mt-3 text-xs text-[#FFFDF7]/75">
                          Sem criar conta! Só colocar seu nome e avatar.
                        </p>
                        <div class="mt-1.5 text-[11px] font-mono text-[#D4AF37] break-all opacity-90">
                          {{ joinUrl() }}
                        </div>
                      </section>

                      <!-- Lista de Participantes Conectados -->
                      <section class="md:col-span-7 glass-card rounded-3xl p-5 flex flex-col">
                        <div class="flex items-center justify-between mb-3">
                          <h2 class="text-base font-bold text-[#FFFDF7] flex items-center gap-2">
                            <span>👨‍👩‍👧‍👦</span> Participantes na Sala
                          </h2>
                          <span class="px-2.5 py-0.5 rounded-full bg-[#0B3D2E] border border-[#D4AF37]/40 text-xs font-bold text-[#D4AF37]">
                            {{ sb.participants().length }}
                          </span>
                        </div>

                        @if (sb.participants().length === 0) {
                          <div class="flex-1 flex flex-col items-center justify-center text-center py-8 text-[#FFFDF7]/55">
                            <span class="text-4xl mb-2">✨</span>
                            <p class="text-sm">Aguardando a família escanear o QR Code...</p>
                          </div>
                        } @else {
                          <div class="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1 content-start">
                            @for (p of sb.participants(); track p.id) {
                              <div
                                class="flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-semibold animate-pop-in"
                                [class.bg-amber-500/15]="p.team === 'A'"
                                [class.border-amber-400/50]="p.team === 'A'"
                                [class.bg-rose-500/15]="p.team === 'B'"
                                [class.border-rose-400/50]="p.team === 'B'"
                                [class.bg-[#0F172A]/65]="!p.team"
                                [class.border-[#FFFDF7]/15]="!p.team"
                              >
                                <span class="text-lg">{{ p.avatar }}</span>
                                <span>{{ p.name }}</span>
                                @if (p.team === 'A') {
                                  <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-400/25 text-amber-200 font-bold">
                                    🌟 A
                                  </span>
                                } @else if (p.team === 'B') {
                                  <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-400/25 text-rose-200 font-bold">
                                    🔔 B
                                  </span>
                                }
                              </div>
                            }
                          </div>
                        }

                        @if (sb.teamAParticipants().length > 0 || sb.teamBParticipants().length > 0) {
                          <div class="mt-auto pt-3 border-t border-[#FFFDF7]/10 grid grid-cols-2 gap-2 text-xs">
                            <div class="rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-1.5 flex items-center justify-between">
                              <span class="font-bold text-amber-200 truncate">🌟 {{ sb.room()?.team_a_name }}</span>
                              <span class="font-extrabold text-amber-300">{{ sb.teamAParticipants().length }}</span>
                            </div>
                            <div class="rounded-xl bg-rose-500/10 border border-rose-400/30 px-3 py-1.5 flex items-center justify-between">
                              <span class="font-bold text-rose-200 truncate">🔔 {{ sb.room()?.team_b_name }}</span>
                              <span class="font-extrabold text-rose-300">{{ sb.teamBParticipants().length }}</span>
                            </div>
                          </div>
                        }
                      </section>
                    </div>
                  </div>

                  <!-- Coluna Direita: Árvore de Natal Interativa Colaborativa -->
                  <div class="lg:col-span-5 flex flex-col items-center">
                    <div class="w-full glass-green rounded-3xl p-5 md:p-6">
                      <div class="flex items-center justify-between mb-1">
                        <span class="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                          🎄 Árvore Interativa da Família
                        </span>
                        <span class="text-xs text-[#FFFDF7]/70">
                          {{ sb.room()?.star_lit ? '⭐ Estrela Acesa' : 'Clique na estrela!' }}
                        </span>
                      </div>
                      <app-christmas-tree
                        [participants]="sb.participants()"
                        [starLit]="sb.room()?.star_lit || false"
                        (starClick)="sb.toggleStar()"
                      />
                    </div>
                  </div>
                </div>
              }

              <!-- ============================================================
                   MODO 2: QUIZ BÍBLICO NATALINO (13 PERGUNTAS | INDIVIDUAL OU 1v1)
                   ============================================================ -->
              @case ('quiz') {
                @if (sb.activeGame(); as game) {
                  <div class="max-w-6xl w-full mx-auto space-y-5">
                    <!-- Cabeçalho da Partida -->
                    <div class="flex flex-wrap items-center justify-between gap-3 glass-card rounded-2xl px-5 py-3">
                      <div class="flex items-center gap-3">
                        <span class="text-2xl">✝️</span>
                        <div>
                          <div class="text-sm font-bold text-[#D4AF37]">Quiz Bíblico Natalino</div>
                          <div class="text-xs text-[#FFFDF7]/75">
                            @if (game.mode === 'teams') {
                              ⚔️ Modo Equipes (Duelo 1v1 por questão)
                            } @else {
                              🏆 Modo Cada um por si
                            }
                          </div>
                        </div>
                      </div>

                      <div class="flex items-center gap-4">
                        @if (game.mode === 'teams') {
                          <div class="flex items-center gap-3 text-sm font-extrabold">
                            <span class="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200">
                              🌟 {{ sb.room()?.team_a_name }}: {{ game.team_a_score }}
                            </span>
                            <span class="text-[#D4AF37]">vs</span>
                            <span class="px-3 py-1 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200">
                              🔔 {{ sb.room()?.team_b_name }}: {{ game.team_b_score }}
                            </span>
                          </div>
                        }
                        <span class="px-3.5 py-1.5 rounded-xl bg-[#0B3D2E] border border-[#D4AF37]/40 text-sm font-extrabold text-[#D4AF37]">
                          Pergunta {{ game.current_question_index + 1 }} / {{ game.question_ids.length }}
                        </span>
                      </div>
                    </div>

                    <!-- ESTADO: INTRO DA PERGUNTA (Com destaque épico para Duelo 1v1!) -->
                    @if (game.status === 'question_intro') {
                      <div class="glass-gold rounded-3xl p-8 md:p-12 text-center animate-pop-in">
                        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0F172A]/70 border border-[#D4AF37]/40 text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-5">
                          <span>Pergunta {{ game.current_question_index + 1 }} de {{ game.question_ids.length }}</span>
                          @if (sb.currentQuestion(); as q) {
                            <span>•</span>
                            <span>{{ q.category }}</span>
                          }
                        </div>

                        @if (game.mode === 'teams') {
                          <h2 class="text-3xl md:text-5xl font-extrabold font-natal text-gold-gradient mb-8">
                            ⚔️ DUELO 1 vs 1 ⚔️
                          </h2>

                          <div class="grid grid-cols-1 md:grid-cols-11 gap-4 items-center max-w-4xl mx-auto">
                            <!-- Duelista Equipe A -->
                            <div class="md:col-span-5 glass-card rounded-3xl p-6 border-2 border-amber-400/60">
                              <div class="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                                🌟 {{ sb.room()?.team_a_name }}
                              </div>
                              <div class="text-6xl mb-3">{{ sb.teamADuelist()?.avatar || '⭐' }}</div>
                              <div class="text-2xl md:text-3xl font-extrabold text-[#FFFDF7]">
                                {{ sb.teamADuelist()?.name || 'A definir' }}
                              </div>
                              <div class="mt-2 text-xs text-amber-200/80">Representante da rodada</div>
                            </div>

                            <div class="md:col-span-1 flex justify-center">
                              <div class="w-16 h-16 rounded-full bg-gradient-to-br from-[#F5D77A] to-[#D4AF37] text-[#0F172A] font-natal font-black text-2xl flex items-center justify-center shadow-xl shadow-[#D4AF37]/40">
                                VS
                              </div>
                            </div>

                            <!-- Duelista Equipe B -->
                            <div class="md:col-span-5 glass-card rounded-3xl p-6 border-2 border-rose-400/60">
                              <div class="text-xs font-bold uppercase tracking-wider text-rose-300 mb-2">
                                🔔 {{ sb.room()?.team_b_name }}
                              </div>
                              <div class="text-6xl mb-3">{{ sb.teamBDuelist()?.avatar || '🔔' }}</div>
                              <div class="text-2xl md:text-3xl font-extrabold text-[#FFFDF7]">
                                {{ sb.teamBDuelist()?.name || 'A definir' }}
                              </div>
                              <div class="mt-2 text-xs text-rose-200/80">Representante da rodada</div>
                            </div>
                          </div>

                          <p class="mt-8 text-base text-[#FFFDF7]/85">
                            📱 Apenas os dois duelistas respondem no celular! O resto da equipe pode mandar torcida ao vivo!
                          </p>
                        } @else {
                          <div class="text-6xl mb-4">✝️✨</div>
                          <h2 class="text-3xl md:text-5xl font-extrabold font-natal text-gold-gradient">
                            Preparem os Celulares!
                          </h2>
                          <p class="mt-4 text-lg text-[#FFFDF7]/85 max-w-xl mx-auto">
                            Cada um por si! Quanto mais rápido acertar, maior a pontuação (até <strong>1.000 pts</strong>).
                          </p>
                        }
                      </div>
                    }

                    <!-- ESTADO: PERGUNTA ATIVA OU REVELAÇÃO -->
                    @if ((game.status === 'question_active' || game.status === 'question_reveal') && sb.currentQuestion(); as q) {
                      <div class="space-y-5 animate-pop-in">
                        <!-- Barra de Tempo e Status dos Participantes / Duelistas -->
                        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                          <div class="md:col-span-8 glass-card rounded-2xl p-4">
                            <div class="flex items-center justify-between text-xs font-bold mb-2">
                              <span class="text-[#D4AF37] uppercase tracking-wider">
                                {{ q.category }} • Nível {{ q.difficulty }}
                              </span>
                              @if (game.status === 'question_active') {
                                <span
                                  class="text-base font-extrabold tabular-nums"
                                  [class.text-rose-400]="questionSecondsLeft() <= 5"
                                  [class.text-[#D4AF37]]="questionSecondsLeft() > 5"
                                >
                                  ⏱️ {{ questionSecondsLeft() }}s
                                </span>
                              } @else {
                                <span class="text-emerald-300">✅ Resposta Revelada!</span>
                              }
                            </div>
                            <div class="w-full h-3 rounded-full bg-[#0F172A]/80 overflow-hidden">
                              <div
                                class="h-full rounded-full transition-all duration-300"
                                [style.width.%]="questionTimePercent()"
                                [class.bg-gradient-to-r]="true"
                                [class.from-emerald-400]="questionSecondsLeft() > 5"
                                [class.to-[#D4AF37]]="questionSecondsLeft() > 5"
                                [class.from-rose-600]="questionSecondsLeft() <= 5"
                                [class.to-amber-400]="questionSecondsLeft() <= 5"
                              ></div>
                            </div>
                          </div>

                          <div class="md:col-span-4 glass-card rounded-2xl p-4 flex items-center justify-around">
                            @if (game.mode === 'teams') {
                              <div class="text-center">
                                <div class="text-xs text-amber-300 font-bold truncate max-w-[110px]">
                                  {{ sb.teamADuelist()?.avatar }} {{ sb.teamADuelist()?.name }}
                                </div>
                                <div class="text-xs mt-1 font-bold" [class.text-emerald-300]="teamAAnswered()">
                                  {{ teamAAnswered() ? '✅ Respondeu!' : '⏳ Pensando...' }}
                                </div>
                              </div>
                              <span class="text-[#D4AF37] font-black">VS</span>
                              <div class="text-center">
                                <div class="text-xs text-rose-300 font-bold truncate max-w-[110px]">
                                  {{ sb.teamBDuelist()?.avatar }} {{ sb.teamBDuelist()?.name }}
                                </div>
                                <div class="text-xs mt-1 font-bold" [class.text-emerald-300]="teamBAnswered()">
                                  {{ teamBAnswered() ? '✅ Respondeu!' : '⏳ Pensando...' }}
                                </div>
                              </div>
                            } @else {
                              <div class="text-center">
                                <div class="text-2xl font-extrabold text-[#D4AF37] tabular-nums">
                                  {{ sb.currentQuestionAnswers().length }} / {{ sb.participants().length }}
                                </div>
                                <div class="text-xs text-[#FFFDF7]/70">Respostas recebidas</div>
                              </div>
                            }
                          </div>
                        </div>

                        <!-- Enunciado da Pergunta -->
                        <div class="glass-gold rounded-3xl p-6 md:p-9 text-center">
                          <h2 class="text-2xl md:text-4xl font-bold leading-snug text-[#FFFDF7]">
                            {{ q.question }}
                          </h2>
                        </div>

                        <!-- 4 Alternativas -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                          @for (opt of getOptions(q); track opt.key) {
                            <div
                              class="rounded-2xl p-5 md:p-6 border-2 transition-all duration-300 relative overflow-hidden"
                              [class]="getOptionCardClass(opt.key, q.correct_option, game.status === 'question_reveal')"
                            >
                              <div class="flex items-center gap-4 relative z-10">
                                <span
                                  class="w-12 h-12 shrink-0 rounded-xl flex items-center justify-center text-xl font-black border"
                                  [class.bg-[#D4AF37]]="game.status === 'question_reveal' && opt.key === q.correct_option"
                                  [class.text-[#0F172A]]="game.status === 'question_reveal' && opt.key === q.correct_option"
                                  [class.bg-[#0F172A]/60]="!(game.status === 'question_reveal' && opt.key === q.correct_option)"
                                  [class.border-[#FFFDF7]/25]="true"
                                >
                                  {{ opt.key }}
                                </span>
                                <span class="text-lg md:text-2xl font-bold leading-tight flex-1">
                                  {{ opt.text }}
                                </span>

                                @if (game.status === 'question_reveal') {
                                  <div class="text-right shrink-0">
                                    @if (opt.key === q.correct_option) {
                                      <span class="text-2xl block">✅</span>
                                    }
                                    <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-[#0F172A]/70">
                                      {{ countVotesFor(opt.key) }} voto(s)
                                    </span>
                                  </div>
                                }
                              </div>
                            </div>
                          }
                        </div>

                        <!-- Explicação Bíblica + Resultado da Rodada -->
                        @if (game.status === 'question_reveal') {
                          <div class="glass-green rounded-3xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 animate-pop-in">
                            <div class="space-y-1">
                              <div class="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                                📖 Referência Bíblica: {{ q.biblical_reference }}
                              </div>
                              <p class="text-base md:text-lg text-[#FFFDF7]/95">
                                {{ q.explanation }}
                              </p>
                            </div>

                            @if (game.mode === 'teams') {
                              <div class="flex gap-3 shrink-0">
                                <div class="px-4 py-2.5 rounded-2xl bg-[#0F172A]/70 border border-amber-400/40 text-center min-w-[130px]">
                                  <div class="text-xs text-amber-300 font-bold">{{ sb.teamADuelist()?.name }}</div>
                                  <div class="text-lg font-extrabold mt-0.5" [class.text-emerald-300]="teamAAnswer()?.is_correct" [class.text-rose-300]="teamAAnswer() && !teamAAnswer()?.is_correct">
                                    @if (teamAAnswer(); as ansA) {
                                      {{ ansA.is_correct ? '+' + ansA.points_earned + ' pts' : 'Errou (' + ansA.selected_option + ')' }}
                                    } @else {
                                      Sem resposta
                                    }
                                  </div>
                                </div>
                                <div class="px-4 py-2.5 rounded-2xl bg-[#0F172A]/70 border border-rose-400/40 text-center min-w-[130px]">
                                  <div class="text-xs text-rose-300 font-bold">{{ sb.teamBDuelist()?.name }}</div>
                                  <div class="text-lg font-extrabold mt-0.5" [class.text-emerald-300]="teamBAnswer()?.is_correct" [class.text-rose-300]="teamBAnswer() && !teamBAnswer()?.is_correct">
                                    @if (teamBAnswer(); as ansB) {
                                      {{ ansB.is_correct ? '+' + ansB.points_earned + ' pts' : 'Errou (' + ansB.selected_option + ')' }}
                                    } @else {
                                      Sem resposta
                                    }
                                  </div>
                                </div>
                              </div>
                            }
                          </div>
                        }
                      </div>
                    }

                    <!-- ESTADO: PLACAR PARCIAL -->
                    @if (game.status === 'leaderboard') {
                      <div class="glass-gold rounded-3xl p-6 md:p-8 animate-pop-in">
                        <h2 class="text-2xl md:text-4xl font-extrabold font-natal text-center text-gold-gradient mb-6">
                          🏆 Placar Parcial
                        </h2>

                        @if (game.mode === 'teams') {
                          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-6">
                            <div class="glass-card rounded-3xl p-6 border-2 border-amber-400/60 text-center">
                              <div class="text-3xl mb-1">🌟</div>
                              <div class="text-xl font-bold text-amber-200">{{ sb.room()?.team_a_name }}</div>
                              <div class="text-5xl font-black font-natal text-gold-gradient my-3 tabular-nums">
                                {{ game.team_a_score }} <span class="text-lg font-sans">pts</span>
                              </div>
                              <div class="flex flex-wrap justify-center gap-1.5">
                                @for (m of sb.teamAParticipants(); track m.id) {
                                  <span class="text-xs px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30">
                                    {{ m.avatar }} {{ m.name }}
                                  </span>
                                }
                              </div>
                            </div>

                            <div class="glass-card rounded-3xl p-6 border-2 border-rose-400/60 text-center">
                              <div class="text-3xl mb-1">🔔</div>
                              <div class="text-xl font-bold text-rose-200">{{ sb.room()?.team_b_name }}</div>
                              <div class="text-5xl font-black font-natal text-gold-gradient my-3 tabular-nums">
                                {{ game.team_b_score }} <span class="text-lg font-sans">pts</span>
                              </div>
                              <div class="flex flex-wrap justify-center gap-1.5">
                                @for (m of sb.teamBParticipants(); track m.id) {
                                  <span class="text-xs px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/30">
                                    {{ m.avatar }} {{ m.name }}
                                  </span>
                                }
                              </div>
                            </div>
                          </div>
                        } @else {
                          <div class="max-w-3xl mx-auto space-y-2.5">
                            @for (row of sb.leaderboard().slice(0, 8); track row.participant.id; let idx = $index) {
                              <div
                                class="flex items-center justify-between px-5 py-3.5 rounded-2xl border"
                                [class.glass-gold]="idx === 0"
                                [class.glass-card]="idx > 0"
                              >
                                <div class="flex items-center gap-4">
                                  <span class="text-2xl font-black w-8 text-center">
                                    {{ idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : (idx + 1) + 'º' }}
                                  </span>
                                  <span class="text-3xl">{{ row.participant.avatar }}</span>
                                  <div>
                                    <div class="text-lg font-bold">{{ row.participant.name }}</div>
                                    <div class="text-xs text-[#FFFDF7]/65">{{ row.correctCount }} acerto(s)</div>
                                  </div>
                                </div>
                                <div class="text-2xl font-black text-[#D4AF37] tabular-nums">
                                  {{ row.totalPoints }} pts
                                </div>
                              </div>
                            }
                          </div>
                        }
                      </div>
                    }

                    <!-- ESTADO: PÓDIO FINAL -->
                    @if (game.status === 'podium') {
                      <div class="glass-gold rounded-3xl p-8 md:p-10 text-center animate-pop-in">
                        <div class="text-5xl mb-2">👑🎄🏆</div>
                        <h2 class="text-3xl md:text-5xl font-extrabold font-natal text-gold-gradient mb-6">
                          @if (game.mode === 'teams') {
                            @if (game.team_a_score > game.team_b_score) {
                              Campeã: {{ sb.room()?.team_a_name }}!
                            } @else if (game.team_b_score > game.team_a_score) {
                              Campeã: {{ sb.room()?.team_b_name }}!
                            } @else {
                              Empate Épico de Natal!
                            }
                          } @else {
                            Pódio do Quiz Bíblico Natalino!
                          }
                        </h2>

                        @if (game.mode === 'teams') {
                          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-8">
                            <div
                              class="rounded-3xl p-6 border-2"
                              [class.glass-gold]="game.team_a_score >= game.team_b_score"
                              [class.glass-card]="game.team_a_score < game.team_b_score"
                            >
                              <div class="text-4xl mb-1">{{ game.team_a_score >= game.team_b_score ? '🏆' : '🥈' }}</div>
                              <div class="text-2xl font-bold text-amber-200">{{ sb.room()?.team_a_name }}</div>
                              <div class="text-5xl font-black text-gold-gradient my-2">{{ game.team_a_score }} pts</div>
                              <div class="flex flex-wrap justify-center gap-1.5 mt-3">
                                @for (m of sb.teamAParticipants(); track m.id) {
                                  <span class="text-xs px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/35">
                                    {{ m.avatar }} {{ m.name }}
                                  </span>
                                }
                              </div>
                            </div>
                            <div
                              class="rounded-3xl p-6 border-2"
                              [class.glass-gold]="game.team_b_score >= game.team_a_score"
                              [class.glass-card]="game.team_b_score < game.team_a_score"
                            >
                              <div class="text-4xl mb-1">{{ game.team_b_score >= game.team_a_score ? '🏆' : '🥈' }}</div>
                              <div class="text-2xl font-bold text-rose-200">{{ sb.room()?.team_b_name }}</div>
                              <div class="text-5xl font-black text-gold-gradient my-2">{{ game.team_b_score }} pts</div>
                              <div class="flex flex-wrap justify-center gap-1.5 mt-3">
                                @for (m of sb.teamBParticipants(); track m.id) {
                                  <span class="text-xs px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/35">
                                    {{ m.avatar }} {{ m.name }}
                                  </span>
                                }
                              </div>
                            </div>
                          </div>
                        } @else {
                          <!-- Pódio 2º - 1º - 3º -->
                          <div class="flex items-end justify-center gap-4 md:gap-8 mt-8 mb-6">
                            @if (sb.leaderboard()[1]; as second) {
                              <div class="w-40 md:w-52 flex flex-col items-center">
                                <div class="text-5xl mb-2">{{ second.participant.avatar }}</div>
                                <div class="font-bold text-lg truncate max-w-full">{{ second.participant.name }}</div>
                                <div class="text-sm text-[#D4AF37] font-bold mb-2">{{ second.totalPoints }} pts</div>
                                <div class="w-full h-28 rounded-t-2xl bg-gradient-to-b from-slate-300/35 to-slate-500/20 border border-slate-300/40 flex items-center justify-center text-4xl font-black">
                                  🥈
                                </div>
                              </div>
                            }

                            @if (sb.leaderboard()[0]; as first) {
                              <div class="w-44 md:w-56 flex flex-col items-center">
                                <div class="text-3xl mb-1 animate-bounce">👑</div>
                                <div class="text-6xl mb-2">{{ first.participant.avatar }}</div>
                                <div class="font-extrabold text-xl truncate max-w-full text-[#F5D77A]">{{ first.participant.name }}</div>
                                <div class="text-base text-[#D4AF37] font-extrabold mb-2">{{ first.totalPoints }} pts</div>
                                <div class="w-full h-40 rounded-t-2xl bg-gradient-to-b from-[#D4AF37]/55 to-[#991B1B]/30 border-2 border-[#D4AF37] flex items-center justify-center text-5xl font-black shadow-2xl shadow-[#D4AF37]/30">
                                  🥇
                                </div>
                              </div>
                            }

                            @if (sb.leaderboard()[2]; as third) {
                              <div class="w-40 md:w-52 flex flex-col items-center">
                                <div class="text-5xl mb-2">{{ third.participant.avatar }}</div>
                                <div class="font-bold text-lg truncate max-w-full">{{ third.participant.name }}</div>
                                <div class="text-sm text-[#D4AF37] font-bold mb-2">{{ third.totalPoints }} pts</div>
                                <div class="w-full h-20 rounded-t-2xl bg-gradient-to-b from-amber-700/45 to-amber-900/25 border border-amber-500/40 flex items-center justify-center text-4xl font-black">
                                  🥉
                                </div>
                              </div>
                            }
                          </div>
                        }
                      </div>
                    }
                  </div>
                } @else {
                  <div class="glass-card rounded-3xl p-12 text-center max-w-xl mx-auto">
                    <div class="text-5xl mb-3">✝️</div>
                    <h2 class="text-2xl font-bold text-[#D4AF37]">Quiz Bíblico Natalino</h2>
                    <p class="mt-2 text-[#FFFDF7]/75">Aguardando o Administrador iniciar uma nova partida de 13 perguntas...</p>
                  </div>
                }
              }

              <!-- ============================================================
                   MODO 3: MURAL DE FOTOS & MENSAGENS AO VIVO
                   ============================================================ -->
              @case ('photos') {
                <div class="max-w-[1440px] w-full mx-auto space-y-6">
                  <div class="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span class="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
                        📸 Memórias da Noite de Natal
                      </span>
                      <h2 class="text-2xl md:text-4xl font-extrabold font-natal text-gold-gradient">
                        Mural de Fotos & Mensagens ao Vivo
                      </h2>
                    </div>

                    <div class="flex items-center gap-3 glass-card rounded-2xl px-4 py-2">
                      @if (qrDataUrl()) {
                        <img [src]="qrDataUrl()" alt="QR" class="w-12 h-12 rounded-lg bg-[#FFFDF7] p-0.5" />
                      }
                      <div class="text-xs">
                        <div class="font-bold text-[#D4AF37]">Envie sua foto ou recado!</div>
                        <div class="text-[#FFFDF7]/70">Escaneie no celular e apareça aqui ✨</div>
                      </div>
                    </div>
                  </div>

                  <!-- Destaque (Se o Admin destacou alguma foto/mensagem) -->
                  @if (featuredPhoto(); as feat) {
                    <div class="glass-gold rounded-3xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center animate-pop-in">
                      @if (feat.photo_url) {
                        <div class="md:col-span-6">
                          <img
                            [src]="feat.photo_url"
                            [alt]="feat.author_name"
                            class="w-full max-h-[420px] object-cover rounded-2xl border-4 border-[#FFFDF7] shadow-2xl"
                          />
                        </div>
                      }
                      <div [class]="feat.photo_url ? 'md:col-span-6' : 'md:col-span-12 text-center'">
                        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-xs font-bold text-[#F5D77A] mb-4">
                          ⭐ Em Destaque na TV
                        </div>
                        @if (feat.message) {
                          <p class="text-2xl md:text-4xl font-natal leading-relaxed text-[#FFFDF7]">
                            “{{ feat.message }}”
                          </p>
                        }
                        <div class="mt-5 flex items-center gap-3" [class.justify-center]="!feat.photo_url">
                          <span class="text-4xl">{{ feat.author_avatar }}</span>
                          <div>
                            <div class="text-lg font-bold text-[#D4AF37]">{{ feat.author_name }}</div>
                            <div class="text-xs text-[#FFFDF7]/65">❤️ {{ feat.likes }} curtida(s)</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  }

                  <!-- Grade Polaroid -->
                  @if (sb.approvedPhotos().length === 0) {
                    <div class="glass-card rounded-3xl p-16 text-center">
                      <div class="text-6xl mb-3">📷🎄</div>
                      <p class="text-xl font-bold text-[#D4AF37]">O mural está esperando a primeira foto da noite!</p>
                      <p class="text-sm text-[#FFFDF7]/70 mt-2">
                        Pelo celular, abra a aba “Mural” e envie uma foto da ceia ou uma mensagem de Feliz Natal.
                      </p>
                    </div>
                  } @else {
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      @for (item of sb.approvedPhotos().slice(0, 12); track item.id; let i = $index) {
                        <article
                          class="polaroid-card rounded-2xl p-3.5 pb-5 flex flex-col animate-pop-in"
                          [style.transform]="'rotate(' + ((i % 2 === 0 ? -1.4 : 1.4)) + 'deg)'"
                        >
                          @if (item.photo_url) {
                            <div class="aspect-square w-full overflow-hidden rounded-xl bg-slate-900 mb-3">
                              <img
                                [src]="item.photo_url"
                                [alt]="item.author_name"
                                class="w-full h-full object-cover"
                              />
                            </div>
                          } @else {
                            <div class="aspect-[4/3] w-full rounded-xl bg-gradient-to-br from-[#0B3D2E] via-[#0F172A] to-[#991B1B] p-4 mb-3 flex items-center justify-center text-center">
                              <p class="text-[#FFFDF7] font-natal text-lg leading-snug">
                                “{{ item.message }}”
                              </p>
                            </div>
                          }

                          @if (item.photo_url && item.message) {
                            <p class="text-sm text-slate-800 font-medium leading-snug mb-2 line-clamp-3">
                              “{{ item.message }}”
                            </p>
                          }

                          <div class="mt-auto pt-2 border-t border-slate-300/70 flex items-center justify-between text-xs text-slate-700 font-bold">
                            <span class="flex items-center gap-1.5 truncate">
                              <span class="text-base">{{ item.author_avatar }}</span>
                              {{ item.author_name }}
                            </span>
                            <span class="text-rose-700">❤️ {{ item.likes }}</span>
                          </div>
                        </article>
                      }
                    </div>
                  }
                </div>
              }

              <!-- ============================================================
                   MODO 4: CELEBRAÇÃO DA MEIA-NOITE — "SINO DE BELÉM"
                   ============================================================ -->
              @case ('midnight') {
                <div class="max-w-5xl w-full mx-auto text-center space-y-6 animate-pop-in">
                  <div class="flex items-center justify-center gap-6 text-6xl md:text-7xl">
                    <span class="inline-block animate-bell">🔔</span>
                    <span class="inline-block animate-star-lit">⭐</span>
                    <span class="inline-block animate-bell">🔔</span>
                  </div>

                  <div>
                    <div class="text-sm font-bold uppercase tracking-[0.35em] text-[#D4AF37]">
                      ✨ MEIA-NOITE • 25 DE DEZEMBRO ✨
                    </div>
                    <h2 class="text-5xl md:text-7xl font-black font-natal text-gold-gradient mt-2 drop-shadow-[0_10px_30px_rgba(212,175,55,0.45)]">
                      FELIZ NATAL!
                    </h2>
                    <p class="text-lg md:text-xl text-[#FFFDF7]/90 mt-2">
                      Cantemos juntos “Sino de Belém” em celebração ao nascimento de Jesus! ✝️💛
                    </p>
                  </div>

                  <!-- Karaokê Sincronizado de Sino de Belém -->
                  <div class="glass-gold rounded-3xl p-6 md:p-10 max-w-3xl mx-auto space-y-3">
                    @for (line of visibleKaraokeLines(); track line.index) {
                      <p
                        class="transition-all duration-500 font-natal"
                        [class.text-3xl]="line.isCurrent"
                        [class.md:text-4xl]="line.isCurrent"
                        [class.font-extrabold]="line.isCurrent"
                        [class.text-gold-gradient]="line.isCurrent"
                        [class.scale-105]="line.isCurrent"
                        [class.text-lg]="!line.isCurrent"
                        [class.md:text-xl]="!line.isCurrent"
                        [class.text-[#FFFDF7]/45]="!line.isCurrent"
                      >
                        {{ line.text }}
                      </p>
                    }

                    <!-- Barra de Progresso Dourada Sincronizada -->
                    <div class="w-full h-1.5 rounded-full bg-[#0F172A]/70 overflow-hidden mt-3">
                      <div
                        class="h-full bg-gradient-to-r from-[#D4AF37] via-[#F5D77A] to-[#FFFDF7] transition-all duration-150"
                        [style.width.%]="audio.playbackProgress()"
                      ></div>
                    </div>

                    <div class="pt-4 flex items-center justify-center gap-3 flex-wrap">
                      @if (audio.audioBlockedByBrowser() || !audio.isPlayingMidnightSong()) {
                        <button
                          type="button"
                          (click)="replayMidnightMusic()"
                          class="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#F5D77A] via-[#D4AF37] to-[#E5C158] text-[#0F172A] font-extrabold text-base cursor-pointer shadow-2xl shadow-[#D4AF37]/40 animate-bounce"
                        >
                          🔊 Clique para Tocar “Sino de Belém” Agora!
                        </button>
                      } @else {
                        <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B3D2E]/80 border border-[#D4AF37]/50 text-xs font-bold text-[#F5D77A]">
                          🎵 Tocando “Sino de Belém”...
                        </span>
                      }
                      <button
                        type="button"
                        (click)="launchFireworksBurst()"
                        class="px-4 py-2 rounded-xl glass-card text-xs font-bold text-[#F5D77A] hover:border-[#D4AF37] transition cursor-pointer"
                      >
                        🎆 Soltar Fogos
                      </button>
                    </div>
                  </div>
                </div>
              }
            }
          }
        </main>
      </div>
    }
  `,
})
export class TvComponent implements OnInit, OnDestroy {
  readonly sb = inject(SupabaseService);
  readonly audio = inject(AudioService);

  readonly qrDataUrl = signal<string>('');
  readonly joinUrl = signal<string>('');
  readonly showAdminQr = signal(false);
  readonly adminQrDataUrl = signal<string>('');
  readonly countdown = signal<CountdownState>({
    days: 0,
    hours: '00',
    minutes: '00',
    seconds: '00',
    isChristmas: false,
    label: 'Contagem Regressiva para o Natal',
  });
  readonly questionSecondsLeft = signal<number>(20);
  readonly questionTimePercent = signal<number>(100);

  private clockInterval: number | null = null;
  private fireworksInterval: number | null = null;
  private lastView: string | null = null;
  private lastGameStatus: string | null = null;
  private lastParticipantCount = 0;
  private midnightAutoTriggered = false;

  readonly featuredPhoto = computed(() =>
    this.sb.approvedPhotos().find((p) => p.is_featured) ?? null
  );

  readonly teamAAnswer = computed(() =>
    this.sb.currentQuestionAnswers().find((a) => a.team === 'A') ?? null
  );

  readonly teamBAnswer = computed(() =>
    this.sb.currentQuestionAnswers().find((a) => a.team === 'B') ?? null
  );

  readonly teamAAnswered = computed(() => this.teamAAnswer() !== null);
  readonly teamBAnswered = computed(() => this.teamBAnswer() !== null);

  readonly visibleKaraokeLines = computed(() => {
    const lyrics = this.audio.activeLyrics();
    const idx = this.audio.currentLyricIndex();
    const start = Math.max(0, idx - 1);
    const end = Math.min(lyrics.length, start + 4);
    return lyrics.slice(start, end).map((line, i) => ({
      index: start + i,
      text: line.text,
      isCurrent: start + i === idx,
    }));
  });

  constructor() {
    // Reage a mudanças de tela / meia-noite / estado do quiz para disparar música, sons e confetes
    effect(() => {
      const room = this.sb.room();
      const view = room?.active_view ?? null;
      if (view && view !== this.lastView) {
        this.lastView = view;
        if (view === 'midnight') {
          this.startMidnightCelebration(room?.custom_audio_url);
        } else {
          this.stopMidnightCelebration();
        }
      }

      if (room?.code) {
        this.generateQr(room.code);
      }
    });

    effect(() => {
      const game = this.sb.activeGame();
      const status = game?.status ?? null;
      if (status && status !== this.lastGameStatus) {
        this.lastGameStatus = status;
        if (status === 'question_intro' && game?.mode === 'teams') {
          this.audio.playDuelBell();
        } else if (status === 'question_reveal') {
          this.audio.playCorrectChime();
        } else if (status === 'podium') {
          this.audio.playCorrectChime();
          this.launchPodiumConfetti();
        }
      }
    });

    effect(() => {
      const count = this.sb.participants().length;
      if (count > this.lastParticipantCount && this.lastParticipantCount > 0) {
        this.audio.playJoinChime();
      }
      this.lastParticipantCount = count;
    });
  }

  async ngOnInit(): Promise<void> {
    if (this.sb.isConfigured()) {
      await this.sb.connectRoom();
    }
    this.startClocks();
  }

  ngOnDestroy(): void {
    if (this.clockInterval !== null) window.clearInterval(this.clockInterval);
    this.stopMidnightCelebration();
  }

  async onConfigured(): Promise<void> {
    await this.sb.connectRoom();
  }

  private async generateQr(roomCode: string): Promise<void> {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/entrar?sala=${encodeURIComponent(roomCode)}`;
    if (url === this.joinUrl()) return;
    this.joinUrl.set(url);
    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 320,
        margin: 1,
        color: {
          dark: '#0B3D2E',
          light: '#FFFDF7',
        },
      });
      this.qrDataUrl.set(dataUrl);
    } catch {
      // ignora erro de geração
    }
  }

  private startClocks(): void {
    const tick = () => {
      this.updateChristmasCountdown();
      this.updateQuizTimer();
    };
    tick();
    this.clockInterval = window.setInterval(tick, 250);
  }

  private updateChristmasCountdown(): void {
    const now = new Date();
    const year = now.getFullYear();
    const isDec25 = now.getMonth() === 11 && now.getDate() === 25;

    if (isDec25) {
      this.countdown.set({
        days: 0,
        hours: '00',
        minutes: '00',
        seconds: '00',
        isChristmas: true,
        label: 'Chegou o Grande Dia!',
      });

      // Dispara automaticamente "Sino de Belém" assim que virar meia-noite de 25/12!
      const room = this.sb.room();
      if (
        room &&
        !room.midnight_triggered &&
        !this.midnightAutoTriggered &&
        now.getHours() === 0 &&
        now.getMinutes() < 5
      ) {
        this.midnightAutoTriggered = true;
        this.sb.triggerMidnight();
        this.startMidnightCelebration(room.custom_audio_url);
      }
      return;
    }

    let target = new Date(year, 11, 25, 0, 0, 0, 0);
    if (now.getTime() >= target.getTime()) {
      target = new Date(year + 1, 11, 25, 0, 0, 0, 0);
    }

    const diffMs = Math.max(0, target.getTime() - now.getTime());
    const totalSec = Math.floor(diffMs / 1000);
    const totalHours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    this.countdown.set({
      days: Math.floor(totalHours / 24),
      hours: String(totalHours).padStart(2, '0'),
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0'),
      isChristmas: false,
      label: 'Contagem Regressiva para o Natal',
    });
  }

  private updateQuizTimer(): void {
    const game = this.sb.activeGame();
    if (!game || game.status !== 'question_active' || !game.question_started_at) {
      this.questionSecondsLeft.set(game?.time_per_question ?? 20);
      this.questionTimePercent.set(100);
      return;
    }
    const totalMs = Math.max(1000, game.time_per_question * 1000);
    const elapsed = Date.now() - new Date(game.question_started_at).getTime();
    const remainingMs = Math.max(0, totalMs - elapsed);
    const secLeft = Math.ceil(remainingMs / 1000);

    if (secLeft !== this.questionSecondsLeft() && secLeft <= 5 && secLeft > 0) {
      this.audio.playCountdownTick(secLeft <= 3);
    }
    this.questionSecondsLeft.set(secLeft);
    this.questionTimePercent.set(Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)));
  }

  private startMidnightCelebration(customAudioUrl?: string | null): void {
    this.audio.playSinoDeBelem(customAudioUrl);
    this.launchFireworksBurst();
    if (this.fireworksInterval !== null) window.clearInterval(this.fireworksInterval);
    this.fireworksInterval = window.setInterval(() => {
      this.launchFireworksBurst();
    }, 3200);
  }

  private stopMidnightCelebration(): void {
    this.audio.stopMidnightSong();
    if (this.fireworksInterval !== null) {
      window.clearInterval(this.fireworksInterval);
      this.fireworksInterval = null;
    }
  }

  async replayMidnightMusic(): Promise<void> {
    await this.audio.unlock(false);
    await this.audio.playSinoDeBelem(this.sb.room()?.custom_audio_url);
  }

  launchFireworksBurst(): void {
    const colors = ['#D4AF37', '#FFFDF7', '#991B1B', '#10B981', '#FDE047'];
    confetti({
      particleCount: 70,
      spread: 85,
      origin: { x: 0.2 + Math.random() * 0.6, y: 0.35 + Math.random() * 0.25 },
      colors,
      scalar: 1.1,
    });
  }

  private launchPodiumConfetti(): void {
    const colors = ['#D4AF37', '#FFFDF7', '#991B1B', '#10B981'];
    confetti({ particleCount: 95, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors });
    confetti({ particleCount: 95, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors });
  }

  async handleAudioButton(): Promise<void> {
    if (!this.audio.isUnlocked()) {
      const ok = await this.audio.unlock(true);
      if (ok && this.sb.room()?.active_view === 'midnight') {
        await this.audio.playSinoDeBelem(this.sb.room()?.custom_audio_url);
      }
    } else {
      this.audio.toggleMute();
    }
  }

  async toggleAdminQr(): Promise<void> {
    const next = !this.showAdminQr();
    this.showAdminQr.set(next);
    if (next && !this.adminQrDataUrl() && typeof window !== 'undefined') {
      const url = `${window.location.origin}/admin`;
      try {
        const dataUrl = await QRCode.toDataURL(url, {
          width: 300,
          margin: 1,
          color: { dark: '#0B3D2E', light: '#FFFDF7' },
        });
        this.adminQrDataUrl.set(dataUrl);
      } catch {
        // ignora
      }
    }
  }

  toggleFullscreen(): void {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  getOptions(q: { option_a: string; option_b: string; option_c: string; option_d: string }): Array<{ key: QuizOption; text: string }> {
    return [
      { key: 'A', text: q.option_a },
      { key: 'B', text: q.option_b },
      { key: 'C', text: q.option_c },
      { key: 'D', text: q.option_d },
    ];
  }

  countVotesFor(opt: QuizOption): number {
    return this.sb.currentQuestionAnswers().filter((a) => a.selected_option === opt).length;
  }

  getOptionCardClass(key: QuizOption, correct: QuizOption, revealed: boolean): string {
    if (revealed) {
      if (key === correct) {
        return 'bg-emerald-700/75 border-[#D4AF37] shadow-2xl shadow-[#D4AF37]/30 scale-[1.02]';
      }
      return 'bg-[#0F172A]/45 border-[#FFFDF7]/10 opacity-45';
    }
    switch (key) {
      case 'A':
        return 'bg-[#0B3D2E]/80 border-emerald-400/45';
      case 'B':
        return 'bg-[#991B1B]/75 border-rose-400/45';
      case 'C':
        return 'bg-amber-700/60 border-[#D4AF37]/55';
      case 'D':
        return 'bg-slate-800/80 border-sky-400/45';
    }
  }
}
