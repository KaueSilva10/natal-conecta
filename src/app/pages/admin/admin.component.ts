import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import QRCode from 'qrcode';
import { SupabaseService } from '../../services/supabase.service';
import { SnowOverlayComponent } from '../../components/snow-overlay/snow-overlay.component';
import { SupabaseSetupComponent } from '../../components/supabase-setup/supabase-setup.component';
import {
  QUESTION_CATEGORIES,
  QUESTIONS_PER_GAME,
  QuizDifficulty,
  QuizMode,
  QuizOption,
  TeamKey,
} from '../../models/natal.models';

const ADMIN_AUTH_KEY = 'natal_conecta_admin_ok';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, RouterLink, SnowOverlayComponent, SupabaseSetupComponent],
  template: `
    @if (!sb.isConfigured()) {
      <app-supabase-setup (configured)="onConfigured()" />
    } @else {
      <div class="min-h-screen natal-bg text-[#FFFDF7] relative pb-16">
        <app-snow-overlay [showLights]="true" />

        <!-- GATE DE PIN DO ADMINISTRADOR -->
        @if (!isAuthenticated()) {
          <main class="relative z-30 min-h-screen flex items-center justify-center p-4">
            <div class="glass-gold max-w-sm w-full rounded-3xl p-7 text-center animate-pop-in">
              <div class="text-4xl mb-2">⚙️🎄</div>
              <h1 class="text-2xl font-extrabold font-natal text-gold-gradient">Painel do Administrador</h1>
              <p class="text-xs text-[#FFFDF7]/75 mt-1 mb-5">
                Digite o PIN da sala (padrão: <strong class="text-[#D4AF37]">2512</strong>)
              </p>

              <form (ngSubmit)="login()" class="space-y-4">
                <input
                  type="password"
                  [(ngModel)]="pinInput"
                  name="pinInput"
                  placeholder="PIN (ex: 2512)"
                  class="w-full text-center tracking-[0.4em] text-xl font-bold rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/25 px-4 py-3 focus:outline-none focus:border-[#D4AF37]"
                />
                @if (pinError()) {
                  <p class="text-xs text-rose-300">{{ pinError() }}</p>
                }
                <button
                  type="submit"
                  class="w-full py-3 rounded-xl font-extrabold text-[#0F172A] bg-gradient-to-r from-[#F5D77A] to-[#D4AF37] cursor-pointer"
                >
                  Entrar no Painel
                </button>
              </form>

              <div class="mt-4">
                <a routerLink="/" class="text-xs text-[#FFFDF7]/60 hover:text-[#D4AF37]">← Voltar para a TV</a>
              </div>
            </div>
          </main>
        } @else {
          <!-- HEADER ADMIN -->
          <header class="relative z-30 pt-9 px-4 md:px-8 pb-4 max-w-7xl mx-auto">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div class="flex items-center gap-2">
                  <h1 class="text-2xl md:text-3xl font-extrabold font-natal text-gold-gradient">
                    ⚙️ Controle — Natal Conecta
                  </h1>
                  <span class="px-2.5 py-0.5 rounded-full bg-[#0B3D2E] border border-[#D4AF37]/40 text-xs font-bold text-[#D4AF37]">
                    {{ sb.room()?.code }}
                  </span>
                </div>
                <p class="text-xs text-[#FFFDF7]/70 mt-0.5">
                  {{ sb.participants().length }} participante(s) • {{ activeQuestionsCount() }} perguntas ativas no banco ({{ questionsPerGame }} por partida)
                </p>
              </div>

              <div class="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  (click)="toggleAdminQr()"
                  class="px-3.5 py-2 rounded-xl glass-gold text-xs font-extrabold text-[#F5D77A] hover:brightness-110 transition cursor-pointer"
                >
                  📱 Abrir Admin no Celular (QR)
                </button>
                <a
                  routerLink="/"
                  class="px-3.5 py-2 rounded-xl glass-card text-xs font-bold text-[#F5D77A] hover:border-[#D4AF37] transition"
                >
                  📺 Ir para Tela da TV
                </a>
                <button
                  type="button"
                  (click)="sb.toggleStar()"
                  class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition"
                  [class.glass-gold]="sb.room()?.star_lit"
                  [class.glass-card]="!sb.room()?.star_lit"
                >
                  {{ sb.room()?.star_lit ? '⭐ Estrela Acesa' : '☆ Acender Estrela' }}
                </button>
                <button
                  type="button"
                  (click)="logout()"
                  class="px-3 py-2 rounded-xl glass-card text-xs text-rose-200 hover:border-rose-400/50 cursor-pointer"
                  title="Bloquear Painel"
                >
                  🔒
                </button>
              </div>
            </div>

            <!-- MODAL QR CODE PARA ABRIR O ADMIN NO CELULAR -->
            @if (showAdminQr()) {
              <div class="mt-4 glass-gold rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-5 animate-pop-in">
                <div class="bg-[#FFFDF7] p-2.5 rounded-2xl border-2 border-[#D4AF37] shrink-0">
                  @if (adminQrDataUrl()) {
                    <img [src]="adminQrDataUrl()" alt="QR Code do Painel Admin" class="w-40 h-40" />
                  }
                </div>
                <div class="space-y-2 text-center sm:text-left flex-1">
                  <div class="text-base font-extrabold text-[#F5D77A]">
                    📱 Controle a TV pelo seu Celular!
                  </div>
                  <p class="text-xs text-[#FFFDF7]/85 leading-relaxed">
                    1. Escaneie este QR Code com a câmera do seu celular.<br />
                    2. Digite o PIN: <strong class="text-[#F5D77A] text-sm">{{ sb.room()?.admin_pin || '2512' }}</strong> (fica salvo no celular!).<br />
                    3. Depois clique em <strong>“📺 Ir para Tela da TV”</strong> neste notebook e deixe em Tela Cheia na TV!
                  </p>
                  <div class="text-[11px] font-mono text-[#D4AF37] break-all">{{ adminUrl() }}</div>
                </div>
                <button
                  type="button"
                  (click)="showAdminQr.set(false)"
                  class="px-3.5 py-2 rounded-xl glass-card text-xs font-bold cursor-pointer self-start"
                >
                  ✕ Fechar
                </button>
              </div>
            }

            <!-- SELETOR RÁPIDO DO QUE APARECE NA TV (CONTROLE REMOTO 2x2 NO CELULAR) -->
            <div class="mt-4 glass-card rounded-2xl p-3 space-y-2">
              <div class="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] px-1">
                📺 Controle Remoto da Tela da TV
              </div>

              <div class="grid grid-cols-2 lg:grid-cols-4 gap-2">
                <button
                  type="button"
                  (click)="sb.setActiveView('lobby')"
                  class="px-3 py-3 rounded-xl text-xs font-bold cursor-pointer transition text-center"
                  [class.bg-[#D4AF37]]="sb.room()?.active_view === 'lobby'"
                  [class.text-[#0F172A]]="sb.room()?.active_view === 'lobby'"
                  [class.bg-[#0F172A]/70]="sb.room()?.active_view !== 'lobby'"
                >
                  🎄 Tela Inicial
                </button>

                <button
                  type="button"
                  (click)="sb.setActiveView('quiz')"
                  class="px-3 py-3 rounded-xl text-xs font-bold cursor-pointer transition text-center"
                  [class.bg-[#D4AF37]]="sb.room()?.active_view === 'quiz'"
                  [class.text-[#0F172A]]="sb.room()?.active_view === 'quiz'"
                  [class.bg-[#0F172A]/70]="sb.room()?.active_view !== 'quiz'"
                >
                  ✝️ Quiz Bíblico
                </button>

                <button
                  type="button"
                  (click)="sb.setActiveView('photos')"
                  class="px-3 py-3 rounded-xl text-xs font-bold cursor-pointer transition text-center"
                  [class.bg-[#D4AF37]]="sb.room()?.active_view === 'photos'"
                  [class.text-[#0F172A]]="sb.room()?.active_view === 'photos'"
                  [class.bg-[#0F172A]/70]="sb.room()?.active_view !== 'photos'"
                >
                  📸 Mural ({{ sb.approvedPhotos().length }})
                </button>

                @if (sb.room()?.active_view === 'midnight') {
                  <button
                    type="button"
                    (click)="sb.resetMidnight()"
                    class="px-3 py-3 rounded-xl text-xs font-bold bg-slate-700 hover:bg-slate-600 cursor-pointer text-center"
                  >
                    ⏹️ Parar Meia-Noite
                  </button>
                } @else {
                  <button
                    type="button"
                    (click)="sb.triggerMidnight()"
                    class="px-3 py-3 rounded-xl text-xs font-extrabold bg-gradient-to-r from-[#991B1B] via-rose-700 to-[#D4AF37] text-[#FFFDF7] cursor-pointer shadow-lg hover:brightness-110 transition text-center"
                  >
                    🔔 Meia-Noite!
                  </button>
                }
              </div>
            </div>

            <!-- ABAS PRINCIPAIS DO ADMIN -->
            <div class="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                (click)="tab.set('quiz')"
                class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold cursor-pointer transition"
                [class.glass-gold]="tab() === 'quiz'"
                [class.glass-card]="tab() !== 'quiz'"
              >
                🎮 Controle do Quiz
              </button>
              <button
                type="button"
                (click)="tab.set('teams')"
                class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold cursor-pointer transition"
                [class.glass-gold]="tab() === 'teams'"
                [class.glass-card]="tab() !== 'teams'"
              >
                👥 Participantes & Equipes ({{ sb.participants().length }})
              </button>
              <button
                type="button"
                (click)="tab.set('questions')"
                class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold cursor-pointer transition"
                [class.glass-gold]="tab() === 'questions'"
                [class.glass-card]="tab() !== 'questions'"
              >
                📖 Banco de Perguntas ({{ sb.questions().length }})
              </button>
              <button
                type="button"
                (click)="tab.set('photos')"
                class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold cursor-pointer transition"
                [class.glass-gold]="tab() === 'photos'"
                [class.glass-card]="tab() !== 'photos'"
              >
                📸 Mural & Configurações
                @if (sb.pendingPhotos().length > 0) {
                  <span class="ml-1.5 px-1.5 py-0.5 rounded-full bg-rose-600 text-[10px]">
                    {{ sb.pendingPhotos().length }}
                  </span>
                }
              </button>
            </div>
          </header>

          <main class="relative z-30 px-4 md:px-8 max-w-7xl mx-auto space-y-6">
            @if (statusToast()) {
              <div class="glass-gold rounded-2xl px-4 py-3 text-sm font-semibold text-[#F5D77A] animate-pop-in">
                {{ statusToast() }}
              </div>
            }

            <!-- ==============================================================
                 ABA 1: CONTROLE DO QUIZ AO VIVO
                 ============================================================== -->
            @if (tab() === 'quiz') {
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Coluna Esquerda: Iniciar Nova Partida -->
                <section class="lg:col-span-5 glass-card rounded-3xl p-5 md:p-6 space-y-5 order-2 lg:order-1">
                  <div>
                    <h2 class="text-xl font-bold text-[#F5D77A]">🚀 Nova Partida do Quiz</h2>
                    <p class="text-xs text-[#FFFDF7]/70 mt-1">
                      Cada partida sorteia automaticamente <strong>13 perguntas</strong> aleatórias dentre as
                      <strong>{{ activeQuestionsCount() }}</strong> perguntas ativas no banco!
                    </p>
                  </div>

                  <!-- Escolha do Modo -->
                  <div class="space-y-2">
                    <label class="block text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                      Modo de Jogo
                    </label>
                    <div class="grid grid-cols-1 gap-2.5">
                      <button
                        type="button"
                        (click)="selectedMode.set('individual')"
                        class="text-left p-4 rounded-2xl border-2 transition cursor-pointer"
                        [class.bg-[#D4AF37]/20]="selectedMode() === 'individual'"
                        [class.border-[#D4AF37]]="selectedMode() === 'individual'"
                        [class.bg-[#0F172A]/60]="selectedMode() !== 'individual'"
                        [class.border-[#FFFDF7]/15]="selectedMode() !== 'individual'"
                      >
                        <div class="font-bold text-sm">🏆 Cada um por si (Individual)</div>
                        <div class="text-xs text-[#FFFDF7]/70 mt-0.5">
                          Todos na sala respondem no celular. Quem acertar mais rápido ganha mais pontos.
                        </div>
                      </button>

                      <button
                        type="button"
                        (click)="selectedMode.set('teams')"
                        class="text-left p-4 rounded-2xl border-2 transition cursor-pointer"
                        [class.bg-[#D4AF37]/20]="selectedMode() === 'teams'"
                        [class.border-[#D4AF37]]="selectedMode() === 'teams'"
                        [class.bg-[#0F172A]/60]="selectedMode() !== 'teams'"
                        [class.border-[#FFFDF7]/15]="selectedMode() !== 'teams'"
                      >
                        <div class="font-bold text-sm">⚔️ Por Times — 2 Equipes (Duelo 1v1 por questão)</div>
                        <div class="text-xs text-[#FFFDF7]/70 mt-0.5">
                          Em cada uma das 13 questões, apenas 1 integrante por equipe responde no celular (1v1), com rodízio justo!
                        </div>
                      </button>
                    </div>
                  </div>

                  @if (selectedMode() === 'teams') {
                    <div class="rounded-2xl bg-[#0F172A]/70 border border-[#D4AF37]/30 p-4 space-y-2.5 text-xs">
                      <div class="flex items-center justify-between">
                        <span class="font-bold text-amber-300">🌟 {{ sb.room()?.team_a_name }}: {{ sb.teamAParticipants().length }}</span>
                        <span class="font-bold text-rose-300">🔔 {{ sb.room()?.team_b_name }}: {{ sb.teamBParticipants().length }}</span>
                      </div>
                      <div class="text-[#FFFDF7]/65">
                        Limite dinâmico atual: até <strong>{{ sb.maxPerTeam() }}</strong> por equipe ({{ sb.participants().length }} na sala).
                      </div>
                      <button
                        type="button"
                        (click)="autoBalance()"
                        class="w-full py-2 rounded-xl bg-[#0B3D2E] border border-[#D4AF37]/45 font-bold text-[#F5D77A] hover:brightness-110 cursor-pointer"
                      >
                        🎲 Sortear e Equilibrar 2 Equipes Agora
                      </button>
                    </div>
                  }

                  <!-- Tempo por Pergunta -->
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-2">
                      Tempo por Pergunta: {{ timePerQuestion() }} segundos
                    </label>
                    <div class="grid grid-cols-4 gap-2">
                      @for (sec of [15, 20, 25, 30]; track sec) {
                        <button
                          type="button"
                          (click)="timePerQuestion.set(sec)"
                          class="py-2 rounded-xl text-xs font-bold border cursor-pointer"
                          [class.bg-[#D4AF37]]="timePerQuestion() === sec"
                          [class.text-[#0F172A]]="timePerQuestion() === sec"
                          [class.border-[#D4AF37]]="timePerQuestion() === sec"
                          [class.bg-[#0F172A]/60]="timePerQuestion() !== sec"
                          [class.border-[#FFFDF7]/15]="timePerQuestion() !== sec"
                        >
                          {{ sec }}s
                        </button>
                      }
                    </div>
                  </div>

                  <button
                    type="button"
                    (click)="startQuiz()"
                    [disabled]="startingQuiz()"
                    class="w-full py-4 rounded-2xl font-extrabold text-base text-[#0F172A] bg-gradient-to-r from-[#F5D77A] via-[#D4AF37] to-[#E5C158] hover:brightness-110 transition cursor-pointer shadow-xl shadow-[#D4AF37]/25 disabled:opacity-50"
                  >
                    {{ startingQuiz() ? 'Sorteando 13 perguntas...' : '✝️ Iniciar Partida de 13 Perguntas' }}
                  </button>
                </section>

                <!-- Coluna Direita: Controle da Partida Ativa (Aparece no TOPO no celular!) -->
                <section class="lg:col-span-7 glass-gold rounded-3xl p-5 md:p-6 space-y-5 order-1 lg:order-2">
                  <div class="flex items-center justify-between flex-wrap gap-2">
                    <h2 class="text-xl font-bold text-[#F5D77A]">🎙️ Controle Ao Vivo da Partida</h2>
                    @if (sb.activeGame(); as game) {
                      <span class="px-3 py-1 rounded-full bg-[#0F172A]/75 border border-[#D4AF37]/50 text-xs font-bold">
                        {{ game.mode === 'teams' ? '⚔️ Times 1v1' : '🏆 Individual' }} •
                        Questão {{ game.current_question_index + 1 }} / {{ game.question_ids.length }}
                      </span>
                    }
                  </div>

                  @if (sb.activeGame(); as game) {
                    <!-- Seletor / Confirmação dos Duelistas 1v1 -->
                    @if (game.mode === 'teams' && game.status !== 'podium') {
                      <div class="rounded-2xl bg-[#0F172A]/70 border border-[#D4AF37]/35 p-4 space-y-3">
                        <div class="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                          ⚔️ Duelistas desta Questão (1 por equipe)
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label class="block text-[11px] text-amber-300 font-bold mb-1">
                              🌟 {{ sb.room()?.team_a_name }}
                            </label>
                            <select
                              [ngModel]="game.team_a_duelist_id"
                              (ngModelChange)="swapDuelist('A', $event)"
                              [disabled]="game.status !== 'question_intro'"
                              class="w-full rounded-xl bg-[#0F172A] border border-amber-400/40 px-3 py-2 text-sm text-[#FFFDF7]"
                            >
                              @for (m of sb.teamAParticipants(); track m.id) {
                                <option [value]="m.id">{{ m.avatar }} {{ m.name }}</option>
                              }
                            </select>
                          </div>
                          <div>
                            <label class="block text-[11px] text-rose-300 font-bold mb-1">
                              🔔 {{ sb.room()?.team_b_name }}
                            </label>
                            <select
                              [ngModel]="game.team_b_duelist_id"
                              (ngModelChange)="swapDuelist('B', $event)"
                              [disabled]="game.status !== 'question_intro'"
                              class="w-full rounded-xl bg-[#0F172A] border border-rose-400/40 px-3 py-2 text-sm text-[#FFFDF7]"
                            >
                              @for (m of sb.teamBParticipants(); track m.id) {
                                <option [value]="m.id">{{ m.avatar }} {{ m.name }}</option>
                              }
                            </select>
                          </div>
                        </div>
                      </div>
                    }

                    <!-- Prévia da Pergunta Atual (com gabarito visível só para o Admin) -->
                    @if (sb.currentQuestion(); as q) {
                      <div class="rounded-2xl bg-[#0F172A]/70 border border-[#FFFDF7]/15 p-4 space-y-2">
                        <div class="flex items-center justify-between text-xs text-[#D4AF37]">
                          <span class="font-bold">{{ q.category }} • {{ q.biblical_reference }}</span>
                          <span>Respostas recebidas: <strong>{{ sb.currentQuestionAnswers().length }}</strong></span>
                        </div>
                        <p class="font-bold text-base">{{ q.question }}</p>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs pt-1">
                          <div [class.text-emerald-300]="q.correct_option === 'A'" [class.font-bold]="q.correct_option === 'A'">A) {{ q.option_a }}</div>
                          <div [class.text-emerald-300]="q.correct_option === 'B'" [class.font-bold]="q.correct_option === 'B'">B) {{ q.option_b }}</div>
                          <div [class.text-emerald-300]="q.correct_option === 'C'" [class.font-bold]="q.correct_option === 'C'">C) {{ q.option_c }}</div>
                          <div [class.text-emerald-300]="q.correct_option === 'D'" [class.font-bold]="q.correct_option === 'D'">D) {{ q.option_d }}</div>
                        </div>
                      </div>
                    }

                    <!-- Botões de Fluxo do Quiz -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      @if (game.status === 'question_intro') {
                        <button
                          type="button"
                          (click)="sb.launchCurrentQuestion()"
                          class="sm:col-span-2 py-4 rounded-2xl font-extrabold text-base bg-emerald-600 hover:bg-emerald-500 text-[#FFFDF7] cursor-pointer shadow-lg transition"
                        >
                          ▶️ Liberar Pergunta e Iniciar Cronômetro ({{ game.time_per_question }}s)
                        </button>
                      }

                      @if (game.status === 'question_active') {
                        <button
                          type="button"
                          (click)="sb.revealCurrentQuestion()"
                          class="sm:col-span-2 py-4 rounded-2xl font-extrabold text-base bg-gradient-to-r from-[#F5D77A] to-[#D4AF37] text-[#0F172A] cursor-pointer shadow-lg transition"
                        >
                          ✨ Encerrar Tempo e Revelar Resposta na TV
                        </button>
                      }

                      @if (game.status === 'question_reveal') {
                        <button
                          type="button"
                          (click)="sb.showLeaderboard()"
                          class="py-3.5 rounded-2xl font-bold bg-[#0B3D2E] border border-[#D4AF37]/50 text-[#F5D77A] hover:brightness-110 cursor-pointer"
                        >
                          🏆 Mostrar Placar Parcial
                        </button>
                        <button
                          type="button"
                          (click)="sb.nextQuestionOrPodium()"
                          class="py-3.5 rounded-2xl font-extrabold bg-gradient-to-r from-[#F5D77A] to-[#D4AF37] text-[#0F172A] cursor-pointer"
                        >
                          {{ game.current_question_index + 1 >= game.question_ids.length ? '👑 Revelar Pódio Final!' : '➡️ Próxima Pergunta (' + (game.current_question_index + 2) + '/' + game.question_ids.length + ')' }}
                        </button>
                      }

                      @if (game.status === 'leaderboard') {
                        <button
                          type="button"
                          (click)="sb.nextQuestionOrPodium()"
                          class="sm:col-span-2 py-4 rounded-2xl font-extrabold text-base bg-gradient-to-r from-[#F5D77A] to-[#D4AF37] text-[#0F172A] cursor-pointer shadow-lg"
                        >
                          {{ game.current_question_index + 1 >= game.question_ids.length ? '👑 Ir para o Pódio Final!' : '➡️ Avançar para Pergunta ' + (game.current_question_index + 2) + ' de ' + game.question_ids.length }}
                        </button>
                      }

                      @if (game.status === 'podium') {
                        <button
                          type="button"
                          (click)="sb.finishQuizToLobby()"
                          class="sm:col-span-2 py-3.5 rounded-2xl font-bold bg-[#0B3D2E] border border-[#D4AF37]/50 text-[#F5D77A] cursor-pointer"
                        >
                          🎄 Voltar a TV para a Tela Inicial
                        </button>
                      }
                    </div>
                  } @else {
                    <div class="py-12 text-center text-[#FFFDF7]/65">
                      <div class="text-5xl mb-3">✝️</div>
                      <p>Nenhuma partida iniciada ainda. Escolha o modo ao lado e clique em Iniciar!</p>
                    </div>
                  }
                </section>
              </div>
            }

            <!-- ==============================================================
                 ABA 2: PARTICIPANTES & FORMAÇÃO DAS 2 EQUIPES
                 ============================================================== -->
            @if (tab() === 'teams') {
              <div class="space-y-5">
                <section class="glass-card rounded-3xl p-6 space-y-4">
                  <div class="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 class="text-xl font-bold text-[#F5D77A]">👥 Gestão das 2 Equipes & Participantes</h2>
                      <p class="text-xs text-[#FFFDF7]/75 mt-1">
                        Total na sala: <strong>{{ sb.participants().length }}</strong> •
                        Máximo automático por equipe: <strong>{{ sb.maxPerTeam() }} integrante(s)</strong>
                      </p>
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <button
                        type="button"
                        (click)="autoBalance()"
                        class="px-4 py-2.5 rounded-xl font-bold text-xs text-[#0F172A] bg-gradient-to-r from-[#F5D77A] to-[#D4AF37] cursor-pointer"
                      >
                        🎲 Sortear e Equilibrar 2 Equipes
                      </button>
                      <button
                        type="button"
                        (click)="sb.clearTeams()"
                        class="px-4 py-2.5 rounded-xl font-bold text-xs glass-card text-rose-200 hover:border-rose-400/50 cursor-pointer"
                      >
                        Limpar Equipes
                      </button>
                    </div>
                  </div>

                  <!-- Nomes das 2 Equipes -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div class="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-4 flex items-center gap-2">
                      <span class="text-2xl">🌟</span>
                      <input
                        type="text"
                        [ngModel]="teamANameInput()"
                        (ngModelChange)="teamANameInput.set($event)"
                        placeholder="Nome Equipe A"
                        class="flex-1 bg-transparent border-b border-amber-400/40 px-2 py-1 text-sm font-bold text-amber-200 focus:outline-none"
                      />
                      <span class="text-xs font-extrabold text-amber-300">
                        {{ sb.teamAParticipants().length }}/{{ sb.maxPerTeam() }}
                      </span>
                    </div>

                    <div class="rounded-2xl bg-rose-500/10 border border-rose-400/35 p-4 flex items-center gap-2">
                      <span class="text-2xl">🔔</span>
                      <input
                        type="text"
                        [ngModel]="teamBNameInput()"
                        (ngModelChange)="teamBNameInput.set($event)"
                        placeholder="Nome Equipe B"
                        class="flex-1 bg-transparent border-b border-rose-400/40 px-2 py-1 text-sm font-bold text-rose-200 focus:outline-none"
                      />
                      <span class="text-xs font-extrabold text-rose-300">
                        {{ sb.teamBParticipants().length }}/{{ sb.maxPerTeam() }}
                      </span>
                    </div>
                  </div>

                  <div class="flex justify-end">
                    <button
                      type="button"
                      (click)="saveTeamNames()"
                      class="px-4 py-2 rounded-xl bg-[#0B3D2E] border border-[#D4AF37]/40 text-xs font-bold text-[#F5D77A] cursor-pointer"
                    >
                      💾 Salvar Nomes das Equipes
                    </button>
                  </div>
                </section>

                <!-- Lista de Participantes -->
                <section class="glass-card rounded-3xl p-6">
                  @if (sb.participants().length === 0) {
                    <p class="text-center text-sm text-[#FFFDF7]/60 py-8">
                      Nenhum participante conectado ainda. Mostre o QR Code da TV para a família!
                    </p>
                  } @else {
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      @for (p of sb.participants(); track p.id) {
                        <div class="rounded-2xl bg-[#0F172A]/70 border border-[#FFFDF7]/15 p-3.5 flex items-center justify-between gap-2">
                          <div class="flex items-center gap-2.5 min-w-0">
                            <span class="text-2xl">{{ p.avatar }}</span>
                            <div class="min-w-0">
                              <div class="font-bold text-sm truncate">{{ p.name }}</div>
                              @if (p.wish) {
                                <div class="text-[11px] text-[#FFFDF7]/55 truncate">“{{ p.wish }}”</div>
                              }
                            </div>
                          </div>

                          <div class="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              (click)="setTeam(p.id, 'A')"
                              class="px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer border"
                              [class.bg-amber-500]="p.team === 'A'"
                              [class.text-[#0F172A]]="p.team === 'A'"
                              [class.border-amber-400]="p.team === 'A'"
                              [class.border-[#FFFDF7]/20]="p.team !== 'A'"
                              title="Equipe A"
                            >
                              A
                            </button>
                            <button
                              type="button"
                              (click)="setTeam(p.id, 'B')"
                              class="px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer border"
                              [class.bg-rose-600]="p.team === 'B'"
                              [class.text-[#FFFDF7]]="p.team === 'B'"
                              [class.border-rose-400]="p.team === 'B'"
                              [class.border-[#FFFDF7]/20]="p.team !== 'B'"
                              title="Equipe B"
                            >
                              B
                            </button>
                            <button
                              type="button"
                              (click)="sb.removeParticipant(p.id)"
                              class="px-2 py-1 rounded-lg text-[11px] text-rose-300 hover:bg-rose-900/50 cursor-pointer"
                              title="Remover"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      }
                    </div>
                  }
                </section>
              </div>
            }

            <!-- ==============================================================
                 ABA 3: BANCO DE PERGUNTAS (70+ E CADASTRO NOVO)
                 ============================================================== -->
            @if (tab() === 'questions') {
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Formulário de Nova Pergunta -->
                <section class="lg:col-span-5 glass-card rounded-3xl p-6 space-y-3.5 h-fit">
                  <h2 class="text-lg font-bold text-[#F5D77A]">➕ Cadastrar Nova Pergunta Bíblica</h2>

                  <form (ngSubmit)="addQuestion()" class="space-y-3 text-sm">
                    <textarea
                      [(ngModel)]="newQ.question"
                      name="qText"
                      rows="2"
                      required
                      placeholder="Digite a pergunta..."
                      class="w-full rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-3.5 py-2.5 focus:outline-none focus:border-[#D4AF37]"
                    ></textarea>

                    <div class="grid grid-cols-1 gap-2">
                      <input type="text" [(ngModel)]="newQ.option_a" name="optA" required placeholder="Alternativa A" class="rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-3 py-2" />
                      <input type="text" [(ngModel)]="newQ.option_b" name="optB" required placeholder="Alternativa B" class="rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-3 py-2" />
                      <input type="text" [(ngModel)]="newQ.option_c" name="optC" required placeholder="Alternativa C" class="rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-3 py-2" />
                      <input type="text" [(ngModel)]="newQ.option_d" name="optD" required placeholder="Alternativa D" class="rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-3 py-2" />
                    </div>

                    <div class="grid grid-cols-3 gap-2">
                      <div>
                        <label class="text-[11px] text-[#D4AF37] font-bold">Correta</label>
                        <select [(ngModel)]="newQ.correct_option" name="correct" class="w-full rounded-xl bg-[#0F172A] border border-[#FFFDF7]/20 px-2.5 py-2">
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                        </select>
                      </div>
                      <div>
                        <label class="text-[11px] text-[#D4AF37] font-bold">Categoria</label>
                        <select [(ngModel)]="newQ.category" name="cat" class="w-full rounded-xl bg-[#0F172A] border border-[#FFFDF7]/20 px-2 py-2">
                          @for (cat of categories; track cat) {
                            <option [value]="cat">{{ cat }}</option>
                          }
                        </select>
                      </div>
                      <div>
                        <label class="text-[11px] text-[#D4AF37] font-bold">Nível</label>
                        <select [(ngModel)]="newQ.difficulty" name="diff" class="w-full rounded-xl bg-[#0F172A] border border-[#FFFDF7]/20 px-2 py-2">
                          <option value="facil">Fácil</option>
                          <option value="media">Média</option>
                          <option value="dificil">Difícil</option>
                        </select>
                      </div>
                    </div>

                    <input
                      type="text"
                      [(ngModel)]="newQ.biblical_reference"
                      name="ref"
                      placeholder="Referência Bíblica (ex: Lucas 2:7)"
                      class="w-full rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-3 py-2"
                    />

                    <textarea
                      [(ngModel)]="newQ.explanation"
                      name="expl"
                      rows="2"
                      placeholder="Explicação / curiosidade exibida ao revelar a resposta..."
                      class="w-full rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-3 py-2"
                    ></textarea>

                    <button
                      type="submit"
                      class="w-full py-3 rounded-xl font-extrabold text-[#0F172A] bg-gradient-to-r from-[#F5D77A] to-[#D4AF37] cursor-pointer"
                    >
                      ➕ Salvar Pergunta no Banco
                    </button>
                  </form>
                </section>

                <!-- Lista das Perguntas -->
                <section class="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <h2 class="text-lg font-bold text-[#F5D77A]">
                      📖 Perguntas Cadastradas ({{ filteredQuestions().length }})
                    </h2>
                    <input
                      type="text"
                      [ngModel]="questionSearch()"
                      (ngModelChange)="questionSearch.set($event)"
                      placeholder="Buscar pergunta ou categoria..."
                      class="rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-3.5 py-2 text-xs w-60 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div class="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
                    @for (q of filteredQuestions(); track q.id; let idx = $index) {
                      <div class="rounded-2xl bg-[#0F172A]/70 border border-[#FFFDF7]/12 p-4 space-y-1.5">
                        <div class="flex items-start justify-between gap-3">
                          <div>
                            <span class="text-[11px] font-bold text-[#D4AF37]">
                              #{{ idx + 1 }} • {{ q.category }} • {{ q.difficulty }} • {{ q.biblical_reference }}
                            </span>
                            <p class="font-bold text-sm mt-0.5">{{ q.question }}</p>
                          </div>
                          <div class="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              (click)="sb.updateQuestion(q.id, { is_active: !q.is_active })"
                              class="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                              [class.bg-emerald-700/60]="q.is_active"
                              [class.bg-slate-700]="!q.is_active"
                            >
                              {{ q.is_active ? 'Ativa' : 'Oculta' }}
                            </button>
                            <button
                              type="button"
                              (click)="sb.deleteQuestion(q.id)"
                              class="px-2 py-1 rounded-lg text-[11px] text-rose-300 hover:bg-rose-900/50 cursor-pointer"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                        <div class="text-xs text-emerald-300">
                          ✅ Resposta {{ q.correct_option }}: {{ getCorrectText(q) }}
                        </div>
                      </div>
                    }
                  </div>
                </section>
              </div>
            }

            <!-- ==============================================================
                 ABA 4: MODERAÇÃO DO MURAL & CONFIGURAÇÕES (ÁUDIO / PIN)
                 ============================================================== -->
            @if (tab() === 'photos') {
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- Configurações da Sala e Áudio da Meia-Noite -->
                <section class="lg:col-span-5 glass-card rounded-3xl p-6 space-y-5 h-fit">
                  <h2 class="text-lg font-bold text-[#F5D77A]">🔔 Áudio da Meia-Noite & Sala</h2>

                  <div class="rounded-2xl bg-[#0F172A]/70 border border-[#D4AF37]/25 p-4 space-y-3">
                    <div class="text-xs font-bold text-[#D4AF37]">🎵 Música “Sino de Belém”</div>
                    <p class="text-xs text-[#FFFDF7]/75">
                      O sistema já vem com sinos natalinos sintetizados tocando “Sino de Belém”. Se preferir usar um MP3 real, envie abaixo:
                    </p>
                    <label class="block w-full text-center py-2.5 px-3 rounded-xl bg-[#0B3D2E] border border-[#D4AF37]/45 text-xs font-bold text-[#F5D77A] cursor-pointer">
                      <input type="file" accept="audio/*" (change)="onAudioSelected($event)" class="hidden" />
                      {{ uploadingAudio() ? 'Enviando áudio...' : '⬆️ Subir MP3 de Sino de Belém' }}
                    </label>
                    @if (sb.room()?.custom_audio_url) {
                      <div class="flex items-center justify-between text-[11px] text-emerald-300">
                        <span>✅ Áudio MP3 customizado ativo!</span>
                        <button
                          type="button"
                          (click)="sb.updateRoomSettings({ custom_audio_url: null })"
                          class="text-rose-300 underline cursor-pointer"
                        >
                          Voltar aos sinos nativos
                        </button>
                      </div>
                    }
                  </div>

                  <div class="rounded-2xl bg-[#0F172A]/70 border border-[#FFFDF7]/15 p-4 flex items-center justify-between gap-3">
                    <div>
                      <div class="text-sm font-bold">Moderação do Mural de Fotos</div>
                      <div class="text-xs text-[#FFFDF7]/65">
                        {{ sb.room()?.photo_moderation ? 'Fotos precisam de aprovação manual' : 'Fotos aparecem automaticamente na TV' }}
                      </div>
                    </div>
                    <button
                      type="button"
                      (click)="sb.updateRoomSettings({ photo_moderation: !sb.room()?.photo_moderation })"
                      class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      [class.bg-[#D4AF37]]="sb.room()?.photo_moderation"
                      [class.text-[#0F172A]]="sb.room()?.photo_moderation"
                      [class.bg-slate-700]="!sb.room()?.photo_moderation"
                    >
                      {{ sb.room()?.photo_moderation ? 'Manual' : 'Automático' }}
                    </button>
                  </div>

                  <div class="space-y-2 pt-2 border-t border-[#FFFDF7]/10">
                    <label class="block text-xs font-bold text-[#D4AF37]">Alterar PIN do Administrador</label>
                    <div class="flex gap-2">
                      <input
                        type="text"
                        [(ngModel)]="newAdminPin"
                        placeholder="Novo PIN (ex: 2512)"
                        class="flex-1 rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        (click)="savePin()"
                        class="px-4 py-2 rounded-xl bg-[#0B3D2E] border border-[#D4AF37]/40 text-xs font-bold text-[#F5D77A] cursor-pointer"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                </section>

                <!-- Moderação do Mural -->
                <section class="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
                  <h2 class="text-lg font-bold text-[#F5D77A]">
                    📸 Fotos & Mensagens Recebidas ({{ sb.photos().length }})
                  </h2>

                  @if (sb.photos().length === 0) {
                    <p class="text-center text-sm text-[#FFFDF7]/60 py-10">
                      Nenhuma foto ou mensagem enviada ainda.
                    </p>
                  } @else {
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      @for (item of sb.photos(); track item.id) {
                        <article class="rounded-2xl bg-[#0F172A]/75 border border-[#FFFDF7]/15 p-3.5 space-y-2.5">
                          <div class="flex items-center justify-between text-xs">
                            <span class="font-bold">{{ item.author_avatar }} {{ item.author_name }}</span>
                            <span
                              class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                              [class.bg-emerald-700/60]="item.is_approved"
                              [class.bg-amber-700/70]="!item.is_approved"
                            >
                              {{ item.is_approved ? 'Aprovada' : 'Pendente' }}
                            </span>
                          </div>
                          @if (item.photo_url) {
                            <img [src]="item.photo_url" [alt]="item.author_name" class="w-full h-40 object-cover rounded-xl" />
                          }
                          @if (item.message) {
                            <p class="text-xs text-[#FFFDF7]/85">“{{ item.message }}”</p>
                          }
                          <div class="flex flex-wrap gap-1.5 pt-1">
                            @if (!item.is_approved) {
                              <button
                                type="button"
                                (click)="sb.setPhotoApproval(item.id, true)"
                                class="flex-1 py-1.5 rounded-lg bg-emerald-600 text-xs font-bold cursor-pointer"
                              >
                                ✅ Aprovar
                              </button>
                            }
                            <button
                              type="button"
                              (click)="toggleFeature(item.id, !item.is_featured)"
                              class="flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                              [class.bg-[#D4AF37]]="item.is_featured"
                              [class.text-[#0F172A]]="item.is_featured"
                              [class.bg-slate-700]="!item.is_featured"
                            >
                              {{ item.is_featured ? '⭐ Destacada' : '☆ Destacar TV' }}
                            </button>
                            <button
                              type="button"
                              (click)="sb.deletePhoto(item.id)"
                              class="px-2.5 py-1.5 rounded-lg bg-rose-900/70 text-xs text-rose-200 cursor-pointer"
                            >
                              🗑️
                            </button>
                          </div>
                        </article>
                      }
                    </div>
                  }
                </section>
              </div>
            }
          </main>
        }
      </div>
    }
  `,
})
export class AdminComponent implements OnInit {
  readonly sb = inject(SupabaseService);

  readonly questionsPerGame = QUESTIONS_PER_GAME;
  readonly categories = QUESTION_CATEGORIES;

  readonly isAuthenticated = signal(false);
  readonly showAdminQr = signal(false);
  readonly adminQrDataUrl = signal('');
  readonly adminUrl = signal('');
  pinInput = '';
  readonly pinError = signal<string | null>(null);

  readonly tab = signal<'quiz' | 'teams' | 'questions' | 'photos'>('quiz');
  readonly selectedMode = signal<QuizMode>('individual');
  readonly timePerQuestion = signal<number>(20);
  readonly startingQuiz = signal(false);
  readonly statusToast = signal<string | null>(null);

  readonly teamANameInput = signal('Estrela de Belém');
  readonly teamBNameInput = signal('Sino de Natal');
  readonly questionSearch = signal('');
  readonly uploadingAudio = signal(false);
  newAdminPin = '';

  newQ: {
    question: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    correct_option: QuizOption;
    category: string;
    difficulty: QuizDifficulty;
    biblical_reference: string;
    explanation: string;
  } = {
    question: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'A',
    category: 'História do Natal',
    difficulty: 'media',
    biblical_reference: '',
    explanation: '',
  };

  readonly activeQuestionsCount = computed(() =>
    this.sb.questions().filter((q) => q.is_active).length
  );

  readonly filteredQuestions = computed(() => {
    const term = this.questionSearch().toLowerCase().trim();
    if (!term) return this.sb.questions();
    return this.sb.questions().filter(
      (q) =>
        q.question.toLowerCase().includes(term) ||
        q.category.toLowerCase().includes(term) ||
        q.biblical_reference.toLowerCase().includes(term)
    );
  });

  async ngOnInit(): Promise<void> {
    if (localStorage.getItem(ADMIN_AUTH_KEY) === 'true') {
      this.isAuthenticated.set(true);
    }
    if (this.sb.isConfigured()) {
      await this.loadRoom();
    }
  }

  async toggleAdminQr(): Promise<void> {
    const next = !this.showAdminQr();
    this.showAdminQr.set(next);
    if (next && !this.adminQrDataUrl() && typeof window !== 'undefined') {
      const url = `${window.location.origin}/admin`;
      this.adminUrl.set(url);
      const dataUrl = await QRCode.toDataURL(url, {
        width: 280,
        margin: 1,
        color: { dark: '#0B3D2E', light: '#FFFDF7' },
      });
      this.adminQrDataUrl.set(dataUrl);
    }
  }

  logout(): void {
    localStorage.removeItem(ADMIN_AUTH_KEY);
    this.isAuthenticated.set(false);
    this.pinInput = '';
  }

  async onConfigured(): Promise<void> {
    await this.loadRoom();
  }

  private async loadRoom(): Promise<void> {
    const room = await this.sb.connectRoom();
    if (room) {
      this.teamANameInput.set(room.team_a_name);
      this.teamBNameInput.set(room.team_b_name);
    }
  }

  login(): void {
    const expected = this.sb.room()?.admin_pin || '2512';
    if (this.pinInput.trim() === expected) {
      localStorage.setItem(ADMIN_AUTH_KEY, 'true');
      this.isAuthenticated.set(true);
      this.pinError.set(null);
    } else {
      this.pinError.set('PIN incorreto. Tente novamente.');
    }
  }

  private notify(msg: string): void {
    this.statusToast.set(msg);
    window.setTimeout(() => {
      if (this.statusToast() === msg) this.statusToast.set(null);
    }, 4000);
  }

  async startQuiz(): Promise<void> {
    this.startingQuiz.set(true);
    try {
      const res = await this.sb.startNewQuiz(this.selectedMode(), this.timePerQuestion());
      if (!res.ok) {
        this.notify('⚠️ ' + (res.message || 'Erro ao iniciar quiz.'));
      } else {
        this.notify('✝️ Partida iniciada com 13 perguntas sorteadas! A TV já mudou para o Quiz.');
      }
    } finally {
      this.startingQuiz.set(false);
    }
  }

  async swapDuelist(team: TeamKey, participantId: string): Promise<void> {
    const game = this.sb.activeGame();
    if (!game) return;
    if (team === 'A') {
      await this.sb.setCurrentDuelists(participantId, game.team_b_duelist_id);
    } else {
      await this.sb.setCurrentDuelists(game.team_a_duelist_id, participantId);
    }
  }

  async autoBalance(): Promise<void> {
    await this.sb.autoBalanceTeams();
    this.notify('🎲 Equipes sorteadas e equilibradas automaticamente!');
  }

  async setTeam(participantId: string, team: TeamKey): Promise<void> {
    const res = await this.sb.assignParticipantTeam(participantId, team);
    if (!res.ok && res.message) {
      this.notify('⚠️ ' + res.message);
    }
  }

  async saveTeamNames(): Promise<void> {
    await this.sb.updateRoomSettings({
      team_a_name: this.teamANameInput().trim() || 'Estrela de Belém',
      team_b_name: this.teamBNameInput().trim() || 'Sino de Natal',
    });
    this.notify('✅ Nomes das equipes atualizados!');
  }

  async addQuestion(): Promise<void> {
    if (!this.newQ.question.trim()) return;
    try {
      await this.sb.createQuestion({ ...this.newQ });
      this.newQ = {
        question: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'A',
        category: 'História do Natal',
        difficulty: 'media',
        biblical_reference: '',
        explanation: '',
      };
      this.notify('✅ Nova pergunta bíblica adicionada ao banco!');
    } catch (err: unknown) {
      this.notify('⚠️ ' + (err instanceof Error ? err.message : 'Erro ao salvar pergunta.'));
    }
  }

  getCorrectText(q: { correct_option: QuizOption; option_a: string; option_b: string; option_c: string; option_d: string }): string {
    switch (q.correct_option) {
      case 'A': return q.option_a;
      case 'B': return q.option_b;
      case 'C': return q.option_c;
      case 'D': return q.option_d;
    }
  }

  async toggleFeature(photoId: string, featured: boolean): Promise<void> {
    // Desmarca outros destaques para manter 1 destaque limpo na TV
    if (featured) {
      for (const p of this.sb.photos()) {
        if (p.is_featured && p.id !== photoId) {
          await this.sb.togglePhotoFeatured(p.id, false);
        }
      }
    }
    await this.sb.togglePhotoFeatured(photoId, featured);
  }

  async onAudioSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploadingAudio.set(true);
    try {
      await this.sb.uploadCustomAudio(file);
      this.notify('🎵 Áudio customizado de "Sino de Belém" enviado com sucesso!');
    } catch (err: unknown) {
      this.notify('⚠️ ' + (err instanceof Error ? err.message : 'Erro ao subir áudio.'));
    } finally {
      this.uploadingAudio.set(false);
    }
  }

  async savePin(): Promise<void> {
    if (this.newAdminPin.trim().length < 3) {
      this.notify('⚠️ Use pelo menos 3 caracteres para o PIN.');
      return;
    }
    await this.sb.updateRoomSettings({ admin_pin: this.newAdminPin.trim() });
    this.newAdminPin = '';
    this.notify('✅ PIN do Administrador atualizado!');
  }
}
