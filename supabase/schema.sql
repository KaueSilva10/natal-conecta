-- ============================================================================
-- NATAL CONECTA - Schema Completo para Supabase (PostgreSQL + Realtime + Storage)
-- ============================================================================
-- Como usar:
-- 1. Crie um projeto no Supabase (https://supabase.com)
-- 2. Abra o SQL Editor do Supabase
-- 3. Execute este arquivo (schema.sql) completo
-- 4. Em seguida execute o arquivo seed_questions.sql (70 perguntas bíblicas)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. SALAS (rooms)
-- ----------------------------------------------------------------------------
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null default 'NATAL2026',
  title text not null default 'Natal Conecta',
  active_view text not null default 'lobby' check (active_view in ('lobby', 'quiz', 'photos', 'midnight')),
  star_lit boolean not null default false,
  midnight_triggered boolean not null default false,
  midnight_triggered_at timestamptz,
  custom_audio_url text,
  photo_moderation boolean not null default false,
  team_a_name text not null default 'Estrela de Belém',
  team_b_name text not null default 'Sino de Natal',
  admin_pin text not null default '2512',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. PARTICIPANTES (participants)
-- ----------------------------------------------------------------------------
create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  name text not null,
  avatar text not null default '🎅',
  ornament_color text not null default '#D4AF37',
  ornament_x numeric not null default 50,
  ornament_y numeric not null default 50,
  wish text,
  team text check (team in ('A', 'B')),
  is_online boolean not null default true,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_participants_room on public.participants(room_id);
create index if not exists idx_participants_team on public.participants(room_id, team);

-- ----------------------------------------------------------------------------
-- 3. BANCO DE PERGUNTAS BÍBLICAS (quiz_questions)
-- ----------------------------------------------------------------------------
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  category text not null default 'História do Natal',
  difficulty text not null default 'media' check (difficulty in ('facil', 'media', 'dificil')),
  biblical_reference text not null default '',
  explanation text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_quiz_questions_active on public.quiz_questions(is_active);

-- ----------------------------------------------------------------------------
-- 4. PARTIDAS DO QUIZ (quiz_games) - 13 perguntas sorteadas por partida
-- ----------------------------------------------------------------------------
create table if not exists public.quiz_games (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  mode text not null default 'individual' check (mode in ('individual', 'teams')),
  status text not null default 'configuring' check (
    status in ('configuring', 'question_intro', 'question_active', 'question_reveal', 'leaderboard', 'podium')
  ),
  question_ids uuid[] not null default '{}',
  current_question_index integer not null default 0,
  time_per_question integer not null default 20,
  question_started_at timestamptz,
  team_a_duelist_id uuid references public.participants(id) on delete set null,
  team_b_duelist_id uuid references public.participants(id) on delete set null,
  team_a_score integer not null default 0,
  team_b_score integer not null default 0,
  duelist_history_a uuid[] not null default '{}',
  duelist_history_b uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists idx_quiz_games_room on public.quiz_games(room_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 5. RESPOSTAS DO QUIZ (quiz_answers)
-- ----------------------------------------------------------------------------
create table if not exists public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.quiz_games(id) on delete cascade,
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  question_index integer not null,
  participant_id uuid not null references public.participants(id) on delete cascade,
  team text check (team in ('A', 'B')),
  selected_option text not null check (selected_option in ('A', 'B', 'C', 'D')),
  is_correct boolean not null default false,
  response_time_ms integer not null default 0,
  points_earned integer not null default 0,
  created_at timestamptz not null default now(),
  constraint unique_participant_answer_per_question unique (game_id, question_index, participant_id)
);

-- No modo por times (1v1), apenas 1 resposta por equipe por questão é permitida!
create unique index if not exists quiz_answers_one_per_team_idx
  on public.quiz_answers(game_id, question_index, team)
  where team is not null;

create index if not exists idx_quiz_answers_game_q on public.quiz_answers(game_id, question_index);

-- ----------------------------------------------------------------------------
-- 6. MURAL DE FOTOS & MENSAGENS AO VIVO (photos_messages)
-- ----------------------------------------------------------------------------
create table if not exists public.photos_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  participant_id uuid references public.participants(id) on delete set null,
  author_name text not null,
  author_avatar text not null default '🎄',
  message text,
  photo_url text,
  is_approved boolean not null default true,
  is_featured boolean not null default false,
  likes integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_photos_room_created on public.photos_messages(room_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 7. FUNÇÃO AUXILIAR PARA CURTIR FOTO/MENSAGEM SEM RACE CONDITION
-- ----------------------------------------------------------------------------
create or replace function public.increment_photo_like(photo_id uuid)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  update public.photos_messages
  set likes = likes + 1
  where id = photo_id;
end;
$$;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table
  public.rooms,
  public.participants,
  public.quiz_questions,
  public.quiz_games,
  public.quiz_answers,
  public.photos_messages
to anon, authenticated;
grant execute on function public.increment_photo_like(uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) - Acesso simplificado para festa sem cadastro
-- ----------------------------------------------------------------------------
alter table public.rooms enable row level security;
alter table public.participants enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_games enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.photos_messages enable row level security;

-- Políticas permissivas para anon (participantes entram apenas com QR Code + Nome)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'rooms', 'participants', 'quiz_questions', 'quiz_games', 'quiz_answers', 'photos_messages'
  ]
  loop
    execute format('drop policy if exists "Public full access %s" on public.%I;', tbl, tbl);
    execute format('create policy "Public full access %s" on public.%I for all using (true) with check (true);', tbl, tbl);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 9. SUPABASE REALTIME
-- ----------------------------------------------------------------------------
alter table public.rooms replica identity full;
alter table public.participants replica identity full;
alter table public.quiz_questions replica identity full;
alter table public.quiz_games replica identity full;
alter table public.quiz_answers replica identity full;
alter table public.photos_messages replica identity full;

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'rooms', 'participants', 'quiz_questions', 'quiz_games', 'quiz_answers', 'photos_messages'
  ]
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I;', tbl);
    exception when duplicate_object then
      null;
    end;
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 10. SUPABASE STORAGE BUCKETS (Fotos do Mural e Áudio Customizado)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('natal-photos', 'natal-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic']),
  ('natal-audio', 'natal-audio', true, 20971520, array['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mp4'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit;

drop policy if exists "Public read natal-photos" on storage.objects;
create policy "Public read natal-photos"
  on storage.objects for select
  using (bucket_id in ('natal-photos', 'natal-audio'));

drop policy if exists "Public upload natal-photos" on storage.objects;
create policy "Public upload natal-photos"
  on storage.objects for insert
  with check (bucket_id in ('natal-photos', 'natal-audio'));

drop policy if exists "Public update natal-photos" on storage.objects;
create policy "Public update natal-photos"
  on storage.objects for update
  using (bucket_id in ('natal-photos', 'natal-audio'))
  with check (bucket_id in ('natal-photos', 'natal-audio'));

drop policy if exists "Public delete natal-photos" on storage.objects;
create policy "Public delete natal-photos"
  on storage.objects for delete
  using (bucket_id in ('natal-photos', 'natal-audio'));

-- ----------------------------------------------------------------------------
-- 11. SALA INICIAL PADRÃO
-- ----------------------------------------------------------------------------
insert into public.rooms (code, title, active_view, team_a_name, team_b_name, admin_pin)
values ('NATAL2026', 'Natal Conecta', 'lobby', 'Estrela de Belém', 'Sino de Natal', '2512')
on conflict (code) do nothing;
