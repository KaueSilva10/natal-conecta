import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';
import { AudioService } from '../../services/audio.service';
import { SnowOverlayComponent } from '../../components/snow-overlay/snow-overlay.component';
import { SupabaseSetupComponent } from '../../components/supabase-setup/supabase-setup.component';
import {
  CHRISTMAS_AVATARS,
  ORNAMENT_COLORS,
  Participant,
  QuizOption,
  TeamKey,
} from '../../models/natal.models';

const LOCAL_PARTICIPANT_KEY = 'natal_conecta_participant_id';

@Component({
  selector: 'app-mobile',
  standalone: true,
  imports: [FormsModule, RouterLink, SnowOverlayComponent, SupabaseSetupComponent],
  template: `
    @if (!sb.isConfigured()) {
      <app-supabase-setup (configured)="onConfigured()" />
    } @else {
      <div class="min-h-screen natal-bg text-[#FFFDF7] relative flex flex-col pb-24">
        <app-snow-overlay [showLights]="true" />

        <!-- ================================================================
             TELA DE ENTRADA SEM CONTA (NOME + AVATAR + DESEJO)
             ================================================================ -->
        @if (!me()) {
          <main class="relative z-30 flex-1 flex items-center justify-center p-4 pt-12">
            <div class="glass-gold w-full max-w-md rounded-3xl p-6 animate-pop-in">
              <div class="text-center mb-5">
                <div class="text-4xl mb-1">🎄✨</div>
                <h1 class="text-2xl font-extrabold font-natal text-gold-gradient">
                  {{ sb.room()?.title || 'Natal Conecta' }}
                </h1>
                <p class="text-xs text-[#FFFDF7]/75 mt-1">
                  Entre agora sem criar conta! Basta colocar seu nome e escolher seu avatar.
                </p>
              </div>

              <form (ngSubmit)="join()" class="space-y-4">
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-1.5">
                    Seu Nome ou Apelido
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="joinName"
                    name="joinName"
                    maxlength="24"
                    required
                    placeholder="Ex: Maria, Tio João, Ana..."
                    class="w-full rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-4 py-3 text-base text-[#FFFDF7] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-2">
                    Escolha seu Avatar Natalino
                  </label>
                  <div class="grid grid-cols-4 gap-2">
                    @for (av of avatars; track av.emoji) {
                      <button
                        type="button"
                        (click)="selectedAvatar.set(av.emoji)"
                        class="py-2.5 rounded-xl border text-2xl transition cursor-pointer flex flex-col items-center"
                        [class.bg-[#D4AF37]/25]="selectedAvatar() === av.emoji"
                        [class.border-[#D4AF37]]="selectedAvatar() === av.emoji"
                        [class.scale-105]="selectedAvatar() === av.emoji"
                        [class.bg-[#0F172A]/55]="selectedAvatar() !== av.emoji"
                        [class.border-[#FFFDF7]/15]="selectedAvatar() !== av.emoji"
                      >
                        <span>{{ av.emoji }}</span>
                      </button>
                    }
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-1.5">
                    Seu Desejo na Árvore da TV (opcional)
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="joinWish"
                    name="joinWish"
                    maxlength="80"
                    placeholder="Ex: Que Deus abençoe nossa família!"
                    class="w-full rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-4 py-2.5 text-sm text-[#FFFDF7] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                @if (feedbackMsg()) {
                  <div class="rounded-xl bg-[#991B1B]/60 border border-rose-400/40 px-3 py-2 text-xs text-rose-100">
                    {{ feedbackMsg() }}
                  </div>
                }

                <button
                  type="submit"
                  [disabled]="joining()"
                  class="w-full py-3.5 rounded-xl font-extrabold text-[#0F172A] bg-gradient-to-r from-[#F5D77A] via-[#D4AF37] to-[#E5C158] hover:brightness-110 transition cursor-pointer shadow-lg shadow-[#D4AF37]/25 disabled:opacity-50"
                >
                  {{ joining() ? 'Entrando...' : '🎄 Entrar na Sala' }}
                </button>
              </form>

              <div class="mt-4 text-center">
                <a routerLink="/" class="text-xs text-[#FFFDF7]/55 hover:text-[#D4AF37]">
                  ← Ver Tela da TV
                </a>
              </div>
            </div>
          </main>
        } @else {
          <!-- ================================================================
               PARTICIPANTE CONECTADO
               ================================================================ -->
          <header class="relative z-30 pt-9 px-4 pb-3 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <div
                class="w-11 h-11 rounded-full flex items-center justify-center text-2xl border-2 border-[#D4AF37]/70 shadow"
                [style.background]="'radial-gradient(circle at 30% 30%, #FFFDF7, ' + me()!.ornament_color + ' 60%, #0F172A)'"
              >
                {{ me()!.avatar }}
              </div>
              <div>
                <div class="font-bold text-base leading-tight">{{ me()!.name }}</div>
                <div class="text-[11px] text-[#D4AF37]">
                  @if (me()!.team === 'A') {
                    🌟 {{ sb.room()?.team_a_name }}
                  } @else if (me()!.team === 'B') {
                    🔔 {{ sb.room()?.team_b_name }}
                  } @else {
                    Sala {{ sb.room()?.code }}
                  }
                </div>
              </div>
            </div>

            <button
              type="button"
              (click)="leaveDevice()"
              class="text-[11px] px-3 py-1.5 rounded-xl glass-card text-[#FFFDF7]/70 hover:text-rose-300 cursor-pointer"
            >
              Sair
            </button>
          </header>

          <main class="relative z-30 flex-1 px-4 space-y-4 max-w-lg w-full mx-auto">
            <!-- BANNER MEIA-NOITE SE ESTIVER ATIVO -->
            @if (sb.room()?.active_view === 'midnight') {
              <div class="glass-gold rounded-3xl p-6 text-center animate-pop-in">
                <div class="text-5xl mb-2 animate-bell inline-block">🔔</div>
                <h2 class="text-2xl font-extrabold font-natal text-gold-gradient">FELIZ NATAL!</h2>
                <p class="text-sm text-[#FFFDF7]/90 mt-2">
                  Olhe para a TV e cante junto “Sino de Belém”! ✨
                </p>
                <div class="mt-4 flex justify-center gap-2">
                  @for (e of ['🔔', '⭐', '🎄', '❤️', '🎆']; track e) {
                    <button
                      type="button"
                      (click)="cheer(e)"
                      class="w-11 h-11 rounded-2xl glass-card text-xl active:scale-90 transition cursor-pointer"
                    >
                      {{ e }}
                    </button>
                  }
                </div>
              </div>
            }

            <!-- ABA 1: QUIZ BÍBLICO -->
            @if (activeTab() === 'quiz') {
              @if (sb.room()?.active_view === 'quiz' && sb.activeGame(); as game) {
                <div class="space-y-4 animate-pop-in">
                  <!-- Status da Rodada -->
                  <div class="glass-card rounded-2xl px-4 py-3 flex items-center justify-between text-xs">
                    <span class="font-bold text-[#D4AF37]">
                      ✝️ Pergunta {{ game.current_question_index + 1 }} / {{ game.question_ids.length }}
                    </span>
                    <span class="font-semibold text-[#FFFDF7]/80">
                      {{ game.mode === 'teams' ? '⚔️ Times 1v1' : '🏆 Individual' }}
                    </span>
                  </div>

                  <!-- INTRO -->
                  @if (game.status === 'question_intro') {
                    @if (game.mode === 'teams') {
                      @if (amIDuelist()) {
                        <div class="glass-gold rounded-3xl p-6 text-center border-2 border-[#D4AF37] animate-pulse">
                          <div class="text-5xl mb-2">⚔️🔥</div>
                          <h2 class="text-2xl font-extrabold font-natal text-gold-gradient">
                            É A SUA VEZ NO DUELO 1v1!
                          </h2>
                          <p class="text-sm text-[#FFFDF7]/90 mt-2">
                            Você foi escolhido(a) para representar
                            <strong>{{ me()!.team === 'A' ? sb.room()?.team_a_name : sb.room()?.team_b_name }}</strong>
                            nesta questão! Prepare o dedo!
                          </p>
                        </div>
                      } @else {
                        <div class="glass-card rounded-3xl p-6 text-center space-y-4">
                          <div class="text-4xl">📣</div>
                          <h2 class="text-xl font-bold text-[#D4AF37]">Sua vez de torcer!</h2>
                          <p class="text-sm text-[#FFFDF7]/80">
                            Neste duelo 1v1 jogam:<br />
                            <strong class="text-amber-300">{{ sb.teamADuelist()?.avatar }} {{ sb.teamADuelist()?.name }}</strong>
                            vs
                            <strong class="text-rose-300">{{ sb.teamBDuelist()?.avatar }} {{ sb.teamBDuelist()?.name }}</strong>
                          </p>
                          <div class="pt-2">
                            <div class="text-xs text-[#FFFDF7]/65 mb-2">Mande energia para a TV:</div>
                            <div class="flex justify-center gap-2">
                              @for (e of ['🔥', '👏', '⭐', '🙏', '💪', '🎄']; track e) {
                                <button
                                  type="button"
                                  (click)="cheer(e)"
                                  class="w-11 h-11 rounded-2xl glass-gold text-xl active:scale-90 transition cursor-pointer"
                                >
                                  {{ e }}
                                </button>
                              }
                            </div>
                          </div>
                        </div>
                      }
                    } @else {
                      <div class="glass-gold rounded-3xl p-6 text-center">
                        <div class="text-5xl mb-2">📱✝️</div>
                        <h2 class="text-xl font-bold text-[#F5D77A]">Prepare-se!</h2>
                        <p class="text-sm text-[#FFFDF7]/80 mt-2">
                          A pergunta {{ game.current_question_index + 1 }} de {{ game.question_ids.length }} já vai aparecer!
                        </p>
                      </div>
                    }
                  }

                  <!-- PERGUNTA ATIVA -->
                  @if (game.status === 'question_active' && sb.currentQuestion(); as q) {
                    @if (game.mode === 'teams' && !amIDuelist()) {
                      <!-- MODO TORCIDA (BLOQUEADO PARA NÃO-DUELISTAS) -->
                      <div class="glass-card rounded-3xl p-6 text-center space-y-4 border border-[#D4AF37]/30">
                        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-xs font-bold text-[#D4AF37]">
                          ⚔️ Duelo 1v1 em andamento
                        </div>
                        <p class="text-base font-bold text-[#FFFDF7]">{{ q.question }}</p>
                        <div class="rounded-2xl bg-[#0F172A]/70 p-3 text-xs text-[#FFFDF7]/80">
                          🔒 Apenas <strong>{{ sb.teamADuelist()?.name }}</strong> e <strong>{{ sb.teamBDuelist()?.name }}</strong> podem responder esta questão.
                        </div>
                        <div>
                          <div class="text-xs text-[#D4AF37] font-bold mb-2">Torça ao vivo na TV! 📣</div>
                          <div class="flex justify-center gap-2">
                            @for (e of ['🔥', '👏', '⭐', '🙏', '💪', '❤️']; track e) {
                              <button
                                type="button"
                                (click)="cheer(e)"
                                class="w-12 h-12 rounded-2xl glass-gold text-2xl active:scale-90 transition cursor-pointer"
                              >
                                {{ e }}
                              </button>
                            }
                          </div>
                        </div>
                      </div>
                    } @else {
                      <!-- JOGADOR HABILITADO A RESPONDER -->
                      <div class="space-y-3">
                        <div class="glass-gold rounded-2xl p-4">
                          <div class="flex items-center justify-between text-xs font-bold mb-2">
                            <span class="text-[#D4AF37]">{{ q.category }}</span>
                            <span
                              class="text-sm font-black tabular-nums"
                              [class.text-rose-400]="secondsLeft() <= 5"
                              [class.text-[#F5D77A]]="secondsLeft() > 5"
                            >
                              ⏱️ {{ secondsLeft() }}s
                            </span>
                          </div>
                          <p class="text-base font-bold leading-snug">{{ q.question }}</p>
                        </div>

                        @if (myCurrentAnswer(); as ans) {
                          <div class="glass-green rounded-3xl p-6 text-center animate-pop-in">
                            <div class="text-4xl mb-2">✅</div>
                            <h3 class="text-lg font-bold text-[#F5D77A]">
                              Resposta “{{ ans.selected_option }}” enviada!
                            </h3>
                            <p class="text-xs text-[#FFFDF7]/80 mt-1">
                              Olhe para a TV e aguarde a revelação...
                            </p>
                          </div>
                        } @else {
                          <div class="grid grid-cols-1 gap-3">
                            @for (opt of getOptions(q); track opt.key) {
                              <button
                                type="button"
                                (click)="answer(opt.key)"
                                [disabled]="submittingAnswer() || secondsLeft() <= 0"
                                class="w-full text-left rounded-2xl p-4 border-2 transition active:scale-[0.98] cursor-pointer flex items-center gap-3.5 disabled:opacity-50"
                                [class]="getMobileOptionClass(opt.key)"
                              >
                                <span class="w-10 h-10 shrink-0 rounded-xl bg-[#0F172A]/60 border border-[#FFFDF7]/30 flex items-center justify-center font-black text-lg">
                                  {{ opt.key }}
                                </span>
                                <span class="font-bold text-sm leading-snug">{{ opt.text }}</span>
                              </button>
                            }
                          </div>
                        }

                        @if (answerError()) {
                          <div class="rounded-xl bg-[#991B1B]/60 border border-rose-400/40 px-3 py-2 text-xs text-rose-100">
                            {{ answerError() }}
                          </div>
                        }
                      </div>
                    }
                  }

                  <!-- REVELAÇÃO DA RESPOSTA -->
                  @if (game.status === 'question_reveal' && sb.currentQuestion(); as q) {
                    <div class="glass-gold rounded-3xl p-6 text-center space-y-3 animate-pop-in">
                      @if (myCurrentAnswer(); as ans) {
                        @if (ans.is_correct) {
                          <div class="text-5xl">🎉✅</div>
                          <h3 class="text-2xl font-extrabold text-emerald-300">Você Acertou!</h3>
                          <div class="text-xl font-black text-[#D4AF37]">+{{ ans.points_earned }} pontos</div>
                        } @else {
                          <div class="text-5xl">😅❌</div>
                          <h3 class="text-xl font-extrabold text-rose-300">Não foi dessa vez!</h3>
                          <p class="text-xs text-[#FFFDF7]/80">
                            Você marcou {{ ans.selected_option }} • Resposta certa: <strong class="text-emerald-300">{{ q.correct_option }}</strong>
                          </p>
                        }
                      } @else {
                        <div class="text-4xl">📖</div>
                        <h3 class="text-lg font-bold text-[#F5D77A]">
                          Resposta Certa: {{ q.correct_option }}
                        </h3>
                      }

                      <div class="rounded-2xl bg-[#0F172A]/65 p-4 text-left text-xs space-y-1">
                        <div class="font-bold text-[#D4AF37]">📖 {{ q.biblical_reference }}</div>
                        <p class="text-[#FFFDF7]/90 leading-relaxed">{{ q.explanation }}</p>
                      </div>
                    </div>
                  }

                  <!-- PLACAR / PÓDIO -->
                  @if (game.status === 'leaderboard' || game.status === 'podium') {
                    <div class="glass-gold rounded-3xl p-6 text-center space-y-3">
                      <div class="text-5xl">{{ game.status === 'podium' ? '🏆👑' : '📊' }}</div>
                      <h3 class="text-2xl font-bold font-natal text-gold-gradient">
                        {{ game.status === 'podium' ? 'Fim de Jogo! Olhe o Pódio na TV!' : 'Placar na TV!' }}
                      </h3>
                      @if (game.mode === 'teams') {
                        <div class="grid grid-cols-2 gap-3 pt-2">
                          <div class="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-3">
                            <div class="text-xs text-amber-200 font-bold">{{ sb.room()?.team_a_name }}</div>
                            <div class="text-2xl font-black text-[#F5D77A]">{{ game.team_a_score }}</div>
                          </div>
                          <div class="rounded-2xl bg-rose-500/15 border border-rose-400/40 p-3">
                            <div class="text-xs text-rose-200 font-bold">{{ sb.room()?.team_b_name }}</div>
                            <div class="text-2xl font-black text-[#F5D77A]">{{ game.team_b_score }}</div>
                          </div>
                        </div>
                      } @else {
                        <div class="rounded-2xl bg-[#0F172A]/65 p-4">
                          <div class="text-xs text-[#FFFDF7]/70">Sua Pontuação Total</div>
                          <div class="text-3xl font-black text-[#D4AF37]">{{ myTotalPoints() }} pts</div>
                        </div>
                      }
                    </div>
                  }
                </div>
              } @else {
                <!-- AGUARDANDO INÍCIO DO QUIZ -->
                <div class="glass-card rounded-3xl p-6 text-center space-y-4 animate-pop-in">
                  <div class="text-5xl">🎄✝️</div>
                  <h2 class="text-xl font-bold font-natal text-gold-gradient">
                    Você já está na sala!
                  </h2>
                  <p class="text-sm text-[#FFFDF7]/80">
                    Seu enfeite <strong>{{ me()!.avatar }} {{ me()!.name }}</strong> já está brilhando na Árvore da TV!
                    Aguarde o Administrador iniciar o Quiz Bíblico Natalino.
                  </p>
                  <div class="pt-2 border-t border-[#FFFDF7]/10">
                    <div class="text-xs text-[#D4AF37] font-bold mb-2">
                      Enquanto espera, mande reações para a TV ou envie fotos no Mural!
                    </div>
                    <div class="flex justify-center gap-2">
                      @for (e of ['🎄', '⭐', '🎅', '❤️', '🔔']; track e) {
                        <button
                          type="button"
                          (click)="cheer(e)"
                          class="w-11 h-11 rounded-2xl glass-gold text-xl active:scale-90 transition cursor-pointer"
                        >
                          {{ e }}
                        </button>
                      }
                    </div>
                  </div>
                </div>
              }
            }

            <!-- ABA 2: MURAL DE FOTOS & MENSAGENS -->
            @if (activeTab() === 'photos') {
              <div class="space-y-4 animate-pop-in">
                <section class="glass-gold rounded-3xl p-5 space-y-4">
                  <h2 class="text-lg font-bold text-[#F5D77A] flex items-center gap-2">
                    <span>📸</span> Enviar Foto ou Mensagem para a TV
                  </h2>

                  <div class="space-y-3">
                    <label
                      class="block w-full rounded-2xl border-2 border-dashed border-[#D4AF37]/50 bg-[#0F172A]/60 p-4 text-center cursor-pointer hover:border-[#D4AF37] transition"
                    >
                      <input
                        type="file"
                        accept="image/*"
                        (change)="onFileSelected($event)"
                        class="hidden"
                      />
                      @if (photoPreview()) {
                        <img
                          [src]="photoPreview()!"
                          alt="Prévia"
                          class="max-h-52 mx-auto rounded-xl object-cover border-2 border-[#FFFDF7]"
                        />
                        <div class="text-xs text-[#D4AF37] mt-2 font-semibold">Toque para trocar a foto</div>
                      } @else {
                        <div class="text-3xl mb-1">📷</div>
                        <div class="text-sm font-bold text-[#FFFDF7]">Tirar Foto ou Escolher da Galeria</div>
                        <div class="text-[11px] text-[#FFFDF7]/60 mt-0.5">Opcional — você também pode enviar só uma mensagem</div>
                      }
                    </label>

                    <textarea
                      [(ngModel)]="photoMessage"
                      rows="3"
                      maxlength="220"
                      placeholder="Escreva uma mensagem de Feliz Natal para aparecer na TV..."
                      class="w-full rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-4 py-3 text-sm text-[#FFFDF7] focus:outline-none focus:border-[#D4AF37]"
                    ></textarea>

                    @if (photoStatus()) {
                      <div class="rounded-xl bg-emerald-900/60 border border-emerald-400/40 px-3 py-2 text-xs text-emerald-100">
                        {{ photoStatus() }}
                      </div>
                    }

                    <button
                      type="button"
                      (click)="submitPhoto()"
                      [disabled]="uploadingPhoto() || (!selectedFile() && !photoMessage.trim())"
                      class="w-full py-3 rounded-xl font-extrabold text-[#0F172A] bg-gradient-to-r from-[#F5D77A] to-[#D4AF37] disabled:opacity-45 cursor-pointer"
                    >
                      {{ uploadingPhoto() ? 'Enviando...' : '✨ Enviar para o Mural da TV' }}
                    </button>
                  </div>
                </section>

                <!-- Feed Recente do Mural -->
                <section class="space-y-3">
                  <h3 class="text-xs font-bold uppercase tracking-widest text-[#D4AF37] px-1">
                    Recentes no Mural ({{ sb.approvedPhotos().length }})
                  </h3>
                  @for (item of sb.approvedPhotos().slice(0, 15); track item.id) {
                    <article class="glass-card rounded-2xl p-4 space-y-2.5">
                      <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2 font-bold text-sm">
                          <span class="text-xl">{{ item.author_avatar }}</span>
                          <span>{{ item.author_name }}</span>
                        </div>
                        <button
                          type="button"
                          (click)="sb.likePhoto(item.id)"
                          class="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/35 text-xs font-bold text-rose-200 active:scale-95 transition cursor-pointer"
                        >
                          ❤️ {{ item.likes }}
                        </button>
                      </div>
                      @if (item.photo_url) {
                        <img [src]="item.photo_url" [alt]="item.author_name" class="w-full max-h-64 object-cover rounded-xl" />
                      }
                      @if (item.message) {
                        <p class="text-sm text-[#FFFDF7]/90">“{{ item.message }}”</p>
                      }
                    </article>
                  }
                </section>
              </div>
            }

            <!-- ABA 3: MEU ENFEITE NA ÁRVORE & ESCOLHA DE EQUIPE -->
            @if (activeTab() === 'tree') {
              <div class="space-y-4 animate-pop-in">
                <!-- Personalizar Bolinha da Árvore -->
                <section class="glass-green rounded-3xl p-5 space-y-4">
                  <h2 class="text-lg font-bold text-[#F5D77A]">🎄 Meu Enfeite na Árvore da TV</h2>

                  <div>
                    <label class="block text-xs font-bold uppercase text-[#D4AF37] mb-2">Cor da Bolinha</label>
                    <div class="flex flex-wrap gap-2.5">
                      @for (c of ornamentColors; track c.hex) {
                        <button
                          type="button"
                          (click)="editColor.set(c.hex)"
                          class="w-10 h-10 rounded-full border-2 transition cursor-pointer"
                          [style.background]="c.hex"
                          [class.border-[#FFFDF7]]="editColor() === c.hex"
                          [class.scale-115]="editColor() === c.hex"
                          [class.border-transparent]="editColor() !== c.hex"
                          [attr.title]="c.name"
                        ></button>
                      }
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold uppercase text-[#D4AF37] mb-1.5">
                      Mensagem / Desejo de Natal
                    </label>
                    <input
                      type="text"
                      [(ngModel)]="editWish"
                      maxlength="80"
                      placeholder="Escreva seu desejo para aparecer na árvore..."
                      class="w-full rounded-xl bg-[#0F172A]/80 border border-[#FFFDF7]/20 px-4 py-2.5 text-sm text-[#FFFDF7] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <button
                    type="button"
                    (click)="saveOrnament()"
                    class="w-full py-3 rounded-xl font-bold text-[#0F172A] bg-gradient-to-r from-[#F5D77A] to-[#D4AF37] cursor-pointer"
                  >
                    ✨ Atualizar na Árvore da TV
                  </button>

                  @if (wishSavedMsg()) {
                    <p class="text-xs text-emerald-300 text-center">{{ wishSavedMsg() }}</p>
                  }
                </section>

                <!-- Equipes (Com limite dinâmico de integrantes!) -->
                <section class="glass-card rounded-3xl p-5 space-y-3">
                  <div class="flex items-center justify-between">
                    <h2 class="text-base font-bold text-[#D4AF37]">⚔️ Equipes do Quiz (1v1)</h2>
                    <span class="text-[11px] text-[#FFFDF7]/65">
                      Máx. {{ sb.maxPerTeam() }} por equipe
                    </span>
                  </div>
                  <p class="text-xs text-[#FFFDF7]/75">
                    Escolha uma equipe ou aguarde o Administrador sortear automaticamente:
                  </p>

                  <div class="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      (click)="pickTeam('A')"
                      class="rounded-2xl p-4 border-2 text-center transition cursor-pointer"
                      [class.bg-amber-500/25]="me()!.team === 'A'"
                      [class.border-amber-400]="me()!.team === 'A'"
                      [class.bg-[#0F172A]/60]="me()!.team !== 'A'"
                      [class.border-[#FFFDF7]/15]="me()!.team !== 'A'"
                    >
                      <div class="text-2xl mb-1">🌟</div>
                      <div class="font-bold text-sm text-amber-200">{{ sb.room()?.team_a_name }}</div>
                      <div class="text-xs text-[#FFFDF7]/70 mt-1">
                        {{ sb.teamAParticipants().length }} / {{ sb.maxPerTeam() }}
                      </div>
                    </button>

                    <button
                      type="button"
                      (click)="pickTeam('B')"
                      class="rounded-2xl p-4 border-2 text-center transition cursor-pointer"
                      [class.bg-rose-500/25]="me()!.team === 'B'"
                      [class.border-rose-400]="me()!.team === 'B'"
                      [class.bg-[#0F172A]/60]="me()!.team !== 'B'"
                      [class.border-[#FFFDF7]/15]="me()!.team !== 'B'"
                    >
                      <div class="text-2xl mb-1">🔔</div>
                      <div class="font-bold text-sm text-rose-200">{{ sb.room()?.team_b_name }}</div>
                      <div class="text-xs text-[#FFFDF7]/70 mt-1">
                        {{ sb.teamBParticipants().length }} / {{ sb.maxPerTeam() }}
                      </div>
                    </button>
                  </div>

                  @if (teamMsg()) {
                    <div class="rounded-xl bg-amber-900/50 border border-amber-400/40 px-3 py-2 text-xs text-amber-100">
                      {{ teamMsg() }}
                    </div>
                  }
                </section>
              </div>
            }
          </main>

          <!-- BARRA DE NAVEGAÇÃO INFERIOR DO CELULAR -->
          <nav class="fixed bottom-0 inset-x-0 z-40 px-3 pb-3 pt-1">
            <div class="max-w-lg mx-auto glass-card rounded-2xl p-1.5 grid grid-cols-3 gap-1 border border-[#D4AF37]/30">
              <button
                type="button"
                (click)="activeTab.set('quiz')"
                class="py-2.5 rounded-xl text-xs font-bold flex flex-col items-center gap-0.5 transition cursor-pointer"
                [class.bg-[#D4AF37]/25]="activeTab() === 'quiz'"
                [class.text-[#F5D77A]]="activeTab() === 'quiz'"
                [class.text-[#FFFDF7]/70]="activeTab() !== 'quiz'"
              >
                <span class="text-lg">✝️</span>
                <span>Quiz</span>
              </button>

              <button
                type="button"
                (click)="activeTab.set('photos')"
                class="py-2.5 rounded-xl text-xs font-bold flex flex-col items-center gap-0.5 transition cursor-pointer"
                [class.bg-[#D4AF37]/25]="activeTab() === 'photos'"
                [class.text-[#F5D77A]]="activeTab() === 'photos'"
                [class.text-[#FFFDF7]/70]="activeTab() !== 'photos'"
              >
                <span class="text-lg">📸</span>
                <span>Mural</span>
              </button>

              <button
                type="button"
                (click)="activeTab.set('tree')"
                class="py-2.5 rounded-xl text-xs font-bold flex flex-col items-center gap-0.5 transition cursor-pointer"
                [class.bg-[#D4AF37]/25]="activeTab() === 'tree'"
                [class.text-[#F5D77A]]="activeTab() === 'tree'"
                [class.text-[#FFFDF7]/70]="activeTab() !== 'tree'"
              >
                <span class="text-lg">🎄</span>
                <span>Árvore & Time</span>
              </button>
            </div>
          </nav>
        }
      </div>
    }
  `,
})
export class MobileComponent implements OnInit, OnDestroy {
  readonly sb = inject(SupabaseService);
  private readonly audio = inject(AudioService);
  private readonly route = inject(ActivatedRoute);

  readonly avatars = CHRISTMAS_AVATARS;
  readonly ornamentColors = ORNAMENT_COLORS;

  readonly participantId = signal<string | null>(null);
  readonly activeTab = signal<'quiz' | 'photos' | 'tree'>('quiz');

  // Join form
  joinName = '';
  joinWish = '';
  readonly selectedAvatar = signal<string>('🎅');
  readonly joining = signal(false);
  readonly feedbackMsg = signal<string | null>(null);

  // Quiz state
  readonly secondsLeft = signal(20);
  readonly submittingAnswer = signal(false);
  readonly answerError = signal<string | null>(null);
  private timerInterval: number | null = null;

  // Photos state
  photoMessage = '';
  readonly selectedFile = signal<File | null>(null);
  readonly photoPreview = signal<string | null>(null);
  readonly uploadingPhoto = signal(false);
  readonly photoStatus = signal<string | null>(null);

  // Tree / Ornament edit
  editWish = '';
  readonly editColor = signal<string>('#D4AF37');
  readonly wishSavedMsg = signal<string | null>(null);
  readonly teamMsg = signal<string | null>(null);

  readonly me = computed<Participant | null>(() => {
    const id = this.participantId();
    if (!id) return null;
    return this.sb.participants().find((p) => p.id === id) ?? null;
  });

  readonly amIDuelist = computed(() => {
    const game = this.sb.activeGame();
    const myId = this.me()?.id;
    if (!game || !myId) return false;
    return game.team_a_duelist_id === myId || game.team_b_duelist_id === myId;
  });

  readonly myCurrentAnswer = computed(() => {
    const myId = this.me()?.id;
    if (!myId) return null;
    return this.sb.currentQuestionAnswers().find((a) => a.participant_id === myId) ?? null;
  });

  readonly myTotalPoints = computed(() => {
    const myId = this.me()?.id;
    if (!myId) return 0;
    const entry = this.sb.leaderboard().find((l) => l.participant.id === myId);
    return entry?.totalPoints ?? 0;
  });

  async ngOnInit(): Promise<void> {
    const sala = this.route.snapshot.queryParamMap.get('sala') || undefined;
    if (this.sb.isConfigured()) {
      await this.sb.connectRoom(sala);
      this.restoreParticipant();
    }
    this.timerInterval = window.setInterval(() => this.tickTimer(), 250);
  }

  ngOnDestroy(): void {
    if (this.timerInterval !== null) window.clearInterval(this.timerInterval);
  }

  async onConfigured(): Promise<void> {
    const sala = this.route.snapshot.queryParamMap.get('sala') || undefined;
    await this.sb.connectRoom(sala);
    this.restoreParticipant();
  }

  private restoreParticipant(): void {
    const saved = localStorage.getItem(LOCAL_PARTICIPANT_KEY);
    if (saved) {
      const exists = this.sb.participants().find((p) => p.id === saved);
      if (exists) {
        this.participantId.set(exists.id);
        this.editWish = exists.wish || '';
        this.editColor.set(exists.ornament_color || '#D4AF37');
      } else {
        localStorage.removeItem(LOCAL_PARTICIPANT_KEY);
      }
    }
  }

  private tickTimer(): void {
    const game = this.sb.activeGame();
    if (!game || game.status !== 'question_active' || !game.question_started_at) {
      this.secondsLeft.set(game?.time_per_question ?? 20);
      return;
    }
    const totalMs = Math.max(1000, game.time_per_question * 1000);
    const elapsed = Date.now() - new Date(game.question_started_at).getTime();
    this.secondsLeft.set(Math.max(0, Math.ceil((totalMs - elapsed) / 1000)));
  }

  async join(): Promise<void> {
    this.feedbackMsg.set(null);
    if (!this.joinName.trim()) {
      this.feedbackMsg.set('Digite seu nome para entrar na sala.');
      return;
    }
    this.joining.set(true);
    try {
      const created = await this.sb.joinRoom(this.joinName, this.selectedAvatar(), this.joinWish);
      localStorage.setItem(LOCAL_PARTICIPANT_KEY, created.id);
      this.participantId.set(created.id);
      this.editWish = created.wish || '';
      this.editColor.set(created.ornament_color);
      this.audio.unlock();
    } catch (err: unknown) {
      this.feedbackMsg.set(err instanceof Error ? err.message : 'Erro ao entrar na sala.');
    } finally {
      this.joining.set(false);
    }
  }

  leaveDevice(): void {
    localStorage.removeItem(LOCAL_PARTICIPANT_KEY);
    this.participantId.set(null);
  }

  async answer(option: QuizOption): Promise<void> {
    const participant = this.me();
    if (!participant || this.submittingAnswer()) return;
    this.answerError.set(null);
    this.submittingAnswer.set(true);
    try {
      const res = await this.sb.submitAnswer(participant, option);
      if (!res.ok) {
        this.answerError.set(res.message || 'Não foi possível enviar a resposta.');
      } else if (res.isCorrect) {
        this.audio.playCorrectChime();
      } else {
        this.audio.playWrongTone();
      }
    } finally {
      this.submittingAnswer.set(false);
    }
  }

  async cheer(emoji: string): Promise<void> {
    const p = this.me();
    if (!p) return;
    await this.sb.sendCheer(p.name, p.avatar, emoji, p.team);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;
    this.selectedFile.set(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => this.photoPreview.set(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      this.photoPreview.set(null);
    }
  }

  async submitPhoto(): Promise<void> {
    const p = this.me();
    if (!p) return;
    this.uploadingPhoto.set(true);
    this.photoStatus.set(null);
    try {
      await this.sb.sendPhotoOrMessage(p, this.photoMessage, this.selectedFile());
      this.photoMessage = '';
      this.selectedFile.set(null);
      this.photoPreview.set(null);
      const moderated = this.sb.room()?.photo_moderation;
      this.photoStatus.set(
        moderated
          ? '✅ Enviado! Aguardando aprovação do Administrador para aparecer na TV.'
          : '✅ Publicado no Mural da TV em tempo real!'
      );
    } catch (err: unknown) {
      this.photoStatus.set(err instanceof Error ? err.message : 'Erro ao enviar foto.');
    } finally {
      this.uploadingPhoto.set(false);
    }
  }

  async saveOrnament(): Promise<void> {
    const p = this.me();
    if (!p) return;
    await this.sb.updateParticipantWish(p.id, this.editWish, this.editColor());
    this.wishSavedMsg.set('✨ Seu enfeite foi atualizado na Árvore da TV!');
    window.setTimeout(() => this.wishSavedMsg.set(null), 3000);
  }

  async pickTeam(team: TeamKey): Promise<void> {
    const p = this.me();
    if (!p) return;
    this.teamMsg.set(null);
    const res = await this.sb.assignParticipantTeam(p.id, team);
    if (!res.ok) {
      this.teamMsg.set(res.message || 'Não foi possível entrar nesta equipe.');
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

  getMobileOptionClass(key: QuizOption): string {
    switch (key) {
      case 'A':
        return 'bg-[#0B3D2E]/85 border-emerald-400/55 hover:brightness-110';
      case 'B':
        return 'bg-[#991B1B]/80 border-rose-400/55 hover:brightness-110';
      case 'C':
        return 'bg-amber-700/70 border-[#D4AF37]/65 hover:brightness-110';
      case 'D':
        return 'bg-slate-800/85 border-sky-400/55 hover:brightness-110';
    }
  }
}
