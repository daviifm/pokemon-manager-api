// tests/helpers/e2e.ts
// Utilitários dos testes E2E (Supertest). O `app` é importado SEM abrir porta:
// é para isso que app.ts e server.ts são separados desde a Entrega 2.
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { app } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import { postgresPool } from '@infrastructure/database/pg/postgres-pool';

export const api = () => request(app);

// E-mails únicos: os testes também rodam contra um PostgreSQL de verdade no CI,
// onde os dados de um teste continuam lá para o próximo.
export const uniqueEmail = (prefix = 'ash') => `${prefix}-${randomUUID().slice(0, 8)}@pallet.com`;

export interface Session {
  id: string;
  email: string;
  password: string;
  accessToken: string;
  refreshToken: string;
}

// Cadastra (Register) e autentica (Login) um treinador novo.
export async function registerAndLogin(name = 'Ash Ketchum'): Promise<Session> {
  const email = uniqueEmail(name.split(' ')[0].toLowerCase());
  const password = 'pikachu123';

  await api().post('/api/v1/auth/register').send({ name, email, city: 'Pallet Town', password });
  const login = await api().post('/api/v1/auth/login').send({ email, password });

  return {
    id: login.body.data.trainer.id,
    email,
    password,
    accessToken: login.body.data.accessToken,
    refreshToken: login.body.data.refreshToken,
  };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

// Fecha as conexões abertas (Prisma / pg) para o Jest terminar sem processos pendurados.
export async function closeConnections(): Promise<void> {
  await prisma.$disconnect();
  await postgresPool.end();
}
