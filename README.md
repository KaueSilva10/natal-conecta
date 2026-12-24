# 🎄 Natal Conecta

Sistema interativo em tempo real para celebrar o Natal em família com **TV + Celular + Painel do Administrador**, construído com **Angular 21 + Tailwind CSS + Supabase (PostgreSQL, Realtime & Storage) + Vercel**.

## ✨ Funcionalidades

- **📺 Tela Inicial da TV (`/`)**
  - Contagem regressiva ao vivo para a meia-noite de Natal (25/12);
  - **Árvore de Natal Interativa Colaborativa**: cada participante conectado acende uma bolinha/enfeite com seu nome, avatar e desejo de Natal;
  - Animação de neve, luzes natalinas e partículas douradas com glassmorphism;
  - QR Code para entrada imediata sem criar conta;
  - Lista de participantes conectados em tempo real;
  - **🔔 Celebração da Meia-Noite (“Sino de Belém”)**: à 00:00 (ou via botão *Testar Meia-Noite* no Admin), dispara fogos dourados, toca *“Toca o sino, pequenino, sino de Belém...”* (com sintetizador nativo de sinos ou MP3 customizado) e exibe a letra em formato karaokê na TV!
- **✝️ Quiz Bíblico Natalino**
  - Banco inicial com **70 perguntas bíblicas** sobre Jesus, Maria, São José, Belém, pastores, anjos, Reis Magos e profecias (com referência bíblica e explicação ao revelar);
  - **13 perguntas sorteadas automaticamente** por partida;
  - **2 Modos de Jogo**:
    - **🏆 Cada um por si (Individual)**: pontuação por acerto + bônus de velocidade (estilo Kahoot) e pódio 1º/2º/3º;
    - **⚔️ Por Times (2 Equipes — Duelo 1v1)**: formação de 2 equipes com limite máximo dinâmico por equipe (`Math.ceil(total / 2)`), sorteio/balanceamento automático ou manual, e em cada questão **apenas 1 representante por equipe pode responder no celular (1v1)** enquanto o resto da equipe manda torcida ao vivo para a TV!
- **📸 Mural de Fotos & Mensagens ao Vivo**
  - Participantes enviam fotos da ceia e mensagens pelo celular (salvas no Supabase Storage);
  - Exibição estilo Polaroid na TV com destaque e moderação opcional pelo Admin.

## 🚀 Como Configurar (5 minutos)

### 1. Banco de dados, Realtime e Storage no Supabase
1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. Abra o **SQL Editor** e execute primeiro o arquivo [`supabase/schema.sql`](supabase/schema.sql).
3. Em seguida, execute o arquivo [`supabase/seed_questions.sql`](supabase/seed_questions.sql) para popular as **70 perguntas bíblicas**.
4. Copie a **Project URL** e a **Anon Public Key** em *Project Settings → API*.

### 2. Rodar Localmente
```bash
npm install
# Crie um arquivo .env baseado em .env.example (ou cole as chaves direto na tela inicial do app!)
npm start
```
- **TV**: `http://localhost:4200/`
- **Celular**: `http://localhost:4200/entrar`
- **Administrador**: `http://localhost:4200/admin` (PIN padrão: `2512`)

### 3. Deploy na Vercel
1. Importe este repositório na [Vercel](https://vercel.com).
2. Em **Environment Variables**, adicione:
   - `SUPABASE_URL` = URL do seu projeto Supabase
   - `SUPABASE_ANON_KEY` = chave `anon public` do seu projeto Supabase
3. Faça o deploy! O script `scripts/set-env.mjs` injeta as variáveis automaticamente no build Angular.

## 🎨 Identidade Visual
- Verde natalino: `#0B3D2E`
- Vermelho vinho: `#991B1B`
- Dourado: `#D4AF37`
- Branco neve: `#FFFDF7`
- Azul meia-noite: `#0F172A`
