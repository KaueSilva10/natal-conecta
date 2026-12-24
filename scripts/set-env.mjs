import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Carrega .env local se existir (sem precisar de dotenv)
const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath)) {
  const lines = readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

const supabaseUrl =
  process.env.SUPABASE_URL ||
  process.env.NG_APP_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  '';

const supabaseAnonKey =
  process.env.SUPABASE_ANON_KEY ||
  process.env.NG_APP_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

const roomCode = process.env.DEFAULT_ROOM_CODE || 'NATAL2026';

if (supabaseUrl && supabaseAnonKey) {
  const content = `export const environment = {
  production: true,
  supabaseUrl: ${JSON.stringify(supabaseUrl)},
  supabaseAnonKey: ${JSON.stringify(supabaseAnonKey)},
  defaultRoomCode: ${JSON.stringify(roomCode)},
};
`;
  writeFileSync(resolve(process.cwd(), 'src/environments/environment.prod.ts'), content, 'utf-8');
  console.log('[Natal Conecta] environment.prod.ts atualizado com variáveis de ambiente do Supabase.');
} else {
  console.log('[Natal Conecta] Variáveis SUPABASE_URL / SUPABASE_ANON_KEY não definidas no ambiente; mantendo environment.prod.ts atual.');
}
