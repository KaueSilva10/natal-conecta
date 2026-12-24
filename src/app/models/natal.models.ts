export type ActiveView = 'lobby' | 'quiz' | 'photos' | 'midnight';
export type TeamKey = 'A' | 'B';
export type QuizMode = 'individual' | 'teams';
export type QuizOption = 'A' | 'B' | 'C' | 'D';
export type QuizDifficulty = 'facil' | 'media' | 'dificil';
export type QuizStatus =
  | 'configuring'
  | 'question_intro'
  | 'question_active'
  | 'question_reveal'
  | 'leaderboard'
  | 'podium';

export interface Room {
  id: string;
  code: string;
  title: string;
  active_view: ActiveView;
  star_lit: boolean;
  midnight_triggered: boolean;
  midnight_triggered_at: string | null;
  custom_audio_url: string | null;
  photo_moderation: boolean;
  team_a_name: string;
  team_b_name: string;
  admin_pin: string;
  created_at: string;
}

export interface Participant {
  id: string;
  room_id: string;
  name: string;
  avatar: string;
  ornament_color: string;
  ornament_x: number;
  ornament_y: number;
  wish: string | null;
  team: TeamKey | null;
  is_online: boolean;
  last_seen_at: string;
  created_at: string;
}

export interface QuizQuestion {
  id: string;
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
  is_active: boolean;
  created_at: string;
}

export interface QuizGame {
  id: string;
  room_id: string;
  mode: QuizMode;
  status: QuizStatus;
  question_ids: string[];
  current_question_index: number;
  time_per_question: number;
  question_started_at: string | null;
  team_a_duelist_id: string | null;
  team_b_duelist_id: string | null;
  team_a_score: number;
  team_b_score: number;
  duelist_history_a: string[];
  duelist_history_b: string[];
  created_at: string;
  finished_at: string | null;
}

export interface QuizAnswer {
  id: string;
  game_id: string;
  question_id: string;
  question_index: number;
  participant_id: string;
  team: TeamKey | null;
  selected_option: QuizOption;
  is_correct: boolean;
  response_time_ms: number;
  points_earned: number;
  created_at: string;
}

export interface PhotoMessage {
  id: string;
  room_id: string;
  participant_id: string | null;
  author_name: string;
  author_avatar: string;
  message: string | null;
  photo_url: string | null;
  is_approved: boolean;
  is_featured: boolean;
  likes: number;
  created_at: string;
}

export interface LeaderboardEntry {
  participant: Participant;
  totalPoints: number;
  correctCount: number;
  answeredCount: number;
  avgResponseMs: number;
}

export interface CheerEvent {
  id: string;
  authorName: string;
  avatar: string;
  emoji: string;
  team?: TeamKey | null;
  x: number;
}

export const QUESTIONS_PER_GAME = 13;

export const CHRISTMAS_AVATARS = [
  { emoji: '🎅', label: 'Papai Noel' },
  { emoji: '🤶', label: 'Mamãe Noel' },
  { emoji: '👼', label: 'Anjinho' },
  { emoji: '⭐', label: 'Estrela' },
  { emoji: '🦌', label: 'Rena' },
  { emoji: '⛄', label: 'Boneco de Neve' },
  { emoji: '🎄', label: 'Árvore' },
  { emoji: '🔔', label: 'Sino' },
  { emoji: '🎁', label: 'Presente' },
  { emoji: '🕊️', label: 'Pomba da Paz' },
  { emoji: '👑', label: 'Rei Mago' },
  { emoji: '🕯️', label: 'Vela' },
  { emoji: '🐑', label: 'Ovelhinha' },
  { emoji: '🍪', label: 'Biscoito' },
  { emoji: '❄️', label: 'Floco' },
  { emoji: '✨', label: 'Brilho' },
];

export const ORNAMENT_COLORS = [
  { hex: '#D4AF37', name: 'Dourado' },
  { hex: '#991B1B', name: 'Vermelho Vinho' },
  { hex: '#10B981', name: 'Esmeralda' },
  { hex: '#F59E0B', name: 'Âmbar' },
  { hex: '#E11D48', name: 'Rubi' },
  { hex: '#FFFDF7', name: 'Pérola Neve' },
];

export const QUESTION_CATEGORIES = [
  'Jesus',
  'Maria',
  'São José',
  'Belém e Viagem',
  'Pastores e Anjos',
  'Reis Magos',
  'Profecias',
  'História do Natal',
];

export interface KaraokeLine {
  timeSec: number;
  text: string;
  highlight?: boolean;
}

export const SINO_DE_BELEM_LYRICS: KaraokeLine[] = [
  { timeSec: 0, text: '🔔 Toca o sino, pequenino,', highlight: true },
  { timeSec: 3.2, text: 'Sino de Belém!', highlight: true },
  { timeSec: 6.2, text: 'Já nasceu o Deus Menino' },
  { timeSec: 9.4, text: 'Para o nosso bem! ✨' },
  { timeSec: 12.6, text: 'Paz na Terra pede o sino' },
  { timeSec: 15.8, text: 'Alegre a cantar!' },
  { timeSec: 18.8, text: 'Abençoe, Deus Menino,' },
  { timeSec: 22.0, text: 'Este nosso lar! 🏠💛', highlight: true },
  { timeSec: 25.4, text: 'Hoje a noite é bela,' },
  { timeSec: 28.4, text: 'Juntos eu e ela,' },
  { timeSec: 31.4, text: 'Vamos à capela' },
  { timeSec: 34.4, text: 'Felizes a rezar! 🙏' },
  { timeSec: 37.6, text: 'Ao soar o sino,' },
  { timeSec: 40.6, text: 'Sino pequenino,' },
  { timeSec: 43.6, text: 'Vai o Deus Menino' },
  { timeSec: 46.6, text: 'Nos abençoar! 🌟', highlight: true },
];
