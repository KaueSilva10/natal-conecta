import { Injectable, computed, signal } from '@angular/core';
import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import {
  ActiveView,
  CheerEvent,
  LeaderboardEntry,
  ORNAMENT_COLORS,
  Participant,
  PhotoMessage,
  QUESTIONS_PER_GAME,
  QuizAnswer,
  QuizDifficulty,
  QuizGame,
  QuizMode,
  QuizOption,
  QuizQuestion,
  Room,
  TeamKey,
} from '../models/natal.models';

const STORAGE_URL_KEY = 'natal_conecta_supabase_url';
const STORAGE_ANON_KEY = 'natal_conecta_supabase_anon_key';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private client: SupabaseClient | null = null;
  private roomChannel: RealtimeChannel | null = null;
  private broadcastChannel: RealtimeChannel | null = null;

  readonly isConfigured = signal(false);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  readonly room = signal<Room | null>(null);
  readonly participants = signal<Participant[]>([]);
  readonly questions = signal<QuizQuestion[]>([]);
  readonly activeGame = signal<QuizGame | null>(null);
  readonly answers = signal<QuizAnswer[]>([]);
  readonly photos = signal<PhotoMessage[]>([]);
  readonly liveCheers = signal<CheerEvent[]>([]);

  // Computed helpers
  readonly onlineParticipants = computed(() =>
    this.participants().filter((p) => p.is_online)
  );

  readonly teamAParticipants = computed(() =>
    this.participants().filter((p) => p.team === 'A')
  );

  readonly teamBParticipants = computed(() =>
    this.participants().filter((p) => p.team === 'B')
  );

  readonly unassignedParticipants = computed(() =>
    this.participants().filter((p) => !p.team)
  );

  /** Máximo dinâmico de integrantes por equipe conforme o total na sala */
  readonly maxPerTeam = computed(() => {
    const total = this.participants().length;
    return Math.max(1, Math.ceil(total / 2));
  });

  readonly approvedPhotos = computed(() =>
    this.photos().filter((p) => p.is_approved)
  );

  readonly pendingPhotos = computed(() =>
    this.photos().filter((p) => !p.is_approved)
  );

  readonly currentQuestion = computed<QuizQuestion | null>(() => {
    const game = this.activeGame();
    if (!game || !game.question_ids?.length) return null;
    const qId = game.question_ids[game.current_question_index];
    if (!qId) return null;
    return this.questions().find((q) => q.id === qId) ?? null;
  });

  readonly currentQuestionAnswers = computed<QuizAnswer[]>(() => {
    const game = this.activeGame();
    if (!game) return [];
    return this.answers().filter(
      (a) => a.game_id === game.id && a.question_index === game.current_question_index
    );
  });

  readonly teamADuelist = computed<Participant | null>(() => {
    const id = this.activeGame()?.team_a_duelist_id;
    if (!id) return null;
    return this.participants().find((p) => p.id === id) ?? null;
  });

  readonly teamBDuelist = computed<Participant | null>(() => {
    const id = this.activeGame()?.team_b_duelist_id;
    if (!id) return null;
    return this.participants().find((p) => p.id === id) ?? null;
  });

  readonly leaderboard = computed<LeaderboardEntry[]>(() => {
    const game = this.activeGame();
    const list = this.participants();
    if (!game) return [];

    const gameAnswers = this.answers().filter((a) => a.game_id === game.id);
    return list
      .map((participant) => {
        const pAnswers = gameAnswers.filter((a) => a.participant_id === participant.id);
        const totalPoints = pAnswers.reduce((acc, a) => acc + a.points_earned, 0);
        const correctCount = pAnswers.filter((a) => a.is_correct).length;
        const avgResponseMs = pAnswers.length
          ? Math.round(pAnswers.reduce((acc, a) => acc + a.response_time_ms, 0) / pAnswers.length)
          : 0;
        return {
          participant,
          totalPoints,
          correctCount,
          answeredCount: pAnswers.length,
          avgResponseMs,
        };
      })
      .sort((a, b) => {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
        return a.avgResponseMs - b.avgResponseMs;
      });
  });

  constructor() {
    this.initClientFromConfig();
  }

  getStoredConfig(): { url: string; anonKey: string } {
    const envUrl = environment.supabaseUrl?.trim() || '';
    const envKey = environment.supabaseAnonKey?.trim() || '';
    if (envUrl && envKey) {
      return { url: envUrl, anonKey: envKey };
    }
    if (typeof window !== 'undefined') {
      const localUrl = localStorage.getItem(STORAGE_URL_KEY)?.trim() || '';
      const localKey = localStorage.getItem(STORAGE_ANON_KEY)?.trim() || '';
      if (localUrl && localKey) {
        return { url: localUrl, anonKey: localKey };
      }
    }
    return { url: '', anonKey: '' };
  }

  initClientFromConfig(): boolean {
    const { url, anonKey } = this.getStoredConfig();
    if (!url || !anonKey) {
      this.isConfigured.set(false);
      this.client = null;
      return false;
    }
    this.client = createClient(url, anonKey, {
      realtime: {
        params: { eventsPerSecond: 10 },
      },
    });
    this.isConfigured.set(true);
    this.error.set(null);
    return true;
  }

  saveRuntimeConfig(url: string, anonKey: string): boolean {
    const cleanUrl = url.trim().replace(/\/+$/, '');
    const cleanKey = anonKey.trim();
    if (!cleanUrl || !cleanKey) return false;
    localStorage.setItem(STORAGE_URL_KEY, cleanUrl);
    localStorage.setItem(STORAGE_ANON_KEY, cleanKey);
    return this.initClientFromConfig();
  }

  clearRuntimeConfig(): void {
    localStorage.removeItem(STORAGE_URL_KEY);
    localStorage.removeItem(STORAGE_ANON_KEY);
    this.disconnectRealtime();
    this.client = null;
    this.isConfigured.set(false);
  }

  private requireClient(): SupabaseClient {
    if (!this.client) {
      throw new Error('Supabase não configurado. Informe URL e Anon Key.');
    }
    return this.client;
  }

  /** Carrega a sala pelo código (ou cria a sala padrão NATAL2026) e ativa Realtime */
  async connectRoom(roomCode?: string): Promise<Room | null> {
    if (!this.client) return null;
    const code = (roomCode || environment.defaultRoomCode || 'NATAL2026').toUpperCase().trim();
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const sb = this.requireClient();
      let { data: existingRoom, error: roomErr } = await sb
        .from('rooms')
        .select('*')
        .eq('code', code)
        .maybeSingle();

      if (roomErr) throw roomErr;

      if (!existingRoom) {
        const { data: created, error: createErr } = await sb
          .from('rooms')
          .insert({
            code,
            title: 'Natal Conecta',
            active_view: 'lobby',
            team_a_name: 'Estrela de Belém',
            team_b_name: 'Sino de Natal',
            admin_pin: '2512',
          })
          .select()
          .single();
        if (createErr) throw createErr;
        existingRoom = created;
      }

      this.room.set(existingRoom as Room);
      await this.refreshAllData(existingRoom.id);
      this.subscribeRealtime(existingRoom.id);
      return existingRoom as Room;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao conectar ao Supabase.';
      this.error.set(msg);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async refreshAllData(roomId: string): Promise<void> {
    const sb = this.requireClient();

    const [participantsRes, questionsRes, gamesRes, photosRes] = await Promise.all([
      sb.from('participants').select('*').eq('room_id', roomId).order('created_at', { ascending: true }),
      sb.from('quiz_questions').select('*').order('created_at', { ascending: true }),
      sb.from('quiz_games').select('*').eq('room_id', roomId).order('created_at', { ascending: false }).limit(1),
      sb.from('photos_messages').select('*').eq('room_id', roomId).order('created_at', { ascending: false }),
    ]);

    if (participantsRes.data) this.participants.set(participantsRes.data as Participant[]);
    if (questionsRes.data) this.questions.set(questionsRes.data as QuizQuestion[]);
    if (photosRes.data) this.photos.set(photosRes.data as PhotoMessage[]);

    const latestGame = gamesRes.data?.[0] as QuizGame | undefined;
    this.activeGame.set(latestGame ?? null);

    if (latestGame) {
      const { data: ans } = await sb
        .from('quiz_answers')
        .select('*')
        .eq('game_id', latestGame.id)
        .order('created_at', { ascending: true });
      this.answers.set((ans as QuizAnswer[]) ?? []);
    } else {
      this.answers.set([]);
    }
  }

  private subscribeRealtime(roomId: string): void {
    this.disconnectRealtime();
    const sb = this.requireClient();

    this.roomChannel = sb
      .channel(`natal-room-${roomId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` },
        (payload) => {
          if (payload.new && Object.keys(payload.new).length > 0) {
            this.room.set(payload.new as Room);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'participants', filter: `room_id=eq.${roomId}` },
        () => {
          this.reloadParticipants(roomId);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'quiz_questions' },
        () => {
          this.reloadQuestions();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'quiz_games', filter: `room_id=eq.${roomId}` },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            this.activeGame.set(null);
            this.answers.set([]);
          } else if (payload.new) {
            const nextGame = payload.new as QuizGame;
            const prevId = this.activeGame()?.id;
            this.activeGame.set(nextGame);
            if (prevId !== nextGame.id) {
              this.reloadAnswers(nextGame.id);
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'quiz_answers' },
        () => {
          const gameId = this.activeGame()?.id;
          if (gameId) this.reloadAnswers(gameId);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'photos_messages', filter: `room_id=eq.${roomId}` },
        () => {
          this.reloadPhotos(roomId);
        }
      )
      .subscribe();

    // Canal Broadcast para torcida ao vivo no 1v1 e reações instantâneas
    this.broadcastChannel = sb
      .channel(`natal-broadcast-${roomId}`)
      .on('broadcast', { event: 'cheer' }, ({ payload }) => {
        const ev = payload as CheerEvent;
        this.liveCheers.update((curr) => [...curr.slice(-18), ev]);
        window.setTimeout(() => {
          this.liveCheers.update((curr) => curr.filter((c) => c.id !== ev.id));
        }, 2800);
      })
      .subscribe();
  }

  disconnectRealtime(): void {
    if (this.roomChannel && this.client) {
      this.client.removeChannel(this.roomChannel);
      this.roomChannel = null;
    }
    if (this.broadcastChannel && this.client) {
      this.client.removeChannel(this.broadcastChannel);
      this.broadcastChannel = null;
    }
  }

  private async reloadParticipants(roomId: string): Promise<void> {
    const { data } = await this.requireClient()
      .from('participants')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });
    if (data) this.participants.set(data as Participant[]);
  }

  private async reloadQuestions(): Promise<void> {
    const { data } = await this.requireClient()
      .from('quiz_questions')
      .select('*')
      .order('created_at', { ascending: true });
    if (data) this.questions.set(data as QuizQuestion[]);
  }

  private async reloadAnswers(gameId: string): Promise<void> {
    const { data } = await this.requireClient()
      .from('quiz_answers')
      .select('*')
      .eq('game_id', gameId)
      .order('created_at', { ascending: true });
    if (data) this.answers.set(data as QuizAnswer[]);
  }

  private async reloadPhotos(roomId: string): Promise<void> {
    const { data } = await this.requireClient()
      .from('photos_messages')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: false });
    if (data) this.photos.set(data as PhotoMessage[]);
  }

  // ==========================================================================
  // CONTROLE DA SALA (ADMIN & TV)
  // ==========================================================================
  async setActiveView(view: ActiveView): Promise<void> {
    const r = this.room();
    if (!r) return;
    await this.requireClient().from('rooms').update({ active_view: view }).eq('id', r.id);
  }

  async toggleStar(lit?: boolean): Promise<void> {
    const r = this.room();
    if (!r) return;
    const next = lit ?? !r.star_lit;
    await this.requireClient().from('rooms').update({ star_lit: next }).eq('id', r.id);
  }

  async triggerMidnight(): Promise<void> {
    const r = this.room();
    if (!r) return;
    await this.requireClient()
      .from('rooms')
      .update({
        active_view: 'midnight',
        star_lit: true,
        midnight_triggered: true,
        midnight_triggered_at: new Date().toISOString(),
      })
      .eq('id', r.id);
  }

  async resetMidnight(): Promise<void> {
    const r = this.room();
    if (!r) return;
    await this.requireClient()
      .from('rooms')
      .update({
        active_view: 'lobby',
        midnight_triggered: false,
      })
      .eq('id', r.id);
  }

  async updateRoomSettings(patch: Partial<Room>): Promise<void> {
    const r = this.room();
    if (!r) return;
    await this.requireClient().from('rooms').update(patch).eq('id', r.id);
  }

  async uploadCustomAudio(file: File): Promise<string> {
    const sb = this.requireClient();
    const r = this.room();
    if (!r) throw new Error('Sala não conectada.');
    const ext = file.name.split('.').pop() || 'mp3';
    const path = `${r.code}/sino-de-belem-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from('natal-audio').upload(path, file, { upsert: true });
    if (error) throw error;
    const { data } = sb.storage.from('natal-audio').getPublicUrl(path);
    await this.updateRoomSettings({ custom_audio_url: data.publicUrl });
    return data.publicUrl;
  }

  // ==========================================================================
  // PARTICIPANTES & ÁRVORE INTERATIVA & EQUIPES
  // ==========================================================================
  private computeOrnamentCoords(index: number): { x: number; y: number } {
    // Distribui as bolinhas harmoniosamente dentro da silhueta triangular da Árvore de Natal
    const rows = [
      { y: 24, xs: [50] },
      { y: 34, xs: [42, 58] },
      { y: 44, xs: [35, 50, 65] },
      { y: 55, xs: [29, 43, 57, 71] },
      { y: 66, xs: [24, 37, 50, 63, 76] },
      { y: 76, xs: [20, 32, 44, 56, 68, 80] },
      { y: 84, xs: [18, 29, 40, 50, 60, 71, 82] },
    ];
    const allSlots: Array<{ x: number; y: number }> = [];
    for (const row of rows) {
      for (const x of row.xs) {
        allSlots.push({ x, y: row.y });
      }
    }
    if (index < allSlots.length) {
      return allSlots[index];
    }
    // Posição aleatória válida dentro do triângulo para salas muito grandes
    const y = 26 + Math.random() * 58;
    const halfWidth = ((y - 16) / 72) * 34;
    const x = 50 + (Math.random() * 2 - 1) * halfWidth;
    return { x: Math.round(x), y: Math.round(y) };
  }

  async joinRoom(name: string, avatar: string, wish?: string): Promise<Participant> {
    const r = this.room();
    if (!r) throw new Error('Sala não conectada.');
    const sb = this.requireClient();

    const currentCount = this.participants().length;
    const coords = this.computeOrnamentCoords(currentCount);
    const color = ORNAMENT_COLORS[currentCount % ORNAMENT_COLORS.length].hex;

    const { data, error } = await sb
      .from('participants')
      .insert({
        room_id: r.id,
        name: name.trim(),
        avatar,
        wish: wish?.trim() || null,
        ornament_color: color,
        ornament_x: coords.x,
        ornament_y: coords.y,
        is_online: true,
      })
      .select()
      .single();

    if (error) throw error;
    const created = data as Participant;
    await this.reloadParticipants(r.id);
    return created;
  }

  async updateParticipantWish(participantId: string, wish: string, ornamentColor?: string): Promise<void> {
    const patch: Partial<Participant> = {
      wish: wish.trim(),
      last_seen_at: new Date().toISOString(),
    };
    if (ornamentColor) patch.ornament_color = ornamentColor;
    await this.requireClient().from('participants').update(patch).eq('id', participantId);
  }

  async assignParticipantTeam(participantId: string, team: TeamKey | null): Promise<{ ok: boolean; message?: string }> {
    const r = this.room();
    if (!r) return { ok: false, message: 'Sala não conectada.' };

    if (team !== null) {
      const currentInTeam = this.participants().filter(
        (p) => p.team === team && p.id !== participantId
      ).length;
      const limit = this.maxPerTeam();
      if (currentInTeam >= limit) {
        const teamLabel = team === 'A' ? r.team_a_name : r.team_b_name;
        return {
          ok: false,
          message: `A equipe "${teamLabel}" já atingiu o limite máximo de ${limit} integrantes para os ${this.participants().length} participantes na sala.`,
        };
      }
    }

    const { error } = await this.requireClient()
      .from('participants')
      .update({ team })
      .eq('id', participantId);

    if (error) return { ok: false, message: error.message };
    await this.reloadParticipants(r.id);
    return { ok: true };
  }

  async autoBalanceTeams(): Promise<void> {
    const r = this.room();
    if (!r) return;
    const list = [...this.participants()];
    // Embaralha Fisher-Yates
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    const sb = this.requireClient();
    await Promise.all(
      list.map((p, idx) =>
        sb
          .from('participants')
          .update({ team: idx % 2 === 0 ? 'A' : 'B' })
          .eq('id', p.id)
      )
    );
    await this.reloadParticipants(r.id);
  }

  async clearTeams(): Promise<void> {
    const r = this.room();
    if (!r) return;
    await this.requireClient().from('participants').update({ team: null }).eq('room_id', r.id);
    await this.reloadParticipants(r.id);
  }

  async removeParticipant(participantId: string): Promise<void> {
    const r = this.room();
    if (!r) return;
    await this.requireClient().from('participants').delete().eq('id', participantId);
    await this.reloadParticipants(r.id);
  }

  // ==========================================================================
  // BANCO DE PERGUNTAS (CRUD DO ADMIN)
  // ==========================================================================
  async createQuestion(payload: {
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
  }): Promise<void> {
    const { error } = await this.requireClient().from('quiz_questions').insert({
      ...payload,
      is_active: true,
    });
    if (error) throw error;
    await this.reloadQuestions();
  }

  async updateQuestion(id: string, patch: Partial<QuizQuestion>): Promise<void> {
    const { error } = await this.requireClient().from('quiz_questions').update(patch).eq('id', id);
    if (error) throw error;
    await this.reloadQuestions();
  }

  async deleteQuestion(id: string): Promise<void> {
    const { error } = await this.requireClient().from('quiz_questions').delete().eq('id', id);
    if (error) throw error;
    await this.reloadQuestions();
  }

  // ==========================================================================
  // MOTOR DO QUIZ BÍBLICO (13 PERGUNTAS | INDIVIDUAL OU TIMES 1v1)
  // ==========================================================================
  private pickNextDuelist(teamMembers: Participant[], history: string[]): Participant | null {
    if (!teamMembers.length) return null;
    // Conta quantas vezes cada integrante já duelou para garantir rodízio 100% justo
    const counts = new Map<string, number>();
    for (const m of teamMembers) counts.set(m.id, 0);
    for (const id of history) {
      if (counts.has(id)) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    const minCount = Math.min(...counts.values());
    const leastPlayed = teamMembers.filter((m) => (counts.get(m.id) ?? 0) === minCount);
    return leastPlayed[Math.floor(Math.random() * leastPlayed.length)];
  }

  async startNewQuiz(mode: QuizMode, timePerQuestion = 20): Promise<{ ok: boolean; message?: string }> {
    const r = this.room();
    if (!r) return { ok: false, message: 'Sala não conectada.' };

    const activePool = this.questions().filter((q) => q.is_active);
    if (activePool.length < 1) {
      return {
        ok: false,
        message: 'Nenhuma pergunta encontrada! Execute o arquivo supabase/seed_questions.sql no Supabase.',
      };
    }

    let duelistA: Participant | null = null;
    let duelistB: Participant | null = null;

    if (mode === 'teams') {
      const teamA = this.teamAParticipants();
      const teamB = this.teamBParticipants();
      if (teamA.length === 0 || teamB.length === 0) {
        return {
          ok: false,
          message: 'No modo por times, cada equipe precisa ter pelo menos 1 participante conectado. Use "Sortear 2 Equipes" primeiro!',
        };
      }
      duelistA = this.pickNextDuelist(teamA, []);
      duelistB = this.pickNextDuelist(teamB, []);
    }

    // Embaralha o banco de 70+ perguntas e seleciona EXATAMENTE 13 perguntas para esta partida
    const shuffled = [...activePool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const selectedIds = shuffled.slice(0, Math.min(QUESTIONS_PER_GAME, shuffled.length)).map((q) => q.id);

    const sb = this.requireClient();
    const { data, error } = await sb
      .from('quiz_games')
      .insert({
        room_id: r.id,
        mode,
        status: 'question_intro',
        question_ids: selectedIds,
        current_question_index: 0,
        time_per_question: timePerQuestion,
        team_a_duelist_id: duelistA?.id ?? null,
        team_b_duelist_id: duelistB?.id ?? null,
        duelist_history_a: duelistA ? [duelistA.id] : [],
        duelist_history_b: duelistB ? [duelistB.id] : [],
        team_a_score: 0,
        team_b_score: 0,
      })
      .select()
      .single();

    if (error) return { ok: false, message: error.message };

    this.activeGame.set(data as QuizGame);
    this.answers.set([]);
    await this.setActiveView('quiz');
    return { ok: true };
  }

  async setCurrentDuelists(duelistAId: string | null, duelistBId: string | null): Promise<void> {
    const game = this.activeGame();
    if (!game) return;
    await this.requireClient()
      .from('quiz_games')
      .update({
        team_a_duelist_id: duelistAId,
        team_b_duelist_id: duelistBId,
      })
      .eq('id', game.id);
  }

  async launchCurrentQuestion(): Promise<void> {
    const game = this.activeGame();
    if (!game) return;
    await this.requireClient()
      .from('quiz_games')
      .update({
        status: 'question_active',
        question_started_at: new Date().toISOString(),
      })
      .eq('id', game.id);
  }

  async submitAnswer(
    participant: Participant,
    selectedOption: QuizOption
  ): Promise<{ ok: boolean; isCorrect?: boolean; points?: number; message?: string }> {
    const game = this.activeGame();
    const question = this.currentQuestion();
    if (!game || !question) return { ok: false, message: 'Nenhuma questão ativa.' };
    if (game.status !== 'question_active') {
      return { ok: false, message: 'O tempo desta pergunta já encerrou.' };
    }

    // Validação rigorosa do modo 1v1 por times
    if (game.mode === 'teams') {
      const isTeamADuelist = game.team_a_duelist_id === participant.id;
      const isTeamBDuelist = game.team_b_duelist_id === participant.id;
      if (!isTeamADuelist && !isTeamBDuelist) {
        return {
          ok: false,
          message: 'Nesta rodada 1v1 apenas o representante sorteado da sua equipe pode responder!',
        };
      }
    }

    const startedMs = game.question_started_at ? new Date(game.question_started_at).getTime() : Date.now();
    const totalMs = Math.max(1000, game.time_per_question * 1000);
    const elapsedMs = Math.max(0, Math.min(totalMs, Date.now() - startedMs));

    const isCorrect = selectedOption === question.correct_option;
    const speedRatio = Math.max(0, 1 - elapsedMs / totalMs);
    const pointsEarned = isCorrect ? Math.round(500 + 500 * speedRatio) : 0;

    const { error } = await this.requireClient().from('quiz_answers').insert({
      game_id: game.id,
      question_id: question.id,
      question_index: game.current_question_index,
      participant_id: participant.id,
      team: game.mode === 'teams' ? participant.team : null,
      selected_option: selectedOption,
      is_correct: isCorrect,
      response_time_ms: elapsedMs,
      points_earned: pointsEarned,
    });

    if (error) {
      if (error.code === '23505') {
        return { ok: false, message: 'Resposta já registrada para esta questão!' };
      }
      return { ok: false, message: error.message };
    }

    await this.reloadAnswers(game.id);
    return { ok: true, isCorrect, points: pointsEarned };
  }

  async revealCurrentQuestion(): Promise<void> {
    const game = this.activeGame();
    if (!game) return;
    await this.reloadAnswers(game.id);

    const allGameAnswers = this.answers().filter((a) => a.game_id === game.id);
    const teamAScore = allGameAnswers
      .filter((a) => a.team === 'A')
      .reduce((acc, a) => acc + a.points_earned, 0);
    const teamBScore = allGameAnswers
      .filter((a) => a.team === 'B')
      .reduce((acc, a) => acc + a.points_earned, 0);

    await this.requireClient()
      .from('quiz_games')
      .update({
        status: 'question_reveal',
        team_a_score: teamAScore,
        team_b_score: teamBScore,
      })
      .eq('id', game.id);
  }

  async showLeaderboard(): Promise<void> {
    const game = this.activeGame();
    if (!game) return;
    await this.requireClient()
      .from('quiz_games')
      .update({ status: 'leaderboard' })
      .eq('id', game.id);
  }

  async nextQuestionOrPodium(): Promise<void> {
    const game = this.activeGame();
    if (!game) return;

    const nextIndex = game.current_question_index + 1;
    if (nextIndex >= game.question_ids.length) {
      await this.requireClient()
        .from('quiz_games')
        .update({
          status: 'podium',
          finished_at: new Date().toISOString(),
        })
        .eq('id', game.id);
      return;
    }

    let nextDuelistA: Participant | null = null;
    let nextDuelistB: Participant | null = null;
    const histA = [...(game.duelist_history_a || [])];
    const histB = [...(game.duelist_history_b || [])];

    if (game.mode === 'teams') {
      nextDuelistA = this.pickNextDuelist(this.teamAParticipants(), histA);
      nextDuelistB = this.pickNextDuelist(this.teamBParticipants(), histB);
      if (nextDuelistA) histA.push(nextDuelistA.id);
      if (nextDuelistB) histB.push(nextDuelistB.id);
    }

    await this.requireClient()
      .from('quiz_games')
      .update({
        status: 'question_intro',
        current_question_index: nextIndex,
        question_started_at: null,
        team_a_duelist_id: nextDuelistA?.id ?? null,
        team_b_duelist_id: nextDuelistB?.id ?? null,
        duelist_history_a: histA,
        duelist_history_b: histB,
      })
      .eq('id', game.id);
  }

  async finishQuizToLobby(): Promise<void> {
    await this.setActiveView('lobby');
  }

  async sendCheer(authorName: string, avatar: string, emoji: string, team?: TeamKey | null): Promise<void> {
    if (!this.broadcastChannel) return;
    const payload: CheerEvent = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      authorName,
      avatar,
      emoji,
      team,
      x: 12 + Math.round(Math.random() * 76),
    };
    await this.broadcastChannel.send({
      type: 'broadcast',
      event: 'cheer',
      payload,
    });
  }

  // ==========================================================================
  // MURAL DE FOTOS & MENSAGENS AO VIVO
  // ==========================================================================
  async sendPhotoOrMessage(
    participant: Participant,
    message: string,
    file?: File | null
  ): Promise<void> {
    const r = this.room();
    if (!r) throw new Error('Sala não conectada.');
    const sb = this.requireClient();

    let photoUrl: string | null = null;

    if (file) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${r.code}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: uploadErr } = await sb.storage
        .from('natal-photos')
        .upload(fileName, file, { cacheControl: '3600', upsert: false });
      if (uploadErr) throw uploadErr;

      const { data: urlData } = sb.storage.from('natal-photos').getPublicUrl(fileName);
      photoUrl = urlData.publicUrl;
    }

    const { error } = await sb.from('photos_messages').insert({
      room_id: r.id,
      participant_id: participant.id,
      author_name: participant.name,
      author_avatar: participant.avatar,
      message: message.trim() || null,
      photo_url: photoUrl,
      is_approved: !r.photo_moderation,
      is_featured: false,
    });

    if (error) throw error;
    await this.reloadPhotos(r.id);
  }

  async setPhotoApproval(photoId: string, approved: boolean): Promise<void> {
    await this.requireClient()
      .from('photos_messages')
      .update({ is_approved: approved })
      .eq('id', photoId);
  }

  async togglePhotoFeatured(photoId: string, featured: boolean): Promise<void> {
    await this.requireClient()
      .from('photos_messages')
      .update({ is_featured: featured })
      .eq('id', photoId);
  }

  async deletePhoto(photoId: string): Promise<void> {
    await this.requireClient().from('photos_messages').delete().eq('id', photoId);
  }

  async likePhoto(photoId: string): Promise<void> {
    await this.requireClient().rpc('increment_photo_like', { photo_id: photoId });
  }
}
