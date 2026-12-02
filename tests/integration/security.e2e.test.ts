// tests/integration/security.e2e.test.ts
// Hardening de borda: Helmet, CORS, sanitização, limites e erros padronizados.
import type { Express } from 'express';
import request from 'supertest';
import { api, bearer, closeConnections, registerAndLogin, uniqueEmail } from '../helpers/e2e';

afterAll(closeConnections);

describe('Borda de segurança (E2E)', () => {
  it('Helmet: cabeçalhos defensivos e sem X-Powered-By', async () => {
    const response = await api().get('/api/v1/pokemons/stats');

    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-frame-options']).toBe('DENY');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['strict-transport-security']).toMatch(/max-age=31536000/);
    expect(response.headers['content-security-policy']).toBeDefined();
  });

  it('CORS: libera a origem da whitelist e bloqueia as outras com 403', async () => {
    const allowed = await api()
      .get('/api/v1/pokemons/stats')
      .set('Origin', 'http://localhost:3000');
    const blocked = await api()
      .get('/api/v1/pokemons/stats')
      .set('Origin', 'http://site-malicioso.com');

    expect(allowed.status).toBe(200);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(blocked.status).toBe(403);
  });

  it('Sanitização: remove XSS dos textos e neutraliza operadores NoSQL', async () => {
    const register = await api()
      .post('/api/v1/auth/register')
      .send({
        name: '<script>alert(1)</script>Gary Oak<b>',
        email: uniqueEmail('gary'),
        city: '<img src=x onerror=alert(1)>Pallet',
        password: 'eevee12345',
      });
    const noSql = await api()
      .post('/api/v1/auth/login')
      .send({ email: { $gt: '' }, password: 'x' });

    expect(register.status).toBe(201);
    expect(register.body.data.name).toBe('Gary Oak');
    expect(register.body.data.city).not.toMatch(/[<>]/);
    expect(noSql.status).toBe(400); // { $gt: '' } virou { _gt: '' } e o Zod recusou
  });

  it('Token adulterado (perfil trocado no payload) é recusado com 401', async () => {
    const ash = await registerAndLogin();
    const [header, payload, signature] = ash.accessToken.split('.');
    const forged = JSON.parse(Buffer.from(payload, 'base64url').toString());
    forged.role = 'GYM_LEADER';
    const forgedToken = `${header}.${Buffer.from(JSON.stringify(forged)).toString('base64url')}.${signature}`;

    const response = await api().get('/api/v1/auth/me').set(bearer(forgedToken));

    expect(response.status).toBe(401);
  });

  it('Erros padronizados: rota inexistente (404), JSON malformado (400) e corpo > 10 KB (413)', async () => {
    const notFound = await api().get('/api/v1/rota-que-nao-existe');
    const badJson = await api()
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{ruim');
    const tooLarge = await api()
      .post('/api/v1/auth/login')
      .send({ email: 'a@b.com', password: 'x'.repeat(20_000) });

    expect(notFound.status).toBe(404);
    expect(notFound.body).toMatchObject({ status: 'error', statusCode: 404 });
    expect(badJson.status).toBe(400);
    expect(tooLarge.status).toBe(413);
  });
});

describe('Rate limiting (E2E)', () => {
  it('429 depois de estourar o limite de tentativas de login', async () => {
    // Uma instância NOVA da aplicação, com limite baixo só para este teste. Ela usa
    // o banco em memória: o que se testa aqui é o limitador, não o repositório
    // (e assim não abrimos uma segunda conexão com o PostgreSQL no CI).
    const original = { ...process.env };
    process.env.AUTH_RATE_LIMIT_MAX = '3';
    process.env.DB_DRIVER = 'memory';
    let freshApp!: Express;
    jest.isolateModules(() => {
      // Registro de módulos isolado: env.ts e rate-limiter.ts são lidos de novo.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      freshApp = require('@main/app').app;
    });
    process.env.AUTH_RATE_LIMIT_MAX = original.AUTH_RATE_LIMIT_MAX;
    process.env.DB_DRIVER = original.DB_DRIVER;

    const attempt = () =>
      request(freshApp).post('/api/v1/auth/login').send({ email: 'a@b.com', password: 'errada' });

    const statuses: number[] = [];
    for (let i = 0; i < 4; i++) statuses.push((await attempt()).status);
    const blocked = await attempt();

    expect(statuses.slice(0, 3)).toEqual([401, 401, 401]);
    expect(statuses[3]).toBe(429);
    expect(blocked.body).toMatchObject({ status: 'error', statusCode: 429 });
    expect(blocked.headers['ratelimit-limit']).toBe('3');
  });
});
