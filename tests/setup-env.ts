// tests/setup-env.ts
// Roda ANTES de cada arquivo de teste. Carrega as variáveis do .env.test sem
// sobrescrever as que já existem: no CI, as variáveis do workflow têm prioridade
// (ex: DB_DRIVER=prisma para os testes E2E usarem o PostgreSQL do pipeline).
import { config } from 'dotenv';
import path from 'node:path';

config({ path: path.resolve(__dirname, '..', '.env.test'), quiet: true });
